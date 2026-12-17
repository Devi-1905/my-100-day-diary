// Supabase Edge Function "ig". Turn OFF "Verify JWT" for this function.
const env = (k: string) => Deno.env.get(k)!;
const GRAPH = "https://graph.instagram.com";

async function db(path: string, init: RequestInit = {}) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal", ...init.headers },
  });
  if (!r.ok) throw new Error(`Database error ${r.status}`);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}
async function ig(url: string, init?: RequestInit) {
  const r = await fetch(url, init);
  const body = await r.json();
  if (!r.ok) throw new Error(body.error?.message || body.error_message || `Instagram error ${r.status}`);
  return body;
}
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url), action = url.pathname.split("/").pop();
  const site = env("SITE_URL"), redirect_uri = `${env("SUPABASE_URL")}/functions/v1/ig/callback`;
  const cors = { "Access-Control-Allow-Origin": new URL(site).origin, "Access-Control-Allow-Headers": "authorization", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } });
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  try {
    if (action === "login") {
      return go("https://www.instagram.com/oauth/authorize?" + new URLSearchParams({
        client_id: env("IG_APP_ID"), redirect_uri, response_type: "code",
        scope: "instagram_business_basic,instagram_business_manage_insights",
        state: url.searchParams.get("nonce") || "",
      }));
    }
    if (action === "callback") {
      const code = url.searchParams.get("code")?.replace(/#_$/, "");
      if (!code) return go(`${site}#igerror=cancelled`);
      const first = await ig("https://api.instagram.com/oauth/access_token", { method: "POST", body: new URLSearchParams({ client_id: env("IG_APP_ID"), client_secret: env("IG_APP_SECRET"), grant_type: "authorization_code", redirect_uri, code }) });
      const short = first.data?.[0] || first;
      const long = await ig(`${GRAPH}/access_token?` + new URLSearchParams({ grant_type: "ig_exchange_token", client_secret: env("IG_APP_SECRET"), access_token: short.access_token }));
      const me = await ig(`${GRAPH}/me?` + new URLSearchParams({ fields: "user_id,username", access_token: long.access_token }));
      const ig_id = String(me.user_id || short.user_id);
      await db("ig_accounts?on_conflict=ig_id", { method: "POST", body: JSON.stringify({ ig_id, username: me.username, token: long.access_token, refreshed_at: new Date().toISOString() }) });
      const session = crypto.randomUUID() + crypto.randomUUID();
      await db("ig_sessions", { method: "POST", body: JSON.stringify({ hash: await sha(session), ig_id }) });
      return go(`${site}#` + new URLSearchParams({ ig: session, nonce: url.searchParams.get("state") || "" }));
    }

    const session = req.headers.get("authorization")?.replace("Bearer ", "") || "";
    const [found] = await db(`ig_sessions?hash=eq.${await sha(session)}&select=ig_id`);
    if (!found) return json({ error: "Please connect Instagram again." }, 401);
    const who = `ig_accounts?ig_id=eq.${found.ig_id}`;

    if (action === "disconnect" && req.method === "POST") {
      await db(who, { method: "DELETE" }); // sessions are removed with it
      return json({ ok: true });
    }
    if (action === "stats") {
      const [acc] = await db(`${who}&select=*`);
      let token = acc.token, refreshed_at = acc.refreshed_at;
      if (Date.now() - Date.parse(refreshed_at) > 7 * 86400000) {
        token = (await ig(`${GRAPH}/refresh_access_token?` + new URLSearchParams({ grant_type: "ig_refresh_token", access_token: token }))).access_token;
        refreshed_at = new Date().toISOString();
      }
      const get = (path: string, params: Record<string, string>) => ig(`${GRAPH}/${path}?` + new URLSearchParams({ ...params, access_token: token }));
      const me = await get("me", { fields: "username,followers_count" });
      const media = await get("me/media", { fields: "id,caption,media_product_type,timestamp", limit: "50" });
      const reels = (await Promise.all(media.data.filter((m: any) => m.media_product_type === "REELS").map(async (m: any) => {
        try {
          const v: any = {};
          for (const d of (await get(`${m.id}/insights`, { metric: "views,likes,comments,shares,saved" })).data) v[d.name] = d.values[0].value;
          return { id: m.id, date: m.timestamp.slice(0, 10), title: (m.caption || "Reel").split("\n")[0].slice(0, 80), views: v.views || 0, likes: v.likes || 0, comments: v.comments || 0, shares: v.shares || 0, saves: v.saved || 0 };
        } catch (_) { return null; }
      }))).filter(Boolean);
      const today = new Date().toISOString().slice(0, 10);
      const history = [...acc.history.filter((h: any) => h.date !== today), { date: today, followers: me.followers_count || 0 }].slice(-400);
      await db(who, { method: "PATCH", body: JSON.stringify({ username: me.username, token, refreshed_at, history }) });
      return json({ username: me.username, updated: new Date().toISOString(), history, reels });
    }
    return json({ error: "Not found" }, 404);
  } catch (e) {
    console.error((e as Error).message);
    return action === "callback" ? go(`${site}#igerror=failed`) : json({ error: (e as Error).message }, 502);
  }
}
Deno.serve(handle);

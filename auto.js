/* "Log in with Instagram": each user sees only their own stats. */
(() => {
// Paste your function address here, e.g. https://abcd1234.supabase.co/functions/v1/ig
const SERVER = 'https://cgjmqzqfdfknontdwhcj.supabase.co/functions/v1/ig';
const SESSION = 'my100DayDiary_igSession', NONCE = 'my100DayDiary_igNonce';
const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const note = document.createElement('p'); note.className = 'reminder-note'; note.id = 'autoStatus';
const connect = document.createElement('button'); connect.type = 'button'; connect.id = 'igConnect'; connect.className = 'btn primary';
const refresh = document.createElement('button'); refresh.type = 'button'; refresh.className = 'btn'; refresh.textContent = 'Refresh stats';
const row = document.createElement('div'); row.className = 'row'; row.append(connect, refresh);
document.querySelector('#analyticsPanel .panel-head').after(row, note);
if (!SERVER) { row.hidden = true; return; }

const removeAuto = () => { state.analytics = (state.analytics || []).filter(x => x.source !== 'ig'); save(); renderAnalytics(); };
const draw = () => { const on = !!get(SESSION); connect.textContent = on ? 'Disconnect Instagram' : 'Log in with Instagram'; refresh.hidden = !on; };
const call = (path, method = 'GET') => fetch(`${SERVER}/${path}`, { method, headers: { Authorization: 'Bearer ' + get(SESSION) } });

async function load() {
  if (!get(SESSION)) return;
  note.textContent = 'Loading your Reels…';
  try {
    const r = await call('stats'), d = await r.json();
    if (r.status === 401) { localStorage.removeItem(SESSION); removeAuto(); draw(); }
    if (!r.ok) throw new Error(d.error);
    const h = [...d.history].sort((a, b) => a.date.localeCompare(b.date));
    const followersOn = date => ([...h].reverse().find(x => x.date <= date) || h[0] || {}).followers || 0;
    const auto = d.reels.map(x => ({ ...x, source: 'ig', followers: followersOn(x.date) }));
    state.analytics = [...(state.analytics || []).filter(x => x.source !== 'ig'), ...auto];
    state.handle = d.username; save(); drawProfile(); renderAnalytics();
    note.textContent = `@${d.username}: ${auto.length} Reels, updated ${new Date(d.updated).toLocaleString()}`;
  } catch (e) { note.textContent = 'Could not load stats. ' + (e.message || ''); }
}

connect.onclick = async () => {
  if (!get(SESSION)) {
    const nonce = crypto.randomUUID();
    localStorage.setItem(NONCE, nonce);
    location.href = `${SERVER}/login?nonce=${nonce}`;
    return;
  }
  if (!confirm('Disconnect and delete your Instagram data from the server?')) return;
  try {
    const r = await call('disconnect', 'POST');
    if (!r.ok && r.status !== 401) throw new Error();
    localStorage.removeItem(SESSION); removeAuto(); draw(); note.textContent = 'Disconnected.';
  } catch (_) { note.textContent = 'Could not disconnect. Try again.'; }
};
refresh.onclick = load;

// Coming back from Instagram
const back = new URLSearchParams(location.hash.slice(1));
if (back.has('ig') || back.has('igerror')) {
  if (back.has('ig') && back.get('nonce') === get(NONCE)) { removeAuto(); localStorage.setItem(SESSION, back.get('ig')); }
  else note.textContent = 'Instagram login did not finish. Try again.';
  localStorage.removeItem(NONCE);
  history.replaceState(null, '', location.pathname + location.search);
}
draw(); load();
})();

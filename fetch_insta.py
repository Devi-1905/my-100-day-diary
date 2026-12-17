"""Saves your Instagram Reel stats to insta-stats.json. Needs the IG_TOKEN secret."""
import json, os, sys, datetime, urllib.request, urllib.parse, urllib.error

API = "https://graph.instagram.com"

def get(path, **params):
    params["access_token"] = os.environ["IG_TOKEN"]
    try:
        with urllib.request.urlopen(f"{API}/{path}?{urllib.parse.urlencode(params)}", timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Instagram said {e.code}: {e.read().decode()[:300]}")

def main():
    me = get("me", fields="username,followers_count")
    media = get("me/media", fields="id,caption,media_product_type,timestamp", limit=100)["data"]
    reels = []
    for m in media:
        if m.get("media_product_type") != "REELS":
            continue
        try:
            data = get(f"{m['id']}/insights", metric="views,likes,comments,shares,saved")["data"]
        except RuntimeError as e:
            print("Skipped one Reel:", e)
            continue
        v = {d["name"]: d["values"][0]["value"] for d in data}
        reels.append({"id": m["id"], "date": m["timestamp"][:10],
                      "title": (m.get("caption") or "Reel").split("\n")[0][:80],
                      "views": v.get("views", 0), "likes": v.get("likes", 0),
                      "comments": v.get("comments", 0), "shares": v.get("shares", 0),
                      "saves": v.get("saved", 0)})
    try:
        with open("insta-stats.json", encoding="utf-8") as f:
            history = json.load(f)["history"]
    except (OSError, ValueError, KeyError):
        history = []
    now = datetime.datetime.now(datetime.timezone.utc)
    today = now.date().isoformat()
    history = [h for h in history if h["date"] != today]
    history.append({"date": today, "followers": me.get("followers_count", 0)})
    with open("insta-stats.json", "w", encoding="utf-8") as f:
        json.dump({"updated": now.isoformat(), "username": me.get("username"),
                   "history": history, "reels": reels}, f, ensure_ascii=False)
    print(f"Saved {len(reels)} Reels")

if __name__ == "__main__":
    try:
        main()
    except RuntimeError as e:
        sys.exit(str(e))

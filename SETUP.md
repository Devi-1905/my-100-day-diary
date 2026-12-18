# My 100-Day Diary

Static site (GitHub Pages) with optional account login and cloud saving through Supabase.

## Files
- index.html: the app (styles + main script)
- editable-days.js, ideas.js, features.js: day editor, 100 ideas, extra features
- cloud-sync.js: login and cloud saving (Supabase table `diary_data`)
- menu.js: top-right menu (login/logout, account settings, theme, export, import)
- dashboard.js: Instagram dashboard (profile, stats, monthly progress, ideas, goals, followers chart)
- sw.js, manifest.webmanifest, icon.svg: installable app and offline cache

## Updating the site
Upload the changed files to the repo root, commit, then hard-refresh (Ctrl+Shift+R / Cmd+Shift+R).

## Instagram numbers
Followers, Posts, Reels and Posts this month are typed in the dashboard (Edit). Automatic Instagram sync is not used.

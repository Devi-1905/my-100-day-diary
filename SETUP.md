# Stage 1 setup

Skip the earlier GitHub Actions setup (insta.yml and the IG_TOKEN secret). If you added them, delete both, and delete insta-stats.json if it exists.

## 1. Supabase (free)
1. Create a project at supabase.com.
2. SQL Editor: paste server/schema.sql and press Run.
3. Edge Functions: deploy a new function using the editor. Name it `ig`, paste server/ig.ts, deploy.
4. In the function's settings, turn OFF "Verify JWT".
5. Copy the function address: https://YOUR-PROJECT.supabase.co/functions/v1/ig

## 2. Meta app (developers.facebook.com)
1. Open Instagram > API setup with Instagram login.
2. In Business login settings, add this OAuth redirect URI: YOUR-FUNCTION-ADDRESS/callback
3. Note the Instagram app ID and Instagram app secret shown in the Instagram setup page.
4. Add yourself and friends as Instagram testers (App roles). Each tester accepts the invite in Instagram.
   Each needs a Creator or Business account.

## 3. Secrets (Supabase > Edge Functions > Secrets)
- IG_APP_ID      = Instagram app ID
- IG_APP_SECRET  = Instagram app secret
- SITE_URL       = https://devi-1905.github.io/my-100-day-diary/index.html

Never put the app secret in GitHub or in a chat.

## 4. Website
1. In website/auto.js, put your function address between the quotes in: const SERVER = '';
2. Upload everything inside website/ to your GitHub repo.
3. Refresh the site twice, go to the Analytics section and press "Log in with Instagram".

Note: Supabase may pause free projects that are not used for a while. Restart it from the Supabase dashboard.

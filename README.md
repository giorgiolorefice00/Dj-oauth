# dj-oauth

GitHub OAuth proxy for Decap CMS. Decap CMS cannot exchange OAuth codes for tokens from the browser (GitHub's token endpoint doesn't send CORS headers), so this tiny Vercel serverless proxy handles the handshake and posts the token back to the Decap popup via `window.postMessage`.

## Endpoints

- `GET /api/auth` — entry point. Generates a CSRF state token, stores it in a cookie, and redirects the user to GitHub's OAuth authorize page.
- `GET /api/callback` — GitHub redirect target. Verifies the state, exchanges the code for an access token, and returns an HTML page that posts the token to the Decap CMS parent window.

## Environment variables

Set these in your Vercel project settings:

| Variable | Required | Description |
|---|---|---|
| `OAUTH_CLIENT_ID` | yes | GitHub OAuth App client ID |
| `OAUTH_CLIENT_SECRET` | yes | GitHub OAuth App client secret |
| `OAUTH_SCOPES` | no | OAuth scopes to request (default: `repo`) |

## Deploy

1. Push this repo to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Set the three environment variables above in Vercel project settings.
4. Note the deployed URL (e.g. `https://dj-oauth.vercel.app`).

## Wiring up Decap CMS

In `public/admin/config.yml` of your main site:

```yaml
backend:
  name: github
  repo: your-username/Dj
  branch: main
  base_url: https://dj-oauth.vercel.app
```

In your GitHub OAuth App settings, set the callback URL to:
```
https://dj-oauth.vercel.app/api/callback
```

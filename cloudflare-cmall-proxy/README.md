# Craigslist Mall public URL proxy

This Cloudflare Worker gives the existing Render-hosted Craigslist Mall site a public `workers.dev` URL without changing the Render origin.

## What it does

- Public visitors open the Cloudflare Worker URL.
- The Worker forwards requests to the fixed Render Static Site origin.
- The Render website remains hosted at Render; this project does not migrate or rebuild the origin.
- The public Worker URL does not contain the text `onrender`.

## Deploy

1. Create or sign in to a Cloudflare account.
2. From this directory, run `npx wrangler login`.
3. Run `npx wrangler deploy`.
4. Cloudflare will publish a URL similar to `https://craigslist-mall.<your-account-subdomain>.workers.dev`.
5. Open the published URL and verify the homepage, navigation, images/assets, and mobile layout.
6. Only after the Worker URL is verified should it be shared with clients.

The exact account subdomain is assigned/configured in the Cloudflare account and cannot be chosen or guaranteed by this repository.

## Important

- No paid custom domain is required for the `workers.dev` URL.
- The public URL will contain `workers.dev` (not `onrender.com`).
- Cloudflare is an additional reverse-proxy layer; Render continues to serve the website.
- Keep the Render Static Site active. Do not delete it while the Worker depends on it.
- Cloudflare describes `workers.dev` as intended for personal or hobby projects, not business-critical production traffic. For a fully professional production hostname, a custom domain is the reliable option.

## Source

- Proxy implementation: `src/index.js`
- Configuration: `wrangler.toml`

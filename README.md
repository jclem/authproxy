# Authproxy

Use one OAuth callback URL across preview deployments. Register
`https://authproxy.dev/redirect` with your provider, then visit
[Authproxy](https://authproxy.dev) in the browser you use for sign-in and save
your preview's callback URL.

Forwarding expires 24 hours after you save a destination. Older entries with
no timestamp also require confirmation. Review the saved URL and save it again
before restarting sign-in. Expiration stops forwarding but leaves the URL in
this browser until you clear or replace it.

The destination stays in this browser's local storage under `redirectUrl`.
Only save a trusted HTTP or HTTPS destination. After a three-second countdown,
Authproxy forwards the provider's query parameters and fragment to that URL.
Existing query parameters are kept. A provider fragment replaces any saved fragment.
Your application still handles OAuth state validation and token exchange.

## Development

Use Node 26 and pnpm. With mise installed, run the following commands.

```sh
mise install
pnpm install --frozen-lockfile
mise dev
```

Save a local destination, then open `/redirect?code=demo&state=test#example`
on the same origin to exercise the callback. In development, the displayed and
copied callback URL uses the current origin (normally `http://localhost:5173/redirect`).
Production builds use `https://authproxy.dev/redirect`.

Run `mise check` for all `check:*` tasks, or run an individual task such as
`mise check:lint`. The checks cover formatting, linting, TypeScript, tests,
and the production build. Use `mise fix` to apply Oxfmt and Oxlint fixes.

## Cloudflare

Vite+ builds two static pages into `dist/`. Workers Static Assets serves
`redirect.html` at `/redirect` without a Worker script. Run `pnpm run build`
and `pnpm exec wrangler dev --local` to preview the built site locally.

`pnpm run deploy` builds and publishes the assets with Wrangler. Configure
the custom domain in Cloudflare. Keep the Node version in `.node-version`
aligned with `mise.toml` for Cloudflare builds.

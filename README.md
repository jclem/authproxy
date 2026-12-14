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
Only save a trusted HTTPS destination. HTTP is allowed for local development on
`localhost`, `127.0.0.1` and `[::1]`. After a three-second countdown,
Authproxy forwards the provider's query parameters and fragment to that URL.
Existing query parameters are kept. A provider fragment replaces any saved fragment.
Your application still handles OAuth state validation and token exchange.

## Using Authproxy safely

Use a separate OAuth client for development with test accounts and minimal
scopes. Anyone who controls your saved preview can receive the OAuth response.
Check who owns the deployment before signing in, especially if a preview URL
can be reassigned. Clear the saved destination when you're done.

- Use the authorization code flow with PKCE (`S256`). Keep the verifier in
  your app. Avoid implicit flows that put bearer tokens in the browser URL.
- Generate a fresh, unpredictable `state` for each sign-in and verify it
  against the initiating session before redeeming the code. Authproxy forwards
  the response without verifying it.
- Use the same `redirect_uri` at the token endpoint as in the authorization
  request (`https://authproxy.dev/redirect` for the hosted service).
  Keep client secrets out of URLs and browser storage.

The saved destination is shared by tabs on the same origin in this browser
profile. Switching previews can affect an in-progress sign-in. The countdown
gives you a chance to cancel, but it cannot verify the destination for you.

You also trust Authproxy's deployed JavaScript and hosting provider. The
callback query string reaches Cloudflare and may appear in request logs.
The browser keeps the fragment out of the HTTP request, but page scripts
can read it. Treat callback URLs as sensitive when sharing logs or screenshots.

See [OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700).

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

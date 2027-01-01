# Production Deployment Checklist

## Central platform
- Run `npm install` and `npm run build`.
- Deploy the contents of `dist/` to Cloudflare Pages (build command `npm run build`, output directory `dist`).
- Configure a custom domain and HTTPS.
- Add privacy policy, terms, refund policy and a real support contact before accepting orders.

## Independent client websites
- Export a client profile from Studio as JSON for a portable content record.
- Generate and review the standalone HTML output.
- Replace sample assets with client-authorized assets.
- Deploy each client site as a separate Pages project or other independent static host.
- Connect the client's domain and verify DNS/HTTPS.
- Record site owner, domain owner, repository owner, hosting account owner and renewal responsibility in writing.

## Secure CMS before commercial launch
- Select an OAuth/OIDC identity provider.
- Implement server-side callback and session cookies (`HttpOnly`, `Secure`, `SameSite`).
- Store secrets in server-side environment bindings only.
- Implement per-client authorization and project membership.
- Add durable database and asset storage.
- Add audit log, rate limiting, backup/restore and session revocation.
- Test cross-client access denial and token leakage.
- Do not use localStorage as authentication or as the authoritative copy of client data.

## Commercial readiness
- Confirm current hosting provider terms and free-tier limits.
- Validate package prices with prospective customers.
- Explain what is included in each package, revisions, domain, hosting and support.
- Collect the agreed deposit before provisioning.
- Obtain permission for all photos, text, logos and portfolio materials.

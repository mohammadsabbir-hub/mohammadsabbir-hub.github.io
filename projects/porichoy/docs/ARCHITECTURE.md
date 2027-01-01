# Porichoy — Technical Architecture

## Locked product decisions
- Product name: Porichoy (পরিচয়)
- Scope: Full product direction
- Studio: Advanced visual editor with live preview
- Deployment: Independent client websites
- Source delivery: manual upload by owner; no GitHub account access by the builder

## System boundaries

### Central platform
The central platform is the public acquisition and creation experience: marketing pages, theme catalogue, Live Studio, package information, order handoff and (future production) operator console.

### Independent client sites
Each purchased portfolio is generated and deployed as an independent static site. It owns its own assets, content, domain and deployment lifecycle. Client websites must not depend on the central Porichoy runtime to render.

### Shared theme contract
All four themes consume the same typed `Profile` contract. Theme-specific rendering must not mutate content. This keeps the CMS schema reusable while allowing visual differentiation.

## Current implementation
- React 18 + TypeScript + Vite.
- Framer Motion for transitions.
- CSS design system, responsive layouts.
- Browser-local studio draft persistence.
- JSON export and standalone HTML export.
- WhatsApp enquiry handoff.

## Production target architecture
1. Public platform: static Vite build on Cloudflare Pages or equivalent.
2. Identity: OAuth/OIDC provider with server-side session handling.
3. API: serverless Worker with strict origin checks, schema validation, rate limiting and audit logging.
4. Data: durable database for accounts, projects, orders and deployment state.
5. Assets: object storage with signed upload URLs and per-project access policies.
6. Provisioning: isolated repository or deployment project per client; least-privilege credentials held only in server-side secrets.
7. Publishing: validated content commit/build/deploy pipeline per client project.
8. CMS: client-scoped access; admin roles separate from client roles.

## Security invariants
- Never ship provider tokens in browser bundles, localStorage or generated client code.
- A client may access only projects explicitly assigned to that identity.
- Validate all content server-side, including image URLs and project limits.
- Use signed uploads and restrict file types and sizes.
- Protect publishing endpoints with CSRF/origin checks, rate limits and audit logs.
- Keep domain ownership and billing responsibility explicit in the customer agreement.

## Current vs production
The delivered frontend is usable as a local interactive product demo and static site generator. Production authentication, shared persistence, payments, automated provisioning and secure publishing require provider credentials and a deployed backend. These are intentionally not faked in the browser.

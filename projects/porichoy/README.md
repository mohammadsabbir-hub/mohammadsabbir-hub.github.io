# Porichoy — Portfolio Studio

A React + TypeScript portfolio creation platform with four themes, a real-time browser-based studio, local draft persistence, WhatsApp enquiry flow, and standalone HTML export.

## Run locally
1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

## Production build
Run `npm run build`. The deployable central platform is generated in `dist/`.

## What is implemented
- Responsive Porichoy marketing website.
- Four distinct portfolio theme directions: Neon Dev, Cinematic, Bento and Editorial.
- Advanced live studio with instant text, profile image URL, accent colour, skills and project editing.
- Desktop, tablet and mobile preview widths.
- Browser-local draft persistence.
- JSON content export.
- Standalone HTML portfolio export.
- WhatsApp order enquiry handoff (user reviews and sends the message).
- Client-independent static website output.

## Important deployment and security boundary
This repository is a complete frontend product foundation, not a production multi-tenant SaaS backend. The current studio draft is stored in the visitor's browser. There is no production identity provider, payment processing, secure admin authentication, server-side order database, or automated GitHub/Cloudflare provisioning configured. Do not treat localStorage as secure authentication or shared client storage.

For production client delivery, deploy each generated client website independently. To enable a secure CMS, connect a server-side identity provider and a server API with per-client authorization before exposing publishing credentials. Never place GitHub tokens or other secrets in frontend code.

See `docs/ARCHITECTURE.md` and `docs/PRODUCTION-DEPLOYMENT.md`.

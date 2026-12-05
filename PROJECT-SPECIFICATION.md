# Sabbir Portfolio — Project Specification

## Product
A personal professional portfolio for Mohammad Sabbir Hossain, with a data-driven public website and a browser-based content management system.

## Hosting and source of truth
- GitHub repository: `mohammadsabbir-hub/mohammadsabbir-hub.github.io`
- Production branch: `main`
- Hosting: GitHub Pages
- Build and deployment: GitHub Actions
- Custom domain: `sabbir.dpdns.org`
- DNS provider: DigitalPlat
- No Cloudflare Pages, Workers, or other hosting runtime is required.

## Architecture
- Static HTML, CSS and JavaScript frontend.
- JSON files in `content/` are the source of truth for editable website content.
- `/admin/` is the private-by-obscurity CMS interface; it is not an authentication boundary. Repository write access is protected by a GitHub fine-grained token entered at publish time.
- CMS publishing commits content changes to `main` using the GitHub Git Database API.
- A push to `main` triggers `.github/workflows/pages.yml`, which runs `npm run build` and deploys the `dist/` artifact to GitHub Pages.
- `scripts/build.mjs` generates custom page routes, a 404 page, and a sitemap.

## Operational requirements
- GitHub Pages source must be set to **GitHub Actions**.
- Workflow permissions must include `pages: write` and `id-token: write`.
- Keep the root `CNAME` file containing only `sabbir.dpdns.org`.
- The CMS token must have repository Contents read/write access and must never be committed.

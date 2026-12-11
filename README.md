# Sabbir Portfolio — GitHub Pages + GitHub-only CMS

This repository is the single source of truth for the public portfolio and its browser-based CMS. Hosting, source control, content publishing and deployment all run through GitHub. No Cloudflare account, Pages project, Worker, or external hosting service is required.

## Production configuration

- Repository: `mohammadsabbir-hub/mohammadsabbir-hub.github.io`
- Production branch: `main`
- Custom domain: `sabbir.dpdns.org`
- Hosting: GitHub Pages
- Build/deployment: GitHub Actions (`.github/workflows/pages.yml`)
- Build command: `npm run build`
- Artifact directory: `dist`
- CMS: `/admin/`

## One-time GitHub Pages setup

1. Open repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Keep the custom domain set to `sabbir.dpdns.org`.
4. Ensure **Enforce HTTPS** is enabled when GitHub makes it available.
5. Confirm the `CNAME` file remains in the repository root.

The DNS zone should continue to be managed at DigitalPlat. For the apex domain, use GitHub Pages A records; for `www`, use a CNAME to `mohammadsabbir-hub.github.io`. GitHub Pages can automatically redirect the `www` variant to the configured apex domain when both DNS variants are correctly configured.

## Deployment workflow

Every push to `main` runs the GitHub Actions workflow. It validates the content, generates the homepage and static custom-page routes, then deploys `dist` to GitHub Pages. The workflow can also be started manually from the repository's Actions tab.

## CMS publishing

Open `https://sabbir.dpdns.org/admin/`. The CMS first displays a GitHub token login screen. Enter a fine-grained personal access token scoped only to this repository, with **Contents: Read and write** permission and Metadata read access. The browser verifies the token with GitHub's `/user` and repository endpoints, checks that the authenticated GitHub username matches the configured repository owner, and then keeps the token only in JavaScript memory for this page session. The token is not written to localStorage, sessionStorage, cookies, drafts, or repository files. Reloading or opening a fresh tab requires authentication again. Publishing uses the same in-memory token and creates one commit on `main`; that commit triggers the GitHub Pages workflow. This is a client-side access gate only: GitHub Pages still serves the public admin HTML/JavaScript and public content files, so it does not provide server-enforced confidentiality or prevent a technically capable visitor from bypassing the UI. Do not use a token with access to other repositories or account administration.

The CMS supports local drafts, preview, content export, page management, and profile-image updates. A local draft remains in that browser until published.

## Local build verification

Requires Node.js 20 or later:

```bash
npm run build
```

The generated static site is written to `dist/`. Do not manually edit generated files in `dist`; edit the source files and content JSON instead.

## Important safeguards

- Keep `CNAME` in the repository root.
- Do not add Cloudflare `_headers` or `_redirects` files; GitHub Pages does not use them.
- Do not configure Cloudflare Pages as a deployment target.
- Do not commit personal access tokens or other secrets.
- Keep the custom domain configured on this repository only.

## Universal Project Manager

Open `admin/` and select **Universal projects**. You can import a complete website as a ZIP, select multiple files, or choose a project folder. Each upload must contain a root `index.html`; project files retain their directory structure.

Published project URLs use `https://sabbir.dpdns.org/<project-slug>/`. Original files are stored under `projects/<project-slug>/` and the static build creates a full-screen route shell for each project. The project runs inside a sandboxed iframe so its JavaScript cannot read or manipulate the parent portfolio CMS. This isolation is intentional because arbitrary uploaded JavaScript served from the same domain would otherwise have same-origin access to the CMS.

The Visual editor previews the HTML/CSS structure with scripts disabled, and supports selecting/editing leaf text, image/media URLs, alt text, links, inline styles, duplicating, reordering and deleting elements. Use Advanced Source mode for full HTML/CSS/JS editing and dynamic application behavior. Project file drafts are stored in browser IndexedDB until publishing.

ZIP import supports ordinary stored/deflate ZIP files; encrypted ZIP and ZIP64 archives are not supported. If a ZIP cannot be unpacked, use the folder upload option. The browser import limit is 150 MB per project.


## Blog publishing

Open `/admin/` and select **Blog manager**. Create an article, add content blocks in reading order, save it as a draft, then set its status to Published and use the existing GitHub publishing workflow. The build generates `/blog/`, individual article pages, category archives, an RSS feed and sitemap entries. Images are stored under `assets/blog/images/`. Large videos should use YouTube or Vimeo embeds; MP4 links are also supported.

# GitHub-only deployment conversion

- Restored the complete portfolio homepage and CMS from the supplied portfolio 2.0 source package; the previous main-branch package contained only a redirect page.
- Preserved the `sabbir.dpdns.org` custom domain in the root `CNAME` file.
- Replaced Cloudflare Pages deployment instructions and CMS status messages with GitHub Actions / GitHub Pages instructions.
- Added a GitHub Pages Actions workflow that builds the site into `dist` and deploys it.
- Removed Cloudflare-only `_headers` and `_redirects` files.
- Updated public project/service/skill labels to remove Cloudflare deployment references.
- Kept the existing portfolio theme, assets, CMS editor, content schema, and GitHub API publishing flow.

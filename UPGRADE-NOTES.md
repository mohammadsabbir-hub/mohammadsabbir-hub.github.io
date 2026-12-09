# GitHub-only deployment conversion

- Restored the complete portfolio homepage and CMS from the supplied portfolio 2.0 source package; the previous main-branch package contained only a redirect page.
- Preserved the `sabbir.dpdns.org` custom domain in the root `CNAME` file.
- Replaced Cloudflare Pages deployment instructions and CMS status messages with GitHub Actions / GitHub Pages instructions.
- Added a GitHub Pages Actions workflow that builds the site into `dist` and deploys it.
- Removed Cloudflare-only `_headers` and `_redirects` files.
- Updated public project/service/skill labels to remove Cloudflare deployment references.
- Kept the existing portfolio theme, assets, CMS editor, content schema, and GitHub API publishing flow.

## December 2026 — Universal Project Manager + Responsive hardening

- Added `content/projects/index.json` as the manifest for independently designed project websites.
- Project Manager accepts ZIP archives, multi-file uploads, and complete folder uploads. ZIP extraction is handled in-browser (stored/deflate ZIP; ZIP64/encrypted archives are not supported).
- Project source files are kept in IndexedDB drafts and published under `projects/<slug>/`; the build creates a full-viewport `/<slug>/` route shell that loads the independent project in a sandboxed iframe.
- Added project preview, visual element editing (text leaf nodes, media source, alt text, links, inline styles, duplicate, reorder and delete), advanced source editing, adding files, replacing a project folder, unpublishing, and deleting projects.
- Added independent project URLs to the sitemap. Draft/unpublished projects are excluded from the public build.
- Strengthened portfolio and CMS responsive rules for small phones, standard phones, tablets, laptops and desktop widths while retaining the existing dark/lime theme.
- Publishing still uses the existing GitHub Contents/Tree/Commit flow and GitHub Actions Pages deployment; no Cloudflare runtime or paid server was introduced.

Operational notes:
- A project must contain a root `index.html`.
- ZIP64, encrypted ZIPs, and ZIP compression methods other than stored/deflate are not supported; folder upload is the fallback.
- ZIP upload is limited to 150 MB per project in the browser importer. Very large projects or projects with thousands of files may exceed GitHub API practical limits.
- Visual preview/editing is available for projects already published at their project URL. New projects can be edited immediately in Advanced Source mode and previewed after first publish.
- The visual editor previews HTML/CSS with project scripts disabled, edits the selected page DOM and saves it back to `index.html`; complex app state and script-generated DOM should be reviewed in Advanced Source mode before publishing.
- Live project JavaScript runs in an opaque-origin sandbox without `allow-same-origin`, preventing it from reading the parent portfolio/CMS. As a security trade-off, APIs that require same-origin cookies or localStorage may not work inside uploaded projects.
- Project source files are available under `/projects/<slug>/`; use relative asset paths rather than root-absolute paths such as `/assets/app.css` inside uploaded sites.


## December 2026 — CMS device media uploads (v2.3)

- Added direct device image upload controls to image-like fields in the Main Portfolio Editor, including project-card images. Existing external image URL fields remain available.
- Uploaded main-portfolio media is queued in IndexedDB and committed to `assets/cms-media/` in the same GitHub publishing commit as the content JSON. The saved content uses a repository-relative site path.
- Added device image upload to the Universal Project Editor visual inspector. After selecting an image/media element in the preview, an image can be added under that project's `assets/cms-media/` folder and assigned to the selected element.
- Universal Project Editor media is saved with the project's file draft and published under `projects/<slug>/assets/cms-media/`, separate from main portfolio media.
- Accepted formats: JPG, PNG, WebP, GIF and AVIF. Maximum 8 MB per image.
- Bumped CMS cache version to 3.4 and displayed version to 2.3.
- Validation performed: JavaScript syntax check and production build. Device/browser GitHub publishing still requires live acceptance testing with a GitHub token that has Contents read/write permission.


## December 2026 — Blog publishing integration + project registry recovery

- Added a Blog Manager module inside the existing `/admin/` CMS; no separate repository or public hosting service is required.
- Added a block-based article editor supporting headings, paragraphs, images with alt text/captions, YouTube/Vimeo/MP4 video embeds, quotes, lists, code and dividers.
- Added article drafts, publication status, categories, cover images and article-specific static routes.
- Added static generation for `/blog/`, `/blog/<slug>/` and `/blog/category/<category>/`, plus Article structured data, canonical URLs, sitemap entries and RSS feed.
- Added reader light/dark switching with a persisted browser preference and responsive editorial typography.
- Added a Blog link to the existing main navigation.
- Fixed Universal Project Manager listing resilience: published portfolio cards carrying `universalProjectSlug` are reconciled with the project registry. This recovers existing projects such as HypeSIGNAL in the CMS list if the two content indexes become temporarily inconsistent. The original registry remains the source for project file editing and publishing.
- Bumped CMS asset cache versions to 3.5 to avoid stale browser-cached admin scripts/styles.
- Validation: JavaScript syntax checks, production build, HypeSIGNAL route output, sample article output, category archive, RSS feed and sitemap generation.


## December 2026 — Editorial quote and callout blocks (v2.5)

- Added a reusable Editorial Quote block with independently configurable Light/Dark background and text colors, corner radius, alignment, italic styling and optional attribution.
- Added a reusable Callout / Key Takeaway block with Neutral, Information, Success and Warning tones, optional heading and caption.
- Added block duplication in the article editor; quote and callout blocks can be inserted between any existing content blocks and reordered.
- Added theme-aware static rendering for quote/callout blocks. User-supplied color values are restricted to six-digit hexadecimal colors; unsupported values fall back to safe defaults. The Blog Settings default reader theme is now respected on first visit, while a reader’s saved preference takes precedence.
- Bumped CMS asset cache version to 3.6 so browsers fetch the updated editor.
- Validation: JavaScript syntax checks, production build, sample article render test for quote/callout output and Light/Dark CSS selectors.


## December 2026 — Public Blog navigation visibility fix (v3.7)

- Added a public-header navigation guard so Blog is always present at `/blog/`, even when an older CMS navigation payload or saved preview draft omits it.
- Normalized `content/navigation.json` and the generated `dist/content/navigation.json` during every production build.
- Preserved the existing portfolio navigation, styling, CTA, and mobile menu behavior.


## December 2026 — Blog publishing workflow fix (v3.8)

- Added an explicit “Mark this article as Published” action in the article editor.
- Added a “Publish” action for each draft in the Blog Manager article list.
- Clarified the status choices: Draft is not public; Published is included in the public Blog build.
- Preserved `blogArticles` and `blogSettings` in the browser draft after a successful GitHub publish.
- The site-wide “Publish to website” action still performs the GitHub commit and triggers the existing Pages workflow; marking an article Published is a separate intentional step.
- Updated the visible CMS version label to 2.6 so the deployed publishing fix is identifiable.

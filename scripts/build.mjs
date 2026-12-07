import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const excluded = new Set(['.git', '.github', 'dist', 'node_modules', 'scripts', 'README.md', 'UPGRADE-NOTES.md', 'PROJECT-SPECIFICATION.md', 'package.json', 'projects']);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

function copyTree(source, destination) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (excluded.has(entry.name) || entry.name === '.DS_Store') continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      copyTree(from, to);
    } else {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
  }
}

copyTree(root, output);
const homeFile = path.join(root, 'content', 'home.json');
const home = JSON.parse(fs.readFileSync(homeFile, 'utf8'));
if (!home.site?.name || !home.hero?.headline) throw new Error('Homepage is missing required profile or hero content.');
// Universal uploaded project websites are copied as-is, preserving each project's
// independent HTML, CSS, JavaScript, assets and directory structure.
const projectManifestFile = path.join(root, 'content', 'projects', 'index.json');
const projectManifest = fs.existsSync(projectManifestFile) ? JSON.parse(fs.readFileSync(projectManifestFile, 'utf8')) : { projects: [] };
const projectSlugs = new Set();
for (const project of projectManifest.projects || []) {
  if (project.status === 'draft') continue;
  if (!project.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || projectSlugs.has(project.slug)) {
    throw new Error(`Invalid or duplicate project slug: ${project.slug}`);
  }
  projectSlugs.add(project.slug);
  if (!project.files?.includes('index.html')) throw new Error(`Project ${project.slug} must include an index.html entry point.`);
  const sourceDir = path.join(root, 'projects', project.slug);
  if (!fs.existsSync(path.join(sourceDir, 'index.html'))) throw new Error(`Missing projects/${project.slug}/index.html`);
  // Keep uploaded code outside the CMS origin's active document. The public
  // route is a sandboxed full-viewport shell; project scripts cannot access
  // the parent portfolio or CMS through same-origin APIs.
  const destinationDir = path.join(output, 'projects', project.slug);
  fs.mkdirSync(destinationDir, { recursive: true });
  copyTree(sourceDir, destinationDir);
  const title = String(project.title || project.slug).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const description = String(project.description || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shellDir = path.join(output, project.slug);
  fs.mkdirSync(shellDir, { recursive: true });
  fs.writeFileSync(path.join(shellDir, 'index.html'), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><title>${title}</title>${description ? `<meta name="description" content="${description}">` : ''}<style>html,body{margin:0;width:100%;min-height:100%;overflow:hidden;background:#fff}iframe{display:block;border:0;width:100%;height:100vh;height:100dvh}</style></head><body><iframe title="${title}" src="/projects/${project.slug}/index.html" sandbox="allow-scripts allow-forms allow-popups allow-downloads" referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>\n`);
}
const manifestFile = path.join(root, 'content', 'pages', 'index.json');
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { pages: [] };
const assetHash = relativePath => crypto
  .createHash('sha256')
  .update(fs.readFileSync(path.join(root, relativePath)))
  .digest('hex')
  .slice(0, 12);

const cssVersion = assetHash('assets/site.css');
const jsVersion = assetHash('assets/site.js');
const template = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('/assets/site.css', `/assets/site.css?v=${cssVersion}`)
  .replace('/assets/site.js', `/assets/site.js?v=${jsVersion}`);
fs.writeFileSync(path.join(output, 'index.html'), template);
const validSlug = slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
const seen = new Set();
for (const page of manifest.pages || []) {
  if (!page.slug || !validSlug(page.slug) || seen.has(page.slug)) throw new Error(`Invalid or duplicate custom page slug: ${page.slug}`);
  seen.add(page.slug);
  const source = path.join(root, 'content', 'pages', `${page.slug}.json`);
  if (!fs.existsSync(source)) throw new Error(`Missing custom page source: content/pages/${page.slug}.json`);
  JSON.parse(fs.readFileSync(source, 'utf8'));
  const destination = path.join(output, page.slug, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, template);
}
fs.writeFileSync(path.join(output, '404.html'), template);
const sitemapUrls = ['https://sabbir.dpdns.org/', ...(manifest.pages || []).map(page => `https://sabbir.dpdns.org/${page.slug}/`), ...(projectManifest.projects || []).filter(project => project.status !== 'draft').map(project => `https://sabbir.dpdns.org/${project.slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <url><loc>${url}</loc><changefreq>monthly</changefreq></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(output, 'sitemap.xml'), sitemap);
console.log(`Build complete: ${manifest.pages?.length || 0} custom page(s), ${projectManifest.projects?.length || 0} independent project site(s), homepage, CMS and static assets.`);

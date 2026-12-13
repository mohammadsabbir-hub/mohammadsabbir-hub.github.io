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
// Public navigation guard: Blog is a first-class public destination.
const publicNavigationPath = path.join(output, 'content', 'navigation.json');
const publicNavigation = fs.existsSync(publicNavigationPath)
  ? JSON.parse(fs.readFileSync(publicNavigationPath, 'utf8'))
  : { header: [], footer: [], cta: {} };
if (!Array.isArray(publicNavigation.header)) publicNavigation.header = [];
const blogNavigationItem = publicNavigation.header.find(item =>
  String(item?.label || '').trim().toLowerCase() === 'blog' ||
  String(item?.href || '').replace(/\/+$/, '').toLowerCase() === '/blog'
);
if (blogNavigationItem) {
  Object.assign(blogNavigationItem, { label: 'Blog', href: '/blog/', enabled: true });
} else {
  publicNavigation.header.push({ label: 'Blog', href: '/blog/', enabled: true });
}
fs.writeFileSync(publicNavigationPath, JSON.stringify(publicNavigation, null, 2) + '\n');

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

// Blog publishing: generate a static, indexable page for each published article.
const blogRoot = path.join(root, 'content', 'blog');
const blogIndexPath = path.join(blogRoot, 'index.json');
const blogSettingsPath = path.join(blogRoot, 'settings.json');
const blogIndex = fs.existsSync(blogIndexPath) ? JSON.parse(fs.readFileSync(blogIndexPath, 'utf8')) : { articles: [] };
const blogSettings = fs.existsSync(blogSettingsPath) ? JSON.parse(fs.readFileSync(blogSettingsPath, 'utf8')) : {};
const articleRecords = [];
const htmlEscape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validBlogSlug = slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug || ''));
const safeDate = value => { const d = new Date(value || Date.now()); return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString(); };
const dateLabel = value => new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(value));
const readTime = blocks => { const words = (blocks || []).map(b => [b.text, ...(b.items || []), b.caption].filter(Boolean).join(' ')).join(' ').trim().split(/\s+/).filter(Boolean).length; return Math.max(1, Math.ceil(words / 220)); };
function safeHex(value, fallback) { return /^#[0-9a-f]{6}$/i.test(String(value || '')) ? String(value) : fallback; }
function renderBlogBlock(block) {
  const type = block?.type || 'paragraph';
  if (type === 'heading') { const level = [2,3,4].includes(Number(block.level)) ? Number(block.level) : 2; return `<h${level}>${htmlEscape(block.text)}</h${level}>`; }
  if (type === 'paragraph') return `<p>${htmlEscape(block.text).replace(/\n/g, '<br>')}</p>`;
  if (type === 'quote') {
    const bgLight = safeHex(block.backgroundLight, '#eae8e0');
    const textLight = safeHex(block.textLight, '#34332e');
    const bgDark = safeHex(block.backgroundDark, '#242820');
    const textDark = safeHex(block.textDark, '#e9ece5');
    const radius = [12,20,28].includes(Number(block.radius)) ? Number(block.radius) : 28;
    const align = block.align === 'center' ? 'center' : 'left';
    return `<figure class="editorial-quote" style="--quote-bg-light:${bgLight};--quote-text-light:${textLight};--quote-bg-dark:${bgDark};--quote-text-dark:${textDark};--quote-radius:${radius}px;--quote-align:${align}"><blockquote class="${block.italic === false ? 'not-italic' : ''}">${htmlEscape(block.text || '').replace(/\n/g, '<br>')}</blockquote>${block.caption ? `<figcaption>${htmlEscape(block.caption)}</figcaption>` : ''}</figure>`;
  }
  if (type === 'callout') {
    const tone = ['neutral','info','success','warning'].includes(block.tone) ? block.tone : 'neutral';
    return `<aside class="article-callout tone-${tone}">${block.title ? `<h3>${htmlEscape(block.title)}</h3>` : ''}<p>${htmlEscape(block.text || '').replace(/\n/g, '<br>')}</p>${block.caption ? `<small>${htmlEscape(block.caption)}</small>` : ''}</aside>`;
  }
  if (type === 'image') { if (!block.src) return ''; return `<figure><img src="${htmlEscape(block.src)}" alt="${htmlEscape(block.alt || '')}" loading="lazy"><figcaption>${htmlEscape(block.caption || block.alt || '')}</figcaption></figure>`; }
  if (type === 'video') {
    const url = String(block.url || '').trim();
    let embed = '';
    try {
      const u = new URL(url);
      if (u.protocol === 'https:' && ['www.youtube.com','youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname)) {
        const id = u.hostname === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : (u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop());
        if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) embed = `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Article video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      } else if (u.protocol === 'https:' && ['vimeo.com','www.vimeo.com'].includes(u.hostname)) {
        const id = u.pathname.split('/').filter(Boolean).pop();
        if (/^\d+$/.test(id)) embed = `<iframe src="https://player.vimeo.com/video/${id}" title="Article video" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      } else if (u.protocol === 'https:' && ['facebook.com','www.facebook.com','m.facebook.com','web.facebook.com'].includes(u.hostname) && (/^\/share\/v\//.test(u.pathname) || /^\/share\/r\//.test(u.pathname) || /^\/watch\/?$/.test(u.pathname) || /^\/reel\//.test(u.pathname) || /^\/videos\//.test(u.pathname) || /^\/plugins\/video\.php$/.test(u.pathname) || /^\/.+\/videos\//.test(u.pathname))) {
        const facebookUrl = u.toString();
        const playerUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(facebookUrl)}&show_text=false&width=560`;
        embed = `<iframe src="${htmlEscape(playerUrl)}" title="Facebook video" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen scrolling="no" frameborder="0" referrerpolicy="strict-origin-when-cross-origin"></iframe><a class="video-source-link" href="${htmlEscape(facebookUrl)}" target="_blank" rel="noopener noreferrer">Open video on Facebook</a>`;
      } else if (u.protocol === 'https:' && /\.mp4$/i.test(u.pathname)) {
        embed = `<video controls preload="metadata" src="${htmlEscape(u.toString())}"></video>`;
      }
    } catch {}
    return embed ? `<figure class="video-block">${embed}${block.caption ? `<figcaption>${htmlEscape(block.caption)}</figcaption>` : ''}</figure>` : `<p class="embed-warning">Video URL not supported. Use a YouTube, Vimeo, Facebook video/Reel, or direct MP4 URL.</p>`;
  }
  if (type === 'list') return `<ul>${(block.items || []).map(item => `<li>${htmlEscape(item)}</li>`).join('')}</ul>`;
  if (type === 'code') return `<pre><code>${htmlEscape(block.text)}</code></pre>`;
  if (type === 'divider') return '<hr>';
  return '';
}
const blogCss = `:root{color-scheme:light;--bg:#f7f6f2;--panel:#fff;--text:#292923;--muted:#706f68;--line:#e4e1d8;--accent:#8a9d42}html[data-theme="dark"]{color-scheme:dark;--bg:#111411;--panel:#191e19;--text:#e9ece5;--muted:#a1a99d;--line:#303a30;--accent:#c5ff4a}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:Inter,"Noto Sans Bengali",system-ui,sans-serif;line-height:1.7;transition:background .2s,color .2s}a{color:inherit}.blog-shell{max-width:1120px;margin:auto;padding:0 24px}.blog-nav{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}.blog-brand{text-decoration:none;font-weight:800;letter-spacing:.08em}.blog-nav-right{display:flex;align-items:center;gap:18px}.blog-nav a{font-size:14px;text-decoration:none}.theme-toggle{border:1px solid var(--line);border-radius:99px;background:var(--panel);color:var(--text);padding:8px 13px;cursor:pointer}.blog-hero{padding:76px 0 42px;max-width:760px}.eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:700}.blog-hero h1{font-size:clamp(38px,6vw,64px);line-height:1.08;letter-spacing:-.045em;margin:14px 0}.blog-hero p{font-size:18px;color:var(--muted);max-width:650px}.blog-categories{display:flex;gap:9px;flex-wrap:wrap;margin:8px 0 12px}.blog-categories a{border:1px solid var(--line);border-radius:99px;padding:7px 12px;text-decoration:none;color:var(--muted);font-size:12px}.blog-categories a:hover{border-color:var(--accent);color:var(--text)}.article-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;padding:24px 0 80px}.article-card{overflow:hidden;border:1px solid var(--line);background:var(--panel);border-radius:14px;text-decoration:none;transition:transform .2s,border-color .2s}.article-card:hover{transform:translateY(-3px);border-color:var(--accent)}.article-card img{width:100%;aspect-ratio:16/9;object-fit:cover;background:var(--line)}.article-card-body{padding:18px}.article-meta{font-size:11px;color:var(--muted);letter-spacing:.04em}.article-card h2{font-size:20px;line-height:1.3;margin:9px 0}.article-card p{font-size:14px;color:var(--muted);margin:0}.article-page{max-width:760px;margin:0 auto;padding:64px 24px 100px}.article-page h1{font-size:clamp(34px,5vw,56px);line-height:1.12;letter-spacing:-.04em;margin:14px 0 18px}.article-deck{font-size:20px;line-height:1.6;color:var(--muted)}.article-cover{width:100%;max-height:520px;object-fit:cover;border-radius:12px;margin:32px 0}.article-body{font-family:Inter,"Noto Sans Bengali",system-ui,sans-serif;font-size:18px;line-height:1.85;overflow-wrap:anywhere}.article-body p{margin:0 0 24px}.article-body h2{font-size:30px;line-height:1.25;margin:48px 0 18px;letter-spacing:-.025em}.article-body h3{font-size:24px;line-height:1.3;margin:38px 0 14px}.article-body h4{font-size:20px;margin:30px 0 12px}.article-body figure{margin:34px 0}.article-body figure img{display:block;width:100%;height:auto;border-radius:12px}.article-body figcaption{font-size:13px;color:var(--muted);text-align:center;margin-top:9px}.article-body blockquote{border-left:3px solid var(--accent);margin:30px 0;padding:8px 0 8px 22px;font-size:22px;line-height:1.6}.article-body .editorial-quote{margin:34px 0}.article-body .editorial-quote blockquote{margin:0;padding:28px 34px;border:0;border-radius:var(--quote-radius,28px);background:var(--quote-bg-light,#eae8e0);color:var(--quote-text-light,#34332e);font-size:clamp(22px,3vw,34px);line-height:1.65;text-align:var(--quote-align,left);font-weight:400}.article-body .editorial-quote blockquote.not-italic{font-style:normal}.article-body .editorial-quote figcaption{margin-top:12px;text-align:left}.article-body .article-callout{margin:30px 0;padding:22px 24px;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:12px;background:var(--panel)}.article-body .article-callout h3{font-size:17px;line-height:1.4;margin:0 0 7px}.article-body .article-callout p{margin:0}.article-body .article-callout small{display:block;margin-top:10px;color:var(--muted)}.article-body .article-callout.tone-info{border-left-color:#5b9bd5}.article-body .article-callout.tone-success{border-left-color:#55a878}.article-body .article-callout.tone-warning{border-left-color:#d49b45}html[data-theme="dark"] .article-body .editorial-quote blockquote{background:var(--quote-bg-dark,#242820);color:var(--quote-text-dark,#e9ece5)}.article-body ul{padding-left:24px;margin:0 0 24px}.article-body li{padding:4px 0}.article-body pre{overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:18px;font-size:14px}.article-body hr{border:0;border-top:1px solid var(--line);margin:38px 0}.video-block iframe,.video-block video{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000}.video-block .video-source-link{display:inline-block;margin-top:9px;font-size:13px;color:var(--muted);text-decoration:underline}.article-footer{border-top:1px solid var(--line);margin-top:54px;padding-top:22px;color:var(--muted);font-size:13px}.blog-empty{padding:50px 0;color:var(--muted)}.blog-footer{border-top:1px solid var(--line);padding:28px 0;color:var(--muted);font-size:12px}@media(max-width:850px){.article-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.blog-shell{padding:0 17px}.blog-nav{height:64px}.blog-nav-right{gap:12px}.blog-hero{padding:52px 0 25px}.blog-hero p{font-size:16px}.article-grid{grid-template-columns:1fr;gap:15px}.article-page{padding:42px 18px 70px}.article-deck{font-size:17px}.article-body{font-size:16.5px;line-height:1.8}.article-body h2{font-size:25px}.article-body h3{font-size:21px}.article-body .editorial-quote blockquote{padding:22px 20px;font-size:22px}.article-body .article-callout{padding:18px}}`;
const defaultReaderTheme = ['light','dark'].includes(blogSettings.theme) ? blogSettings.theme : 'system';
const themeScript = `(()=>{const key='sabbir-blog-theme';const root=document.documentElement;let saved='${defaultReaderTheme}';try{saved=localStorage.getItem(key)||saved}catch{}const apply=t=>{const v=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;root.dataset.theme=v;const b=document.querySelector('[data-theme-toggle]');if(b)b.textContent=v==='dark'?'☀ Light mode':'☾ Dark mode'};apply(saved);document.addEventListener('click',e=>{const b=e.target.closest('[data-theme-toggle]');if(!b)return;const next=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(key,next)}catch{}apply(next)});})();`;
const published = (blogIndex.articles || []).filter(a => a.status === 'published');
const usedBlogSlugs = new Set();
for (const record of published) {
  if (!record.id || !validBlogSlug(record.slug) || usedBlogSlugs.has(record.slug)) throw new Error(`Invalid or duplicate blog article slug: ${record.slug}`);
  usedBlogSlugs.add(record.slug);
  const articlePath = path.join(blogRoot, 'articles', `${record.id}.json`);
  if (!fs.existsSync(articlePath)) throw new Error(`Missing blog article content: ${articlePath}`);
  const article = JSON.parse(fs.readFileSync(articlePath, 'utf8'));
  if (!article.title || !Array.isArray(article.blocks)) throw new Error(`Article ${record.slug} needs a title and content blocks.`);
  const date = safeDate(article.updatedAt || article.createdAt);
  const content = article.blocks.map(renderBlogBlock).join('\n');
  const title = htmlEscape(article.title);
  const description = htmlEscape(article.description || '');
  const canonical = `https://sabbir.dpdns.org/blog/${record.slug}/`;
  const cover = article.coverImage ? `<img class="article-cover" src="${htmlEscape(article.coverImage)}" alt="${title}">` : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${description}"><meta name="robots" content="index,follow"><meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">${article.coverImage ? `<meta property="og:image" content="https://sabbir.dpdns.org${String(article.coverImage).startsWith('/') ? '' : '/'}${htmlEscape(article.coverImage)}">` : ''}<link rel="canonical" href="${canonical}"><title>${title} — Sabbir Journal</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${blogCss}</style><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Article','headline':article.title,'description':article.description||'','datePublished':safeDate(article.createdAt),'dateModified':date,'author':{'@type':'Person','name':article.author||'Sabbir'},'mainEntityOfPage':canonical,'image':article.coverImage||undefined}).replace(/</g,'\\u003c')}</script></head><body><header class="blog-shell blog-nav"><a class="blog-brand" href="/">SABBIR.</a><div class="blog-nav-right"><a href="/blog/">All articles</a><a href="/">Portfolio</a><button class="theme-toggle" data-theme-toggle type="button">☾ Dark mode</button></div></header><main class="article-page"><div class="article-meta">${htmlEscape(article.category || 'PERSONAL').toUpperCase()} · ${dateLabel(date)} · ${readTime(article.blocks)} MIN READ</div><h1>${title}</h1><p class="article-deck">${description}</p>${cover}<article class="article-body">${content}</article><div class="article-footer">Written by ${htmlEscape(article.author || 'Sabbir')} · <a href="/blog/">More articles</a></div></main><footer class="blog-shell blog-footer">© ${new Date().getFullYear()} Sabbir · <a href="/">Personal Portfolio</a></footer><script>${themeScript}</script></body></html>`;
  const destination = path.join(output, 'blog', record.slug, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
  articleRecords.push({ ...article, slug: record.slug, date, readTime: readTime(article.blocks) });
}
const categories = [...new Set(articleRecords.map(a => String(a.category || 'Personal').trim()).filter(Boolean))];
const cards = articleRecords.slice().sort((a,b) => b.date.localeCompare(a.date)).map(a => `<a class="article-card" href="/blog/${a.slug}/">${a.coverImage ? `<img src="${htmlEscape(a.coverImage)}" alt="${htmlEscape(a.title)}" loading="lazy">` : '<div style="aspect-ratio:16/9;background:var(--line)"></div>'}<div class="article-card-body"><div class="article-meta">${htmlEscape(a.category || 'PERSONAL').toUpperCase()} · ${dateLabel(a.date)} · ${a.readTime} MIN READ</div><h2>${htmlEscape(a.title)}</h2><p>${htmlEscape(a.description || '')}</p></div></a>`).join('');
const blogHome = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${htmlEscape(blogSettings.description || 'Ideas, experiences and things worth sharing.')}"/><meta name="robots" content="index,follow"><link rel="canonical" href="https://sabbir.dpdns.org/blog/"><link rel="alternate" type="application/rss+xml" title="Sabbir Journal RSS" href="/blog/feed.xml"><title>${htmlEscape(blogSettings.title || 'Sabbir Journal')}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${blogCss}</style></head><body><header class="blog-shell blog-nav"><a class="blog-brand" href="/">SABBIR.</a><div class="blog-nav-right"><a href="/">Portfolio</a><button class="theme-toggle" data-theme-toggle type="button">☾ Dark mode</button></div></header><main class="blog-shell"><section class="blog-hero"><div class="eyebrow">PERSONAL JOURNAL & INSIGHTS</div><h1>${htmlEscape(blogSettings.title || 'Sabbir Journal')}</h1><p>${htmlEscape(blogSettings.description || 'Ideas, experiences and things worth sharing.')}</p></section><nav class="blog-categories" aria-label="Article categories">${categories.map(c => `<a href="/blog/category/${String(c).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'personal'}/">${htmlEscape(c)}</a>`).join('')}</nav><section class="article-grid">${cards || '<div class="blog-empty">No articles have been published yet. Check back soon.</div>'}</section></main><footer class="blog-shell blog-footer">© ${new Date().getFullYear()} Sabbir · <a href="/">Personal Portfolio</a></footer><script>${themeScript}</script></body></html>`;
fs.mkdirSync(path.join(output, 'blog'), { recursive: true });
fs.writeFileSync(path.join(output, 'blog', 'index.html'), blogHome);
for (const category of categories) {
  const categorySlug = String(category).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'personal';
  const categoryCards = articleRecords.filter(a => String(a.category || 'Personal').trim() === category).map(a => `<a class="article-card" href="/blog/${a.slug}/">${a.coverImage ? `<img src="${htmlEscape(a.coverImage)}" alt="${htmlEscape(a.title)}" loading="lazy">` : '<div style="aspect-ratio:16/9;background:var(--line)"></div>'}<div class="article-card-body"><div class="article-meta">${dateLabel(a.date)} · ${a.readTime} MIN READ</div><h2>${htmlEscape(a.title)}</h2><p>${htmlEscape(a.description || '')}</p></div></a>`).join('');
  const categoryHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><link rel="canonical" href="https://sabbir.dpdns.org/blog/category/${categorySlug}/"><title>${htmlEscape(category)} — Sabbir Journal</title><style>${blogCss}</style></head><body><header class="blog-shell blog-nav"><a class="blog-brand" href="/">SABBIR.</a><div class="blog-nav-right"><a href="/blog/">All articles</a><button class="theme-toggle" data-theme-toggle type="button">☾ Dark mode</button></div></header><main class="blog-shell"><section class="blog-hero"><div class="eyebrow">ARTICLE CATEGORY</div><h1>${htmlEscape(category)}</h1><p>Articles filed under ${htmlEscape(category)}.</p></section><section class="article-grid">${categoryCards}</section></main><footer class="blog-shell blog-footer">© ${new Date().getFullYear()} Sabbir</footer><script>${themeScript}</script></body></html>`;
  const categoryDir = path.join(output, 'blog', 'category', categorySlug);
  fs.mkdirSync(categoryDir, { recursive: true });
  fs.writeFileSync(path.join(categoryDir, 'index.html'), categoryHtml);
}
const rssItems = articleRecords.map(a => `<item><title>${htmlEscape(a.title)}</title><link>https://sabbir.dpdns.org/blog/${a.slug}/</link><guid>https://sabbir.dpdns.org/blog/${a.slug}/</guid><description>${htmlEscape(a.description || '')}</description><pubDate>${new Date(a.date).toUTCString()}</pubDate></item>`).join('');
fs.writeFileSync(path.join(output, 'blog', 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${htmlEscape(blogSettings.title || 'Sabbir Journal')}</title><link>https://sabbir.dpdns.org/blog/</link><description>${htmlEscape(blogSettings.description || '')}</description>${rssItems}</channel></rss>`);

const sitemapUrls = ['https://sabbir.dpdns.org/', 'https://sabbir.dpdns.org/blog/', ...articleRecords.map(a => `https://sabbir.dpdns.org/blog/${a.slug}/`), ...categories.map(c => `https://sabbir.dpdns.org/blog/category/${String(c).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'personal'}/`), ...(manifest.pages || []).map(page => `https://sabbir.dpdns.org/${page.slug}/`), ...(projectManifest.projects || []).filter(project => project.status !== 'draft').map(project => `https://sabbir.dpdns.org/${project.slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <url><loc>${url}</loc><changefreq>monthly</changefreq></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(output, 'sitemap.xml'), sitemap);
console.log(`Build complete: ${manifest.pages?.length || 0} custom page(s), ${projectManifest.projects?.length || 0} independent project site(s), ${articleRecords.length} published blog article(s), homepage, CMS and static assets.`);

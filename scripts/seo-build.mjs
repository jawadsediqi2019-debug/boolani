// After "vite build": one real HTML page per address (so Google and GitHub Pages know every page),
// plus sitemap.xml, robots.txt and 404.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { allRoutes, SITE, pageUrl } from '../src/seo.js';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = readFileSync(join(dist, 'index.html'), 'utf8');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const routes = allRoutes();
const today = new Date().toISOString().slice(0, 10);

function pageFor(r) {
  const url = pageUrl(r.path);
  let h = base;
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(r.title)}</title>`);
  h = h.replace(/(<meta name="description" content=")[^"]*(")/, `$1${attr(r.desc)}$2`);
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  h = h.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${attr(r.title)}$2`);
  h = h.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${attr(r.desc)}$2`);
  h = h.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  h = h.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${attr(r.title)}$2`);
  h = h.replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${attr(r.desc)}$2`);
  // readable text for search engines that don't run JavaScript
  const links = ['/', '/practice', '/learn', '/learn/hardware', '/learn/flowchart', '/learn/pseudocode', '/c', '/python', '/java'].map((p) => `<a href="${p}">${p}</a>`).join(' ');
  h = h.replace('<div id="app"></div>', `<div id="app"></div><noscript><h1>${attr(r.title)}</h1><p>${attr(r.desc)}</p><p>${links}</p></noscript>`);
  return h;
}

let n = 0;
for (const r of routes) {
  const html = pageFor(r);
  if (r.path === '/') { writeFileSync(join(dist, 'index.html'), html); continue; }
  const dir = join(dist, r.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  n++;
}
// Any other address (old links, typos): GitHub Pages shows 404.html — it is the app, so it still opens.
writeFileSync(join(dist, '404.html'), pageFor(routes[0]).replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />'));
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${pageUrl(r.path)}</loc><lastmod>${today}</lastmod><priority>${r.pri}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`SEO: ${n + 1} pages, sitemap.xml (${routes.length} addresses), robots.txt, 404.html`);

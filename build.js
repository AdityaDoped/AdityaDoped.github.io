// Static build: copies the public site into dist/ for Vercel.
// Every .html file in the root and in the listed page folders is published
// automatically, so new pages never need to be registered here.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dist = path.join(root, 'dist');

// Pages and folders that exist in the repo but must NOT be published.
const EXCLUDE_HTML = new Set([
  'ai-services.html',
  'government-ai.html',
  'public-ai.html',
]);

// Make in India certificate: hidden until Apricus Labs has its own declaration.
// Everything about it is wrapped in <!--MII-CERT--> ... <!--/MII-CERT--> in the pages.
// To bring it back: add certificates/make-in-india-declaration.pdf, remove the
// three make-in-india redirects in vercel.json, and set this to true.
const SHOW_MAKE_IN_INDIA_CERT = false;

// Folders copied as-is (assets, styles, scripts, documents, nested pages).
const DIRS = ['css', 'js', 'assets', 'certificates', 'downloads', 'industries', 'resources', 'blog', 'use-cases', 'case-studies', '.well-known'];

// Root-level non-HTML files to publish.
const FILES = ['robots.txt', 'llms.txt', 'favicon.ico', 'site.webmanifest'];

if (fs.existsSync(dist)) fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

let count = 0;
for (const name of fs.readdirSync(root)) {
  if (name.endsWith('.html') && !EXCLUDE_HTML.has(name)) {
    fs.copyFileSync(path.join(root, name), path.join(dist, name));
    count++;
  }
}

for (const item of [...DIRS, ...FILES]) {
  const src = path.join(root, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(dist, item), {
      recursive: true,
      filter: (p) => !/README\.txt$/i.test(p),
    });
  }
}

// ---- Make in India certificate: strip the marked content, or just the markers ----
(function makeInIndiaCert() {
  const pdf = path.join(dist, 'certificates', 'make-in-india-declaration.pdf');
  if (SHOW_MAKE_IN_INDIA_CERT && !fs.existsSync(pdf)) throw new Error('Make in India certificate is on, but its PDF is missing.');
  if (!SHOW_MAKE_IN_INDIA_CERT) fs.rmSync(pdf, { force: true });
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); continue; }
      if (!/\.(html|txt)$/.test(e.name)) continue;
      let text = fs.readFileSync(full, 'utf8');
      if (!SHOW_MAKE_IN_INDIA_CERT) text = text.replace(/<!--MII-CERT-->[\s\S]*?<!--\/MII-CERT-->/g, '');
      text = text.replace(/<!--\/?MII-CERT-->/g, '');
      if (!SHOW_MAKE_IN_INDIA_CERT && /#make-in-india|stamp-make-in-india|make-in-india-declaration/.test(text)) {
        throw new Error(`Unmarked Make in India certificate reference in ${path.relative(dist, full)}`);
      }
      fs.writeFileSync(full, text);
    }
  })(dist);
})();

// ---- Drop unreferenced files from dist/assets ----
// High-resolution masters (seals, raw logos, unused photos) stay in the repo for
// design work, but only files that a published page, stylesheet, script or
// manifest actually points to are shipped. This keeps the live site light.
(function pruneAssets() {
  const textExt = /\.(html|css|js|json|webmanifest|txt|xml)$/i;
  let corpus = '';
  (function read(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'assets') read(full); continue; }
      if (textExt.test(e.name)) corpus += fs.readFileSync(full, 'utf8');
    }
  })(dist);
  corpus += fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
  let removed = 0, bytes = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); if (!fs.readdirSync(full).length) fs.rmdirSync(full); continue; }
      const url = '/' + path.relative(dist, full).split(path.sep).join('/');
      if (!corpus.includes(url) && !corpus.includes(encodeURI(url))) { bytes += fs.statSync(full).size; fs.rmSync(full); removed++; }
    }
  })(path.join(dist, 'assets'));
  console.log(`Skipped ${removed} unreferenced asset files (${(bytes / 1048576).toFixed(1)} MB).`);
})();

// ---- Light CSS minification (comments and indentation only; rules untouched) ----
(function minifyCss(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { minifyCss(full); continue; }
    if (!e.name.endsWith('.css')) continue;
    const css = fs.readFileSync(full, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
    fs.writeFileSync(full, css + '\n');
  }
})(path.join(dist, 'css'));

// ---- sitemap.xml (generated from the published pages) ----
const SITE = 'https://apricuslabsai.com';
const NO_INDEX = new Set(['404.html', 'thank-you.html']);
const pages = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!['css', 'js', 'assets', 'certificates', 'downloads', '.well-known'].includes(entry.name)) walk(full); continue; }
    if (!entry.name.endsWith('.html') || NO_INDEX.has(entry.name)) continue;
    const html = fs.readFileSync(full, 'utf8');
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
    let rel = path.relative(dist, full).split(path.sep).join('/').replace(/\.html$/, '');
    if (rel === 'index') rel = '';
    pages.push(rel);
  }
})(dist);
const priority = (p) => (p === '' ? '1.0' : ['ems', 'ndr', 'sd-wan'].includes(p) ? '0.9' : p.startsWith('resources/') || p.startsWith('blog/') || p.startsWith('industries/') || p.startsWith('use-cases/') || p.startsWith('case-studies/') ? '0.7' : ['privacy', 'terms'].includes(p) ? '0.3' : '0.8');
const today = new Date().toISOString().slice(0, 10);
// lastmod = the date the page's source file last changed in git (falls back to today).
const { execFileSync } = require('child_process');
const lastmod = (p) => {
  const src = (p === '' ? 'index' : p) + '.html';
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', src], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : today;
  } catch (e) { return today; }
};
pages.sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.map((p) => `  <url><loc>${SITE}/${p}</loc><lastmod>${lastmod(p)}</lastmod><priority>${priority(p)}</priority></url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml);

console.log(`Static dist built successfully: ${count} root pages, ${pages.length} URLs in sitemap.xml.`);

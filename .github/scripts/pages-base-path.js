// GitHub Pages project sites live under a sub-folder (https://<user>.github.io/<repo>/),
// but this site's links are root-absolute (/about, /css/style.css). This script runs in
// the Pages workflow after `node build.js` and adds the sub-folder to every root-absolute
// link in dist/. Source files are not touched, and nothing changes when there is no
// sub-folder (a <user>.github.io repository or a custom domain).
// Usage: node .github/scripts/pages-base-path.js "/Repo-Name"
const fs = require('fs');
const path = require('path');

const base = (process.argv[2] || '').replace(/\/+$/, '');
if (!base) {
  console.log('No base path: links left as they are.');
  process.exit(0);
}

const dist = path.join(__dirname, '..', '..', 'dist');
let files = 0;

function rewriteHtml(s) {
  // The github.io copy is a preview: keep it out of search results so it never
  // competes with the real site (its canonical URLs already point to apricuslabsai.com).
  s = s.replace(/<meta name="robots" content="index, follow[^"]*">/g, '<meta name="robots" content="noindex, follow">');
  // href="/x", src="/x", action="/x", poster="/x" (but not protocol-relative //x)
  s = s.replace(/(\s(?:href|src|action|poster)=["'])\/(?!\/)/g, `$1${base}/`);
  // srcset="/a.png 1x, /b.png 2x"
  s = s.replace(/(\ssrcset=["'])([^"']*)/g, (m, start, list) =>
    start + list.replace(/(^|,\s*)\/(?!\/)/g, `$1${base}/`));
  // inline style url(/x)
  s = s.replace(/url\((["']?)\/(?!\/)/g, `url($1${base}/`);
  return s;
}

function rewriteCss(s) {
  return s.replace(/url\((["']?)\/(?!\/)/g, `url($1${base}/`);
}

function rewriteJs(s) {
  // Redirect after the contact form is sent
  return s.replace(/(THANK_YOU_URL:\s*["'])\/(?!\/)/g, `$1${base}/`);
}

(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(full); continue; }
    const ext = path.extname(entry.name);
    const fix = ext === '.html' ? rewriteHtml : ext === '.css' ? rewriteCss : ext === '.js' ? rewriteJs : null;
    if (!fix) continue;
    const before = fs.readFileSync(full, 'utf8');
    const after = fix(before);
    if (after !== before) { fs.writeFileSync(full, after); files++; }
  }
})(dist);

console.log(`Added base path ${base} to links in ${files} files.`);

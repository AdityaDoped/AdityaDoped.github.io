# Apricus Labs website — apricuslabsai.com

Static HTML/CSS/JS site deployed on Vercel. No framework, no dependencies.

## Local preview

```bash
npx serve .            # http://localhost:3000 — clean URLs (/about, /ems) work like production
```

Opening the `.html` files directly from disk will not work: links and assets are root-absolute (`/about`, `/css/style.css`).

## Build & deploy

`node build.js` copies the public site into `dist/` (Vercel runs this automatically) and generates `dist/sitemap.xml`
from the published pages. Every `.html` file in the root, `industries/` and `resources/` is published automatically,
except the drafts listed in `EXCLUDE_HTML` in `build.js`. `dist/` is not committed.

`vercel.json` handles: clean URLs, `www.apricuslabsai.com → apricuslabsai.com` (also set the apex as primary domain in the Vercel dashboard),
redirects from the old certificate PDF names, security headers and caching. Vercel serves `404.html` for unknown URLs.

## Structure

| Path | Page |
|------|------|
| `/` | Home |
| `/ems`, `/ndr`, `/sd-wan` | Products: Apricus EMS, Apricus NDR, Apricus SD-WAN |
| `/industries`, `/industries/*` | Government & PSUs, Police, Power utilities, Telecom, Education, MSSPs |
| `/government` | Government buyers (GeM, Make in India, tenders) |
| `/customers`, `/trust` (certificates included; `/certifications` forwards here) | Proof & trust |
| `/resources`, `/resources/*`, `/faq` | Guides, explainers, FAQ |
| `/about`, `/partners`, `/careers`, `/contact` | Company |
| `/privacy`, `/terms`, `/thank-you`, `404.html` | Legal & system |

- `_partials/TEMPLATE.html` — the canonical `<head>`, header and footer. **Every page copies it verbatim**; when the nav or
  footer changes, change it here and in every page (search & replace the block).
- `_partials/AGENT-BRIEF.md` — brand, copy and code rules for anyone editing the site.
- `css/style.css` — the only global stylesheet (shared component library at the end). Page-specific CSS: `css/pages/*.css`.
  (`css/theme.css` and `css/components.css` are legacy and not loaded.)
- `js/script.js` — navigation, scroll reveal, contact form, analytics. Integrations are switched on in the `CONFIG` block at the top.
- `certificates/` — certificate PDFs.

## Switching on integrations (js/script.js → CONFIG)

- `WEB3FORMS_ACCESS_KEY` — create a free key at web3forms.com for info@apricuslabs.in. Until set, the form offers a pre-filled email instead.
- `GA4_ID` — Google Analytics 4 measurement ID. Events sent: `generate_lead`, `click_demo`, `click_deck`, `click_call`, `click_email`, `file_download`.
- `CLARITY_ID` — Microsoft Clarity project ID (heatmaps).

## Placeholders

Facts that are not yet confirmed are shown with the amber dashed `.tbd` style so they are impossible to miss.
See `CONTENT-TODO.md` for the full list. Search the code for `class="tbd` to find them all.

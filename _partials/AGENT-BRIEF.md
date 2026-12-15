# Apricus Labs website overhaul — shared brief for every agent

Project root: `C:\Users\Aditya-Asus\OneDrive\Desktop\apricus_website`
Static HTML/CSS/JS site, deployed on Vercel at https://apricuslabsai.com (cleanUrls on: `about.html` is served at `/about`;
`industries/police.html` at `/industries/police`). Source change list: `Apricus Labs Website Changes - Dec 8 2026.pdf`.

Quality bar: **every single detail top-notch** — senior enterprise B2B copy, flawless semantic HTML, accessible, responsive
(320px → 1440px), consistent with the rest of the site. Read this whole brief before writing anything.

## 1. Non-negotiable rules

1. **Start every page from `_partials/TEMPLATE.html`.** Copy the `<head>` boilerplate, HEADER and FOOTER **verbatim**
   (do not edit nav items, footer links or Organization JSON-LD). Only fill the `{{…}}` slots, add page JSON-LD, and write `<main>`.
   Remove the template's instructional HTML comments (`<!-- TITLE: … -->` etc.) from finished pages.
2. **All internal links and asset paths are root-absolute and extension-less**: `/about`, `/ems`, `/industries/police`,
   `/css/style.css`, `/assets/...`. Never `about.html`, never relative `css/...`.
3. **Never invent facts.** No made-up numbers, customer results, quotes, dates, founding year, team size, CIN, GSTIN, GeM
   seller ID, product specs (throughput, models, EPS), prices, certifications (e.g. TEC/MTCTE), partner names or awards.
   Wherever a real fact is needed but not known, build the full UI and put a visible placeholder:
   - inline: `<span class="tbd">Founding year to be added</span>`
   - block: `<div class="tbd-block"><strong>To be added:</strong> 3 customer quotes with approval…</div>`
   - stats: `<span class="stat-value"><span class="tbd">TBD</span></span>`
   Every placeholder must say exactly what is needed. You may write general, accurate industry knowledge
   (e.g. what NDR is, what CERT-In's April 2022 directions require) — be correct and conservative.
4. **Photos and screenshots are left EMPTY** — the client will add them later. Use the empty frame component:
   ```html
   <div class="media-placeholder is-portrait" role="img" aria-label="Photo of Dr Shrikant Bankar — to be added">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 9"/></svg>
     <span>Photo to be added</span>
   </div>
   ```
   (`is-portrait` for people, default 16:10 for screenshots, `is-square` for logos.) Do NOT reference
   `assets/team/*.jpg`. Existing diagram SVGs in `assets/images/` may be used as illustrations, but not as "screenshots".
5. **Brand & naming** (exact):
   - Company: **Apricus Labs** (never "Apricus Lab", never bare "Apricus" as the company name). Legal: **Apricus Labs Private Limited**.
   - Products: **Apricus EMS**, **Apricus NDR**, **Apricus SD-WAN**. On first mention per page spell out:
     "Apricus EMS (Enterprise Management System)" — always use the phrase "Enterprise Management System" or "IT monitoring"
     at least once wherever EMS appears; "Apricus NDR (Network Detection and Response)".
   - **Separate identities**: Apricus EMS, Apricus NDR and Apricus SD-WAN are independent products. Never say or imply they
     integrate, share data/telemetry/detections, feed each other or "work as one". No cross-product diagrams or sections.
     Listing them side by side as the company portfolio is fine. Never say "one platform" or "three platforms".
   - Audience, said plainly: **government departments, PSUs, police, telecom, power utilities, education and MSSPs**.
   - Reply promise: **"We reply within one business day."** (never "serious enquiries").
   - Approved one-line description (use verbatim where a company description is needed):
     > Apricus Labs is a Pune-based Indian technology company that builds AI-powered IT infrastructure products — Apricus EMS (Enterprise Management System), Apricus NDR (Network Detection and Response) and Apricus SD-WAN — for government, PSUs, police, telecom, power utilities, education and MSSPs.
6. **Confirmed facts you MAY use:**
   - Registered office: Sr. No. 97, 7D/1A, Kumbharkar Vasti, Manjari Bk, Gopal Patti Haveli, Manjari Road, Pune 412307, Maharashtra, India.
   - Email: info@apricuslabs.in (email stays on .in). Website: apricuslabsai.com.
   - ISO/IEC 27001:2022 certified — certificate no. IN/65227308/8715, issued by ICV Assessments Pvt. Ltd., issued 24 Aug 2026,
     valid to 23 Aug 2029; scope: AI-based IT solutions, network security, IT management, IT security, cyber security,
     IT legal services, cloud security. PDF: `/certificates/apricus-labs-iso-27001-2022.pdf`.
   - ISO 9001:2015 badge and PDF `/certificates/apricus-labs-iso-9001-2015.pdf` (keep as displayed today; do not quote a certificate number/dates for it — use `<span class="tbd">`).
   - Make in India badge and PDF `/certificates/make-in-india-declaration.pdf` (keep as displayed; do not add claims beyond "Make in India").
   - Leadership: Dr Shrikant Bankar — Founder, Chairman & Director; Shreyash Bhumkar — Co-Founder & Director; Aakash Chaudhari — Chief Executive Officer (CEO); Aditya Pawar — AI Research & Development; Akshay Karajagi — Marketing Executive. Contact on the contact page: +91 98506 89911 (Dr Bankar).
   - Customers shown today (logos in `/assets/customers/*-logo.png`): BSNL, BESCOM, RailTel, Karnataka Police, Georgia Tech, Christ University, Govt. of Uttarakhand, NeSecure Telecom, ASM IBMR, Maharashtra Police.
     (NeSecure Telecom relationship — customer vs partner — is unconfirmed; don't call them a partner, don't elaborate.)
   - Existing product copy in `ems.html`, `ndr.html`, `sd-wan.html` is approved source material for capabilities. Claims like
     "up to 90% reduction in alert noise" must carry a source marker: `<sup><span class="tbd">source to be added</span></sup>` or be rephrased without the number.
7. **CTAs** (exact URLs — the contact form pre-selects by `interest`):
   - Request a demo: `/contact?interest=Request%20a%20demo#contact-form`
   - Product demos: `/contact?interest=Apricus%20EMS%20demo#contact-form` (also `Apricus%20NDR%20demo`, `Apricus%20SD-WAN%20demo`)
   - Capability deck: `/contact?interest=Capability%20deck#contact-form` (button label "Download capability deck" — deck not yet produced, so it routes to the form)
   - Datasheet: `/contact?interest=Datasheet#contact-form`
   - Partner/MSSP: `/contact?interest=Partner%20%2F%20MSSP#contact-form`
   - Support: `/contact?interest=Customer%20support#contact-form`; Careers: `/contact?interest=Careers#contact-form`
   Add `data-track="click_demo"` to demo buttons and `data-track="click_deck"` to deck buttons.
8. **Styling**: `css/style.css` is shared and **read-only for you**. Use its components (section 3). If you need
   page-specific CSS, create `css/pages/<page-name>.css` (only your own file) and link it in your page's `<head>`.
   No inline `style=""` except trivial one-offs. No Tailwind classes. Light theme with the logo colours: white and mist (`--mist`) backgrounds, deep teal ink (`--ink`) for headings, leaf teal (`--leaf`) for links, copper (`--copper`, `--copper-text` for text) as the accent and the colour of every primary button; only the call-to-action band and footer are deep teal (`--footer`). Use the tokens, not new colours: `--ink`, `--leaf`, `--copper`, `--mist`, `--text`, `--text-soft`, `--muted`, `--surface`, `--border`, `--radius` (the light-theme block near the end of css/style.css). Keep text at WCAG AA contrast. The refinement block that follows it adds `--grad-canopy` (leaf to light teal, warmed by copper), `--grad-edge` (gradient card border on hover), `--grad-hairline`, and three shadows: `--shadow-crisp` (resting cards), `--shadow-lift` (hover, featured), `--shadow-float` (screenshots, brochure cover). Gradients go on surfaces, frames and buttons, never on body text. Buttons come in one pair everywhere: `btn btn-primary` is copper with deep-teal text and marks the main action in that spot (usually a demo, quote or download); `btn btn-secondary` is a deep-teal outline that fills on hover (white outline on the call-to-action band). Never put two primary buttons side by side, and keep plain navigation ("See all customers") as `btn-link`. Product screenshots use `<div class="app-window">` with an `app-window-bar`; feature bands use `section-showcase` or `section-feature`. Downloadable PDFs live in /downloads (e.g. /downloads/apricus-ndr-brochure.pdf). When styles change, bump the `?v=` query on every CSS/JS link.
9. **SEO / GEO for every page**: unique `<title>` (≤60 chars) and meta description (≤160 chars) with real search terms;
   canonical + OG tags filled; exactly one `<h1>`; logical heading order (h2 → h3, never skip to h4); a 2–3 sentence factual
   summary right after the hero intro using `<p class="page-summary">…</p>` that an AI tool could quote;
   `BreadcrumbList` JSON-LD on every non-home page (no visible breadcrumb trail: the client removed it site-wide); product pages get
   `SoftwareApplication` JSON-LD (no ratings/prices); pages with FAQs get `FAQPage` JSON-LD matching the visible Q&A exactly;
   link to related pages (e.g. industries ↔ products, explainers ↔ the matching product — never imply products integrate).
10. **Accessibility**: meaningful `alt` text; `aria-label` on icon-only controls; colour isn't the only signal; form labels;
    `<details>/<summary>` for FAQs; tables with `<th scope>`; decorative SVGs `aria-hidden="true"`; images get `width`/`height`
    and `loading="lazy"` below the fold.
11. **Only edit the files assigned to you.** Do not edit `css/style.css`, `js/script.js`, `_partials/*`, `vercel.json`,
    `build.js`, or other agents' pages. If you believe a shared file needs a change, say so in your final report.
12. No preloader markup, no `footer-logo-banner`, no `.reveal`-only reliance for critical hero content (hero must be visible instantly).

## 2. Page heroes
Standard inner-page hero (copy this structure):
```html
<section class="solution-hero page-hero">
  <div class="hero-bg" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="hero-grid"></div></div>
  <div class="container solution-hero-layout">
    <div>
      <p class="eyebrow">Eyebrow</p>
      <h1>Headline</h1>
      <p class="solution-hero-copy">Intro.</p>
      <div class="btn-row">…</div>
      <p class="page-summary">2–3 sentence factual summary.</p>
    </div>
  </div>
</section>
```
Product pages may use the two-column `solution-hero` (text + visual) instead of `page-hero`.

## 3. Shared components available in css/style.css
Layout: `.container`, `.section` + `.section-white` / `.section-light` (alternate them), `.section-tight`, `.section-head` (+`.text-center`),
`.eyebrow`, `.section-title`, `.lede`, `.subsection-title`, `.grid-2/.grid-3/.grid-4`, `.card-grid-3`, `.card`, `.panel`, `.value-grid/.value-card`,
`.feature-grid` (+`.feature-grid-3`) with `.feature-item` (use **h3** inside, not h4), `.feature-list`.
Buttons: `.btn` + `.btn-primary` / `.btn-secondary` / `.btn-ghost`, `.btn-lg`, `.btn-sm`, `.btn-row`, `.btn-link`.
Content: `.tile` (+`.tile-icon`, `.tile-more`), `.stats-bar` > `.stat-item` > `.stat-value` + `.stat-label`,
`.faq-list` > `details.faq-item` > `summary` + `.faq-answer`, `.table-wrap` > `table.data-table`, `ol.steps` (+`.is-row`) > li > h3 + p,
`ol.timeline` > li > `.when` + h3 + p, `.case-card` + `.case-metrics` > `.case-metric`, `blockquote.quote`, `.related`,
`.prose` (+`.lead`, `.toc`), `.diagram` (inline SVG), `.pill`/`.pill-row`, `.page-summary`,
`.trust-strip` (`.trust-strip-inner`, `.trust-strip-label`, `.trust-logos`, `.trust-badges`), `.customer-grid/.customer-card`,
`.cert-stamps-banner` > `a.cert-stamp-link` > `img.cert-stamp-img` + `.cert-stamp-label`, `.leader-card` (+`.role`, `.bio`, `.leader-links`),
`.media-placeholder` (+`.is-portrait`/`.is-square`), `.tbd`, `.tbd-block`, `.cta-band`, `.mission-vision-grid/.mv-card`,
`.story-flow/.story-step`, `.complexity-tags`, `.error-page/.error-code`, form: `.form`, `.form-row`, `.form-consent`, `.hp-field`,
`.form-error[data-error-for]`, `.form-status`. Hero helpers on home: `.hero-home`, `.hero-container`, `.hero-badge`, `.badge-dot`,
`.hero-title`, `.gradient-text`, `.hero-lede`, `.hero-actions`.
The page ends with a `.cta-band` section (h2 + p + `.btn-row`) before `</main>`.

## 4. Your final report (keep it short)
1. Files created/changed.
2. **Every placeholder you added**, as a bullet list: `file — what is needed`.
3. Anything you think a shared file needs (CSS/JS/nav), and any accuracy concerns.

## Lead capture (demo pop-up and contact form)
- Every link to `/contact?interest=…` whose interest is a demo, "Capability deck" or "Datasheet", and any link with `data-demo`, opens the demo pop-up (js/script.js) instead of leaving the page. Give module buttons `data-demo data-product="Apricus EMS" data-module="SIEM & SOAR"` so the request is labelled. Keep the `/contact` href so the link still works without JavaScript.
- The pop-up and the contact page both call `sendLead()`, which posts to `CONFIG.LEADS_ENDPOINT`: a Google Apps Script web app (backend/leads-apps-script.gs) that appends a row to the team's private "Apricus Labs website leads" Google Sheet and emails info@apricuslabs.in. Never store or expose lead data in the website or this repository.
- The homepage customer strip is a full-width, logos-only marquee (`.logo-marquee`) with no text and no static parts. It holds three copies of the list so the loop is seamless: add a client logo to all three `<ul>` lists (alt text with the client name in the first list only; the other two stay `aria-hidden` with empty alt), give the `<img>` its real width and height, and add its width to the 726px figure in `--mq-gap`. The script keeps the speed at 42 px per second. It pauses on hover, keyboard focus or a tap.


## Case studies and use cases
- `case-studies/*.html` are real deployments (IGR Maharashtra SD-WAN, BESCOM SD-WAN and IoT). `use-cases/*.html` are concept notes (AIOps, NDR) and always carry a "Concept note" pill and notice, with outcomes labelled expected or projected.
- All four pages are generated by one script (header, footer and Organization JSON-LD copied from industries/government-psu.html). Page-only styles live in `css/pages/use-cases.css`.
- Never publish prices, BOM rows or commercial tiers from the source documents. Do not publish "28 states" or "7 years" until the client confirms them.
- Cards reuse `.case-card` with `.pill-row`, `.uc-points` and `.case-metrics`; tiles can carry `.tile-tag` ("Case study") or `.tile-tag.tile-tag-note` ("Use case").

## Trust centre
- Certifications live inside `/trust` (section `#certifications` with `#iso-27001`, `#iso-9001`, `#make-in-india`, `#gem-certified-user`). `/certifications` is a noindex stub that forwards to `/trust`, keeping any `#fragment`. Link new content to `/trust#...`, never to `/certifications`. Menus and footer show one item, "Trust centre & certifications".

## Infographics and background gradients
- Section backgrounds carry soft teal (top) and copper (bottom) radial light; alternate sections mirror it. Keep washes under 0.10 opacity so contrast stays AA.
- Infographics are HTML, not images, so they reflow on mobile: `figure.ig` with `.ig-flow` (nodes `.ig-node` joined by `.ig-link` with an optional `.ig-link-label`), `.ig-layers`/`.ig-band`, `.ig-bars`, `.ig-hub` + `.ig-sites`, `.ig-boundary`. Add `.is-vertical` to a flow for narrow columns. Every figure needs a `figcaption.ig-caption`.
- Connectors animate a gentle dash; `prefers-reduced-motion` turns it off. Products are bought and deployed separately; when run together they share AI insights (homepage "One AI layer, shared across products": fault or threat, predict then reroute, contain at the edge). Keep that framing.

## AI copy (from Aditya's 13 Dec 2026 doc)
- Client confirmed all new AI features are live (EMS assistant, baselines, change impact, summaries, ticket triage; all SD-WAN AI features; NDR prioritisation, summaries, guided response; cross-product AI) and approved the trust-centre "How we use AI" section.
- Never add an "AI runs on-premise" claim. Re-check "up to 90% less alert noise" if the in-house AIOps replaces the licensed EMS. Automatic actions must stay switchable off (trust centre promise).

## Technical SEO and page speed (13 Dec 2026)
- Every indexable page carries: title, meta description, canonical, robots `index, follow, max-image-preview:large, max-snippet:-1`, Open Graph (incl. `og:image:type`), Twitter title/description/image/alt, favicon.ico + mark.svg, apple-touch-icon, `site.webmanifest`, and JSON-LD. Copy the head of an existing page for new pages.
- Images for pages live in `/assets/logo/web/` (header/footer wordmarks, certificate stamps, icons) at about 2x their display size; the share image is `/assets/og/og-default.jpg`. The big PNGs in `/assets/logo/` are masters only: never link them from a page.
- `build.js` ships only assets that a page, stylesheet, script or manifest points to, strips CSS comments, and takes each page's sitemap `lastmod` from git.
- CSS and JS are cached for a year (`immutable`), so the `?v=` bump on every CSS/JS link after any style or script change is mandatory, not optional.

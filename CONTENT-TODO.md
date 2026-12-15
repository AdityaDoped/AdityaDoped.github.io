# Content still needed from Apricus Labs

Every item below is shown on the site as an amber dashed **placeholder** (`class="tbd"`) so nothing is invented.
Supply the fact → replace the placeholder (search the code for `class="tbd`). Grouped by who usually owns the answer.

## ⚠️ Decide before going live
- [x] **ISO 9001:2015:** issued certificate IN/61427307/5791 (ICV Assessments, 24 Aug 2026 to 23 Aug 2029) is now in `certificates/apricus-labs-iso-9001-2015.pdf`.
- [ ] **"Make in India" PDF is issued for Nesecure Telecom Pvt Ltd's NE-WAN product**, not Apricus Labs. Replace with Apricus Labs' own declaration, or remove the badge/link. (Shown on home, footer, about, certifications, government.)
- [ ] **NeSecure Telecom** — customer or partner? It is shown as a customer logo only.
- [ ] **Written permission** for each of the 10 customer logos (BSNL, BESCOM, RailTel, Karnataka Police, Georgia Tech, Christ University, Govt. of Uttarakhand, NeSecure Telecom, ASM IBMR, Maharashtra Police). Higher-resolution / transparent logo files would also look much better (current files are ~150×75 px).
- [ ] **Privacy Policy & Terms of Use** — review by legal counsel (DPDP Act 2023); then remove the review notice at the top of `/privacy` and `/terms`.
- [ ] Turn on the contact form: add a **Web3Forms access key** in `js/script.js` → `CONFIG.WEB3FORMS_ACCESS_KEY`.

## Company facts (footer, about, government, FAQ)
- [x] CIN: U72900PN2022PTC213067
- [x] GSTIN: 27AAXCA3323N1Z4
- [x] Founding year: 2022
- [x] Team size: 10+
- [x] GeM seller ID: UPXI12000457030926
- [ ] **GeM product listing URL** (enables the "View on GeM" button on /government)
- [ ] Udyam (MSE) registration / DPIIT startup recognition status
- [x] ISO 9001:2015 certificate number, issuer, issue & expiry dates
- [ ] Make in India: products covered, supplier class, local-content %, declaration date
- [ ] Central sales phone number (to replace the two personal mobiles on /contact)
- [ ] Business hours
- [ ] Grievance Officer name & designation (privacy policy) and enquiry-data retention period
- [ ] Confirm whether GA4 / Clarity will be used (affects privacy policy & cookie banner)

## Home page numbers bar
- [ ] Devices monitored · Sites connected · Years in operation · States served

## Leadership & company (about, careers, partners)
- [ ] **Photos** of Aditya Pawar (AI R&D), Akshay Karajagi (Marketing) — Dr Bankar, Shreyash Bhumkar and Aakash Chaudhari are done
- [ ] Bio for each leader (2–3 lines) and LinkedIn URLs
- [ ] Milestones: founding, first product release, first government deployment, ISO 9001 date
- [ ] Press kit / announcements
- [ ] Open roles (title, team, location, experience)
- [ ] Partner logos (with written approval) and partner programme tiers/terms
- [ ] Confirm the equal-opportunity statement on /careers

## Case studies (home, customers, every industry page, every product page)
- [ ] 3 approved case studies (Police, Power utilities, Telecom suggested): customer, challenge, products used, 2–3 outcome numbers, a quote with name & designation, written approval
- [x] Case studies published: `/case-studies/igr-maharashtra-sd-wan` (578 sites) and `/case-studies/bescom-smart-grid-sd-wan` (3,000 sites), from ALPL_WEBSITE_USED_CASE.docx. The old `/use-cases/maharashtra-sd-wan` URL redirects to the IGR case study.
- [x] AIOps and NDR concept notes published as use cases: `/use-cases/maharashtra-aiops`, `/use-cases/maharashtra-ndr`. Prices from the notes are deliberately left out.
- [ ] "28 states served" and "7 years of operational excellence" (in the case study doc) conflict with the homepage (5+ states, founded 2022): not published until confirmed
- [ ] Homepage "20+ sites connected" vs 578 (IGR) + 3,000 (BESCOM) sites in the case studies: confirm the figure
- [ ] Written approval from IGR and BESCOM to publish their case studies
- [ ] CMMI Level 3, ITIL V4, SOC 2, Startup India recognition and MSME seed funding (listed in the AIOps note): send certificates or recognition numbers before they go on the site

## Apricus EMS
- [ ] Source for "up to 90% reduction in alert noise" (or drop the number)
- [ ] 6 screenshots: executive dashboard, SIEM investigation, network topology, APM, asset inventory, ITSM ticket
- [ ] Deployment models (on-premise / private cloud / hybrid), HA & DR architecture, server sizing
- [ ] Tested scale: devices monitored, sustained EPS; sizing for 180-day log retention
- [ ] Integrations to confirm: SNMP versions, Active Directory, cloud providers, third-party ticketing tools
- [ ] Can EMS alert on device clock drift (CERT-In NTP row)?
- [ ] Confirm the new ITSM section and "assets populate the CMDB" match the product

## Apricus NDR
- [ ] Walkthrough screenshots (detection → enrichment → investigation → PCAP evidence)
- [ ] Investigation timeline view name; PCAP/forensic export formats
- [ ] MITRE ATT&CK coverage per tactic (14 tactics shown as "to be confirmed")
- [ ] How alerts reach a customer's own SOC/SIEM (syslog / API / CEF)
- [ ] Sizing: sensor form factors, throughput per sensor, flows/EPS, PCAP & metadata retention, minimum hardware
- [ ] Licensing model (per sensor / throughput / subscription)
- [ ] Source for "deploy in hours"
- [ ] MSSP: multi-tenancy features, managed / co-managed / white-label models
- [ ] OT/industrial protocols supported (power utilities page)
- [ ] Confirm: Apricus Labs does not supply an EDR agent (stated in the NDR vs EDR vs SIEM guide)

## Apricus SD-WAN
- [ ] Spec table: models, throughput per model, encryption, IPv6, 4G/5G modules, ZTP, routing protocols, orchestrator deployment & API, HA
- [ ] TEC / MTCTE or other product certifications (only if held)
- [ ] Orchestrator dashboard screenshot
- [ ] Multi-tenant capability for service providers (telecom page)

## Trust centre
- [ ] Data residency per product; any hosted/cloud option; telemetry/licence call-home; air-gapped support
- [ ] Secure development, vulnerability management, access-control specifics
- [ ] VAPT / third-party audit: tester, CERT-In empanelled?, date, how to request
- [ ] Support SLAs: P1–P4 response & resolution times, support hours, channels
- [ ] Verify EGAC / IAF accreditation details on the ISO 27001 certificate

## Collateral (buttons currently route to the contact form)
- [ ] Capability deck (12 slides) — then point "Download capability deck" at the PDF
- [ ] Datasheets for EMS, NDR, SD-WAN
- [ ] Tender-ready specification templates for EMS, NDR, SD-WAN
- [ ] 3-minute product videos (3 empty frames on /resources)

## Off-site tasks from the change list (not code)
- [ ] Vercel: set `apricuslabsai.com` as primary domain (www redirect is also in `vercel.json`)
- [ ] Google Search Console + Bing Webmaster Tools: verify and submit `https://apricuslabsai.com/sitemap.xml`
- [ ] Domain: email is on apricuslabs.in, site on .io — make apricuslabs.in redirect to apricuslabsai.com (the .in site didn't load)
- [ ] GA4 + Microsoft Clarity IDs → `js/script.js` CONFIG; UTM tags on LinkedIn/email/press links
- [ ] LinkedIn company page (weekly posts), Crunchbase & directories, GeM listing link, Gartner Peer Insights / PeerSpot / G2 reviews, press releases, Indian IT media articles
- [ ] Monthly check: pages indexed, search clicks, demo requests, AI-tool mentions (ask 10 test questions), page speed
- [ ] Later: split EMS into sub-pages (SIEM & SOAR, Network Monitoring, APM, ITAM, ITSM) — section anchors already exist

## FAQ rewrite (13 Dec 2026)
- The FAQ page is generated by `gen_faq.py` (devserver); edit answers there, not in faq.html.
- Removed from the Government buyers FAQ until confirmed: "Is Apricus Labs a registered MSE or a DPIIT-recognised startup?" If Apricus holds Udyam (MSE) or DPIIT recognition, add it back: it unlocks EMD exemption and relaxed experience/turnover criteria in many tenders.
- Not yet stated anywhere: SD-WAN orchestrator hosting options, fully air-gapped support, support hours and severity response times. Add these to the FAQ once confirmed.

## Placeholder sweep (14 Dec 2026)
All visible "to be added / to be confirmed / screenshot to be added" notes were removed from the live pages (90 in total).
Unconfirmed facts were taken out rather than guessed. Re-add these once confirmed:
- NDR: real screens for the 5 walkthrough steps (schematic illustrations for now, `place_ndr_visuals.py`); per-tactic MITRE ATT&CK coverage; sensor throughput, flows/EPS, default PCAP and metadata retention; alert-forwarding and PCAP export formats; timeline view; supported OT protocols; source for "deployed in hours".
- EMS: real screens for executive dashboard, asset inventory, ITSM ticket (illustrations for now, `place_ems_visuals.py`); tested devices/EPS; DR architecture; SNMP versions; Active Directory; SOAR cloud providers; third-party ticketing; clock-drift monitoring.
- SD-WAN: IPv6; routing protocols; cipher suite; cellular modules/bands; orchestrator hosting and API; edge/orchestrator HA; TEC/MTCTE.
- MSSP/telecom: multi-tenant support; white-label availability; partner tiers, margins, NFR, deal registration.
- Case studies: police, telecom, education (customer-approved). Customer logo approvals.
- Government: GeM product listing links; tender document turnaround; Make in India declaration details (products, class, date).
- Trust: SLA response/resolution times, support hours, phone/portal; VAPT details (products, tester, CERT-In empanelment, date); hosted/cloud options, telemetry, air-gapped support.
- About: Akshay Karajagi photo (initials tile for now); Shreyash Bhumkar LinkedIn; first product and first government deployment dates; press kit.
- Contact/careers: central sales number, business hours, open roles.
- Resources: EMS and SD-WAN datasheets and capability deck must exist (offered on request); product videos.
- Partners: partner logos with written approval.
- Legal: privacy and terms still need counsel review (banner removed); Grievance Officer name and designation; enquiry retention period.

## Removed until information arrives (14 Dec 2026, evening)
- NDR: MITRE ATT&CK coverage section, "No surprise billing" card (also telecom bullet and FAQ), packet/metadata retention row.
- MSSP: Service models section (managed, co-managed, white-label).
- Trust centre: Security testing (VAPT) section and its FAQ, Hosted or hybrid deployment panel. FAQ page: VAPT question.
- Capability deck and EMS/SD-WAN datasheets: all request buttons now "Request a quote"; deck section and datasheet cards removed from Resources; enquiry types removed from the contact form. NDR brochure kept (real PDF).
- Government: "Request specification template" buttons now "Request specification support".
Generators updated to match: gen_faq.py, gen_stories.py. One-off scripts: remove_unavailable.py, remove_unavailable2.py (devserver).
- Customer logos added from public sources (14 Dec 2026): Government of Maharashtra state seal and Government of Tamil Nadu emblem (Wikimedia Commons), Delhi Airport (newdelhiairport.in header, GMR part left out), ELCOT (Wikipedia infobox; elcot.in was unreachable). Customer approval to display them is still needed. The Tamil Nadu and Uttarakhand emblems include the State Emblem of India, whose use is restricted by the State Emblem of India (Prohibition of Improper Use) Act, 2005.

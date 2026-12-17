/* Apricus Labs site script (no dependencies). */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
   * CONFIG: fill these in to switch the integrations on.
   * Leaving a value empty keeps that integration fully disabled.
   * ------------------------------------------------------------------ */
  var CONFIG = {
    // Private lead store: the Web app URL of the Google Apps Script attached to the
    // team's "Apricus Labs website leads" Google Sheet (see backend/leads-apps-script.gs).
    // Every demo, datasheet and contact request is saved there; only people the sheet
    // is shared with can see it. Leave empty until the script is deployed.
    LEADS_ENDPOINT: "https://script.google.com/macros/s/AKfycbz_wdAUuBPhnrxIbAMy2b7obZacuV1evtxwPXEb2QQvHTORhn1arrHOdiA8Zlp1DxYBTQ/exec",
    // Optional email copy of each lead via Web3Forms (free, https://web3forms.com).
    WEB3FORMS_ACCESS_KEY: "",
    // Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX"
    GA4_ID: "",
    // Microsoft Clarity project ID, e.g. "abcd1234ef"
    CLARITY_ID: "",
    CONTACT_EMAIL: "info@apricuslabs.in",
    THANK_YOU_URL: "/thank-you",
  };

  var doc = document.documentElement;
  doc.classList.add("js");

  // Legacy preloader markup (if any page still has it) is removed immediately.
  var legacyPreloader = document.getElementById("preloader");
  if (legacyPreloader) legacyPreloader.remove();

  /* ---------------- Analytics (opt-in by config) ---------------- */
  function track(name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
    if (typeof window.clarity === "function") window.clarity("event", name);
  }
  window.apricusTrack = track;

  /* ---------------- Lead delivery (contact page and demo pop-up) ----------------
   * A lead is sent to the private Google Sheet (LEADS_ENDPOINT) and, if set up, as
   * an email copy (Web3Forms). Nothing about a lead is kept in the website itself. */
  /* ---------------- Privacy choice (asked before anything optional is stored) ----------------
   * "all": campaign tags are remembered for the visit and analytics (if configured) may run.
   * "essential": nothing optional is stored or loaded. Only the choice itself is remembered. */
  var CONSENT_KEY = "apricus_privacy_choice_v1";
  function getConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} }

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"];
  var landingTags = {};
  try {
    var landing = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { if (landing.get(k)) landingTags[k] = landing.get(k).slice(0, 100); });
  } catch (e) {}
  function rememberCampaign() {
    try { UTM_KEYS.forEach(function (k) { if (landingTags[k]) sessionStorage.setItem("apricus_" + k, landingTags[k]); }); } catch (e) {}
  }
  function forgetCampaign() {
    try { UTM_KEYS.forEach(function (k) { sessionStorage.removeItem("apricus_" + k); }); } catch (e) {}
  }
  if (getConsent() === "all") rememberCampaign();

  function sendLead(data) {
    data.page = data.page || location.pathname;
    // Record when and how consent was given, with the lead itself.
    if (data.consent) data.consent = "Yes, " + new Date().toISOString() + " (privacy choice: " + (getConsent() || "not made") + ")";
    UTM_KEYS.forEach(function (k) {
      try { var v = sessionStorage.getItem("apricus_" + k); if (v && !data[k]) data[k] = v; } catch (e) {}
    });
    var jobs = [];
    if (CONFIG.LEADS_ENDPOINT) {
      jobs.push(fetch(CONFIG.LEADS_ENDPOINT, { method: "POST", body: new URLSearchParams(data) })
        .then(function (r) { return r.json(); })
        .then(function (res) { if (!res || !res.ok) throw new Error("rejected"); }));
    }
    if (CONFIG.WEB3FORMS_ACCESS_KEY) {
      var mail = Object.assign({}, data, {
        access_key: CONFIG.WEB3FORMS_ACCESS_KEY,
        subject: "Website lead: " + (data.interest || "Enquiry") + ", " + (data.organisation || data.name || ""),
        from_name: "Apricus Labs website",
      });
      jobs.push(fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(mail),
      }).then(function (r) { return r.json(); })
        .then(function (res) { if (!res || !res.success) throw new Error("rejected"); }));
    }
    if (!jobs.length) return Promise.reject(new Error("not-configured"));
    // The lead counts as delivered as soon as any destination accepts it.
    return new Promise(function (resolve, reject) {
      var failed = 0, settled = false;
      jobs.forEach(function (job) {
        job.then(function () { if (!settled) { settled = true; resolve(); } },
          function () { if (++failed === jobs.length && !settled) reject(new Error("failed")); });
      });
    });
  }

  // When no destination is reachable, offer a pre-filled email so the lead is not lost.
  function leadFallback(data, err) {
    var body = Object.keys(data).filter(function (k) { return data[k] && ["botcheck", "consent", "page"].indexOf(k) < 0; })
      .map(function (k) { return k + ": " + data[k]; }).join("\n");
    var href = "mailto:" + CONFIG.CONTACT_EMAIL + "?subject=" +
      encodeURIComponent((data.interest || "Enquiry") + ", " + (data.organisation || data.name || "")) + "&body=" + encodeURIComponent(body);
    if (err && err.message === "not-configured") {
      return '<strong>One last step.</strong> Send your request by email: your details are already filled in.' +
        ' <a class="btn btn-primary btn-sm form-status-btn" href="' + href + '">Send by email</a>';
    }
    return "Sorry, we couldn't send your request. Please email us at <a href=\"" + href + "\">" + CONFIG.CONTACT_EMAIL + "</a>. Your details are pre-filled in the email.";
  }
  function isHardFailure(err) { return !(err && err.message === "not-configured"); }

  /* ---------------- Phone: country code + up to 10 digits ---------------- */
  var DIAL_CODES = [
    ["+91", "India"], ["+971", "United Arab Emirates"], ["+966", "Saudi Arabia"], ["+974", "Qatar"], ["+968", "Oman"],
    ["+965", "Kuwait"], ["+973", "Bahrain"], ["+977", "Nepal"], ["+975", "Bhutan"], ["+880", "Bangladesh"],
    ["+94", "Sri Lanka"], ["+960", "Maldives"], ["+65", "Singapore"], ["+60", "Malaysia"], ["+62", "Indonesia"],
    ["+66", "Thailand"], ["+84", "Vietnam"], ["+63", "Philippines"], ["+81", "Japan"], ["+82", "South Korea"],
    ["+61", "Australia"], ["+64", "New Zealand"], ["+44", "United Kingdom"], ["+49", "Germany"], ["+33", "France"],
    ["+31", "Netherlands"], ["+41", "Switzerland"], ["+353", "Ireland"], ["+1", "United States / Canada"],
    ["+27", "South Africa"], ["+254", "Kenya"], ["+234", "Nigeria"], ["+20", "Egypt"]
  ];
  function dialOptions() {
    return DIAL_CODES.map(function (c) {
      return '<option value="' + c[0] + '"' + (c[0] === "+91" ? " selected" : "") + ">" + c[0] + " " + c[1] + "</option>";
    }).join("");
  }
  // Keeps the number to digits only, at most 10; drops a pasted country code or leading 0.
  function setupPhone(input, select) {
    if (!input || !select) return;
    if (select.options.length < 2) select.innerHTML = dialOptions();
    input.addEventListener("input", function () {
      var d = input.value.replace(/\D/g, "");
      if (d.length > 10) {
        var cc = select.value.replace(/\D/g, "");
        if (d.indexOf(cc) === 0) d = d.slice(cc.length);
        if (d.length > 10 && d.charAt(0) === "0") d = d.slice(1);
      }
      d = d.slice(0, 10);
      if (input.value !== d) input.value = d;
    });
  }
  function phoneError(input) {
    var d = input.value.trim(), group = input.closest(".phone-group");
    var cc = group && group.querySelector("select") ? group.querySelector("select").value : "+91";
    if (!d) return "";
    if (!/^\d+$/.test(d)) return "Use digits only.";
    if (cc === "+91" && d.length !== 10) return "Enter a 10-digit mobile number.";
    if (d.length < 6) return "Enter a valid phone number.";
    return "";
  }
  // Sends the number as one value, e.g. "+91 9876543210".
  function joinPhone(data) {
    if (data.phone) data.phone = (data.phone_country || "+91") + " " + data.phone;
    delete data.phone_country;
  }

  // Analytics load only after the visitor accepts optional cookies.
  var analyticsLoaded = false;
  function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    if (CONFIG.GA4_ID) {
      var ga = document.createElement("script");
      ga.async = true;
      ga.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.GA4_ID);
      document.head.appendChild(ga);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", CONFIG.GA4_ID, { anonymize_ip: true });
    }
    if (CONFIG.CLARITY_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", CONFIG.CLARITY_ID);
    }
  }
  if (getConsent() === "all") loadAnalytics();

  /* ---------------- Privacy banner: asked on the first visit, reopened from the footer ---------------- */
  (function privacyBanner() {
    var base = CONFIG.THANK_YOU_URL.replace(/\/thank-you\/?$/, "");
    var bar = null;
    function close() { if (bar) { bar.remove(); bar = null; } }
    function choose(v) {
      setConsent(v);
      if (v === "all") { rememberCampaign(); loadAnalytics(); }
      else {
        forgetCampaign();
        // Analytics that already started stop on the next page load.
        if (analyticsLoaded) { close(); location.reload(); return; }
      }
      close();
    }
    function open(focus) {
      if (bar) return;
      bar = document.createElement("section");
      bar.className = "privacy-banner";
      bar.setAttribute("role", "dialog");
      bar.setAttribute("aria-live", "polite");
      bar.setAttribute("aria-labelledby", "privacy-banner-title");
      bar.innerHTML =
        '<p class="privacy-banner-title" id="privacy-banner-title">Your privacy choices</p>' +
        "<p>This website does not need cookies to work, and we collect nothing about you without asking. " +
        "With your permission we remember which campaign brought you here and measure how the site is used, to improve it. " +
        "Forms send your details to us only when you submit them, with your consent. " +
        '<a href="' + base + '/privacy#cookies">Privacy Policy</a></p>' +
        '<div class="privacy-banner-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-choice="essential">Essential only</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-choice="all">Accept all</button>' +
        "</div>";
      bar.addEventListener("click", function (e) {
        var b = e.target.closest("[data-choice]");
        if (b) choose(b.getAttribute("data-choice"));
      });
      document.body.appendChild(bar);
      if (focus) bar.querySelector("[data-choice]").focus();
    }
    if (!getConsent()) open(false);
    // "Privacy choices" link in every footer, to change the decision later.
    document.querySelectorAll(".footer-bottom ul").forEach(function (ul) {
      var li = document.createElement("li");
      li.innerHTML = '<button type="button" class="footer-link-btn">Privacy choices</button>';
      li.firstChild.addEventListener("click", function () { open(true); });
      ul.appendChild(li);
    });
  })();

  // Click tracking: explicit data-track="event_name", plus calls, emails and downloads.
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a, button") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var label = (a.textContent || "").trim().slice(0, 80);
    if (a.dataset.track) track(a.dataset.track, { label: label, href: href });
    else if (href.indexOf("tel:") === 0) track("click_call", { href: href });
    else if (href.indexOf("mailto:") === 0) track("click_email", { href: href });
    else if (/\.pdf($|\?)/i.test(href)) track("file_download", { href: href, label: label });
    else if (/[?&]interest=/.test(href)) {
      var interest = decodeURIComponent((href.match(/[?&]interest=([^&#]*)/) || [])[1] || "").toLowerCase();
      var evt = /demo/.test(interest) ? "click_demo" : /deck/.test(interest) ? "click_deck" :
        /datasheet/.test(interest) ? "click_datasheet" : /partner/.test(interest) ? "click_partner" : "click_contact";
      track(evt, { href: href, label: label, interest: interest });
    }
  }, { passive: true });

  /* ---------------- Footer year ---------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------------- Active navigation state ---------------- */
  var here = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav-links a[href], .site-footer a[href]").forEach(function (link) {
    var raw = link.getAttribute("href");
    if (!raw || raw.charAt(0) !== "/" || raw.indexOf("#") !== -1 || raw.indexOf("?") !== -1) return;
    var target = raw.replace(/\/$/, "") || "/";
    if (target === here) {
      link.setAttribute("aria-current", "page");
      link.classList.add("is-active");
      var parent = link.closest(".nav-dropdown");
      if (parent) {
        var t = parent.querySelector(".nav-dropdown-toggle");
        if (t) t.classList.add("is-active");
      }
    }
  });

  /* ---------------- Mobile menu ---------------- */
  var header = document.getElementById("site-header");
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("nav-panel");
  var overlay = document.getElementById("nav-overlay");

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    nav.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
  }
  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    nav.classList.add("is-open");
    if (overlay) overlay.classList.add("is-visible");
    document.body.style.overflow = "hidden";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      if (toggle.getAttribute("aria-expanded") === "true") closeMenu();
      else openMenu();
    });
    nav.querySelectorAll("a").forEach(function (l) { l.addEventListener("click", closeMenu); });
    if (overlay) overlay.addEventListener("click", closeMenu);
  }

  /* ---------------- Dropdowns ---------------- */
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".nav-dropdown"));
  function closeDropdowns(except) {
    dropdowns.forEach(function (d) {
      if (d === except) return;
      d.classList.remove("is-open");
      var b = d.querySelector(".nav-dropdown-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  dropdowns.forEach(function (d) {
    var btn = d.querySelector(".nav-dropdown-toggle");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = btn.getAttribute("aria-expanded") === "true";
      closeDropdowns(d);
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      d.classList.toggle("is-open", !open);
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".nav-dropdown")) closeDropdowns();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeDropdowns(); closeMenu(); }
  });

  /* ---------------- Scroll reveal ---------------- */
  var reveals = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    reveals.forEach(function (el) {
      // Anything already on screen at load is shown straight away (no waiting to scroll).
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
      else io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- Contact form ---------------- */
  var form = document.getElementById("contact-form");
  var params = new URLSearchParams(location.search);

  if (form) {
    // Pre-select the enquiry type from ?interest=
    var interestField = form.querySelector("#interest");
    var wanted = params.get("interest");
    if (interestField && wanted) {
      var match = Array.prototype.find.call(interestField.options, function (o) {
        return o.value.toLowerCase() === wanted.toLowerCase() || o.textContent.trim().toLowerCase() === wanted.toLowerCase();
      });
      if (match) interestField.value = match.value;
    }

    var status = document.getElementById("form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var startedAt = Date.now();

    function setError(field, msg) {
      var err = form.querySelector('[data-error-for="' + field.id + '"]');
      if (err) err.textContent = msg;
      if (msg) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
    function validate(field) {
      var v = field.type === "checkbox" ? field.checked : field.value.trim();
      var msg = "";
      if (field.required && !v) msg = field.type === "checkbox" ? "Please confirm to continue." : "This field is required.";
      else if (field.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Enter a valid email address.";
      else if (field.type === "tel") msg = phoneError(field);
      setError(field, msg);
      return !msg;
    }
    var phoneInput = form.querySelector("#phone"), phoneCountry = form.querySelector("#phone_country");
    setupPhone(phoneInput, phoneCountry);
    if (phoneCountry) phoneCountry.addEventListener("change", function () { if (phoneInput.value) validate(phoneInput); });
    var fields = Array.prototype.slice.call(form.querySelectorAll("input, select, textarea")).filter(function (f) {
      return f.id && f.type !== "hidden" && !f.closest(".hp-field");
    });
    fields.forEach(function (f) {
      f.addEventListener("blur", function () { if (f.value || f.type === "checkbox") validate(f); });
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid")) validate(f); });
    });

    function showStatus(html, isError) {
      if (!status) return;
      status.innerHTML = html;
      status.classList.add("is-visible");
      status.classList.toggle("is-error", !!isError);
      status.focus();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      fields.forEach(function (f) { if (!validate(f)) { ok = false; firstBad = firstBad || f; } });
      if (!ok) { firstBad.focus(); return; }

      // Spam protection: honeypot + minimum fill time.
      var hp = form.querySelector('.hp-field input');
      var trapped = hp && (hp.type === "checkbox" ? hp.checked : !!hp.value);
      if (trapped || Date.now() - startedAt < 2500) {
        location.href = CONFIG.THANK_YOU_URL;
        return;
      }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      delete data.botcheck;
      joinPhone(data);
      var interest = data.interest || "Enquiry";
      data.cta = "Contact page form";

      if (submitBtn) { submitBtn.disabled = true; submitBtn.dataset.label = submitBtn.textContent; submitBtn.textContent = "Sending…"; }

      sendLead(data)
        .then(function () {
          track("generate_lead", { interest: interest });
          location.href = CONFIG.THANK_YOU_URL + "?interest=" + encodeURIComponent(interest);
        })
        .catch(function (err) {
          showStatus(leadFallback(data, err), isHardFailure(err));
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitBtn.dataset.label; }
        });
    });
  }

  /* ---------------- Customer marquee: steady speed; tap or press Enter to pause ---------------- */
  var MARQUEE_PX_PER_SECOND = 42;
  function setMarqueeSpeed() {
    document.querySelectorAll("[data-marquee]").forEach(function (m) {
      var inner = m.querySelector(".logo-marquee-inner"), track = m.querySelector(".logo-marquee-track");
      if (inner && track && track.offsetWidth) inner.style.animationDuration = (track.offsetWidth / MARQUEE_PX_PER_SECOND).toFixed(1) + "s";
    });
  }
  setMarqueeSpeed();
  window.addEventListener("load", setMarqueeSpeed);
  var marqueeResize;
  window.addEventListener("resize", function () { clearTimeout(marqueeResize); marqueeResize = setTimeout(setMarqueeSpeed, 200); });
  document.querySelectorAll("[data-marquee]").forEach(function (marquee) {
    function toggle() { marquee.classList.toggle("is-paused"); }
    marquee.addEventListener("click", toggle);
    marquee.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });

  /* ---------------- Demo request pop-up ----------------
   * Every demo, datasheet and capability-deck button opens this form in place.
   * The links still point at the contact page, so they work without JavaScript. */
  var POPUP_INTERESTS = /^(request a demo|apricus (ems|ndr|sd-wan) demo|capability deck|datasheet)$/i;
  var BASE = CONFIG.THANK_YOU_URL.replace(/\/thank-you\/?$/, "");
  var onContactPage = /\/contact\/?$/.test(location.pathname);
  var dialog, dForm, dStatus, dSubmit, dFields, lastTrigger, dStarted = 0;

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cleanText(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll(".visually-hidden").forEach(function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, " ").trim();
  }
  function productFrom(text) {
    if (/sd-?wan/i.test(text)) return "Apricus SD-WAN";
    if (/\bndr\b/i.test(text)) return "Apricus NDR";
    if (/\bems\b/i.test(text)) return "Apricus EMS";
    return "";
  }
  function field(id, label, type, attrs, required, wide) {
    var req = required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="optional">(optional)</span>';
    var input = type === "textarea"
      ? '<textarea id="demo-' + id + '" name="' + id + '" rows="3" ' + attrs + ' aria-describedby="demo-' + id + '-error"></textarea>'
      : type === "select"
        ? '<select id="demo-' + id + '" name="' + id + '" ' + attrs + ' aria-describedby="demo-' + id + '-error">' +
          '<option value="">Select a product</option><option>Apricus EMS</option><option>Apricus NDR</option>' +
          '<option>Apricus SD-WAN</option><option>More than one product</option><option>Not sure yet</option></select>'
        : '<input id="demo-' + id + '" name="' + id + '" type="' + type + '" ' + attrs + ' aria-describedby="demo-' + id + '-error">';
    if (type === "tel") {
      input = '<div class="phone-group"><select id="demo-' + id + '_country" name="' + id + '_country" aria-label="Country code" autocomplete="tel-country-code">' +
        dialOptions() + "</select>" + input + "</div>";
    }
    return '<div class="field' + (wide ? " is-wide" : "") + '"><label for="demo-' + id + '">' + label + req + "</label>" + input +
      '<span class="form-error" id="demo-' + id + '-error" data-error-for="demo-' + id + '"></span></div>';
  }

  function buildDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "demo-dialog";
    dialog.setAttribute("aria-labelledby", "demo-title");
    dialog.setAttribute("aria-describedby", "demo-intro");
    dialog.innerHTML =
      '<div class="demo-dialog-inner">' +
        '<button type="button" class="demo-close" data-demo-close><span class="visually-hidden">Close</span>' +
          '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>' +
        '<div class="demo-view" data-view="form">' +
          '<p class="eyebrow" data-demo-eyebrow>Apricus Labs</p>' +
          '<h2 class="demo-title" id="demo-title">Request a demo</h2>' +
          '<p class="demo-intro" id="demo-intro">Share a few details and our team will contact you within one business day.</p>' +
          '<form class="form demo-form" novalidate>' +
            '<div class="demo-grid">' +
              field("name", "Name", "text", 'autocomplete="name" required maxlength="120"', true) +
              field("email", "Work email", "email", 'autocomplete="email" inputmode="email" required maxlength="160"', true) +
              field("phone", "Phone", "tel", 'autocomplete="tel-national" inputmode="numeric" required maxlength="16" placeholder="10-digit number"', true) +
              field("organisation", "Organisation", "text", 'autocomplete="organization" required maxlength="160"', true) +
              field("job_title", "Job title", "text", 'autocomplete="organization-title" maxlength="120"', false) +
              field("product", "Product", "select", "required", true) +
              field("message", "What should we cover?", "textarea", 'maxlength="2000"', false, true) +
            "</div>" +
            '<input type="hidden" name="interest"><input type="hidden" name="module"><input type="hidden" name="cta">' +
            '<div class="hp-field" aria-hidden="true"><label>Leave this empty<input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>' +
            '<label class="form-consent" for="demo-consent"><input type="checkbox" id="demo-consent" name="consent" value="yes" required aria-describedby="demo-consent-error">' +
              '<span>I agree to Apricus Labs processing my details to respond to this request, as described in the <a href="' + BASE + '/privacy" target="_blank" rel="noopener">Privacy Policy</a>. <span class="req" aria-hidden="true">*</span></span></label>' +
            '<span class="form-error" id="demo-consent-error" data-error-for="demo-consent"></span>' +
            '<div class="demo-actions"><button class="btn btn-primary btn-lg" type="submit" data-demo-submit>Request a demo</button>' +
              '<p class="demo-note">We reply within one business day.</p></div>' +
            '<p class="form-status" role="status" aria-live="polite" tabindex="-1"></p>' +
          "</form>" +
        "</div>" +
        '<div class="demo-view demo-done" data-view="done" hidden>' +
          '<span class="demo-done-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
          '<h2 class="demo-title" tabindex="-1" data-done-title>Thank you</h2>' +
          '<p class="demo-intro" data-done-text></p>' +
          '<button type="button" class="btn btn-secondary" data-demo-close>Close</button>' +
        "</div>" +
      "</div>";
    document.body.appendChild(dialog);

    dForm = dialog.querySelector("form");
    dStatus = dForm.querySelector(".form-status");
    dSubmit = dForm.querySelector("[data-demo-submit]");
    var dPhone = dForm.querySelector("#demo-phone"), dCountry = dForm.querySelector("#demo-phone_country");
    setupPhone(dPhone, dCountry);
    dCountry.addEventListener("change", function () { if (dPhone.value) dValidate(dPhone); });
    dFields = Array.prototype.slice.call(dForm.querySelectorAll("input, select, textarea")).filter(function (f) {
      return f.id && f.type !== "hidden" && !f.closest(".hp-field");
    });

    dialog.querySelectorAll("[data-demo-close]").forEach(function (b) { b.addEventListener("click", function () { dialog.close(); }); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); }); // backdrop
    dialog.addEventListener("close", function () {
      doc.classList.remove("has-dialog");
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    });
    dFields.forEach(function (f) {
      f.addEventListener("blur", function () { if (f.value || f.type === "checkbox") dValidate(f); });
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid")) dValidate(f); });
    });
    dForm.addEventListener("submit", onDemoSubmit);
  }

  function dSetError(f, msg) {
    var err = dForm.querySelector('[data-error-for="' + f.id + '"]');
    if (err) err.textContent = msg;
    if (msg) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid");
  }
  function dValidate(f) {
    var v = f.type === "checkbox" ? f.checked : f.value.trim();
    var msg = "";
    if (f.required && !v) msg = f.type === "checkbox" ? "Please confirm to continue." : f.tagName === "SELECT" ? "Please choose a product." : "This field is required.";
    else if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Enter a valid email address.";
    else if (f.type === "tel") msg = phoneError(f);
    dSetError(f, msg);
    return !msg;
  }

  function openDemo(trigger, interest) {
    if (!dialog) buildDialog();
    var label = cleanText(trigger);
    var product = trigger.getAttribute("data-product") || productFrom(interest + " " + label) || productFrom(location.pathname);
    var module = trigger.getAttribute("data-module") || "";
    var kind = /deck/i.test(interest) ? "deck" : /datasheet/i.test(interest) ? "datasheet" : "demo";
    var title = kind === "deck" ? "Get the capability deck"
      : kind === "datasheet" ? "Request the " + (product ? product + " " : "") + "datasheet"
      : /demo/i.test(label) ? label : "Request a demo";
    var submit = kind === "deck" ? "Request the capability deck" : kind === "datasheet" ? "Request the datasheet" : "Request a demo";

    // Fresh form each time it opens
    dForm.reset();
    dFields.forEach(function (f) { dSetError(f, ""); });
    dStatus.classList.remove("is-visible", "is-error"); dStatus.innerHTML = "";
    dSubmit.disabled = false; dSubmit.textContent = submit; dSubmit.dataset.label = submit;
    dialog.querySelector('[data-view="form"]').hidden = false;
    dialog.querySelector('[data-view="done"]').hidden = true;

    dialog.querySelector("[data-demo-eyebrow]").textContent = module ? (product ? product + " · " + module : module) : product || "Apricus Labs";
    dialog.querySelector("#demo-title").textContent = title;
    dForm.elements.interest.value = interest || "Request a demo";
    dForm.elements.module.value = module;
    dForm.elements.cta.value = label;
    if (product) dForm.elements.product.value = product;

    lastTrigger = trigger;
    dStarted = Date.now();
    doc.classList.add("has-dialog");
    dialog.showModal();
    dForm.elements.name.focus();
    track("open_lead_form", { interest: dForm.elements.interest.value, cta: label });
  }

  function onDemoSubmit(e) {
    e.preventDefault();
    var ok = true, firstBad = null;
    dFields.forEach(function (f) { if (!dValidate(f)) { ok = false; firstBad = firstBad || f; } });
    if (!ok) { firstBad.focus(); return; }

    var data = {};
    new FormData(dForm).forEach(function (v, k) { data[k] = typeof v === "string" ? v.trim() : v; });
    var trapped = !!data.botcheck || Date.now() - dStarted < 2500;
    delete data.botcheck;
    joinPhone(data);

    function done() {
      var first = (data.name || "").split(" ")[0];
      dialog.querySelector("[data-done-title]").textContent = first ? "Thank you, " + first : "Thank you";
      dialog.querySelector("[data-done-text]").innerHTML = "We have your request. Our team will call you on <strong>" +
        esc(data.phone) + "</strong> or email <strong>" + esc(data.email) + "</strong> within one business day.";
      dialog.querySelector('[data-view="form"]').hidden = true;
      var view = dialog.querySelector('[data-view="done"]');
      view.hidden = false;
      view.querySelector("[data-done-title]").focus();
    }
    if (trapped) { done(); return; } // spam: look successful, send nothing

    dSubmit.disabled = true; dSubmit.textContent = "Sending…";
    sendLead(data)
      .then(function () { track("generate_lead", { interest: data.interest, product: data.product }); done(); })
      .catch(function (err) {
        dStatus.innerHTML = leadFallback(data, err);
        dStatus.classList.add("is-visible");
        dStatus.classList.toggle("is-error", isHardFailure(err));
        dStatus.focus();
        dSubmit.disabled = false; dSubmit.textContent = dSubmit.dataset.label;
      });
  }

  if (!onContactPage && typeof HTMLDialogElement === "function") {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[data-demo], a[href*="contact?interest="]');
      if (!a) return;
      var interest = "";
      try { interest = new URL(a.href, location.href).searchParams.get("interest") || ""; } catch (x) { /* keep the link */ }
      if (!a.hasAttribute("data-demo") && !POPUP_INTERESTS.test(interest)) return;
      e.preventDefault();
      if (typeof closeMenu === "function") closeMenu();
      openDemo(a, interest);
    });
  }

  /* ---------------- Instant navigation: prefetch on hover ---------------- */
  var prefetched = {};
  document.querySelectorAll('a[href^="/"]').forEach(function (link) {
    link.addEventListener("mouseenter", function () {
      var href = link.getAttribute("href").split("#")[0];
      if (!href || prefetched[href] || /\.(pdf|png|jpg|svg|webp)$/i.test(href)) return;
      prefetched[href] = true;
      var l = document.createElement("link");
      l.rel = "prefetch";
      l.href = href;
      document.head.appendChild(l);
    }, { passive: true });
  });
})();

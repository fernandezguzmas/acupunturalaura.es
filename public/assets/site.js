/* Accessible disclosure navigation; all links remain available without JavaScript. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const toggle = document.querySelector('.nav-toggle');
  const panel = document.getElementById('site-navigation');
  if (!toggle || !panel) return;
  const close = (returnFocus = false) => {
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') close(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-nav')) close();
  });
  window.matchMedia('(min-width:1180px)').addEventListener('change', () => close());
})();

/* GA4 basic consent mode. No Google tag is loaded until analytics is accepted. */
(() => {
  'use strict';
  if (window.__lauraAnalytics) return;
  window.__lauraAnalytics = true;
  const measurementId = 'G-C765SS2YEB'; // Confirmed in the web stream on 26 October 2026.
  const storageKey = 'laura.analytics-consent.v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const production = ['acupunturalaura.es', 'www.acupunturalaura.es'].includes(location.hostname);
  const banner = document.getElementById('analytics-consent');
  let consent = false;
  let loaded = false;
  let returnFocus = null;
  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return saved && typeof saved.analytics === 'boolean' && saved.expires > Date.now() ? saved : null;
    } catch (_) { return null; }
  };
  const clearCookies = () => {
    document.cookie.split(';').forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      ['', ';domain=' + location.hostname, ';domain=.acupunturalaura.es'].forEach(domain => {
        document.cookie = name + '=;Max-Age=0;path=/' + domain + ';SameSite=Lax;Secure';
      });
    });
  };
  const cleanUrl = value => {
    try { const url = new URL(value); return url.origin + url.pathname; }
    catch (_) { return ''; }
  };
  const load = () => {
    if (!production) return; // Local and workers.dev previews never pollute production reports.
    window['ga-disable-' + measurementId] = false;
    if (loaded) {
      window.gtag('consent', 'update', {analytics_storage:'granted'});
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent', 'update', {analytics_storage:'granted'});
    window.gtag('js', new Date());
    const debug = new URLSearchParams(location.search).get('debug_mode') === '1';
    window.gtag('config', measurementId, {
      send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:cleanUrl(location.href),page_referrer:cleanUrl(document.referrer),
      ...(debug ? {debug_mode:true} : {})
    });
    window.gtag('event', 'page_view', {page_location:cleanUrl(location.href),page_referrer:cleanUrl(document.referrer)});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  };
  const show = visible => {
    if (!banner) return;
    banner.hidden = !visible;
    document.body.classList.toggle('has-consent-banner', visible);
    if (visible) document.documentElement.style.setProperty('--consent-height', banner.getBoundingClientRect().height + 'px');
  };
  const choose = accepted => {
    consent = accepted;
    try { localStorage.setItem(storageKey, JSON.stringify({analytics:accepted,expires:Date.now()+lifetime})); } catch (_) {}
    if (accepted) load();
    else {
      window['ga-disable-' + measurementId] = true;
      clearCookies();
    }
    show(false);
    if (returnFocus) { returnFocus.focus(); returnFocus = null; }
  };
  document.querySelectorAll('[data-analytics-choice]').forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.analyticsChoice === 'accept'));
  });
  document.querySelectorAll('[data-analytics-settings]').forEach(button => {
    button.addEventListener('click', () => {
      returnFocus = button;
      show(true);
      const first = banner && banner.querySelector('button');
      if (first) first.focus();
    });
  });
  document.addEventListener('click', event => {
    if (!consent || !production || !loaded) return;
    const anchor = event.target.closest && event.target.closest('a[href]');
    if (!anchor) return;
    const raw = anchor.getAttribute('href');
    let url;
    try { url = new URL(raw, location.href); } catch (_) { return; }
    let name, method;
    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') { name = 'click_whatsapp'; method = 'whatsapp'; }
    else if (url.protocol === 'tel:') { name = 'click_phone'; method = 'phone'; }
    else if (['www.google.com','google.com','maps.google.com'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname)) {
      name = anchor.dataset.analyticsEvent === 'view_reviews' ? 'view_reviews' : 'click_maps'; method = 'maps';
    } else return;
    const placement = anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : anchor.closest('.mobile-cta') ? 'mobile_bar' : anchor.classList.contains('wa-float') ? 'floating' : anchor.closest('#contacto') ? 'contact' : anchor.closest('.hero') ? 'hero' : 'content';
    // Service slug (from <body data-service>) is a page category, never clinical information.
    const service = document.body.dataset.service || 'general';
    // Do not send phone numbers, WhatsApp message text, query strings, names or clinical information.
    window.gtag('event', name, {contact_method:method,link_placement:placement,service:service,page_path:location.pathname,page_language:document.documentElement.lang});
  });
  const saved = readChoice();
  if (saved) {
    consent = saved.analytics;
    if (consent) load();
    else { window['ga-disable-' + measurementId] = true; clearCookies(); }
  } else show(true);
})();

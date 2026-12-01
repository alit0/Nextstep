// Analytics: Microsoft Clarity + Meta Pixel, only on the published site.
// Ported from the React site (src/lib/analytics.js). The IDs are public: they show up
// in the page source of any site that uses these tools.
//
// What is sent: page views, WhatsApp clicks (with the page area) and Stepbot usage counts.
// What is never sent: names, phone numbers or the text people type into Stepbot.

const CLARITY_ID = 'zj5dmax8ic';
const META_PIXEL_ID = '1454377656763738';

function loadClarity(id) {
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', id);
}

function loadMetaPixel(id) {
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
    n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  // No automatic button/metadata capture: only the events we send explicitly.
  window.fbq('set', 'autoConfig', false, id);
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

/** Custom event for both tools. `props` must never carry personal or health data. */
export function track(name, props = {}) {
  if (window.clarity) {
    window.clarity('event', name);
    for (const [k, v] of Object.entries(props)) window.clarity('set', k, String(v));
  }
  if (window.fbq) window.fbq('trackCustom', name, props);
}

// Name of the page area a WhatsApp link lives in (header, hero, precios, turnos...).
function linkLocation(link) {
  if (link.dataset.waLocation) return link.dataset.waLocation;
  const area = link.closest('[data-wa-area], header, footer, section[id], .menu, .wa-fab');
  if (!area) return 'other';
  return area.dataset?.waArea || area.id || area.className.split(' ')[0] || area.tagName.toLowerCase();
}

function trackWhatsAppClick(location) {
  if (window.clarity) {
    window.clarity('event', 'whatsapp_click');
    window.clarity('set', 'whatsapp_location', location);
  }
  if (window.fbq) window.fbq('track', 'Contact', { content_name: 'whatsapp', content_category: location });
}

/** @public Imported from a <script> in src/layouts/Base.astro, which knip cannot see. */
export function initAnalytics() {
  // Prerendering, local development and automated tests never count as visits.
  const isProdHost = location.hostname === 'next-step.com.ar';
  if (isProdHost && !navigator.webdriver) {
    loadClarity(CLARITY_ID);
    loadMetaPixel(META_PIXEL_ID);
  }
  // One delegated listener covers every WhatsApp link, current and future.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href*="wa.me/"]');
    if (link) trackWhatsAppClick(linkLocation(link));
  }, { capture: true });
}

// Analytics bootstrap: Microsoft Clarity + Meta Pixel.
// Tools load only in production builds and only when they have an ID,
// so local dev sessions never pollute the data.

// Public IDs (visible in the page source anyway); env vars override them.
const CLARITY_ID = import.meta.env.VITE_CLARITY_ID || 'zj5dmax8ic';
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || '1454377656763738';

function loadClarity(id) {
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', id);
}

function loadMetaPixel(id) {
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
    n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

// Name of the page area a WhatsApp link lives in (header, footer, chatbot...).
function linkLocation(link) {
  if (link.dataset.waLocation) return link.dataset.waLocation;
  const area = link.closest('[data-wa-area], header, footer, section[id]');
  if (!area) return 'other';
  return area.dataset?.waArea || area.id || area.tagName.toLowerCase();
}

export function trackWhatsAppClick(location) {
  if (window.clarity) {
    window.clarity('event', 'whatsapp_click');
    window.clarity('set', 'whatsapp_location', location);
  }
  if (window.fbq) {
    window.fbq('track', 'Contact', { content_name: 'whatsapp', content_category: location });
  }
}

export function initAnalytics() {
  // __PRERENDER__ is set by scripts/prerender.mjs while saving static HTML.
  if (import.meta.env.PROD && !window.__PRERENDER__) {
    if (CLARITY_ID) loadClarity(CLARITY_ID);
    if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID);
  }

  // One delegated listener covers every WhatsApp link, current and future.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
    if (link) trackWhatsAppClick(linkLocation(link));
  }, { capture: true });
}

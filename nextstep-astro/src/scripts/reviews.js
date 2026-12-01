import { reduce, $ } from './motion.js';

// Reviews: endless auto-scroll that yields to the reader (hover, touch, drag, wheel, focus).
const rv = $('#reviews');
if (rv) {
  const track = rv.querySelector('.rev-track');
  [...track.children].forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c); });
  const half = () => track.scrollWidth / 2;
  let pos = 0, held = false, resumeAt = 0, last = 0, visible = false;
  const SPEED = 0.035; // px per ms
  const hold = () => { held = true; };
  const release = (delay = 2500) => { held = false; resumeAt = performance.now() + delay; pos = rv.scrollLeft; };
  const wrap = () => { const h = half(); if (rv.scrollLeft >= h) rv.scrollLeft -= h; else if (rv.scrollLeft <= 0) rv.scrollLeft += h; pos = rv.scrollLeft; };
  rv.addEventListener('mouseenter', hold);
  rv.addEventListener('mouseleave', () => release(800));
  rv.addEventListener('focusin', hold);
  rv.addEventListener('focusout', () => release());
  rv.addEventListener('touchstart', hold, { passive: true });
  rv.addEventListener('touchend', () => release(3000), { passive: true });
  rv.addEventListener('scroll', () => { if (held) wrap(); }, { passive: true });
  // Mouse drag; a drag never counts as a click on the review link.
  let dragX = null, startLeft = 0, moved = false;
  rv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; dragX = e.clientX; startLeft = rv.scrollLeft; moved = false; });
  addEventListener('pointermove', (e) => { if (dragX === null) return; const dx = e.clientX - dragX; if (Math.abs(dx) > 6) { moved = true; rv.classList.add('dragging'); } if (moved) { rv.scrollLeft = startLeft - dx; wrap(); startLeft = rv.scrollLeft + dx; } });
  addEventListener('pointerup', () => { dragX = null; rv.classList.remove('dragging'); });
  rv.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(rv);
  if (!reduce) {
    const tick = (t) => {
      const dt = Math.min(t - (last || t), 50); last = t;
      if (visible && !held && t >= resumeAt && dragX === null) { pos += SPEED * dt; if (pos >= half()) pos -= half(); rv.scrollLeft = pos; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

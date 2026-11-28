// Shared motion setup: GSAP + ScrollTrigger, Lenis smooth scroll and DOM helpers.
// Every section script imports from here; ES modules run this file once.
// Only transform, opacity and stroke-dashoffset are animated. Reduced motion shows the final state.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
// The shared helpers run on every drawing, and not every drawing has every part
// (the insole in step 04 has no pressure rings): an empty target list is expected.
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger };
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const MOBILE_QUERY = '(max-width: 900px)';
export const mobile = () => matchMedia(MOBILE_QUERY).matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Smooth scroll, also for in-page anchors (the fixed header is 72 px tall).
export const lenis = reduce ? null : new Lenis({ lerp: 0.1 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    const id = a?.getAttribute('href');
    if (id && id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -72 }); }
  });
}

/** Scroll to a y position (or element) with Lenis when it is on, natively otherwise. */
export function scrollToY(y, duration = 1) {
  if (lenis) lenis.scrollTo(y, { duration });
  else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}

// Helpers shared by every foot / insole drawing (see art.js for the class names).
export const lines = (root) => $$('.outline, .insole-line, .leader', root);
export const ringsOf = (root) => $$('.ring', root).sort((a, b) => a.dataset.on - b.dataset.on || a.dataset.l - b.dataset.l);

/** Put a drawing in its "not drawn yet" state. */
export function hide(root) {
  gsap.set(lines(root), { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(ringsOf(root), { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set($$('.dot, .lbl-t, .lbl-s, .mk', root), { opacity: 0 });
}

/** A step: the outline draws, then pressure loads from heel to toes. */
export function stepIn(tl, foot, at, dur = 1.6) {
  tl.to($$('.outline', foot), { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', stagger: 0.02 }, at);
  const rings = ringsOf(foot);
  tl.to(rings, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', stagger: { each: (dur - 0.5) / Math.max(rings.length, 1) } }, at + 0.35);
  return tl;
}

/** Accordion with animated height. `toggle` lets an open item close again (FAQ). */
export function accordion(box, { toggle = false } = {}) {
  const items = $$('.acc-item', box);
  const open = (item) => items.forEach((it) => {
    const on = it === item, a = $('.acc-a', it), q = $('.acc-q', it);
    if (on === it.classList.contains('is-open')) return;
    it.classList.toggle('is-open', on);
    q.setAttribute('aria-expanded', String(on));
    if (reduce) { a.style.height = on ? 'auto' : '0px'; return; }
    gsap.fromTo(a, { height: on ? 0 : a.offsetHeight }, { height: on ? 'auto' : 0, duration: 0.45, ease: 'power3.inOut' });
  });
  items.forEach((it) => $('.acc-q', it).addEventListener('click', () => open(toggle && it.classList.contains('is-open') ? null : it)));
}

// HERO: the two feet drop in, outlines draw, pressure loads from heel to toes, labels appear.
// Plays once on load (about 3.5 s); the heel then keeps a slow, soft pulse.
import { gsap, reduce, mobile, MOBILE_QUERY, $, $$, hide, stepIn, ringsOf } from './motion.js';

const svg = $('#heroArt svg');

// Phones have no side labels: crop the drawing to the two feet.
const fit = () => svg.setAttribute('viewBox', mobile() ? '74 0 330 660' : '-10 0 540 660');
fit();
matchMedia(MOBILE_QUERY).addEventListener('change', fit);

// Floating buttons (WhatsApp, Stepbot) show up only once the hero CTA is off screen.
const cta = $('.hero .ctas');
if (cta && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('fab-hidden');
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('fab-hidden', e.isIntersecting)).observe(cta);
}

if (!reduce) {
  hide(svg);
  const L = $('.foot-l', svg), R = $('.foot-r', svg);
  const tl = gsap.timeline({ delay: 0.25 });
  tl.fromTo(L, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, 0);
  tl.fromTo(R, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.35);
  stepIn(tl, L, 0, 1.5);
  stepIn(tl, R, 0.35, 1.5);
  $$('.lbl', svg).forEach((g, i) => {
    const at = 2.3 + i * 0.25;
    tl.to($$('.leader', g), { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, at)
      .to($$('.dot', g), { opacity: 1, duration: 0.2 }, at + 0.35)
      .fromTo($$('.lbl-t, .lbl-s', g), { opacity: 0, x: 8 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }, at + 0.3);
  });
  tl.to($$('.mk', svg), { opacity: 1, duration: 0.3, stagger: 0.15 }, 2.3);
  const heelCore = ringsOf(R).filter((r) => r.dataset.on === '0').pop();
  tl.add(() => gsap.to(heelCore, { scale: 1.12, transformOrigin: '50% 50%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }), 3.4);
}

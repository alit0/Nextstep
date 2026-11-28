import { gsap, reduce, $, $$ } from './motion.js';

// Pricing carousel dots (phones).
const plansBox = $('.plans'), planDots = $$('.plan-dots i');
if ('IntersectionObserver' in window) {
  const pio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { const i = $$('.plan').indexOf(e.target); planDots.forEach((d, k) => d.classList.toggle('on', k === i)); }
  }), { root: plansBox, threshold: 0.6 });
  $$('.plan').forEach((p) => pio.observe(p));
}

// Quiet reveals for the decision sections.
if (!reduce) {
  [['.plan', '#precios'], ['.conds > div', '#precios']].forEach(([sel, trig]) => {
    gsap.from(sel, { y: 28, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: trig, start: 'top 70%', once: true } });
  });
}

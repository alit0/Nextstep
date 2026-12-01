import { gsap, reduce, $, $$ } from './motion.js';

// 4. PLANTILLA: the insole draws itself, zones light up in step order, then the two layers.
(function insoleMotion() {
  const svg = $('#insoleArt svg');
  if (reduce) return;
  gsap.set($$('.insole-line, .leader', svg), { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set($$('.zone', svg), { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set($$('.dot, .lbl-t, .lbl-s', svg), { opacity: 0 });
  gsap.set($$('.layer', svg), { scaleX: 0, transformOrigin: '0% 50%', transformBox: 'fill-box' });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#plantilla', start: 'top 65%', once: true } });
  tl.to($$('.insole-line', svg), { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' });
  ['heel', 'arch', 'meta'].forEach((z, i) => {
    const at = 0.9 + i * 0.35;
    tl.to($(`.z-${z}`, svg), { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, at)
      .to($$(`.i-${z} .leader`, svg), { strokeDashoffset: 0, duration: 0.4 }, at + 0.2)
      .to($$(`.i-${z} .dot, .i-${z} .lbl-t, .i-${z} .lbl-s`, svg), { opacity: 1, duration: 0.35 }, at + 0.45);
  });
  tl.to($('.layer-res', svg), { scaleX: 1, duration: 0.8, ease: 'power2.out' }, 2.1)
    .to($('.layer-eva', svg), { scaleX: 1, duration: 0.9, ease: 'power2.out' }, 2.45);
  ['res', 'eva'].forEach((z, i) => tl.to($$(`.i-${z} .leader`, svg), { strokeDashoffset: 0, duration: 0.4 }, 2.9 + i * 0.2)
    .to($$(`.i-${z} .dot, .i-${z} .lbl-t, .i-${z} .lbl-s`, svg), { opacity: 1, duration: 0.35 }, 3.1 + i * 0.2));
})();

// Footwear chips: Marcos' own answer for each type of shoe.
const chipText = $('#chipText');
$$('.chip').forEach((c) => c.addEventListener('click', () => {
  $$('.chip').forEach((o) => { o.classList.toggle('is-on', o === c); o.setAttribute('aria-selected', String(o === c)); });
  if (reduce) { chipText.textContent = c.dataset.text; return; }
  gsap.to(chipText, { opacity: 0, y: -6, duration: 0.18, onComplete() {
    chipText.textContent = c.dataset.text;
    gsap.fromTo(chipText, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
  } });
}));

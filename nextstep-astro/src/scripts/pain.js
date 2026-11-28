// 2. DOLORES: two feet on a scanner. Scrolling walks through the pains; each one recolors its
// zone from calm teal to pain coral and gets its own small motion. Desktop pins and snaps.
import { gsap, ScrollTrigger, reduce, mobile, $, $$, scrollToY } from './motion.js';

const painSvg = $('#painArt svg');
const pItems = $$('.pain-item');
const CALM = '#26A599', WARM = '#F2C14E', HOT = '#E4572E';
const pz = (z) => $$(`.pz[data-z="${z}"]`, painSvg);
const feet = $$('.pf', painSvg), beam = $('.beam', painSvg), riseRect = $('.rise-rect', painSvg);
const ZONES = { heel: ['heel'], kids: ['arch'], body: ['whole'], run: ['meta', 'heel'], hours: ['rise'] };
let painTl = null, painNow = -1;
gsap.set(feet, { transformOrigin: '50% 100%' });
function pain(i) {
  if (i === painNow) return; painNow = i;
  const key = pItems[i].dataset.pain;
  pItems.forEach((it, k) => {
    const on = k === i, a = $('.pain-a', it);
    it.classList.toggle('is-on', on); $('.pain-q', it).setAttribute('aria-expanded', String(on));
    if (mobile()) return;
    if (reduce) { a.style.height = on ? 'auto' : '0px'; return; }
    if (on !== (a.offsetHeight > 0)) gsap.fromTo(a, { height: on ? 0 : a.offsetHeight }, { height: on ? 'auto' : 0, duration: 0.4, ease: 'power3.inOut', overwrite: true });
  });
  if (painTl) painTl.kill();
  const all = $$('.pz', painSvg);
  gsap.killTweensOf([...all, ...feet, riseRect]);
  const d = reduce ? 0 : 1;
  const hot = ZONES[key].flatMap(pz);
  const tl = painTl = gsap.timeline();
  tl.to(all.filter((z) => !hot.includes(z)), { opacity: 0, duration: 0.3 * d }, 0)
    .to(feet, { scale: key === 'kids' ? 0.76 : 1, x: 0, y: 0, rotation: 0, duration: 0.7 * d, ease: 'power3.inOut' }, 0);
  if (key === 'hours') {
    // Fatigue rises from the heel to the toes as the day goes by.
    gsap.set(pz('rise'), { opacity: 0.85, attr: { fill: CALM } });
    tl.fromTo(riseRect, { attr: { y: 520, height: 0 } }, { attr: { y: 60, height: 460 }, duration: 2.4 * d, ease: 'power1.inOut' }, 0.2)
      .to(pz('rise'), { keyframes: [{ attr: { fill: WARM } }, { attr: { fill: HOT } }], duration: 2.4 * d, ease: 'none' }, 0.2);
  } else {
    gsap.set(hot, { attr: { fill: CALM } });
    tl.fromTo(hot, { opacity: 0, scale: 0.7, transformOrigin: '50% 50%' }, { opacity: (n) => (key === 'body' ? 0.55 : 0.9), scale: 1, duration: 0.6 * d, ease: 'back.out(1.6)' }, 0.25)
      .to(hot, { keyframes: [{ attr: { fill: WARM } }, { attr: { fill: HOT } }], duration: 1.1 * d, ease: 'none' }, 0.7);
  }
  if (reduce) { tl.progress(1); return; }
  // The pain keeps "throbbing" while it stays selected.
  if (key !== 'hours') tl.to(hot, { scale: 1.1, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1.6);
  else tl.to(pz('rise'), { opacity: 0.6, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 2.7);
  if (key === 'run') { // feet alternate like a jog on the plate
    tl.to(feet[0], { y: -18, duration: 0.32, ease: 'power2.out', yoyo: true, repeat: -1, repeatDelay: 0.32 }, 0.8)
      .to(feet[1], { y: -18, duration: 0.32, ease: 'power2.out', yoyo: true, repeat: -1, repeatDelay: 0.32 }, 1.44);
  }
  if (key === 'body') { // the weight sways from one foot to the other: the body compensating
    tl.to(feet[0], { scale: 0.97, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1)
      .to(feet[1], { scale: 1.03, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 1);
  }
}
// The scanner beam sweeps while the section is on screen.
if (!reduce) {
  const sweep = gsap.fromTo(beam, { attr: { y: -30 } }, { attr: { y: 600 }, duration: 2.6, ease: 'power1.inOut', repeat: -1, repeatDelay: 1.4, paused: true });
  ScrollTrigger.create({ trigger: '#dolores', start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? sweep.play() : sweep.pause()) });
} else gsap.set(beam, { opacity: 0 });
pain(0);

const painList = $('.pains');
let painST = null;
const goPain = (i) => {
  if (painST) { // desktop: jump to that pain's snap point inside the pinned scroll
    scrollToY(painST.start + (painST.end - painST.start) * (i / (pItems.length - 1)), 1);
  } else if (mobile() && !reduce) {
    scrollToY(pItems[i].getBoundingClientRect().top + scrollY - innerHeight * 0.5, 0.9);
  } else pain(i);
};
pItems.forEach((it, i) => $('.pain-q', it).addEventListener('click', () => goPain(i)));
ScrollTrigger.matchMedia({
  '(min-width: 901px)': function () {
    if (reduce) return;
    const n = pItems.length;
    painST = ScrollTrigger.create({
      trigger: '#dolores', start: 'top top', end: '+=' + n * 70 + '%', pin: true,
      snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.6 }, delay: 0.12, ease: 'power2.inOut' },
      onUpdate(self) {
        painList.style.setProperty('--p', self.progress.toFixed(3));
        pain(Math.round(self.progress * (n - 1)));
      },
    });
    return () => { painST = null; };
  },
  '(max-width: 900px)': function () {
    if (reduce) return;
    const sts = pItems.map((it, i) => ScrollTrigger.create({ trigger: it, start: 'top 66%', end: 'bottom 66%', onToggle: (self) => self.isActive && pain(i) }));
    const prog = ScrollTrigger.create({ trigger: painList, start: 'top 58%', end: 'bottom 58%', onUpdate: (self) => painList.style.setProperty('--p', self.progress.toFixed(3)) });
    return () => { sts.forEach((t) => t.kill()); prog.kill(); };
  },
});

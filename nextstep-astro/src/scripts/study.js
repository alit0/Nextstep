import { gsap, ScrollTrigger, reduce, $, $$, hide, stepIn, ringsOf } from './motion.js';

// 3. ESTUDIO: pinned on desktop, scroll drives the four steps. Swipe carousel on mobile.
const steps = $$('.step');
const stepTls = steps.map((st) => {
  const svg = $('svg', st), foot = $('.foot-anim', svg);
  hide(svg);
  const tl = gsap.timeline({ paused: true });
  const i = +st.dataset.step;
  tl.from(foot, { y: -14, opacity: 0, duration: 0.5, ease: 'power2.out' }, 0);
  stepIn(tl, foot, i === 3 ? 0.7 : 0, i === 1 ? 2 : 1.2);
  if (i === 1) { // the live step: pressure moves from heel to toes, the heel releases
    const heel = ringsOf(foot).filter((r) => r.dataset.on === '0');
    tl.to(heel, { opacity: 0.35, duration: 0.6 }, 1.9);
  }
  if (i === 3) tl.to($$('.insole-line', foot), { strokeDashoffset: 0, duration: 1, ease: 'power1.inOut' }, 0.1);
  return tl;
});
const dots = $$('.progress i');
function setActive(n) {
  steps.forEach((st, i) => st.classList.toggle('is-active', i === n));
  dots.forEach((d, i) => d.classList.toggle('on', i <= n));
}

ScrollTrigger.matchMedia({
  '(min-width: 901px)': function () {
    if (reduce) { stepTls.forEach((t) => t.progress(1)); setActive(3); gsap.set('.progress-fill', { scaleX: 1 }); return; }
    steps.forEach((st) => gsap.set(st, { opacity: 0.25 }));
    let last = -1;
    ScrollTrigger.create({
      trigger: '#estudio', start: 'top top', end: '+=260%', pin: true, scrub: true,
      onUpdate(self) {
        gsap.set('.progress-fill', { scaleX: self.progress });
        const n = Math.min(3, Math.floor(self.progress * 4.2));
        if (n !== last) {
          for (let i = 0; i <= 3; i++) {
            gsap.to(steps[i], { opacity: i <= n ? 1 : 0.25, duration: 0.4 });
            if (i <= n && stepTls[i].progress() === 0) stepTls[i].play();
          }
          setActive(n); last = n;
        }
      },
    });
  },
  '(max-width: 900px)': function () {
    if (reduce) { stepTls.forEach((t) => t.progress(1)); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = steps.indexOf(e.target);
      stepTls[i].play();
      $$('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    }), { root: $('#steps'), threshold: 0.6 });
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  },
});

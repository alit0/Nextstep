// Mobile menu. It closes (in the capture phase) before any anchor scroll runs.
import { gsap, reduce, MOBILE_QUERY, $, $$ } from './motion.js';

const menu = $('#menu'), btn = $('.menu-btn');

function setMenu(open) {
  menu.hidden = !open;
  document.documentElement.classList.toggle('menu-open', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  if (open && !reduce) gsap.from($$('.menu-links a', menu), { y: 12, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' });
}

btn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); } });
matchMedia(MOBILE_QUERY).addEventListener('change', (m) => { if (!m.matches) setMenu(false); });

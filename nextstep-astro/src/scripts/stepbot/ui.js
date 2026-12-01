// Stepbot: FAQ assistant for Next Step. No AI and no server: it searches Marcos' answers
// in the browser. If nothing fits, it hands the question to WhatsApp.
// The FAQ data and the search load on first use (open, hover or focus), not with the page.
import { gsap, reduce, mobile } from '../motion.js';
import { iconSvg } from '../../icons/index.js';
import { SOLE, TOES } from '../foot-geometry.js';
import { track } from '../analytics.js';
import { whatsappUrl, business } from '../../data/site.js';

const TOP = ['precio-estudio', 'chicos-edad', 'demora', 'donde', 'obra-social', 'calzado'];
const TOP_MOBILE = TOP.concat(['molestan', 'duracion']);

// ---------- data, loaded once on demand ----------
let data = null;
function loadData() {
  data ||= Promise.all([import('../../data/faq.js'), import('./search.js')]).then(([{ FAQ }, { createSearch, THRESHOLD }]) => ({
    byId: Object.fromEntries(FAQ.map((f) => [f.id, f])),
    search: createSearch(FAQ),
    THRESHOLD,
  }));
  return data;
}

// ---------- DOM helpers ----------
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name) => `<i class="ph">${iconSvg(name)}</i>`;
const avatar = '<span class="cb-av"><img src="/assets/isologo.webp" alt="" width="22" height="17"></span>';

// Two little footprints that take a few steps inside the launcher's avatar.
const print = (cls, t) => `<g class="cb-ft ${cls}"><g transform="${t}"><path d="${SOLE}"/>${TOES.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</g></g>`;
const feet = `<svg class="cb-feet" viewBox="0 0 24 24" aria-hidden="true">${print('cb-ft-l', 'translate(11,-1.5) scale(-0.046,0.046)')}${print('cb-ft-r', 'translate(13,-0.5) scale(0.046,0.046)')}</svg>`;

const launch = el('button', 'cb-launch', `${avatar.replace('</span>', feet + '</span>')}<span class="cb-launch-t">Preguntas</span>`);
launch.type = 'button';
launch.setAttribute('aria-label', 'Abrir Stepbot, el asistente de preguntas frecuentes');
launch.setAttribute('aria-expanded', 'false');
const invite = el('div', 'cb-invite', '¿Tenés una duda? Preguntale a Stepbot');
invite.setAttribute('role', 'status');
const panel = el('section', 'cb-panel');
panel.setAttribute('role', 'dialog');
panel.setAttribute('aria-label', 'Stepbot, asistente de preguntas frecuentes');
// What people type may be health data: keep the whole panel out of Clarity's session recordings.
panel.setAttribute('data-clarity-mask', 'true');
panel.innerHTML = `
  <header class="cb-head">${avatar}<div><b>Stepbot</b><span>Asistente virtual de Next Step</span></div>
    <button class="cb-close" type="button" aria-label="Cerrar">${icon('x')}</button></header>
  <div class="cb-body" aria-live="polite"></div>
  <form class="cb-form"><label class="cb-sr" for="cbInput">Escribí tu pregunta</label>
    <input id="cbInput" class="cb-input" type="text" autocomplete="off" placeholder="Escribí tu pregunta…" maxlength="200">
    <button class="cb-send" aria-label="Enviar">${icon('arrow-up')}</button></form>`;
document.body.append(invite, launch, panel);
const body = panel.querySelector('.cb-body'), input = panel.querySelector('.cb-input');

// Warm the data up as soon as someone shows intent.
['pointerenter', 'focus', 'touchstart'].forEach((ev) => launch.addEventListener(ev, loadData, { once: true, passive: true }));

// ---------- launcher loop: footprints, logo, footprints... ----------
// It rests while the panel is open, the tab is hidden or the launcher is off screen.
const walk = () => { if (launch.classList.contains('is-walking')) return; launch.classList.add('is-walking'); setTimeout(() => launch.classList.remove('is-walking'), 3200); };
const idle = () => !document.documentElement.classList.contains('fab-hidden') && !document.hidden && launch.getAttribute('aria-expanded') !== 'true';
if (!reduce) {
  let looping = false;
  const start = () => { if (looping || !idle()) return; looping = true; setTimeout(walk, 450); setInterval(() => idle() && walk(), 6400); };
  new MutationObserver(start).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  setTimeout(start, 1200);
}

// ---------- conversation ----------
const scrollDown = () => { body.scrollTop = body.scrollHeight; };
const pop = (n) => { if (!reduce) gsap.from(n, { y: 10, opacity: 0, duration: 0.3, ease: 'power2.out' }); };
function bot(html, label) {
  if (label) body.append(el('p', 'cb-label', label));
  const b = el('div', 'cb-msg cb-bot', html); body.append(b); pop(b); scrollDown(); return b;
}
function user(text) { const b = el('div', 'cb-msg cb-user', esc(text)); body.append(b); pop(b); scrollDown(); }
function chips(ids, label, byId) {
  if (label) body.append(el('p', 'cb-label', label));
  const box = el('div', 'cb-chips');
  ids.forEach((id) => {
    const c = el('button', 'cb-chip', esc(byId[id].q)); c.type = 'button';
    c.addEventListener('click', () => ask(byId[id].q, byId[id]));
    box.append(c);
  });
  body.append(box); pop(box); scrollDown();
}
function typing(cb) {
  const t = el('div', 'cb-msg cb-bot cb-typing', '<i></i><i></i><i></i>'); body.append(t); scrollDown();
  setTimeout(() => { t.remove(); cb(); }, reduce ? 0 : 450);
}
function answer(f, byId) {
  bot(`<p>${esc(f.a)}</p>`, 'Stepbot');
  const rel = f.r.filter((id) => byId[id]).slice(0, 3);
  if (rel.length) chips(rel, 'También te puede servir', byId);
}
function noMatch(q) {
  const link = esc(whatsappUrl('Hola Marcos, vi la web y tengo una consulta: ' + q));
  bot(`<p>No encontré esa pregunta. Escribile por WhatsApp: te responde ${business.professional}, a cargo de tu evaluación.</p>
    <a class="btn btn-primary cb-wa" href="${link}" target="_blank" rel="noopener" data-wa-location="stepbot">${icon('whatsapp')}Preguntar por WhatsApp</a>
    <small>Se abre WhatsApp con tu pregunta ya escrita.</small>`);
}
async function ask(text, direct) {
  user(text);
  const { byId, search, THRESHOLD } = await loadData();
  typing(() => {
    if (direct) { track('stepbot_answer', { stepbot_source: 'chip' }); return answer(direct, byId); }
    const res = search(text);
    if (res.length && res[0].s >= THRESHOLD) {
      track('stepbot_answer', { stepbot_source: 'typed' });
      answer(res[0].f, byId);
      const others = res.slice(1, 4).filter((r) => r.s >= res[0].s * 0.85).map((r) => r.f.id);
      if (others.length && !res[0].f.r.some((id) => others.includes(id))) chips(others.slice(0, 2), '¿O quisiste preguntar esto?', byId);
    } else {
      track('stepbot_no_match');
      noMatch(text);
    }
  });
}
panel.querySelector('.cb-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = input.value.trim(); if (!q) return;
  input.value = ''; ask(q);
});

let greeted = false, lastFocus = null;
async function open() {
  if (panel.classList.contains('is-open')) return;
  lastFocus = document.activeElement;
  hideInvite();
  panel.classList.add('is-open'); launch.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.toggle('cb-lock', mobile());
  if (!reduce) gsap.fromTo(panel, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
  setTimeout(() => input.focus({ preventScroll: true }), 50);
  track('stepbot_open');
  if (!greeted) {
    greeted = true;
    bot('<p>Hola, soy Stepbot, el asistente virtual de Next Step. Respondo las preguntas frecuentes; para tu caso puntual, te atiende ' + business.professional + ' por WhatsApp.</p><p>Escribí tu duda o tocá una de estas preguntas. También podés ver <a href="/preguntas/">todas las preguntas</a>.</p>');
    const { byId } = await loadData();
    chips(mobile() ? TOP_MOBILE : TOP, null, byId);
  }
}
function close() {
  panel.classList.remove('is-open'); launch.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('cb-lock');
  (lastFocus || launch).focus({ preventScroll: true });
}
launch.addEventListener('click', () => (panel.classList.contains('is-open') ? close() : open()));
panel.querySelector('.cb-close').addEventListener('click', close);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) close(); });
document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(); }));

// ---------- invitation: once per visit ----------
// Desktop after 8 s or at the FAQ section; phones only at the FAQ section.
const seen = () => { try { return sessionStorage.getItem('cbInvite') === '1'; } catch { return false; } };
const mark = () => { try { sessionStorage.setItem('cbInvite', '1'); } catch { /* storage blocked */ } };
function showInvite() {
  if (seen() || panel.classList.contains('is-open')) return;
  mark(); invite.classList.add('is-on');
  setTimeout(hideInvite, 6000);
}
function hideInvite() { invite.classList.remove('is-on'); }
invite.addEventListener('click', open);
if (!mobile()) setTimeout(showInvite, 8000);
const faqSection = document.getElementById('preguntas');
if (faqSection && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { showInvite(); io.disconnect(); } }, { threshold: 0.3 });
  io.observe(faqSection);
}

// Test hook: lets the automated tests query the same search the panel uses.
window.NSChat = { open, close, search: async (q) => (await loadData()).search(q) };

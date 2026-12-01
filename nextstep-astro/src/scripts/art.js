import { SOLE, INSOLE, TOES } from './foot-geometry.js';

// Vector art for the Next Step page, rendered at build time (Astro) as SVG strings. Same geometry as the Penpot design:
// right foot, plantar view, in a 200x520 box. The pressure map is illustrative.
// x, y, sx, sy, amplitude, load order during a step (0 heel strike, 1 toe off)
const BLOBS = [[100,462,26,30,1,0],[142,330,14,55,.38,.25],[64,184,18,18,.85,.55],[102,172,20,17,1,.5],[146,190,17,18,.65,.45],[60,110,14,18,.95,.8],[128,122,28,10,.35,.75]];
const LV = [[0.18,'#CFEDE8'],[0.4,'#26A599'],[0.65,'#F2C14E'],[0.85,'#E4572E']];

function foot({ heat = true, insole = false } = {}) {
  let s = '';
  if (insole) s += `<path class="insole-line" d="${INSOLE}" fill="#E8F5F3" stroke="#1B7F75" stroke-width="3" pathLength="1"/>`;
  s += `<path d="${SOLE}" fill="#fff"/>`;
  for (const [cx, cy, rx, ry] of TOES) s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>`;
  if (heat) LV.forEach(([L, col], li) => BLOBS.forEach(([x, y, sx, sy, a, on]) => {
    if (a <= L) return;
    const r = Math.sqrt(2 * Math.log(a / L));
    s += `<ellipse class="ring" data-on="${on}" data-l="${li}" cx="${x}" cy="${y}" rx="${(sx * r).toFixed(1)}" ry="${(sy * r).toFixed(1)}" fill="${col}"/>`;
  }));
  s += `<path class="outline" d="${SOLE}" pathLength="1"/>`;
  for (const [cx, cy, rx, ry] of TOES) s += `<ellipse class="outline" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" pathLength="1"/>`;
  return s;
}

const label = (x, y, t, sub, cls = '') =>
  `<text class="lbl-t ${cls}" x="${x}" y="${y + 8}">${t}</text><text class="lbl-s" x="${x}" y="${y + 30}">${sub}</text>`;
const leader = (x1, y1, x2, y2) =>
  `<path class="leader" d="M${x1},${y1} L${x2},${y2}" pathLength="1"/><circle class="dot" cx="${x2}" cy="${y2}" r="4"/>`;
const marker = (x, y, n) => `<g class="mk"><circle cx="${x}" cy="${y}" r="12"/><text x="${x}" y="${y}">${n}</text></g>`;

// HERO: two feet in a walking stance, labels on desktop, numbered markers on mobile.
export function hero() {
  const meta = [360, 320], arch = [176, 332], heel = [314, 592];
  return `<svg viewBox="-10 0 540 660" role="img">
    <g transform="translate(260,10) scale(-1,1)"><g class="foot-anim foot-l">${foot()}</g></g>
    <g transform="translate(214,130)"><g class="foot-anim foot-r">${foot()}</g></g>
    <g class="lbl-desktop">
      <g class="lbl">${leader(396, meta[1], ...meta)}${label(404, meta[1] - 8, 'Metatarsos', 'Descargamos')}</g>
      <g class="lbl">${leader(88, arch[1], ...arch)}${label(0, arch[1] - 8, 'Arco', 'Sostenemos')}</g>
      <g class="lbl">${leader(396, heel[1], ...heel)}${label(404, heel[1] - 8, 'Talón', 'Amortiguamos')}</g>
    </g>
    <g class="lbl-mobile">${marker(...meta, 1)}${marker(...arch, 2)}${marker(...heel, 3)}</g>
  </svg>`;
}

// DOLORES: two feet standing on a pressure scanner. Each pain has its own zone per foot;
// app.js recolors them (calm teal to pain coral) as the reader scrolls.
export function pain() {
  const zones = `
    <path fill="#26A599" class="pz pz-whole" data-z="whole" d="${SOLE}"/>
    ${TOES.map(([cx, cy, rx, ry]) => `<ellipse fill="#26A599" class="pz pz-whole" data-z="whole" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}
    <g class="pz-fill" clip-path="url(#painRise)"><path fill="#26A599" class="pz" data-z="rise" d="${SOLE}"/>${TOES.map(([cx, cy, rx, ry]) => `<ellipse fill="#26A599" class="pz" data-z="rise" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</g>
    <path fill="#26A599" class="pz" data-z="arch" d="M70,262 C56,300 54,344 60,392 C62,412 70,422 78,420 C86,390 90,340 84,262 Z"/>
    <ellipse fill="#26A599" class="pz pz-halo" data-z="heel" cx="100" cy="462" rx="46" ry="50"/><ellipse fill="#26A599" class="pz" data-z="heel" cx="100" cy="462" rx="26" ry="30"/>
    <ellipse fill="#26A599" class="pz pz-halo" data-z="meta" cx="104" cy="182" rx="62" ry="32"/><ellipse fill="#26A599" class="pz" data-z="meta" cx="104" cy="182" rx="38" ry="17"/>`;
  const one = (side) => `<g class="pf pf-${side}"><path d="${SOLE}" class="contact"/>${TOES.map(([cx, cy, rx, ry]) => `<ellipse class="contact" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${zones}<path class="outline" d="${SOLE}"/>${TOES.map(([cx, cy, rx, ry]) => `<ellipse class="outline" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</g>`;
  return `<svg viewBox="0 40 460 560" role="img">
    <defs>
      <pattern id="scanDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.4" fill="#C9D6D3"/></pattern>
      <linearGradient id="scanBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26A599" stop-opacity="0"/><stop offset=".85" stop-color="#26A599" stop-opacity=".22"/><stop offset="1" stop-color="#26A599" stop-opacity=".7"/></linearGradient>
      <clipPath id="painRise" clipPathUnits="userSpaceOnUse"><rect class="rise-rect" x="0" y="520" width="200" height="0"/></clipPath>
      <clipPath id="plateClip"><rect x="12" y="56" width="436" height="528" rx="28"/></clipPath>
    </defs>
    <rect class="plate" x="12" y="56" width="436" height="528" rx="28"/>
    <rect x="12" y="56" width="436" height="528" rx="28" fill="url(#scanDots)"/>
    <g clip-path="url(#plateClip)"><rect class="beam" x="12" y="-30" width="436" height="80" fill="url(#scanBeam)"/></g>
    <g transform="translate(222,32) scale(-1,1)">${one('l')}</g>
    <g transform="translate(238,32)">${one('r')}</g>
  </svg>`;
}

// ESTUDIO: one foot per step, alternating left/right like a walk.
export function scene(i) {
  const left = i % 2 === 0, dy = left ? 0 : 40;
  const t = left ? `translate(200,${dy}) scale(-1,1)` : `translate(0,${dy})`;
  if (i === 3) return `<svg viewBox="0 50 200 510" role="img"><g transform="${t}"><g class="foot-anim">${insoleTop()}</g></g></svg>`;
  const opts = [{ heat: false }, { heat: true }, { heat: true }][i];
  return `<svg viewBox="0 50 200 510" role="img"><g transform="${t}"><g class="foot-anim">${foot(opts)}</g></g></svg>`;
}

// Step 04: the finished insole seen from above. Its zones pop in heel, arch, forefoot.
function insoleTop() {
  let dots = '';
  for (let y = 80; y < 504; y += 14) for (let x = 40; x < 172; x += 14) dots += `<circle cx="${x + (Math.round(y / 14) % 2 ? 7 : 0)}" cy="${y}" r="1.2"/>`;
  return `<defs><clipPath id="stepIns"><path d="${INSOLE}"/></clipPath></defs>
    <path d="${INSOLE}" fill="#E8F5F3"/>
    <g clip-path="url(#stepIns)">
      <ellipse class="ring" data-on="0" data-l="0" cx="100" cy="462" rx="42" ry="46" fill="#26A599" fill-opacity=".28"/>
      <path class="ring" data-on="1" data-l="0" d="M30,226 C70,250 104,300 104,352 C104,384 96,404 80,414 L30,414 Z" fill="#26A599" fill-opacity=".34"/>
      <ellipse class="ring" data-on="2" data-l="0" cx="108" cy="186" rx="36" ry="17" fill="#26A599" fill-opacity=".5"/>
      <g fill="#1B7F75" fill-opacity=".14">${dots}</g>
    </g>
    <path d="${INSOLE}" fill="none" stroke="#1B7F75" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 4" transform="translate(100,290) scale(.92) translate(-100,-290)"/>
    <path class="insole-line" d="${INSOLE}" fill="none" stroke="#1B7F75" stroke-width="3" pathLength="1"/>`;
}

// PLANTILLA: top view with its three zones and a side cut with the two real layers.
export function insole() {
  let dots = '';
  for (let y = 86; y < 500; y += 15) for (let x = 44; x < 172; x += 15) dots += `<circle cx="${x + (Math.round(y / 15) % 2 ? 7.5 : 0)}" cy="${y}" r="1.3"/>`;
  const s = 0.889, P = (u, v) => [Math.round(20 + u * s), Math.round(v * s)];
  const meta = P(108, 186), arch = P(86, 330), heel = P(100, 462);
  const q = 0.926, Q = (u, v) => [Math.round(10 + u * q), Math.round(520 + v * q)];
  const res = Q(200, 74), eva = Q(470, 72);
  return `<svg viewBox="0 0 520 720" role="img">
    <defs><clipPath id="insClip"><path d="${INSOLE}"/></clipPath></defs>
    <g transform="translate(20,0) scale(${s})">
      <path d="${INSOLE}" fill="#E8F5F3"/>
      <g clip-path="url(#insClip)">
        <path class="zone z-arch" d="M30,226 C70,250 104,300 104,352 C104,384 96,404 80,414 L30,414 Z" fill="#26A599" fill-opacity=".32"/>
        <ellipse class="zone z-heel" cx="100" cy="462" rx="42" ry="46" fill="#26A599" fill-opacity=".26"/>
        <ellipse class="zone z-meta" cx="108" cy="186" rx="36" ry="17" fill="#26A599" fill-opacity=".5"/>
        <g fill="#1B7F75" fill-opacity=".16">${dots}</g>
      </g>
      <path class="insole-line" d="${INSOLE}" fill="none" stroke="#1B7F75" stroke-width="2.6" pathLength="1"/>
    </g>
    <g class="lbl i-heel">${leader(250, heel[1], ...heel)}${label(262, heel[1] - 8, 'Amortiguación', 'en el talón')}</g>
    <g class="lbl i-arch">${leader(250, arch[1], ...arch)}${label(262, arch[1] - 8, 'Sostén', 'del arco')}</g>
    <g class="lbl i-meta">${leader(250, meta[1], ...meta)}${label(262, meta[1] - 8, 'Descarga', 'en los metatarsos')}</g>
    <g transform="translate(10,520) scale(${q})">
      <path d="M60,92 L520,92" stroke="#E2E6E5" stroke-width="2"/>
      <path class="layer layer-res" d="M30,44 C32,58 40,63 62,63 C112,63 150,45 210,41 C270,39 312,67 372,75 C330,80 300,88 262,92 L62,92 C40,92 28,76 30,44 Z" fill="#515151"/>
      <path class="layer layer-eva" d="M22,28 C24,46 36,56 62,56 C112,56 150,38 210,34 C270,32 312,60 372,68 C432,74 482,74 518,72 L518,79 C482,81 432,81 372,75 C312,67 270,39 210,41 C150,45 112,63 62,63 C34,63 22,52 22,34 Z" fill="#26A599"/>
    </g>
    <g class="lbl i-res">${leader(res[0], 640, ...res)}${label(res[0] - 40, 660, 'Resina termomoldeable', 'da el sostén', 'sm')}</g>
    <g class="lbl i-eva">${leader(eva[0], 640, ...eva)}${label(eva[0] - 60, 660, 'Goma eva', 'el confort al pisar', 'sm')}</g>
  </svg>`;
}


// Stepbot search: finds the best answer among Marcos' FAQ with typo-tolerant matching.
// Pure functions, no DOM: easy to test with Node (see tests/stepbot.test.mjs).
// Scoring: idf-weighted term matches (exact 1, prefix 0.85, Levenshtein 0.75), times
// coverage squared, with a small bonus when the question's own title is covered.

/** Minimum score for Stepbot to answer instead of offering WhatsApp. */
export const THRESHOLD = 3.5;

/** Build a search function over a FAQ list ({ id, q, a, k, r }). */
export function createSearch(faq) {
  const STOP = new Set('a al algo alguna alguno algun ante con contra cual cuales de del desde el ella ellas ellos en entre era es esa ese eso esta estan este esto fue hay la las le les lo los mas me mi mis muy no nos o para pero por que se si sin sobre son su sus te tengo tiene tienen tenes tu tus un una uno unos y ya yo hola buenas buen tardes noches quisiera queria quiero saber consulta pregunta hacen hago puedo puede pueden ustedes usted vos necesito podria'.split(' '));
  const SYN = [
    ['precio', 'precio precios costo costos cuesta cuestan sale salen valor vale valen plata tarifa'],
    ['chico', 'chico chica chicos chicas nene nena nenes hijo hija hijos hijas nino nina ninos ninas bebe pibe infantil pediatrico'],
    ['tardar', 'tardan tarda demora demoran demoras entrega entregan listas lista tiempo'],
    ['obra', 'obra obras social prepaga prepagas osde pami ioma swiss galeno medicus reintegro cobertura cubre'],
    ['calzado', 'calzado calzados zapatilla zapatillas zapato zapatos'],
    ['doler', 'duele duelen dolor dolores molesta molestan molestia'],
    ['turno', 'turno turnos cita reserva reservar agendar sacar'],
    ['donde', 'donde direccion ubicacion queda quedan ubicados'],
    ['dia', 'dia dias horario horarios jueves sabado sabados abren atienden'],
    ['pagar', 'pagar pago pagos tarjeta tarjetas efectivo transferencia cuotas'],
    ['plantilla', 'plantilla plantillas ortopedica ortopedicas'],
  ];
  const canon = {};
  SYN.forEach(([c, list]) => list.split(' ').forEach((w) => { canon[w] = c; }));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ');
  const stem = (w) => (w.length > 4 ? w.replace(/(es|s)$/, '') : w);
  // Each word keeps its own stem and, if it has one, its synonym group.
  const words = (s) => norm(s).split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => [...new Set([stem(w), canon[w]].filter(Boolean))]);
  const toks = (s) => words(s).flat();
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const docs = faq.map((f) => {
    const w = new Map();
    const add = (s, wt) => toks(s).forEach((t) => w.set(t, Math.max(w.get(t) || 0, wt)));
    add(f.a, 0.5); add(f.k, 1.5); add(f.q, 2);
    return { f, w, qt: [...new Set(toks(f.q))] };
  });
  const df = new Map();
  docs.forEach((d) => d.w.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const idf = (t) => Math.log(1 + docs.length / (df.get(t) || 1));
  function match(qt, t) {
    if (qt === t) return 1;
    if (qt.length >= 5 && t.length >= 5 && (t.startsWith(qt) || qt.startsWith(t))) return 0.85;
    const max = qt.length >= 8 ? 2 : qt.length >= 5 ? 1 : 0;
    return max && lev(qt, t) <= max ? 0.75 : 0;
  }
  function search(text) {
    const units = words(text);
    if (!units.length) return [];
    return docs.map((d) => {
      let s = 0, hits = 0;
      units.forEach((variants) => {
        let unit = 0;
        variants.forEach((q) => d.w.forEach((wt, t) => { const m = match(q, t) * wt * idf(t); if (m > unit) unit = m; }));
        // a word that also matches its exact form scores a little more than a synonym only
        if (unit) { s += unit + (d.w.has(variants[0]) ? 0.5 : 0); hits++; }
      });
      const cover = hits / units.length;
      // tie-break: prefer the question whose own title is best covered by what was typed
      const flat = units.flat();
      const titleCover = d.qt.filter((t) => flat.some((q) => match(q, t))).length / (d.qt.length || 1);
      return { f: d.f, s: s * cover * cover * (1 + 0.25 * titleCover) };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
  }
  return search;
}

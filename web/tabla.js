/* Motor de tablas. Dibuja en SVG: cada renglón se ajusta al ancho completo, como en las tablas reales.
   Los renglones cortos crecen, los largos se aprietan, y la letra elige su anchura para deformarse lo menos posible. */
const Tabla = (() => {
  const LETRAS = {
    seca: { fam: 'Archivo', peso: 900, cap: .686, ancho: [62, 125] },
    plantilla: { fam: 'Plantilla', peso: 400, cap: .688 },
    egipcia: { fam: 'Egipcia', peso: 400, cap: .778 },
    cartel: { fam: 'Cartel', peso: 400, cap: .8594 }
  };
  const NS = 'http://www.w3.org/2000/svg', ctx = document.createElement('canvas').getContext('2d'), memo = new Map();
  const nodo = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
  /** Ancho natural del texto cuando su mayúscula mide 1. */
  function razon(t, f) { const k = f + t; if (!memo.has(k)) { const l = LETRAS[f]; ctx.font = `${l.peso} 100px ${l.fam}, sans-serif`; memo.set(k, ctx.measureText(t).width / 100 / l.cap); } return memo.get(k) || 1; }
  const tilde = t => /[ÁÉÍÓÚÜÑ]/.test(t);
  const G = 1000, P = 46, HUECO = 20;
  /** Reparte el alto entre los renglones. Devuelve la lista plana de piezas con su sitio. */
  function reparte(d) {
    const cup = d.formato !== 'auxiliar', y0 = cup ? 262 : 0, W = G - P * 2, alto = G - P * 2, filas = d.filas.filter(r => r.v || r.t);
    const ideal = (r, w) => Math.pow(w / razon(r.t, r.f), .62) * (r.p || 1) * (r.rol === 'destino' ? 1.3 : 1);
    const pesos = filas.map(r => r.v ? r.l.filter(x => x.t).reduce((s, x) => s + ideal(x, W * .56), 0) * 1.12 || 14 : ideal(r, W));
    const total = pesos.reduce((a, b) => a + b, 0), libre = alto - HUECO * (filas.length - 1), out = []; let y = y0 + P;
    filas.forEach((r, i) => {
      const h = Math.min(libre * pesos[i] / total, r.v ? 560 : 430);
      if (!r.v) out.push({ ...r, x: P, y, w: W, h });
      else {
        const l = r.l.filter(x => x.t), wv = l.length ? W * .41 : W, xv = r.lado === 'der' ? P + W - wv : P, xl = r.lado === 'der' ? P : P + wv + HUECO, wl = W - wv - HUECO;
        out.push({ t: r.v, f: r.f, c: r.c, b: r.b, rol: 'via', x: xv, y, w: wv, h });
        const pl = l.map(x => ideal(x, wl)), sl = pl.reduce((a, b) => a + b, 0), hl = h - HUECO * (l.length - 1); let yy = y;
        l.forEach((x, j) => { const hh = hl * pl[j] / sl; out.push({ ...x, x: xl, y: yy, w: wl, h: hh }); yy += hh + HUECO; });
      }
      y += h + HUECO;
    });
    /* si sobra alto porque un renglón llegó al tope, se centra */
    const sobra = y0 + G - P - (y - HUECO); if (sobra > 1) out.forEach(o => o.y += sobra / 2);
    if (cup) { if (d.empresa) out.push({ t: d.empresa, f: 'seca', c: d.tintaNum || d.filas[0]?.c, rol: 'numero', x: 408, y: 62, w: 184, h: 26 }); if (d.numero) { const w = Math.min(330, 250 * Math.pow(razon(d.numero, 'plantilla') / 1.9, .5)); out.push({ t: d.numero, f: 'plantilla', c: d.tintaNum || (d.filas[1]?.b ? d.filas[0]?.c : d.filas[1]?.c) || '#fff', rol: 'numero', x: 500 - w / 2, y: d.empresa ? 108 : 84, w, h: d.empresa ? 150 : 172 }); } }
    return out;
  }
  function pinta(g, o) {
    const l = LETRAS[o.f] || LETRAS.seca, ac = tilde(o.t), fr = o.b ? Math.min(o.h * .13, 22) : 0;
    const h = o.h - fr * 2, w = o.w - fr * 2.4, x = o.x + fr * 1.2, y = o.y + fr, cap = ac ? h * .83 : h, fs = cap / l.cap;
    if (o.b) { g.r ??= g.n.insertBefore(nodo('rect', { rx: 5 }), g.n.firstChild); for (const [k, v] of Object.entries({ x: o.x, y: o.y, width: Math.max(0, o.w), height: Math.max(0, o.h), fill: o.b })) g.r.setAttribute(k, v); } else if (g.r) { g.r.remove(); g.r = null; }
    if (!g.t) { g.t = nodo('text', { lengthAdjust: 'spacingAndGlyphs' }); g.n.append(g.t); }
    if (g.t.textContent !== o.t) g.t.textContent = o.t;
    let st = ''; if (l.ancho) { const q = w / (razon(o.t, o.f) * cap), wd = Math.round(Math.max(l.ancho[0], Math.min(l.ancho[1], 100 * q))); st = `font-stretch:${wd}%;`; }
    g.t.setAttribute('style', `font-family:${l.fam},sans-serif;font-weight:${l.peso};${st}font-size:${fs.toFixed(2)}px`);
    g.t.setAttribute('fill', o.c); g.t.setAttribute('x', x.toFixed(1)); g.t.setAttribute('y', (y + h).toFixed(1)); g.t.setAttribute('textLength', Math.max(1, w).toFixed(1)); g.n.setAttribute('data-rol', o.rol || 'lugar');
  }
  const silueta = f => f === 'auxiliar' ? 'M34 0H966Q1000 0 1000 34V966Q1000 1000 966 1000H34Q0 1000 0 966V34Q0 0 34 0Z' : 'M34 262H262C262 262 268 0 500 0S738 262 738 262H966Q1000 262 1000 296V1228Q1000 1262 966 1262H34Q0 1262 0 1228V296Q0 262 34 262Z';
  const texto = d => [d.numero && 'ruta ' + d.numero, ...d.filas.flatMap(r => r.v ? [r.v, ...r.l.map(x => x.t)] : [r.t])].filter(Boolean).join(', ').toLowerCase();
  /** Crea una tabla. `poner(diseño, animar)` la cambia; los renglones se reacomodan. */
  function crea(d, { desc } = {}) {
    const s = nodo('svg', { class: 'tabla', role: 'img' }), canto = nodo('path', { class: 'canto' }), cara = nodo('path', { class: 'cara' }), cu = nodo('g'); s.append(canto, cara, cu);
    let piezas = [], ahora = [], raf = 0;
    const api = { svg: s, get d() { return d; }, poner(nd, animar) {
      d = nd; const f = d.formato || 'clasica', H = f === 'auxiliar' ? 1000 : 1262; s.setAttribute('viewBox', `-8 -8 1016 ${H + 30}`); s.setAttribute('aria-label', (desc || 'Tabla de ruta') + ': ' + texto(d));
      for (const p of [canto, cara]) p.setAttribute('d', silueta(f)); canto.setAttribute('transform', 'translate(0 13)'); cara.setAttribute('fill', d.fondo); canto.setAttribute('fill', `color-mix(in srgb, ${d.fondo} 58%, #000)`);
      const meta = reparte(d); while (piezas.length < meta.length) { const n = nodo('g'); cu.append(n); piezas.push({ n }); } while (piezas.length > meta.length) piezas.pop().n.remove();
      const ini = meta.map((m, i) => ahora[i] || { ...m, h: 0 }), t0 = performance.now(); cancelAnimationFrame(raf);
      const paso = t => { const k = animar ? Math.min(1, (t - t0) / 420) : 1, e = 1 - Math.pow(1 - k, 4); ahora = meta.map((m, i) => { const a = ini[i], z = q => a[q] + (m[q] - a[q]) * e; return { ...m, x: z('x'), y: z('y'), w: z('w'), h: Math.max(1, z('h')) }; }); ahora.forEach((o, i) => pinta(piezas[i], o)); if (k < 1) raf = requestAnimationFrame(paso); };
      paso(t0); return api; } };
    return api.poner(d);
  }
  const listas = () => Promise.all(Object.values(LETRAS).map(l => document.fonts.load(`${l.peso} 40px ${l.fam}`, 'AÑK7'))).then(() => memo.clear());
  return { crea, listas, LETRAS, texto, reparte, silueta };
})();

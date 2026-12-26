/* De diseño a pintura. Toma el SVG de tabla.js y le quita la perfección: renglones que no quedan del todo rectos,
   bordes que tiemblan, niebla de aerógrafo alrededor, capas desiguales y madera asomando donde se gasta. */
const Pintura = (() => {
  let css; const NS = 'http://www.w3.org/2000/svg', cache = {};
  const azar = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909)) >>> 0) / 4294967296; };
  const imagen = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
  async function fuentes() {
    if (css) return css; let t = '';
    for (const hoja of document.styleSheets) { let rs; try { rs = hoja.cssRules; } catch { continue; } for (const r of rs) if (r instanceof CSSFontFaceRule && !/Overpass/.test(r.cssText)) { const u = r.cssText.match(/url\("?([^")]+)"?\)/)[1]; let d = u; /* en el archivo único la letra ya viene dentro: no hay que pedirla, y donde está prohibido pedir nada también funciona */ if (!u.startsWith('data:')) { const b = await (await fetch(new URL(u, hoja.href || location.href))).blob(); d = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); } t += r.cssText.replace(/url\([^)]+\)/, `url(${d})`); } }
    return css = t;
  }
  const FILTROS = `<filter id="mano" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="11" xChannelSelector="R" yChannelSelector="G" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="9" result="c"/><feDisplacementMap in="b" in2="c" scale="5" xChannelSelector="G" yChannelSelector="R"/><feGaussianBlur stdDeviation=".55"/></filter><filter id="niebla" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="7"/></filter>`;
  async function svg(d, W, soloLetras) {
    const s = Tabla.crea(d).svg, aux = d.formato === 'auxiliar', H = aux ? 1000 : 1262, g = s.querySelector('g'); s.querySelector('.canto').remove(); const cara = s.querySelector('.cara');
    [...g.children].forEach(r => { const z = azar(r.textContent), t = r.querySelector('text'), x = +t.getAttribute('x') + +t.getAttribute('textLength') / 2, y = +t.getAttribute('y'); r.setAttribute('transform', `translate(${(z() * 6 - 3).toFixed(1)} ${(z() * 6 - 3).toFixed(1)}) rotate(${(z() * .8 - .4).toFixed(2)} ${x} ${y})`); });
    s.setAttribute('viewBox', `0 0 1000 ${H}`); s.setAttribute('width', W); s.setAttribute('height', W * H / 1000); s.setAttribute('xmlns', NS);
    const defs = document.createElementNS(NS, 'defs'); defs.innerHTML = FILTROS; const st = document.createElementNS(NS, 'style'); st.textContent = await fuentes(); s.prepend(st, defs);
    if (soloLetras) { cara.setAttribute('fill', '#000'); g.querySelectorAll('text').forEach(t => t.setAttribute('fill', '#fff')); g.querySelectorAll('rect').forEach(t => t.setAttribute('fill', '#8a8a8a')); }
    else { const n = g.cloneNode(true); n.setAttribute('filter', 'url(#niebla)'); n.setAttribute('opacity', '.3'); g.before(n); }
    cara.setAttribute('d', `M-20 -20H1020V${H + 20}H-20Z`); g.setAttribute('filter', 'url(#mano)');
    return imagen('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)));
  }
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  async function mapas() { return cache.m ??= Promise.all([imagen(foto('madera')), imagen(foto('desgaste'))]); }
  /** Devuelve { color } como canvas. El desgaste viene en tres canales: madera a la vista, suciedad y capa. */
  async function capas(d, W = 1024, uso_ = 1) {
    const aux = d.formato === 'auxiliar', H = Math.round(W * (aux ? 1 : 1.262)), [[madera, uso], a, b] = await Promise.all([mapas(), svg(d, W), svg(d, W, true)]);
    const [cc, x] = lienzo(W, H), [, y] = lienzo(W, H), [cm, m] = lienzo(W, H); x.drawImage(a, 0, 0, W, H); y.drawImage(b, 0, 0, W, H);
    const cub = (q, i) => aux ? q.drawImage(i, 0, i.height * .2076, i.width, i.height * .7924, 0, 0, W, H) : q.drawImage(i, 0, 0, W, H);
    cub(m, madera); const wo = m.getImageData(0, 0, W, H).data; cub(m, uso); const us = m.getImageData(0, 0, W, H).data, pi = x.getImageData(0, 0, W, H), p = pi.data, r = y.getImageData(0, 0, W, H).data;
    for (let i = 0; i < p.length; i += 4) {
      const letra = r[i] / 255, w = uso_ * Math.min(1, us[i] / 255 * (letra > .5 ? 1.15 : 1)), s = .72 + .28 * us[i + 1] / 255, k = 1 + (us[i + 2] / 255 - .5) * .17;
      for (let j = 0; j < 3; j++) p[i + j] = (p[i + j] * k * (1 - w) + wo[i + j] * .82 * w) * s;
    }
    x.putImageData(pi, 0, 0); return { color: cc };
  }
  return { capas, svg, mapas, listo: () => Promise.all([fuentes(), mapas()]) };
})();

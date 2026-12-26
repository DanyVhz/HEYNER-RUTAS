/* PORTADA. La cámara se acerca a la tabla del parabrisas hasta que deja de ser parte del bus y queda sola, de frente.
   Es una foto y un lienzo: dos transformaciones por cuadro, sin 3D. app.js la arranca y le presta el diseñador. */
window.montaPortada = ({ quieto, foto, estado, carga, dibuja, diseno, deMuestra, propio, ir, MAY, silueta }) => {
  const $ = s => document.querySelector(s), sec = $('#inicio'), esc = $('.escena'), cam = $('.cam'), del = $('.cam.del'), t0 = $('.t0'), T = $('#tablaH'), cuerpo = T.querySelector('.cuerpo'), vidrio = $('#vidrio'), titulo = $('.titulo'), h1 = titulo.querySelector('h1'), di = titulo.querySelector('p.di'), luego = $('.luego'), voy = $('#voy'), nota = $('.nota span'), Q = SITIOS.portada;
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mez = (a, b, t) => a + (b - a) * t, tramo = (x, a, b) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---------- la tabla como objeto: cara, canto de madera y sombra ---------- */
  const lienzo = (w, h, c) => { const q = document.createElement('canvas'); q.width = w; q.height = h; q.className = c; return q; }, S = new Path2D(silueta), sombra = lienzo(650, 768, 'atras'), canto = lienzo(1300, 1536, 'atras'), velo = lienzo(500, 631, 'cara');
  { const x = sombra.getContext('2d'); x.scale(.5, .5); x.translate(150, 151); x.shadowColor = '#020a18'; x.shadowBlur = 34; x.shadowOffsetX = 2000 + 17; x.shadowOffsetY = 25; x.translate(-4000, 0); x.fill(S); x.fill(S);
    const y = canto.getContext('2d'); y.translate(150, 151); for (const [d, c] of [[15, '#7a5630'], [11, '#3a2411'], [8, '#b98a50'], [4, '#3a2411'], [2, '#a9793f']]) { y.save(); y.translate(d, d * .9); y.fillStyle = c; y.fill(S); y.restore(); }
    /* luz de la calle: entra por arriba a la izquierda */
    const z = velo.getContext('2d'); z.scale(.5, .5); z.clip(S); const g = z.createLinearGradient(0, 0, 1000, 1262); g.addColorStop(0, 'rgba(255,240,205,.17)'); g.addColorStop(.42, 'rgba(255,240,205,.03)'); g.addColorStop(1, 'rgba(8,10,30,.26)'); z.fillStyle = g; z.fillRect(0, 0, 1000, 1262); z.lineWidth = 7; z.strokeStyle = 'rgba(255,235,200,.20)'; z.translate(2, 3); z.stroke(S);
    z.setTransform(.5, 0, 0, .5, 0, 0); z.fillStyle = 'rgba(0,0,0,.45)'; z.beginPath(); z.arc(505, 40, 11, 0, 7); z.fill(); const n = z.createRadialGradient(497, 30, 1, 500, 34, 11); n.addColorStop(0, '#f1ece2'); n.addColorStop(1, '#77726a'); z.fillStyle = n; z.beginPath(); z.arc(500, 34, 10, 0, 7); z.fill(); }
  sombra.style.opacity = canto.style.opacity = 0; cuerpo.append(sombra, canto);

  /* ---------- cámara ---------- */
  let p = 0, G = null, quiereP = 0;
  const matriz = q => { /* del rectángulo 1000 × 1262 a cuatro esquinas cualesquiera */
    const [a, b, d, e] = q, sx = a[0] - b[0] + d[0] - e[0], sy = a[1] - b[1] + d[1] - e[1], x1 = b[0] - d[0], y1 = b[1] - d[1], x2 = e[0] - d[0], y2 = e[1] - d[1], D = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / D, h = (x1 * sy - sx * y1) / D, W = 1000, H = 1262;
    return `matrix3d(${[(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W, (e[0] - a[0] + h * e[0]) / H, (e[1] - a[1] + h * e[1]) / H, 0, h / H, 0, 0, 1, 0, a[0], a[1], 0, 1].map(v => v.toFixed(7)).join()})`; };
  function mide() {
    const W = esc.clientWidth, H = esc.clientHeight, L = cam.offsetLeft, A = cam.offsetTop, w = cam.offsetWidth, h = cam.offsetHeight, q = Q.map(r => [r[0] * w, r[1] * h]), c = [q.reduce((s, r) => s + r[0], 0) / 4, q.reduce((s, r) => s + r[1], 0) / 4], alto = (q[3][1] + q[2][1] - q[0][1] - q[1][1]) / 2, columna = getComputedStyle($('#rapida')).position !== 'absolute';
    /* dónde acaba la tabla: a la derecha del texto o, en vertical, entre el rótulo y el campo */
    let fin; if (columna) { const x0 = $('.letras').offsetLeft + $('.letras').offsetWidth, f = Math.min(H * .80, (W - x0) * .80 * 1.262, 860); fin = { h: f, x: x0 + (W - x0) * .5 + W * .005, y: H * .52 }; }
    else { const a = titulo.offsetTop + luego.offsetHeight + 10, b = $('#rapida').offsetTop - 14, f = Math.min(b - a, W * .84 * 1.262, 720); fin = { h: f, x: W / 2, y: (a + b) / 2 }; }
    G = { W, H, L, A, q, c, alto, fin, k: fin.h / alto, ox: titulo.offsetLeft + (columna ? $('.letras').offsetLeft : 0), oy: columna ? $('.letras').offsetTop + ($('.letras').getBoundingClientRect().top - esc.getBoundingClientRect().top - $('.letras').offsetTop) : titulo.offsetTop, columna };
  }
  function pinta() {
    if (!G) mide(); const { L, A, q, c, fin } = G, e = tramo(p, 0, .74), k = Math.pow(G.k, e), cx = mez(L + c[0], fin.x, e), cy = mez(A + c[1], fin.y, e), tx = cx - L - k * c[0], ty = cy - A - k * c[1];
    const m = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${k.toFixed(5)})`, ve = 1 - tramo(p, .36, .66); cam.style.transform = del.style.transform = m; cam.style.opacity = del.style.opacity = ve; cam.style.visibility = del.style.visibility = ve < .004 ? 'hidden' : '';
    const f = tramo(p, .40, .80), w = fin.h / 1.262, X = fin.x - w / 2, Y = fin.y - fin.h / 2, D = [[X, Y], [X + w, Y], [X + w, Y + fin.h], [X, Y + fin.h]]; T.style.transform = matriz(q.map((r, i) => [mez(L + tx + k * r[0], D[i][0], f), mez(A + ty + k * r[1], D[i][1], f)])); G.suelo = A + ty + k * q[3][1];
    sombra.style.opacity = f * .8; canto.style.opacity = f > .02 ? 1 : 0; velo.style.opacity = .7 + .3 * f;
    /* el rótulo está pintado en el muro: se va con la cámara */
    const g = 1 - tramo(p, .06, .34); h1.style.opacity = di.style.opacity = g; /* transparente, no oculto: quien usa lector de pantalla conserva el título */ const kt = 1 + (k - 1) * .45, giro = G.columna ? 'perspective(1500px) rotateY(9deg) scale(1.05)' : ''; h1.style.transform = `translate(${((kt - 1) * -.55 * G.W * .5).toFixed(1)}px,${((kt - 1) * -.12 * G.H).toFixed(1)}px) scale(${kt.toFixed(4)}) ${giro}`; h1.style.transformOrigin = '0 45%';
    const l = tramo(p, .54, .80); luego.style.opacity = l; luego.style.visibility = l < .004 ? 'hidden' : 'visible'; luego.style.transform = `translateY(${((1 - l) * 26).toFixed(1)}px) ${giro}`; luego.style.transformOrigin = '0 45%';
    esc.style.setProperty('--v', (1 - tramo(p, .34, .56)).toFixed(3));
    const n = p > .55 ? 'Diseño de muestra' : 'Imagen con IA, tabla de muestra'; if (nota.textContent !== n) nota.textContent = n;
  }
  const pide = () => { document.documentElement.classList.toggle('en-portada', sec.getBoundingClientRect().bottom > innerHeight * .7); const r = sec.offsetHeight - esc.offsetHeight; quiereP = r > 8 ? lim(-sec.getBoundingClientRect().top / r / .94) : 0; if (quiereP !== p) { p = quiereP; pinta(); } };

  /* ---------- pintar un diseño y cambiar la tabla ---------- */
  let turno = 0, actual = null, cola = Promise.resolve(); const hechas = new Map();
  const cara = async d => { const id = JSON.stringify(d); if (hechas.has(id)) return hechas.get(id); const c = (await Pintura.capas(d, innerWidth <= 1000 ? 640 : 860, .75)).color, x = c.getContext('2d'); x.globalCompositeOperation = 'destination-in'; x.scale(c.width / 1000, c.width / 1000); x.fill(S); c.className = 'cara'; if (hechas.size > 10) hechas.delete(hechas.keys().next().value); hechas.set(id, c); return c; };
  const anima = (el, k, o) => quieto.matches ? Promise.resolve() : el.animate(k, { fill: 'both', ...o }).finished.catch(() => {});
  async function pon(d, desc, vivo) {
    const yo = ++turno, c = await cara({ ...d, formato: 'clasica' }); if (yo !== turno) return; await cola; if (yo !== turno) return; let fin; cola = new Promise(r => { fin = r; }); const antes = actual;
    if (antes === c) { T.setAttribute('aria-label', desc); return fin(); }
    /* en el bus: el conductor baja una y sube la otra, detrás del borde del parabrisas. Ya de frente: se descuelga y se cuelga */
    const bus = p < .03, primera = !antes; if (!primera && !vivo) { if (bus) { vidrio.style.clipPath = `inset(0 0 ${Math.max(0, G.H - G.suelo)}px 0)`; await anima(cuerpo, { transform: ['none', 'translateY(104%)'] }, { duration: 380, easing: 'cubic-bezier(.55,0,.9,.5)' }); } else await anima(cuerpo, { transform: ['none', 'translateY(-5%) rotate(2.5deg)'], opacity: [1, 0] }, { duration: 230, easing: 'ease-in' }); }
    antes?.remove(); actual = c; canto.after(c); if (!velo.isConnected) cuerpo.append(velo); T.setAttribute('aria-label', desc); T.classList.add('ve'); t0.style.visibility = 'hidden';
    if (!primera && !vivo) { if (bus) await anima(cuerpo, { transform: ['translateY(104%)', 'translateY(-1.6%)', 'none'], offset: [0, .74, 1] }, { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' }); else await anima(cuerpo, { transform: ['translateY(-5%) rotate(-3deg)', 'rotate(2deg)', 'rotate(-.9deg)', 'none'], opacity: [0, 1, 1, 1] }, { duration: 820, easing: 'ease-out' }); }
    cuerpo.getAnimations().forEach(a => a.cancel()); vidrio.style.clipPath = ''; fin();
  }

  /* ---------- lo que se escribe aquí es el borrador del diseñador: no hay nada que pasar después ---------- */
  const DE_FABRICA = JSON.stringify(deMuestra(MUESTRAS[0])), igual = e => { const f = JSON.parse(DE_FABRICA); return Object.keys(f).every(k => k === 'acabado' || e[k] === f[k]); };
  let suya = !igual(estado()), antes = null, reloj, n = 0; const VUELTA = [1, 4, 7, 5, 2], muestra = () => MUESTRAS[VUELTA[n]];
  const ensena = vivo => suya ? pon(diseno(estado()), 'Tu tabla, con destino ' + (estado().destino || 'por definir'), vivo) : pon(muestra(), 'Tabla de muestra: ' + muestra().nombre, vivo);
  function escribe() {
    clearTimeout(reloj); reloj = 0; const t = MAY(voy.value.trim());
    if (t) { if (!antes) { propio(); antes = { e: estado(), suya, base: suya ? estado() : deMuestra(muestra()) }; } if (estado().destino === t && suya) return; suya = true; carga({ ...antes.base, destino: t }); dibuja(true); ensena(true); }
    else if (antes) { carga(antes.e); suya = antes.suya; antes = null; dibuja(true); ensena(true); }
  }
  voy.oninput = () => { quieta(); clearTimeout(reloj); reloj = setTimeout(escribe, 260); }; const apura = () => { if (reloj) escribe(); };
  $('#rapida').onsubmit = ev => { ev.preventDefault(); apura(); if (!suya) { /* sin escribir nada: se lleva la que está viendo */ propio(); carga(deMuestra(muestra())); suya = true; dibuja(true); } voy.blur(); ir('disena'); };
  $('.caminos .mira').addEventListener('click', apura); addEventListener('pagehide', apura);
  /* si vuelve arriba después de cambiar su tabla en el diseñador, aquí ve la suya */
  addEventListener('diseno', () => { if (!reloj && !igual(estado()) && !suya) suya = true; }); let lejos = false; new IntersectionObserver(v => { if (!v[0].isIntersecting) { lejos = true; return; } if (lejos && suya) { lejos = false; if (antes && estado().destino !== MAY(voy.value.trim())) { voy.value = ''; antes = null; } ensena(true); } }).observe(sec);

  /* unas pocas muestras pasan solas y para. También se cambian con el botón */
  let vueltas = 0; const quieta = () => clearInterval(sola), otra = () => { n = (n + 1) % VUELTA.length; /* con un destino escrito, cambia la tabla y conserva el destino: lo que se ve es lo que se lleva */ if (antes) { antes.base = deMuestra(muestra()); carga({ ...antes.base, destino: MAY(voy.value.trim()) }); dibuja(true); return ensena(false); } return pon(muestra(), 'Tabla de muestra: ' + muestra().nombre); };
  const sola = setInterval(() => { if (quieto.matches || suya || vueltas >= VUELTA.length) return quieta(); if (document.hidden || scrollY > 4 || $('dialog[open]') || $('#intro')) return; vueltas++; otra(); }, 4600); $('#cambia').onclick = () => { quieta(); apura(); if (suya && !antes) suya = false; otra(); }; esc.addEventListener('pointerdown', quieta, { once: true }); voy.addEventListener('focus', quieta, { once: true });

  if (!quieto.matches) sec.classList.add('viaje'); mide(); pide(); pinta(); addEventListener('scroll', pide, { passive: true }); new ResizeObserver(() => { mide(); pide(); pinta(); }).observe(esc); document.fonts.ready.then(() => { mide(); pinta(); });
  ensena(true); HR.portada = { get p() { return p; }, get suya() { return suya; }, otra };
};

/* VIDA: el movimiento de la página. Si falla o está desactivado, todo el contenido se ve igual.
   Un solo reloj (gsap.ticker) para scroll suave y buseta. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  /* ---- piezas fijas: van también sin movimiento ---- */
  const luna = (id, color, tinta, t) => { const s = $(id); if (!s) return; const d = document.createElement('div'); d.className = 'luna'; d.setAttribute('aria-hidden', 'true'); d.style.color = tinta; d.innerHTML = `<svg viewBox="0 0 476 200" preserveAspectRatio="none"><path fill="${color}" d="M0 201C0 201 5 0 238 0S476 201 476 201Z"/></svg><b>${t}</b>`; s.prepend(d); return d.querySelector('b'); };
  luna('#leer', 'var(--mostaza)', 'var(--rojo)', '88'); const mio = luna('#encargo', 'var(--rojo)', 'var(--mostaza)', '88');
  const firma = document.createElement('div'); firma.className = 'firma'; firma.setAttribute('aria-hidden', 'true'); firma.innerHTML = '<svg viewBox="0 0 1200 176">' + [...'HEYNER RUTAS'].map(l => `<text>${l}</text>`).join('') + '</svg>'; $('footer').prepend(firma);
  const ponFirma = () => { let x = 0; const T = [...firma.querySelectorAll('text')], f = ['Cartel', 'Plantilla', 'Archivo', 'Egipcia'], col = ['#f7ecd2', '#f2b632', '#e0503f', '#ef7f3c']; T.forEach((t, i) => { const F = f[i % 4]; t.setAttribute('y', 170); t.setAttribute('style', `font-family:${F};font-size:${{ Cartel: 200, Plantilla: 250, Archivo: 250, Egipcia: 221 }[F]}px;font-weight:${F === 'Archivo' ? 900 : 400};font-stretch:70%;fill:${col[(i * 3) % 4]}`); t.setAttribute('x', x); x += t.textContent === ' ' ? 46 : t.getComputedTextLength() + 7; }); firma.firstChild.setAttribute('viewBox', `0 -4 ${x - 7} 180`); };
  document.fonts.ready.then(ponFirma);
  const bus = document.createElement('div'); bus.id = 'bus'; bus.setAttribute('aria-hidden', 'true');
  bus.innerHTML = `<i></i><i></i><div>${HR.buseta()}</div>`;
  document.body.append(bus);
  /* mientras alguien compra, la buseta del avance no se atraviesa */
  { const ve = new Set(), en = new Set(), o = new IntersectionObserver(l => { l.forEach(q => ve[q.isIntersecting ? 'add' : 'delete'](q.target)); document.documentElement.classList.toggle('en-compra', ve.size > 0); }, { rootMargin: '-40% 0px -40%' }); ['#archivo', '#disena', '#encargo'].forEach(q => o.observe($(q)));
    /* el botón de preguntar se quita donde ya hay uno de pedir */ const oe = new IntersectionObserver(l => { l.forEach(q => en[q.isIntersecting ? 'add' : 'delete'](q.target)); document.documentElement.classList.toggle('en-pedido', en.size > 0); }, { rootMargin: '-25% 0px 0px' }); ['#archivo', '#disena', '#encargo'].forEach(q => oe.observe($(q))); }
  /* la pared y la media luna del encargo siguen a tu diseño */
  const tuyo = e => { $('.mesa').style.setProperty('--tu', e.detail.fondo); if (mio) mio.textContent = e.detail.formato === 'auxiliar' ? '' : e.detail.numero; }; addEventListener('diseno', tuyo); if (window.HR?.d) tuyo({ detail: HR.d });

  const quieto = matchMedia('(prefers-reduced-motion: reduce)'); let parado = false; try { parado = localStorage.getItem('heyner.quieto') === '1'; } catch {}
  const bq = document.createElement('button'); bq.type = 'button'; bq.id = 'quieto'; bq.textContent = parado ? 'Activar movimiento' : 'Pausar movimiento'; bq.onclick = () => { try { localStorage.setItem('heyner.quieto', parado ? '0' : '1'); } catch {} location.reload(); }; if (!quieto.matches) $('footer nav').append(bq);
  const bi = document.createElement('button'); bi.type = 'button'; bi.textContent = 'Ver la intro'; bi.onclick = () => { if (window.__ir) __ir(0); else scrollTo(0, 0); HR.intro(); }; if (!quieto.matches && !parado && window.gsap) $('footer nav').append(bi);
  if (quieto.matches || parado || !window.gsap || !window.ScrollTrigger) return;

  /* ---- a partir de aquí, movimiento ---- */
  gsap.registerPlugin(ScrollTrigger, SplitText); gsap.defaults({ ease: 'expo.out', duration: 1.1 }); ScrollTrigger.config({ ignoreMobileResize: true });
  const lenis = window.Lenis ? new Lenis({ lerp: .105, wheelMultiplier: 1, prevent: n => n.closest?.('dialog') || (n.tagName === 'TEXTAREA' && n.scrollHeight > n.clientHeight) }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.__ir = y => lenis.scrollTo(y, { immediate: true, force: true }); }
  if (window.HR) HR.desliza = lenis && (s => new Promise(r => lenis.scrollTo(s, { duration: 1.3, easing: t => 1 - (1 - t) ** 4, onComplete: r })));
  $$('dialog').forEach(d => new MutationObserver(() => d.open ? lenis?.stop() : lenis?.start()).observe(d, { attributes: true, attributeFilter: ['open'] }));

  /* se ocultan con opacidad, no con visibility: así el teclado llega a los campos antes de que asomen */
  const mm = gsap.matchMedia(), ancho = '(min-width:1001px)';
  const entra = (el, v = {}, en) => gsap.from(el, { y: 46, opacity: 0, stagger: .07, clearProps: 'transform,opacity', ...v, scrollTrigger: { trigger: en || el, start: 'top 86%', once: true } });

  /* ---- el taller: la tabla se pinta mientras se explica, y el oficio se hace con sus herramientas ---- */
  function taller() {
    /* el trabajo sigue al scroll, pero a paso de persona: por rápido que se baje, la mano no corre. ritmo: parte del trabajo por segundo. Si se queda atrás más de un paso, acelera poco a poco para alcanzar al texto. Al subir se deshace más rápido */
    const RITMO = .12, aPaso = f => { let meta = 0, x = 0, anda = false; const paso = (t, dt) => { const d = meta - x, m = Math.min(dt, 50); x += Math.sign(d) * Math.min(Math.abs(d) * (1 - Math.exp(-m / 160)), RITMO * (d < 0 ? 4 : 1 + Math.max(0, d * 5 - 1) * .5) * m / 1000); if (Math.abs(meta - x) < .0008) { x = meta; anda = false; gsap.ticker.remove(paso); } f(x, meta); }; return p => { meta = p; if (!anda) { anda = true; gsap.ticker.add(paso); } }; };
    const ROL = ['color', 'numero', 'destino', 'via', 'lugar'], [LX, LY, LW, LH] = SITIOS.leer, W = 1000, H = 1200, pz = Tabla.reparte(MUESTRAS[0]), kx = LW / 100 * W / 1000, ky = LH / 100 * H / 1262, ox = LX / 100 * W, oy = LY / 100 * H;
    const zona = r => { const l = pz.filter(o => o.rol === r).map(o => ({ x: ox + (o.x - 16) * kx, y: oy + (o.y - 14) * ky, w: (o.w + 32) * kx, h: (o.h + 28) * ky })); return l; };
    const P = HR.taller.crea($('#pintada'), W, H, 'leerW', ROL.map(r => r === 'color' ? { con: 'brocha', foto: 'leerV', zonas: [{ x: ox - W * .06, y: oy - H * .02, w: LW / 100 * W + W * .12, h: LH / 100 * H + H * .05 }], n: 4, escala: 1.5, todo: true } : { con: 'brocha', foto: 'leer', zonas: zona(r), n: r === 'destino' || r === 'via' ? 2 : 1, escala: r === 'lugar' ? .62 : .8 }));
    const bs = $$('.claves button'); let v = -2, entera = false, va = 0; const pinta = () => P.pon(ROL.map((_, i) => entera ? 1 : (va * 5 - i) / .86)), senala = () => bs.forEach((b, j) => b.setAttribute('aria-pressed', va < .995 && j === v));
    /* quien señala una parte la ve ya pintada, aunque el scroll no haya llegado */ HR.pinta = si => { if (si === entera) return; entera = si; pinta(); if (!si) senala(); };
    const pon = p => { va = p; if (!entera) pinta(); const i = p <= .002 ? -1 : Math.min(4, p * 5 | 0); if (i !== v) { v = i; HR.marca(null); senala(); } };
    const cerca = (el, q, f) => ScrollTrigger.create({ trigger: el, start: 'top 220%', once: true, onEnter: () => q.carga().then(f) }); cerca('#leer', P, () => pinta());
    mm.add({ a: ancho, b: '(max-width:1000px)' }, c => { const fijo = c.conditions.a && innerHeight > 600 && $('#leer').offsetHeight <= innerHeight + 8;
      /* aquí el scroll no mueve la brocha: pinta sola a ritmo de mano mientras se está viendo, se detiene al irse y sigue al volver */
      let x = 0; const pinta1 = (t, dt) => { if (entera) return; /* mientras alguien señala una parte, espera */ x = Math.min(1, x + Math.min(dt, 50) / 14000); pon(x); if (x === 1) gsap.ticker.remove(pinta1); }, io = new IntersectionObserver(l => { gsap.ticker.remove(pinta1); if (l.at(-1).intersectionRatio >= .45 && x < 1) gsap.ticker.add(pinta1); }, { threshold: [0, .45] }); io.observe($('#leer .pieza'));
      if (fijo) ScrollTrigger.create({ trigger: '#leer', start: 'top top', end: '+=100%', pin: true, anticipatePin: 1 }); return () => { io.disconnect(); gsap.ticker.remove(pinta1); }; });
    /* el banco: cortar, lijar, fondo, letras y barniz */
    const C = SITIOS.corte.map(q => [q[0] * 1000, q[1] * 1000]), T = { x: 175, y: 150, w: 580, h: 640 }, B = HR.taller.crea($('#banco'), 1000, 1000, 'p0', [{ con: 'segueta', foto: 'p1', corte: C, polvo: '#e3c08c' }, { con: 'lija', foto: 'p2', zonas: [T], todo: true, polvo: '#ecd3a6' }, { con: 'brocha', foto: 'p3', zonas: [T], n: 3, todo: true, escala: 1.5 }, { con: 'aerografo', foto: 'p4', zonas: [T], n: 4, escala: 1.25, todo: true, polvo: '#f3ead6' }, { con: 'brillo', foto: 'p5', zonas: [{ x: 0, y: 0, w: 1000, h: 1000 }], todo: true }]);
    const li = $$('#oficio li'), o = { p: 0 }; const ponB = () => { B.pon([0, 1, 2, 3, 4].map(i => (o.p * 5 - i - .06) / .8)); const k = Math.min(4, (o.m ?? 0) * 5 | 0); li.forEach((l, i) => l.classList.toggle('on', i === k)); }; cerca('#oficio', B, ponB); HR.banco = true; const llevaB = aPaso((p, m) => { o.p = p; o.m = m; ponB(); }), vB = q => llevaB(q.progress);
    ScrollTrigger.create({ trigger: '#oficio ol', start: () => innerWidth <= 1000 ? 'top 84%' : 'top 62%', end: () => innerWidth <= 1000 ? 'bottom 78%' : 'bottom 58%', invalidateOnRefresh: true, onUpdate: vB, onRefresh: vB });
  }

  Promise.all([document.fonts.ready, HR.entra]).then(() => {
    /* portada: la cámara llega y el rótulo se pinta renglón a renglón. Lo demás lo lleva portada.js con el scroll */
    const lin = s => SplitText.create(s, { type: 'lines', mask: 'lines', linesClass: 'ren' });
    if (scrollY < innerHeight * .5) gsap.timeline().from('.lente', { scale: 1.07, transformOrigin: '70% 35%', duration: 1.9, clearProps: 'all' }, 0).fromTo('h1.rotulo span', { clipPath: 'polygon(-2% -20%,-2% -20%,-8% 120%,-8% 120%)' }, { clipPath: 'polygon(-2% -20%,108% -20%,102% 120%,-8% 120%)', duration: .85, stagger: .2, ease: 'power2.inOut', clearProps: 'clipPath' }, .15).from('.titulo>p.di,#rapida,.nota', { y: 22, autoAlpha: 0, duration: .7, stagger: .08, clearProps: 'transform,visibility' }, .55).from('#cab', { yPercent: -100, clearProps: 'transform' }, .3);

    /* títulos: cada uno entra con el gesto de su sección, no todos igual */
    const T1 = (t, f) => { t = $(t); if (t) f(t, { trigger: t, start: 'top 86%', once: true }); }, sube = (t, st) => { const q = lin(t); gsap.from(q.lines, { yPercent: 110, rotate: 1.5, stagger: .1, scrollTrigger: st, onComplete: () => q.revert() }); };
    const brocha = (t, st) => { const q = SplitText.create(t, { type: 'lines' }); gsap.fromTo(q.lines, { clipPath: 'polygon(0% -15%,0% -15%,-6% 115%,-6% 115%)' }, { clipPath: 'polygon(0% -15%,108% -15%,102% 115%,-6% 115%)', duration: 1, stagger: .28, ease: 'power2.inOut', scrollTrigger: st, onComplete: () => q.revert() }); };
    const cuelga = (t, st) => { gsap.set(t, { transformOrigin: '0% 0%' }); gsap.timeline({ scrollTrigger: st, onComplete: () => gsap.set(t, { clearProps: 'all' }) }).from(t, { rotate: 11, y: -34, opacity: 0, duration: .22, ease: 'power2.in' }).to(t, { keyframes: { rotate: [0, -4, 2.4, -1.2, .5, 0] }, duration: 1.5, ease: 'sine.inOut' }); };
    const plantilla = (t, st) => { const q = SplitText.create(t, { type: 'words,chars' }); gsap.from(q.chars, { opacity: 0, filter: 'blur(9px)', scale: 1.25, duration: .55, stagger: { each: .035, from: 'start' }, ease: 'power2.out', scrollTrigger: st, onComplete: () => q.revert() }); };
    const corta = (t, st) => { const q = SplitText.create(t, { type: 'chars,words' }); gsap.from(q.chars, { y: i => i % 2 ? 60 : -60, opacity: 0, duration: .8, stagger: .025, scrollTrigger: st, onComplete: () => q.revert() }); };
    T1('.quien h2', sube); T1('#leer h2', brocha); T1('#archivo h2', cuelga); T1('#taller h2', plantilla); T1('#cultura h2', corta); T1('#encargo h2', sube);
    /* medias lunas: salen como cuando se cuelga la tabla */
    $$('.luna').forEach(l => gsap.from(l, { yPercent: 101, ease: 'none', scrollTrigger: { trigger: l.parentNode, start: 'top 100%', end: 'top 62%', scrub: .6 } }));
    entra('#archivo .cabeza p', {}, '#archivo .cabeza');
    entra('.entra', {}, '#leer .txt h2'); entra('.quien>*:not(h2)', { stagger: .08 }, '.quien h2');
    /* el fuelle se abre al llegar y descubre el nombre; de ahí en adelante manda quien lo agarre */
    ScrollTrigger.create({ trigger: '#heyner .plano', start: 'top 75%', end: 'center 55%', onUpdate: q => { HR.reposo = q.progress; if (HR.acordeon) HR.acordeon.reposo = q.progress; }, onRefresh: q => { HR.reposo = q.progress; if (HR.acordeon) HR.acordeon.reposo = q.progress; } });
    entra('#cultura .cabeza p', { delay: .2 }, '#cultura .cabeza'); entra('#pide>*', { stagger: .06 }, '#pide'); entra('.pasos li', { x: -30, y: 0 }, '.pasos');

    entra('#fechas>div', {}, '#fechas');
    /* firma del pie */
    gsap.from(firma.querySelectorAll('text'), { y: 210, stagger: .045, duration: 1.3, scrollTrigger: { trigger: 'footer', start: 'top 92%', once: true } });

    mm.add(ancho, () => {
      gsap.fromTo('.pieza :is(img,canvas,#foco)', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#leer', start: 'top bottom', end: 'top top', scrub: true } });
      gsap.fromTo('.muro', { clipPath: 'inset(0% 5% 6% 5% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.muro', start: 'top 95%', end: 'top 25%', scrub: .5 } });
    });
    taller();
    ScrollTrigger.refresh();
    /* quien entra por un enlace a una sección llega a ella, ya contado el tramo en que la página se detiene */
    const llega = document.getElementById(location.hash.startsWith('#t=') ? 'disena' : location.hash.slice(1)); if (llega) { lenis?.resize(); const y = llega.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }
  });

  /* de vez en cuando una corriente de aire mece una tabla */
  let enMuro = false; new IntersectionObserver(v => { enMuro = v[0].isIntersecting; }, { threshold: .3 }).observe($('.muro'));
  setInterval(() => { if (enMuro && !document.hidden && !$('dialog[open]')) HR.brisa?.(); }, 2600);
  /* la tabla del encargo cuelga: el scroll la empuja */
  const mini = $('#mini'); let ang = 0, va = 0;
  /* la buseta */
  let vel = 0, giro = 0, vista = false; new IntersectionObserver(v => { vista = v[0].isIntersecting; }, { rootMargin: '80px' }).observe(mini);
  const [, avance] = bus.querySelectorAll('i'), carro = bus.querySelector('div'), caja = bus.querySelector('.caja'), ruedas = [...bus.querySelectorAll('.rueda')]; let ult = scrollY, alto = 1, ancho1 = 0; const mide = () => { alto = Math.max(1, document.documentElement.scrollHeight - innerHeight); ancho1 = innerWidth - carro.offsetWidth - 18; }; ScrollTrigger.addEventListener('refresh', mide); mide();
  let calma = 0; const chico = matchMedia('(max-width:1000px)');
  gsap.ticker.add((t, dt) => {
    if (chico.matches && (calma += dt) > 1300) bus.classList.remove('anda'); // en móvil no tapa el texto al parar
    const y = scrollY, d = y - ult; ult = y; const f = Math.min(3, dt / 16.7); vel += (d - vel) * Math.min(1, .16 * f);
    if (vista || Math.abs(ang) > .02) { va += (-ang * .035 - va * .045 + Math.max(-1.2, Math.min(1.2, vel * .012))) * f; ang += va * f; mini.style.transform = `rotate(${ang.toFixed(3)}deg)`; }
    if (Math.abs(d) > .05 || Math.abs(vel) > .1) { const p = Math.min(1, y / alto); avance.style.transform = `scaleX(${p})`; carro.style.transform = `translate3d(${p * ancho1 + 4}px,0,0)`; giro += d * .9; ruedas.forEach(r => { r.style.transform = `rotate(${giro % 360}deg)`; }); caja.style.transform = `translateY(${(Math.sin(t * 26) * Math.min(1.1, Math.abs(vel) * .05)).toFixed(2)}px)`; bus.classList.toggle('anda', y > innerHeight * .35); calma = 0; if (Math.abs(vel) > 1.5) bus.classList.toggle('vuelve', vel < 0); }
  });
})();

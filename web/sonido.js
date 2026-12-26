/* SONIDO. Acordeón grabado (muestras de FluidR3_GM, CC BY 3.0, ver lib/CREDITOS.txt) y percusión hecha en el momento.
   Nada suena hasta que alguien toca. En un acordeón manda el aire: si el fuelle no se mueve, la nota se apaga. */
HR.son = (() => {
  const RAIZ = [48, 52, 56, 60, 64, 68, 72, 76, 80, 84], AFINA = [7.9,7.9,8.5,9.0,5.2,4.8,4.5,4.8,5.6,5.2], LARGO = 2, A = .55, B = 1.75; let au, sale, fuelle, sala, buf, carga, ruido; const voces = new Map();
  const bytes = async u => { if (u.startsWith('data:')) { const b = atob(u.slice(u.indexOf(',') + 1)), r = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) r[i] = b.charCodeAt(i); return r.buffer; } return (await fetch(u)).arrayBuffer(); };
  function abre() {
    if (au) { if (au.state !== 'running') au.resume(); return true; }
    try { au = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
    const c = au.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 4; const tope = au.createDynamicsCompressor(), fin = au.createGain(); tope.threshold.value = -7; tope.ratio.value = 20; tope.attack.value = .001; tope.release.value = .08; tope.knee.value = 0; fin.gain.value = .5; c.connect(tope).connect(fin).connect(au.destination); sale = au.createGain(); sale.gain.value = .85; sale.connect(c);
    fuelle = au.createGain(); fuelle.gain.value = 0; fuelle.tono = au.createBiquadFilter(); fuelle.tono.type = 'lowpass'; fuelle.tono.frequency.value = 3000; fuelle.connect(fuelle.tono).connect(sale);
    /* un cuarto pequeño alrededor */
    const n = au.sampleRate * .9 | 0, ir = au.createBuffer(2, n, au.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4 * (i < 400 ? i / 400 : 1); } sala = au.createConvolver(); sala.buffer = ir; const h = au.createGain(); h.gain.value = .16; sale.connect(sala).connect(h).connect(c);
    ruido = au.createBuffer(1, au.sampleRate * .3 | 0, au.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    carga = bytes(window.SONIDO || 'snd/acordeon.mp3').then(b => new Promise((ok, no) => au.decodeAudioData(b, ok, no))).then(b => { buf = b; for (const [k, v] of voces) if (!v) toca(k); }).catch(() => {});
    au.resume(); return true;
  }
  function toca(id, midi = +String(id).split('/')[0], vol = 1, cuando = 0) {
    if (!abre()) return; if (voces.get(id)) return; if (!buf) { voces.set(id, null); return; }
    let k = 0; RAIZ.forEach((r, i) => { if (Math.abs(r - midi) < Math.abs(RAIZ[k] - midi)) k = i; }); const t = Math.max(au.currentTime, cuando), g = au.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.connect(fuelle);
    /* dos lengüetas casi iguales por nota: de esa diferencia sale el temblor */
    const o = [[-2, 1], [8, .5]].map(([cents, v]) => { const s = au.createBufferSource(), w = au.createGain(); s.buffer = buf; s.loop = true; s.loopStart = k * LARGO + A; s.loopEnd = k * LARGO + B; s.playbackRate.value = 2 ** ((midi - RAIZ[k] + (cents - AFINA[k]) / 100) / 12); w.gain.value = v; s.connect(w).connect(g); s.start(t, k * LARGO + .02); return s; }); voces.set(id, { g, o });
  }
  function calla(id, cuando = 0) { const v = voces.get(id); voces.delete(id); if (!v) return; const t = Math.max(au.currentTime, cuando); if (!cuando) v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .035); v.o.forEach(s => s.stop(t + .3)); }
  const aire = p => { if (!au) return; const t = au.currentTime; fuelle.gain.setTargetAtTime(p, t, .05); fuelle.tono.frequency.setTargetAtTime(1100 + 4600 * p, t, .06); };
  /* caja vallenata: parche que baja de tono y un golpe seco */
  function caja(fuerte = 1, cuando = 0, abierto = true) {
    if (!abre()) return; const t = Math.max(au.currentTime, cuando), o = au.createOscillator(), g = au.createGain(); o.frequency.setValueAtTime(abierto ? 330 : 420, t); o.frequency.exponentialRampToValueAtTime(abierto ? 168 : 300, t + .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.55 * fuerte, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + (abierto ? .26 : .09)); o.connect(g).connect(sale); o.start(t); o.stop(t + .3);
    const s = au.createBufferSource(), f = au.createBiquadFilter(), v = au.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = abierto ? 1500 : 2600; f.Q.value = .8; v.gain.setValueAtTime(.4 * fuerte, t); v.gain.exponentialRampToValueAtTime(.0001, t + .045); s.connect(f).connect(v).connect(sale); s.start(t); s.stop(t + .06);
  }
  /* guacharaca: un raspado, no un golpe */
  function raspa(largo, cuando, vol = 1) { const s = au.createBufferSource(), f = au.createBiquadFilter(), v = au.createGain(), t = cuando; s.buffer = ruido; f.type = 'bandpass'; f.frequency.setValueAtTime(4200, t); f.frequency.linearRampToValueAtTime(6200, t + largo); f.Q.value = 1.4; const pasos = Math.round(largo / .011); v.gain.setValueAtTime(0, t); for (let i = 0; i < pasos; i++) { v.gain.setValueAtTime(.09 * vol * (1 - .5 * i / pasos), t + i * .011); v.gain.linearRampToValueAtTime(.012, t + i * .011 + .009); } v.gain.setValueAtTime(0, t + largo); s.connect(f).connect(v).connect(sale); s.start(t); s.stop(t + largo + .02); }
  return { abre, toca, calla, aire, caja, raspa, callaTodo: () => [...voces.keys()].forEach(calla), get hora() { return au ? au.currentTime : 0; }, get listo() { return carga; }, get suena() { return voces.size; }, get estado() { return { ctx: au?.state, buf: !!buf, voces: [...voces.keys()], aire: fuelle?.gain.value }; } };
})();

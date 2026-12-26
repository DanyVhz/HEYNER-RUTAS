/* EL ACORDEÓN DE HEYNER, en vivo. Se carga solo al acercarse a su sección.
   La escena son renders por capas (pared, tabla, sombrero; cada una con sol y sin sol) que se mezclan en la GPU:
   por eso la sombra de la palma se mueve y es sombra de verdad. El acordeón es un modelo 3D con la luz de esa
   misma escena horneada, y un fuelle que se calcula en cada cuadro. Medidas en metros. */
window.montaAcordeon = async ({ caja, lienzo, foto, pista, rinde }) => {
  const T = THREE, M = MODELO, C = M.capas, S = HR.son, NP = 15, H = .3, D = .165, Z0 = .008, PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mezcla = (a, b, t) => a + (b - a) * t;
  /* ---------- lienzo y color: AgX, como los renders ---------- */
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); if (!R.getContext()) throw 0;
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('color = AgXOutsetMatrix * color;', 'color = pow( max( color, vec3( 0.0 ) ), vec3( 1.22 ) ); { float l = dot( color, vec3( .2126, .7152, .0722 ) ); color = l + 1.08 * ( color - l ); } color = AgXOutsetMatrix * color;');
  R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = 1.035; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.autoClear = false;
  const imagen = async n => { const i = new Image(); i.src = foto(n); await i.decode(); return i; };
  const tex = async (n, color, canal = 0) => { const t = new T.Texture(await imagen(n)); t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.channel = canal; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [fSol, fSom, tSol, tSom, sSol, sSom, palma, hA, hB, aA, aB, fue, rej, env] = await Promise.all([tex('c_fondo_sol'), tex('c_fondo_som'), tex('c_tabla_sol'), tex('c_tabla_som'), tex('c_sombrero_sol'), tex('c_sombrero_som'), tex('palma'), tex('hornoA', 1, 1), tex('hornoB', 1, 1), tex('sombraA', 0, 1), tex('sombraB', 0, 1), tex('fuelle', 1), tex('rejilla'), imagen('entorno')]);
  for (const t of [tSol, tSom, sSol, sSom]) t.premultiplyAlpha = true;

  /* ---------- fondo: tres capas y la palma ---------- */
  const rect = q => new T.Vector4(q[0], q[2], q[1] - q[0], q[3] - q[2]), U = { fSol: { value: fSol }, fSom: { value: fSom }, tSol: { value: tSol }, tSom: { value: tSom }, sSol: { value: sSol }, sSom: { value: sSom }, palma: { value: palma }, rT: { value: rect(C.tabla) }, rS: { value: rect(C.sombrero) }, clavo: { value: new T.Vector2(...C.clavo) }, pie: { value: new T.Vector2(...C.pie) }, gT: { value: 0 }, gS: { value: 0 }, ySom: { value: 0 }, t: { value: 0 }, viento: { value: 0 }, luz: { value: 1 } };
  const VF = 'varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy, .9999, 1.); }';
  const SOMBRA = `uniform sampler2D palma; uniform float t, viento;
    vec2 gira(vec2 q, vec2 c, float a){ q -= c; q.x *= 1.7778; float s = sin(a), k = cos(a); q = mat2(k, s, -s, k) * q; q.x /= 1.7778; return q + c; }
    float hoja(vec2 q, vec2 raiz, float fase, int canal){ vec2 d = q - raiz; float l = length(d); float a = (sin(t * .53 + fase) * .028 + sin(t * 1.27 + fase * 2.) * .011 + viento * .05) * (.35 + l); q = raiz + mat2(cos(a), sin(a), -sin(a), cos(a)) * d; q += l * l * .010 * vec2(sin(t * 2.3 + q.y * 17. + fase), cos(t * 1.9 + q.x * 15. + fase)); vec4 s = texture2D(palma, vec2(q.x, 1. - q.y)); float f = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.); f *= smoothstep(0., .10, q.x); return (canal == 0 ? s.r : s.g) * f; }
    float sol(vec2 u){ vec2 q = vec2((u.x + .02) / .52, (1.02 - u.y) / .924); float s = max(hoja(q, vec2(.43, -.03), 0., 0), hoja(q, vec2(.90, .05), 2.1, 1)); return 1. - .88 * smoothstep(.04, .8, s) * smoothstep(.27, .36, u.y); }`;
  const fondo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: VF, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: `varying vec2 p; uniform sampler2D fSol, fSom, tSol, tSom, sSol, sSom; uniform vec4 rT, rS; uniform vec2 clavo, pie; uniform float gT, gS, ySom, luz; ${SOMBRA}
    float dentro(vec2 q){ return step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.); }
    void main(){ float m = sol(p) * luz;
      vec2 qt = (gira(p, clavo, gT) - rT.xy) / rT.zw; float at = 0.; for (int i = 0; i < 5; i++) { vec2 o = qt + vec2(-.030, .020) * (.55 + .2 * float(i)); at += texture2D(tSol, o).a * dentro(o); } at /= 5.;
      vec3 c = mix(texture2D(fSom, p).rgb, texture2D(fSol, p).rgb, m * (1. - at));
      float d = dentro(qt); vec4 a = texture2D(tSom, qt) * d, b = texture2D(tSol, qt) * d; float mt = sol(p + vec2(.006, -.004)) * luz; c = c * (1. - b.a) + mix(a, b, mt).rgb;
      vec2 qs = (gira(p - vec2(0., ySom), pie, gS) - rS.xy) / rS.zw; d = dentro(qs); a = texture2D(sSom, qs) * d; b = texture2D(sSol, qs) * d; c = c * (1. - b.a) + mix(a, b, luz).rgb;
      gl_FragColor = vec4(c, 1.); }` })); fondo.frustumCulled = false; fondo.renderOrder = -10;

  /* ---------- luz ---------- */
  const E = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(18 / 50 * 9 / 16) * 180 / PI, 16 / 9, .3, 20), bl = q => new T.Vector3(q[0], q[2], -q[1]); cam.position.copy(bl(C.cam.pos)); cam.lookAt(bl(C.cam.mira)); E.add(fondo);
  { const c = document.createElement('canvas'); c.width = env.naturalWidth; c.height = env.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(env, 0, 0); /* una ventana alta y el suelo oscuro: sin ellos el metal reflejaría un gris parejo */ const vent = (i, j) => { const u = i / c.width, v = j / c.height; let k = v > .5 ? .55 : 1 + .5 * (1 - v * 2); for (const [u0, w, v0, h, l] of [[.36, .035, .30, .17, 4.5], [.62, .02, .34, .2, 2.4], [.12, .03, .3, .14, 3]]) { const a = Math.max(0, 1 - Math.max(0, Math.abs(u - u0) - w) / .012) * Math.max(0, 1 - Math.max(0, Math.abs(v - v0) - h) / .03); k += a * l; } return k; };
    const p = x.getImageData(0, 0, c.width, c.height).data, f = new Float32Array(p.length); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const a = ((c.height - 1 - j) * c.width + i) * 4, b = (j * c.width + i) * 4; for (let k = 0; k < 3; k++) f[b + k] = (p[a + k] / 255) ** 3 * 24 * vent(i, c.height - 1 - j); f[b + 3] = 1; } const t = new T.DataTexture(f, c.width, c.height, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; const g = new T.PMREMGenerator(R); E.environment = g.fromEquirectangular(t).texture; t.dispose(); g.dispose(); E.environmentRotation.set(0, PI / 2, 0); }
  const sol = new T.DirectionalLight(new T.Color(1, .87, .7), 4.4); sol.position.set(-.569 * 3 + .35, .643 * 3 + .1, .5125 * 3 + .1); sol.target.position.set(.35, .1, .1); sol.castShadow = true; sol.shadow.mapSize.setScalar(innerWidth <= 1000 ? 1024 : 1536); Object.assign(sol.shadow.camera, { left: -.75, right: .75, top: .55, bottom: -.55, near: 1, far: 5 }); sol.shadow.radius = 4; sol.shadow.bias = -.0006; sol.shadow.normalBias = .0012; E.add(sol, sol.target);
  /* donde cae la sombra del acordeón se ve la capa sin sol */
  const recibe = new T.ShadowMaterial({ transparent: true, toneMapped: false }); recibe.onBeforeCompile = s => { s.uniforms.fSom = U.fSom; s.uniforms.tam = tam; s.fragmentShader = s.fragmentShader.replace('uniform vec3 color;', 'uniform vec3 color; uniform sampler2D fSom; uniform vec2 tam;').replace('vec4( color, opacity * ( 1.0 - getShadowMask() ) )', 'vec4( texture2D( fSom, gl_FragCoord.xy / tam ).rgb, .96 * ( 1.0 - getShadowMask() ) )').replace('#include <colorspace_fragment>', ''); }; const tam = { value: new T.Vector2(1, 1) };
  const pone = (g, x, y, z, rx = 0) => { const m = new T.Mesh(g, recibe); m.position.set(x, y, z); m.rotation.x = rx; m.receiveShadow = true; m.renderOrder = -5; E.add(m); return m; }; pone(new T.PlaneGeometry(4, 1.6), 0, 0, .43, -PI / 2); pone(new T.CylinderGeometry(.134, .09, .375, 48, 1, true), C.caja[0], .1875, -C.caja[1]);
  /* sombra de contacto, la que se cierra bajo el peso */
  const contacto = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { f: { value: 1 }, b: { value: .2 } }, vertexShader: 'varying vec2 p; void main(){ p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 p; uniform float f, b; void main(){ vec2 q = smoothstep(vec2(1.), vec2(1. - b, 1. - b * 1.7), abs(p)); gl_FragColor = vec4(.035, .018, .01, q.x * q.y * f); }' })); contacto.rotation.x = -PI / 2; contacto.renderOrder = -4;

  /* ---------- materiales ---------- */
  const F = (o, r, x = {}) => new T.MeshStandardMaterial({ roughness: r, ...o, ...x }), metal = (c, r, ao) => new T.MeshStandardMaterial({ color: new T.Color(...c), metalness: 1, roughness: r, aoMap: ao, envMapIntensity: 1.35 });
  const horno = (h, ao, k, r, coat = 0) => new T.MeshPhysicalMaterial({ color: 0, emissive: 0xffffff, emissiveMap: h, emissiveIntensity: k, aoMap: ao, roughness: r, clearcoat: coat, clearcoatRoughness: .07, envMapIntensity: 1.7 });
  const cuerpo = (h, ao, k) => ({ rojo: horno(h, ao, k, .32, .9), perla: horno(h, ao, k, .3, .8), negro: horno(h, ao, k, .55), cuero: horno(h, ao, k, .5), hueco: horno(h, ao, k, .95), cromo: metal([.78, .77, .74], .2, ao), oro: metal([.86, .62, .25], .27, ao), rejilla: (() => { const m = metal([.8, .79, .76], .27, null); m.alphaMap = rej; m.alphaTest = .5; m.bumpMap = rej; m.bumpScale = .8; return m; })() });
  const des = (s, Tipo) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Tipo(u.buffer); };
  const geo = q => { const g = new T.BufferGeometry(), v = Float32Array.from(des(q[0], Int16Array), x => x / 32767 * .4); g.setAttribute('position', new T.BufferAttribute(v, 3)); g.setAttribute('normal', new T.BufferAttribute(des(q[1], Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(des(q[2], Uint16Array), 2, true)); g.setAttribute('uv1', new T.BufferAttribute(des(q[3], Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(des(q[4], Uint16Array), 1)); return g; };
  /* nada en un acordeón es perfectamente plano: se comban un poco las caras y el reflejo las recorre */
  const comba = (g, kx, ky) => { const p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count * 3); g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, ax = (b.max.x - b.min.x) / 2 || 1, ay = (b.max.y - b.min.y) / 2 || 1; for (let i = 0; i < p.count; i++) { const v = new T.Vector3(n.getX(i), n.getY(i), n.getZ(i)); v.x += (p.getX(i) - cx) / ax * kx * Math.abs(v.z); v.y += (p.getY(i) - cy) / ay * ky * Math.abs(v.z); v.normalize().toArray(a, i * 3); } g.setAttribute('normal', new T.BufferAttribute(a, 3)); return g; };
  const lado = (d, mats) => { const g = new T.Group(); for (const k in d) { const m = new T.Mesh(comba(geo(d[k]), .16, .30), mats[k]); m.castShadow = k !== 'rejilla'; g.add(m); } return g; };
  const mA = cuerpo(hA, aA, M.luzA), mB = cuerpo(hB, aB, M.luzB), gA = lado(M.A, mA), gB = lado(M.B, mB), todo = new T.Group(), base = new T.Group(); todo.add(gA, gB); base.add(todo); base.position.set(.185, 0, .14); base.rotation.y = .07; base.add(contacto); E.add(base);
  const HORNOS = [...Object.values(mA), ...Object.values(mB)].filter(m => m.emissiveMap).map(m => [m, m.emissiveIntensity]);

  /* ---------- botones: tres hileras, cada uno se hunde ---------- */
  const NB = M.BOT.length, bot = new T.InstancedMesh(geo(M.boton.perla), F({ color: 0xe9dfc8 }, .22), NB), aros = new T.InstancedMesh(new T.CylinderGeometry(.0083, .0083, .0024, 28), metal([.78, .77, .74], .2, null), NB), mm = new T.Matrix4(), ob = new T.Object3D(); ob.rotation.x = PI / 2; bot.castShadow = bot.receiveShadow = true; gA.add(bot, aros);
  const PB = M.BOT.map(([x, y, z, c, k]) => ({ x, y: z, z: -(y + .007), c, k, h: 0, on: 0 })), blanco = new T.Color(1, 1, 1), oro = new T.Color(1.25, .72, .16), ct = new T.Color(); PB.forEach((b, i) => { ob.position.set(b.x, b.y, b.z - .001); ob.updateMatrix(); aros.setMatrixAt(i, ob.matrix); bot.setColorAt(i, blanco); });
  /* diatónico: cada hilera tiene su tono, y el mismo botón da una nota al cerrar y otra al abrir */
  const TONO = [43, 48, 53], CIERRA = [0, 4, 7], ABRE = [2, 5, 9, 11]; const nota = ({ c, k }, abre) => TONO[c] + (abre ? ABRE[(k + 3) % 4] + 12 * ((k + 3) / 4 | 0) : CIERRA[k % 3] + 12 * (k / 3 | 0));
  const botonDe = (midi, abre) => { let m = 0, d = 99; PB.forEach((b, i) => { const q = Math.abs(nota(b, abre) - midi) + (b.on ? .4 : 0) + b.c * .01; if (q < d) { d = q; m = i; } }); return m; };

  /* ---------- fuelle: quince pliegues que se arquean ---------- */
  const SEC = (o => { const q = [], a = D / 2 - .004, b = H / 2 - .006, r = .01; for (const [cx, cy, g] of [[-1, -1, 180], [1, -1, 270], [1, 1, 0], [-1, 1, 90]]) for (let k = 0; k < 5; k++) { const t = (g + k * 22.5) * PI / 180; q.push([cx * (a - r) + r * Math.cos(t), cy * (b - r) + r * Math.sin(t), cx, cy]); } return q; })(), NS = SEC.length, NR = NP * 3 + 1, pos = new Float32Array(NR * NS * 3), col = new Float32Array(NR * NS * 3), uvs = new Float32Array(NR * NS * 2), gF = new T.BufferGeometry();
  { const fr = [], la = []; for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NS; k++) { const j = (k + 1) % NS, a = i * NS + k, b = i * NS + j, c = (i + 1) * NS + j, d = (i + 1) * NS + k, delante = SEC[k][2] > 0 && SEC[j][2] > 0; (delante ? fr : la).push(a, d, b, b, d, c); } gF.setIndex([...fr, ...la]); gF.addGroup(0, fr.length, 0); gF.addGroup(fr.length, la.length, 1); for (const [n, a, k] of [['position', pos, 3], ['color', col, 3], ['uv', uvs, 2]]) { const q = new T.BufferAttribute(a, k); q.setUsage(T.DynamicDrawUsage); gF.setAttribute(n, q); } }
  const tela = F({ map: fue, vertexColors: true, flatShading: true, side: T.DoubleSide, envMapIntensity: .55 }, .66), tela2 = F({ color: new T.Color('#d99a1c'), vertexColors: true, flatShading: true, side: T.DoubleSide, envMapIntensity: .55 }, .66), mF = new T.Mesh(gF, [tela, tela2]); mF.castShadow = mF.receiveShadow = true; mF.frustumCulled = false; todo.add(mF);
  const esq = new T.InstancedMesh(new T.BoxGeometry(1, .012, .012), metal([.8, .79, .76], .22, null), NP * 4); esq.castShadow = true; esq.frustumCulled = false; todo.add(esq);
  const arco = (s, e, th) => { if (Math.abs(th) < 1e-4) return [s * e, 0, 0]; const r = e / th, a = th * s; return [r * Math.sin(a), r * (Math.cos(a) - Math.cos(th / 2)), a]; };
  function pliega(e, th) {
    const w = e / NP, hondo = Math.sqrt(Math.max(.0062 ** 2, .0168 ** 2 - (w * .5) ** 2)), filo = Math.min(.0011, w * .12), cierre = clamp((w - .004) / .016, 0, 1), val = mezcla(.16, .5, cierre); let n = 0;
    for (let i = 0; i < NR; i++) { const p = Math.floor(i / 3), r = i % 3, u = r === 0 ? p * w : p * w + w / 2 + (r === 1 ? -filo : filo), o = r === 0 ? -hondo : 0, [cx, cy, a] = arco(u / e - .5, e, th), s = Math.sin(a), c = Math.cos(a), br = r === 0 ? val : 1; for (let k = 0; k < NS; k++) { const q = SEC[k], z = q[0] + q[2] * o, y = q[1] + q[3] * o + H / 2 + Z0; pos[n * 3] = cx + s * y; pos[n * 3 + 1] = cy + c * y; pos[n * 3 + 2] = z; const m = br * (.72 + .28 * clamp((y - .01) / .1, 0, 1)); col[n * 3] = m; col[n * 3 + 1] = m * (r ? 1 : .94); col[n * 3 + 2] = m * (r ? 1 : .86); uvs[n * 2] = q[2] > 0 ? u / e : u / e * .1; uvs[n * 2 + 1] = (y - Z0) / H; n++; } }
    for (const k of ['position', 'color', 'uv']) gF.attributes[k].needsUpdate = true;
    n = 0; const g = Math.min(.0034, w * .34); for (let i = 0; i < NP; i++) { const [cx, cy, a] = arco((i + .5) / NP - .5, e, th), s = Math.sin(a), c = Math.cos(a); for (const y0 of [Z0 + .0125, Z0 + H - .0125]) for (const z of [-1, 1]) { ob.position.set(cx + s * y0, cy + c * y0, z * (D / 2 - .0092)); ob.rotation.set(0, 0, -a); ob.scale.set(g, 1, 1); ob.updateMatrix(); esq.setMatrixAt(n++, ob.matrix); } } ob.scale.set(1, 1, 1); esq.instanceMatrix.needsUpdate = true;
  }

  /* ---------- física: muelles de verdad, no curvas de animación ---------- */
  const muelle = (x, k, c) => ({ x, v: 0, m: x, k, c, paso(dt) { this.v += ((this.m - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; } });
  const e = muelle(.09, 190, 17), th = muelle(0, 130, 9), alto = muelle(0, 120, 11), giro = muelle(0, 90, 7), corre = muelle(0, 110, 14), gT = muelle(0, 26, 1.1), gS = muelle(0, 120, 7), yS = muelle(0, 260, 13), vi = muelle(0, 6, 2.2), MIN = .062, MAX = .41;
  let reposo = .09, manos = new Map(), t = 0, dir = 1, auto = 0, cancion = null, quietud = 0; const activa = new Map();
  const blando = x => x > MAX ? MAX + .035 * Math.tanh((x - MAX) / .09) : x < MIN ? MIN - .006 * Math.tanh((MIN - x) / .05) : x;
  const sueltaNotas = d => { for (const [id, a] of activa) { if (a.fijo) continue; S.calla(a.id); a.id = `${nota(PB[a.b], d > 0)}/${id}`; S.toca(a.id); } };
  const pulsa = (id, b) => { suelta(id); PB[b].on++; const a = { b, id: `${nota(PB[b], dir > 0)}/${id}` }; activa.set(id, a); S.toca(a.id); auto = 1; };
  const suelta = id => { const a = activa.get(id); if (!a) return; activa.delete(id); PB[a.b].on--; S.calla(a.id); };
  const golpe = (f = 1) => { yS.v += .34 * f; gS.v += (Math.random() > .5 ? 1 : -1) * .5 * f; gT.v += .02 * f; };

  /* ---------- una melodía corta, escrita para esta página ---------- */
  const TEMA = (() => { const N = { x: 0, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, Fs4: 66, Fs5: 78, G5: 79, D4: 62, E4: 64 }, V = [
    'D5 B4 D5 E5 D5 B4 G4 x', 'A4 C5 A4 Fs4 A4 C5 D5 x', 'E5 D5 C5 A4 C5 A4 Fs4 x', 'G4 A4 B4 D5 B4 x G4 x',
    'E5 E5 G5 E5 C5 E5 D5 C5', 'B4 D5 G5 D5 B4 x D5 x', 'C5 A4 Fs4 A4 D5 C5 A4 Fs4', 'G4 B4 D5 B4 G4 x x x'], ACO = [[55, 59, 62], [54, 57, 60], [54, 57, 60], [55, 59, 62], [48, 55, 64], [55, 59, 62], [54, 57, 60], [55, 59, 62]], BAJ = [43, 50, 50, 43, 48, 43, 50, 43], q = 60 / 104 / 2, ev = [];
    V.forEach((l, c) => { const t0 = c * 8 * q; ev.push([t0, 'fuelle', c % 2 ? -1 : 1]); l.split(' ').forEach((n, i) => { if (N[n]) ev.push([t0 + i * q + (i % 2 ? .018 : 0), 'nota', N[n], q * (i % 2 ? .82 : .9)]); if (i % 2 === 1) ev.push([t0 + i * q + .012, 'acorde', ACO[c], q * .55]); if (i === 0 || i === 4) ev.push([t0 + i * q, 'nota', BAJ[c] + (i && c !== 7 ? 7 : 0), q * .8, 1]); });
      [[0, 1, 1], [3, .55, 0], [4, .8, 1], [6, .6, 0], [7, .7, 1]].forEach(([i, f, a]) => ev.push([t0 + i * q, 'caja', f, a])); for (let i = 0; i < 8; i++) ev.push([t0 + i * q, 'raspa', i % 4 === 0 ? q * .8 : q * .34, i % 4 === 0 ? 1 : .6]); }); return { ev: ev.sort((a, b) => a[0] - b[0]), largo: 64 * q + .7 }; })();
  async function toca() { if (cancion) return para(); if (!S.abre()) return; pista('para'); cancion = { i: 0, t0: Infinity, fin: [] }; await S.listo; if (!cancion) return; cancion.t0 = S.hora + .25; despierta(); }
  function para() { if (!cancion) return; cancion.fin.forEach(f => f[1]()); cancion = null; S.aire(0); pista('toca'); }
  function sigue(dt) {
    const c = cancion, h = S.hora - c.t0; c.fin = c.fin.filter(f => h < f[0] || (f[1](), false));
    while (c.i < TEMA.ev.length && TEMA.ev[c.i][0] <= h + .09) { const [ta, k, a, b, bajo] = TEMA.ev[c.i++], id = 'm' + c.i; if (k === 'nota') { const s = `${a}/${id}`; S.toca(s, a, bajo ? .8 : 1, c.t0 + ta); S.calla(s, c.t0 + ta + b); let bo = null; if (!bajo) { bo = PB[botonDe(a, c.d > 0)]; bo.on++; } if (bo) c.fin.push([ta + b, () => { bo.on--; }]); } if (k === 'acorde') a.forEach(n => { const s = `${n}/${id}`; S.toca(s, n, .3, c.t0 + ta); S.calla(s, c.t0 + ta + b); }); if (k === 'fuelle') { c.d = a; gT.v += a * .05; } if (k === 'caja') { S.caja(a * .8, c.t0 + ta, b); golpe(a * (b ? .9 : .4)); alto.v -= .05 * a; } if (k === 'raspa') S.raspa(a, Math.max(S.hora, c.t0 + ta), b); }
    e.m = clamp((c.meta ??= e.x) + (c.d || 0) * .108 * dt, .1, .37); c.meta = e.m; if (h > TEMA.largo) para();
  }

  /* ---------- un paso del mundo ---------- */
  function mueve(dt) {
    t += dt; U.t.value = t; vi.m = Math.sin(t * .21) * .6 + Math.sin(t * .077 + 2) * .5; vi.paso(dt); U.viento.value = vi.x;
    const jala = [...manos.values()].find(m => m.tipo === 'jala'), tocando = activa.size > 0, vivo = jala || tocando || cancion;
    if (cancion && cancion.t0 < 1e9) sigue(dt); else if (jala) { e.m = blando(jala.e0 + jala.d); } else if (tocando) { /* sin nadie que jale, el fuelle respira solo para que la nota no muera */ e.m += dir * .13 * dt; if (e.m > .36) { e.m = .36; dir = -1; } if (e.m < .1) { e.m = .1; dir = 1; } } else e.m += (reposo - e.m) * Math.min(1, dt * 2.2);
    e.k = jala ? 260 : 150; e.c = jala ? 24 : 13; e.paso(dt); if (e.x < .056) { e.x = .056; e.v = Math.abs(e.v) * .3; }
    th.m = vivo ? .07 + 1.15 * Math.max(0, e.x - .1) + e.v * .22 + (jala ? jala.dy : 0) + (cancion ? Math.sin(t * 5.4) * .045 : 0) : e.v * .10; th.paso(dt); th.x = clamp(th.x, -.12, .72);
    alto.m = vivo ? .026 + Math.sin(t * 2.1) * .003 : -.004; alto.k = vivo ? 90 : 150; alto.paso(dt); if (alto.x < 0) { alto.x = 0; if (alto.v < -.03) { golpeMesa(-alto.v); alto.v *= -.38; } else alto.v = 0; }
    giro.m = vivo ? (cancion ? Math.sin(t * 2.7) * .03 : 0) - e.v * .06 : 0; giro.paso(dt); corre.m = jala ? (jala.lado < 0 ? -(e.x - jala.e0) : -.12 * Math.max(0, e.x - .2)) : cancion ? -.30 * (e.x - .2) : 0; corre.m = clamp(corre.m, -.1, .05); corre.paso(dt);
    gT.paso(dt); gS.paso(dt); yS.m = 0; yS.paso(dt); if (yS.x < 0) { yS.x = 0; yS.v = yS.v < -.05 ? -yS.v * .32 : 0; }
    U.gT.value = clamp(gT.x, -.09, .09) + Math.sin(t * .6) * .0025 + vi.x * .003; U.gS.value = clamp(gS.x * .5, -.08, .08); U.ySom.value = Math.min(.05, yS.x);
    /* aire: la fuerza del sonido sale de la velocidad del fuelle */
    const v = e.v; if (Math.abs(v) > .025 && Math.sign(v) !== dir && (jala || cancion)) { dir = Math.sign(v); if (!cancion) { sueltaNotas(dir); if (manos.acorde) acorde(true); } }
    if (cancion) S.aire(.85); else if (jala || tocando) S.aire(clamp(Math.abs(v) / .2, tocando && !jala ? .55 : 0, 1) ** .7); else if (auto) { S.aire(0); auto = 0; }
    PB.forEach((b, i) => { b.h += ((b.on > 0 ? 1 : 0) - b.h) * Math.min(1, dt * (b.on > 0 ? 40 : 18)); ob.rotation.set(PI / 2, 0, 0); ob.position.set(b.x, b.y, b.z - b.h * .0062); ob.updateMatrix(); bot.setMatrixAt(i, ob.matrix); if (b.h > .004 || b.sucio) { bot.setColorAt(i, ct.copy(blanco).lerp(oro, b.h)); b.sucio = b.h > .004; bot.instanceColor.needsUpdate = true; } }); bot.instanceMatrix.needsUpdate = true;
    coloca(); quietud = vivo || Math.abs(e.v) + Math.abs(th.v) + Math.abs(alto.v) > .004 ? 0 : quietud + dt;
  }
  const golpeMesa = f => { gS.v += .5 * Math.min(1, f * 3); yS.v += Math.min(.25, f); if (S.estado.ctx === 'running') S.caja(Math.min(.35, f), 0, false); };
  const PA = .184, PBj = .092;
  function coloca() {
    const x = e.x, a = th.x, ch = Math.abs(a) < 1e-4 ? x : 2 * x / a * Math.sin(a / 2), izq = arco(-.5, x, a), der = arco(.5, x, a); pliega(x, a); mF.position.set(ch / 2, 0, 0); esq.position.copy(mF.position);
    gA.position.set(ch / 2 + izq[0], izq[1], 0); gA.rotation.z = -izq[2]; gB.position.set(ch / 2 + der[0], der[1], 0); gB.rotation.z = -der[2];
    const baja = Math.max(PA * Math.sin(Math.max(0, a / 2)), 0); todo.position.set(corre.x, alto.x + baja, alto.x * .5); todo.rotation.set(-alto.x * 1.2, 0, giro.x);
    const an = PA + ch + PBj + .02, f = clamp(1 - alto.x / .05, 0, 1); contacto.scale.set(an + .05, D + .055, 1); contacto.position.set(corre.x + (ch + PBj - PA) / 2, .0012, 0); contacto.material.uniforms.f.value = .30 + .45 * f; contacto.material.uniforms.b.value = mezcla(.55, .16, f);
  }

  /* ---------- manos ---------- */
  const rayo = new T.Raycaster(), pn = new T.Vector2(), plano = new T.Plane(), pt = new T.Vector3(), nor = new T.Vector3(), q0 = new T.Vector3();
  const apunta = ev => { const r = lienzo.getBoundingClientRect(); pn.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); rayo.setFromCamera(pn, cam); return pn; };
  const enLocal = g => { g.updateWorldMatrix(true, false); nor.set(0, 0, 1).transformDirection(g.matrixWorld); q0.set(0, 0, D / 2 - .02).applyMatrix4(g.matrixWorld); plano.setFromNormalAndCoplanarPoint(nor, q0); return rayo.ray.intersectPlane(plano, pt) ? g.worldToLocal(pt.clone()) : null; };
  const cual = p => { let m = -1, d = 9; PB.forEach((b, i) => { const q = Math.hypot((b.x - p.x) * 1.15, b.y - p.y); if (q < d) { d = q; m = i; } }); return d < .03 ? m : -1; };
  /* qué hay debajo del dedo: botón, un lado del acordeón, la caja, el sombrero o la tabla */
  function que(ev) { const n = apunta(ev), a = enLocal(gA); if (a && a.x < -.112 && a.x > -.205 && a.y > -.01 && a.y < .33) { const b = cual(a); if (b >= 0) return { tipo: 'boton', b }; } if (a && a.x >= -.13 && a.x < .01 && a.y > 0 && a.y < .32) return { tipo: 'jala', lado: -1 }; const l = enLocal(todo); if (l && l.x > 0 && l.x < e.x + PBj + .03 && l.y > -.02 && l.y < .36) return { tipo: 'jala', lado: 1 }; const u = (n.x + 1) / 2, v = (n.y + 1) / 2; if (u > .79 && u < .955 && v < .60 && v > .22) return { tipo: 'caja' }; if (u > .76 && v >= .58 && v < .79) return { tipo: 'sombrero' }; if (u > .49 && u < .74 && v > .5 && v < .95) return { tipo: 'tabla' }; return null; }
  const porPixel = () => { const r = lienzo.getBoundingClientRect(); return 2 * Math.tan(cam.fov * PI / 360) * 2.25 / r.height; };
  const acorde = si => { (manos.acorde || []).forEach(S.calla); manos.acorde = null; if (si) { manos.acorde = (dir > 0 ? [55, 62, 67, 71] : [50, 60, 66, 69]).map(n => n + '/ac'); manos.acorde.forEach(n => S.toca(n, undefined, .55)); } };
  function baja(ev) { if (ev.button || fin) return; const q = que(ev); if (!q) return; if (cancion) para(); S.abre(); despierta(); caja.setPointerCapture?.(ev.pointerId); manos.set(ev.pointerId, Object.assign(q, { x: ev.clientX, y: ev.clientY, e0: e.x, d: 0, dy: 0 })); if (q.tipo === 'boton') pulsa('p' + ev.pointerId, q.b); else if (q.tipo === 'jala') { if (!activa.size) acorde(true); auto = 1; caja.classList.add('jalando'); } else if (q.tipo === 'caja') { S.caja(1); golpe(1.5); } else if (q.tipo === 'sombrero') { golpe(2.2); S.caja(.35, 0, false); } else { gT.v += (Math.random() > .5 ? 1 : -1) * .42; } pista('usado'); }
  function lleva(ev) { const m = manos.get(ev.pointerId); if (!m) { if (ev.pointerType === 'mouse') { const q = que(ev); caja.style.cursor = !q ? '' : q.tipo === 'jala' ? 'grab' : 'pointer'; } return; } if (m.tipo === 'jala') { const k = porPixel(); m.d = (ev.clientX - m.x) * k * m.lado; m.dy = clamp((ev.clientY - m.y) * k * .9, -.16, .3); caja.style.cursor = 'grabbing'; } else if (m.tipo === 'boton') { apunta(ev); const a = enLocal(gA), b = a ? cual(a) : -1; if (b >= 0 && b !== m.b) { m.b = b; pulsa('p' + ev.pointerId, b); } } despierta(); }
  function deja(ev) { const m = manos.get(ev.pointerId); if (!m) return; manos.delete(ev.pointerId); if (m.tipo === 'boton') suelta('p' + ev.pointerId); if (m.tipo === 'jala') { acorde(false); caja.classList.remove('jalando'); caja.style.cursor = ''; } despierta(); }
  caja.addEventListener('pointerdown', baja); caja.addEventListener('pointermove', lleva); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) caja.addEventListener(k, deja);

  /* ---------- reloj: solo dibuja si se ve ---------- */
  let raf = 0, ult = 0, visible = false, dpr = 1, lento = 0, previo = 0, nc = 0, fin = false;
  const mide = () => { const r = caja.getBoundingClientRect(); if (!r.width) return; const p = Math.min(devicePixelRatio || 1, innerWidth <= 1000 ? 1.5 : 2, 2000 / r.width) * dpr; R.setPixelRatio(1); R.setSize(Math.round(r.width * p), Math.round(r.height * p), false); tam.value.set(lienzo.width, lienzo.height); };
  const pinta = () => { R.clear(); R.render(E, cam); };
  function cuadro(ts) { raf = 0; if (!visible || document.hidden) { ult = 0; return; } raf = requestAnimationFrame(cuadro); /* en reposo solo se mueve la sombra: basta con la mitad de cuadros */ if (quietud > 1 && ts - previo < 30) return; previo = ts; const dt = ult ? Math.min(.05, (ts - ult) / 1000) : 1 / 60; if (ult && ++nc > 6) exige(ts - ult); if (fin) return; ult = ts; for (let r = dt; r > 0; r -= 1 / 120) mueve(Math.min(r, 1 / 120)); pinta(); }
  /* si el aparato no puede, se baja la nitidez, luego se quitan sombras y al final queda la foto: nunca una página trabada */
  function exige(ms) { const tope = quietud > 1 ? 64 : 36; lento = Math.max(0, lento + (ms > tope ? Math.min(9, ms / tope) : -1.5)); if (lento < 26) return; lento = 0; nc = 0; if (dpr > .6) { dpr *= .75; mide(); } else if (sol.castShadow) { sol.castShadow = false; } else if (ms > 90 && !window.__fuerza3d) { fin = true; para(); S.callaTodo(); S.aire(0); cancelAnimationFrame(raf); caja.classList.remove('viva'); rinde(); } }
  const despierta = () => { if (fin) return; quietud = 0; raf ||= requestAnimationFrame(cuadro); };
  new ResizeObserver(() => { mide(); if (!raf && !fin) pinta(); }).observe(caja); new IntersectionObserver(v => { visible = v[0].isIntersecting; if (visible) despierta(); else { para(); for (const id of [...activa.keys()]) suelta(id); acorde(false); manos.clear(); S.aire(0); } }).observe(caja);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { para(); for (const id of [...activa.keys()]) suelta(id); acorde(false); S.aire(0); } else if (visible) despierta(); });
  lienzo.addEventListener('webglcontextlost', () => caja.classList.remove('viva'));
  mide(); mueve(1 / 120); pinta(); caja.classList.add('viva');
  return { toca, para, pulsa: (id, midi) => { S.abre(); pulsa(id, botonDe(midi, dir > 0)); despierta(); }, suelta, set reposo(v) { reposo = mezcla(.07, .305, v); quietud = 0; }, golpe, salto: v => { e.x = e.m = reposo = v; th.x = th.v = e.v = alto.x = 0; mueve(1 / 120); pinta(); }, get estado() { return { e: e.x, th: th.x, alto: alto.x, dir, activas: activa.size, dpr, cancion: !!cancion, w: lienzo.width, bot: PB.filter(b => b.h > .5).length, gT: gT.x, yS: yS.x }; }, PB, cam, gA, T, E, R, sol };
};

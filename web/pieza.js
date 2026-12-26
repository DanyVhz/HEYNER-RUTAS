/* La tabla como objeto: tríplex de 6 mm con canto, pintura con grosor, luz de ventana y sombra en la pared.
   WebGL directo, sin librerías. Dibuja solo cuando algo cambia. Sin WebGL queda una imagen plana con zoom. */
const Pieza = (() => {
  const VS = `attribute vec3 p;attribute vec3 n;uniform mat3 R;uniform vec4 V;uniform vec2 E;uniform float D;uniform vec3 S;varying vec3 vn,vp,vo;
void main(){vo=p;vec3 q=R*p;vn=R*n;if(S.z>0.)q=vec3(q.xy-S.xy*(q.z+S.z),-S.z);vp=q;float w=(D-q.z)/D;gl_Position=vec4((q.xy*E*V.z+V.xy*w),-q.z*.1*w,w);}`;
  const FS = `precision highp float;varying vec3 vn,vp,vo;uniform sampler2D tT,tL,tM,tU,tV,tW;uniform float Q,K;uniform vec3 S,F,L;uniform vec4 H;uniform vec2 px;uniform mat3 R;uniform float D,A,G;
vec4 uso(vec2 u){return texture2D(tU,vec2(u.x,mix(H.z,1.,u.y)));}
/* Q: avance de la brocha. Antes de pasar se ve la pintura vieja; en el filo, mojada. */
float filo(vec2 u){float r=texture2D(tM,vec2(u.y*.9+.1,u.x*.08)).r*.16+sin(u.y*9.)*.025;return clamp((Q*1.45-u.x*.62-u.y*.5-r)*9.,0.,1.);}
vec3 tinta(vec2 u){return mix(texture2D(tV,u).rgb,texture2D(tT,u).rgb,filo(u));}float letra(vec2 u){return mix(texture2D(tW,u).r,texture2D(tL,u).r,filo(u));}
float alto(vec2 u){float l=letra(u);vec4 k=uso(u);float w=K*min(1.,k.r*(l>.5?1.15:1.));return mix(.43+l*.27+(k.b-.5)*.09,.16+texture2D(tM,u).r*.07,w);}
void main(){if(S.z>0.){gl_FragColor=vec4(0.,0.,0.,A);return;}
 vec2 u=vec2(vo.x+.5,(H.x-vo.y)/H.y);vec3 N=normalize(vn),c;float ro=.5,frente=step(.6,normalize(vo.z>-.001?vec3(0.,0.,1.):vec3(1.,0.,0.)).z);
 if(vo.z>-.0012){vec4 k=uso(u);float l=letra(u),w=K*min(1.,k.r*(l>.5?1.15:1.)),mo=filo(u);mo=mo*(1.-mo)*4.*step(Q,.999);c=tinta(u)*(1.+(k.b-.5)*.17);c=mix(c,texture2D(tM,u).rgb*.82,w)*mix(1.,.72+.28*k.g,.35+.65*K)*(1.-mo*.12);ro=mix(mix(.3,.42,K),.85,w)-mo*.12;
  float h=alto(u),a=alto(u+vec2(px.x,0.))-h,b=alto(u+vec2(0.,px.y))-h;N=normalize(N+R*vec3(-a,b,0.)*1.7);}
 else if(vo.z<-G+.0008){c=texture2D(tM,vec2(1.-u.x,u.y)).rgb*.8;ro=.9;}
 else{float z=-vo.z/G;c=z<.36||z>.66?vec3(.70,.54,.36):vec3(.44,.31,.2);float m=texture2D(tM,vec2(vo.x*3.+vo.y*2.1,vo.z*9.+vo.y)).r;c*=.7+m*.5;c=mix(c,F,mix(1.,.0,K)*.85+(1.-mix(1.,.0,K)*.85)*smoothstep(.62,.72,texture2D(tU,vec2(vo.x*.31+.3,vo.y*.37+.2)).b+.12));ro=.8;}
 c=pow(c,vec3(2.2));vec3 V=normalize(vec3(-vp.xy,D-vp.z)),Hh=normalize(L+V);float nl=max(0.,dot(N,L)),nh=max(0.,dot(N,Hh)),a2=ro*ro*ro*ro,d=nh*nh*(a2-1.)+1.,fr=.04+.96*pow(1.-max(0.,dot(V,Hh)),5.);
 float sp=a2/(3.14*d*d)*fr*nl*.9;vec3 cielo=mix(vec3(.30,.28,.26),vec3(.52,.56,.62),N.y*.5+.5),refl=vec3(.5,.52,.55)*(.02+.4*pow(1.-max(0.,dot(N,V)),4.))*(1.-ro);
 vec3 o=c*(vec3(.93,.85,.74)*nl+cielo*.8)+sp*vec3(1.1,1.,.88)+refl;o=o/(1.+o*.16);gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.);}`;
  const G = .0135, D = 3.6;
  const bz = (a, b, c, d) => Array.from({ length: 28 }, (_, i) => { const t = i / 28, m = 1 - t; return [0, 1].map(k => m ** 3 * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t ** 3 * d[k]); });
  const contorno = aux => { const r = 9, y = aux ? 0 : 262, f = aux ? 1000 : 1262; return [[r, y], ...(aux ? [] : [...bz([262, 262], [262, 262], [268, 0], [500, 0]), ...bz([500, 0], [732, 0], [738, 262], [738, 262]), [738, 262]]), [1000 - r, y], [1000, y + r], [1000, f - r], [1000 - r, f], [r, f], [0, f - r], [0, y + r]]; };
  /** Malla: cara, bisel, canto y reverso. Unidades: 1 = ancho de la tabla, centrada. */
  function malla(aux) {
    const H = aux ? 1 : 1.262, P = contorno(aux).map(([x, y]) => [x / 1000 - .5, H / 2 - y / 1000]), n = P.length, v = [], sombra = [], cy = H / 2 - (aux ? .5 : .72), b = .0016;
    const N = P.map((_, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const pon = (p, z, m) => v.push(p[0], p[1], z, ...m), q = (a, b1, c, d) => { [a, b1, c, a, c, d].forEach(o => pon(...o)); }, F = [0, 0, 1], T = [0, 0, -1];
    P.forEach((p, i) => { const j = (i + 1) % n, r = P[j], a = N[i], c = N[j], pi = [p[0] - a[0] * b, p[1] - a[1] * b], ri = [r[0] - c[0] * b, r[1] - c[1] * b], A = [...a, 0], C = [...c, 0];
      pon([0, cy], 0, F); pon(ri, 0, F); pon(pi, 0, F); q([pi, 0, F], [ri, 0, F], [r, -b, C], [p, -b, A]); q([p, -b, A], [r, -b, C], [r, -G, C], [p, -G, A]); pon([0, cy], -G, T); pon(p, -G, T); pon(r, -G, T);
      sombra.push(0, cy, 0, ...F, ...r, 0, ...F, ...p, 0, ...F); });
    return { v: new Float32Array(v.concat(sombra)), n: v.length / 6, s: sombra.length / 6, H };
  }
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function crea(caja, { desc = 'Tabla de ruta', alto = .86, girar = true, tam = 1024 } = {}) {
    const cv = document.createElement('canvas'); cv.className = 'pieza3d'; cv.setAttribute('role', 'img'); caja.append(cv);
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    const e = { rx: -.03, ry: -.32, z: 1, x: 0, y: 0, q: 1, k: 1, lx: -.55, ly: .5 }, vel = { ry: 0 }; let d = null, H = 1.262, turno = 0, raf = 0, W = 0, h = 0, m, prog, U = {}, tx = {}, plano = null, lista = false, meta = null;
    const x2 = gl ? null : cv.getContext('2d');
    if (gl) {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
      const arma = () => { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog); for (const k of ['R', 'V', 'E', 'D', 'S', 'F', 'L', 'H', 'px', 'A', 'G', 'tT', 'tL', 'tM', 'tU', 'tV', 'tW', 'Q', 'K']) U[k] = gl.getUniformLocation(prog, k); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); ['p', 'n'].forEach((k, i) => { const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12); }); ['tT', 'tL', 'tM', 'tU', 'tV', 'tW'].forEach((k, i) => gl.uniform1i(U[k], i)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); m = null; tx = {}; };
      arma(); cv.addEventListener('webglcontextlost', q => { q.preventDefault(); lista = false; }); cv.addEventListener('webglcontextrestored', () => { arma(); d && api.poner(d); });
    }
    const aniso = gl && gl.getExtension('EXT_texture_filter_anisotropic');
    /* potencia de dos para poder usar mipmaps en WebGL 1 */
    const sube = (k, u, im, w, hh) => { let c = im; if (w) { c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').drawImage(im, 0, 0, w, hh); } gl.activeTexture(gl.TEXTURE0 + u); tx[k] ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); };
    const escala = () => { const f = Math.min(alto * 2 / H, alto * 2 * W / h / 1.06); return [f * h / W, f]; };
    function pinta() {
      raf = 0; if (!lista || !W) return;
      if (x2) { const f = escala()[1] * h / 2 * e.z, w = f, hh = f * H; x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, W, h); x2.translate(W / 2 + e.x * W / 2 - w / 2, h / 2 - e.y * h / 2 - hh / 2); x2.scale(w / 1000, w / 1000); const p = new Path2D(Tabla.silueta(d.formato)); x2.shadowColor = '#0007'; x2.shadowBlur = 24 * W / 900; x2.shadowOffsetX = 14 * W / 900; x2.shadowOffsetY = 14 * W / 900; x2.fill(p); x2.shadowColor = 'transparent'; x2.save(); x2.clip(p); x2.drawImage(plano, 0, 0, 1000, H * 1000); x2.restore(); return; }
      gl.viewport(0, 0, W, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const [a, b, c, s] = [Math.cos(e.ry), Math.sin(e.ry), Math.cos(e.rx), Math.sin(e.rx)];
      gl.uniformMatrix3fv(U.R, false, [a, s * b, -c * b, 0, c, s, b, -s * a, c * a]); gl.uniform4f(U.V, e.x, e.y, e.z, 0); gl.uniform2f(U.E, ...escala()); gl.uniform1f(U.D, D); gl.uniform1f(U.G, G); gl.uniform4f(U.H, H / 2, H, d.formato === 'auxiliar' ? .2076 : 0, 0); gl.uniform2f(U.px, 1.3 / tam, 1.3 / tam / H); gl.uniform3f(U.F, ...hex(d.fondo)); const l = Math.hypot(e.lx, e.ly, .67); gl.uniform3f(U.L, e.lx / l, e.ly / l, .67 / l); gl.uniform1f(U.Q, e.q); gl.uniform1f(U.K, e.k);
      /* sombra blanda: la silueta proyectada en la pared desde varios puntos de la ventana */
      const pared = .05 + .26 * Math.abs(b); gl.disable(gl.CULL_FACE); for (let i = 0; i < 30; i++) { const t = i * 2.4, r = Math.sqrt((i + .5) / 30) * .15; gl.uniform3f(U.S, e.lx * 1.12 + Math.cos(t) * r, e.ly + Math.sin(t) * r, pared); gl.uniform1f(U.A, .0165); gl.drawArrays(gl.TRIANGLES, m.n, m.s); } gl.enable(gl.CULL_FACE);
      gl.uniform3f(U.S, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, m.n);
    }
    const pide = () => { raf ||= requestAnimationFrame(pinta); };
    /* si los cuadros llegan tarde varias veces seguidas, se dibuja con menos puntos */
    let tope = 1.75, tarde = 0; const ritmo = d => { tarde = d > 42 ? tarde + 1 : 0; if (tarde > 3 && tope > .7) { tope = tope > 1.2 ? 1 : .7; tarde = 0; mide(); } };
    const mide = () => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, tope), w = Math.round(r.width * k), hh = Math.round(r.height * k); if (w && (w !== W || hh !== h)) { W = cv.width = w; h = cv.height = hh; pide(); } };
    new ResizeObserver(mide).observe(cv);
    /** Lleva la vista hacia un estado, con freno al final. */
    function va(n, dur = 700) { const ini = { ...e }, t0 = performance.now(), yo = meta = {}; vel.ry = 0; let ant = t0; if (quieto.matches || !dur) { Object.assign(e, n); meta = null; return pide(); } const paso = t => { if (meta !== yo) return; ritmo(t - ant); ant = t; const k = Math.min(1, Math.max(0, (t - t0) / dur)), q = 1 - (1 - k) ** 4; for (const c in n) e[c] = ini[c] + (n[c] - ini[c]) * q; pinta(); k < 1 ? requestAnimationFrame(paso) : meta = null; }; requestAnimationFrame(paso); }
    const quieta = () => quieto.matches, ata = (k, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, tx[k]); };
    let pinc = 0; const brocha = () => { const t0 = performance.now(), yo = ++pinc; let ant = t0; const p = t => { if (yo !== pinc) return; ritmo(t - ant); ant = t; e.q = Math.min(1, Math.max(0, (t - t0) / 900)); pinta(); if (e.q < 1) requestAnimationFrame(p); }; requestAnimationFrame(p); };
    /* la luz sigue al ratón: enseña el grueso de la pintura */
    if (gl && matchMedia('(hover: hover)').matches) caja.addEventListener('pointermove', q => { if (quieta()) return; const r = caja.getBoundingClientRect(); e.lx = -.55 + ((q.clientX - r.left) / r.width - .5) * .7; e.ly = .5 - ((q.clientY - r.top) / r.height - .5) * .5; pide(); }, { passive: true });
    const suelta = () => { const p = () => { if (meta || Math.abs(vel.ry) < .0006) return; e.ry += vel.ry; vel.ry *= .94; pinta(); requestAnimationFrame(p); }; if (!quieto.matches) requestAnimationFrame(p); };
    const gira = (dx, dy) => { meta = null; e.ry += dx; e.rx = Math.max(-.6, Math.min(.6, e.rx + dy)); vel.ry = dx; pide(); };
    if (girar) { let a = null; cv.style.touchAction = 'pan-y'; cv.onpointerdown = q => { a = [q.clientX, q.clientY]; cv.setPointerCapture(q.pointerId); vel.ry = 0; }; cv.onpointermove = q => { if (!a) return; if (api.libre) { e.x += (q.clientX - a[0]) / cv.clientWidth * 2; e.y -= (q.clientY - a[1]) / cv.clientHeight * 2; e.x = Math.max(-1, Math.min(1, e.x)); e.y = Math.max(-1, Math.min(1, e.y)); a = [q.clientX, q.clientY]; return pide(); } gira((q.clientX - a[0]) * .009, (q.clientY - a[1]) * .005); a = [q.clientX, q.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { if (a && !api.libre) suelta(); a = null; }; }
    const api = { cv, e, va, gira, suelta, pide, plana: !gl, get d() { return d; },
      /** Cambia el diseño. Si llegan varios seguidos, solo pinta el último. */
      async poner(nd) {
        const yo = ++turno; cv.setAttribute('aria-label', desc + ': ' + Tabla.texto(nd));
        if (x2) { const c = await Pintura.capas(nd, tam, e.k); if (yo !== turno) return; plano = c.color; }
        else { const [a, b, ma] = await Promise.all([Pintura.svg(nd, tam), Pintura.svg(nd, tam, true), Pintura.mapas()]); if (yo !== turno) return; if (!tx.tM) { sube('tM', 2, ma[0], 1024, 1024); sube('tU', 3, ma[1], 1024, 1024); } const antes = tx.tT && !quieta() && m?.f === nd.formato && lista; if (antes) { [tx.tV, tx.tT] = [tx.tT, tx.tV]; [tx.tW, tx.tL] = [tx.tL, tx.tW]; ata('tV', 4); ata('tW', 5); } sube('tT', 0, a, tam, tam); sube('tL', 1, b, tam, tam); if (!antes) { sube('tV', 4, a, 2, 2); sube('tW', 5, b, 2, 2); } e.q = antes ? 0 : 1; if (antes) brocha(); if (!m || m.f !== nd.formato) { m = malla(nd.formato === 'auxiliar'); m.f = nd.formato; gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); } }
        d = nd; H = nd.formato === 'auxiliar' ? 1 : 1.262; lista = true; mide(); pide(); cv.classList.add('ve'); return api;
      },
      /** Imagen para guardar: la tabla casi de frente, sobre la pared. */
      async foto(w = 1500, fondo, tal) { const g = [W, h, { ...e }]; W = cv.width = w; h = cv.height = Math.round(tal ? w * g[1] / g[0] : w * 1.2); Object.assign(e, tal ? { q: 1 } : { rx: -.02, ry: -.2, z: 1, x: 0, y: 0, q: 1 }); pinta(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = h; if (fondo) { const k = Math.max(W / fondo.width, h / fondo.height); x.drawImage(fondo, (W - fondo.width * k) / 2, (h - fondo.height * k) / 2, fondo.width * k, fondo.height * k); } x.drawImage(cv, 0, 0); W = cv.width = g[0]; h = cv.height = g[1]; Object.assign(e, g[2], { q: e.q }); pinta(); return c; } };
    return api;
  }
  return { crea };
})();

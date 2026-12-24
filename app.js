{
// ------------------------------------------------------------------ data
const T = {
  sora:    { name: 'Sora', n: 9, col: '#7fbfe8', ink: '#121214', spec: '9-speed, moved by a cable, about 255\u00a0g' },
  tiagra:  { name: 'Tiagra', n: 11, col: '#9dbd8b', ink: '#121214', spec: '11-speed, moved by a cable, 275\u00a0g' },
  '105':   { name: '105', n: 12, col: '#f5b81c', ink: '#121214', spec: '12-speed, moved by a cable, 249\u00a0g' },
  '105di2':{ name: '105 Di2', n: 12, col: '#a596e6', ink: '#121214', di2: 1, spec: '12-speed, moved by a motor, 302\u00a0g' },
  ultegra: { name: 'Ultegra Di2', n: 12, col: '#1f7f95', ink: '#ffffff', di2: 1, spec: '12-speed, moved by a motor, 262\u00a0g' },
  dura:    { name: 'Dura-Ace Di2', n: 12, col: '#e2452a', ink: '#ffffff', di2: 1, spec: '12-speed, same motor unit as Ultegra, 215\u00a0g' },
};
const KEYS = ['sora', 'tiagra', '105', '105di2', 'ultegra', 'dura'], $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { tier: '105di2', cog: 5, layers: 0, bike: false, sound: true };
const V3 = THREE.Vector3, M4 = THREE.Matrix4, v = a => new V3(a[0], a[1], a[2]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), s5 = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10));
const mul = (...m) => m.reduce((a, b) => a.clone().multiply(b)), tr = (x, y, z) => new M4().makeTranslation(x, y, z);
const rz = a => new M4().makeRotationZ(a), about = (p, ax, a) => mul(tr(p.x, p.y, p.z), new M4().makeRotationAxis(ax, a), tr(-p.x, -p.y, -p.z));
const basis = (o, x, y, z) => new M4().makeBasis(x, y, z).setPosition(o);

// ------------------------------------------------------------------ scene
const cv = $('stage'), gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: /shot/.test(location.hash) });
gl.outputEncoding = THREE.sRGBEncoding; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02;
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 10, 14000), orbit = new THREE.OrbitControls(cam, cv);
orbit.enableDamping = true; orbit.minDistance = 90; orbit.maxDistance = 9000; orbit.enablePan = true;
const sun = new THREE.DirectionalLight('#fff', .8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .5; scene.add(sun, sun.target);
const pm = new THREE.PMREMGenerator(gl), envs = {};
function studio(k) {                       // a small photo studio: coloured walls and soft boxes
  if (envs[k]) return envs[k];
  const s = new THREE.Scene(), c = new THREE.Color(T[k].col);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: c } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 c;void main(){float w=smoothstep(-.35,.55,-p.z);gl_FragColor=vec4(mix(c*.03+.025,c*.62,w),1.);}' })));
  for (const [x, y, z, w, h, i] of [[-.55, .95, .75, 30, 18, 5], [.95, .3, .55, 7, 60, 4.6], [-1, 0, .3, 5, 56, 3.6], [.2, -.95, .35, 48, 14, .9], [.1, .55, 1, 60, 12, 1.1], [.1, -.35, 1, 60, 14, .45], [0, .1, 1, 70, 60, .22]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z).normalize().multiplyScalar(36); m.lookAt(0, 0, 0); s.add(m);
  }
  return envs[k] = pm.fromScene(s, .012).texture;
}
// materials: fine blasting or paint flake, bright machined edges, optional lettering
const MATS = {};
function mat(name, color, metalness, roughness, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...color).convertLinearToSRGB().convertSRGBToLinear(), metalness, roughness, clearcoat: o.coat || 0, clearcoatRoughness: .08, envMapIntensity: .95 });
  m.customProgramCacheKey = () => name;          // each finish compiles its own shader
  m.userData.dec = { value: o.dec || null };
  m.onBeforeCompile = s => {
    s.uniforms.uDec = m.userData.dec; s.uniforms.uO = { value: K.dO.clone().addScaledVector(K.E3, o.up || 0) }; s.uniforms.uU = { value: K.dU }; s.uniforms.uW = { value: K.dV }; s.uniforms.uN = { value: K.O };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge;varying float vE;varying vec3 vP;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aEdge;vP=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vE;varying vec3 vP;varying vec3 vNo;uniform sampler2D uDec;uniform vec3 uO,uU,uW,uN;
float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float cell=${(o.cell || .24).toFixed(2)};vec3 q=floor(vP/cell);float near=clamp(1.5-length(fwidth(vP))/cell,0.,1.);
float ed=smoothstep(0.,1.,vE)*${(o.edge === undefined ? .6 : o.edge).toFixed(2)};
diffuseColor.rgb*=1.+${(o.grain || 0).toFixed(2)}*near*(hh(q)-.5);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6),ed);float dk=0.;
${o.dec ? 'if(dot(normalize(vNo),uN)>.45){vec3 r=vP-uO;vec2 u=vec2(dot(r,uU)+.5,dot(r,uW)+.5);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.))))dk=texture2D(uDec,u).r;}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(' + (o.ink || .72).toFixed(3) + '),dk);' : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,ed);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
normal=normalize(normal+${((o.grain || 0) * .16).toFixed(3)}*near*(1.-ed)*(vec3(hh(q+7.),hh(q+19.),hh(q+31.))-.5));`);
  };
  return MATS[name] = m;
}
const LOGO = {};                            // supplied logo artwork, white on black, 4:1
function logo(k) {
  const f = k.replace('di2', ''); if (LOGO[f]) return LOGO[f];
  const t = new THREE.TextureLoader().load(`logo-${f}.png`); t.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy()); return LOGO[f] = t;
}
function makeMats() {
  const lin = (r, g, b) => [r, g, b];
  mat('steel', lin(.56, .56, .57), 1, .28); mat('cog', lin(.5, .5, .515), 1, .3, { edge: .4 }); mat('chainI', lin(.36, .355, .34), 1, .27, { edge: .3 }); mat('chainO', lin(.56, .55, .53), 1, .22, { edge: .3 });
  mat('resin', lin(.012, .013, .015), 0, .42, { edge: .06 }); mat('rubber', lin(.011, .012, .013), 0, .5, { edge: 0 }); mat('alu', lin(.66, .665, .68), 1, .3, { grain: .2 }); mat('dark', lin(.15, .155, .165), 1, .36, { grain: .25 });
  mat('brass', lin(.86, .6, .24), 1, .24, { edge: .1 }); mat('gear', lin(.72, .73, .76), 1, .24, { edge: .2 }); mat('pcb', lin(.006, .042, .04), 0, .4, { coat: .6, edge: 0 }); mat('chip', lin(.006, .006, .008), 0, .35, { edge: .05 }); mat('gold', lin(1, .7, .3), 1, .22, { edge: 0 });
  mat('bolt', lin(.13, .13, .14), 1, .3); mat('silver', lin(.62, .62, .64), 1, .24); mat('accent', lin(1, .068, .012), 0, .4, { coat: .5, edge: 0 });
  mat('paint', lin(.5, .035, .018), .5, .36, { coat: 1, edge: 0 }); mat('rim', lin(.02, .02, .022), 0, .35, { coat: 1, edge: 0 }); mat('tyre', lin(.008, .008, .008), 0, .75, { edge: 0 }); mat('spoke', lin(.08, .08, .085), 1, .35, { edge: 0 }); mat('saddle', lin(.01, .01, .011), 0, .6, { edge: 0 }); mat('black', lin(.05, .051, .055), 1, .36, { coat: .2, edge: .3 });
  mat('led', lin(0, .02, .005), 0, 1, { edge: 0 }).emissive.set('#00ff50'); MATS.led.envMapIntensity = 0; MATS.led.emissiveIntensity = .75;
  const body = (k, c, r, coat, cage, cr, grain) => { mat(k + '.body', c, 1, r, { coat, grain }); mat(k + '.link', c, 1, r, { coat, grain, dec: logo(k), ink: k === 'sora' ? .03 : .72, up: k.startsWith('105') ? -2.2 : 0 }); mat(k + '.cage', cage, 1, cr, { edge: .35, coat: k === 'dura' ? 1 : 0 }); };
  body('sora', [.42, .43, .445], .38, .2, [.52, .52, .53], .3, .15); body('tiagra', [.105, .11, .122], .42, 0, [.36, .36, .38], .32, .35); body('105', [.04, .041, .045], .34, 1, [.055, .056, .06], .34, .2);
  body('105di2', [.04, .041, .045], .36, 1, [.055, .056, .06], .34, .2); body('ultegra', [.098, .101, .112], .46, 0, [.085, .088, .098], .4, .4); body('dura', [.018, .018, .021], .27, 1, [.026, .026, .03], .26, .15);
}
// ------------------------------------------------------------------ loading
const G = {}; let K = null, got = 0;
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
function geom(d) {
  const p = new Uint16Array(b64(d.p)), n = new Int8Array(b64(d.n)), f = d.w === 2 ? new Uint16Array(b64(d.f)) : new Uint32Array(b64(d.f)), P = new Float32Array(d.v * 3), N = new Float32Array(d.v * 3), E = new Float32Array(d.v);
  for (let i = 0; i < d.v; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = d.o[j] + p[i * 3 + j] * d.s; N[i * 3 + j] = n[i * 4 + j] / 127; } E[i] = n[i * 4 + 3] / 127; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(E, 1)); g.setIndex(new THREE.BufferAttribute(f, 1)); g.computeBoundingSphere(); return g;
}
async function load(file) {
  const r = await fetch(file); if (!r.ok) throw new Error(file + ' ' + r.status);
  const rd = r.body.getReader(), ch = []; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got += value.length; $('load').textContent = `Loading parts, ${(got / 1e6).toFixed(1)} MB`; }
  for (const d of JSON.parse(await new Blob(ch).text())) if (d.k) setup(d.k); else G[d.name] = geom(d);
}
// ------------------------------------------------------------------ motion: same geometry as the film
let FR, FRi, L0, P = 12.7;
const rp = N => P / (2 * Math.sin(Math.PI / N));
function setup(k) {
  K = {}; for (const q of ['E1', 'E2', 'E3', 'X', 'O', 'A', 'Bi', 'PK', 'G0', 'T0', 'STOP', 'SDIR', 'CLAMP']) K[q] = v(k[q]);
  Object.assign(K, { PSI0: k.PSI0, LL: k.LL, SEP: k.SEP, GZ: k.GZ, ZMID: k.ZMID, CASS: k.CASS, theta: k.theta, WX: k.WX, WW: k.WW, MX: k.MX });
  FR = basis(K.A, K.X, K.E3, K.O); FRi = FR.clone().invert(); L0 = link(K.PSI0);
  K.dO = pt(FR, 21, 0, 7); K.dU = K.X.clone().divideScalar(22); K.dV = K.E3.clone().divideScalar(5.5);
}
const pt = (m, x, y, z) => new V3(x, y, z).applyMatrix4(m), link = a => K.E1.clone().multiplyScalar(K.LL * Math.cos(a)).addScaledVector(K.E2, K.LL * Math.sin(a));
function psi(z) { const t = z - K.ZMID + L0.z, a = K.LL * K.E1.z, b = K.LL * K.E2.z, R = Math.hypot(a, b), ph = Math.atan2(b, a), c = Math.acos(clamp(t / R, -1, 1)); return ph < 0 ? ph + c : ph - c; }
function interp(x, X, Y) { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y[Y.length - 1]; }
function pose(z, th) { const s = psi(z), d = link(s).sub(L0), a = s - K.PSI0; return { a, outer: about(K.A, K.E3, a), inner: about(K.Bi, K.E3, a), knuckle: tr(d.x, d.y, d.z), cage: mul(tr(K.PK.x + d.x, K.PK.y + d.y, K.PK.z + d.z + K.GZ), rz(th)), base: new M4() }; }
const RING = { x: 410, y: -68, r: 101.1, z: -19.25 }, TP = rp(11), TAU = Math.PI * 2, mod = (a, b) => ((a % b) + b) % b;
function tang(a, ra, sa, b, rb, sb) { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), t = Math.atan2(dy, dx) + Math.asin(clamp((sa * ra - sb * rb) / l, -1, 1)), nx = Math.sin(t), ny = -Math.cos(t); return [{ x: a.x + nx * sa * ra, y: a.y + ny * sa * ra }, { x: b.x + nx * sb * rb, y: b.y + ny * sb * rb }]; }
const ang = (c, p) => Math.atan2(p.y - c.y, p.x - c.x);
function arc(a, b, s) { let d = mod((b - a) * s, TAU); if (d > 6) d -= TAU; const n = Math.max(3, Math.floor(Math.abs(d) * 14)), r = []; for (let i = 0; i < n; i++) r.push(a + s * d * i / (n - 1)); return r; }
function chain(n, z, th, ce, Th, g, t) {
  const [cogs, pi] = K.CASS[n], ix = cogs.map((_, i) => i), R = cogs.map(rp), rf = b => interp(ce(b), ix, R), O0 = { x: 0, y: 0 }, r0 = rf(0), r1 = rf(3);
  const [a1, a2] = tang(RING, RING.r, -1, t, TP, -1), [b1, b2] = tang(t, TP, -1, g, TP, 1), [c1, c2] = tang(g, TP, 1, O0, r0, -1), [d1, d2] = tang(O0, r1, -1, RING, RING.r, -1);
  const p = [], w = [], add = (x, y, zz, q) => { p.push([x, y, zz]); w.push(q); }, k = N => Math.sin(Math.PI / N) / (Math.PI / N), k11 = k(11), k50 = k(50);
  let ab = ang(RING, a1); for (let i = 0; i < 20; i++) { const a = ab + 1.5 * (1 - i / 20); add(RING.x + RING.r * Math.cos(a), RING.y + RING.r * Math.sin(a), RING.z, k50); }
  for (let i = 0; i <= 16; i++) { const s = i / 16; add(a1.x + (a2.x - a1.x) * s, a1.y + (a2.y - a1.y) * s, RING.z + (t.z - RING.z) * s, 1); }
  arc(ang(t, a2), ang(t, b1), -1).slice(1).forEach(a => add(t.x + TP * Math.cos(a), t.y + TP * Math.sin(a), t.z, k11)); add(b2.x, b2.y, g.z, 1);
  arc(ang(g, b2), ang(g, c1), 1).slice(1).forEach(a => add(g.x + TP * Math.cos(a), g.y + TP * Math.sin(a), g.z, k11));
  const z0 = -pi * ce(0); for (let i = 1; i <= 6; i++) { const s = i / 6; add(c1.x + (c2.x - c1.x) * s, c1.y + (c2.y - c1.y) * s, g.z + (z0 - g.z) * s * s * (3 - 2 * s), 1); }
  const A = arc(ang(O0, c2), ang(O0, d1), -1), i0 = p.length - 1; for (let i = 1; i < A.length; i++) { const b = A[0] - A[i], r = rf(b), N = interp(ce(b), ix, cogs); add(r * Math.cos(A[i]), r * Math.sin(A[i]), -pi * ce(b), k(N)); }
  const i1 = p.length - 1, ze = p[i1][2]; for (let i = 1; i <= 16; i++) { const s = i / 16; add(d1.x + (d2.x - d1.x) * s, d1.y + (d2.y - d1.y) * s, ze + (RING.z - ze) * s, 1); }
  ab = ang(RING, d2); for (let i = 1; i < 20; i++) { const a = ab - 1.5 * i / 19; add(RING.x + RING.r * Math.cos(a), RING.y + RING.r * Math.sin(a), RING.z, k50); }
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]) * w[i]);
  const mid = A[0] - 1.15, cm = ce(A[0] - mid), lo = Math.floor(cm + 1e-6), fr = cm - lo, An = A.map(a => -a), Lw = L.slice(i0, i1 + 1);
  const anch = c => { const st = TAU / cogs[c], q = Math.round((mid - Th) / st); return [interp(-(Th + q * st), An, Lw), q]; };
  let [s0, k0] = anch(lo); if (fr > 1e-3) { const [s1, q1] = anch(Math.min(lo + 1, n - 1)); s0 += (mod(s1 - s0 + P / 2, P) - P / 2) * fr; if (fr > .5) k0 = q1; }
  const m0 = Math.ceil(-s0 / P), m1 = Math.floor((L[L.length - 1] - s0) / P), pins = []; let j = 1;
  for (let m = m0; m <= m1; m++) { const s = s0 + m * P; while (j < L.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / Math.max(L[j] - L[j - 1], 1e-9), a = p[j - 1], b = p[j]; pins.push({ id: k0 - m, x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f }); }
  return pins;
}
const near = (pins, c, dx) => { let b = null, m = 1e9; for (const q of pins) { const d = Math.hypot(q.x - c.x - dx, q.y - c.y) + Math.abs(q.z - c.z) * .2; if (d < m) { m = d; b = q; } } return b; };

// ------------------------------------------------------------------ building one derailleur
const root = new THREE.Group(), bikeG = new THREE.Group(); scene.add(root, bikeG); let parts = [], tubes = {}, inst = null, fixed = {};
function part(geo, m, grp, layer, local) { if (!G[geo]) return null; const o = new THREE.Mesh(G[geo], MATS[m]); o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = true; root.add(o); const r = { o, grp, layer, local: local || null }; parts.push(r); return r; }
function tube(name, m) { const o = new THREE.Mesh(new THREE.BufferGeometry(), MATS[m]); o.castShadow = o.receiveShadow = true; root.add(o); tubes[name] = o; return o; }
function setTube(o, pts, r, seg = 40, rad = 8) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rad); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); o.geometry.dispose(); o.geometry = g; }
function build() {
  for (const r of parts) root.remove(r.o); for (const k in tubes) { root.remove(tubes[k]); tubes[k].geometry.dispose(); } parts = []; tubes = {}; fixed = {};
  const k = S.tier, t = T[k], di = t.di2, cg = ['105di2'].includes(k) ? '105' : k, kn = k === '105di2' ? '105' : k, b = k + '.body', up = ['ultegra', 'dura'].includes(k), lp = (m) => mul(FR, m);
  part(k + '.outer', k + '.link', 'outer', 'outer'); part(k === 'dura' ? 'pins.hollow' : 'pins', di || k === '105' ? 'bolt' : 'silver', 'outer', 'outer'); part('inner', 'dark', 'inner', 'inner'); part('inner.pins', 'steel', 'inner', 'inner');
  part(kn + '.knuckle', b, 'knuckle', 'knuckle'); part((up ? 'dura' : '105') + '.kbolt', 'bolt', 'knuckle', 'knuckle');
  part(cg + '.cage.o', k + '.cage', 'cage', 'cageo'); part(cg + '.cage.i', k === 'dura' ? 'rim' : 'steel', 'cage', 'cagei'); part(up ? 'cage.bolts.h' : 'cage.bolts', di || k === '105' ? 'bolt' : 'silver', 'cage', 'cageo');
  fixed.g = part('pulley', 'resin', 'cage', 'pulley'); fixed.gb = part('bearing', 'steel', 'cage', 'pulley'); fixed.t = part('pulley', 'resin', 'cage', 'pulley'); fixed.tb = part('bearing', 'steel', 'cage', 'pulley');
  if (di) {
    part('di2.tub', b, 'base', 'base'); part((k === 'dura' ? 'dura' : '105') + '.mount', 'bolt', 'base', 'base'); part(k + '.cover', b, 'base', 'cover'); part('button', 'resin', 'base', 'cover'); fixed.led = part('dot', 'led', 'base', 'cover', lp(tr(-23.5, -4.5, 20.2)));
    part('pcb', 'pcb', 'base', 'pcb'); part('chips', 'chip', 'base', 'pcb'); part('pads', 'gold', 'base', 'pcb'); part('motor', 'alu', 'base', 'motor');
    fixed.worm = part('worm', 'brass', 'base', 'motor'); fixed.spur = part('spur', 'brass', 'base', 'gears'); fixed.pin = part('pinion', 'gear', 'base', 'gears'); fixed.wheel = part('wheel', 'gear', 'base', 'base'); part('shaft', 'steel', 'base', 'base', lp(basis(new V3(), new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0))));
    tube('wire', 'rubber');
  } else {
    part(k + '.base', b, 'base', 'base'); part((k === 'sora' ? 'sora' : '105') + '.mount', k === 'sora' ? 'silver' : 'bolt', 'base', 'base'); part('screws', 'steel', 'base', 'base'); part('barrel', k === 'sora' ? 'resin' : 'bolt', 'base', 'cable'); part('clamp', 'silver', 'outer', 'cable');
    tube('housing', 'rubber'); tube('cable', 'accent'); tube('spring', 'accent');
  }
  fixed.cass = part('cass' + t.n, 'cog', 'cass', 'cass'); fixed.hub = part('hub' + t.n, 'dark', 'cass', 'cass'); part('axle', 'silver', 'base', 'cass'); part('hanger', 'alu', 'base', 'cass'); fixed.ring = part('ring50', 'dark', 'base', 'cass');
  if (!inst && G['chain.i']) inst = ['i', 'o'].map(x => { const m = new THREE.InstancedMesh(G['chain.' + x], MATS[x === 'i' ? 'chainI' : 'chainO'], 80); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; });
  routed = cabled = ''; const e = studio(k); scene.environment = e;
}
let B = null, routed = '', cabled = '';
function buildBike() {
  if (B || !G['bike.frame']) return; B = {}; const a = (g, m, mt) => { const o = new THREE.Mesh(G[g], MATS[m]); o.matrixAutoUpdate = false; if (mt) o.matrix.copy(mt); o.castShadow = o.receiveShadow = true; bikeG.add(o); return o; };
  for (const [g, m] of [['bike.frame', 'paint'], ['bike.fork', 'paint'], ['bike.post', 'black'], ['bike.stem', 'black'], ['bike.saddle', 'saddle'], ['bike.rails', 'spoke'], ['bike.bar', 'saddle'], ['bike.hoods', 'saddle'], ['bike.levers', 'black'], ['fd.body', 'black']]) a(g, m);
  a('fd.cage', 'black', tr(RING.x, RING.y, RING.z)); B.w = [0, 985].map(x => ({ x, m: [['rim', 'rim'], ['tyre', 'tyre'], ['spokes', 'spoke'], ['hub', 'black']].map(([g, m]) => a('wheel.' + g, m)), r: a('wheel.rotor', 'steel') })); B.cr = a('crank', 'black'); B.p = [a('pedal', 'black'), a('pedal', 'black')];
}
// ------------------------------------------------------------------ state over time
let time = 0, Th = 0, ev = [], from = 5, layer = 0, bikeMix = 0;
function cogAt(t, chainSide) { let c = from; for (const e of ev) { const x = t - e.t - (chainSide ? .08 : 0); if (x <= 0) continue; const D = chainSide ? .11 : e.di ? .15 : .16, u = x / D; c += e.d * (s5(u) + (chainSide || e.di || u < .7 ? 0 : .07 * Math.exp(-(x - D * .7) * 22) * Math.sin((x - D * .7) * 42))); } return c; }
const W0 = 4;                                    // wheel speed, rad/s
const LAYERS = { cover: [0, 104], pcb: [.16, 80], gears: [.32, 57], motor: [.48, 34], outer: [.64, 18], cageo: [.8, 26], cagei: [.8, -26] }, LMECH = { outer: [0, 62], cable: [.30, 34], cageo: [.62, 30], cagei: [.62, -30], inner: [.45, -20] };
const NOTES = {
  di2: [['Shell', 'cover', [-15, 6, 23], 1, -.3], ['Wireless board', 'pcb', [-15, -11, 16], 1, .6], ['Reduction gears', 'gears', [-13, -1, 13], -1.2, -.5], ['Motor and worm', 'motor', [-18, 3, -2], -2.6, -.3], ['Outer link', 'outer', [36, 4, 6], 1.3, -.7], ['Inner link', 'inner', [15, -8, -18], -2, .9], ['Cage', 'cageo', null, 1.5, .5]],
  mech: [['Outer link', 'outer', [21, 6, 8], 1, -.7], ['Cable pulls the link in', 'cable', [8, -15, 1], 3.2, 1.5], ['Spring pushes it back', 'spring', [1, -5, 7], -2.8, -.5], ['Inner link', 'inner', [30, -8, -18], -2, 1.6], ['Cage keeps the chain tight', 'cageo', null, 1.4, .5]],
};
function offs(l) { const q = (T[S.tier].di2 ? LAYERS : LMECH)[l]; return q ? q[1] * s5((layer - q[0]) / .24) : 0; }
function frame(dt) {
  time += dt; const t = T[S.tier], [cogs, pi] = K.CASS[t.n]; Th -= calm ? 0 : W0 * dt;
  while (ev.length && time - ev[0].t > 3) from += ev.shift().d;
  layer += (S.layers - layer) * (1 - Math.exp(-dt * 9)); const c = cogAt(time), z = -pi * c, th = interp(clamp(z, -pi * (t.n - 1), 0), ...K.theta[t.n]), po = pose(z, th);
  const w = calm ? 1e6 : W0, ce = b => clamp(cogAt(time - b / w, 1), 0, t.n - 1), g = K.G0.clone().applyMatrix4(po.cage), tt = K.T0.clone().applyMatrix4(po.cage), pins = chain(t.n, z, th, ce, Th, g, tt), E = {};
  for (const l of ['cover', 'pcb', 'gears', 'motor', 'outer', 'cable', 'inner', 'cageo', 'cagei', 'pulley', 'base', 'knuckle', 'cass']) { const d = offs(l), dir = l.startsWith('cage') ? new V3(0, 0, 1) : K.O; E[l] = tr(dir.x * d, dir.y * d, dir.z * d); }
  po.cass = rz(Th);
  const qg = near(pins, g, TP), qt = near(pins, tt, -TP), spin = (q, c0, o) => mul(tr(o.x, o.y, o.z), rz(Math.atan2(q.y - c0.y, q.x - c0.x) - th));
  fixed.g.local = fixed.gb.local = spin(qg, g, K.G0); fixed.t.local = fixed.tb.local = spin(qt, tt, K.T0);
  if (t.di2) {
    const wo = 20 * po.a, ay = basis(new V3(0, K.WW, 0), new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0));
    fixed.worm.local = mul(FR, tr(K.WX, K.WW, 0), rz(wo), tr(-K.WX, -K.WW, 0), FRi); fixed.spur.local = mul(FR, tr(K.WX, K.WW, 11.4), rz(wo)); fixed.pin.local = mul(FR, tr(K.MX, K.WW + 3.2, 11.4), rz(-wo * 19 / 9 + .165)); fixed.wheel.local = mul(FR, ay, rz(-po.a + .05));
    const open = layer > .02; for (const r of parts) if (['pcb', 'gears', 'motor'].includes(r.layer) || r === fixed.wheel) r.o.visible = open;
    const alt = G[S.tier + '.outer2']; if (alt) parts[0].o.geometry = open ? alt : G[S.tier + '.outer'];
  }
  // chainring angle from the chain, then the static ring
  let kq = null, m = 1e9; for (const q of pins) { const d = Math.abs(q.x - RING.x) + (q.y > -60 ? 0 : 1e4); if (d < m) { m = d; kq = q; } } const cr = Math.atan2(kq.y - RING.y, kq.x - RING.x) - kq.id * TAU / 50, CR = mul(tr(RING.x, RING.y, RING.z), rz(cr)); fixed.ring.local = CR;
  const bare = layer > .04; if (inst) inst.forEach(o => o.visible = !bare);
  for (const r of parts) { if (r.layer === 'cass') r.o.visible = !bare; const e = E[r.layer] || E.base; r.o.matrix.copy(mul(e, po[r.grp], r.local || new M4())); }
  // cable, spring, wires; on a phone the housing leaves to the side, clear of the title
  const slim = cam.aspect < .95;
  if (!t.di2) {
    const cb = E.cable, S0 = K.STOP.clone().applyMatrix4(FR).applyMatrix4(cb), d = K.SDIR.clone().transformDirection(FR), Q = new V3(K.CLAMP.x, K.CLAMP.y + 1, K.CLAMP.z).applyMatrix4(FR).applyMatrix4(po.outer).applyMatrix4(cb), u = Q.clone().sub(S0).normalize();
    const ck = [S.tier, po.a.toFixed(4), offs('cable').toFixed(2), offs('outer').toFixed(2)].join(), moved = ck !== cabled; cabled = ck;
    if (moved) setTube(tubes.cable, [S0.clone().addScaledVector(d, 6), S0, S0.clone().lerp(Q, .5), Q, Q.clone().addScaledVector(u, 12)], .85, 20, 8);
    const sp = tubes.spring; sp.visible = offs('outer') > 9;
    if (sp.visible && moved) { const c0 = pt(FR, -.5, -.5, .5), pts = [], a = po.a, r = 7.7 * (1 - .12 * a), f = (an, y) => c0.clone().addScaledVector(K.X, Math.cos(an) * r).addScaledVector(K.O, Math.sin(an) * r).addScaledVector(K.E3, y), n = 60, dir = K.X.clone().multiplyScalar(Math.cos(a)).addScaledVector(K.O, Math.sin(a)); for (let i = 0; i <= n; i++) pts.push(f(Math.PI / 2 + i / n * (5 * TAU + a), -6.2 + 12.4 * i / n)); pts.unshift(pts[0].clone().addScaledVector(K.X, -9)); pts.push(pts[pts.length - 1].clone().addScaledVector(dir, 13)); setTube(sp, pts, .95, 220, 7); }
    const key = S.tier + S.bike + slim + offs('cable').toFixed(1); if (routed !== key) { routed = key; const h = S0.clone().addScaledVector(d, 8), a = (x, y, zz) => h.clone().add(new V3(x, y, zz)); setTube(tubes.housing, S.bike ? [h, h.clone().addScaledVector(d, 9), a(-32, 8, 6), a(-40, 34, 12), a(-14, 66, 20), new V3(-8, 36, 19), new V3(22, 40, 7)] : [h, h.clone().addScaledVector(d, 9), a(-32, 6, 1), a(-46, 22, 2), ...(slim ? [a(-62, 62, 0), a(-110, 98, -3), a(-420, 112, -5)] : [a(-54, 62, 0), a(-50, 140, -3), a(-36, 420, -5)])], 2.1, 70, 12); }
  } else { const key = S.tier + S.bike + slim; if (routed !== key) { routed = key; const h = pt(FR, -27, 3, -4), a = (x, y, zz) => h.clone().add(new V3(x, y, zz)); setTube(tubes.wire, S.bike ? [h, a(-8, 8, -1), a(-6, 26, 2), new V3(-30, 14, 10), new V3(14, 20, 8)] : [h, a(-8, 7, -2), a(-14, 24, -4), ...(slim ? [a(-28, 52, -6), a(-90, 78, -8), a(-420, 90, -8)] : [a(-14, 60, -6), a(-8, 140, -8), a(4, 420, -8)])], 1.3, 60, 8); } }
  // chain
  if (inst) { const n = [0, 0], X = new V3(), Y = new V3(), Z = new V3(), mm = new M4(); for (let i = 0; i + 1 < pins.length; i++) { const p = pins[i], q = pins[i + 1], j = mod(p.id, 2); if (n[j] >= 80) continue; X.set(q.x - p.x, q.y - p.y, q.z - p.z).normalize(); Y.set(0, 0, 1).cross(X).normalize(); Z.crossVectors(X, Y); mm.makeBasis(X, Y, Z).setPosition((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); inst[j].setMatrixAt(n[j]++, mm); } inst.forEach((o, j) => { o.count = n[j]; o.instanceMatrix.needsUpdate = true; }); }
  bikeG.visible = S.bike && !!B; if (bikeG.visible) {
    for (const q of B.w) { const W = mul(tr(q.x, 0, -65), rz(Th)); q.m.forEach(o => o.matrix.copy(W)); q.r.matrix.copy(mul(tr(q.x, 0, -109), rz(Th))); } B.cr.matrix.copy(CR);
    const a = new V3(172.5, 0, 0).applyMatrix4(CR), b = new V3(-172.5, 0, 0).applyMatrix4(CR); B.p[0].matrix.copy(tr(a.x, a.y, a.z + 27)); B.p[1].matrix.copy(mul(tr(b.x, b.y, b.z - 118), new M4().makeRotationY(Math.PI)));
  }
  chainSound(dt, cogs, cogAt(time, 1));
  notes(E, po);
}
function notes(E, po) {
  const el = $('lines'); if (layer < .03) { if (el.firstChild) el.textContent = ''; return; } const w = innerWidth, h = view.h, sc = clamp(w / 1100, .45, 1); let out = '';
  for (const [full, l, p, dx, dy] of NOTES[T[S.tier].di2 ? 'di2' : 'mech']) {
    const txt = w < 760 ? full.split(/ (?:pulls|pushes|keeps|and) /)[0] : full;
    const key = l === 'spring' ? 'outer' : l === 'inner' ? (T[S.tier].di2 ? 'outer' : 'inner') : l, al = clamp((Math.abs(offs(key)) / Math.abs(((T[S.tier].di2 ? LAYERS : LMECH)[key] || [0, 1])[1]) - .35) / .4); if (al <= 0) continue;
    let q = p ? pt(FR, ...p) : K.T0.clone().add(new V3(0, 14, 7)).applyMatrix4(po.cage); if (p && ['outer', 'inner', 'cable'].includes(l)) q.applyMatrix4(l === 'cable' ? new M4() : po[l]); if (E[l]) q.applyMatrix4(E[l]); q.project(cam); if (q.z > 1) continue;
    const x = (q.x * .5 + .5) * w, y = (-q.y * .5 + .5) * h, L = 74 * sc * al, ex = x + dx * L, ey = y + dy * 46 * sc, kx = x + Math.sign(dx) * Math.min(Math.abs(dy) * 46 * sc, Math.abs(dx) * L * .8), end = dx > 0, tw = txt.length * 7.8, tx = end ? Math.min(ex + 8, w - tw - 10) : Math.max(ex - 8, tw + 10);
    out += `<g opacity="${al.toFixed(2)}"><path d="M${x.toFixed(1)} ${y.toFixed(1)}L${kx.toFixed(1)} ${ey.toFixed(1)}L${(end ? tx - 8 : tx + 8).toFixed(1)} ${ey.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/><text x="${tx.toFixed(1)}" y="${(ey + 5).toFixed(1)}" text-anchor="${end ? 'start' : 'end'}">${txt}</text></g>`;
  } el.innerHTML = out;
}
// ------------------------------------------------------------------ camera
const view = { h: innerHeight }; let move = null;
const VIEW = () => { const narrow = cam.aspect < .95 ? 1.55 : cam.aspect < 1.35 ? 1.18 : 1; return S.bike ? narrow > 1.5 ? { p: [420, 420, 3350 * 1.7 / cam.aspect * .74], t: [492, 235, -60] } : { p: [330, 330, 3050 * (cam.aspect < 1.7 ? 1.7 / cam.aspect : 1)], t: [492, 90, -60] } : S.layers > .05 ? { p: [-26 - 300 * narrow, 20, 26 + 270 * narrow], t: [-26, -34, 26] } : narrow > 1.5 ? { p: [-126, -14, 700], t: [-6, -40, -10] } : { p: [-126, -46, 430 * narrow], t: [-4, -68, -10] }; };
let live = false, touched = false;                // no camera moves until the first pose is set
function go(ms = 900) { if (!live) return; touched = false; const q = VIEW(); move = { t: 0, d: calm ? 1 : ms, p0: cam.position.clone(), g0: orbit.target.clone(), p1: v(q.p), g1: v(q.t) }; }
orbit.addEventListener('start', () => { move = null; touched = true; });
function size() { const w = Math.max(innerWidth, 1), h = Math.max(innerHeight, $('dock').offsetHeight + 80), k = $('dock').offsetHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); cv.style.height = $('lines').style.height = h - k + 'px'; $('word').style.bottom = k + 'px'; gl.setSize(w, h - k, false); view.h = h - k; cam.aspect = w / (h - k); cam.updateProjectionMatrix(); }
// ------------------------------------------------------------------ sound
// Recorded sound (all CC0, from the FSD50K / Freesound collection): a real bike on a stand with the
// cranks turned by hand (yurkobb 274480), real gear changes (ChemiCatz 267908, 13GPanska_Lakota_Jan
// 378367) and a small lens motor for the electronic tiers (MarzipanKittens 215156).
const FILES = { chain: ['chain.mp3'], cable: ['shift-cable-1.wav', 'shift-cable-2.wav', 'shift-cable-3.wav'], motor: ['shift-motor-1.wav', 'shift-motor-2.wav'] };
const LOOP = 9;                                    // seconds; the file runs half a second past the loop point
let ac = null, bus = null, raw = null, turn = 0, busy = 0;
function fetchSound() { raw = raw || Promise.all(Object.entries(FILES).map(async ([k, l]) => [k, await Promise.all(l.map(f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); })))])).catch(e => { raw = null; throw e; }); return raw; }
async function graph() {                           // decode once, then let the chain loop run for good
  const B = {}; for (const [k, l] of await fetchSound()) B[k] = await Promise.all(l.map(b => ac.decodeAudioData(b.slice(0))));
  const run = ac.createGain(), far = ac.createBiquadFilter(), src = ac.createBufferSource(); run.gain.value = 0; far.type = 'lowpass'; far.frequency.value = 14000;
  src.buffer = B.chain[0]; src.loop = true; src.loopStart = .15; src.loopEnd = .15 + LOOP; src.connect(far).connect(run).connect(ac.destination); src.start(0, .15 + Math.random() * 8);
  return { B, run, far, src };
}
let making = null;
function wake() {                                  // browsers allow sound only after a tap or a key
  if (!S.sound) { if (bus) bus.run.gain.setTargetAtTime(0, ac.currentTime, .05); return; }
  try { ac = ac || new (self.AudioContext || self.webkitAudioContext)(); if (ac.state !== 'running' && !document.hidden) ac.resume(); } catch (e) { return; }
  if (!bus && !making) making = graph().then(b => { bus = b; }).catch(e => { making = null; console.warn('sound', e); });
}
for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, wake, { passive: true });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : S.sound && ac.resume(); });
function chainSound(dt, cogs, c) {
  if (!bus || ac.state !== 'running') return; const t = ac.currentTime, teeth = interp(c, cogs.map((_, i) => i), cogs);
  const d = cam.position.distanceTo(orbit.target), near = clamp(430 / Math.max(d, 200), .32, 1.35), open = 1 - .8 * s5(layer * 4);
  busy *= Math.exp(-dt * 5); if (Math.abs(c - Math.round(c)) > .02) busy = 1;       // the chain works harder while it climbs
  bus.run.gain.setTargetAtTime(S.sound && !calm ? .8 * near * open * (1 + .35 * busy) : 0, t, .12);
  bus.src.playbackRate.setTargetAtTime(clamp((teeth / 18) ** .22, .88, 1.16), t, .1);  // bigger cog, faster chain
  bus.far.frequency.setTargetAtTime(clamp(14000 * near, 4500, 14000), t, .12);
}
function click(di) {
  if (!S.sound) return; wake(); if (!bus) return; const l = bus.B[di ? 'motor' : 'cable'], s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = l[turn++ % l.length]; s.playbackRate.value = .97 + Math.random() * .06; g.gain.value = .8; s.connect(g).connect(ac.destination); s.start();
}
// ------------------------------------------------------------------ controls
function fitWord() {                              // the tier name fills 88% of the width, whatever font arrives
  const b = $('word').firstChild; b.style.fontSize = '100px'; const w = b.getBoundingClientRect().width || 1; b.style.fontSize = Math.min(88 * innerWidth / w, view.h * .62) + 'px';
}
function show() {
  const t = T[S.tier], c = K.CASS[t.n][0]; document.documentElement.style.setProperty('--bg', S.bike ? '#e9e3d6' : t.col); document.documentElement.style.setProperty('--ink', S.bike ? '#121214' : t.ink); $('name').textContent = t.name; $('spec').textContent = t.spec; $('word').firstChild.textContent = t.name.replace(' Di2', '').toUpperCase(); $('word').firstChild.style.opacity = S.bike ? 0 : .36; fitWord();
  $('teeth').textContent = c[S.cog] + ' teeth'; $('pos').textContent = `Cog ${S.cog + 1} of ${t.n}`; $('down').disabled = S.cog === 0; $('up').disabled = S.cog === t.n - 1; $('bike').setAttribute('aria-pressed', S.bike); $('snd').setAttribute('aria-pressed', S.sound); $('pct').textContent = Math.round(S.layers * 100) + '%';
  document.querySelectorAll('#tiers button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === S.tier));
}
function shift(d) { const n = T[S.tier].n, c = clamp(S.cog + d, 0, n - 1); if (c === S.cog) return; ev.push({ t: time, d: c - S.cog, di: T[S.tier].di2 }); S.cog = c; click(T[S.tier].di2); show(); }
let want = '';                              // a tier tapped before its parts arrived
function pick(k) { if (k !== S.tier && !G[k + '.outer']) { want = k; document.querySelectorAll('#tiers button').forEach(b => b.toggleAttribute('data-wait', b.dataset.k === k)); return; } want = ''; document.querySelectorAll('[data-wait]').forEach(b => b.removeAttribute('data-wait')); if (k === S.tier) return; const f = S.cog / (T[S.tier].n - 1); S.tier = k; S.cog = Math.round(f * (T[k].n - 1)); from = S.cog; ev = []; build(); show(); }
$('tiers').innerHTML = KEYS.map((k, i) => `<button role="radio" data-k="${k}" id="t-${k}"><i style="height:${10 + i * 7}px;background:${T[k].col}"></i>${T[k].name}</button>`).join('');
$('tiers').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); }; $('up').onclick = () => shift(1); $('down').onclick = () => shift(-1);
$('layers').oninput = e => { const was = S.layers > .05; S.layers = e.target.value / 100; if (S.layers > .05 !== was) { if (S.bike) S.bike = false; go(); } show(); };
$('bike').onclick = () => { if (!B) return; S.bike = !S.bike; if (S.bike) { S.layers = 0; $('layers').value = 0; } go(1500); show(); }; $('snd').onclick = () => { S.sound = !S.sound; wake(); show(); };
addEventListener('keydown', e => { if (e.target.type === 'range' && e.key.startsWith('Arrow')) return; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); shift(1); } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); shift(-1); } else if (KEYS[+e.key - 1]) pick(KEYS[+e.key - 1]); else if (e.key === 'b') $('bike').click(); });
function refit() { size(); fitWord(); if (live && !touched) go(1); }
addEventListener('resize', refit); const dockWatch = new ResizeObserver(refit); dockWatch.observe($('dock'));
cv.addEventListener('webglcontextrestored', () => { for (const k in envs) delete envs[k]; if (live) scene.environment = studio(S.tier); });
function draw() { sun.position.set(-260, 420, 420).multiplyScalar(S.bike ? 3 : 1).add(orbit.target); sun.target.position.copy(orbit.target); const q = S.bike ? 900 : 170, c = sun.shadow.camera; if (c.right !== q) { c.left = c.bottom = -q; c.right = c.top = q; c.near = 50; c.far = S.bike ? 4200 : 1400; c.updateProjectionMatrix(); sun.shadow.normalBias = S.bike ? 2 : .5; } gl.render(scene, cam); }
let last = 0;
function loop(n) {
  const dt = Math.min(.05, (n - last) / 1000 || 0); last = n;
  if (move) { move.t += dt * 1000; const u = s5(move.t / move.d), a = move.p0.clone().sub(move.g0), b = move.p1.clone().sub(move.g1), r = Math.exp(Math.log(a.length()) * (1 - u) + Math.log(b.length()) * u); orbit.target.lerpVectors(move.g0, move.g1, u); cam.position.copy(a.normalize().lerp(b.normalize(), u).normalize().multiplyScalar(r).add(orbit.target)); if (u >= 1) move = null; }
  orbit.update(); frame(dt); draw(); if (!self.HOLD) requestAnimationFrame(loop);
}
(async () => {
  try {
    size(); await Promise.all([load('core.json'), document.fonts ? Promise.race([document.fonts.load('700 40px Archivo').catch(() => 0), new Promise(q => setTimeout(q, 2500))]) : 0]); makeMats(); await load(`t-${S.tier}.json`);
    S.cog = 5; from = 5; build(); const q = VIEW(); cam.position.copy(v(q.p)); orbit.target.copy(v(q.t)); live = true; show(); $('load').hidden = true; $('load').style.display = 'none'; requestAnimationFrame(loop);
    fetchSound().catch(() => 0); await load('rest.json');
    const left = KEYS.filter(k => k !== S.tier); while (left.length) { const k = left.splice(Math.max(0, left.indexOf(want)), 1)[0]; await load(`t-${k}.json`); if (want === k) pick(k); }
    await load('bike.json'); buildBike(); $('bike').disabled = false; self.READY = 1;
  } catch (e) { $('load').style.display = ''; $('load').textContent = 'The parts did not load. Reload the page to try again.'; console.error(e); }
})();
self.APP = { S, bus: () => bus && { state: ac.state, gain: bus.run.gain.value, rate: bus.src.playbackRate.value, dur: bus.B.chain[0].duration }, ac: () => ac, go, show, build, frame, draw, cam, orbit, pick, shift, set: o => { Object.assign(S, o); layer = S.layers; } };
}

{
// ------------------------------------------------------------------ data
const T = {
  sora:    { name: 'Sora', n: 9, cs: '9', cass: 'cass9', col: '#7fbfe8', ink: '#121214', spec: '9-speed, moved by a cable, about 255\u00a0g' },
  tiagra:  { name: 'Tiagra', n: 11, cs: '11w', cass: 'cass11', col: '#9dbd8b', ink: '#121214', spec: '11-speed, moved by a cable, 275\u00a0g' },
  '105':   { name: '105', n: 12, cs: '12w', cass: 'cass12w', col: '#f5b81c', ink: '#121214', spec: '12-speed, moved by a cable, 249\u00a0g' },
  '105di2':{ name: '105 Di2', n: 12, cs: '12w', cass: 'cass12w', col: '#a596e6', ink: '#121214', di2: 1, spec: '12-speed, moved by a motor, 302\u00a0g' },
  ultegra: { name: 'Ultegra Di2', n: 12, cs: '12', cass: 'cass12', col: '#1f7f95', ink: '#ffffff', di2: 1, spec: '12-speed, moved by a motor, 262\u00a0g' },
  dura:    { name: 'Dura-Ace Di2', n: 12, cs: '12', cass: 'cass12', col: '#e2452a', ink: '#ffffff', di2: 1, spec: '12-speed, moved by a motor, 215\u00a0g' },
};
const PAPER = '#e9e3d6';
// cable points that clear the body and both links in every gear: one on the body, one on the outer link
const ROUTE = {"sora": {"v1": [-3.2, -8.0, 8.1], "v2": [15.8, -19.6, 5.5], "dy": -8.5}, "tiagra": {"v1": [-12.3, -15.8, 10.1], "v2": [8.6, -18.0, 2.1], "dy": 0}, "105": {"v1": [-26.0, -19.9, 11.9], "v2": [2.3, -22.8, -2.1], "dy": 0}};
const BARREL = {"sora": {"at": [-54.67, -39.07, -7.0], "dir": [-0.864, 0.504, 0.0]}, "tiagra": {"at": [-54.11, 6.54, 3.5], "dir": [-0.177, 0.984, 0.0]}, "105": {"at": [-44.56, 5.44, 3.5], "dir": [0.289, 0.957, 0.0]}};
const KEYS = ['sora', 'tiagra', '105', '105di2', 'ultegra', 'dura'], $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { tier: '105di2', cog: 5, ring: 1, layers: 0, view: 'rear', tour: -1, sound: true, get bike() { return this.view !== 'rear'; } };
const V3 = THREE.Vector3, M4 = THREE.Matrix4, v = a => new V3(a[0], a[1], a[2]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), s5 = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10));
const mul = (a, ...m) => { const r = a.clone(); for (let i = 0; i < m.length; i++) r.multiply(m[i]); return r; }, tr = (x, y, z) => new M4().makeTranslation(x, y, z);
const rz = a => new M4().makeRotationZ(a), about = (p, ax, a) => mul(tr(p.x, p.y, p.z), new M4().makeRotationAxis(ax, a), tr(-p.x, -p.y, -p.z));
const basis = (o, x, y, z) => new M4().makeBasis(x, y, z).setPosition(o);

// ------------------------------------------------------------------ scene
const cv = $('stage'), gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: /shot/.test(location.hash) });
gl.outputEncoding = THREE.sRGBEncoding; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02;
gl.shadowMap.enabled = true; gl.shadowMap.autoUpdate = false; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 10, 14000), orbit = new THREE.OrbitControls(cam, cv);
orbit.enableDamping = true; orbit.minDistance = 60; orbit.maxDistance = 9000; orbit.enablePan = true;
const sun = new THREE.DirectionalLight('#fff', .8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .5; scene.add(sun, sun.target);
const pm = new THREE.PMREMGenerator(gl), envs = {};
function studio(k) {                       // a small photo studio: coloured walls and soft boxes
  if (envs[k]) return envs[k];
  const s = new THREE.Scene(), c = new THREE.Color(k === 'bike' ? '#cfcabf' : T[k].col);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: c } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 c;void main(){float w=smoothstep(-.35,.55,-p.z);gl_FragColor=vec4(mix(c*.03+.025,c*.62,w),1.);}' })));
  for (const [x, y, z, w, h, i] of [[-.55, .95, .75, 30, 18, 5], [.95, .3, .55, 7, 60, 4.6], [-1, 0, .3, 5, 56, 3.6], [.2, -.95, .35, 48, 14, .9], [.1, .55, 1, 60, 12, 1.1], [.1, -.35, 1, 60, 14, .45], [0, .1, 1, 70, 60, .22]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z).normalize().multiplyScalar(36); m.lookAt(0, 0, 0); s.add(m);
  }
  return envs[k] = pm.fromScene(s, .012).texture;
}
// materials: fine blasting or paint flake, bright machined edges, optional lettering
// where the lettering sits on each part: a flat field with a little bend, or an arc around the chainring centre
const MARKS = {"sora.link": [{"o": [-18.1773, -59.1376, 2.6504], "u": [0.8639, -0.4325, 0.2581], "v": [0.5026, 0.7069, -0.4977], "n": [0.0328, 0.5597, 0.8281], "w": 28, "h": 7.0, "c": [0, 0, 1, 1], "ink": 0.558, "b": [0.0, 0.0]}], "tiagra.link": [{"o": [-15.0414, -62.1058, 4.5324], "u": [0.6213, -0.6604, 0.4217], "v": [0.7829, 0.5006, -0.3694], "n": [0.0328, 0.5597, 0.8281], "w": 26.86, "h": 6.715, "c": [0, 0, 1, 1], "ink": 0.558, "b": [0.0, 0.0]}], "105.link": [{"o": [-15.5933, -64.4377, 6.1303], "u": [0.6566, -0.6367, 0.4043], "v": [0.7535, 0.5305, -0.3884], "n": [0.0328, 0.5597, 0.8281], "w": 26.32, "h": 6.58, "c": [0, 0, 1, 1], "ink": 0.558, "b": [0.0, 0.0]}], "105di2.link": [{"o": [-17.4219, -65.8672, 7.169], "u": [0.5991, -0.6741, 0.4319], "v": [0.8, 0.482, -0.3574], "n": [0.0328, 0.5597, 0.8281], "w": 31.21, "h": 7.803, "c": [0, 0, 1, 1], "ink": 0.558, "b": [0.0, 0.0]}], "ultegra.link": [{"o": [-15.7426, -68.7729, 9.0664], "u": [0.6079, -0.6688, 0.428], "v": [0.7933, 0.4893, -0.3622], "n": [0.0328, 0.5597, 0.8281], "w": 26.27, "h": 6.567, "c": [0, 0, 1, 1], "ink": 0.558, "b": [0.0, 0.0]}], "dura.link": [{"o": [-17.4579, -64.9558, 6.5544], "u": [0.5975, -0.6751, 0.4326], "v": [0.8012, 0.4806, -0.3566], "n": [0.0328, 0.5597, 0.8281], "w": 23.25, "h": 1.565, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.675, "b": [0.0, 0.0]}], "sora.band": [{"arc": 1, "a": 1.9024, "r": 122.36, "s": -16.807, "w": 27, "h": 6.75, "c": [0, 0, 1, 1], "ink": 0.3}], "tiagra.band": [{"arc": 1, "a": 1.9111, "r": 122.213, "s": -16.807, "w": 29, "h": 3.162, "c": [0.03076, 0.0918, 0.9668, 0.5], "ink": 0.32}, {"arc": 1, "a": 2.1206, "r": 118.693, "s": -16.807, "w": 12.5, "h": 1.876, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.32}], "105.band": [{"arc": 1, "a": 1.9199, "r": 122.067, "s": -16.807, "w": 31, "h": 4.239, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.32}, {"arc": 1, "a": 2.138, "r": 118.4, "s": -16.807, "w": 12.5, "h": 1.834, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.32}], "105di2.band": [{"arc": 1, "a": 1.9199, "r": 122.067, "s": -16.807, "w": 31, "h": 4.239, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.42}, {"arc": 1, "a": 2.138, "r": 118.4, "s": -16.807, "w": 12.5, "h": 1.834, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.42}], "ultegra.band": [{"arc": 1, "a": 1.946, "r": 121.627, "s": -16.807, "w": 45, "h": 2.553, "c": [0.02686, 0.25586, 0.97363, 0.4707], "ink": 0.85}, {"arc": 1, "a": 2.2078, "r": 117.227, "s": -16.52, "w": 10, "h": 1.533, "c": [0.34326, 0.55859, 0.64258, 0.74219], "ink": 0.85}], "dura.band": [{"arc": 1, "a": 1.9722, "r": 121.187, "s": -16.807, "w": 50, "h": 3.366, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.9}], "sora.cover.r": [{"o": [1042.5, 520.0, 206.0], "u": [0.985, 0.17, 0.0], "v": [-0.17, 0.985, 0.0], "n": [0.0, 0.0, 1.0], "w": 22, "h": 5.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "sora.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.589, "c": [0.29492, 0.67188, 0.70312, 0.91602], "ink": 0.045, "b": [0.0, 0.0]}], "sora.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 24, "h": 3.589, "c": [0.29492, 0.67188, 0.70312, 0.91602], "ink": 0.6, "b": [0.0, 0.0]}], "sora.cover.l": [{"o": [1042.5, 520.0, 206.0], "u": [-0.985, -0.17, -0.0], "v": [-0.17, 0.985, 0.0], "n": [0.0, 0.0, 1.0], "w": 22, "h": 5.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "sora.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.589, "c": [0.29492, 0.67188, 0.70312, 0.91602], "ink": 0.045, "b": [0.0, 0.0]}], "sora.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 24, "h": 3.589, "c": [0.29492, 0.67188, 0.70312, 0.91602], "ink": 0.6, "b": [0.0, 0.0]}], "tiagra.blade.r": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [0.9512, -0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 5.669, "c": [0.03076, 0.0918, 0.9668, 0.5], "ink": 0.42, "b": [-0.00437, -0.00036]}, {"o": [1046.1709, 484.094, 207.5], "u": [-0.0814, -0.9967, 0.0], "v": [0.9967, -0.0814, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.552, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.42, "b": [-0.00382, -0.00917]}], "tiagra.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.602, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.05, "b": [0.0, 0.0]}], "tiagra.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 24, "h": 3.602, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.6, "b": [0.0, 0.0]}], "tiagra.blade.l": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [-0.9512, 0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 5.669, "c": [0.03076, 0.0918, 0.9668, 0.5], "ink": 0.42, "b": [0.00437, 0.00036]}, {"o": [1046.1709, 484.094, 207.5], "u": [-0.0814, -0.9967, 0.0], "v": [-0.9967, 0.0814, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.552, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.42, "b": [0.00382, 0.00917]}], "tiagra.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.602, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.05, "b": [0.0, 0.0]}], "tiagra.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 24, "h": 3.602, "c": [0.27295, 0.62891, 0.74463, 0.91211], "ink": 0.6, "b": [0.0, 0.0]}], "105.blade.r": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [0.9512, -0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 7.111, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.5, "b": [-0.00437, -0.00036]}, {"o": [1046.2442, 484.9368, 207.5], "u": [-0.0655, -0.9979, 0.0], "v": [0.9979, -0.0655, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.495, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.5, "b": [-0.00377, -0.00971]}], "105.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.522, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.045, "b": [0.0, 0.0]}], "105.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "105.blade.l": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [-0.9512, 0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 7.111, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.5, "b": [0.00437, 0.00036]}, {"o": [1046.2442, 484.9368, 207.5], "u": [-0.0655, -0.9979, 0.0], "v": [-0.9979, 0.0655, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.495, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.5, "b": [0.00377, 0.00971]}], "105.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.522, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.045, "b": [0.0, 0.0]}], "105.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "105di2.blade.r": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [0.9512, -0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 7.111, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.55, "b": [-0.00437, -0.00036]}, {"o": [1046.2442, 484.9368, 207.5], "u": [-0.0655, -0.9979, 0.0], "v": [0.9979, -0.0655, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.495, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.55, "b": [-0.00377, -0.00971]}], "105di2.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.522, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.045, "b": [0.0, 0.0]}], "105di2.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "105di2.blade.l": [{"o": [1034.6333, 440.8805, 207.5], "u": [-0.3085, -0.9512, 0.0], "v": [-0.9512, 0.3085, 0.0], "n": [0.0, 0.0, 1.0], "w": 52, "h": 7.111, "c": [0.08594, 0.08203, 0.88574, 0.51953], "ink": 0.55, "b": [0.00437, 0.00036]}, {"o": [1046.2442, 484.9368, 207.5], "u": [-0.0655, -0.9979, 0.0], "v": [-0.9979, 0.0655, 0.0], "n": [0.0, 0.0, 1.0], "w": 17, "h": 2.495, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.55, "b": [0.00377, 0.00971]}], "105di2.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.522, "c": [0.4458, 0.65625, 0.91162, 0.92969], "ink": 0.045, "b": [0.0, 0.0]}], "105di2.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "ultegra.blade.r": [{"o": [1036.4188, 446.0327, 207.5], "u": [-0.2737, -0.9618, 0.0], "v": [0.9618, -0.2737, 0.0], "n": [0.0, 0.0, 1.0], "w": 86, "h": 4.879, "c": [0.02686, 0.25586, 0.97363, 0.4707], "ink": 0.34, "b": [-0.01899, -0.00089]}], "ultegra.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.68, "c": [0.34326, 0.55859, 0.64258, 0.74219], "ink": 0.045, "b": [0.0, 0.0]}], "ultegra.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "ultegra.blade.l": [{"o": [1036.4188, 446.0327, 207.5], "u": [-0.2737, -0.9618, 0.0], "v": [-0.9618, 0.2737, 0.0], "n": [0.0, 0.0, 1.0], "w": 86, "h": 4.879, "c": [0.02686, 0.25586, 0.97363, 0.4707], "ink": 0.34, "b": [0.01899, 0.00089]}], "ultegra.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 24, "h": 3.68, "c": [0.34326, 0.55859, 0.64258, 0.74219], "ink": 0.045, "b": [0.0, 0.0]}], "ultegra.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 34, "h": 8.5, "c": [0, 0, 1, 1], "ink": 0.6, "b": [0.0, 0.0]}], "dura.blade.r": [{"o": [1036.4188, 446.0327, 207.5], "u": [-0.2737, -0.9618, 0.0], "v": [0.9618, -0.2737, 0.0], "n": [0.0, 0.0, 1.0], "w": 86, "h": 5.79, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.8, "b": [-0.01899, -0.00089]}], "dura.hood.r": [{"o": [972.0, 508.5, 206.0], "u": [0.94, 0.34, 0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 34, "h": 2.289, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.045, "b": [0.0, 0.0]}], "dura.bind.r": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, 1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 38, "h": 2.558, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.6, "b": [0.0, 0.0]}], "dura.blade.l": [{"o": [1036.4188, 446.0327, 207.5], "u": [-0.2737, -0.9618, 0.0], "v": [-0.9618, 0.2737, 0.0], "n": [0.0, 0.0, 1.0], "w": 86, "h": 5.79, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.8, "b": [0.01899, 0.00089]}], "dura.hood.l": [{"o": [972.0, 508.5, 206.0], "u": [-0.94, -0.34, -0.0], "v": [-0.34, 0.94, 0.0], "n": [0.0, 0.0, 1.0], "w": 34, "h": 2.289, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.045, "b": [0.0, 0.0]}], "dura.bind.l": [{"o": [-31.0, 12.0, 48.0], "u": [0.0, 0.0, -1.0], "v": [0.963, 0.27, 0.0], "n": [-0.27, 0.963, 0.0], "w": 38, "h": 2.558, "c": [0.03223, 0.13867, 0.96777, 0.39062], "ink": 0.6, "b": [0.0, 0.0]}]};
const MATS = {};
// one shader for all finishes that share the same code: everything that differs is a uniform, so changing tier compiles nothing
function mat(name, color, metalness, roughness, o = {}) {
  const p = { color: new THREE.Color(...color).convertLinearToSRGB().convertSRGBToLinear(), metalness, roughness, envMapIntensity: .95 }, m = o.coat ? new THREE.MeshPhysicalMaterial({ ...p, clearcoat: o.coat, clearcoatRoughness: .08 }) : new THREE.MeshStandardMaterial(p); m.art = o.dec;
  const mk = o.dec ? MARKS[name] || [] : [], sig = [o.glsl || '', o.rough || '', o.bump || '', o.head || '', mk.length ? 1 : 0].join('|'); m.customProgramCacheKey = () => sig;
  const V4 = THREE.Vector4, two = f => ({ value: [f(mk[0]), f(mk[1] || {})] }), U = { uQ: { value: new V4(o.cell || .24, o.edge === undefined ? .6 : o.edge, o.grain || 0, (o.grain || 0) * .16) }, ...o.uni };
  // lettering: centre, directions, size, bend, crop of the artwork, ink; or an arc around the chainring centre
  if (mk.length) Object.assign(U, { uDec: { value: o.dec }, mO: two(q => q.arc ? new V3(q.r, 0, 0) : v(q.o || [0, 0, 0])), mU: two(q => v(q.u || [0, 0, 0])), mV: two(q => v(q.v || [0, 0, 0])), mN: two(q => v(q.n || [0, 0, 1])), mP: two(q => new V4(q.w || 0, q.h || 1, ...(q.b || [0, 0]))), mC: two(q => new V4(...(q.c || [0, 0, 1, 1]))), mK: two(q => new V4(q.ink || 0, q.arc ? 1 : 0, q.a || 0, q.s || 0)) });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge;varying float vE;varying vec3 vP;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aEdge;vP=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vE;varying vec3 vP;varying vec3 vNo;uniform vec4 uQ;${mk.length ? 'uniform sampler2D uDec;uniform vec3 mO[2],mU[2],mV[2],mN[2];uniform vec4 mP[2],mC[2],mK[2];' : ''}${o.head || ''}
float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float cell=uQ.x;vec3 q=floor(vP/cell);float near=clamp(1.5-length(fwidth(vP))/cell,0.,1.);
float ed=smoothstep(0.,1.,vE)*uQ.y;
if(uQ.z*near>0.)diffuseColor.rgb*=1.+uQ.z*near*(hh(q)-.5);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6),ed);${o.glsl || ''}
${mk.length ? `for(int i=0;i<2;i++)if(mP[i].x>0.){vec2 st;float f;if(mK[i].y>.5){float a=atan(vP.y,vP.x)-mK[i].z;st=vec2(-a*mO[i].x,length(vP.xy)-(mO[i].x+a*mK[i].w));f=step(.6,vNo.z);}
else{vec3 r=vP-mO[i];float c=dot(r,mU[i]);st=vec2(c,dot(r,mV[i])-c*(mP[i].z+c*mP[i].w));f=step(.45,dot(normalize(vNo),mN[i]));}
vec2 u=st/mP[i].xy+.5;float d=texture2D(uDec,mix(mC[i].xy,mC[i].zw,u)).r;f*=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(mK[i].x),d*f);}` : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.22,ed);' + (o.rough || ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(uQ.w*near>0.)normal=normalize(normal+uQ.w*near*(1.-ed)*(vec3(hh(q+7.),hh(q+19.),hh(q+31.))-.5));${o.bump || ''}`);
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
  // carbon: a 2x2 twill that catches the light in two directions, laid flat on whichever side faces out
  const twill = 'vec3 an=abs(normalize(vNo));vec2 wv=an.z>.6?vP.xy:an.y>.6?vP.xz:vP.yz;vec2 wc=floor(wv/1.15);float tw=mod(wc.x+wc.y,4.)<2.?1.:0.;float wn=clamp(1.5-length(fwidth(wv))/.8,0.,1.);diffuseColor.rgb*=1.+wn*(tw*.7-.3);';
  mat('paint', lin(.46, .022, .012), .35, .34, { coat: 1, edge: 0, grain: .55, cell: .5 }); mat('rim', lin(.016, .016, .018), .3, .3, { coat: 1, edge: 0, glsl: twill, rough: 'roughnessFactor+=wn*(tw-.5)*.09;' });
  mat('tyre', lin(.010, .010, .010), 0, .82, { edge: 0, grain: .5, cell: .6, glsl: 'float tr=length(vP.xy);float tw=smoothstep(334.2,333.6,tr);float bd=smoothstep(318.5,318.,tr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.205,.095)*(.9+.2*hh(floor(vec3(atan(vP.y,vP.x)*900.,tr*3.,0.)))),tw*(1.-bd));',
    bump: 'float ta=atan(vP.y,vP.x)*330.;float gz=clamp(1.3-fwidth(ta)*.8,0.,1.);normal=normalize(normal+gz*(1.-tw)*step(4.,abs(vP.z))*vec3(.35*sin((ta+abs(vP.z)*1.2)*3.1),.0,.0));' });
  mat('spoke', lin(.08, .08, .085), 1, .35, { edge: 0 }); mat('saddle', lin(.012, .012, .013), 0, .62, { edge: 0, grain: .7, cell: .9 }); mat('black', lin(.05, .051, .055), 1, .36, { coat: .2, edge: .3 });
  mat('carbon', lin(.022, .022, .024), .35, .42, { coat: .35, edge: 0, glsl: twill, rough: 'roughnessFactor+=wn*(tw-.5)*.09;' });
  mat('tape', lin(.020, .020, .021), 0, .72, { edge: 0, grain: .9, cell: .7 });
  // brake hoods: soft rubber with rows of small raised dots
  mat('hood', lin(.017, .017, .018), 0, .6, { edge: 0, grain: .25, cell: .5, bump: 'vec2 hd=vec2(vP.x+vP.y*.35,vNo.y>.55?vP.z:vP.y-vP.x*.3)/2.6;hd.x+=.5*mod(floor(hd.y),2.);vec2 hc=fract(hd)-.5;float hn=clamp(1.3-length(fwidth(hd))*1.6,0.,1.);float hr=length(hc);if(hr<.3)normal=normalize(normal+hn*vec3(hc*1.5,0.));' });
  mat('blade', lin(.15, .152, .165), 1, .32, { coat: .5, edge: .2, grain: .15 }); mat('stem', lin(.028, .028, .031), .75, .46, { edge: .3, grain: .5, cell: .35 });
  mat('led', lin(0, .02, .005), 0, 1, { edge: 0 }).emissive.set('#00ff50'); MATS.led.envMapIntensity = 0; MATS.led.emissiveIntensity = .75;
  // [hanger link and body, outer link, lower shell, cage] as [colour, roughness, clear coat, flake]
  const fin = (k, base, link, shell, cage) => { const m = (n, [c, r, coat, grain], o = {}) => mat(k + n, c, .85, r, { coat, grain, cell: .3, edge: 0, ...o }); m('.body', base); m('.link', link, { dec: logo(k) }); m('.shell', shell); m('.cage', cage); };
  const HOOD = 'vec2 hd=vec2(vP.x+vP.y*.35,vNo.y>.55?vP.z:vP.y-vP.x*.3)/2.6;hd.x+=.5*mod(floor(hd.y),2.);vec2 hc=fract(hd)-.5;float hn=clamp(1.3-length(fwidth(hd))*1.6,0.,1.);float hr=length(hc);if(hr<.3&&vP.y>518.)normal=normalize(normal+hn*vec3(hc*1.5,0.));';
  const blk = [.030, .030, .033];
  fin('sora', [blk, .5, .15, .3], [[.030, .037, .066], .36, .6, .7], [[.030, .037, .066], .36, .6, .7], [blk, .52, 0, .4]);
  fin('tiagra', [blk, .34, .5, .2], [[.030, .030, .032], .3, .6, .25], [[.030, .030, .032], .32, .5, .3], [blk, .5, 0, .35]);
  fin('105', [[.020, .020, .023], .26, .8, .1], [[.022, .022, .025], .3, .7, .2], [[.045, .046, .052], .46, .2, .45], [blk, .48, .1, .4]);
  fin('105di2', [[.020, .020, .023], .24, .85, .1], [[.018, .018, .020], .28, .8, .15], [[.045, .046, .052], .46, .2, .45], [blk, .48, .1, .4]);
  fin('ultegra', [[.060, .061, .068], .36, .5, .4], [[.075, .076, .085], .34, .5, .45], [[.075, .076, .085], .38, .4, .5], [[.040, .040, .045], .5, .15, .45]);
  mat('skin.w', [.60, .315, .20], 0, .46, { edge: 0, glsl: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.105,.09),vE*.62);' }); mat('skin.m', [.45, .215, .125], 0, .46, { edge: 0, glsl: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.105,.09),vE*.62);' });
  mat('jersey', [.5, .5, .5], 0, .66, { edge: 0, grain: .12, cell: .9 }); mat('trim', [.018, .018, .020], 0, .6, { edge: 0, grain: .2, cell: .8 }); mat('bib', [.017, .017, .019], 0, .52, { edge: 0, grain: .15, cell: .8 }); mat('sock', [.50, .50, .50], 0, .8, { edge: 0, grain: .2, cell: .9 }); mat('hair.w', [.060, .026, .013], .1, .5, { edge: 0, grain: .7, cell: 1.4 }); mat('hair.m', [.018, .011, .008], .1, .55, { edge: 0, grain: .6, cell: 1.2 });
  mat('helmet', [.72, .72, .715], 0, .3, { edge: 0, coat: .8 }); mat('foam', [.016, .016, .018], 0, .8, { edge: 0 }); mat('strap', [.02, .02, .022], 0, .7, { edge: 0 }); mat('lens', [.030, .024, .034], .9, .07, { edge: 0, coat: 1 }); for (const q of ['lens', 'jersey', 'trim', 'bib', 'sock']) MATS[q].side = THREE.DoubleSide; mat('shoe', [.74, .74, .73], 0, .34, { edge: 0, coat: .5 }); mat('solem', [.02, .02, .022], .3, .35, { edge: 0, coat: .5 }); mat('cleat', [.80, .56, .05], 0, .5, { edge: 0 }); mat('dial', [.03, .03, .033], .4, .35, { edge: 0, coat: .4 });
  const kit = (k, o) => {                          // front derailleur, levers and pedals of the same series
    const L = logo(k), m = (n, [c, r, coat, grain, metal], x = {}) => mat(k + n, c, metal === undefined ? .8 : metal, r, { coat, grain, cell: .3, edge: 0, ...x });
    m('.band', o.band, { dec: L }); m('.low', o.low);
    for (const q of ['.r', '.l']) { m('.blade' + q, o.blade, { dec: L }); m('.cover' + q, o.cover, { dec: L }); m('.bind' + q, [[.022, .022, .024], .42, .3, .3, .2], { dec: L }); mat(k + '.hood' + q, o.hood || [.020, .020, .021], 0, .6, { edge: 0, grain: .25, cell: .5, bump: HOOD, dec: L }); }
  };
  const chrome = [[.70, .70, .715], .17, 0, 0, 1], glossy = [[.016, .016, .018], .16, 1, 0], satin = [[.030, .030, .032], .4, .2, .3];
  kit('sora', { band: [[.66, .66, .675], .24, 0, .08, 1], low: chrome, blade: [[.055, .057, .066], .2, .9, .1], cover: [[.030, .031, .036], .22, .9, .1] });
  kit('tiagra', { band: chrome, low: chrome, blade: [[.042, .042, .045], .36, .35, .25], cover: satin, hood: [.066, .058, .052] });
  kit('105', { band: chrome, low: chrome, blade: glossy, cover: satin });
  kit('105di2', { band: [[.62, .625, .64], .2, 0, .05, 1], low: chrome, blade: glossy, cover: satin });
  kit('ultegra', { band: [[.060, .062, .068], .22, .9, .15], low: [[.40, .40, .415], .16, 0, 0, 1], blade: [[.032, .033, .037], .18, 1, .1], cover: [[.022, .022, .025], .24, .9, .1] });
  kit('dura', { band: [[.012, .012, .014], .16, 1, 0], low: [[.47, .435, .405], .24, 0, .35, 1], blade: glossy, cover: glossy });
  mat('chrome', chrome[0], 1, .17, { edge: 0 }); mat('mould', [.024, .024, .026], .25, .5, { edge: 0, grain: .55, cell: .3, coat: .15 }); mat('shiny', [.022, .022, .025], .8, .2, { edge: 0, coat: .9 }); mat('navy', [.034, .041, .072], .85, .34, { edge: 0, coat: .6, grain: .6, cell: .3 }); mat('skid', [.012, .012, .013], 0, .3, { edge: 0, coat: .4 }); mat('tipm', [.085, .087, .092], .9, .34, { edge: 0 }); mat('plate', [.50, .465, .435], 1, .38, { edge: 0, grain: .25 }); mat('smooth', [.024, .024, .026], 0, .45, { edge: 0, grain: .2 });
  fin('dura', [[.020, .020, .023], .2, 1, .1], [[.010, .010, .012], .16, 1, .05], [[.030, .031, .035], .26, .9, .3], [[.034, .034, .037], .46, .3, .35]);
}
// ------------------------------------------------------------------ loading
const G = {}; let K = null, got = 0;
// packed mesh -> typed arrays. Runs in a worker, or here if a worker is not available.
function unpack(d) {
  if (d.m && !d.p) { const R0 = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; }; return { name: d.name, v: d.v, m: d.m.map(q => ({ P: Float32Array.from(new Int16Array(R0(q.p)), x => x * q.s), N: Float32Array.from(new Int8Array(R0(q.n)), x => x / 63.5) })) }; }
  if (!d.p) return d; const raw = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const p = new Uint16Array(raw(d.p)), P = new Float32Array(d.v * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < d.v; i++) for (let j = 0; j < 3; j++) { const x = P[i * 3 + j] = d.o[j] + p[i * 3 + j] * d.s; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; }
  const c = lo.map((a, j) => (a + hi[j]) / 2); let r = 0; for (let i = 0; i < d.v; i++) { const x = P[i * 3] - c[0], y = P[i * 3 + 1] - c[1], z = P[i * 3 + 2] - c[2], q = x * x + y * y + z * z; if (q > r) r = q; }
  const f = raw(d.f), o = { name: d.name, P, Q: new Int8Array(raw(d.n)), F: d.w === 2 ? new Uint16Array(f) : new Uint32Array(f), c, r: Math.sqrt(r) }; if (d.j) { o.J = new Uint8Array(raw(d.j)); o.W = new Uint8Array(raw(d.q)); } return o;
}
let wk = null, wid = 0; const wait = {};
try { wk = new Worker(URL.createObjectURL(new Blob([unpack.toString() + ";onmessage=e=>{try{const l=JSON.parse(new TextDecoder().decode(e.data.b)).map(unpack),t=[];for(const o of l)for(const k of ['P','Q','F','J','W'])if(o[k])t.push(o[k].buffer);for(const o of l)if(o.m)for(const q of o.m)t.push(q.P.buffer,q.N.buffer);postMessage({id:e.data.id,l},t)}catch(x){postMessage({id:e.data.id,x:String(x)})}}"], { type: 'text/javascript' }))); wk.onmessage = e => { const w = wait[e.data.id]; delete wait[e.data.id]; e.data.x ? w[1](new Error(e.data.x)) : w[0](e.data.l); }; wk.onerror = () => { wk = null; for (const k in wait) { wait[k][1](new Error('worker')); delete wait[k]; } }; } catch (e) { wk = null; }
// file -> decoded parts, with the heavy work off the main thread
async function parts_(buf) {
  if (wk) { const id = ++wid, copy = buf.slice(0); try { return await new Promise((a, b) => { wait[id] = [a, b]; wk.postMessage({ id, b: buf }, [buf]); }); } catch (e) { if (wk) throw e; buf = copy; } }
  const out = []; let t = performance.now(); for (const d of JSON.parse(new TextDecoder().decode(buf))) { out.push(unpack(d)); if (performance.now() - t > 9) { await new Promise(q => setTimeout(q)); t = performance.now(); } } return out;
}
function geom(d) {
  const g = new THREE.BufferGeometry(), I = new THREE.InterleavedBuffer(d.Q, 4); g.setAttribute('position', new THREE.BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(I, 3, 0, true)); g.setAttribute('aEdge', new THREE.InterleavedBufferAttribute(I, 1, 3, true)); g.setIndex(new THREE.BufferAttribute(d.F, 1)); g.boundingSphere = new THREE.Sphere(v(d.c), d.r); return g;
}
// a name ending in ~ is the light version of the mesh with that name
function shelve(shelf, list) { for (const d of list) if (d.P) shelf[d.name] = geom(d); for (const n in shelf) if (n.endsWith('~')) { const h = shelf[n.slice(0, -1)]; h.lo = shelf[n]; h.lo.hi = h; } }
async function fetchAgain(file, left = 2) { try { const r = await fetch(file); if (!r.ok) throw new Error(file + ' ' + r.status); return r; } catch (e) { if (!left) throw e; await new Promise(q => setTimeout(q, 700)); return fetchAgain(file, left - 1); } }
// each tier once; a tier that failed can be asked for again
const tierJob = {}; let restJob = null; const loadTier = k => tierJob[k] || (tierJob[k] = Promise.all([load(`t-${k}.json`), restJob]).then(() => stock(Object.keys(G).filter(n => n.startsWith(k + '.')).map(n => G[n])), e => { delete tierJob[k]; throw e; }));
async function load(file) {
  const r = await fetchAgain(file);
  const rd = r.body.getReader(), ch = []; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got += value.length; if (!live) $('load').textContent = `Loading parts, ${(got / 1e6).toFixed(1)} MB`; }
  const l = await parts_(await new Blob(ch).arrayBuffer()); for (const d of l) if (d.k) setup(d.k); shelve(G, l);
}
// ------------------------------------------------------------------ motion: same geometry as the film
let FR, FRi, L0, P = 12.7;
const rp = N => P / (2 * Math.sin(Math.PI / N));
function setup(k) {
  K = {}; for (const q of ['E1', 'E2', 'E3', 'X', 'O', 'A', 'Bi', 'PK', 'G0', 'T0', 'STOP', 'SDIR', 'CLAMP']) K[q] = v(k[q]);
  Object.assign(K, { PSI0: k.PSI0, LL: k.LL, SEP: k.SEP, GZ: k.GZ, ZMID: k.ZMID, CASS: k.CASS, WX: k.WX, WW: k.WW, MX: k.MX });
  FR = basis(K.A, K.X, K.E3, K.O); FRi = FR.clone().invert(); L0 = link(K.PSI0);
  K.dO = pt(FR, 21, 0, 7); K.dU = K.X.clone().divideScalar(22); K.dV = K.E3.clone().divideScalar(5.5);
}
const pt = (m, x, y, z) => new V3(x, y, z).applyMatrix4(m), link = a => K.E1.clone().multiplyScalar(K.LL * Math.cos(a)).addScaledVector(K.E2, K.LL * Math.sin(a));
function psi(z) { const t = z - K.ZMID + L0.z, a = K.LL * K.E1.z, b = K.LL * K.E2.z, R = Math.hypot(a, b), ph = Math.atan2(b, a), c = Math.acos(clamp(t / R, -1, 1)); return ph < 0 ? ph + c : ph - c; }
function interp(x, X, Y) { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y[Y.length - 1]; }
function pose(z, th) { const s = psi(z), d = link(s).sub(L0), a = s - K.PSI0; return { a, outer: about(K.A, K.E3, a), inner: about(K.Bi, K.E3, a), knuckle: tr(d.x, d.y, d.z), cage: mul(tr(K.PK.x + d.x, K.PK.y + d.y, K.PK.z + d.z + K.GZ), rz(th)), base: new M4() }; }
const RING = { x: 410, y: -68, z: -19.25 }, RT = [34, 50], RZ = [-26.75, -19.25], TP = rp(11), TAU = Math.PI * 2, mod = (a, b) => ((a % b) + b) % b, wrap = (a, b) => mod(a + b / 2, b) - b / 2, mix = (a, b, t) => a + (b - a) * t;
function tang(a, ra, sa, b, rb, sb) { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), t = Math.atan2(dy, dx) + Math.asin(clamp((sa * ra - sb * rb) / l, -1, 1)), nx = Math.sin(t), ny = -Math.cos(t); return [{ x: a.x + nx * sa * ra, y: a.y + ny * sa * ra }, { x: b.x + nx * sb * rb, y: b.y + ny * sb * rb }]; }
const ang = (c, p) => Math.atan2(p.y - c.y, p.x - c.x);
function arc(a, b, s) { let d = mod((b - a) * s, TAU); if (d > 6) d -= TAU; const n = Math.max(3, Math.floor(Math.abs(d) * 14)), r = []; for (let i = 0; i < n; i++) r.push(a + s * d * i / (n - 1)); return r; }
// The chain as one closed loop: small or big ring, lower run, two pulleys, cog, upper run. It always
// has the same even number of links; ce and re give the cog and the ring along the wrap, so a shift
// travels round with the chain instead of happening everywhere at once.
let trav = 0, idc = 0, lastPins = [], hop = null;
function chain(C, ce, re, Th, g, t, dt) {
  const { t: cogs, pi } = C, ix = cogs.map((_, i) => i), R = cogs.map(rp), rf = b => interp(ce(b), ix, R), O0 = { x: 0, y: 0 }, r0 = rf(0), r1 = rf(3), W = 3.3, RR = RT.map(rp), rr = b => mix(RR[0], RR[1], re(b)), rz2 = b => mix(RZ[0], RZ[1], re(b));
  const [a1, a2] = tang(RING, rr(W), -1, t, TP, -1), [b1, b2] = tang(t, TP, -1, g, TP, 1), [c1, c2] = tang(g, TP, 1, O0, r0, -1), [d1, d2] = tang(O0, r1, -1, RING, rr(0), -1);
  const p = [], w = [], add = (x, y, zz, q) => { p.push([x, y, zz]); w.push(q); }, k = N => Math.sin(Math.PI / N) / (Math.PI / N), k11 = k(11);
  const top = ang(RING, d2), end = ang(RING, a1), tot = mod(top - end, TAU), onRing = a => { const b = mod(top - a, TAU) * W / tot, f = re(b), r = mix(RR[0], RR[1], f); add(RING.x + r * Math.cos(a), RING.y + r * Math.sin(a), mix(RZ[0], RZ[1], f), k(mix(RT[0], RT[1], f))); };
  const lowArc = mod(-end, TAU), n1 = 26; for (let i = 0; i <= n1; i++) onRing(-lowArc * i / n1);
  for (let i = 1; i <= 16; i++) { const s = i / 16; add(a1.x + (a2.x - a1.x) * s, a1.y + (a2.y - a1.y) * s, mix(rz2(W), t.z, s), 1); }
  arc(ang(t, a2), ang(t, b1), -1).slice(1).forEach(a => add(t.x + TP * Math.cos(a), t.y + TP * Math.sin(a), t.z, k11)); add(b2.x, b2.y, g.z, 1);
  arc(ang(g, b2), ang(g, c1), 1).slice(1).forEach(a => add(g.x + TP * Math.cos(a), g.y + TP * Math.sin(a), g.z, k11));
  const z0 = -pi * ce(0); for (let i = 1; i <= 6; i++) { const s = i / 6; add(c1.x + (c2.x - c1.x) * s, c1.y + (c2.y - c1.y) * s, g.z + (z0 - g.z) * s * s * (3 - 2 * s), 1); }
  const A = arc(ang(O0, c2), ang(O0, d1), -1), i0 = p.length - 1; for (let i = 1; i < A.length; i++) { const b = A[0] - A[i], r = rf(b), N = interp(ce(b), ix, cogs); add(r * Math.cos(A[i]), r * Math.sin(A[i]), -pi * ce(b), k(N)); }
  const i1 = p.length - 1, ze = p[i1][2]; for (let i = 1; i <= 16; i++) { const s = i / 16; add(d1.x + (d2.x - d1.x) * s, d1.y + (d2.y - d1.y) * s, mix(ze, rz2(0), s), 1); }
  const hi = mod(top, TAU), n2 = 26; for (let i = 1; i <= n2; i++) onRing(hi * (1 - i / n2));
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]) * w[i]);
  const all = L[L.length - 1], sp = all / C.N, mid = A[0] - 1.15, cm = ce(A[0] - mid), lo = Math.floor(cm + 1e-6), fr = cm - lo, An = A.map(a => -a), Lw = L.slice(i0, i1 + 1), sm = interp(-mid, An, Lw);
  const anch = c => { const st = TAU / cogs[c]; return interp(-(Th + Math.round((mid - Th) / st) * st), An, Lw); };
  let s0 = anch(lo); if (fr > 1e-3) { let df = wrap(anch(Math.min(lo + 1, cogs.length - 1)) - s0, P); if (hop && hop.lo === lo) df += P * Math.round((hop.df - df) / P); hop = { lo, df }; s0 += df * fr; } else hop = null;
  // keep each link's number through a shift, so inner and outer links never swap
  const lag = (s0 - sm) / P, id = Math.round(trav + idc - lag); idc += (id + lag - trav - idc) * Math.min(1, dt * 8);
  const pins = [], m0 = Math.ceil(-s0 / sp); let j = 1;
  for (let i = 0; i < C.N; i++) { const m = m0 + i, s = Math.min(s0 + m * sp, all); while (j < L.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / Math.max(L[j] - L[j - 1], 1e-9), a = p[j - 1], b = p[j]; pins.push({ id: id - m, x: mix(a[0], b[0], f), y: mix(a[1], b[1], f), z: mix(a[2], b[2], f) }); }
  lastPins = pins; return pins;
}
const near = (pins, c, dx) => { let b = null, m = 1e9; for (const q of pins) { const d = Math.hypot(q.x - c.x - dx, q.y - c.y) + Math.abs(q.z - c.z) * .2; if (d < m) { m = d; b = q; } } return b; };

// ------------------------------------------------------------------ building one derailleur
const root = new THREE.Group(), bikeG = new THREE.Group(); scene.add(root, bikeG); let parts = [], tubes = {}, inst = null, fixed = {};
function part(geo, m, grp, layer, local) { if (!G[geo]) return null; const o = new THREE.Mesh(G[geo], MATS[m]); o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = true; root.add(o); const r = { o, grp, layer, local: local || null }; parts.push(r); return r; }
function tube(name, m) { const o = new THREE.Mesh(new THREE.BufferGeometry(), MATS[m]); o.castShadow = o.receiveShadow = true; root.add(o); tubes[name] = o; return o; }
function setTube(o, pts, r, seg = 40, rad = 8) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rad); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); o.geometry.dispose(); o.geometry = g; }
function build() {
  for (const r of parts) root.remove(r.o); for (const k in tubes) { root.remove(tubes[k]); tubes[k].geometry.dispose(); } parts = []; tubes = {}; fixed = {};
  const k = S.tier, t = T[k], di = t.di2, b = k + '.body', up = k === 'ultegra' || k === 'dura', lp = m => mul(FR, m);
  part(k + '.outer', k + '.link', 'outer', 'outer'); part('pins', up ? 'bolt' : 'silver', 'outer', 'outer'); part('inner', 'dark', 'inner', 'inner'); part('inner.pins', 'steel', 'inner', 'inner');
  part(k + '.knuckle', k + '.shell', 'knuckle', 'knuckle'); part(k + '.cage.o', k + '.cage', 'cage', 'cageo'); part(k + '.cage.i', k + '.cage', 'cage', 'cagei'); part(k + '.cage.bolts', up ? 'bolt' : 'silver', 'cage', 'cageo');
  fixed.g = part('pulley', 'resin', 'cage', 'pulley'); fixed.gb = part('bearing', 'steel', 'cage', 'pulley'); fixed.t = part('pulley', 'resin', 'cage', 'pulley'); fixed.tb = part('bearing', 'steel', 'cage', 'pulley');
  part(k + '.base', b, 'base', 'base'); part(k + '.mount', k === 'ultegra' ? 'bolt' : 'silver', 'base', 'base');
  if (di) {
    part('di2.tub', 'resin', 'base', 'base'); part(k + '.shell', k + '.shell', 'base', 'cover'); fixed.led = part('dot', 'led', 'base', 'cover', lp(tr(-22, 1, 18.7)));
    part('pcb', 'pcb', 'base', 'pcb'); part('chips', 'chip', 'base', 'pcb'); part('pads', 'gold', 'base', 'pcb'); part('motor', 'alu', 'base', 'motor');
    fixed.worm = part('worm', 'brass', 'base', 'motor'); fixed.spur = part('spur', 'brass', 'base', 'gears'); fixed.pin = part('pinion', 'gear', 'base', 'gears'); fixed.wheel = part('wheel', 'gear', 'base', 'base'); part('shaft', 'steel', 'base', 'base', lp(basis(new V3(), new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0))));
    tube('wire', 'rubber');
  } else {
    if (k === 'sora') { part('screws', 'steel', 'base', 'base'); part(k + '.barrel', 'resin', 'base', 'cable'); } else part(k + '.barrel', 'resin', 'base', 'cable'); part('clamp', 'silver', 'outer', 'cable', tr(K.E3.x * ROUTE[k].dy, K.E3.y * ROUTE[k].dy, K.E3.z * ROUTE[k].dy));
    tube('housing', 'rubber'); tube('cable', 'accent'); tube('spring', 'accent');
  }
  fixed.cass = part(t.cass, 'cog', 'cass', 'cass'); fixed.hub = part('hub' + t.n, 'dark', 'cass', 'cass'); part('axle', 'silver', 'fix', 'cass'); part(hanger(K.CASS[t.cs].drop), 'alu', 'fix', 'cass'); fixed.ring = part('ring50', 'dark', 'fix', 'cass'); fixed.ring34 = part('ring34', 'dark', 'fix', 'cass');
  if (!inst && G['chain.i']) inst = ['i', 'o'].map(x => { const m = new THREE.InstancedMesh(G['chain.' + x], MATS[x === 'i' ? 'chainI' : 'chainO'], 124); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; });
  routed = cabled = ''; dressBike();
}
// wide cassettes need the derailleur to hang lower: stretch the hanger below the axle
function hanger(drop) { if (!drop) return 'hanger'; const k = 'hanger+' + drop; if (!G[k]) { const g = G[k] = G.hanger.clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = s5((-p.getY(i) - 9) / 9); p.setXY(i, p.getX(i) - .25 * drop * f, p.getY(i) - drop * f); } p.needsUpdate = true; g.computeBoundingSphere(); } return k; }
// ------------------------------------------------------------------ the bike: frame, front derailleur, levers
let B = null, routed = '', cabled = '';
const MID = -65, LEVER = { big: new V3(1030, 522, 206), small: new V3(1024, 508, 203) };       // pivots, measured from the bike's centre line
function buildBike() {
  if (B || !G['bike.saddle']) return; B = { hit: [], fd: {}, side: [], own: [] }; const I = new M4(), a = (g, m, mt, tag) => { if (!G[g]) return null; const o = new THREE.Mesh(G[g], MATS[m]); o.matrixAutoUpdate = false; if (mt) o.matrix.copy(mt); o.castShadow = o.receiveShadow = true; bikeG.add(o); if (tag) { o.userData.tag = tag; B.hit.push(o); } return o; };
  B.saddle = [a('bike.saddle', 'saddle'), a('bike.rails', 'spoke')]; B.seat = []; B.seatAt = 0; const c = tr(0, 0, MID);
  for (const [sd, q] of [['r', 1], ['l', -1]]) {
    const M = mul(c, new M4().makeScale(1, 1, q));
    B.side.push({ sd, M, pin: a('ck.pin', 'dark', M, 'bar'), hood: a('ck.hood.std', 'hood', M, 'bar'), cover: a('ck.cover.std', 'black', M, 'bar'), blade: a('ck.blade', 'blade', M, sd + '1'), paddle: a('ck.paddle', 'mould', M, sd + '0'), a: a('ck.btn.a', 'mould', M, sd + '1'), b: a('ck.btn.b', 'smooth', M, sd + '0') });
  }
  const F = B.fd, at = tr(RING.x, RING.y, RING.z), p = (n, m) => F[n] = a('fd.' + n, m, at, 'fd');
  for (const [n, m] of [['mech', 'mould'], ['sora', 'mould'], ['box.tall', 'mould'], ['box.low', 'mould'], ['nut.mech', 'chrome'], ['nut.di2', 'silver'], ['band', 'chrome'], ['low.a', 'chrome'], ['low.b', 'chrome'], ['pad', 'skid'], ['tip', 'tipm'], ['in', 'chrome'], ['l1.trap', 'mould'], ['l1.bar', 'shiny'], ['l1.cut', 'shiny'], ['l1.tall', 'navy'], ['l1.clamp', 'silver'], ['l2', 'dark']]) p(n, m);
  B.hub = [0, 1].map(() => a('wheel.hub', 'black')); B.rotor = [0, 1].map(() => a('wheel.rotor', 'steel')); B.w = []; B.cr = a('crank', 'black');
  B.p = ['.r', '.l'].map(sd => ({ sd, o: ['pd.body', 'pd.plates', 'pd.axle', 'pd.bind'].map((g, i) => a(g, ['mould', 'plate', 'steel', 'mould'][i])) }));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: .22 })); fl.rotation.x = -Math.PI / 2; fl.position.set(492, -341, MID); fl.receiveShadow = true; ground = new THREE.Group(); ground.matrixAutoUpdate = false; ground.add(fl); bikeG.add(ground); B.floor = fl;
  fitBike(ride_);
}
// each tier brings its own front derailleur body and its own way of shifting at the lever
function dressBike() {
  if (!B) return; const k = S.tier, d = !!T[k].di2, F = B.fd, up = k === 'ultegra' || k === 'dura', on = { mech: k === 'tiagra' || k === '105', sora: k === 'sora', 'box.tall': k === '105di2', 'box.low': up, 'nut.mech': !d, 'nut.di2': d, 'low.a': !d, pad: !d, 'low.b': d, 'l1.trap': k === 'tiagra' || k === '105', 'l1.bar': k === '105di2', 'l1.cut': up, 'l1.tall': k === 'sora', 'l1.clamp': k === 'sora' };
  for (const n in on) F[n].visible = on[n];
  F.band.material = MATS[k + '.band']; F['low.a'].material = F['low.b'].material = F.in.material = MATS[k + '.low']; for (const q of B.side) if (q.pin) q.pin.visible = k !== 'sora'; F['l1.cut'].material = MATS[k === 'dura' ? 'shiny' : 'ultegra.shell'];
  for (const q of B.side) { q.paddle.visible = !d; q.a.visible = q.b.visible = d; q.blade.material = MATS[k + '.blade.' + q.sd]; q.cover.material = MATS[k + '.cover.' + q.sd]; q.hood.material = MATS[k + '.hood.' + q.sd]; const l = leverKind(); q.hood.geometry = G['ck.hood.' + l]; q.cover.geometry = G['ck.cover.' + l]; q.blade.geometry = G[k === 'sora' ? 'ck.blade.c' : 'ck.blade']; }
  MATS.jersey.color.set(T[k].col).convertSRGBToLinear();
  for (const q of B.p) q.o[3].material = MATS[k + '.bind' + q.sd];
}
const pitch = y => -.16 - .10 * (y - RING.y) / 172.5;          // the shoe points down a little, more so over the top
const ROT = (p, x, y) => mul(tr(p.x, p.y, p.z), new M4().makeRotationX(x), new M4().makeRotationY(y || 0), tr(-p.x, -p.y, -p.z));
function poseBike(f, C) {
  const al = Math.asin(clamp((mix(-7.5, 0, f) + 3.75) / 22, -.4, .4)), R = new M4().makeRotationX(-al), F = B.fd;
  const L1 = mul(tr(RING.x, RING.y + 150, RING.z - 13.5), R), CG = tr(RING.x, RING.y + 21.68 - 22 * Math.cos(al), RING.z - 3.75 + 22 * Math.sin(al));
  for (const n of ['trap', 'bar', 'cut', 'tall', 'clamp']) F['l1.' + n].matrix.copy(L1); F.l2.matrix.copy(mul(tr(RING.x, RING.y + 146, RING.z - 24.5), R)); for (const n of ['band', 'low.a', 'low.b', 'pad', 'tip', 'in']) F[n].matrix.copy(CG);
  for (const q of B.side) { const g = press(q.sd + '1'), h = press(q.sd + '0'); q.blade.matrix.copy(mul(q.M, ROT(LEVER.big, T[S.tier].di2 ? 0 : .24 * g))); q.paddle.matrix.copy(mul(q.M, ROT(LEVER.small, .26 * Math.max(g, h)))); q.a.matrix.copy(mul(q.M, tr(0, 0, -2 * g))); q.b.matrix.copy(mul(q.M, tr(0, 0, -2 * h))); }
  for (const q of B.w) { const W = mul(tr(q.x, 0, MID), rz(Th - rolled / wheelR)); q.m.forEach(o => o.matrix.copy(W)); q.r.matrix.copy(mul(tr(q.x, 0, -109), rz(Th - rolled / wheelR))); } B.cr.matrix.copy(C);
  const a = new V3(172.5, 0, 0).applyMatrix4(C), b = new V3(-172.5, 0, 0).applyMatrix4(C); const PM = [mul(tr(a.x, a.y, a.z + 27), rz(pitch(a.y))), mul(tr(b.x, b.y, b.z - 118), rz(pitch(b.y)), new M4().makeScale(1, 1, -1))]; B.p.forEach((q, i) => q.o.forEach(o => o.matrix.copy(PM[i])));
}
// ------------------------------------------------------------------ state over time
let time = 0, Th = 0, ev = [], from = 5, layer = 0, slow = 1, fev = [], fromR = 1, crank = 0;
const ringPh = [0, 0], held = {};
const press = k => { const x = wall - (held[k] === undefined ? -9 : held[k]); return x < .08 ? s5(x / .08) : 1 - s5((x - .14) / .22); };
// 0 is the small ring, 1 the big one; the chain answers a moment after the cage has pushed it
function ringAt(t, chainSide) { let c = fromR; for (const e of fev) c += e.d * s5((t - e.t - (chainSide ? .12 : 0)) / (chainSide ? .3 : e.di ? .32 : .24)); return clamp(c); }
function cogAt(t, chainSide) { let c = from; for (const e of ev) { const x = t - e.t - (chainSide ? .08 : 0); if (x <= 0) continue; const D = chainSide ? .11 : e.di ? .15 : .16, u = x / D; c += e.d * (s5(u) + (chainSide || e.di || u < .7 ? 0 : .07 * Math.exp(-(x - D * .7) * 22) * Math.sin((x - D * .7) * 42))); } return c; }
const W0 = 4;                                    // wheel speed, rad/s
const LAYERS = { cover: [0, 106], pcb: [.16, 56], gears: [.32, 40], motor: [.48, 27], outer: [.64, 18], cageo: [.8, 26], cagei: [.8, -26] }, LMECH = { outer: [0, 62], cable: [.30, 34], cageo: [.62, 30], cagei: [.62, -30], inner: [.45, -20] };
const NOTES = {
  di2: [['Shell', 'cover', [-15, 6, 23], 1, -.3], ['Wireless board', 'pcb', [-15, -11, 16], 1, .6], ['Reduction gears', 'gears', [-13, -1, 13], -1.2, -.5], ['Motor and worm', 'motor', [-18, 3, -2], -2.6, -.3], ['Outer link', 'outer', [36, 4, 6], 1.3, -.7], ['Inner link', 'inner', [15, -8, -18], -2, .9], ['Cage', 'cageo', null, 1.5, .5]],
  mech: [['Outer link', 'outer', [21, 6, 8], 1, -.7], ['Cable pulls the link in', 'cable', [8, -15, 1], 3.2, 1.5], ['Spring pushes it back', 'spring', [1, -5, 7], -2.8, -.5], ['Inner link', 'inner', [30, -8, -18], -2, 1.6], ['Cage keeps the chain tight', 'cageo', null, 1.4, .5]],
};
function offs(l) { const q = (T[S.tier].di2 ? LAYERS : LMECH)[l]; return q ? q[1] * s5((layer - q[0]) / .24) : 0; }
let wall = 0;                                      // hands and levers keep their own pace, however fast the rider pedals
function frame(dt) {
  wall += dt * Math.min(1, slow); dt *= slow; time += dt; const t = T[S.tier], C = K.CASS[t.cs], { t: cogs, pi } = C, w = calm ? 1e6 : W0;
  while (ev.length && time - ev[0].t > 3) from += ev.shift().d; while (fev.length && time - fev[0].t > 9) fromR += fev.shift().d;
  layer += (S.layers - layer) * (1 - Math.exp(-dt / slow * 9)); const c = cogAt(time), z = -pi * c, nowT = interp(cogAt(time, 1), cogs.map((_, i) => i), cogs), ringT = mix(...RT, ringAt(time, 1)), wr = w * nowT / ringT;
  if (!calm) { Th -= W0 * dt; trav += W0 * nowT / TAU * dt; crank -= W0 * nowT / ringT * dt; }
  const re = b => ringAt(time - b / wr, 1), ce = b => clamp(cogAt(time - b / w, 1), 0, t.n - 1), zz = clamp(z, C.z[0], 0), th = mix(interp(zz, C.z, C.th34), interp(zz, C.z, C.th50), (re(0) + re(1.1) + re(2.2) + re(3.3)) / 4), po = pose(z, th), hang = tr(-.25 * C.drop, -C.drop, 0);
  for (const k in po) if (k !== 'a') po[k] = mul(hang, po[k]); po.fix = new M4();
  const g = K.G0.clone().applyMatrix4(po.cage), T0 = K.T0.set(K.G0.x, K.G0.y - C.L, 0), tt = T0.clone().applyMatrix4(po.cage), pins = chain(C, ce, re, Th, g, tt, dt), E = {}, FW = mul(hang, FR);
  for (const l of ['cover', 'pcb', 'gears', 'motor', 'outer', 'cable', 'inner', 'cageo', 'cagei', 'pulley', 'base', 'knuckle', 'cass']) { const d = offs(l), dir = l.startsWith('cage') ? new V3(0, 0, 1) : K.O; E[l] = tr(dir.x * d, dir.y * d, dir.z * d); }
  po.cass = rz(Th);
  const qg = near(pins, g, TP), qt = near(pins, tt, -TP), spin = (q, c0, o) => mul(tr(o.x, o.y, o.z), rz(Math.atan2(q.y - c0.y, q.x - c0.x) - th));
  fixed.g.local = fixed.gb.local = spin(qg, g, K.G0); fixed.t.local = fixed.tb.local = spin(qt, tt, K.T0);
  if (t.di2) {
    const wo = 20 * po.a, ay = basis(new V3(0, K.WW, 0), new V3(1, 0, 0), new V3(0, 0, -1), new V3(0, 1, 0));
    fixed.worm.local = mul(FR, tr(K.WX, K.WW, 0), rz(wo), tr(-K.WX, -K.WW, 0), FRi); fixed.spur.local = mul(FR, tr(K.WX, K.WW, 11.4), rz(wo)); fixed.pin.local = mul(FR, tr(K.MX, K.WW + 3.2, 11.4), rz(-wo * 19 / 9 + .165)); fixed.wheel.local = mul(FR, ay, rz(-po.a + .05));
    const open = layer > .02; for (const r of parts) if (['pcb', 'gears', 'motor'].includes(r.layer) || r === fixed.wheel) r.o.visible = open;
  }
  // the cranks turn smoothly; the ring that carries the chain takes its tooth position from the links
  { const f = re(1.6), i = f > .5 ? 1 : 0; let q = null, m = 1e9; for (const p of pins) { const d = Math.abs(p.y - RING.y) + (p.x > RING.x ? 0 : 1e4); if (d < m) { m = d; q = p; } } if (f < .02 || f > .98) ringPh[i] = wrap(Math.atan2(q.y - RING.y, q.x - RING.x) - crank, TAU / RT[i]); }
  const CR = mul(tr(RING.x, RING.y, RING.z), rz(crank)); fixed.ring.local = mul(CR, rz(ringPh[1])); if (fixed.ring34) fixed.ring34.local = mul(tr(0, 0, RZ[0] - RZ[1]), CR, rz(ringPh[0]));
  const bare = layer > .04; if (inst) inst.forEach(o => o.visible = !bare);
  for (const r of parts) { if (r.layer === 'cass') r.o.visible = !bare; const e = E[r.layer] || E.base; r.o.matrix.copy(mul(e, po[r.grp], r.local || new M4())); }
  // cable, spring, wires; on a phone the housing leaves to the side, clear of the title
  const slim = cam.aspect < .95;
  if (!t.di2) {
    const cb = E.cable, bx = BARREL[S.tier], S0 = (bx ? v(bx.at).applyMatrix4(hang) : K.STOP.clone().applyMatrix4(FW)).applyMatrix4(cb), d = bx ? v(bx.dir) : K.SDIR.clone().transformDirection(FR), rt = ROUTE[S.tier], via = rt ? [pt(FW, ...rt.v1).applyMatrix4(cb), pt(FR, ...rt.v2).applyMatrix4(po.outer).applyMatrix4(cb)] : [], Q = new V3(K.CLAMP.x, K.CLAMP.y + 1 + (rt ? rt.dy : 0), K.CLAMP.z).applyMatrix4(FR).applyMatrix4(po.outer).applyMatrix4(cb), u = Q.clone().sub(via[1] || S0).normalize();
    const ck = [S.tier, po.a.toFixed(4), offs('cable').toFixed(2), offs('outer').toFixed(2)].join(), moved = ck !== cabled; cabled = ck;
    if (moved) setTube(tubes.cable, [S0.clone().addScaledVector(d, 6), S0, ...(via.length ? via : [S0.clone().lerp(Q, .5)]), Q, Q.clone().addScaledVector(u, 12)], .85, 44, 8);
    const sp = tubes.spring; sp.visible = offs('outer') > 9;
    if (sp.visible && moved) { const c0 = pt(FW, -.5, -.5, .5), pts = [], a = po.a, r = 7.7 * (1 - .12 * a), f = (an, y) => c0.clone().addScaledVector(K.X, Math.cos(an) * r).addScaledVector(K.O, Math.sin(an) * r).addScaledVector(K.E3, y), n = 60, dir = K.X.clone().multiplyScalar(Math.cos(a)).addScaledVector(K.O, Math.sin(a)); for (let i = 0; i <= n; i++) pts.push(f(Math.PI / 2 + i / n * (5 * TAU + a), -6.2 + 12.4 * i / n)); pts.unshift(pts[0].clone().addScaledVector(K.X, -9)); pts.push(pts[pts.length - 1].clone().addScaledVector(dir, 13)); setTube(sp, pts, .95, 220, 7); }
    const key = S.tier + S.bike + (S.bike ? ride_ : '') + slim + offs('cable').toFixed(1); if (routed !== key) { routed = key; const h = S0.clone().addScaledVector(d, bx ? 3.2 : 8), a = (x, y, zz) => h.clone().add(new V3(x, y, zz)); setTube(tubes.housing, S.bike ? [h, h.clone().addScaledVector(d, 9), a(-32, 8, 6), a(-40, 34, 12), a(-14, 66, 20), v(BIKES[ride_].end).add(new V3(-28, -4, 11)), v(BIKES[ride_].end)] : [h, h.clone().addScaledVector(d, 9), a(-32, 6, 1), a(-46, 22, 2), ...(slim ? [a(-62, 62, 0), a(-110, 98, -3), a(-420, 112, -5)] : [a(-54, 62, 0), a(-50, 140, -3), a(-36, 420, -5)])], 2.1, 70, 12); }
  } else { const key = S.tier + S.bike + slim; if (routed !== key) { routed = key; const h = pt(FW, -27, 3, -4), a = (x, y, zz) => h.clone().add(new V3(x, y, zz)); setTube(tubes.wire, S.bike ? [h, a(-8, 8, -1), a(-6, 26, 2), new V3(-30, 14, 10), new V3(14, 20, 8)] : [h, a(-8, 7, -2), a(-14, 24, -4), ...(slim ? [a(-28, 52, -6), a(-90, 78, -8), a(-420, 90, -8)] : [a(-14, 60, -6), a(-8, 140, -8), a(4, 420, -8)])], 1.3, 60, 8); } }
  // chain
  if (inst) { const n = [0, 0], X = new V3(), Y = new V3(), Z = new V3(), mm = new M4(); for (let i = 0; i < pins.length; i++) { const p = pins[i], q = pins[(i + 1) % pins.length], j = mod(p.id, 2); if (n[j] >= 124) continue; X.set(q.x - p.x, q.y - p.y, q.z - p.z).normalize(); Y.set(0, 0, 1).cross(X).normalize(); Z.crossVectors(X, Y); mm.makeBasis(X, Y, Z).setPosition((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); inst[j].setMatrixAt(n[j]++, mm); } inst.forEach((o, j) => { o.count = n[j]; o.instanceMatrix.needsUpdate = true; }); }
  bikeG.visible = S.bike && !!B; rock(); if (bikeG.visible) { poseBike(ringAt(time), CR); spokes_(); poseRider(); B.floor.visible = S.view !== 'levers'; }
  chainSound(dt, cogs, cogAt(time, 1));
  notes(E, po);
}
function notes(E, po) {
  const el = $('lines'); if (layer < .03) { if (el.firstChild) el.textContent = ''; return; } const w = innerWidth, h = view.h, sc = clamp(w / 1100, .45, 1); let out = '';
  for (const [full, l, p, dx, dy] of NOTES[T[S.tier].di2 ? 'di2' : 'mech']) {
    const txt = w < 760 ? full.split(/ (?:pulls|pushes|keeps|and) /)[0] : full;
    const key = l === 'spring' ? 'outer' : l === 'inner' ? (T[S.tier].di2 ? 'outer' : 'inner') : l, al = clamp((Math.abs(offs(key)) / Math.abs(((T[S.tier].di2 ? LAYERS : LMECH)[key] || [0, 1])[1]) - .35) / .4); if (al <= 0) continue;
    let q = p ? pt(FR, ...p) : K.T0.clone().add(new V3(0, 14, 7)).applyMatrix4(po.cage); if (p) q.applyMatrix4(l === 'outer' || l === 'inner' ? po[l] : po.base); if (E[l]) q.applyMatrix4(E[l]); q.project(cam); if (q.z > 1) continue;
    const x = (q.x * .5 + .5) * w, y = (-q.y * .5 + .5) * h, L = 74 * sc * al, ex = x + dx * L, ey = y + dy * 46 * sc, kx = x + Math.sign(dx) * Math.min(Math.abs(dy) * 46 * sc, Math.abs(dx) * L * .8), end = dx > 0, tw = txt.length * 7.8, tx = end ? Math.min(ex + 8, w - tw - 10) : Math.max(ex - 8, tw + 10);
    out += `<g opacity="${al.toFixed(2)}"><path d="M${x.toFixed(1)} ${y.toFixed(1)}L${kx.toFixed(1)} ${ey.toFixed(1)}L${(end ? tx - 8 : tx + 8).toFixed(1)} ${ey.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/><text x="${tx.toFixed(1)}" y="${(ey + 5).toFixed(1)}" text-anchor="${end ? 'start' : 'end'}">${txt}</text></g>`;
  } el.innerHTML = out;
}
// ------------------------------------------------------------------ camera
const view = { h: innerHeight }; let move = null;
const PIP = { rear: { p: [-150, -52, 330], t: [-4, -78, -14] }, front: { p: [270, 118, 300], t: [372, 34, -24] } };
// the free height between the title and the buttons
const SLIM = matchMedia('(max-width:1179px),(max-height:699px)'), aside = () => innerWidth >= 600 && innerHeight <= 500 ? 70 : S.view === 'rider' && !SLIM.matches ? 120 : 0;       // room for the bike picker on a phone held sideways
function band() { const w = innerWidth, short = w >= 600 && innerHeight <= 500; return [w <= 760 && !short ? 72 : 18, view.h - (short ? 68 : 124)]; }
function VIEW() {
  const as = cam.aspect, narrow = as < .95 ? 1.55 : as < 1.35 ? 1.18 : 1, d = K.CASS[T[S.tier].cs].drop, away = (q, f) => ({ t: q.t, p: q.p.map((x, i) => q.t[i] + (x - q.t[i]) * f) });
  if (S.tour >= 0) { const q = STEPS[S.tour].cam(!!T[S.tier].di2, d); return away(q, as < .95 ? 1.5 : as < 1.35 ? 1.2 : 1); }
  if (S.view === 'bike') { const [a, b] = band(), w = innerWidth, H = view.h, k = Math.max(.02, Math.min((b - a - (w <= 520 ? 34 : 0)) / 1130, w / 1800)), D = H / (k * .4617), y = 150 + ((a + b + (w <= 520 ? 34 : 0)) / 2 - H / 2) / k; const x = 500 + aside() / k; return { p: [x - D * .05, y + D * .075, -65 + D], t: [x, y, -65] }; }
  if (S.view === 'rider') {                       // fill the free band between the title and the view buttons
    const [a, b] = band(), w = innerWidth, H = view.h, k = Math.max(.02, Math.min((b - a) / 1700, w / 1840)), D = H / (k * .4617), y = 478 + ((a + b) / 2 - H / 2) / k; const x = 500 + aside() / k; return { p: [x + D * .324, y + D * .086, -65 + D * .942], t: [x, y, -65] };
  }
  if (S.view === 'front') return away({ p: [286, 150, 420], t: [398, 18, -22] }, as < .95 ? 1.5 : as < 1.35 ? 1.12 : 1);
  if (S.view === 'levers') { const D = Math.max(840, (as < 1 ? 500 : 640) / (.4617 * as)), y = as < 1 ? 572 : 545; return { p: [1000 + D * .97, y + D * .24, MID], t: [1000, y, MID] }; }
  return S.layers > .05 ? { p: [-22 - 322 * narrow, 22 - d, 30 + 290 * narrow], t: [-22, -36 - d, 30] } : narrow > 1.5 ? { p: [-126, -36, 780], t: [-6, -62 - d / 2, -10] } : { p: [-140, -62, 500 * narrow], t: [-4, -86 - d / 2, -10] };
}
let live = false, touched = false;                // no camera moves until the first pose is set
function go(ms = 900) { if (!live) return; touched = false; const q = VIEW(); move = { t: 0, d: calm ? 1 : ms, p0: cam.position.clone(), g0: orbit.target.clone(), p1: v(q.p), g1: v(q.t) }; }
// a tap on a lever is not a camera move: only a real drag, pinch or scroll takes the camera over
{ const at0 = {}, took = () => { move = null; touched = true; }; cv.addEventListener('pointerdown', e => { at0[e.pointerId] = [e.clientX, e.clientY]; }); cv.addEventListener('pointermove', e => { const a = at0[e.pointerId]; if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 6) took(); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { delete at0[e.pointerId]; }); cv.addEventListener('wheel', took, { passive: true }); }
let sized = '';
function size() {
  const w = Math.max(innerWidth, 1), k = $('dock').offsetHeight, h = Math.max(innerHeight, k + 80), pr = Math.min(devicePixelRatio, 2) * QUAL[qual], key = [w, h, k, pr].join(); pipR = null; for (const n in padW) delete padW[n]; if (sized === key) return false; sized = key;
  cv.style.height = $('lines').style.height = h - k + 'px'; $('word').style.bottom = k + 'px'; document.documentElement.style.setProperty('--dock', k + 'px'); if (gl.getPixelRatio() !== pr) gl.setPixelRatio(pr); gl.setSize(w, h - k, false); view.h = h - k; cam.aspect = w / (h - k); cam.updateProjectionMatrix(); return true;
}
// ------------------------------------------------------------------ sound
// Recorded sound (all CC0, from the FSD50K / Freesound collection): a real bike on a stand with the
// cranks turned by hand (yurkobb 274480), real gear changes (ChemiCatz 267908, 13GPanska_Lakota_Jan
// 378367) and a small lens motor for the electronic tiers (215156).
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
let sndT = 0;
function chainSound(dt, cogs, c) {
  if (!bus || ac.state !== 'running') return; const t = ac.currentTime, teeth = interp(c, cogs.map((_, i) => i), cogs);
  const d = cam.position.distanceTo(orbit.target), near = clamp(430 / Math.max(d, 200), .32, 1.35), open = 1 - .8 * s5(layer * 4);
  busy *= Math.exp(-dt * 5); if (Math.abs(c - Math.round(c)) > .02) busy = 1;       // the chain works harder while it climbs
  if ((sndT -= dt) > 0) return; sndT = .06;
  bus.run.gain.setTargetAtTime(S.sound && !calm ? .8 * near * open * (1 + .35 * busy) : 0, t, .12);
  bus.src.playbackRate.setTargetAtTime(clamp((teeth / 18) ** .22, .88, 1.16) * Math.min(slow, 7) ** .35, t, .1);  // bigger cog, faster chain
  bus.far.frequency.setTargetAtTime(clamp(14000 * near, 4500, 14000), t, .12);
}
function click(di, deep) {
  if (!S.sound) return; wake(); if (!bus) return; const l = bus.B[di ? 'motor' : 'cable'], s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = l[turn++ % l.length]; s.playbackRate.value = (deep ? .84 : 1) * (.97 + Math.random() * .06); g.gain.value = .8; s.connect(g).connect(ac.destination); s.start();
}
// ------------------------------------------------------------------ controls
let fitted = '';
function fitWord() {                              // the tier name fills 88% of the width, whatever font arrives
  const b = $('word').firstChild, key = [b.textContent, innerWidth, view.h, document.fonts && document.fonts.check('700 40px Archivo')].join(); if (fitted === key) return; fitted = key; b.style.fontSize = '100px'; const w = b.getBoundingClientRect().width || 1; b.style.fontSize = Math.min(88 * innerWidth / w, view.h * .62) + 'px';
}
let pipOf = 'rear';
function show() {
  const t = T[S.tier], c = K.CASS[t.cs].t, st = document.documentElement.style; st.setProperty('--bg', S.bike ? PAPER : t.col); st.setProperty('--ink', S.bike ? '#121214' : t.ink); $('name').textContent = t.name; $('spec').textContent = t.spec; $('word').firstChild.textContent = t.name.replace(' Di2', '').toUpperCase(); $('word').firstChild.style.opacity = S.bike ? 0 : .36; fitWord();
  $('teeth').textContent = c[S.cog] + ' teeth'; $('pos').textContent = `Cog ${S.cog + 1} of ${t.n}`; $('down').disabled = S.cog === 0; $('up').disabled = S.cog === t.n - 1; $('snd').setAttribute('aria-pressed', S.sound); $('pct').textContent = Math.round(S.layers * 100) + '%'; if (+$('layers').value !== Math.round(S.layers * 100)) $('layers').value = S.layers * 100;
  [0, 1].forEach(i => $('r' + RT[i]).setAttribute('aria-pressed', S.ring === i)); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); document.body.classList.toggle('levers', S.view === 'levers' && S.tour < 0); document.body.classList.toggle('bikeview', S.bike); document.body.classList.toggle('onbike', (S.view === 'bike' || S.view === 'rider') && S.tour < 0); if (B) showBike(); document.body.classList.toggle('riding', S.view === 'rider' && S.tour < 0); ['w', 'm'].forEach(k => $('v-' + k).setAttribute('aria-pressed', who === k)); document.body.classList.toggle('touring', S.tour >= 0);
  document.querySelectorAll('#tiers button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === S.tier));
  $('pl1').disabled = S.ring === 1; $('pl0').disabled = S.ring === 0; $('pr1').disabled = S.cog === t.n - 1; $('pr0').disabled = S.cog === 0;
  if (S.tour >= 0) { const q = STEPS[S.tour]; $('tt').textContent = q.t(t.di2); $('tx').textContent = q.x(t.di2, t); $('tn').textContent = `${S.tour + 1} of ${STEPS.length}`; $('tb').disabled = S.tour === 0; $('tf').textContent = S.tour === STEPS.length - 1 ? 'Done' : 'Next'; }
}
// right hand moves the chain at the back, left hand at the front; the bigger lever always goes to the bigger wheel
function shift(d) { if (!live) return; const n = T[S.tier].n, c = clamp(S.cog + d, 0, n - 1); if (c === S.cog) return; ev.push({ t: time, d: c - S.cog, di: T[S.tier].di2 }); held['r' + (d > 0 ? 1 : 0)] = wall; S.cog = c; pipOf = 'rear'; click(T[S.tier].di2); show(); }
function front(i) { if (!live || i === S.ring) return; fev.push({ t: time, d: i - S.ring, di: T[S.tier].di2 }); held['l' + i] = wall; S.ring = i; pipOf = 'front'; click(T[S.tier].di2, true); show(); }
function look(v) { if (!live || v !== 'rear' && !B) return; if (v !== S.view && (v === 'rear' || S.view === 'rear' || (v === 'rider') !== (S.view === 'rider') || (v === 'levers') !== (S.view === 'levers') || roll)) ghost(300); S.view = v; if (v === 'bike' || v === 'rider') ahead(); if (v !== 'rear') S.layers = 0; if (v !== 'levers') $('pads').style.opacity = '0'; pipOf = 'rear'; go(v === 'rear' && layer < .1 ? 1100 : 1500); if (v === 'rider') ride(who); else show(); }
let want = '';                              // a tier tapped before its parts arrived
function pick(k) { if (k !== S.tier && !(G[k + '.outer'] && G[T[k].cass])) { want = k; document.querySelectorAll('#tiers button').forEach(b => b.toggleAttribute('data-wait', b.dataset.k === k)); loadTier(k).then(() => { if (want === k) pick(k); }, () => { if (want !== k) return; want = ''; document.querySelectorAll('[data-wait]').forEach(b => b.removeAttribute('data-wait')); note('tier', 'That group did not load. Tap it to try again.', 6000); }); return; } want = ''; document.querySelectorAll('[data-wait]').forEach(b => b.removeAttribute('data-wait')); if (k === S.tier) return; ghost(); const f = S.cog / (T[S.tier].n - 1); S.tier = k; S.cog = Math.round(f * (T[k].n - 1)); from = S.cog; ev = []; build(); if (S.view === 'rear' && !touched) go(500); show(); }
// ------------------------------------------------------------------ the guided tour
let tick = 0, beat = 0;
const STEPS = [
  { t: () => 'One chain, many sizes of wheel', x: (d, t) => `The bigger the cog at the back, the easier it is to pedal. This cassette has ${t.n}. The derailleur hangs below it and decides which cog the chain runs on.`, every: 1.5, act: i => sweep(i), cam: (d, h) => ({ p: [-190, 10, 470], t: [0, -52 - h / 2, -14] }) },
  { t: d => d ? 'A motor does the pulling' : 'A cable does the pulling', x: d => d ? 'Press the button and a small motor spins a worm gear. The gears trade speed for strength, enough to swing the whole arm. The parts inside are simplified here.' : 'Press the lever and it pulls the cable. The cable tugs on the outer link and swings the whole arm. Let the cable go and a spring brings it back.', layers: 1, every: 1.4, act: i => sweep(i), cam: (d, h) => d ? { p: [-190, 36 - h, 230], t: [-32, -14 - h, 34] } : { p: [-230, 4 - h, 220], t: [-24, -46 - h, 22] } },
  { t: () => 'Two links keep it straight', x: () => 'The body, the two links and the lower knuckle form a parallelogram. That is why the cage slides sideways under the cogs without tipping over.', every: 1.1, act: i => sweep(i), cam: (d, h) => ({ p: [-250, -190 - h, 150], t: [-24, -74 - h, -8] }) },
  { t: () => 'The top pulley leads the chain', x: () => 'Here it is in slow motion. The top pulley moves first and takes the chain with it, and the teeth of the next cog pick the chain up.', slow: .3, every: 1.3, act: i => shift(i % 2 ? -1 : 1), start: 7, cam: (d, h) => ({ p: [215, -112, 150], t: [4, -52 - h / 2, -20] }) },
  { t: () => 'The lower pulley takes up the slack', x: () => 'A small cog needs less chain than a big one. A spring swings the cage back to hold the rest tight, so watch the lower pulley as the gears change.', every: 1.7, act: i => jumpTo(i % 2 ? 1 : 0), cam: (d, h) => ({ p: [-60, -70, 480], t: [6, -76 - h / 2, -14] }) },
  { t: () => 'At the front, a cage pushes', x: () => 'There are two chainrings here. The front derailleur is a cage around the chain. It pushes the chain sideways until the other ring catches it.', view: 'front', every: 3.6, act: i => front(S.ring ? 0 : 1), cam: () => ({ p: [262, 150, 350], t: [388, 8, -22] }) },
];
function sweep(i) { const n = T[S.tier].n, k = i % (2 * n - 2); shift(k < n - 1 ? (S.cog === n - 1 ? -1 : 1) : S.cog === 0 ? 1 : -1); }
function jumpTo(e) { const n = T[S.tier].n; shift((e ? n - 1 : 0) - S.cog); }
function tour(i) {
  const nv = STEPS[i] && STEPS[i].view || 'rear'; if (B && (nv !== 'rear') !== S.bike) ghost(300);
  if (i >= STEPS.length || i < 0) { S.tour = -1; slow = 1; S.layers = 0; S.view = 'rear'; go(1200); show(); return; }
  if (!B) return; const q = STEPS[i]; S.tour = i; S.view = q.view || 'rear'; S.layers = q.layers || 0; slow = q.slow || 1; tick = q.every - .9; beat = 0; if (q.start !== undefined) { const c = Math.min(q.start, T[S.tier].n - 2); if (c !== S.cog) { from = c; ev = []; S.cog = c; } } go(1300); show();
}
function tourTick(dt) { if (S.tour < 0) return; tick += dt; const q = STEPS[S.tour]; if (tick > q.every && !move) { tick = 0; q.act(beat++); } }
// ------------------------------------------------------------------ shift buttons that float beside each lever
const PADS = [['pr1', 1, 1], ['pr0', 1, 0], ['pl1', -1, 1], ['pl0', -1, 0]];
const padW = {};
function pads() {
  const far = move && move.t < move.d * .8 ? '0' : '1'; if ($('pads').style.opacity !== far) $('pads').style.opacity = far;
  const w = innerWidth, q = new V3(), slim = w < 700, top = slim ? 66 : 90, end = view.h - 104, Y = [492, 420].map(h => (-q.set(1048, h, MID).project(cam).y * .5 + .5) * view.h - 22); if (Y[1] - Y[0] < 50) { const m = (Y[0] + Y[1]) / 2; Y[0] = m - 25; Y[1] = m + 25; } const slide = Math.max(0, top - Y[0]) - Math.max(0, Y[1] - end);
  for (const [id, sd, up] of PADS) { const e = $(id); q.set(1048, 456, MID + sd * 206).project(cam); const x = (q.x * .5 + .5) * w, ew = padW[id] || (padW[id] = e.offsetWidth), right = x > w / 2, g = slim ? 24 : 34; e.style.transform = `translate(${clamp(right !== slim ? x + g : x - g - ew, 12, w - ew - 12).toFixed(1)}px,${(Y[up ? 0 : 1] + slide).toFixed(1)}px)`; }
}
$('tiers').innerHTML = KEYS.map((k, i) => `<button role="radio" data-k="${k}" id="t-${k}"><i style="height:${10 + i * 7}px;background:${T[k].col}"></i>${T[k].name}</button>`).join('');
$('tiers').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); }; $('up').onclick = () => shift(1); $('down').onclick = () => shift(-1); $('r34').onclick = () => front(0); $('r50').onclick = () => front(1);
$('layers').oninput = e => { if (!live) return; const was = S.layers > .05, v = S.view; if (S.bike) ghost(300); S.layers = e.target.value / 100; S.view = 'rear'; if (S.layers > .05 !== was || v !== 'rear') go(); show(); };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) look(b.dataset.v); }; $('how').onclick = () => tour(0); $('tf').onclick = () => tour(S.tour + 1); $('tb').onclick = () => tour(S.tour - 1); $('tc').onclick = () => tour(-1);
$('pl1').onclick = () => front(1); $('pl0').onclick = () => front(0); $('pr1').onclick = () => shift(1); $('pr0').onclick = () => shift(-1); $('snd').onclick = () => { S.sound = !S.sound; wake(); show(); };
// tapping the bike itself: the levers shift, the bar and the front derailleur bring you closer
const ray = new THREE.Raycaster(), at = new THREE.Vector2(); let down = null;
function hit(e) { if (!B || !S.bike || S.view === 'rider') return ''; const b = cv.getBoundingClientRect(); at.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(at, cam); for (const o of B.hit) if (!o.userData.fast) { o.userData.fast = 1; o.raycast = function (r, l) { const g = this.geometry; this.geometry = (g.hi || g).lo || g; THREE.Mesh.prototype.raycast.call(this, r, l); this.geometry = g; }; } const h = ray.intersectObjects(B.hit.filter(o => o.visible), false)[0]; if (h) return h.object.userData.tag; if (S.view !== 'levers') { const q = new V3(985, 480, MID); if (ray.ray.distanceToPoint(q) < 120) return 'bar'; if (ray.ray.distanceToPoint(q.set(385, 30, -25)) < 60) return 'fd'; } return ''; }
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || S.tour >= 0) return; const h = hit(e); if (S.view === 'levers') { if (h === 'r1') shift(1); else if (h === 'r0') shift(-1); else if (h === 'l1') front(1); else if (h === 'l0') front(0); } else if (h === 'fd') { if (S.view !== 'front') look('front'); else front(S.ring ? 0 : 1); } else if (h) look('levers'); });
let hover = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || hover) return; hover = requestAnimationFrame(() => { hover = 0; const t = hit(e); cv.style.cursor = t && !(S.view === 'levers' && t === 'bar') ? 'pointer' : 'grab'; }); });
addEventListener('keydown', e => { if (e.target.type === 'range' && e.key.startsWith('Arrow') || e.metaKey || e.ctrlKey || e.altKey) return; if (S.tour >= 0) { if (e.key === 'Escape') tour(-1); else if (e.key === 'ArrowRight') tour(S.tour + 1); else if (e.key === 'ArrowLeft') tour(S.tour - 1); return; } if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); shift(1); } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); shift(-1); } else if (KEYS[+e.key - 1]) pick(KEYS[+e.key - 1]); else if (e.key === 'f') front(S.ring ? 0 : 1); else if (e.key === 'b') look(S.view === 'bike' ? 'rear' : 'bike'); else if (e.key === 'n' && S.view !== 'rear') stepBike(1); else if (e.key === 'r') look(S.view === 'rider' ? 'rear' : 'rider'); else if (e.key === 'l') look(S.view === 'levers' ? 'rear' : 'levers'); else if (e.key === 's' && !e.repeat) sprint(); });
// ------------------------------------------------------------------ the rider: legs follow the cranks, everything else holds still
const RD = {}; let who = 'w';
const RM = { skin: 'skin', jersey: 'jersey', cuff: 'trim', collar: 'trim', shorts: 'bib', glove: 'trim', sock: 'sock', hair: 'hair', helmet: 'helmet', liner: 'foam', strap: 'strap', lens: 'lens', frame: 'trim', pony: 'hair', tie: 'strap', shoe: 'shoe', sole: 'solem', cleat: 'cleat', dial: 'dial' };
const FOOTED = ['shoe', 'sole', 'cleat', 'dial'];
async function addRider(k) {
  if (RD[k]) return RD[k].p; const R = RD[k] = { all: [], foot: [] };
  return R.p = (async () => {
    const r = await fetchAgain(`rider-${k}.json`, 1);
    const list = await parts_(await r.arrayBuffer()), I = R.info = list.pop(), far = {}, q = [...Array(25)].map(() => new THREE.Bone()); R.bones = q; R.sk = new THREE.Skeleton(q, q.map(() => new M4())); R.grp = new THREE.Group(); R.grp.visible = false;
    for (const d of list) if (d.name.endsWith('~')) far[d.name.slice(0, -1)] = geom(d);
    for (const d of list) {
      if (d.name.endsWith('~')) continue;
      const n = d.name.slice(2), g = Object.assign(geom(d), far[d.name] ? { lo: far[d.name] } : 0), m = MATS[n === 'skin' || n === 'hair' || n === 'pony' ? RM[n] + '.' + k : RM[n]], put = o => { o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.frustumCulled = false; R.grp.add(o); return o; };
      if (g.lo) g.lo.hi = g; if (d.J) { g.setAttribute('skinIndex', new THREE.BufferAttribute(d.J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(d.W, 4, true)); { const o = put(new THREE.SkinnedMesh(g, m)); o.name = d.name; o.bind(R.sk, new M4()); } }
      else if (FOOTED.includes(n)) R.foot.push([put(new THREE.Mesh(g, m)), put(new THREE.Mesh(g, m))]); else (R.stiff = R.stiff || []).push(put(new THREE.Mesh(g, m)));
    }
    const side = s => { const f = a => new V3(a[0], a[1], s > 0 ? a[2] : 2 * MID - a[2]), h = f(I.h), K0 = f(I.K), A0 = f(I.A); return { s, h, K0, A0, bt: limb(h, K0, A0, 1), bs: limb(h, K0, A0, 0), p0: pitch(RING.y + 172.5 * Math.sin(I.ph)) }; }; R.side = [side(1), side(-1)]; bikeG.add(R.grp); stock(R.grp.children.flatMap(o => [o.geometry, o.geometry.lo]));
  })();
}
// a bone's turn, from its direction and the axis of the knee
function limb(h, k, a, thigh) { const t = k.clone().sub(h), s = a.clone().sub(k), d = (thigh ? t : s).clone().normalize(), g = s.clone().cross(t).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new M4().makeBasis(d, g, d.clone().cross(g))); }
function kneeAt(h, a, l1, l2) { const d = a.clone().sub(h), L = Math.min(d.length(), (l1 + l2) * .9995), u = d.normalize(), p = new V3(1, .35, 0); p.addScaledVector(u, -p.dot(u)).normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); return h.clone().addScaledVector(u, x).addScaledVector(p, Math.sqrt(Math.max(l1 * l1 - x * x, 0))); }
const swing = (b, q, to, from) => b.matrixWorld.makeRotationFromQuaternion(q).premultiply(tr(to.x, to.y, to.z)).multiply(tr(-from.x, -from.y, -from.z));
// a shift: the finger presses with the lever or button, then lifts off a little and comes to rest again
const lift = k => { const x = wall - (held[k] === undefined ? -9 : held[k]); return x < .16 ? 0 : Math.sin(Math.PI * clamp((x - .16) / .42)) ** 1.5; }, ease = {}; let handT = 0;
function poseHands(R, I) {
  if (!I.fj) return; const low = PW[0] + PW[1], di = !!T[S.tier].di2 || low > .5, k = 1 - Math.exp(-Math.max(0, wall - handT) * 45), FA = R.poses ? blend3(I.fa, R.poses.map(p => p.fa.toArray())).normalize().toArray() : I.fa, FJ = I.fj.map((f, n) => f.map((a, j) => R.poses ? blend3(a, R.poses.map(p => p.fj[n][j])).toArray() : a)); handT = wall; const soft = (id, x) => ease[id] = ease[id] === undefined ? x : ease[id] + (x - ease[id]) * k;
  [1, -1].forEach((s, i) => {
    const id = i ? 'l' : 'r', g = soft(id + 'g', press(id + '1')), h = soft(id + 'h', press(id + '0')), G_ = soft(id + 'G', lift(id + '1')), H = soft(id + 'H', lift(id + '0'));
    const at = a => new V3(a[0], a[1], s > 0 ? a[2] : 2 * MID - a[2]), ax = new V3(FA[0], FA[1], s * FA[2]), curl = a => new THREE.Quaternion().setFromAxisAngle(ax, a * s);
    // index on the front of the brake lever, middle and ring behind it: [push with the big lever, push with the small one, lift]
    [[1, 0, G_], [di ? 0 : 1, di ? 1 : 1, di ? H : Math.max(G_ * .5, H)], [di ? 0 : 1, di ? .45 : 1, di ? H * .4 : Math.max(G_ * .4, H * .8)]].forEach(([a, b, up], n) => {
      const [K1, K2, tip] = FJ[n].map(at), p = di ? null : (a * g * .24 > b * h * .26 ? [LEVER.big, .24 * g * a] : [LEVER.small, .26 * h * b]), to = tip.clone();
      if (p) { const c = at([p[0].x, p[0].y, p[0].z + MID]); to.sub(c).applyAxisAngle(new V3(s, 0, 0), p[1]).add(c); }
      const q = new THREE.Quaternion().setFromUnitVectors(tip.clone().sub(K1).normalize(), to.sub(K1).normalize()), push = di ? a * g + b * h : 0;
      const far = di ? 1.45 : 1; q.multiply(curl(push * .05 - up * .20 * far)); const m = R.bones[13 + 6 * i + 2 * n].matrixWorld; swing(R.bones[13 + 6 * i + 2 * n], q, K1, K1);
      R.bones[14 + 6 * i + 2 * n].matrixWorld.multiplyMatrices(m, about(K2, ax, s * (push * .09 - up * .26 * far)));
    });
  });
}
function poseRider() {
  const on = S.view === 'rider', R = RD[who]; for (const k in RD) if (RD[k].grp) RD[k].grp.visible = on && k === who;
  const seat = on && R && R.info ? R.info.seat : 0; if (B.seatAt !== seat) { B.seatAt = seat; B.seat.forEach(o => o && o.matrix.copy(tr(-.29 * seat, seat, 0))); }
  if (!on || !R || !R.side) return; const I = R.info; poseBody(R); poseHands(R, I); const hip = q => { if (!R.poses) return q.h; const h = blend3(I.h, R.poses.map(p => p.h)); if (q.s < 0) h.z = 2 * MID - h.z; return swayed(h, R); }; const E = new THREE.Quaternion(), Zax = new V3(0, 0, 1);
  R.side.forEach((q, i) => {
    const H_ = hip(q);
    const an = crank + (i ? Math.PI : 0), cx = RING.x + 172.5 * Math.cos(an), cy = RING.y + 172.5 * Math.sin(an), pt_ = pitch(cy), co = Math.cos(pt_), si = Math.sin(pt_), A = new V3(cx + co * I.cl[0] - si * I.cl[1], cy + si * I.cl[0] + co * I.cl[1], MID + q.s * I.foot), kn = kneeAt(H_, A, ...I.l);
    const Qt = limb(H_, kn, A, 1).multiply(q.bt.clone().invert()), Qs = limb(H_, kn, A, 0).multiply(q.bs.clone().invert()), Qf = new THREE.Quaternion().setFromAxisAngle(Zax, pt_ - q.p0), b = R.bones, o = 1 + 6 * i;
    swing(b[o], E.clone().slerp(Qt, .5), H_, q.h); swing(b[o + 1], Qt, H_, q.h); swing(b[o + 2], Qt.clone().slerp(Qs, .5), kn, q.K0); swing(b[o + 3], Qs, kn, q.K0); swing(b[o + 4], Qs.clone().slerp(Qf, .5), A, q.A0); swing(b[o + 5], Qf, A, q.A0);
    const M = mul(tr(A.x, A.y, A.z), rz(pt_), new M4().makeScale(1, 1, q.s)); R.foot.forEach(f => f[i].matrix.copy(M));
  });
}
const notes_ = {}, offs_ = {};
function note(id, x, ms) { const e = $('load'); clearTimeout(offs_[id]); delete notes_[id]; if (x) notes_[id] = x; if (x && ms) offs_[id] = setTimeout(() => note(id, ''), ms); const t = Object.values(notes_).pop() || ''; e.textContent = t; e.hidden = !t; e.style.display = t ? '' : 'none'; }
function ride(k) {
  who = k; show(); if (RD[k] && RD[k].side) { note('rider', ''); return; } const b = $('v-' + k); b.setAttribute('aria-busy', 'true'); note('rider', 'Loading the rider');
  addRider(k).then(() => { if (who === k) note('rider', ''); }, e => { delete RD[k]; console.error(e); if (S.view === 'rider' && who === k) note('rider', 'The rider did not load. Tap Woman or Man to try again.', 6000); else if (who === k) note('rider', ''); }).finally(() => { b.removeAttribute('aria-busy'); show(); });
}
$('who').onclick = e => { const b = e.target.closest('button'); if (b) ride(b.dataset.w); };
// ------------------------------------------------------------------ five original bikes, one for each kind of road riding
const BIKES = {"aero": {"name": "Aero", "R": 340, "fx": 985, "hw": 14, "brake": "disc", "rim": "carbon", "end": [34.1, 44.6, 3.5]}, "climb": {"name": "Climber", "R": 340, "fx": 984, "hw": 14, "brake": "disc", "rim": "carbon", "end": [24.3, 41.3, 5.0]}, "endur": {"name": "Endurance", "R": 343, "fx": 1003, "hw": 16, "brake": "disc", "rim": "carbon", "end": [37.1, 43.2, 3.4]}, "gravel": {"name": "Gravel", "R": 356, "fx": 1026, "hw": 22.5, "brake": "disc", "rim": "alloy", "end": [34.7, 49.0, 4.7]}, "steel": {"name": "Classic steel", "R": 336, "fx": 982, "hw": 12.5, "brake": "rim", "rim": "silver", "end": [20.6, 49.0, 2.5]}}, BK = Object.keys(BIKES), BG = {};
let ride_ = 'aero', wantBike = '', wheelR = 340; const tint = Object.fromEntries(BK.map(k => [k, 0]));
const hx = h => new THREE.Color(h).convertSRGBToLinear();
// paint: [name, swatch, colour A, colour B, colour A turns to when seen from the side]; k = [side-on shift, carbon weave A, weave B, flake]
const PAINTS = {
  aero: [['Candy red over raw carbon', '#b3171b', '#a30d12', '#1b1c1f', '#c8371c', [.5, 0, 1, .55]], ['Deep blue over raw carbon', '#12479c', '#0a357f', '#1b1c1f', '#1d6fd0', [.6, 0, 1, .55]], ['Liquid silver over raw carbon', '#c4c8cd', '#aeb3b9', '#1b1c1f', '#e4e7ea', [.4, 0, 1, .7]]],
  climb: [['Pearl white over raw carbon', '#efece4', '#e6e2d8', '#1c1d20', '#c3cff2', [.75, 0, 1, .12]], ['Signal orange over raw carbon', '#ea5a1e', '#e04a12', '#1c1d20', '#ff8a3c', [.4, 0, 1, .15]], ['Emerald smoke over raw carbon', '#0e6a52', '#0b5a45', '#1c1d20', '#2aa27c', [.7, .75, 1, .3]]],
  endur: [['Teal to violet flip', '#2a6f86', '#0f5a62', '#0b1a22', '#7d3aa0', [1.5, 0, 0, .5]], ['Champagne pearl', '#c0a57c', '#b0925f', '#3a2f24', '#f0d5c2', [.9, 0, 0, .55]], ['Graphite metallic', '#4a4f57', '#33383f', '#111316', '#8b95a3', [.8, 0, 0, .8]]],
  gravel: [['Matt sand and olive', '#c9b792', '#c4b18a', '#48472f', '#d2c29f', [.2, 0, 0, .1]], ['Matt clay and black', '#b85c39', '#b2542f', '#242122', '#c4704c', [.2, 0, 0, .1]], ['Matt mist and slate', '#93a7b1', '#8a9fab', '#25323c', '#a6b8c1', [.2, 0, 0, .1]]],
  steel: [['Royal blue with cream panels', '#17428a', '#0c2f73', '#eadfc4', '#2f74cf', [.8, 0, 0, .4]], ['Racing green with cream panels', '#12482f', '#0a3a24', '#eadfc4', '#2b7a4c', [.6, 0, 0, .4]], ['Burgundy with cream panels', '#651527', '#560d1e', '#eadfc4', '#9c2a3c', [.6, 0, 0, .4]]],
};
const FINISH = { aero: [.45, .28, 1], climb: [.25, .3, 1], endur: [.5, .3, 1], gravel: [.15, .6, 0], steel: [.35, .24, 1] };
const MASK = {
  aero: 'pm=max(smoothstep(455.,250.,vP.x+vP.y*.22),smoothstep(905.,968.,vP.x));',
  climb: 'pm=1.-smoothstep(690.,691.5,vP.x+vP.y*.18);if(vP.x>860.)pm=max(pm,1.-smoothstep(148.,149.5,vP.y-(vP.x-900.)*.4));',
  endur: 'pm=smoothstep(170.,-110.,vP.y-(vP.x>880.?120.-vP.y*.55:0.))*.92;',
  gravel: 'float gl=vP.y-(vP.x>850.?118.+(vP.x-900.)*.25:232.+(vP.x-430.)*.16);pm=1.-smoothstep(-.8,.8,gl);{vec3 g=vP/7.;vec3 gi=floor(g);float gr=hh(gi);vec3 gc=fract(g)-.5-.55*(vec3(hh(gi+3.1),hh(gi+7.7),hh(gi+5.3))-.5);float nd=exp(-abs(gl)/70.);if(gr>1.-.34*nd&&length(gc)<.06+.17*hh(gi+1.7))pm=1.-pm;}',
  steel: 'vec2 q2=vP.xy-vec2(410.,-68.);vec2 dt=normalize(vec2(414.525,452.130));float al=dot(q2,dt),ac=abs(q2.x*dt.y-q2.y*dt.x);float sx=abs(vP.x-(414.-.298*(vP.y+68.)));float pa=1e3;float hr=dot(vP.xy-vec2(779.5,531.4),vec2(.9563,.2924));if(vP.y>340.&&abs(hr)<21.){float ht=dot(vP.xy-vec2(779.5,531.4),vec2(-.2924,.9563));pa=abs(ht+110.)-23.;}else if(ac<17.&&vP.x>440.)pa=abs(al-343.5)-78.;else if(sx<17.&&vP.y>60.)pa=abs(vP.y-268.)-72.;pm=1.-smoothstep(-.35,.35,pa);if(pa>2.2&&pa<3.4)pm=1.;',
};
function makeBikeMats() {
  for (const [k, c, r] of [['spoke', [.08, .08, .085].map(x => x), .35], ['polish', [.68, .68, .69], .16]]) for (const e of ['.fade', '.haze']) { const m = mat(k + e, k === 'spoke' ? MATS.spoke.color.clone().toArray() : c, 1, r, { edge: 0 }); m.transparent = true; m.depthWrite = false; m.color.copy(k === 'spoke' ? MATS.spoke.color : m.color); }
  const head = 'uniform vec3 uA,uB,uF;uniform vec4 uK;';
  for (const k of BK) {
    const [me, ro, co] = FINISH[k], uni = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uF: { value: new THREE.Color() }, uK: { value: new THREE.Vector4() } };
    // raw carbon: long straight fibres in patches laid at slightly different angles, under clear coat
    const m = mat('paint.' + k, [1, 1, 1], me, ro, { coat: co, edge: 0, cell: .5, uni, head, glsl: `float pm=0.;${MASK[k]}
vec3 N_=normalize(vNo);float nv=clamp(dot(N_,normalize(cameraPosition-vP)),0.,1.);float fz=clamp(1.4-length(fwidth(vP))/.9,0.,1.);
vec3 pg=vP/vec3(74.,61.,1e4);float pt=hh(floor(pg+vec3(pg.y*.6,0.,step(0.,vP.z+65.))));float an=.45+(pt-.5)*.9;float cr=(abs(N_.y)>.75?vP.z:vP.y*cos(an)-vP.x*sin(an));float fb=hh(vec3(floor(cr/.42),floor((vP.x*cos(an)+vP.y*sin(an))/31.+hh(vec3(floor(cr/.42),1.,2.))*9.),pt*7.));
float wv=(.72+.55*pt)*(1.+fz*(fb-.5)*1.15);vec3 ca=mix(uA,uF,clamp(uK.x*pow(1.-nv,1.7),0.,1.))*mix(1.,wv,uK.y),cb=uB*mix(1.,wv*1.35,uK.z);
diffuseColor.rgb=mix(ca,cb,pm)*(1.+uK.w*near*(hh(q)-.5));`, rough: k === 'steel' ? '' : 'roughnessFactor+=.05*pm;' });
    MATS['paint.' + k].userData.uni = uni; paintBike(k, 0);
    const R = BIKES[k].R, tan = { aero: 0, climb: 1, endur: 0, gravel: 1, steel: 2 }[k], hw = BIKES[k].hw;
    mat('tyre.' + k, [.012, .012, .0125], 0, .82, { edge: 0, grain: .5, cell: .6, head: 'uniform vec4 uT;uniform vec3 uTc;', uni: { uT: { value: new THREE.Vector4(tan ? R - hw * .62 : 1, tan ? R - hw * .70 : 0, k === 'gravel' ? 1 : 0, R - hw * 1.02) }, uTc: { value: new THREE.Color(...[[0, 0, 0], [.36, .205, .095], [.42, .25, .12]][tan]) } },
      glsl: 'float tr=length(vP.xy);float tw=smoothstep(uT.x,uT.y,tr);float bd=smoothstep(319.,318.4,tr);diffuseColor.rgb=mix(diffuseColor.rgb,uTc*(.9+.2*hh(floor(vec3(atan(vP.y,vP.x)*900.,tr*3.,0.)))),tw*(1.-bd));if(uT.z>.5){float tA=atan(vP.z,tr-uT.w)*57.3,tu=atan(vP.y,vP.x)*9.868;vec2 e1=vec2(abs(fract(tu)-.5),abs(fract(tu+.5)-.5));float kb=max(max(step(abs(tA),12.)*step(e1.x,.27),step(17.,abs(tA))*step(abs(tA),34.)*step(e1.y,.27)),step(40.,abs(tA))*step(abs(tA),62.)*step(abs(fract(tu*.5+.25*step(0.,tA))-.5),.33));if(abs(tA)<62.)diffuseColor.rgb*=mix(.35,2.1,kb);}' });
  }
  mat('rimalu', [.055, .056, .06], 1, .42, { edge: 0, grain: .15 }); mat('rimsil', [.62, .62, .635], 1, .2, { edge: 0, rough: 'if(abs(vP.z)>8.9&&length(vP.xy)>305.)roughnessFactor+=.16+.1*sin(length(vP.xy)*9.);' });
  mat('tan', [.21, .092, .040], 0, .6, { edge: 0, grain: .35, cell: .9 }); mat('polish', [.68, .68, .69], 1, .16, { edge: 0 }); mat('caliper', [.025, .025, .027], .8, .34, { edge: 0, coat: .3, grain: .2 }); mat('bottle', [.62, .64, .66], 0, .38, { edge: 0 }); mat('bottle.t', [.045, .047, .05], 0, .42, { edge: 0 });
}
function paintBike(k, i) { tint[k] = i; const p = PAINTS[k][i], u = MATS['paint.' + k].userData.uni, to = [hx(p[2]), hx(p[3]), hx(p[4]), new THREE.Vector4(...p[5])], l = [u.uA, u.uB, u.uF, u.uK].map((q, i) => ({ u: q, a: q.value.clone(), b: to[i] })); if (B && !calm && !self.HOLD) { if (dye) dyeStep(9); dye = { t: 0, l }; } else l.forEach(q => q.u.value.copy(q.b)); }
const loading = {};
async function loadBike(k) {
  if (BG[k]) return; if (loading[k]) return loading[k];
  return loading[k] = (async () => { try { const r = await fetchAgain(`b-${k}.json`, 1); const g = {}; shelve(g, await parts_(await r.arrayBuffer())); BG[k] = g; } finally { delete loading[k]; } })();
}
// swap everything that belongs to one bike: frame, cockpit, wheels, brakes
function fitBike(k) {
  const g = BG[k]; if (!B || !g) return; ride_ = k; const q = BIKES[k], st = k === 'steel', al = k === 'gravel', c = tr(0, 0, MID);
  for (const o of B.own) { bikeG.remove(o); } B.hit = B.hit.filter(o => !B.own.includes(o)); B.own = [];
  const a = (n, m, mt, tag) => { if (!g[n]) return null; const o = new THREE.Mesh(g[n], MATS[m]); o.matrixAutoUpdate = false; if (mt) o.matrix.copy(mt); o.castShadow = o.receiveShadow = true; bikeG.add(o); B.own.push(o); if (tag) { o.userData.tag = tag; B.hit.push(o); } return o; };
  a('frame', 'paint.' + k); a('stays', 'paint.' + k); a('fork', 'paint.' + k); a('chrome', 'polish'); a('collar', 'stem'); a('cal.f', st ? 'polish' : 'caliper'); a('cal.r', 'caliper'); a('pads', 'rubber'); a('bits', st ? 'polish' : 'stem'); a('hoses', 'rubber'); a('bottle', k === 'steel' ? 'bottle' : 'bottle.t'); a('cage', st ? 'polish' : 'carbon');
  a('stem', st ? 'polish' : 'stem', c, 'bar'); a('faceplate', 'stem', c, 'bar'); a('spacers', st ? 'polish' : 'carbon', c, 'bar'); a('bolts', 'silver', c, 'bar');
  for (const s of B.side) { a('bar.core', st ? 'polish' : al ? 'stem' : 'carbon', s.M, 'bar'); a('bar.tape', st ? 'tan' : 'tape', s.M, 'bar'); a('bar.end', st ? 'polish' : 'resin', s.M, 'bar'); }
  B.seat = [a('post', st ? 'polish' : al ? 'stem' : 'carbon'), ...B.saddle]; B.saddle[0].material = MATS[st ? 'tan' : 'saddle']; B.seatAt = null; B.cr.material = MATS[st ? 'polish' : 'black'];
  B.w = [0, q.fx].map((x, i) => ({ x, m: [a('rim', { carbon: 'rim', alloy: 'rimalu', silver: 'rimsil' }[q.rim]), a('tyre', 'tyre.' + k), a('spokes', st ? 'polish' : 'spoke'), B.hub[i]], r: B.rotor[i] })); B.hub.forEach(o => o.material = MATS[st ? 'polish' : 'black']); B.rotor.forEach(o => o.visible = q.brake === 'disc');
  B.floor.position.y = -q.R - .6; wheelR = q.R; dressBike();
}
// a cable-pulled rim brake needs only a small lever body; hydraulic ones hold a fluid cylinder, tallest beside a shift cable
function leverKind() { const d = !!T[S.tier].di2, rim = BIKES[ride_].brake === 'rim'; return S.tier === 'sora' ? 'cable' : rim ? (d ? 'slim' : 'cable') : d ? 'std' : 'tall'; }
function pickBike(k) {
  if (!B || k === (wantBike || ride_)) return; if (k === ride_ && !roll) { wantBike = ''; note('bike', ''); show(); return; } wantBike = k; const b = $('b-' + k);
  if (BG[k]) { note('bike', ''); swapBike(k); show(); return; }
  b.setAttribute('aria-busy', 'true'); note('bike', 'Loading the bike'); show();
  loadBike(k).then(() => { if (wantBike === k) { note('bike', ''); swapBike(k); } }, e => { console.error(e); if (wantBike === k) { wantBike = ''; note('bike', S.view === 'rear' || S.view === 'front' ? '' : 'The bike did not load. Choose it again.', 6000); } }).finally(() => { b.removeAttribute('aria-busy'); show(); });
}
function swapBike(k) { if (!calm && !self.HOLD && (S.view === 'bike' || S.view === 'rider') && S.tour < 0) rollTo(k); else { wantBike = ''; ghost(); fitBike(k); } }
function stepBike(d) { const c = wantBike || ride_; pickBike(BK[(BK.indexOf(c) + d + BK.length) % BK.length]); }
$('bikes').innerHTML = BK.map(k => `<button id="b-${k}" data-b="${k}" aria-pressed="false">${BIKES[k].name}</button>`).join('');
$('bikes').onclick = e => { const b = e.target.closest('button'); if (b) pickBike(b.dataset.b); }; $('bprev').onclick = () => stepBike(-1); $('bnext').onclick = () => stepBike(1);
$('paints').onclick = e => { const b = e.target.closest('button'); if (b) { paintBike(ride_, +b.dataset.p); show(); } };
function showBike() {
  const c = wantBike || ride_, held = $('bikes').contains(document.activeElement); for (const k of BK) $('b-' + k).setAttribute('aria-pressed', k === c); if (held) $('b-' + c).focus(); if (S.bike && $('say').textContent !== BIKES[c].name) $('say').textContent = BIKES[c].name;
  const key = ride_ + tint[ride_]; if ($('paints').dataset.k !== key) { const had = $('paints').contains(document.activeElement); $('paints').dataset.k = key; $('paints').innerHTML = PAINTS[ride_].map((p, i) => `<button data-p="${i}" aria-label="${p[0]}" title="${p[0]}" aria-pressed="${i === tint[ride_]}"><i style="background:${p[1]}"></i></button>`).join(''); if (had) $('paints').children[tint[ride_]].focus(); }
}
function along() { const u = s5(move.t / move.d), a = move.p0.clone().sub(move.g0), b = move.p1.clone().sub(move.g1), r = Math.exp(Math.log(a.length()) * (1 - u) + Math.log(b.length()) * u); orbit.target.lerpVectors(move.g0, move.g1, u); cam.position.copy(a.normalize().lerp(b.normalize(), u).normalize().multiplyScalar(r).add(orbit.target)); return u; }
function refit() {
  const h0 = view.h, w0 = cam.aspect * h0, fresh = size(); fitWord(); if (!live) return;
  if (move && !touched) {                         // aim the running move at the new framing, and keep the picture where it was
    const q = VIEW(), f = view.h / h0, mm = move.p0.distanceTo(move.g0) * .4617 / h0, dy = -(view.h - h0) / 2 * mm; move.p1 = v(q.p); move.g1 = v(q.t);
    if (Math.abs(innerWidth - w0) < 2) { move.p0.sub(move.g0).multiplyScalar(f); move.g0.y += dy; move.p0.add(move.g0); } along(); cam.lookAt(orbit.target); cam.updateMatrixWorld();
  } else if (!touched && fresh) { go(1); const q = VIEW(); cam.position.copy(v(q.p)); orbit.target.copy(v(q.t)); cam.lookAt(orbit.target); cam.updateMatrixWorld(); }
  if (fresh) draw();
}
addEventListener('resize', refit); const dockWatch = new ResizeObserver(refit); dockWatch.observe($('dock'));
cv.addEventListener('webglcontextrestored', () => { gho.visible = false; lightShadow(); gl.shadowMap.autoUpdate = false;  for (const k in envs) delete envs[k]; if (live) scene.environment = studio(S.bike ? 'bike' : S.tier); });
// ------------------------------------------------------------------ light meshes from afar, full ones up close
// mm that one screen pixel covers at an object's distance decides; the gap between the two limits stops flicker
const wc = new V3(); let lodTick = 0;
function lod(force) {
  if (!force && lodTick++ % 6) return; const px = .4617 / Math.max(1, view.h * gl.getPixelRatio() / Math.min(devicePixelRatio, 2)); const one = o => {
    const g = o.geometry, hi = g.hi || g, lo = hi.lo; if (!lo) return; const s = hi.boundingSphere; wc.copy(s.center); if (!o.isInstancedMesh) wc.applyMatrix4(o.matrixWorld); const d = Math.max(1, wc.distanceTo(cam.position) - (o.isInstancedMesh ? 0 : s.radius)) * px; if (g === hi ? d > 1.7 : d > 1.45) { if (g !== lo) o.geometry = lo; } else if (g !== hi) o.geometry = hi; };
  root.children.forEach(one); if (inst) inst.forEach(one); if (bikeG.visible) bikeG.children.forEach(o => o.isGroup ? o.visible && o.children.forEach(one) : o.visible && one(o));
}
// the shadow only needs outlines, so it is always drawn from the light meshes, every frame
function lightShadow() { const sm = gl.shadowMap, was = sm.render, sw = []; sm.render = function (l, s, c) {
  if (sm.needsUpdate && s === scene) { const f = o => { const g = o.geometry; if (g && g.lo) { sw.push(o, g); o.geometry = g.lo; } }; root.children.forEach(f); if (inst) inst.forEach(f); if (bikeG.visible) bikeG.children.forEach(o => o.isGroup ? o.visible && o.children.forEach(f) : f(o)); }
  was.call(sm, l, s, c); for (let i = 0; i < sw.length; i += 2) sw[i].geometry = sw[i + 1]; sw.length = 0; }; }
lightShadow();
// ------------------------------------------------------------------ resolution follows the machine: sharper when it keeps up, lighter when it does not
const QUAL = devicePixelRatio >= 1.5 ? [1, .86, .74] : [1]; let qual = 0, slowT = 0, fastT = 0, ema = 16, cap = 0, was = 0, dud = 0, fixed_ = false;
function pace(ms) {
  if (!(ms > 0) || ms > 1000 || document.hidden || fixed_) return; ema += (Math.min(ms, 150) - ema) * .1; if (move || roll) return;
  if (ema > 21) { slowT += ms; fastT = 0; } else if (ema < 17.6) { fastT += ms; slowT = 0; } else { slowT = Math.max(0, slowT - ms); fastT = 0; }
  if (slowT > 900) {
    slowT = 0; dud = was && ema > was * .92 ? dud + 1 : 0;
    // two steps down without a gain: something else sets the rate, such as a phone saving power, so give the sharpness back
    if (dud > 1) { fixed_ = true; qual = Math.max(0, qual - 2); size(); return; } was = ema; if (qual < QUAL.length - 1) { cap = ++qual; size(); }
  } else if (fastT > 9000 && qual > cap - (fastT > 30000 ? 1 : 0) && qual > 0) { qual--; cap = Math.min(cap, qual + 1); fastT = 0; was = 0; size(); }
}
// ------------------------------------------------------------------ one look melts into the next; the levers' small window
// both are drawn by the page's own WebGL context: a copy that stays on the graphics chip, so nothing waits for pixels to come back
const flat = (frag, uni) => { const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, r: { value: new THREE.Vector4(0, 0, 1, 1) }, ...uni }, vertexShader: 'uniform vec4 r;varying vec2 q;void main(){q=uv;gl_Position=vec4((r.xy+uv*r.zw)*2.-1.,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 q;' + frag, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.frustumCulled = false; o.visible = false; over.add(o); return o; };
const over = new THREE.Scene(), ocam = new THREE.Camera(), zero = new THREE.Vector2(), gho = flat('uniform float a;void main(){gl_FragColor=texture2D(t,q)*a;}', { a: { value: 0 } });
const pio = flat('uniform vec3 c;uniform vec2 s;void main(){vec4 p=texture2D(t,q);vec2 d=abs(q-.5)*s-(s*.5-s.y);float k=length(max(d,0.))+min(max(d.x,d.y),0.)-s.y;gl_FragColor=vec4(p.rgb+c*(1.-p.a),1.)*clamp(.5-k,0.,1.);}'.replace('s*.5-s.y', 'vec2(s.x*.5-s.y)').replace('abs(q-.5)*s-', 'abs(q-.5)*s.x-'), { c: { value: new THREE.Color() }, s: { value: new THREE.Vector2() } });
const grab = (o, w, h) => { const u = o.material.uniforms.t; if (!u.value || u.value.image.width !== w || u.value.image.height !== h) { if (u.value) u.value.dispose(); u.value = new THREE.FramebufferTexture(w, h, THREE.RGBAFormat); u.value.minFilter = u.value.magFilter = THREE.LinearFilter; } gl.copyFramebufferToTexture(zero, u.value); };
let ghT = 0, ghD = 1, ghH = 1;
function ghost(ms = 360) { if (calm || !live || self.HOLD) return; draw(); grab(gho, cv.width, cv.height); ghT = ghD = ms; ghH = view.h; gho.visible = true; }
function overlay(dt) {
  if (gho.visible) { ghT -= dt * 1000; const x = clamp(ghT / ghD); gho.material.uniforms.a.value = x * x * (3 - 2 * x); gho.material.uniforms.r.value.set(0, 1 - ghH / view.h, 1, ghH / view.h); if (ghT <= 0) gho.visible = false; }
  pio.visible = S.view === 'levers' && S.tour < 0 && !!pio.material.uniforms.t.value; if (gho.visible || pio.visible) { gl.autoClear = false; gl.render(over, ocam); gl.autoClear = true; }
}
// one bike rolls away and the next one rolls in
let roll = null, rolled = 0, rollX = 0;
function rollTo(k) { if (roll && roll.out) { roll.k = k; return; } const far = cam.position.distanceTo(orbit.target) * .4617 * cam.aspect / 2 + 950; roll = { out: true, k, t: 0, x0: rollX, far }; }
function rollStep(dt) {
  if (!roll) return; if (S.view !== 'bike' && S.view !== 'rider' || S.tour >= 0) { if (roll.out) { fitBike(roll.k); if (wantBike === roll.k) wantBike = ''; show(); } roll = null; rollX = 0; return; } const was = rollX; roll.t += dt * 1000;
  if (roll.out) { const u = clamp(roll.t / 430); rollX = roll.x0 + (roll.far - roll.x0) * u * u * u; if (u >= 1) { const k = roll.k, far = roll.far; fitBike(k); if (wantBike === k) wantBike = ''; show(); lod(true); rollX = -far; roll = { t: 0, far }; return; } }
  else { const u = clamp(roll.t / 760), e = 1 - Math.pow(1 - u, 3); rollX = -roll.far * (1 - e); if (u >= 1) { rollX = 0; roll = null; } }
  rolled += rollX - was;
}
// paint changes colour instead of jumping
let dye = null;
function dyeStep(dt) { if (!dye) return; dye.t = Math.min(1, dye.t + dt / .38); const e = s5(dye.t); for (const q of dye.l) q.u.value.lerpVectors ? q.u.value.lerpVectors(q.a, q.b, e) : q.u.value.copy(q.a).lerp(q.b, e); if (dye.t >= 1) dye = null; }
// ------------------------------------------------------------------ compile every shader and light studio ahead of time, one per idle moment
function warm() {
  const ws = new THREE.Scene(), l = new THREE.DirectionalLight('#fff', .8); l.castShadow = true; ws.add(l, l.target); ws.environment = studio('bike'); const seen = new Set(), g = new THREE.BufferGeometry(), bones = [new THREE.Bone()], jobs = [...KEYS.map(k => () => studio(k)), ...Object.values(MATS).map(m => m.art).filter((t, i, a) => t && a.indexOf(t) === i).map(t => () => gl.initTexture(t))]; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(12), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(12), 4, true));
  const add = (m, skin) => { const id = [m.customProgramCacheKey(), m.clearcoat > 0, m.side, !!skin].join('#'); if (seen.has(id)) return; seen.add(id); jobs.push(() => { const o = skin ? new THREE.SkinnedMesh(g, m) : new THREE.Mesh(g, m); if (skin) o.bind(new THREE.Skeleton(bones), new M4()); o.receiveShadow = true; ws.add(o); gl.compile(ws, cam); ws.remove(o); }); };
  for (const n in MATS) add(MATS[n]); for (const n in RM) for (const s of ['', '.w']) if (MATS[RM[n] + s]) add(MATS[RM[n] + s], !['helmet', 'lens', 'shoe', 'cleat', 'dial', 'solem', 'strap', 'foam'].includes(RM[n]));
  if (B) add(B.floor.material); jobs.push(() => gl.compile(over, ocam), () => {      // the shadow pass has its own small shaders, one of them for the riders' moving legs
    const m = new THREE.MeshBasicMaterial(), o = new THREE.SkinnedMesh(g, m); o.bind(new THREE.Skeleton(bones), new M4()); o.castShadow = true; o.frustumCulled = false; ws.add(o); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(tiny); gl.render(ws, ocam); gl.setRenderTarget(null); ws.remove(o); l.shadow.dispose(); });
  let busy = true; const idle = self.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 900 }) : f => setTimeout(f, 60), step = () => { if (move || roll || gl.getContext().isContextLost()) return setTimeout(step, 120); const j = jobs.shift(); if (!j) { busy = false; return; } try { j(); } catch (e) { console.error(e); } idle(step); }; idle(step);
  warm.pose = (mats, done) => {
    const gm = g.clone(), five = () => [0, 1, 2, 3, 4].map(() => new THREE.BufferAttribute(new Float32Array(9), 3)), body = m => { const o = new THREE.SkinnedMesh(gm, m); o.bind(new THREE.Skeleton(bones), new M4()); o.receiveShadow = true; return o; }; gm.morphAttributes.position = five(); gm.morphAttributes.normal = five(); gm.morphTargetsRelative = true;
    for (const m of mats) { const id = m.customProgramCacheKey() + '#' + (m.clearcoat > 0) + m.side + 'pose'; if (seen.has(id)) continue; seen.add(id); jobs.push(() => { const o = body(m); ws.add(o); gl.compile(ws, cam); ws.remove(o); }); }
    if (!seen.has('pose')) { seen.add('pose'); jobs.push(() => { const o = body(new THREE.MeshBasicMaterial()); o.castShadow = true; o.frustumCulled = false; ws.add(o); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(tiny); gl.render(ws, ocam); gl.setRenderTarget(null); ws.remove(o); l.shadow.dispose(); }); }
    jobs.push(done); if (!busy) { busy = true; idle(step); }
  };
}
// send meshes and artwork to the graphics chip in idle moments, so the first look at a part does not stutter
const shelf = []; let shelving = 0; const tiny = new THREE.WebGLRenderTarget(1, 1), tinyS = new THREE.Scene(), tinyM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()); tinyM.frustumCulled = false; tinyM.morphTargetInfluences = [0, 0, 0, 0, 0]; tinyS.add(tinyM);
function stock(list) {
  for (const g of list) if (g && g.attributes && !g.sent) { g.sent = true; shelf.push(g); } if (shelving) return; shelving = 1; const later = self.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 40);
  const step = () => { if (move || roll || gho.visible || gl.getContext().isContextLost()) return setTimeout(step, 150); const t = performance.now(); gl.setRenderTarget(tiny); while (shelf.length && performance.now() - t < 3) { tinyM.geometry = shelf.shift(); gl.render(tinyS, ocam); } gl.setRenderTarget(null); if (shelf.length) later(step); else shelving = 0; }; later(step);
}
// the next bikes arrive in the background once someone looks at one
let fetchedAll = false;
function ahead() { if (fetchedAll || navigator.connection && navigator.connection.saveData) return; fetchedAll = true; (async () => { for (const k of BK) { await new Promise(q => setTimeout(q, 500)); await loadBike(k).then(() => stock(Object.values(BG[k])), () => { fetchedAll = false; }); } for (const k of ['w', 'm']) await addRider(k).then(() => { if (!slimRide.matches || rideOpen) posesFor(k); }, () => { delete RD[k]; }); })(); }
// ------------------------------------------------------------------ the ride: effort and hill in, speed, cadence and posture out
// air, tyres and gravity take what the legs give; 78 kg for rider and bike
const RIDE = { hill: 0, watts: 180, v: 8.9, rpm: 86, dist: 0, legs: 1, sprint: 0 }, MASS = 78, GRAV = 9.81, slimRide = SLIM;
let rideOpen = false;                              // on a phone the ride opens with a switch
const rideOn = () => S.view === 'rider' && S.tour < 0 && (rideOpen || !slimRide.matches);
const drag = (v, hill) => { const a = Math.atan(hill / 100); return MASS * GRAV * (Math.sin(a) + .005 * Math.cos(a)) + .192 * v * v; };
let tilt = 0, even = 0, lean = 0, road = null, ground = null;
// the road reads as level on screen when it is level: undo the slant that the three-quarter view gives it
function slant() { const a = new V3(0, -341, MID).project(cam), b = new V3(1000, -341, MID).project(cam), face = clamp((cam.position.z - orbit.target.z) / cam.position.distanceTo(orbit.target)); return clamp(Math.atan2(b.y - a.y, (b.x - a.x) * cam.aspect), -.12, .12) * face * face; }
function rideStep(dt) {
  const on = rideOn(), k = 1 - Math.exp(-dt * 4), poses = !!(RD[who] && RD[who].poses); if (!RIDE.sprint) RIDE.legs = Math.min(1, RIDE.legs + dt / 18); if (!poses) PW.fill(0), PW0.fill(0); if (!on) { RIDE.sprint = 0; tilt *= 1 - k; even *= 1 - k; if (road) road.visible = false; posture(dt, 0); return; }
  const t = T[S.tier], cog = K.CASS[t.cs].t[S.cog], ring = RT[S.ring], R = BIKES[ride_].R / 1000;
  // a sprint empties the legs in about ten seconds; it pays only in a gear that can be turned
  if (RIDE.sprint) { RIDE.legs -= dt / 11; if (RIDE.legs <= 0) { RIDE.legs = 0; RIDE.sprint = 0; } }
  const spin = Math.max(.35, 1 - ((RIDE.rpm - 110) / 105) ** 2), w = RIDE.sprint ? Math.max(RIDE.watts, 950 * spin * Math.min(1, .55 + RIDE.legs)) : RIDE.watts; RIDE.now = w;
  // legs push with a kilonewton at most, so a big gear cannot start a steep hill; spinning past 135 rpm the rider touches the brakes
  const most = 1000 * .1725 * cog / ring / R, turn = 60 / (TAU * R) * cog / ring; for (let i = 0; i < 4; i++) RIDE.v = clamp(RIDE.v + (Math.min(most, w * .97 / Math.max(RIDE.v, .5)) - drag(RIDE.v, RIDE.hill) - Math.max(0, RIDE.v * turn - 135) * 6) / MASS * dt / 4 * 2.4, .4, 25);
  if (!calm) RIDE.dist = (RIDE.dist + RIDE.v * dt * 1000) % 1500; RIDE.rpm = RIDE.v * turn; slow = Math.max(.1, RIDE.v / R / W0); tilt += (Math.atan(RIDE.hill / 100) - tilt) * k;
  // seated on the hoods; in the drops when it gets fast; out of the saddle to sprint, or when a climb gets heavy
  const kmh = RIDE.v * 3.6; hold_ -= dt; if (RIDE.sprint) { stance = 2; hold_ = .6; } else if (hold_ <= 0) { const n = RIDE.hill >= 5 && RIDE.rpm < (stance === 3 ? 74 : 62) ? 3 : kmh > (stance === 1 ? 38 : 42) && RIDE.hill < 5 ? 1 : 0; if (n !== stance) { stance = n; hold_ = 1.4; } }
  posture(dt, poses ? stance : 0); if (!poses) posesFor(who);
  if (!road) { road = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { d: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=position.xy*vec2(9000.,760.);gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,q.y,0.,1.);}', fragmentShader: `varying vec2 q;uniform float d;void main(){float a=1.-smoothstep(900.,2700.,abs(q.x));vec3 c=vec3(.858,.827,.757);float w=fwidth(q.y);
    float l=smoothstep(7.+w,7.,abs(q.y-262.))*step(fract((q.x+d)/1500.),.5);c=mix(c,vec3(.965,.945,.90),l);a*=smoothstep(380.,380.-w*1.5,abs(q.y));gl_FragColor=vec4(c,a);}` })); road.rotation.x = -Math.PI / 2; road.renderOrder = -2; road.frustumCulled = false; ground.add(road); }
  even = slant(); road.visible = true; road.position.set(492, B.floor.position.y - 1, MID - 40); road.material.uniforms.d.value = RIDE.dist; panel();
}
// ------------------------------------------------------------------ postures: weights for drops, sprint and climb over the seated one, eased twice so they start and stop softly
let stance = 0, hold_ = 0, sway = 0; const PW = [0, 0, 0], PW0 = [0, 0, 0];
function posture(dt, n) { const k = 1 - Math.exp(-dt * 9); for (let i = 0; i < 3; i++) { PW0[i] += ((n === i + 1 ? 1 : 0) - PW0[i]) * k; PW[i] += (PW0[i] - PW[i]) * k; if (n !== i + 1 && PW[i] < .001) PW[i] = PW0[i] = 0; } }
// the bike rocks away from the pedal that goes down, the body stays nearly still
function rock() { const s = calm ? 0 : Math.cos(crank); sway = s; lean = -s * (PW[1] * .115 + PW[2] * .075); }
const fetching = {}; let wait_ = 2500;
function posesFor(k) {
  const R = RD[k]; if (!R || !R.side || fetching[k]) return; fetching[k] = true;
  fetchAgain(`pose-${k}.json`, 1).then(r => r.arrayBuffer()).then(parts_).then(l => {
    const I = l.pop(), by = {}; for (const d of l) by[d.name] = d;
    const l5 = R.grp.children.filter(o => o.isSkinnedMesh && by[o.name] && by[o.name].v === o.geometry.attributes.position.count); warm.pose([...new Set(l5.map(o => o.material))], () => { if (RD[k] !== R) return;
      for (const o of l5) { const d = by[o.name], g = o.geometry; g.morphAttributes.position = d.m.map(q => new THREE.BufferAttribute(q.P, 3)); g.morphAttributes.normal = d.m.map(q => new THREE.BufferAttribute(q.N, 3)); g.morphTargetsRelative = true; o.updateMorphTargets(); g.sent = false; }
      stock(l5.map(o => o.geometry)); R.hp = v(I.hp); R.sw = I.sway; R.poses = I.poses.map(p => ({ h: p.h, hp: v(p.hp), hq: new THREE.Quaternion(...p.hq), fj: p.fj, fa: v(p.fa) })); });
  }).catch(e => { console.error(e); setTimeout(() => { fetching[k] = false; }, wait_ = Math.min(60000, wait_ * 2)); });
}
const blend3 = (a, list) => { const r = new V3(a[0], a[1], a[2]); list.forEach((b, i) => { if (PW[i]) r.x += (b[0] - a[0]) * PW[i], r.y += (b[1] - a[1]) * PW[i], r.z += (b[2] - a[2]) * PW[i]; }); return r; };
const gy = () => B.floor.position.y;
function swayed(p, R) { const a = sway * (R.sw[0] * PW[1] + R.sw[1] * PW[2]); return a ? p.sub(new V3(0, gy(), MID)).applyAxisAngle(new V3(1, 0, 0), a).add(new V3(0, gy(), MID)) : p; }
// everything of the rider that is not a leg
function poseBody(R) {
  const P = R.poses; if (!P) return; R.grp.children.forEach(o => { const m = o.morphTargetInfluences; if (m && m.length === 5) { m[0] = PW[0]; m[1] = PW[1]; m[2] = PW[2]; m[3] = PW[1] * sway; m[4] = PW[2] * sway; } });
  const rest = Math.max(0, 1 - PW[0] - PW[1] - PW[2]), p = R.hp.clone().multiplyScalar(rest), q = new THREE.Quaternion(0, 0, 0, rest); P.forEach((s, i) => { p.addScaledVector(s.hp, PW[i]); q.set(q.x + s.hq.x * PW[i], q.y + s.hq.y * PW[i], q.z + s.hq.z * PW[i], q.w + s.hq.w * PW[i]); }); q.normalize();
  const a = sway * (R.sw[0] * PW[1] + R.sw[1] * PW[2]), M = mul(tr(0, gy(), MID), new M4().makeRotationX(a), tr(0, -gy(), -MID), tr(p.x, p.y, p.z), new M4().makeRotationFromQuaternion(q), tr(-R.hp.x, -R.hp.y, -R.hp.z)); R.stiff.forEach(o => o.matrix.copy(M));
}
// fast spokes turn into a haze instead of flickering
function spokes_() {
  const rate = W0 * slow, f = rideOn() && !calm ? clamp((rate - 9) / 9) : 0; for (const q of B.w) { const o = q.m[2]; if (!o) continue; if (!q.haze) { const st = o.material === MATS.polish || o.material === MATS['polish.fade']; q.solid = o.material; q.fade = MATS[st ? 'polish.fade' : 'spoke.fade']; q.haze = [0, 1, 2, 3].map(() => { const h = new THREE.Mesh(o.geometry, MATS[st ? 'polish.haze' : 'spoke.haze']); h.matrixAutoUpdate = false; h.visible = false; bikeG.add(h); B.own.push(h); return h; }); }
    o.visible = f < .999; o.castShadow = f < .5; o.material = f > 0 ? q.fade : q.solid; const n = BIKES[ride_].brake === 'rim' ? 32 : 24; q.haze.forEach((h, i) => { h.visible = f > 0; if (h.visible) h.matrix.multiplyMatrices(o.matrix, rz(TAU / n * (i + .5) / 4)); }); }
  for (const k of ['spoke', 'polish']) { MATS[k + '.fade'].opacity = 1 - f; MATS[k + '.haze'].opacity = .30 * f; }
}
// ------------------------------------------------------------------ the panel
let shown = '';
function panel() {
  const t = T[S.tier], cog = K.CASS[t.cs].t[S.cog], ring = RT[S.ring], R = BIKES[ride_].R / 1000, r = Math.round(RIDE.rpm), kmh = RIDE.v * 3.6, max = S.cog >= t.n - 1 && S.ring === 0, min = S.cog === 0 && S.ring === 1;
  const top_ = RIDE.sprint ? 145 : 110, say = r < 60 ? (max ? 'Easiest gear' : 'Shift easier') : r > top_ ? (min ? 'Hardest gear' : 'Shift harder') : r < 75 ? 'A little heavy' : r > (RIDE.sprint ? 125 : 100) ? 'A little fast' : RIDE.sprint ? 'Right on it' : 'Comfortable', legs = Math.round(RIDE.legs * 100);
  const key = [kmh.toFixed(1), r, cog, ring, RIDE.hill, RIDE.watts, S.tier, say, legs, RIDE.sprint, Math.round((RIDE.now || 0) / 10)].join(); if (key === shown) return; shown = key;
  $('kmh').textContent = kmh.toFixed(1); $('rpm').textContent = r; if ($('feel').textContent !== say) $('feel').textContent = say; $('ride').classList.toggle('off', r < 60 || r > top_); $('ride').style.setProperty('--tier', t.col); $('dot').style.left = clamp(r / 150) * 100 + '%'; $('ride').classList.toggle('hot', !!RIDE.sprint);
  $('ratio').textContent = `${ring} × ${cog}`; $('dev').textContent = `${(ring / cog).toFixed(2)} ratio, ${(ring / cog * TAU * R).toFixed(1)} m per turn`;
  $('hillv').textContent = (RIDE.hill > 0 ? '+' : RIDE.hill < 0 ? '−' : '') + Math.abs(RIDE.hill) + '%'; $('hill').setAttribute('aria-valuetext', `${RIDE.hill} percent`); $('watts').setAttribute('aria-valuetext', `${RIDE.watts} watts`); $('wv').textContent = (RIDE.sprint ? Math.round(RIDE.now / 10) * 10 : RIDE.watts) + ' W'; const x = (RIDE.hill + 6) / 21 * 100, z = 600 / 21, y = p => 100 - (p > z ? (p - z) / (100 - z) * 100 : (z - p) / z * 42);
  $('wedge').lastElementChild.style.clipPath = `polygon(${z}% 100%,${x}% ${y(x)}%,${x}% 100%)`; if (+$('hill').value !== RIDE.hill) $('hill').value = RIDE.hill; if (+$('watts').value !== RIDE.watts) $('watts').value = RIDE.watts;
  const tired = !RIDE.sprint && RIDE.legs < .35, b = $('dash'), word = RIDE.sprint ? 'Sprinting' : tired ? 'Catching breath' : 'Sprint'; if (b.firstElementChild.textContent !== word) b.firstElementChild.textContent = word; b.setAttribute('aria-disabled', tired); b.setAttribute('aria-pressed', !!RIDE.sprint); b.style.setProperty('--legs', legs + '%');
}
function sprint() { if (!rideOn() || !RIDE.sprint && RIDE.legs < .35) return; RIDE.sprint = RIDE.sprint ? 0 : 1; panel(); }
$('hill').oninput = e => { RIDE.hill = +e.target.value; }; $('watts').oninput = e => { RIDE.watts = +e.target.value; }; $('dash').onclick = sprint;
const seatRide = () => { const a = document.activeElement; if (slimRide.matches) $('dock').prepend($('ride')); else $('dock').before($('ride')); if (a && $('ride').contains(a)) a.focus(); }; seatRide(); slimRide.addEventListener('change', seatRide);
function openRide(x) { rideOpen = x; $('rsw').setAttribute('aria-checked', x); $('ride').classList.toggle('shut', !x); document.body.classList.toggle('rideopen', x); }
$('rsw').onclick = () => openRide(!rideOpen); openRide(false);
const pcam = new THREE.PerspectiveCamera(30, 1, 10, 6000); let pipR = null; for (const k in padW) delete padW[k];
function drawPip() {                               // the derailleur that the levers are moving, drawn first and then laid over the picture in its own window
  if (!pipR || !pipR.width) { pipR = $('pipbox').getBoundingClientRect(); if (!pipR.width) return; } const q = PIP[pipOf], pr = gl.getPixelRatio(), n = Math.min(Math.round(pipR.width * pr), cv.width, cv.height), wasB = bikeG.visible, u = pio.material.uniforms; pcam.position.set(...q.p); pcam.lookAt(...q.t); pcam.updateMatrixWorld(); if (pipOf === 'rear') bikeG.visible = false; scene.environment = studio(S.tier);
  gl.setViewport(0, 0, n / pr, n / pr); gl.render(scene, pcam); grab(pio, n, n); gl.setViewport(0, 0, innerWidth, view.h); bikeG.visible = wasB;
  u.c.value.set(T[S.tier].col); u.s.value.set(n, 24 * pr); u.r.value.set(pipR.left / innerWidth, 1 - (pipR.top + pipR.height) / view.h, pipR.width / innerWidth, pipR.height / view.h);
}
function draw(dt = 0) {
  const big = S.view === 'bike' || S.view === 'rider', q = big ? 1000 : S.view === 'levers' ? 420 : 190; sun.position.set(-260, 420, 420).multiplyScalar(big ? 3 : S.view === 'levers' ? 2 : 1).add(orbit.target); if (big) sun.position.set(orbit.target.x - 500, orbit.target.y + 1900, orbit.target.z + 900); sun.target.position.copy(orbit.target);
  const c = sun.shadow.camera; if (c.right !== q) { c.left = c.bottom = -q; c.right = c.top = q; c.near = 50; c.far = big ? 4200 : 1800; c.updateProjectionMatrix(); sun.shadow.normalBias = big ? 2 : .5; }
  lod(self.HOLD); if (S.view === 'levers' && B) { if (S.tour < 0 && !(tock++ % (ema > 21 ? 2 : 1))) drawPip(); pads(); } scene.environment = studio(S.bike ? 'bike' : S.tier);
  gl.shadowMap.needsUpdate = true; const cp = cam.position.clone(), cq = cam.quaternion.clone(); if (rollX) cam.position.x -= rollX;
  const back = 1 + .065 * PW[2] + .015 * PW[1]; if (back > 1) cam.position.sub(orbit.target).multiplyScalar(back).add(orbit.target);          // room for a rider who stands up
  // the world leans, the bike stays put: a hill tips everything, a rocking bike leaves the ground and the light where they are
  if (even) cam.rotateZ(even); const turn = (ax, a, c) => { cam.position.sub(c).applyAxisAngle(ax, a).add(c); cam.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, a)); };
  if (Math.abs(tilt) > 1e-4) turn(new V3(0, 0, 1), -tilt, orbit.target); const X_ = new V3(1, 0, 0), foot = new V3(0, B ? B.floor.position.y : 0, MID); if (Math.abs(lean) > 1e-5) { turn(X_, -lean, foot); sun.position.sub(orbit.target).applyAxisAngle(X_, -lean).add(orbit.target); }
  if (ground) { ground.matrix.copy(mul(tr(foot.x, foot.y, foot.z), new M4().makeRotationX(-lean), tr(-foot.x, -foot.y, -foot.z))); ground.matrixWorldNeedsUpdate = true; }
  cam.updateMatrixWorld(); gl.render(scene, cam); cam.position.copy(cp); cam.quaternion.copy(cq); cam.updateMatrixWorld(); overlay(dt);
}
let last = 0, tock = 0;
function loop(n) {
  const gap = n - last, dt = Math.min(.05, gap / 1000 || 0); last = n; pace(gap); rollStep(dt); dyeStep(dt);
  if (move) { move.t += dt * 1000; if (along() >= 1) move = null; }
  if (S.tour < 0) slow = S.view === 'rider' ? 3.4 : 1; if (B) rideStep(dt); orbit.update(); tourTick(dt); frame(dt); draw(dt); if (!self.HOLD) requestAnimationFrame(loop);
}
(async () => {
  try {
    size(); await Promise.all([load('core.json'), document.fonts ? Promise.race([document.fonts.load('700 40px Archivo').catch(() => 0), new Promise(q => setTimeout(q, 2500))]) : 0]); makeMats(); await load(`t-${S.tier}.json`);
    S.cog = 5; from = 5; build(); const q = VIEW(); cam.position.copy(v(q.p)); orbit.target.copy(v(q.t)); live = true; show(); $('load').hidden = true; $('load').style.display = 'none'; requestAnimationFrame(loop);
    fetchSound().catch(() => 0); await (restJob = load('rest.json'));
    for (const k of KEYS) if (!G[k + '.outer']) await loadTier(k).catch(e => console.error(e));
    await Promise.all([load('bike.json'), loadBike('aero')]); makeBikeMats(); buildBike(); document.querySelectorAll('#views button,#how').forEach(b => b.disabled = false); warm(); stock([...Object.values(G), ...Object.values(BG.aero)]); self.READY = 1;
  } catch (e) { $('load').hidden = false; $('load').style.display = ''; $('load').textContent = 'The parts did not load. Reload the page to try again.'; console.error(e); }
})();
self.APP = { RIDE, rideStep, openRide, sprint, posesFor, PW, ride_state: () => ({ stance, lean, sway, tilt, slow }), setStance: (n, h) => { stance = n; hold_ = h; for (let i = 0; i < 3; i++) PW[i] = PW0[i] = n === i + 1 ? 1 : 0; }, K: () => K, S, overlay, over, sent: () => shelf.length, lod, loop, pace, paceReset: () => { qual = slowT = fastT = cap = was = dud = 0; ema = 16; fixed_ = false; size(); }, info: () => ({ qual, ema, roll: !!roll, rollX, prog: gl.info.programs.length, tris: gl.info.render.triangles }), pickBike, paintBike: i => { paintBike(ride_, i); show(); }, bike: () => ride_, BG, ride, RD, crank: x => { crank = x; }, front, look, tour, C: () => K.CASS[T[S.tier].cs], B: () => B, inst: () => inst, bus: () => bus && { state: ac.state, gain: bus.run.gain.value, rate: bus.src.playbackRate.value, dur: bus.B.chain[0].duration }, ac: () => ac, go, show, build, frame, draw, cam, orbit, pick, shift, set: o => { Object.assign(S, o); layer = S.layers; }, snap: () => { const q = VIEW(); move = null; cam.position.copy(v(q.p)); orbit.target.copy(v(q.t)); orbit.update(); cam.updateMatrixWorld(); }, geo: () => G, last: () => lastPins };
}

// Drawing core. 1 unit = 1 px at z = 0, y points up, (0,0) is the middle of the frame.
// Everything is a pure function of time t (seconds): no clocks, no random without a seed, no memory of the last frame.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/engine/vendor/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
export const TAU = Math.PI * 2, FOV = 30;
export let W = 1920, H = 1080, D = 540 / Math.tan(FOV * Math.PI / 360);   // D = camera distance at which 1 unit is 1 px
export const V3 = (...a) => new THREE.Vector3(...a);

// ------------------------------------------------------------------ time
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, u) => a + (b - a) * u;
export const E = {
  lin: u => u, inQ: u => u * u, outQ: u => u * (2 - u), ioQ: u => u * u * (3 - 2 * u),
  inC: u => u ** 3, outC: u => 1 + (u - 1) ** 3, ioC: u => u < .5 ? 4 * u ** 3 : 1 + 4 * (u - 1) ** 3,
  in5: u => u ** 5, out5: u => 1 + (u - 1) ** 5, io5: u => u < .5 ? 16 * u ** 5 : 1 + 16 * (u - 1) ** 5,
  outX: u => u >= 1 ? 1 : 1 - 2 ** (-10 * u), inX: u => u <= 0 ? 0 : 2 ** (10 * (u - 1)),
  outB: u => { const s = 1.7, v = u - 1; return 1 + (s + 1) * v ** 3 + s * v * v; },
};
/** 0 → 1 from time a, lasting d */
export const tw = (t, a, d, e = E.outC) => e(clamp((t - a) / Math.max(1e-6, d)));
/** in at a, out before b */
export const env = (t, a, b, i = .2, o = .2) => tw(t, a, i) * (1 - tw(t, b - o, o, E.inQ));
/** 0 → 1 with overshoot. dt = seconds since the start, f = speed (Hz), z = damping (.4 bouncy, .7 calm) */
export const spring = (dt, f = 2.2, z = .5) => { if (dt <= 0) return 0; const w = TAU * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * dt) * (Math.cos(d * dt) + z * w / d * Math.sin(d * dt)); };
/** 0 → push → back to 0: what a thing does after it was hit */
export const kick = (dt, f = 3, z = .28) => { if (dt <= 0) return 0; const w = TAU * f, d = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * dt) * Math.sin(d * dt); };
/** seeded random */
export function rnd(seed = 1) { let a = seed * 0x9e3779b1 >>> 0; return () => { a = a + 0x9e3779b9 | 0; let z = a ^ a >>> 16; z = Math.imul(z, 0x21f0aaad); z ^= z >>> 15; z = Math.imul(z, 0x735a2d97); return ((z ^ z >>> 15) >>> 0) / 4294967296; }; }
/** keyframes [[t, value|array, ease], …] */
export function track(t, K, fn = E.ioC) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) { const [b, y, f] = K[i]; if (t <= b) { const [a, x] = K[i - 1], p = (f ?? fn)((t - a) / Math.max(1e-6, b - a)); return Array.isArray(x) ? x.map((v, k) => lerp(v, y[k], p)) : lerp(x, y, p); } }
  return K.at(-1)[1];
}

// ------------------------------------------------------------------ colour: seven tones per palette, linear and brighter than 1 on purpose
export const TONES = ['hot', 'mid', 'deep', 'edge', 'core', 'ring', 'txt'];
export const PAL = {
  amber: { hot: [1.22, .47, .045], mid: [.80, .20, .012], deep: [.105, .023, .003], edge: [1.02, .60, .40], core: [1.5, 1.15, .62], ring: [.95, .27, .03], txt: [1.5, .86, .11], accent: [1, .035, .003], metal: [1, .39, .045] },
  blue: { hot: [.10, .34, 1.4], mid: [.012, .065, .85], deep: [.003, .011, .12], edge: [.38, .58, 1.25], core: [.85, 1.15, 1.6], ring: [.03, .17, 1.05], txt: [.42, .80, 1.7], accent: [.008, .03, 1], metal: [.07, .24, 1] },
  // a bright background for "change the background"; use it as the look of a wipe with sun: 1
  sun: { hot: [1.5, 1.12, .55], mid: [1.15, .52, .12], deep: [.62, .2, .03], edge: [1.3, .8, .4], core: [1.5, 1.3, .9], ring: [1.2, .7, .3], txt: [1.5, .9, .2], accent: [1, .035, .003], metal: [1, .39, .045] },
};
/** a whole palette from one brand colour ('#19c37d'); the curves are fitted to the amber palette above */
export function makePal(name, hex) {
  const lin = i => { const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  let c = [lin(0), lin(1), lin(2)]; const m = Math.max(...c, 1e-3), lo = Math.min(...c) / m; c = c.map(v => clamp((v / m - lo * .8) / (1 - lo * .8), .012, 1));   // keep it saturated: glow washes colour out
  const p = (e, k, add = 0) => c.map(v => v ** e * k + add);
  return PAL[name] = { hot: p(.8, 1.22), mid: p(1.15, .8), deep: p(1.25, .105), edge: c.map(v => (v ** .42 * .85 + .17)), core: p(.25, 1.5), ring: p(1.05, .95), txt: p(.46, 1.5), accent: p(1.6, 1), metal: p(.8, 1) };
}

// ------------------------------------------------------------------ shared uniforms: every material reads the same objects
const val = v => ({ value: v });
export const U = { T: val(0), S: val(1), uRes: val(new THREE.Vector2(W, H)), Lp: val(V3()), Li: val(1), uWipe: val(new THREE.Vector4(0, 0, 0, 0)), uIris: val(0), uWv: val([0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0))) };
for (const n of TONES) { U[n] = val(V3()); U[n + '2'] = val(V3()); }
/** palette now (a → b by k) and the palette inside a running wipe */
export const setPal = (a, b = a, k = 0, inside = a) => { for (const n of TONES) { U[n].value.set(...PAL[a][n].map((v, i) => lerp(v, PAL[b][n][i], k))); U[n + '2'].value.set(...PAL[inside][n]); } };
/** frame size; call before anything is built */
export function format(w, h) { W = w; H = h; D = (h / 2) / Math.tan(FOV * Math.PI / 360); U.uRes.value.set(w, h); }
// call pal() first in every fragment shader: the c* colours then follow the wipe circle, also in the middle of an object
const FRAG = `precision highp float; uniform float T,S,Li,uIris; uniform vec2 uRes; uniform vec3 Lp; uniform vec4 uWipe; ${TONES.map(n => `uniform vec3 ${n},${n}2; vec3 c${n[0].toUpperCase() + n.slice(1)};`).join(' ')} float kW,kIn;
void pal(){ kW=0.; if(uWipe.z>0.) kW=1.-smoothstep(uWipe.z-46.,uWipe.z+4.,length(gl_FragCoord.xy/S-uWipe.xy)); kIn=1.-kW*uIris; ${TONES.map(n => `c${n[0].toUpperCase() + n.slice(1)}=mix(${n},${n}2,kW);`).join(' ')} }
`;
const blendOver = { transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const blendAdd = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
/** own shader material. fragment gets FRAG in front (call pal() first); add:true for light */
export const material = ({ uniforms = {}, vertex, fragment, add = false, ...o }) => new THREE.ShaderMaterial({ ...(add ? blendAdd : blendOver), uniforms: { ...U, ...uniforms }, vertexShader: vertex, fragmentShader: FRAG + fragment, ...o });
const WORLD = `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

// ------------------------------------------------------------------ background: near-black + dot grid, or lit silk folds. Two states so that a wipe can show the next one
const state = (s = '') => ({ ['uSilk' + s]: val(0), ['uDots' + s]: val(0), ['uGain' + s]: val(1), ['uSun' + s]: val(0) });
export const bgU = { ...state(), ...state('2'), uOff: val(new THREE.Vector2()), uL: val(V3()), uLi: val(1), uRing: val(new THREE.Vector4(0, 0, 0, 0)) };
export const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material({
  uniforms: bgU, transparent: false, blending: THREE.NoBlending, depthTest: false, vertex: `void main(){ gl_Position=vec4(position.xy,1.,1.); }`, fragment: `
  uniform float uSilk,uDots,uGain,uSun,uSilk2,uDots2,uGain2,uSun2,uLi; uniform vec2 uOff; uniform vec3 uL; uniform vec4 uRing;
  float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
  vec2 fold(vec2 p,float k,float sp){ vec2 q=mat2(.80,.60,-.60,.80)*p; q.x+=.17*sin(q.y*1.7+T*.42+1.7*sin(q.y*.7+T*.1))+.06*sin(q.y*3.7-T*.35); float s=q.x*k+T*sp,id=floor(s),f=fract(s);
    float lit=pow(smoothstep(.02,.96,f),1.35)*(1.-smoothstep(.965,.992,f)); float along=.5+.5*sin(q.y*(1.7+h1(id))+id*2.4+T*.45); return vec2(lit*mix(.05,1.,along*along*along),along); }
  vec3 silk(vec2 p,vec2 l,vec3 h,vec3 m,vec3 d,float gain,float sun){ vec2 a=fold(p,2.75,.05),b=fold(p*1.1+vec2(.37,.11),1.6,-.03); float v=a.x*.86+b.x*.22; float big=.5+.5*sin(p.x*1.3-p.y*1.9+T*.22); float L=exp(-dot(p-l,p-l)*2.6)*uLi;
    v=v*(.10+.60*big*big+.62*L)*gain; v=max(v-.035,0.)*1.04+sun*.42; return d*min(v*v*1.6+v*.35,1.5)+m*pow(v,2.3)*.95+(h*.7+vec3(.25,.3,0.)*step(h.b,h.r))*pow(min(v,1.5),4.6)*.62; }
  vec3 world(vec2 px,vec2 q,vec2 l,float sk,float dots,float gain,float sun,vec3 h,vec3 m,vec3 d){ vec3 c=vec3(.0010,.0007,.0006); if(sk>.001) c+=silk(q,l,h,m,d,gain,sun)*sk; float dl=length(px-uL.xy); c+=m*uLi*(.080*exp(-dl/150.)+.006*exp(-dl/460.));
    if(dots>.001){ vec2 g=(px+uOff*.6)/46.; vec2 e=(fract(g)-.5)*46.; float rr=length(px-uRing.xy)-uRing.z; float near=exp(-dl/170.)*uLi*1.1+uRing.w*exp(-rr*rr/9000.)*1.5; float r=1.15+near*.9; c+=(1.-smoothstep(r-.7,r+.7,length(e)))*(vec3(.085,.07,.06)+mix(h,vec3(1.,.7,.45),.3)*near)*dots; } return c; }
  void main(){ pal(); vec2 px=gl_FragCoord.xy/S; vec2 p=(px-uRes*.5)/1080.,l=(uL.xy-uRes*.5)/1080.+uOff*.35/1080.,q=p+uOff*.35/1080.; vec3 c;
    if(kW<.999) c=world(px,q,l,uSilk,uDots,uGain,uSun,hot,mid,deep); if(kW>.001){ vec3 b=world(px,q,l,uSilk2,uDots2,uGain2,uSun2,hot2,mid2,deep2); c=kW>=.999?b:mix(c,b,kW); }
    if(uWipe.z>0.&&uWipe.w>0.){ float d=length(px-uWipe.xy)-uWipe.z; c+=hot*exp(-abs(d)/(d>0.?95.:22.))*uWipe.w; }
    gl_FragColor=vec4(max(c,vec3(0.)),1.); }` }));
bg.frustumCulled = false; bg.renderOrder = -1000;

// ------------------------------------------------------------------ type
const mc = document.createElement('canvas').getContext('2d');
export const isAr = s => /[\u0600-\u06FF]/.test(s);
const fontOf = (size, wt) => `${wt} ${size}px "Film Latin","Film Arabic"`;
/** baseline below the middle, from the real height of the letters, so any font sits in the middle of its panel */
const baseOf = {}; const base = ar => baseOf[ar] ??= (() => { mc.font = fontOf(200, 700); return mc.measureText(ar ? 'ا' : 'H').actualBoundingBoxAscent / 400; })();
export function measure(s, size, wt = 700) { mc.font = fontOf(size, wt); mc.direction = isAr(s) ? 'rtl' : 'ltr'; return mc.measureText(s).width; }
const planes = new Map();
const plane = (w, h, sx = 1, sy = 1) => { const k = [w, h, sx, sy].join(); if (!planes.has(k)) planes.set(k, new THREE.PlaneGeometry(w, h, sx, sy)); return planes.get(k); };
/** a texture drawn with canvas 2D, k = sharpness */
export function canvasTex(w, h, draw, k = 2) { const c = document.createElement('canvas'); k = Math.min(k, 4096 / w, 4096 / h); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
export const MOVERS = [], TEXTS = [];                               // everything whose speed sets the motion blur; every text for the checks
const TEXT_V = `uniform vec4 uWv[3]; varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); for(int i=0;i<3;i++){ float d=length(w.xy-uWv[i].xy)-uWv[i].z; w.y+=uWv[i].w*exp(-d*d/3600.); } vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const TEXT_F = `uniform sampler2D map; uniform vec2 uSz; uniform float uA,uBl,uHeat,uRev,uDir,uDim,uLk,uTk; uniform vec3 uCol; varying vec2 vU; varying vec3 vW;
  float smp(vec2 u){ if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return 0.; return texture2D(map,u).a; }
  void main(){ pal(); float a=0.; if(uBl<.6) a=smp(vU); else { float n=0.; for(int i=0;i<24;i++){ float r=sqrt((float(i)+.5)/24.),th=float(i)*2.39996,w=1.-r*.55; a+=smp(vU+vec2(cos(th),sin(th))*r*uBl/uSz)*w; n+=w; } a/=n; }
    float u=uDir<0.?1.-vU.x:vU.x,heat=uHeat; if(uRev<1.){ float e=uRev*1.3; a*=1.-smoothstep(e-.22,e,u); heat+=smoothstep(e-.75,e-.12,u); }
    float d=distance(vW,Lp); heat=clamp(heat+uLk*Li*(.42*exp(-d*d/9000.)+.10*exp(-d/220.)),0.,1.5);
    vec3 h=mix(cTxt,cTxt*1.25+vec3(.5,.55,.4),smoothstep(1.,1.5,heat)); vec3 base=mix(uCol,cMid+cHot*.42,uTk); vec3 c=mix(base*uDim,h*(1.+heat*.5),clamp(heat,0.,1.)); a*=uA*kIn; gl_FragColor=vec4(c*a,a); }`;
function inkMesh(tex, w, h, dir, color, order, seg) {
  const u = { map: val(tex), uSz: val(new THREE.Vector2(w, h)), uA: val(1), uBl: val(0), uHeat: val(0), uRev: val(1), uDir: val(dir), uDim: val(1), uLk: val(1), uTk: val(0), uCol: val(V3(...color)) };
  const m = new THREE.Mesh(plane(w, h, seg, 1), material({ uniforms: u, vertex: TEXT_V, fragment: TEXT_F })); m.renderOrder = order; m.u = u; m.frustumCulled = false; m.x0 = m.y0 = m.z0 = 0;
  /** a alpha · bl blur px · heat 0..1.5 glow · rev 0..1 wipe in reading direction · dim · lk how much the dot lights it · tk 1 = palette colour */
  m.set = o => { m.visible = (o.a ?? 1) > .003; if (!m.visible) return m; if ('x' in o) m.position.x = o.x; if ('y' in o) m.position.y = o.y; if ('z' in o) m.position.z = o.z; m.scale.set((o.s ?? 1) * (o.sx ?? 1), (o.s ?? 1) * (o.sy ?? 1), 1); m.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); u.uA.value = o.a ?? 1; u.uBl.value = o.bl ?? 0; u.uHeat.value = o.heat ?? 0; u.uRev.value = o.rev ?? 1; u.uDim.value = o.dim ?? 1; u.uLk.value = o.lk ?? 1; if ('tk' in o) u.uTk.value = o.tk; return m; };
  MOVERS.push(m); return m;
}
/** one word or line as one mesh. m.w = ink width, m.h = size */
export function text(s, size, { wt = 700, color = [.93, .91, .90], order = 20 } = {}) {
  const w0 = measure(s, size, wt), w = w0 + size, h = size * 1.9;
  const t = canvasTex(w, h, g => { g.font = fontOf(size, wt); g.direction = isAr(s) ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(s, w / 2, h / 2 + size * base(isAr(s))); }, size > 60 ? 2 : 3);
  const m = inkMesh(t, w, h, isAr(s) ? -1 : 1, color, order, Math.max(1, Math.min(40, Math.round(w / 36)))); m.w = w0; m.h = size; m.s = s; TEXTS.push(m); return m;
}
/** any white drawing (icon, arrow, shape) that behaves like text: draw(g, w, h) */
export function pic(w, h, draw, { order = 22, color = [.93, .91, .90], k = 3 } = {}) { const m = inkMesh(canvasTex(w, h, g => { g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; draw(g, w, h); }, k), w, h, 1, color, order, 1); m.w = w; m.h = h; return m; }
/** the word broken into pieces that fly from a point: s.u.uK = seconds since the break, s.u.uHit = (x, y, speed) in the word's own space */
export function shards(m, seed = 3, cell = 34) {
  const w = m.u.uSz.value.x, h = m.u.uSz.value.y, nx = Math.ceil(w / cell), ny = Math.ceil(h / cell), r = rnd(seed), P = [], UV = [], C = [], R = [], pt = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pt.push([(i + (i && i < nx ? (r() - .5) * .7 : 0)) / nx, (j + (j && j < ny ? (r() - .5) * .7 : 0)) / ny]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pt[j * (nx + 1) + i], b = pt[j * (nx + 1) + i + 1], c = pt[(j + 1) * (nx + 1) + i + 1], d = pt[(j + 1) * (nx + 1) + i];
    for (const q of r() < .5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { const cx = (q[0][0] + q[1][0] + q[2][0]) / 3, cy = (q[0][1] + q[1][1] + q[2][1]) / 3, k = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r()]; for (const v of q) { P.push((v[0] - .5) * w, (v[1] - .5) * h, 0); UV.push(...v); C.push((cx - .5) * w, (cy - .5) * h); R.push(...k); } } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['uv', UV, 2], ['aC', C, 2], ['aR', R, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  const u = { map: m.u.map, uCol: m.u.uCol, uK: val(0), uHit: val(V3(0, 0, 2600)), uA: val(1) };
  const s = new THREE.Mesh(g, material({ uniforms: u, vertex: `attribute vec2 aC; attribute vec4 aR; uniform float uK; uniform vec3 uHit; varying vec2 vU; varying float vF; mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,-s,0,s,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,-s,0,s,c,0,0,0,1);}
    void main(){ vU=uv; float k=max(uK-length(aC-uHit.xy)/uHit.z,0.); float q=(1.-exp(-3.2*k))/3.2; vec3 v=vec3((aC-uHit.xy)*2.2+aR.xy*520.,aR.z*700.+260.); vec3 p=rx(aR.x*k*9.)*rz(aR.y*k*7.)*(position-vec3(aC,0.))*(1.-.35*clamp(k*1.6,0.,1.)); p+=vec3(aC,0.)+v*q+vec3(0.,-520.*k*k,0.); vF=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragment: `uniform sampler2D map; uniform float uA; uniform vec3 uCol; varying vec2 vU; varying float vF; void main(){ pal(); float a=texture2D(map,vU).a*uA*(1.-smoothstep(.35,.95,vF)); vec3 c=mix(uCol,cTxt*1.4,smoothstep(0.,.08,vF)); gl_FragColor=vec4(c*a,a); }` }));
  s.renderOrder = m.renderOrder; s.frustumCulled = false; s.u = u; s.visible = false; return s;
}

// ------------------------------------------------------------------ glass panel: dark glass, one glowing edge, optional picture inside
const MARGIN = 120;
/** map = texture · fill/fill2 = bottom/top colour · fa = how solid the glass is */
export function panel(w, h, r = 30, { map, order = 5, fill = [.010, .009, .009], fill2 = [.034, .029, .028], fa = .74, tk = 0 } = {}) {
  const u = { uSz: val(new THREE.Vector2(w, h)), uR: val(r), uA: val(1), uE: val(.7), uG: val(.3), uFa: val(fa), uF: val(V3(...fill)), uF2: val(V3(...fill2)), uTint: val(0), uGray: val(0), map: val(map ?? null), uM: val(map ? 1 : 0), uUv: val(new THREE.Vector4(0, 0, 1, 1)), uSh: val(-1), uDk: val(1), uSpot: val(new THREE.Vector4(0, 0, 0, 0)), uHeat: val(0), uTk: val(tk), uRun: val(V3(0, 0, 0)) };
  const m = new THREE.Mesh(plane(1, 1), material({ uniforms: u, vertex: `uniform vec2 uSz; varying vec2 vP; varying vec3 vW; void main(){ vP=position.xy*(uSz+${(MARGIN * 2).toFixed(1)}); vec4 w=modelMatrix*vec4(vP,position.z,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragment: `
    uniform vec2 uSz; uniform float uR,uA,uE,uG,uFa,uM,uGray,uTint,uSh,uDk,uHeat,uTk; uniform vec3 uF,uF2,uRun; uniform vec4 uUv,uSpot; uniform sampler2D map; varying vec2 vP; varying vec3 vW;
    float sd(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
    void main(){ pal(); vec2 b=uSz*.5; float r=min(uR,min(b.x,b.y)),d=sd(vP,b,r),aa=fwidth(d)*.75+.01,in_=1.-smoothstep(-aa,aa,d); vec2 n=vP/uSz+.5;
      float L=exp(-distance(vW,Lp)/230.)*Li; vec3 own=cMid*.35+cHot*.62; vec3 fl=mix(mix(uF,uF2,1.-smoothstep(0.,1.,1.-n.y)),own,uTk); vec3 tint=mix(vec3(.030,.026,.024)+cDeep*.2,cMid*.46+cHot*.08,pow(clamp((1.-n.y)*.75+n.x*.45-.12,0.,1.),1.5)); fl=mix(fl,tint,uTint);
      vec3 c=fl*uFa; float a=uFa; c+=(cMid*.10+.015)*exp(d/26.)*step(d,0.)*(.5+uG)+cHot*L*.10*in_;
      if(uM>0.){ vec4 t=texture2D(map,uUv.xy+n*uUv.zw)*uM; c=t.rgb+c*(1.-t.a); a=t.a+a*(1.-t.a); }
      if(uSpot.w>0.){ float q=length((vP-uSpot.xy)/vec2(1.,.8))/uSpot.z; c*=mix(1.,.10+1.55*exp(-q*q),uSpot.w); }
      c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*.9+vec3(.045,.045,.05),uGray); c=mix(c,cHot*1.2+.3,uHeat)*uDk; if(uSh>-.5){ float s=n.x+(n.y-.5)*.25-uSh; c+=vec3(.16)*exp(-s*s*140.); }
      float ln=exp(-pow(max(abs(d)-.35,0.)/(aa+.35),2.)); float R=uRun.z*exp(-dot(vP-uRun.xy,vP-uRun.xy)/26000.); vec3 ec=mix(mix(cEdge,cHot*1.05+.04,uTint*.75),vec3(.5,.5,.54),uGray); vec3 o=c*in_; float ao=a*in_;
      o+=ec*ln*(uE*(.55+.45*smoothstep(-.2,.9,abs(n.y-.5)*2.))+L*4.5+R*5.); o+=cCore*exp(-abs(d)/3.)*R*1.1; float gl=(exp(-max(d,0.)/9.)*.35+exp(-max(d,0.)/30.)*.22)*(1.-in_); o+=mix(mix(cMid*.45+cEdge*.42,cMid*1.1+cEdge*.2,uTint),vec3(.2),uGray)*gl*(uG+L*1.6+R*2.); o+=cEdge*exp(-abs(d)/16.)*in_*(uG*.10+L*.5);
      gl_FragColor=vec4(o*(1.-smoothstep(${(MARGIN * .55).toFixed(1)},${MARGIN.toFixed(1)},d)),ao)*uA*kIn; }` }));
  m.renderOrder = order; m.u = u; m.frustumCulled = false; m.pw = w; m.ph = h; m.size = (a, b, r2) => { m.pw = a; m.ph = b; u.uSz.value.set(a, b); if (r2 != null) u.uR.value = r2; };
  const N = { e: 'uE', g: 'uG', tint: 'uTint', gray: 'uGray', dk: 'uDk', sh: 'uSh', heat: 'uHeat', cm: 'uM', tk: 'uTk' };
  /** e edge · g glow around · tint 1 = lit from below in the palette · gray 1 = sleeping wireframe · dk brightness · sh 0..1 sheen position · heat flash · cm picture amount · run [x,y,power] a light on the border */
  m.set = o => { m.visible = (o.a ?? 1) > .003 && (o.s ?? 1) > .001; if (!m.visible) return m; if ('x' in o) m.position.x = o.x; if ('y' in o) m.position.y = o.y; if ('z' in o) m.position.z = o.z; m.scale.set((o.s ?? 1) * (o.sx ?? 1), (o.s ?? 1) * (o.sy ?? 1), o.s ?? 1); m.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); u.uA.value = o.a ?? 1; for (const k in N) if (k in o) u[N[k]].value = o[k]; if (o.run) u.uRun.value.set(...o.run); return m; };
  /** picture sheet (see render.mjs atlas): show frame f of cols × rows */
  m.frame = (f, cols = 8, rows = 6) => { const n = cols * rows; f = ((Math.floor(f) % n) + n) % n; const c = f % cols, r2 = Math.floor(f / cols), e = .0012; u.uUv.value.set(c / cols + e, 1 - (r2 + 1) / rows + e, 1 / cols - 2 * e, 1 / rows - 2 * e); return m; };
  MOVERS.push(m); return m;
}
/** the point at p (0..1, clockwise from the top middle) on the border of a w × h rounded box */
export function border(p, w, h, r) { r = Math.min(r, w / 2, h / 2); const a = w / 2 - r, b = h / 2 - r, q = Math.PI / 2 * r, S = [a, q, 2 * b, q, 2 * a, q, 2 * b, q, a]; let s = ((p % 1) + 1) % 1 * S.reduce((x, y) => x + y), i = 0; while (s > S[i]) s -= S[i++]; const k = s / r, c = Math.cos(k), n = Math.sin(k);
  return [[s, h / 2], [a + n * r, b + c * r], [w / 2, b - s], [a + c * r, -b - n * r], [a - s, -h / 2], [-a - n * r, -b - c * r], [-w / 2, -b + s], [-a - c * r, b + n * r], [-a + s, h / 2]][i]; }

// ------------------------------------------------------------------ light things: rings, sparks, dust
/** shock rings, ev: { t, x, y, z, R, d, w, p }. Letters ride on the ring when it passes (uWv) and the dot grid lights up */
export class Rings {
  constructor(ev) { this.ev = ev; this.g = new THREE.Group(); this.m = ev.map(() => { const u = { uR: val(1), uW: val(10), uI: val(0), uB: val(1) }; const m = new THREE.Mesh(plane(2, 2), material({ add: true, uniforms: u, vertex: `uniform float uB; varying vec2 v; void main(){ v=position.xy*uB; gl_Position=projectionMatrix*modelViewMatrix*vec4(v,0.,1.); }`, fragment: `uniform float uR,uW,uI; varying vec2 v; void main(){ pal(); float d=length(v)-uR; float o=exp(-d*d/(uW*uW))+(d<0.?exp(d/(uW*3.2))*.22:0.); float c=exp(-d*d/(uW*uW*.12))*.35; gl_FragColor=vec4((cRing*o+cHot*c)*uI*kIn,0.); }` })); m.u = u; m.renderOrder = 60; m.frustumCulled = false; this.g.add(m); return m; }); }
  update(t) {
    const live = []; this.ev.forEach((e, i) => { const m = this.m[i], k = (t - e.t) / e.d; m.visible = k > 0 && k < 1; if (!m.visible) return; const r = e.R * E.outC(k), I = e.p * (1 - k) ** 1.5; m.position.set(e.x, e.y, e.z); m.u.uR.value = r; m.u.uW.value = e.w * (1 + k * .7) * Math.min(1, .3 + e.R / 260); m.u.uB.value = r + e.w * 6; m.u.uI.value = I; live.push({ e, r, I }); });
    live.sort((a, b) => b.I * b.e.R - a.I * a.e.R); U.uWv.value.forEach((v, i) => { const q = live[i]; q && q.e.R > 180 ? v.set(q.e.x, q.e.y, q.r, 20 * Math.min(1.2, q.e.p) * (1 - (t - q.e.t) / q.e.d) ** .8 * Math.min(1, q.r / 60)) : v.set(0, 0, 0, 0); });
    return live.sort((a, b) => b.e.t - a.e.t)[0];
  }
}
/** sparks, ev: { t, x, y, z, n, v, life, size, g } */
export function sparks(ev, seed = 5) {
  const r = rnd(seed), P = [], V = [], A = []; for (const e of ev) for (let i = 0; i < e.n; i++) { const a = r() * TAU, q = (r() - .5) * 2, s = e.v * (.15 + r() ** 1.6); P.push(e.x, e.y, e.z); V.push(Math.cos(a) * s, Math.sin(a) * s, q * s * .8); A.push(e.t, e.life * (.4 + r() * .8), e.size * (.5 + r() ** 2 * 1.8), e.g); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4));
  const m = new THREE.Points(g, material({ add: true, uniforms: { uD: val(D) }, vertex: `attribute vec3 aV; attribute vec4 aA; uniform float T,S,uD; varying float vI; void main(){ float k=T-aA.x,q=(1.-exp(-3.*max(k,0.)))/3.; vec3 p=position+aV*q+vec3(0.,-aA.w*k*k*.5,0.); vI=(k<0.||k>aA.y)?0.:pow(1.-k/aA.y,1.3)*(.6+.4*sin(k*40.+aA.y*90.)); vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=vI>0.?projectionMatrix*v:vec4(2.,2.,2.,1.); gl_PointSize=max(1.5,aA.z*2.2*S*uD/-v.z); }`, fragment: `varying float vI; void main(){ pal(); float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(mix(cHot,cCore,.5)*exp(-d*d*4.)*vI*2.6*kIn,0.); }` }));
  m.frustumCulled = false; m.renderOrder = 61; return m;
}
/** dust that hangs in the air around the camera */
export function dust(n = 260, box = [2600, 1600, 1800]) {
  const r = rnd(11), P = [], A = []; for (let i = 0; i < n; i++) { P.push(r() * box[0], r() * box[1], r() * box[2]); A.push(r(), r(), r()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(A, 3)); const u = { uC: val(V3()), uI: val(1), uD: val(D), uB: val(V3(...box)) };
  const m = new THREE.Points(g, material({ add: true, depthTest: true, uniforms: u, vertex: `attribute vec3 aR; uniform float T,S,uD; uniform vec3 uC,uB; varying float vI,vS; void main(){ vec3 p=position+vec3(sin(T*.3+aR.x*6.)*30.,T*(6.+aR.y*14.),cos(T*.25+aR.z*6.)*20.); p=mod(p-uC,uB)-uB*.5+uC; p.z=p.z-uC.z-200.; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float s=(1.+aR.x*aR.x*3.6)*S*uD/-v.z,bl=abs(-v.z-uD)/900.; gl_PointSize=clamp(s*(1.4+bl*2.),1.4,40.*S); vI=(.25+.75*aR.y)*(.6+.4*sin(T*1.4+aR.z*30.))/(1.+bl*3.); vS=bl; }`, fragment: `uniform float uI; varying float vI,vS; void main(){ pal(); float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,mix(.1,.7,clamp(vS,0.,1.)),d)*vI*uI; gl_FragColor=vec4(mix(vec3(.6,.55,.5),cHot,.35)*a*.34,0.); }` }));
  m.u = u; m.frustumCulled = false; m.renderOrder = 40; return m;
}
/** the dot: pos(t) → [x,y,z], r(t) radius, i(t) power, tail(t) seconds of tail. The tail is simply where the dot was */
export class Dot {
  constructor(pos, r, i, tail) {
    Object.assign(this, { pos, r, i, tl: tail, N: 44, v: V3() }); const N = this.N, g = this.geo = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(N * 4), 2)); for (let k = 0; k < N - 1; k++) ix.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); g.setIndex(ix);
    this.tu = { uI: val(1) }; this.tail = new THREE.Mesh(g, material({ add: true, uniforms: this.tu, vertex: `attribute vec2 aK; varying vec2 k; void main(){ k=aK; gl_Position=vec4(position.xy,0.,1.); }`, fragment: `uniform float uI; varying vec2 k; void main(){ pal(); float a=pow(clamp(1.-k.x,0.,1.),1.5),e=1.-k.y*k.y; vec3 c=mix(cCore*1.1+cHot*.4,cMid*1.2+cHot*.35,smoothstep(0.,.75,k.x)); gl_FragColor=vec4(c*a*e*1.35*uI,0.); }` })); this.tail.frustumCulled = false; this.tail.renderOrder = 70;
    this.hu = { uI: val(1), uR: val(10), uP: val(new THREE.Vector2()), uSt: val(V3(1, 0, 1)) }; this.head = new THREE.Mesh(plane(2, 2), material({ add: true, uniforms: this.hu, vertex: `uniform float uR; uniform vec2 uP,uRes; varying vec2 v; void main(){ v=position.xy*uR*34.; gl_Position=vec4((uP+v)/(uRes*.5)-1.,0.,1.); }`, fragment: `uniform float uR,uI; uniform vec3 uSt; varying vec2 v; void main(){ pal(); vec2 q=vec2(dot(v,uSt.xy),dot(v,vec2(-uSt.y,uSt.x))); q.x/=uSt.z; float d=length(q)/uR; gl_FragColor=vec4((cCore*exp(-d*d*1.1)*4.2+cHot*exp(-d*.62)*.95+cMid*exp(-d*.17)*(1.-smoothstep(16.,33.,d))*.20)*uI,0.); }` })); this.head.frustumCulled = false; this.head.renderOrder = 71;
    this.g = new THREE.Group(); this.g.add(this.tail, this.head);
  }
  screen(p, cam) { this.v.set(p[0], p[1], p[2] ?? 0).project(cam); return [(this.v.x * .5 + .5) * W, (this.v.y * .5 + .5) * H, this.v.z]; }
  update(t, cam) {
    const p = this.pos(t), s = this.screen(p, cam), i = this.i(t), r = this.r(t) * D / Math.max(200, V3(...p).distanceTo(cam.position)); U.Lp.value.set(p[0], p[1], p[2] ?? 0); U.Li.value = Math.min(1.6, i); bgU.uL.value.set(s[0], s[1], 0); bgU.uLi.value = i; this.g.visible = i > .01; if (!this.g.visible) return;
    const N = this.N, A = this.geo.attributes.position.array, K = this.geo.attributes.aK.array, L = this.tl(t), P = []; for (let k = 0; k < N; k++) P.push(this.screen(this.pos(t - L * k / (N - 1)), cam)); let len = 0;
    for (let k = 0; k < N; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(N - 1, k + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const f = k / (N - 1), w = r * .62 * (1 - f) ** .8; if (k) len += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); for (const [q, sg] of [[0, 1], [1, -1]]) { const o = (k * 2 + q) * 3; A[o] = (P[k][0] - dy * w * sg) / (W / 2) - 1; A[o + 1] = (P[k][1] + dx * w * sg) / (H / 2) - 1; A[o + 2] = 0; K[(k * 2 + q) * 2] = f; K[(k * 2 + q) * 2 + 1] = sg; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.aK.needsUpdate = true; this.tu.uI.value = i * clamp(len / 40); const b = P[2], vx = s[0] - b[0], vy = s[1] - b[1], sp = Math.hypot(vx, vy); this.hu.uI.value = i; this.hu.uR.value = Math.max(1.5, r); this.hu.uP.value.set(s[0], s[1]); this.hu.uSt.value.set(sp > .5 ? vx / sp : 1, sp > .5 ? vy / sp : 0, 1 + Math.min(.6, sp / 60));
  }
}

// ------------------------------------------------------------------ solid 3D things: glossy, lit by a small studio in the palette colour
export const SOLIDS = {}, SOLID_COLORS = { dark: [.0045, .0035, .003], white: [.87, .8, .73] };
const SPEC = { accent: { roughness: .12 }, dark: { roughness: .13, metalness: .35 }, white: { roughness: .4, clearcoat: .3 }, metal: { metalness: 1, roughness: .16 } };
/** shared material by role: 'accent' (palette colour), 'metal', 'dark', 'white'. All four follow the palette */
export const solid = role => SOLIDS[role] ??= gloss('#fff', SPEC[role]);
export const gloss = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, ...o });
export const glow = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const box = (w, h, d, m, r = Math.min(w, h, d) * .13) => mesh(new RoundedBoxGeometry(w, h, d, 6, r), m);
export const lathe = (P, m) => mesh(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 90), m);
export const group = (...m) => { const g = new THREE.Group(); g.add(...m.flat()); return g; };
export function solidColors(a, b, k) { for (const r in SOLIDS) { const A = SOLID_COLORS[r] ?? PAL[a][r], B = SOLID_COLORS[r] ?? PAL[b][r]; SOLIDS[r].color.setRGB(...A.map((v, i) => lerp(v, B[i], k))); } }
/** reflections: soft boxes, two of them in the palette colour */
export function studio(R, tint) { const s = new THREE.Scene(); s.background = new THREE.Color(.012, .011, .011); for (const [w, h, x, y, z, c, i] of [[5, 2.4, 0, 7, 2, [1, .95, .9], 9], [1.1, 6, -7, 1, 3, tint, 9], [.8, 6, 7, 0, 3.5, [1, .96, .92], 6], [8, .7, 0, -6, 2, tint, 5], [5, 1, 2, 3, -8, tint, 8], [1.6, 1.6, 4, 4, 6, [1, 1, 1], 7]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } return new THREE.PMREMGenerator(R).fromScene(s, .02).texture; }

// ------------------------------------------------------------------ the picture: average of sub-frames in float, bloom once, tone curve, grain
const QUAD = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export class Picture {
  constructor(o) { Object.assign(this, { fps: 30, shutter: .55 }, o); }
  async open(scale) {
    this.s = scale; const cw = this.cw = Math.round(W * scale / 2) * 2, ch = this.ch = Math.round(H * scale / 2) * 2; U.S.value = scale;
    const R = this.R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(cw, ch, false); R.autoClear = false; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
    const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    this.main = rt(cw, ch, { depthBuffer: true, samples: 4 }); this.sum = rt(cw, ch, { type: THREE.FloatType }); this.dn = []; this.up = []; for (let i = 0, w = cw / 2, h = ch / 2; i < 6; i++, w /= 2, h /= 2) { this.dn.push(rt(w, h)); this.up.push(rt(w, h)); }
    const mt = (fs, u, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader: 'precision highp float; ' + fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, val(v)])), depthTest: false, depthWrite: false, ...o }); m.u = m.uniforms; return m; };
    // one NaN pixel would bloom into a black or white square, so it is removed here
    this.mAdd = mt(`uniform sampler2D a; uniform float k; varying vec2 v; void main(){ vec3 c=texture2D(a,v).rgb; c=mix(vec3(0.),min(max(c,vec3(0.)),vec3(24.)),vec3(not(isnan(c)))); gl_FragColor=vec4(c*k,1.); }`, { a: null, k: 1 }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.mDn = mt(`uniform sampler2D a; uniform vec2 p; uniform float f; varying vec2 v; vec3 s(vec2 o){ vec3 c=texture2D(a,v+o*p).rgb; if(f>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.45,1.5,l)*.9+.1; c/=1.+l*.08; } return c; } void main(){ vec3 c=s(vec2(0.))*.125; c+=(s(vec2(-1.,1.))+s(vec2(1.,1.))+s(vec2(-1.,-1.))+s(vec2(1.,-1.)))*.125; c+=(s(vec2(-2.,2.))+s(vec2(2.,2.))+s(vec2(-2.,-2.))+s(vec2(2.,-2.)))*.03125; c+=(s(vec2(0.,2.))+s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,-2.)))*.0625; gl_FragColor=vec4(c,1.); }`, { a: null, p: new THREE.Vector2(), f: 0 });
    this.mUp = mt(`uniform sampler2D a,b; uniform vec2 p; varying vec2 v; vec3 s(float x,float y){ return texture2D(b,v+vec2(x,y)*p).rgb; } void main(){ vec3 c=s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.); gl_FragColor=vec4(texture2D(a,v).rgb+c/16.*.9,1.); }`, { a: null, b: null, p: new THREE.Vector2() });
    this.mOut = mt(`uniform sampler2D a,b; uniform float seed,bl,ex,fl; uniform vec3 flc; uniform vec2 rs; varying vec2 v; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } vec3 tc(vec3 x){ const float s=.58; return mix(x,s+(1.-s)*(1.-exp(-(x-s)/(1.-s)*.82)),step(s,x)); }
      void main(){ vec2 c=v-.5; float r2=dot(c,c); vec2 o=c*r2*.0045; vec3 x=vec3(texture2D(a,v-o).r,texture2D(a,v).g,texture2D(a,v+o).b); x+=texture2D(b,v).rgb*bl+flc*fl; x*=ex*(1.-.42*smoothstep(.12,.62,r2)); x=tc(x); x=mix(x*12.92,1.055*pow(max(x,0.),vec3(1./2.4))-.055,step(.0031308,x)); float n=h(v*rs+seed*61.7)+h(v*rs*1.31+seed*17.3+9.)-1.; gl_FragColor=vec4(clamp(x+n*.017*(1.-.5*x.g),0.,1.),1.); }`, { a: null, b: null, seed: 0, bl: .11, ex: 1, fl: 0, flc: V3(1, .6, .2), rs: new THREE.Vector2(cw, ch) });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.cam = new THREE.PerspectiveCamera(FOV, W / H, 20, 14000); this.scene = new THREE.Scene(); this.scene.add(bg); await this.setup(this);
  }
  pass(m, to) { this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.qs, this.qc); }
  render(t) {
    const n = Math.max(1, Math.round(this.samples(t) * (this.s < .4 ? .5 : 1))), R = this.R; R.setRenderTarget(this.sum); R.setClearColor(0, 1); R.clear(); this.mAdd.u.k.value = 1 / n; this.mAdd.u.a.value = this.main.texture;
    for (let i = 0; i < n; i++) { const tt = clamp(this.inside(t, t + ((i + .5) / n - .5) * this.shutter / this.fps), 0, this.duration); U.T.value = tt; this.update(tt); R.setRenderTarget(this.main); R.setClearColor(0, 1); R.clear(); R.render(this.scene, this.cam); this.pass(this.mAdd, this.sum); }
    let src = this.sum; this.dn.forEach((d, i) => { this.mDn.u.a.value = src.texture; this.mDn.u.p.value.set(1 / src.width, 1 / src.height); this.mDn.u.f.value = i ? 0 : 1; this.pass(this.mDn, d); src = d; }); let b = this.dn.at(-1); for (let i = this.dn.length - 2; i >= 0; i--) { this.mUp.u.a.value = this.dn[i].texture; this.mUp.u.b.value = b.texture; this.mUp.u.p.value.set(1 / b.width, 1 / b.height); this.pass(this.mUp, this.up[i]); b = this.up[i]; }
    const o = this.mOut.u, p = this.post(t); o.a.value = this.sum.texture; o.b.value = b.texture; o.seed.value = Math.round(t * this.fps) % 97; o.bl.value = p.bloom ?? .11; o.ex.value = p.ex ?? 1; o.fl.value = p.flash ?? 0; o.flc.value.copy(U.hot.value); this.pass(this.mOut, null);
  }
}

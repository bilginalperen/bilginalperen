// Filmin zaman çizelgesi: kuryenin rotası, avcılar ve kamera. Hepsi yalnızca t'ye (sn) bağlıdır.
import { V, hermite, lerp, ss, clamp } from './util.js';
export const DURATION = 36, FPS = 30;
export const TOWER = V(0, 0, -400), CLIFF_Z = -1060, PLATEAU = 45, GATE_Z = -1161;
export const ARCH_Z = -905;
export const canyonX = z => { const k = ss(-690, -760, z) * ss(-1062, -1000, z); return k * (20 * Math.sin((z + 700) * .017) + 6 * Math.sin((z + 700) * .041)); };
const cy = (t, dx, y, z) => [t, canyonX(z) + dx, y, z];
const loop = []; // Saat Kulesi etrafında tam tur
for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; loop.push([11 + i * .325, TOWER.x + 16 * Math.cos(a), 15 + i * 2.6, TOWER.z - 16 * Math.sin(a)]); }
const P = [
  [-2, 0, 40, 40], [0, 0, 36, -10], [2, 2, 28, -60], [4, -1, 20, -112], [6, 2, 17, -165], [7.5, 0, 18, -205], [8.6, -4, 16, -238], [9.5, 5, 13, -290], [10.3, 11, 12, -346],
  ...loop,
  [14.3, 8, 30, -452], [15, -5, 16, -505], [15.8, 5, 9, -560], [16.6, -4, 11, -615], [17.4, 0, 9, -670],
  cy(18.2, 0, 3.2, -722), cy(19, 1, 2.6, -778), cy(19.8, -1, 2.8, -834), cy(20.6, 1, 3.4, -890), cy(21.4, 0, 2.8, -942), cy(22.2, 0, 4, -990), cy(22.9, 0, 14, -1027),
  [23.6, 0, 44, -1048], [24.4, 0, 64, -1064], [25.4, 1, 62, -1084], [26.6, 1, 53, -1118], [27.7, .3, 47.7, -1147], [28.4, 0, 46.95, -1155.1], [29, 0, 46.9, -1155.3], [31.2, 0, 46.95, -1155.3], [32.2, -.75, 47.35, -1155.6], [33.4, -1.0, 47.0, -1156.2], [36, -.95, 47.05, -1156.3], [40, -.95, 47.05, -1156.3],
];
const pt = P.map(p => p[0]), pv = P.map(p => V(p[1], p[2], p[3]));
export function path(t) {
  if (t < -2) return pv[0].clone().add(V(0, 0, (-2 - t) * 25));
  const p = hermite(pt, i => pv[i], t);
  const calm = 1 - ss(27, 28.5, t); p.y += Math.sin(t * 2.3) * lerp(.05, .22, calm); p.x += Math.sin(t * 1.7) * .25 * calm; return p;
}
export const vel = t => path(t + .04).sub(path(t - .04)).divideScalar(.08);
export const HUNTERS = [
  { off: V(4.2, 1.2, 0), crash: 21.45 }, { off: V(-4.6, .4, 0), crash: 21.65 }, { off: V(.6, 4.2, 0), crash: 21.2 },
];
export function hunterLag(i, t) {
  let l = lerp(4.5, [.42, .55, .72][i], ss(5, 8, t)); l = lerp(l, [.62, .8, 1.0][i], ss(9, 11, t));
  if (i === 0) l = lerp(l, -.1, ss(14.7, 16, t) * (1 - ss(16.6, 18, t)));
  return lerp(l, [.4, .5, .33][i], ss(18, 20, t));
}
export function hunterPos(i, t) {
  t = Math.min(t, HUNTERS[i].crash); const h = HUNTERS[i], p = path(t - hunterLag(i, t));
  const w = lerp(1, .8, ss(17, 18, t));
  p.x += h.off.x * w + Math.sin(t * 2.1 + i * 2) * .9; p.y = Math.max(1.6, p.y + h.off.y + Math.sin(t * 2.9 + i) * .6); p.z += h.off.z; return p;
}
export const BOLTS = []; // lazer atışları [t, avcı, sapma]
for (let i = 0; i < 26; i++) { const t = 9 + i * .46 + (i * 7 % 5) * .05; if (t < 20.9) BOLTS.push({ t, h: i % 3, dx: ((i * 37) % 7 - 3) * .7 + (i % 2 ? 1.4 : -1.4), dy: ((i * 53) % 5 - 1) * .6 }); }

// Kamera: r = kuryeye göre, p = rotayı gecikmeyle izler, a = mutlak. bak: [mod,x,y,z]
const C = [
  { t: 0, a: [10, 172, 95], la: [0, 55, -90], f: 62, r: -.1 },
  { t: 2.2, a: [4, 62, -28], la: [0, 14, -130], f: 66, r: .05 },
  { t: 3.9, p: [.28, 1.4, 1.3, 0], lr: [0, .2, -6], f: 60 },
  { t: 4.6, o: [2.7, .9, 1.9], lr: [0, 0, -.4], f: 54, r: .02 },
  { t: 5.3, o: [3.0, .3, -2.6], lr: [0, 0, 0], f: 46, r: -.05 },
  { t: 6.6, o: [.9, .5, -4.4], lr: [0, .3, 1], f: 50 },
  { t: 7.9, o: [-1.8, .2, -5.6], lr: [0, .9, 5], f: 60, r: .08 },
  { t: 8.9, o: [-4.8, 1.0, -.5], lr: [0, .2, 0], f: 66 },
  { t: 9.8, p: [.11, .2, 1.4, 0], lr: [0, .3, -8], f: 78, r: -.1 },
  { t: 10.7, p: [.15, -1.6, 2, 0], lr: [-2, 2, -6], f: 80 },
  { t: 11.6, w: [-.42, 21, .5], lw: .15, f: 76, r: .12 },
  { t: 12.4, w: [-.42, 22, 1.5], lw: .17, f: 76, r: .16 },
  { t: 13.2, w: [-.40, 21, 2.5], lw: .13, f: 76, r: .1 },
  { t: 14.1, p: [.15, 1.2, 1.9, 0], lr: [0, 0, -7], f: 80 },
  { t: 15.0, p: [.115, 0, 1.3, 0], lr: [0, 0, -9], f: 82, r: .12 },
  { t: 16.2, p: [.11, -.8, 1.0, 0], lr: [0, .2, -9], f: 82, r: -.12 },
  { t: 17.4, p: [.14, 0, 2.2, 0], lr: [0, 1, -12], f: 78 },
  { t: 18.5, p: [.1, -1.2, -1.2, 0], lr: [0, .8, -8], f: 80, r: .1 },
  { t: 19.0, o: [-2.6, -.3, 4.4], lr: [0, .2, -1], f: 72, r: 0 },
  { t: 19.6, o: [-4.2, -.6, -1.6], lr: [0, .2, 0], f: 66, r: -.08 },
  { t: 20.5, o: [1.2, .3, -6.0], lr: [0, .9, 6], f: 66 },
  { t: 21.6, o: [-.8, .9, -6.4], lr: [0, 1.4, 8], f: 68, r: .06 },
  { t: 22.0, o: [2.6, .7, -5.2], lr: [0, .5, 1.5], f: 66 },
  { t: 22.4, o: [5.2, .4, -.5], lr: [0, 0, 0], f: 66 },
  { t: 23.1, o: [2.0, -2.2, 6.5], lr: [0, 2.5, -2], f: 72 },
  { t: 24.3, o: [.6, 1.6, 7.5], lr: [0, -1.5, -14], f: 66 },
  { t: 25.8, o: [-2.0, 2.0, 8.5], lr: [0, -1.5, -16], f: 58 },
  { t: 27.1, o: [1.5, 1.7, 7.5], la: [0, 48.0, -1159], f: 52 },
  { t: 27.9, o: [2.5, .7, 5.2], lr: [.2, -.2, -2.5], f: 48 },
  { t: 28.7, a: [2.7, 46.75, -1152.6], la: [0, 46.35, -1156.1], f: 44 },
  { t: 30.3, a: [1.95, 46.5, -1153.6], la: [0, 46.35, -1156.1], f: 40 },
  { t: 31.7, a: [1.5, 46.4, -1153.6], la: [0, 46.25, -1156.2], f: 40 },
  { t: 33.6, a: [.5, 48.6, -1143], la: [0, 49.0, -1160], f: 48 },
  { t: 36, a: [0, 50.6, -1130], la: [0, 54.0, -1160], f: 50 },
];
const ct = C.map(c => c.t), w3 = a => V(a[0], a[1], a[2]);
export function camera(t) {
  const d = path(t);
  const pos = hermite(ct, i => { const c = C[i]; if (c.a) return w3(c.a); if (c.o) return w3(c.o).add(d); if (c.w) { const a = (t - 11) / 2.6 * Math.PI * 2 + c.w[0]; return V(TOWER.x + c.w[1] * Math.cos(a), d.y + c.w[2], TOWER.z - c.w[1] * Math.sin(a)); } return path(t - c.p[0]).add(V(c.p[1], c.p[2], c.p[3])); }, t);
  const look = hermite(ct, i => { const c = C[i]; if (c.lw) return d.clone().lerp(V(TOWER.x, d.y + 3, TOWER.z), c.lw); return c.la ? w3(c.la) : w3(c.lr).add(d); }, t);
  const fr = hermite(ct, i => V(C[i].f, C[i].r || 0, 0), t);
  const sp = clamp(vel(t).length() / 70) * (1 - ss(22.5, 25, t)) * ss(8, 10, t);
  let shake = .09 * sp; for (const h of HUNTERS) if (t > h.crash) shake += .5 * Math.exp(-(t - h.crash) * 4);
  const n = (k, f) => Math.sin(t * f + k) * .6 + Math.sin(t * f * 1.73 + k * 2.1) * .4;
  pos.x += n(1, 31) * shake + n(5, .9) * .05; pos.y += n(2, 37) * shake + n(6, .7) * .04;
  if (t > 17.5 && t < 23) pos.y = Math.max(1.0, pos.y);
  return { pos, look, fov: fr.x, roll: fr.y + n(3, 23) * shake * .04, speed: sp };
}

import * as THREE from 'three';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let fx = x - X, fy = y - Y, fz = z - Z;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const L = lerp; return L(L(L(h3(X, Y, Z), h3(X + 1, Y, Z), fx), L(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), fx), fy),
    L(L(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), fx), L(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), fx), fy), fz) * 2 - 1;
}
export const fbm = (x, y, z = 0, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };
// Düzensiz aralıklı Catmull-Rom (Hermite): ts artan zamanlar, get(i) i. anahtarın değeri
export function hermite(ts, get, t) {
  const n = ts.length; if (t <= ts[0]) return get(0); if (t >= ts[n - 1]) return get(n - 1);
  let i = 0; while (t >= ts[i + 1]) i++;
  const p1 = get(i), p2 = get(i + 1), h = ts[i + 1] - ts[i], u = (t - ts[i]) / h;
  const tan = (a, b, dt) => b.clone().sub(a).divideScalar(dt);
  const m1 = i > 0 ? tan(get(i - 1), p2, ts[i + 1] - ts[i - 1]) : tan(p1, p2, h);
  const m2 = i + 2 < n ? tan(p1, get(i + 2), ts[i + 2] - ts[i]) : p1.clone().multiplyScalar(0);
  const u2 = u * u, u3 = u2 * u;
  return p1.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m1, h * (u3 - 2 * u2 + u)).addScaledVector(p2, -2 * u3 + 3 * u2).addScaledVector(m2, h * (u3 - u2));
}

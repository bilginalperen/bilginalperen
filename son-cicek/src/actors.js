// Karakterler: kurye dronu, avcılar, kız, nohut çiçeği, parçacıklar
import * as THREE from 'three';
import { V, rng, lerp, ss, clamp } from './util.js';
import { path, vel, HUNTERS, hunterPos, BOLTS, GATE_Z, PLATEAU, CLIFF_Z } from './film.js';
import { U, ground } from './world.js';
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
const glow = (r, g, b, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), ...o });
const mesh = (g, m, p, par) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = true; par.add(o); return o; };
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); for (let i = 0; i < 12; i++) q.addColorStop(.08 + i * .075, `rgba(255,255,255,${Math.exp(-i * .42) * (1 - i / 11.5)})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const halo = (r, g, b, s, par, p = [0, 0, 0]) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(r, g, b), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); o.scale.setScalar(s); o.position.set(...p); par.add(o); return o; };

// Nohut çiçeği: kelebek biçimli taç yaprakları, tüysü bileşik yapraklar
function petal(w, h, curl, bend) { const g = new THREE.SphereGeometry(1, 18, 14, 0, Math.PI); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const yy = y * .5 + .5; const notch = 1 - .16 * Math.exp(-x * x * 22) * ss(.5, 1, yy); p.setXYZ(i, x * w * (.35 + .75 * Math.sin(yy * 2.2)), yy * h * notch, z * .05 + curl * (x * w) ** 2 + bend * yy * yy); } g.computeVertexNormals(); return g; }
export function chickpeaFlower() {
  const G = new THREE.Group(), pm = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, side: THREE.DoubleSide, roughness: .6 });
  const pink = pm(0xf3a6e6, .5), white = pm(0xffe3fa, .45), vio = pm(0xb04fd6, .6), green = std(0x5f9a45, { side: THREE.DoubleSide, emissive: 0x2c5a18, emissiveIntensity: .35 });
  const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.012, .07, 0), V(-.012, .15, .01), V(.004, .215, .012)]);
  G.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .0055, 8), green));
  const leaf = new THREE.SphereGeometry(1, 8, 6); leaf.scale(.011, .018, .003);
  for (const [h, a, l] of [[.05, .3, .12], [.085, 2.6, .12], [.12, 4.4, .1], [.15, 1.4, .085], [.03, 5.4, .1]]) { const b = new THREE.Group(); b.position.copy(curve.getPoint(h / .215)); b.rotation.set(0, a, 0); const st = new THREE.Mesh(new THREE.CylinderGeometry(.002, .003, l, 5), green); st.position.set(l * .42, l * .28, 0); st.rotation.z = -1.0; b.add(st); for (let i = 0; i < 9; i++) { const k = .2 + .8 * Math.floor(i / 2) / 4, s = i % 2 ? 1 : -1, q = new THREE.Mesh(leaf, green); q.position.set(l * .84 * k, l * .55 * k + .004, i === 8 ? 0 : s * .014); q.rotation.set(s * 1.1, 0, -.9); b.add(q); } G.add(b); }
  const F = new THREE.Group(); F.position.set(.004, .213, .012); G.add(F);
  const ban = new THREE.Mesh(petal(.062, .085, -4, -.018), pink); ban.rotation.x = -.35; F.add(ban);
  const ban2 = new THREE.Mesh(petal(.03, .058, -4, -.012), vio); ban2.position.z = .004; ban2.rotation.x = -.3; F.add(ban2);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(petal(.026, .056, 3, .02), white); w.position.set(s * .006, .002, .006); w.rotation.set(.75, s * .55, -s * .5); F.add(w); }
  const k = new THREE.Mesh(petal(.013, .04, 8, .012), white); k.rotation.x = 1.0; k.position.z = .006; F.add(k);
  for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(leaf, green); q.rotation.set(-.5, i * 1.256, 0); q.position.set(Math.sin(i * 1.256) * .007, 0, Math.cos(i * 1.256) * .007); F.add(q); }
  G.userData.head = F; return G;
}

export function courier(scene) {
  const G = new THREE.Group(), B = new THREE.Group(); scene.add(G); G.add(B); // +z ileri yön
  const white = std(0xeef0f2, { roughness: .28, metalness: .15 }), org = std(0xff7a1c, { roughness: .35, emissive: 0xff5a00, emissiveIntensity: .12 }), blk = std(0x14171d, { roughness: .2, metalness: .5 });
  const body = new THREE.SphereGeometry(.42, 40, 28); body.scale(1, .82, 1.08); mesh(body, white, [0, 0, 0], B);
  const band = new THREE.TorusGeometry(.425, .03, 10, 48); band.scale(1, 1.08, 1); mesh(band, org, [0, 0, 0], B).rotation.x = Math.PI / 2; 
  const visor = new THREE.SphereGeometry(.36, 36, 24); visor.scale(1, .74, .6); mesh(visor, blk, [0, .03, .265], B);
  const cy = glow(.3, 2.6, 3.4), eyes = []; for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(.066, 20, 14); g.scale(1, 1.35, .4); eyes.push(mesh(g, cy, [s * .128, .05, .468], B)); }
  mesh(new THREE.CylinderGeometry(.008, .014, .3, 6), blk, [-.12, .46, -.12], B).rotation.x = -.35; const tip = mesh(new THREE.SphereGeometry(.03, 10, 8), glow(4, 1, .2), [-.12, .6, -.17], B);
  const rot = [], armM = blk;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const r = new THREE.Group(); r.position.set(sx * .66, .12, sz * .52); B.add(r);
    const a = mesh(new THREE.CapsuleGeometry(.042, .42, 4, 10), armM, [sx * .46, .08, sz * .36], B); a.rotation.set(Math.PI / 2, 0, 0); a.rotation.order = 'YXZ'; a.rotation.y = Math.atan2(sx * .66, sz * .52);
    const ring = mesh(new THREE.TorusGeometry(.27, .034, 10, 40), white, [0, 0, 0], r); ring.rotation.x = Math.PI / 2;
    const led = mesh(new THREE.TorusGeometry(.27, .012, 6, 40), sz > 0 ? cy : glow(4, 1.1, .2), [0, -.036, 0], r); led.rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.045, .06, .1, 12), org, [0, 0, 0], r); const bl = new THREE.Group(); r.add(bl); for (let i = 0; i < 3; i++) { const g = new THREE.BoxGeometry(.23, .008, .045); g.translate(.125, 0, 0); g.rotateX(.3); const q = new THREE.Mesh(g, blk); q.rotation.y = i * 2.094; bl.add(q); } rot.push(bl);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(.25, 24), new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .08, side: THREE.DoubleSide, depthWrite: false })); disc.rotation.x = Math.PI / 2; r.add(disc);
  }
  // Kargo kapsülü
  const cap = new THREE.Group(); cap.position.set(0, -.5, 0); G.add(cap); const halves = [];
  mesh(new THREE.CylinderGeometry(.05, .09, .12, 12), blk, [0, .17, 0], cap);
  for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.x = s * .15; cap.add(h); const g = new THREE.CylinderGeometry(.15, .15, .26, 24, 1, true, s > 0 ? 0 : Math.PI, Math.PI); const m = std(0xe9edf0, { side: THREE.DoubleSide, roughness: .3, metalness: .4 }); mesh(g, m, [-s * .15, 0, 0], h); const d = new THREE.SphereGeometry(.15, 20, 8, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, Math.PI / 2, Math.PI / 2); d.scale(1, .5, 1); mesh(d, m, [-s * .15, -.13, 0], h); halves.push([h, s]); }
  const seam = mesh(new THREE.CylinderGeometry(.153, .153, .03, 24, 1, true), glow(3.2, .9, 2.6), [0, .03, 0], cap), seam2 = mesh(new THREE.BoxGeometry(.012, .27, .305), glow(3.2, .9, 2.6), [0, 0, 0], cap);
  const lamp = new THREE.PointLight(0x7fe0ff, 2, 14, 1.8); lamp.position.set(0, .6, 1.4); G.add(lamp);
  const beam = halo(.06, .25, .35, 1.3, B, [0, .05, .62]), tail = [halo(1.2, .3, .06, .8, B, [.5, .1, -.62]), halo(1.2, .3, .06, .8, B, [-.5, .1, -.62])];
  // Çiçek + saksı
  const fl = new THREE.Group(); scene.add(fl); const flower = chickpeaFlower(); flower.scale.setScalar(1.25); fl.add(flower); const pot = new THREE.CylinderGeometry(.075, .055, .09, 20); mesh(pot, std(0xb5623a, { roughness: .8 }), [0, -.04, 0], fl); mesh(new THREE.CylinderGeometry(.068, .068, .01, 20), std(0x3a2518), [0, .003, 0], fl);
  const fh = halo(.55, .2, .5, .9, fl, [0, .27, -.03]), flight = new THREE.PointLight(0xff9fe8, 0, 5, 1.6); flight.position.set(0, .3, .25); fl.add(flight);
  // İz
  const TN = 46, trail = [], tg = []; for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 6), 3)); const c = new Float32Array(TN * 6); for (let i = 0; i < TN; i++) { const k = (1 - i / TN) ** 2 * .55; for (const o of [0, 3]) c.set([1.5 * k, .42 * k, .08 * k], i * 6 + o); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const id = []; for (let i = 0; i < TN - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(id); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; scene.add(m); trail.push([m, s]); }
  const orient = (o, t, bankK) => { const v = vel(t), a = vel(t + .1).sub(vel(t - .1)).divideScalar(.2), sp = v.length(), mv = ss(1.5, 9, sp); const yaw = Math.atan2(lerp(0, v.x, mv), lerp(-1, v.z, mv)); const c = Math.cos(yaw), s = Math.sin(yaw), lat = a.x * c - a.z * s; o.rotation.order = 'YXZ'; o.rotation.set(clamp(sp / 60) * .42 - clamp(v.y / 60, -.6, .6) * .6, yaw, clamp(-lat / 60 * bankK, -1.1, 1.1)); };
  return { G, fl, orient, update(t, cam) {
    const p = path(t); G.position.copy(p); orient(G, t, 1); B.rotation.set(Math.sin(t * 3.1) * .03, Math.sin(t * 1.3) * .05, Math.sin(t * 2.2) * .04);
    rot.forEach((r, i) => r.rotation.y = t * 47 * (i % 2 ? 1 : -1)); tip.visible = Math.sin(t * 9) > -.2;
    const bl = [1.9, 4.6, 7.2, 24.9, 27.9, 30.9, 33.2].some(b => Math.abs(t - b) < .07) ? .12 : 1, scared = ss(7, 7.6, t) * (1 - ss(22, 24, t)), happy = ss(30.2, 30.8, t); eyes.forEach((e, i) => { e.scale.set(1 + scared * .25 + happy * .2, bl * (1 + scared * .3 - happy * .62), 1); e.position.x = (i ? 1 : -1) * .128 + Math.sin(t * 1.1) * .02 * (1 - scared); e.position.y = .05 - .07 * ss(28.6, 29.2, t) * (1 - ss(33, 34, t)); });
    const open = ss(28.9, 30.1, t); halves.forEach(([h, s]) => { h.rotation.z = s * open * 1.5; }); seam.visible = seam2.visible = open < .02;
    const s0 = V(p.x, p.y - .56, p.z), s1 = V(0, PLATEAU + .93, GATE_Z + 4.94), k = ss(29.6, 31.2, t); fl.position.lerpVectors(s0, s1, k); fl.visible = t > 28.8; const gw = ss(29, 30.4, t); flower.scale.setScalar(lerp(.7, 1.3, ss(29.2, 31, t))); flower.userData.head.scale.setScalar(lerp(.45, 1.15, ss(29.8, 31.4, t))); flower.rotation.y = lerp(-.9, -.35, ss(29.6, 31.6, t)); fh.material.color.setRGB(.3 * gw, .1 * gw, .28 * gw); flight.intensity = .55 * gw;
    const day = U.dawn.value; lamp.intensity = lerp(2.6, .5, day); beam.material.opacity = lerp(1, .35, day); const sp = clamp(vel(t).length() / 60); tail.forEach(h => h.scale.setScalar(.3 + sp * .9));
    for (const [m, s] of trail) { const a = m.geometry.attributes.position; for (let i = 0; i < TN; i++) { const tt = t - i * .006, q = path(tt), v = vel(tt).normalize(), side = V(-v.z, 0, v.x); const c = q.addScaledVector(side, s * .62).addScaledVector(v, -.75); c.y += .1; const w = .02 * (1 - i / TN) * sp; a.setXYZ(i * 2, c.x - side.x * w, c.y + w, c.z - side.z * w); a.setXYZ(i * 2 + 1, c.x + side.x * w, c.y - w, c.z + side.z * w); } a.needsUpdate = true; m.visible = sp > .1; }
  } };
}

export function hunters(scene, orient) {
  const blk = std(0x1b1d25, { roughness: .32, metalness: .75, flatShading: true }), red = glow(6, .35, .18), H = [];
  for (let i = 0; i < 3; i++) {
    const G = new THREE.Group(); scene.add(G); G.scale.setScalar(1.25);
    const b = new THREE.OctahedronGeometry(.6, 1); b.scale(.85, .45, 1.6); mesh(b, blk, [0, 0, 0], G); const eye = new THREE.SphereGeometry(.17, 16, 12); mesh(eye, red, [0, .02, .82], G); mesh(new THREE.TorusGeometry(.23, .05, 8, 20), blk, [0, .02, .82], G);
    for (const s of [-1, 1]) { const w = new THREE.ConeGeometry(.3, 2.0, 4); w.scale(1, 1, .22); w.rotateZ(-s * Math.PI / 2); w.rotateY(s * .45); mesh(w, blk, [s * 1.05, .08, -.35], G); mesh(new THREE.BoxGeometry(1.1, .03, .03), red, [s * .95, .13, -.02], G).rotation.y = s * .45; const c = new THREE.ConeGeometry(.08, .8, 6); c.rotateX(Math.PI / 2); mesh(c, blk, [s * .42, -.22, .7], G); }
    const h = halo(2.2, .16, .06, 3.2, G, [0, .02, 1.0]); halo(1.5, .3, .1, 1.6, G, [0, 0, -1.1]); const l = new THREE.PointLight(0xff3020, 30, 22, 1.8); l.position.set(0, .3, 1.8); G.add(l); H.push(G);
  }
  // Lazerler
  const bg = new THREE.CylinderGeometry(.045, .045, 5.5, 6); bg.rotateX(Math.PI / 2); const bolts = BOLTS.map(b => { const m = new THREE.Mesh(bg, red); m.frustumCulled = false; scene.add(m); return m; });
  // Patlamalar
  const N = 260, R = rng(9), ex = HUNTERS.map((h, i) => { const g = new THREE.BufferGeometry(), v = [], pos = new Float32Array(N * 3); for (let k = 0; k < N; k++) { const d = V(R() - .5, R() - .35, R() - .5).normalize().multiplyScalar(lerp(3, 30, R() * R())); v.push(d); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.PointsMaterial({ size: .8, map: softTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffffff, fog: false }); const P = new THREE.Points(g, m); P.frustumCulled = false; scene.add(P); const f = halo(1, 1, 1, 1, scene); const smoke = []; for (let k = 0; k < 9; k++) { const s = halo(1, 1, 1, 1, scene); s.userData.d = V(R() - .5, R() * .9, R() - .5).multiplyScalar(9); smoke.push(s); } const L = new THREE.PointLight(0xff8a3a, 0, 120, 1.5); scene.add(L); return { P, v, f, smoke, L, h, i }; });
  return { H, update(t) {
    H.forEach((G, i) => { G.visible = t > 5.4 && t < HUNTERS[i].crash; if (!G.visible) return; const p = hunterPos(i, t), q = hunterPos(i, t + .05).sub(hunterPos(i, t - .05)).multiplyScalar(10); G.position.copy(p); const a = hunterPos(i, t + .15).add(hunterPos(i, t - .15)).addScaledVector(p, -2).divideScalar(.0225); G.rotation.order = 'YXZ'; const yaw = Math.atan2(q.x, q.z); G.rotation.set(-Math.atan2(q.y, Math.hypot(q.x, q.z)) * .8, yaw, clamp(-(a.x * Math.cos(yaw) - a.z * Math.sin(yaw)) / 50, -1.2, 1.2)); });
    BOLTS.forEach((b, i) => { const a = t - b.t, m = bolts[i]; m.visible = a >= 0 && a < .75; if (!m.visible) return; const s = hunterPos(b.h, b.t), e = path(b.t + .22).add(V(b.dx, b.dy, 0)), d = e.sub(s).normalize(); m.position.copy(s).addScaledVector(d, 3 + a * 190); m.lookAt(m.position.clone().add(d)); m.visible = m.position.y > .2; });
    for (const e of ex) { const a = t - e.h.crash, on = a >= 0 && a < 2.4; e.P.visible = e.f.visible = on; e.smoke.forEach(s => s.visible = on); e.L.intensity = on ? 2600 * Math.exp(-a * 5) : 0; if (!on) continue; const c = hunterPos(e.i, e.h.crash); e.L.position.copy(c); const at = e.P.geometry.attributes.position; e.v.forEach((v, k) => { const d = (1 - Math.exp(-a * 2.2)) / 2.2; at.setXYZ(k, c.x + v.x * d, Math.max(.1, c.y + v.y * d - 5 * a * a), c.z + v.z * d); }); at.needsUpdate = true; const q = Math.exp(-a * 2.4); e.P.material.color.setRGB(3 * q, 1.2 * q * q, .3 * q * q); e.P.material.size = .9 * (.4 + q); e.f.position.copy(c); e.f.scale.setScalar(4 + 15 * (1 - Math.exp(-a * 9))); const w = Math.exp(-a * 6); e.f.material.color.setRGB(3 * w, 1.4 * w, .45 * w); e.smoke.forEach((s, k) => { const d = 1 - Math.exp(-a * 3); s.position.copy(c).addScaledVector(s.userData.d, d); s.scale.setScalar(3 + 8 * d); const z = Math.exp(-a * 3) * .9; s.material.color.setRGB(1.0 * z, .3 * z * z, .05 * z * z); }); }
  } };
}

export function girl(scene) {
  const G = new THREE.Group(); G.position.set(0, PLATEAU, GATE_Z + 4.62); scene.add(G);
  const skin = std(0xe8b08a, { roughness: .7 }), hair = std(0x2b1710, { roughness: .8 }), coat = std(0xc7372f, { roughness: .8 }), dress = std(0x2d5f73, { roughness: .9 }), boot = std(0x4a2c1c, { roughness: .8 }), gold = std(0xf2c14e, { roughness: .6 }), blk = std(0x120a08, { roughness: .15 });
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 28);
  for (const s of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.042, .24, 4, 10), std(0xf0e6d6), [s * .075, .24, 0], G); const b = new THREE.CapsuleGeometry(.055, .08, 4, 12); mesh(b, boot, [s * .075, .1, 0], G); const f = new THREE.SphereGeometry(.06, 14, 10); f.scale(1, .7, 1.5); mesh(f, boot, [s * .075, .042, .04], G); }
  mesh(lathe([[0, .32], [.225, .33], [.232, .36], [.17, .55], [.125, .72], [.11, .8]]), dress, [0, 0, 0], G); mesh(lathe([[.236, .36], [.24, .385], [.226, .4]]), gold, [0, 0, 0], G);
  mesh(lathe([[.158, .56], [.17, .575], [.15, .72], [.138, .82], [.1, .9], [.05, .92]]), coat, [0, 0, 0], G);
  const sc = new THREE.TorusGeometry(.078, .035, 10, 24); mesh(sc, gold, [0, .915, 0], G).rotation.x = Math.PI / 2;
  const tail = []; for (let i = 0; i < 9; i++) { const q = mesh(new THREE.BoxGeometry(.055, .06, .014), gold, [0, 0, 0], G); tail.push(q); }
  const H = new THREE.Group(); H.position.set(0, 1.07, 0); G.add(H); const hd = new THREE.SphereGeometry(.142, 32, 24); hd.scale(1, 1.04, .96); mesh(hd, skin, [0, 0, 0], H);
  const hr = new THREE.SphereGeometry(.156, 32, 20, 0, 7, 0, 1.75); hr.scale(1.02, 1.05, 1.02); mesh(hr, hair, [0, .012, -.022], H).rotation.x = -.52; const fr = new THREE.SphereGeometry(.15, 24, 10, .5, 2.15, .25, .72); fr.scale(1.03, 1.04, 1.02); mesh(fr, hair, [0, .012, .0], H);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(.036 - i * .003, 12, 10), hair, [s * (.135 + i * .006), -.06 - i * .052, -.03 + i * .004], H); mesh(new THREE.SphereGeometry(.026, 10, 8), coat, [s * .162, -.315, -.012], H);
    const e = new THREE.SphereGeometry(.0205, 16, 12); e.scale(1, 1.3, .5); mesh(e, blk, [s * .052, -.004, .131], H); mesh(new THREE.SphereGeometry(.0058, 8, 6), glow(1.6, 1.6, 1.6), [s * .052 + .007, .009, .1425], H);
    const br = new THREE.TorusGeometry(.028, .0045, 6, 12, 1.7); mesh(br, hair, [s * .052, .022, .128], H).rotation.z = .72; const ck = new THREE.SphereGeometry(.024, 12, 8); ck.scale(1, .65, .3); mesh(ck, std(0xe58a72), [s * .083, -.042, .112], H);
  }
  mesh(new THREE.SphereGeometry(.0135, 10, 8), skin, [0, -.028, .14], H); const sm = new THREE.TorusGeometry(.03, .0048, 6, 16, Math.PI * .8); mesh(sm, std(0x8a3028), [0, -.047, .128], H).rotation.set(.15, 0, Math.PI + .314);
  const arms = []; for (const s of [-1, 1]) { const u = mesh(new THREE.CapsuleGeometry(.04, 1, 4, 12), coat, [0, 0, 0], G), h = mesh(new THREE.SphereGeometry(.036, 14, 10), skin, [0, 0, 0], G); arms.push([u, h, s]); }
  const place = (m, a, b) => { m.position.lerpVectors(a, b, .5); const d = b.clone().sub(a); m.scale.y = d.length() / 1.08; m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  return { G, update(t, target) {
    const r = ss(28.6, 30.2, t); for (const [u, h, s] of arms) { const a = V(s * .125, .84, 0), b = V(s * lerp(.2, .075, r), lerp(.55, .9, r), lerp(.05, .29, r)); place(u, a, b); h.position.copy(b).add(V(0, 0, .012)); }
    const to = target.clone().sub(G.position).sub(V(0, 1.07, 0)), yaw = Math.atan2(to.x, to.z), pit = -Math.atan2(to.y, Math.hypot(to.x, to.z)); H.rotation.order = 'YXZ'; H.rotation.set(lerp(clamp(pit, -.45, .4), .12, ss(30.3, 31.3, t)), clamp(yaw, -.5, .5) + .12 * ss(30.5, 31.5, t), Math.sin(t * 1.1) * .03 + .07 * ss(30.8, 31.6, t));
    tail.forEach((q, i) => { const k = i / 8; q.position.set(-.07 - k * .34, .9 - k * k * .10 + Math.sin(t * 4 - k * 4) * .035 * k, -.05 - k * .1 + Math.sin(t * 3 - k * 3) * .03 * k); q.rotation.set(0, .3, .25 + Math.cos(t * 4 - k * 4) * .3 * k); q.rotation.z += Math.PI / 2; });
    G.position.y = PLATEAU + .006 * Math.sin(t * 2);
  } };
}

export function particles(scene) {
  // Yağmur
  const R = rng(3), N = 2600, p = new Float32Array(N * 6), k = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = R() * 50, y = R() * 40, z = R() * 60; p.set([x, y, z, x, y, z], i * 6); k[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(k, 1)); const rainU = { time: U.time, op: { value: 1 }, cv: { value: V(0, 0, 0) } };
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: rainU, vertexShader: `attribute float e;uniform float time;uniform vec3 cv;varying float a;void main(){vec3 B=vec3(50.,40.,60.);vec3 q=position;q.y-=time*46.;q.x-=time*4.;q=mod(q-cameraPosition,B)-B*.5;q+=cameraPosition;q+=e*(vec3(.08,1.,0.)*.75+cv*.013);a=(1.-e)*.8+.2;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: `varying float a;uniform float op;void main(){gl_FragColor=vec4(vec3(.42,.55,.8)*a*op*.38,1.);}` })); rain.frustumCulled = false; scene.add(rain);
  // Su izi
  const WN = 700, wp = new THREE.BufferGeometry(); wp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WN * 3), 3)); const wd = Array.from({ length: WN }, () => [R(), R() < .5 ? -1 : 1, R(), R()]); const wake = new THREE.Points(wp, new THREE.PointsMaterial({ map: softTex, size: .34, transparent: true, depthWrite: false, opacity: .4, color: 0xbfd8ee })); wake.frustumCulled = false; scene.add(wake);
  // Şafak tozu
  const DN = 900, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) dp.set([(R() - .5) * 60, PLATEAU + R() * 14, lerp(-1115, -1185, R())], i * 3); const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp.slice(), 3)); const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: softTex, size: .09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.5, .9, .45) })); dust.frustumCulled = false; scene.add(dust);
  // Finalde yayılan nohut çiçekleri
  const FN = 4200, pg = (() => { const s = new THREE.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = .45 + .55 * Math.abs(Math.cos(a * 1.5 + .785)) ** .6; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new THREE.ShapeGeometry(s); })(); const fm = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), FN), fd = []; while (fd.length < FN) { const a = R() * 6.283, r = 1.2 + 36 * R() ** .75, x = Math.cos(a) * r, z = GATE_Z + 5 + Math.sin(a) * r; if (Math.abs(z - GATE_Z) < 3 && Math.abs(x) > 1.2) continue; if (Math.hypot(x - 1.4, z + 1153.6) < .7) continue; const h = lerp(.2, .62, R()); fd.push([x, ground(x, z) + h, z, r, R()]); } const pal = [[1.35, .5, 1.2], [1.4, .95, 1.35], [.95, .35, 1.4]]; fd.forEach((f, i) => { const c = pal[i % 3]; fm.setColorAt(i, new THREE.Color(...c)); }); fm.frustumCulled = false; scene.add(fm); const D = new THREE.Object3D();
  return { update(t) {
    rainU.op.value = 1 - ss(17, 20.5, t); rain.visible = rainU.op.value > .01; rainU.cv.value.copy(vel(t)).multiplyScalar(ss(7, 10, t));
    wake.visible = t > 17.9 && t < 23.6; if (wake.visible) { const a = wp.attributes.position; wd.forEach((w, i) => { const age = ((t * 1.1 + w[0]) % 1) * .8, tt = t - age; const ok = tt > 17.9 && tt < 22.5, q = path(tt); const sp = lerp(1.5, 5.5, w[2]); a.setXYZ(i, q.x + w[1] * (.3 + age * sp), ok ? Math.max(-1, .1 + (3.2 + 3 * w[3]) * age - 7.5 * age * age) : -5, q.z + w[3] * 2); }); a.needsUpdate = true; }
    dust.visible = t > 24; if (dust.visible) { const a = dg.attributes.position; for (let i = 0; i < DN; i++) a.setXYZ(i, dp[i * 3] + Math.sin(t * .5 + i) * .8 + t * .3, dp[i * 3 + 1] + Math.sin(t * .7 + i * 2) * .4, dp[i * 3 + 2]); a.needsUpdate = true; }
    fm.visible = t > 31; if (fm.visible) { fd.forEach((f, i) => { const s = ss(0, 1, (t - 31.6 - f[3] * .075 - f[4] * .4) / .7); D.position.set(f[0], f[1] - (1 - s) * .2, f[2]); D.rotation.set(-.35 + Math.sin(t * 1.6 + i) * .15, (f[4] - .5) * 1.8, 0); D.scale.setScalar(Math.max(1e-4, s * lerp(.06, .13, f[4]))); D.updateMatrix(); fm.setMatrixAt(i, D.matrix); }); fm.instanceMatrix.needsUpdate = true; }
  } };
}

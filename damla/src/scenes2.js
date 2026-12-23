// Sahne 6-10: yağmur, kar, erime ve dere, denize dönüş, tüm döngü
const S2 = {}; module.exports = S2;
const G = globalThis;
G.rain = (t, a, n, y0, y1, sl = 0.12) => alpha(a, () => { c.beginPath(); for (let i = 0; i < n; i++) { const q = mod(t * (1.5 + 0.5 * rnd(i)) + rnd(i * 3), 1), x = rnd(i * 7) * (W + 300) - 150 - q * 60, y = lerp(y0, y1, q); c.moveTo(x, y); c.lineTo(x - 34 * sl * 2, y + 38); } stroke('rgba(190,232,255,.8)', 5); });
G.snowfall = (t, a, n, up = 0, seed = 0) => alpha(a, () => { for (let i = 0; i < n; i++) { const d = 0.3 + 0.7 * rnd(seed + i), y = mod(rnd(seed + i * 3) * 1300 + (t * 90 - up) * d, 1300) - 110, x = mod(rnd(seed + i * 5) * 2200 + sin(t * 1.1 + i) * 40 + t * 20 * d, 2200) - 140; i % 4 === 0 && d > 0.6 ? flake(x, y, 0.2 + 0.16 * d, t * 0.8 + i, i, '#ffffff', 'rgba(255,255,255,.0)') : circ(x, y, 3 + 7 * d * rnd(i * 2), 'rgba(255,255,255,.9)'); } });
const gok = (x, y, r, a, w = 34) => alpha(a, () => ['#ff5d6c', '#ff9d2e', '#ffe14d', '#5fd068', '#3fa9f5', '#5b6be0', '#a764e0'].forEach((k, i) => { c.beginPath(); c.arc(x, y, r - i * w, PI, TAU); c.strokeStyle = rgba(k, 0.8); c.lineCap = 'butt'; c.lineWidth = w + 1; c.stroke(); }));
const dag = (x, y, w, h, col, snow = 0.42, sd = 0) => at(x, y, 1, 0, () => { c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * 0.45, -h * 0.55); c.lineTo(-w * 0.36, -h * 0.53); c.quadraticCurveTo(-w * 0.06, -h * 1.02, 0, -h); c.quadraticCurveTo(w * 0.08, -h, w * 0.4, -h * 0.5); c.lineTo(w * 0.47, -h * 0.52); c.lineTo(w, 0); c.closePath(); fill(lin(-w * 0.5, 0, w * 0.7, 0, mix(col, '#ffffff', 0.18), mix(col, '#101a50', 0.22))); c.save(); c.clip(); c.beginPath(); c.moveTo(-w, -h * 1.2); const L = -h * (1 - snow); c.lineTo(-w, L); for (let i = 0; i <= 12; i++) c.lineTo(-w * 0.6 + i * w * 0.1, L + (i % 2 ? 0.11 : -0.03) * h * (0.7 + rnd(i + sd))); c.lineTo(w, -h * 1.2); fill(lin(-w * 0.3, 0, w * 0.4, 0, '#ffffff', '#cfe2fb')); c.restore(); });
G.dag = dag; G.gok = gok;
const solucan = (x, y, s, t, mood) => { c.save(); c.translate(x, y); c.scale(s, s); const P_ = []; for (let i = 0; i <= 16; i++) P_.push([i * 11, sin(i * 0.55 - t * 5) * 13]); line(P_, '#c9587c', 44); line(P_, '#ff9ab5', 36); for (let i = 3; i < 16; i += 2) circ(P_[i][0], P_[i][1], 3, '#e57797'); circ(0, P_[0][1], 29, '#ff9ab5'); stroke('#c9587c', 4); at(0, P_[0][1] - 4, 0.8, 0, () => face(t, { mood, look: [0.8, -0.5], seed: 61, gap: 14 })); c.restore(); };
// ---------- 6. Yağmur ve toprak ----------
const FX = [700, 960, 1230, 1490, 1740], FC = ['#ff6fae', '#ff9d3a', '#a37bff', '#ff5d6c', '#4fb8ff'];
S2.s6 = t => {
  const g = S(t, 13, 30), gy = 800, storm = S(t, 3, 9) * (1 - S(t, 26.5, 30)), shake = pulse(t, 9.6, 10.3, 0.2) * 12;
  const cx = K(t, [0, 900], [5.4, 960], [7, 960]), cy = K(t, [5.4, 540], [7, 325], [10.2, 325], [11.6, 540], [16.6, 540], [19, 1210], [24, 1210], [26.4, 560]), z = K(t, [0, 1.12], [4, 1], [5.4, 1], [7, 1.3], [10.2, 1.3], [11.6, 1], [16.6, 1], [19, 1.12], [24, 1.12], [26.4, 1]);
  const bx = K(t, [0, -500], [5.8, 960], [27, 960], [36, 1580]), by = K(t, [0, 330], [6, 372], [27, 372], [36, 345]), bs = K(t, [6, 1.6], [27, 1.35], [35, 0.95]);
  cam(cx + sin(t * 60) * shake, cy, z, 0, () => {
    c.fillStyle = lin(0, -200, 0, 820, mix('#3fa4ee', '#50628f', storm), mix(mix('#ffe0a0', '#a5e2fb', g), '#8fa3bf', storm), mix(mix('#fff0cc', '#e8f9ff', g), '#b9c6d6', storm)); c.fillRect(-300, -300, W + 600, 1200);
    gunes(235, K(t, [0, 170], [5, 170], [7, -260], [27, -260], [31, 180]), 1.1, t, { mood: t < 7 ? 'happy' : 'laugh', power: t < 7 ? 0.8 : 0.2, look: [0.8, 0.8] });
    gok(760, 830, 700, S(t, 27.5, 31) * 0.85);
    const far = mix('#d9c27a', '#9ad7b0', g); c.save(); hill(300, 660, 50, 1300, 2, far, mix(far, '#4f9a7a', 0.35)); hill(900, 725, 30, 1000, 4, mix('#d3b45e', '#8fd676', g), mix('#b8934a', '#5fb465', g)); c.restore();
    [[150, 0.95], [340, 0.8], [1860, 1]].forEach(([x, s], i) => agac(x, 770, s, t, i, mix('#c0a24e', '#58bb4b', g)));
    // toprak kesiti
    c.fillStyle = lin(0, gy, 0, 1900, '#a5703f', '#8a5730', '#6a3f25', '#4c2c1e'); c.beginPath(); c.moveTo(-300, 1950); for (let x = -300; x <= W + 300; x += 30) c.lineTo(x, gy + sin(x / 190) * 8 + 14); c.lineTo(W + 300, 1950); c.fill();
    const wet = S(t, 15, 22); alpha(wet * 0.5, () => { c.fillStyle = lin(0, gy, 0, 1500, '#3f3140', 'rgba(50,60,110,.1)'); c.fillRect(-300, gy + 30, W + 600, 800); });
    for (let i = 0; i < 46; i++) { const x = rnd(i) * 2300 - 200, y = gy + 110 + rnd(i * 3) * 900, r = 14 + 34 * rnd(i * 7); ell(x, y, r * 1.3, r, rnd(i) * 2, ['#c79a6c', '#8f6a50', '#b0a08f', '#7a5138'][i % 4]); ell(x - r * 0.3, y - r * 0.35, r * 0.5, r * 0.25, -0.3, 'rgba(255,255,255,.18)'); }
    FX.forEach((x, i) => { const q = S(t, 21 + i * 0.4, 24), col = mix('#d8b98a', '#f3dfb8', q); const rt = (x0, y0, an, L, w, d, k) => { const x1 = x0 + cos(an) * L, y1 = y0 + sin(an) * L; curve(x0, y0, (x0 + x1) / 2 + sin(k * 3 + i) * 18, (y0 + y1) / 2, x1, y1, col, w); if (d) { rt(x1, y1, an - 0.55, L * 0.66, w * 0.62, d - 1, k + 1); rt(x1, y1, an + 0.45, L * 0.7, w * 0.62, d - 1, k + 2); } }; for (const a of [-0.7, 0, 0.75]) rt(x, gy + 10, PI / 2 + a, a ? 110 : 150, 17, 2, a * 3 + i); });
    solucan(420 + sin(t * 0.7) * 50, 1330, 0.95, t, t > 18 ? 'laugh' : 'happy'); 
    // çimen üstü
    c.beginPath(); c.moveTo(-300, gy + 50); for (let x = -300; x <= W + 300; x += 20) c.lineTo(x, gy + sin(x / 190) * 8 - 8); for (let x = W + 300; x >= -300; x -= 20) c.lineTo(x, gy + 36 + (floor(x / 20) % 2 ? 13 : 0) + sin(x / 190) * 8); c.closePath(); fill(lin(0, gy - 10, 0, gy + 45, mix('#d6b75f', '#a4e06a', g), mix('#b08d45', '#4fa548', g)));
    for (let i = 0; i < 70; i++) { const x = rnd(i * 3) * 2300 - 200, y = gy + sin(x / 190) * 8 - 2, h = lerp(12, 34, g) * (0.6 + 0.6 * rnd(i)); curve(x, y, x + 3, y - h * 0.6, x + sin(t * 2 + i) * 6 + lerp(14, 4, g), y - h, mix('#c4a04c', '#6cc552', g), 5); }
    if (g < 1) alpha(1 - S(t, 12, 17), () => { for (let i = 0; i < 9; i++) { const x = 90 + i * 215; line([[x, gy + 4], [x + 22, gy + 15], [x + 12, gy + 28], [x + 40, gy + 40]], '#7a5430', 5); line([[x + 22, gy + 15], [x + 50, gy + 12]], '#7a5430', 4); } });
    FX.forEach((x, i) => { const b = S(t, 24.8 + i * 0.75, 27.2 + i * 0.75); cicek(x, gy + 4, 1.25, t, b, FC[i], i, { h: [1, 1.15, 0.9, 1.2, 0.95][i] }); if (b > 0 && b < 1) sparkle(x, gy - 190, 120, t, 8, i, '#fff6b0'); });
    // su, köklerden gövdeye yükselir
    if (t > 21.5 && t < 28.5) FX.forEach((x, i) => { for (let k = 0; k < 6; k++) { const q = mod((t - 21.5) * 0.5 + k / 6, 1); if (t - 21.5 > k / 3) { const yy = lerp(gy + 330, gy - 130, q), sp = max(0, q < 0.6 ? 1 - q / 0.6 : 0), sd = k % 3 - 1; circ(x + sd * sp * 120, yy, 10, '#6fd0ff'); circ(x + sd * sp * 120 - 3, yy - 3, 3.5, '#fff'); } } });
    // kurbağa
    const jt = t > 27 ? mod(t, 1.7) / 1.1 : t > 11.8 && t < 17 ? mod(t, 0.9) / 0.7 : 2, jp = jt < 1 ? sin(jt * PI) : 0;
    ell(420, gy + 2, 150 * S(t, 12, 16), 20 * S(t, 12, 16), 0, '#7fd0f7'); ell(400, gy - 2, 90 * S(t, 12, 16), 8 * S(t, 12, 16), 0, 'rgba(255,255,255,.5)');
    kurbaga(420, gy - 48 - jp * (t > 27 ? 170 : 90), 1.05, t, { jump: jp, dry: 1 - S(t, 11, 14), mood: t < 5 ? 'hot' : t < 11 ? 'wow' : 'laugh', look: t < 11 ? [0.7, -0.9] : [0, 0] });
    if (t > 11.8) burst(420, gy, jt < 1 ? jt * 1.1 : 9, 12, { sp: 300, r: 8 });
    const rn = S(t, 9.7, 10.4) * (1 - S(t, 26, 28)); rain(t, rn, 110, by - 10, gy + 10);
    if (rn > 0) for (let i = 0; i < 24; i++) { const q = mod(t * 2.2 + rnd(i), 1), x = rnd(i * 5 + floor(t * 2.2 + rnd(i))) * W; ell(x, gy + 4, 34 * q, 9 * q, 0); stroke(`rgba(230,248,255,${(1 - q) * rn})`, 4); }
    // arkadaş damlalar düşer, toprağa sızar, köke ulaşır
    [[1, 820], [2, 1090], [3, 580], [4, 1360]].forEach(([k, x], i) => {
      const t0 = 10.3 + i * 0.6, f = seg(t, t0, t0 + 1.5), rootx = FX[[1, 2, 0, 3][i]]; if (f <= 0) return;
      let y = lerp(by + 60, gy - 62, f * f), xx = lerp(960 + (i - 1.5) * 110, x, f), a = 1, sq = -0.08 * (f < 1 ? 1 : 0), mood = f < 0.5 ? 'scared' : 'yay';
      const l = t - t0 - 1.5; if (l > 0) { sq = l < 0.5 ? 0.3 * cos(l * 14) * (1 - l * 2) : 0; y -= t < 16.4 ? abs(sin(l * 5)) * 46 : 0; mood = 'laugh'; }
      const dg = S(t, 16.4 + i * 0.25, 21 + i * 0.35);
      if (dg > 0) { [xx, y] = path(dg, [[0, x, gy - 62], [0.3, x + 50, gy + 120], [0.55, x - 60, gy + 300], [0.8, x + 40, gy + 420], [1, rootx + (i % 2 ? 90 : -90), gy + 370]]); mood = dg < 0.4 ? 'wow' : 'happy'; if (t > 22) { mood = 'laugh'; y += sin(t * 6 + i) * 10; } a = 1 - S(t, 25, 26); }
      damla(xx, y, lerp(0.95, 0.72, dg), t, { hero: false, tint: k, mood, sq, a, rot: f < 1 ? sin(t * 9 + i) * 0.2 : sin(t * 3 + i) * 0.1, arms: [0.6 + 0.4 * sin(t * 9), 0.6 - 0.4 * sin(t * 9)], look: dg > 0 && dg < 1 ? [0.2, 0.9] : [0, 0] });
      burst(x, gy - 10, l, 16, { sp: 380, seed: i });
    });
    // bulut
    const pre = S(t, 7.4, 9.5), ach = pulse(t, 9.6, 10.5, 0.12);
    if (t < 28 || 1) { const heavy = K(t, [5, 0.6], [9, 1], [12, 1], [26, 0.45], [31, 0]);
      damla(bx, by - 196 * bs - (t > 28 ? abs(sin(t * 5)) * 20 : 0), 0.78 * bs, t, { mood: t < 7.6 ? 'happy' : t < 10.4 ? 'wow' : t < 28 ? 'happy' : 'yay', look: [0, 0.9], arms: t > 28 ? [0.3, 0.7 + 0.3 * sin(t * 11)] : t > 9.5 && t < 11 ? [1, 1] : [0.3, 0.3], rot: ach * 0.25 });
      if (t < 10.6) rider(t, bx, by, bs, 0, [[1, -215, -118, 0.62], [2, 215, -118, 0.62], [3, -110, -150, 0.58], [4, 112, -150, 0.58]].filter((_, i) => t < 10.3 + i * 0.6), { jump: 14, mood: t > 7.6 ? 'wow' : undefined });
      bulut(bx, by, bs, t, { dark: heavy, mood: t < 7 ? 'sleepy' : t < 7.6 ? 'happy' : t < 9.5 ? (mod(t, 0.9) < 0.6 ? 'wow' : 'sleepy') : t < 10.6 ? 'yay' : t < 26 ? 'laugh' : 'happy', sq: -pre * (1 - S(t, 9.5, 9.6)) * 0.14 + ach * 0.2 + sin(t * 4) * 0.015, rot: -pre * (1 - S(t, 9.5, 9.65)) * 0.1 + ach * 0.07, ms: 1 + ach * 0.8 });
      if (ach > 0) for (let i = 0; i < 14; i++) { const q = mod((t - 9.6) * 1.6 + rnd(i) * 0.4, 1), an = 0.4 + rnd(i * 3) * 2.3; circ(bx + cos(an) * (90 + q * 520), by + 30 + sin(an) * (60 + q * 420), 26 * (1 - q), 'rgba(255,255,255,.75)'); }
      if (t > 6.6 && t < 9.4) at(bx + 20 + sin(t * 3) * 34, by - 10 + sin(t * 5) * 18, 1, sin(t * 7) * 0.6, () => { ell(0, 0, 9, 30, 0.4, '#fff'); stroke('#a9b6d5', 3); line([[-10, 26], [8, -20]], '#a9b6d5', 2.5); }); }
    for (const [tt, x] of [[9.75, 1330], [12.8, 1580], [15.2, 1650]]) { const l = pulse(t, tt, tt + 0.5, 0.08); alpha(l, () => { const P_ = [[x, 330], [x - 40, 450], [x + 14, 450], [x - 44, 610], [x + 30, 500 - 20], [x - 8, 420 + 50], [x + 40, 330]]; c.beginPath(); P_.forEach(q => c.lineTo(...q)); c.closePath(); fill('#fff3a0'); stroke('#ffd23f', 6); glow(x, 450, 330, '#fff6c0', 0.5); }); }
    if (t > 28.5) for (let i = 0; i < 6; i++) kelebek(500 + i * 230 + sin(t * 0.9 + i * 2) * 130, 540 + cos(t * 1.3 + i * 3) * 100 + (1 - S(t, 28.5, 30.5)) * -500, 1, t, ['#ff7ac0', '#ffd23f', '#8f7bff', '#ff8a5c'][i % 4], i);
  });
};
// ---------- 7. Kar ----------
const gece = (n, k = 0) => { c.fillStyle = lin(0, 0, 0, H, mix('#4a86d8', '#141a4e', n), mix('#f2a6a0', '#2e3a86', n), mix('#ffd9a0', '#6a7fc8', n)); c.fillRect(-20, -20, W + 40, H + 40); };
const yildiz = (t, a) => alpha(a, () => { for (let i = 0; i < 80; i++) star4(rnd(i) * W, rnd(i * 5) * 640, 4 + 7 * abs(sin(t * 1.8 + i * 2)), '#fff8d8'); });
const aurora = (t, a) => alpha(a, () => { for (let k = 0; k < 3; k++) for (let x = -20; x < W + 40; x += 24) { const y = 200 + k * 70 + sin(x / 260 + t * 0.6 + k * 2) * 70 + sin(x / 110 - t * 0.9) * 18, h = 210 + 70 * sin(x / 170 + t + k); c.fillStyle = lin(0, y - h, 0, y + 30, rgba(['#7affc9', '#6fc8ff', '#c58bff'][k], 0), rgba(['#7affc9', '#6fc8ff', '#c58bff'][k], 0.32), rgba(['#7affc9', '#6fc8ff', '#c58bff'][k], 0)); c.fillRect(x, y - h, 24.6, h + 30); } });
const ay = (x, y, t) => { glow(x, y, 260, '#fff6cc', 0.5); circ(x, y, 74, rad(x - 20, y - 20, 110, '#fffbe6', '#ffe9a8')); circ(x + 26, y - 20, 11, 'rgba(230,200,130,.5)'); circ(x - 30, y + 26, 15, 'rgba(230,200,130,.4)'); at(x, y, 1.1, -0.1, () => face(t, { mood: 'sleep', seed: 70, ink: '#8a6a2a' })); };
const tepe = (t, dy, melt = 0) => { // karlı zirve
  c.save(); c.translate(0, dy); dag(300, 1000, 620, 560, '#6f7fc0', 0.6, 2); dag(1560, 1020, 700, 640, '#6474b8', 0.6, 5);
  c.beginPath(); c.moveTo(-60, 1500); c.lineTo(-60, 960); c.bezierCurveTo(300, 830, 520, 800, 900, 815); c.bezierCurveTo(1300, 830, 1500, 900, 2000, 1010); c.lineTo(2000, 1500); c.closePath(); fill(lin(0, 790, 0, 1100, '#ffffff', '#cfe3fb', '#a9c8f0'));
  for (const [x, y, s] of [[130, 930, 1.35], [300, 885, 1.05], [1640, 935, 1.25], [1800, 975, 1.5]]) cam_agaci(x, y, s, t, x, 0.95 - melt * 0.4);
  c.restore();
};
S2.s7 = t => {
  const n = S(t, 2, 13), land = S(t, 19, 22.2);
  gece(n); yildiz(t, S(n, 0.5, 1)); aurora(t, S(t, 11, 15)); alpha(S(t, 8, 12), () => ay(1580, K(t, [8, 330], [13, 190]), t));
  if (t < 13.6) { const sx = t * 90; alpha(1 - S(t, 12.6, 13.6), () => {
    dag(2050 - sx * 0.7, 1120, 900, 820, mix('#8a8fd0', '#4a5aa6', n), 0.5, 1); dag(1050 - sx * 0.7, 1120, 700, 560, mix('#a59ad8', '#5868b4', n), 0.42, 3); dag(2800 - sx, 1160, 900, 900, mix('#7a80c8', '#3f4f98', n), 0.55, 7);
    hill(sx * 1.4, 980, 40, 1100, 3, mix('#5f9a8a', '#33508c', n), mix('#3f7a78', '#22366e', n)); for (let i = 0; i < 22; i++) { const wx = i * 170 + 60, x = wx - sx * 1.4; if (x > -100 && x < W + 100) cam_agaci(x, hillY(wx, 980, 40, 1100, 3) + 10, 0.9 + 0.5 * rnd(i), t, i, S(t, 4, 11), mix('#2f9e6b', '#2a5f86', n)); } }); }
  const up = t > 12.4 ? (t - 12.4) * 190 * (1 - S(t, 19, 23)) + 0 : 0;
  const ice = S(t, 8, 10.6), leap = seg(t, 12, 13.6);
  if (land > 0) tepe(t, (1 - land) * 620);
  snowfall(t, S(t, 7, 12) * 0.95, 90, t > 12.4 ? min(1500, (t - 12.4) * 110) : 0, 3);
  // bulut (soğuk)
  const bx = 960 + sin(t * 0.9) * 50, by = 520 + sin(t * 1.4) * 12 - S(t, 12.6, 14.4) * 1000, s = 1.35;
  const cold = S(t, 3, 5);
  let X = bx, Y = by - 198 * s, SC = 1.15, rot = sin(t * 2) * 0.05, mood = ice > 0.6 ? 'yay' : ice > 0.02 ? 'wow' : cold > 0.5 ? 'cold' : 'happy', spin = 0, arms = cold > 0.5 && ice < 0.1 ? [0.55, 0.55] : [0.8, 0.8];
  if (t > 12) { // süzülüş
    const p = path(t, [[12, bx, 253], [12.7, 1010, 170], [14, 960, 470], [15.5, 760, 560], [17, 1130, 440], [18.5, 830, 520], [20, 1080, 560], [21.4, 900, 640], [22.6, 900, 752], [40, 900, 752]]); X = p[0]; Y = p[1]; const k = 1 - S(t, 20.5, 22.6); rot = sin(t * 1.6) * 0.3 * k; spin = (t - 12) * 0.9 * k + (1 - k) * 0; mood = t < 13 ? 'yay' : t < 20 ? 'laugh' : t < 24.6 ? 'happy' : t < 25.6 ? 'sleepy' : 'sleep'; SC = 1.2; if (t > 22.6) Y += 0; }
  // dans eden kar taneleri
  if (t > 12.6 && t < 24) for (let i = 1; i < 6; i++) { const q = S(t, 12.8 + i * 0.2, 14.8 + i * 0.2), out = S(t, 19.4, 23), an = t * 1.1 + i / 5 * TAU, R = lerp(1150, 330, q) + out * 0; const x = lerp(X * 0.35 + 960 * 0.65 + cos(an) * R * 1.45, 180 + i * 300, out), y = lerp(480 + sin(an) * R * 0.78, 1250, out); if (i !== 3 || out < 0.99) damla(x, y, 0.85, t, { hero: false, tint: i % 5, ice: 1, mood: i % 2 ? 'laugh' : 'yay', spin: t * (i % 2 ? 1.2 : -1.2), seed: i * 3, rot: sin(t * 2 + i) * 0.15 }); }
  if (t < 14.6) { [[1, -210, -112, 0.62], [2, 210, -112, 0.62]].forEach(([k, dx, dy, sc], i) => { const st = 9 + i * 0.8, v = S(t, st, st + 2); damla(bx + dx * s + (cold > 0.5 && v < 0.1 ? sin(t * 44 + i) * 3 : 0), by + dy * s, sc * s, t, { hero: false, tint: k, ice: v, mood: v > 0.5 ? 'laugh' : cold > 0.5 ? 'cold' : 'happy', arms: [0.5, 0.5], seed: k * 3 }); if (v > 0 && v < 1) sparkle(bx + dx * s, by + dy * s, 90, t, 7, i); }); }
  const D = () => damla(X + (cold > 0.5 && ice < 0.1 ? sin(t * 42) * 3 : 0), Y, SC, t, { ice, mood, rot, arms, spin, wind: t > 12.5 && t < 21 ? 0.7 * cos(t * 1.6) : 0.3, look: t > 22 && t < 24.6 ? [1, 0.1] : ice > 0.02 && ice < 0.9 ? [0, 0.8] : [0.3, 0.2], legs: 1 });
  if (t < 14.6) { if (t < 12) D(); bulut(bx, by, s, t, { dark: 0.12 + n * 0.12, mood: cold > 0.5 && t < 11 ? 'cold' : t > 11.6 ? 'yay' : 'happy', look: [0, -0.9] }); if (t >= 12) D(); }
  else { if (land > 0) { const wv = t > 22.4 && t < 25.4; tavsan(1210, 742 + (1 - land) * 620 - (wv ? abs(sin(t * 7)) * 34 : 0), 1.25, t, { mood: t < 22.4 ? 'wow' : t < 25.6 ? 'laugh' : 'sleepy', arms: wv ? [0.9, 0.9] : t < 22.4 ? [0.8, 0.5] : [0.2, 0.2], look: [-0.9, t < 22 ? -0.6 : 0.1], col: '#ffffff' }); } D(); if (t > 22.4) { c.save(); ell(X, Y + 92 - 0, 120 * S(t, 22.4, 23), 20, 0, 'rgba(255,255,255,.95)'); c.restore(); } burst(X, Y + 70, t - 22.4, 16, { sp: 220, g: 300, col: ['#fff', '#e3f3ff'], r: 9 }); }
  if (ice > 0 && ice < 1) sparkle(X, Y, 150, t, 14, 2, '#ffffff');
  snowfall(t, S(t, 9, 13) * 0.9, 22, t > 12.4 ? min(1700, (t - 12.4) * 130) : 0, 77);
  buyutec(330, 260, 0.95, t, { show: seg(t, 2.6, 3.3) * (1 - seg(t, 11.8, 12.4)), temp: K(t, [3, 0.32], [8.5, 0.03]), st: K(t, [7.6, 1], [10.6, 0]) });
};
// ---------- 8. Erime, dere, şelale, nehir ----------
const slope = x => x * 0.3 + 62 * sin(x / 430) + 24 * sin(x / 171);
const pathP = (x, off) => slope(x) + off;
const kayma = t => {
  const wx = 300 + 640 * t, gr = S(wx, 3200, 5600), J = [[2.2, 1.25, 230], [5.1, 1.3, 260], [8.1, 1.35, 290]];
  rect(lin(0, 0, 0, H, '#4db0f2', '#a5e2fb', '#eafaff')); gunes(1650, 170, 0.8, t + 11, { mood: 'laugh', look: [-0.9, 0.7] }); clouds(t, wx * 0.08, 31, 0.9, 40, 330, 6);
  for (let i = 0; i < 7; i++) dag(mod(i * 520 - wx * 0.12, 3640) - 700, 1000 + (i % 2) * 40, 460, 520 + 120 * rnd(i), '#8fa6dc', 0.45, i);
  const hy = K(t, [0, 0], [12, 0]);
  cam(wx + 260, slope(wx + 200) - 90 + hy, 1, 0, () => {
    const x0 = wx - 900, x1 = wx + 1500, band = (o0, col) => { c.beginPath(); c.moveTo(x0, slope(x0) + 1800); for (let x = x0; x <= x1; x += 24) c.lineTo(x, slope(x) + o0); c.lineTo(x1, slope(x1) + 1800); c.closePath(); fill(col); }, gyy = slope(wx);
    band(-34, lin(0, gyy - 300, 0, gyy + 800, mix('#ffffff', '#9fdc68', gr), mix('#bfd8f5', '#4a9f4a', gr)));
    for (let i = floor(x0 / 150); i < x1 / 150; i++) { const x = i * 150 + rnd(i) * 90, gx = S(x, 3200, 5600), y = slope(x) - 26; if (i % 5 === 3 && gx > 0.6) cicek(x, y, 0.7, t, 1, FC[mod(i, 5)], i); else cam_agaci(x, y, 0.9 + 0.8 * rnd(i * 3), t, i, 1 - gx, mix('#2f9e6b', '#3fae6a', gx)); }
    band(0, lin(0, gyy - 200, 0, gyy + 300, '#7fdcff', '#2f9bea')); // su
    for (let k = 0; k < 4; k++) { c.beginPath(); let on = false; for (let x = x0; x < x1; x += 20) { const v = sin((x - t * 1500) / (90 + k * 20) + k * 2) > 0.1; if (v) on ? c.lineTo(x, slope(x) + 16 + k * 24) : c.moveTo(x, slope(x) + 16 + k * 24); on = v; } stroke('rgba(255,255,255,.65)', 7 - k); }
    band(108, lin(0, gyy, 0, gyy + 700, mix('#f3f9ff', '#8fd45e', gr), mix('#a9c8f0', '#3d8f45', gr)));
    for (let i = floor(x0 / 260); i < x1 / 260; i++) { const x = i * 260 + rnd(i * 7) * 120; ell(x, slope(x) + 112, 46, 24, 0.3, '#98a4b8'); ell(x - 10, slope(x) + 104, 24, 9, 0.3, '#c2cbdb'); }
    J.forEach(([a, l]) => { const x = 300 + 640 * (a + l / 2); ell(x, slope(x) + 6, 92, 74, 0.28, '#8794ab'); ell(x - 14, slope(x) - 26, 50, 24, 0.28, '#b5c0d2'); });
    [[4, -480, 0.78, 0.5], [2, -330, 0.85, 0.35], [1, -175, 0.85, 0.18], [0, 0, 1.15, 0]].forEach(([k, dx, s, dl]) => {
      const tt = t - dl * 1.5, xx = 300 + 640 * tt + (dx + dl * 960) * 1 , x = wx + dx; let y = slope(x) - 50 * s, rot = Math.atan((slope(x + 20) - slope(x - 20)) / 40), jp = 0; const lt = (x - 300) / 640;
      J.forEach(([a, l, h]) => { const q = seg(lt, a, a + l); if (q > 0 && q < 1) { jp = sin(q * PI); y -= jp * h; rot += (q - 0.5) * 0.7 + (k === 0 && a === 5.1 ? q * TAU : 0); } });
      for (let i = 0; i < 9; i++) { const q = mod(t * 2.4 + rnd(i + k), 1); if (!jp) circ(x - 40 - q * 150, slope(x - 40 - q * 150) - sin(q * PI) * (60 + 50 * rnd(i * 3)), 12 * (1 - q), i % 2 ? '#d9f6ff' : '#7fd4ff'); }
      damla(x, y, s, t, { hero: !k, tint: k, mood: jp > 0.1 ? (k ? 'laugh' : 'yay') : k ? 'yay' : t < 1 ? 'wow' : 'laugh', rot: rot + sin(t * 8 + k) * 0.05, arms: [0.85 + 0.15 * sin(t * 12 + k), 0.85 - 0.15 * sin(t * 12 + k)], wind: -1, look: [0.8, 0.2] });
    });
    c.beginPath(); for (let x = x0; x <= x1; x += 24) c.lineTo(x, slope(x) + 66); for (let x = x1; x >= x0; x -= 24) c.lineTo(x, slope(x) + 108); c.closePath(); fill('rgba(120,214,255,.4)');
    for (let i = floor(x0 / 95); i < x1 / 95; i++) { const x = i * 95 + rnd(i) * 80, gx = S(x, 3200, 5600), y = slope(x) + 190 + rnd(i * 3) * 420, k = mod(i, 5); // ön plan
      if (k === 0) { ell(x, y + 14, 110, 34, 0.25, mix('#ffffff', '#6cc552', gx)); ell(x + 20, y + 22, 90, 24, 0.25, mix('#e4effc', '#58b24a', gx)); }
      else if (k === 2 && gx > 0.5) cicek(x, y, 0.8, t, 1, FC[mod(i * 3, 5)], i, { plain: true });
      else if (k === 3) cam_agaci(x, y + 90, 1.5, t, i, 1 - gx, mix('#2f9e6b', '#3fae6a', gx));
      else for (let j = -1; j < 2; j++) curve(x + j * 9, y, x + j * 11, y - 18, x + j * 18 + sin(t * 2 + i) * 4, y - 34, mix('#c4d8f0', '#3f9a45', gx), 6); }
  });
};
const selale = t => { // 0..6.5
  const cy = K(t, [0, 520], [0.9, 560], [3.2, 1750], [6.5, 1740]);
  cam(960, cy, 1, 0, () => {
    c.fillStyle = lin(0, 0, 0, 2300, '#5db8f5', '#bfeafc', '#d9f6e4'); c.fillRect(-10, -100, W + 20, 2500);
    for (let i = 0; i < 6; i++) kbulut(mod(i * 380 + t * 20, 2300) - 200, 140 + 200 * rnd(i), 0.9, t, i, 0.9);
    for (let i = 0; i < 5; i++) dag(i * 520 - 100, 1900, 480, 900 + 200 * rnd(i), '#8fb8d8', 0.25, i);
    const rock = (x0, x1, y0, col) => { c.beginPath(); c.moveTo(x0, 2400); c.lineTo(x0, y0); for (let y = y0; y <= 2400; y += 90) c.lineTo(x1 + (floor(y / 90) % 2 ? 34 : -26) * (1 + rnd(y)), y); c.lineTo(x1, 2400); c.closePath(); fill(col); };
    rock(-20, 720, 650, lin(0, 0, 720, 0, '#7d8aa8', '#98a6c2')); rock(1940, 1240, 760, lin(1240, 0, 1920, 0, '#98a6c2', '#75829f'));
    for (let i = 0; i < 16; i++) { const L = i % 2, x = L ? rnd(i) * 560 + 40 : 1330 + rnd(i) * 520, y = 860 + rnd(i * 3) * 900; ell(x, y, 70, 20, 0.05, 'rgba(60,72,104,.35)'); if (i % 3 === 0) agac(x, y, 0.55, t, i); }
    c.fillStyle = '#7fd45e'; rr(-20, 610, 640, 74, 30, '#7ccf5a'); rr(1290, 720, 660, 74, 30, '#7ccf5a'); for (let i = 0; i < 4; i++) { cam_agaci(60 + i * 130, 620, 1.3, t, i); cam_agaci(1400 + i * 140, 730, 1.3, t, i + 5); }
    // su perdesi
    c.beginPath(); c.moveTo(-20, 640); c.quadraticCurveTo(500, 610, 640, 640); c.lineTo(1190, 640); c.quadraticCurveTo(1290, 690, 1290, 900); c.lineTo(1310, 2000); c.lineTo(640, 2000); c.lineTo(660, 900); c.quadraticCurveTo(650, 730, 560, 730); c.lineTo(-20, 730); c.closePath(); fill(lin(640, 0, 1300, 0, '#3aa6ec', '#8fe0ff', '#4db4f0'));
    for (let i = 0; i < 40; i++) { const x = 680 + rnd(i) * 590, q = mod(t * (0.8 + 0.4 * rnd(i * 3)) + rnd(i * 5), 1), y = 660 + q * 1250; line([[x, y], [x, y + 90 + 120 * rnd(i)]], 'rgba(255,255,255,.6)', 7 + 6 * rnd(i * 2)); }
    gok(980, 2010, 640, S(t, 2.6, 4) * 0.55, 26);
    water(t, 1960, 12, 500, 2, '#5cc6f3', '#1b7fd0', { foam: 'rgba(255,255,255,.7)', bottom: 2320 }); c.fillStyle = '#1b7fd0'; c.fillRect(-20, 2310, W + 40, 200);
    const fr = [[4, 1130, 0.5, 0.8], [2, 830, 0.7, 0.85], [1, 1050, 1.0, 0.85], [0, 940, 0.35, 1.2]];
    for (let i = 0; i < 26; i++) { const q = mod(t * 0.9 + rnd(i), 1); circ(660 + rnd(i * 3) * 640 + (rnd(i) - 0.5) * 200 * q, 1970 - q * 160, 60 * (0.4 + q) , `rgba(255,255,255,${0.5 * (1 - q)})`); }
    fr.forEach(([k, x, t0, s]) => { const f = seg(t, t0, t0 + 2.3), e = t - t0 - 2.3; let y = lerp(560, 1960, f * f), xx = lerp(x - 330 * (1 - S(t, 0, t0 + 0.4)), x, 1), rot = f < 1 ? sin(t * 5 + k) * 0.35 : 0; if (e > 0) { y = 1925 + (e < 0.7 ? 130 * sin(e / 0.7 * PI) : sin(t * 3 + k) * 8); xx = x + max(0, e - 0.7) * max(0, e - 0.7) * 130; }
      damla(xx, y, s, t, { hero: !k, tint: k, rot, mood: f < 0.35 ? 'scared' : f < 1 ? 'yay' : 'laugh', arms: f < 1 ? [1, 1] : [0.8, 0.8], sq: f > 0 && f < 1 ? -0.1 : 0, wind: f < 1 ? 0.1 : -0.4 }); burst(x, 1950, e, 34, { sp: 760, seed: k + 2, r: 17 }); });
    water(t, 2030, 14, 620, 2.4, 'rgba(60,170,236,.85)', '#1467b4', { foam: 'rgba(255,255,255,.6)', bottom: 2320 }); c.fillStyle = '#1467b4'; c.fillRect(-20, 2310, W + 40, 200);
  });
};
const carkli = (x, y, s, t) => at(x, y, s, 0, () => { ev(0, 0, 1.5, t, '#ffe3b0', '#e2674f'); at(118, 0, 1, t * 1.6, () => { for (let i = 0; i < 8; i++) at(0, 0, 1, i * PI / 4, () => { line([[0, 0], [0, -84]], '#8a5430', 9); rr(-24, -96, 48, 15, 4, '#b0743f'); }); circ(0, 0, 70); stroke('#8a5430', 10); circ(0, 0, 13, '#5f3a20'); }); for (let i = 0; i < 6; i++) { const q = mod(t * 1.4 + i / 6, 1); circ(200 + 12 * sin(i * 3), -50 + q * 130, 9 * (1 - q * 0.5), 'rgba(200,240,255,.9)'); } });
const nehir = t => { // 0..9
  const sx = 300 * t;
  rect(lin(0, 0, 0, H, '#4db0f2', '#a5e2fb', '#eafaff')); gunes(1600, 170, 0.9, t, { mood: 'laugh', look: [-0.8, 0.8] }); clouds(t, sx * 0.1, 51, 0.9, 40, 300, 6); hill(sx * 0.25, 560, 60, 1400, 1, '#a9dfc0', '#7cc7a4'); hill(sx * 0.5, 620, 36, 1000, 4, '#92da78', '#62b868');
  for (let i = 0; i < 12; i++) { const wx = i * 260 + 80, x = wx - sx * 0.5; if (x > -200 && x < W + 200) agac(x, hillY(wx, 620, 36, 1000, 4) + 8, 0.7 + 0.2 * rnd(i), t, i, ['#58bb4b', '#ffb347', '#7ccf4f', '#ff8fa3'][i % 4]); }
  hill(sx, 700, 12, 700, 2, '#a4e06a', '#5fb44e'); carkli(1750 - sx, 712, 1.05, t);
  for (let i = 0; i < 18; i++) { const x = i * 230 + 60 - sx; if (x < -120 || x > W + 120 || (i > 5 && i < 10)) continue; cicek(x, 712, 0.75, t, 1, FC[i % 5], i, { plain: i % 2 }); }
  water(t, 752, 9, 480, 1.6, '#7fdcff', '#2b93e2', { sx: sx + t * 60, foam: 'rgba(255,255,255,.75)' });
  [0, 1, 2, 3].forEach(i => ordek(lerp(2100, 300, seg(t, 0, 9)) + (i ? 60 + i * 105 : 0), 820 + (i ? 14 : 0), i ? 0.62 : 1.15, t + i * 0.3, { dir: -1, col: i ? '#ffe14d' : '#fff', dk: i ? '#d9a41e' : '#c3cfde', baby: i > 0 }));
  { const x = 2500 - sx * 1.0, q = mod(t, 1.6) / 1.1, j = q < 1 ? sin(q * PI) : 0; ell(x, 872, 110, 26, 0, '#4fae58'); ell(x, 868, 92, 18, 0, '#74cf6c'); kurbaga(x, 815 - j * 130, 0.9, t, { jump: j, mood: 'laugh' }); }
  const y = waveY(860 + sx, t, 905, 12, 700, 1.8);
  for (const [k, dx, s, dy] of [[1, -420, 0.85, -10], [2, 390, 0.85, -6], [4, 640, 0.75, 6]]) damla(860 + dx + sin(t + k) * 26, y - 6 + dy + sin(t * 2.6 + k) * 10, s, t, { hero: false, tint: k, mood: k === 1 ? 'laugh' : 'happy', arms: [0.4 + 0.4 * sin(t * 6 + k), 0.4 - 0.4 * sin(t * 6 + k)], rot: sin(t * 2 + k) * 0.12 });
  at(860, y + 26 + sin(t * 2.2) * 8, 1, sin(t * 2.2) * 0.07, () => { damla(-6, -92, 1.15, t, { mood: t > 5.6 ? 'yay' : 'laugh', arms: t > 5.6 ? [0.4, 0.95] : [0.3, 0.6 + 0.3 * sin(t * 9)], look: t > 5.6 ? [1, -0.3] : [0, 0.2], wind: -0.5 }); c.beginPath(); c.moveTo(-170, -18); c.quadraticCurveTo(-60, 60, 90, 36); c.quadraticCurveTo(170, 20, 212, -34); c.quadraticCurveTo(80, 4, -170, -18); fill(lin(0, -20, 0, 50, '#8ee06a', '#3f9f4c')); stroke('#2f7f3c', 4); curve(-150, -12, 30, 34, 206, -30, '#2f7f3c', 3); });
  water(t, 938, 13, 800, 2, 'rgba(60,165,235,.9)', '#1467b4', { sx: sx * 1.2 + t * 80, foam: 'rgba(255,255,255,.55)' });
};
S2.s8 = t => {
  if (t < 11) {
    const d = S(t, 0.5, 6), ice = 1 - S(t, 6, 8.4); 
    gece(1); yildiz(t, 1 - S(t, 0, 3)); alpha(d, () => rect(lin(0, 0, 0, H, '#4aa6f0', '#ffd7b0', '#fff0cc')));
    gunes(1180, K(t, [0.3, 1050], [5, 270]), 1.35, t, { mood: t < 3 ? 'happy' : 'laugh', power: 0.3 + S(t, 4, 7) * 0.5, look: [-0.6, 0.9], arms: [0.5 + 0.3 * sin(t * 4), 0.7] });
    const px = K(t, [9, 860], [11, 1250]); tepe(t, 0, S(t, 5, 10));
    alpha(S(t, 5.5, 8), () => { c.beginPath(); c.moveTo(700, 850); c.bezierCurveTo(900, 822, 1300, 850, 1960, 1012); c.lineTo(1960, 1100); c.bezierCurveTo(1400, 920, 1000, 890, 700, 850); fill(lin(0, 830, 0, 1100, '#8fe0ff', '#3aa6ec')); for (let i = 0; i < 8; i++) { const q = mod(t * 0.5 + i / 8, 1); ell(lerp(860, 1950, q), lerp(850, 1050, q * q * 0.6 + q * 0.4), 40, 5, 0.12, 'rgba(255,255,255,.8)'); } });
    for (let i = 0; i < 8; i++) { const q = mod(t * 0.8 + rnd(i), 1); alpha(S(t, 5, 7), () => circ([95, 170, 265, 330, 1610, 1680, 1765, 1860][i], 800 + q * q * 130, 7, '#6fd0ff')); }
    { const m = S(t, 3.6, 5.2), hp = m > 0 && m < 1 ? abs(sin(t * 7)) * 60 : 0; tavsan(1210 + m * 235, 742 + m * 14 - hp, 1.25, t, { mood: t < 2.4 ? 'sleepy' : 'laugh', arms: t > 8 ? [0.6, 0.8 + 0.2 * sin(t * 11)] : [0.3, 0.3], look: [-0.9, 0.1] }); }
    const hop = seg(t, 9, 9.7), q2 = S(t, 9.6, 11), jy = hop > 0 && hop < 1 ? sin(hop * PI) * 130 : 0;
    const x = 900 + q2 * q2 * 1000, y = 752 + q2 * q2 * 190 - jy;
    if (ice > 0.5) ell(900, 844, 120, 20, 0, 'rgba(255,255,255,.95)');
    damla(x, y, 1.2, t, { ice, mood: t < 2.6 ? 'sleep' : t < 3.6 ? 'sleepy' : t < 6 ? 'happy' : t < 8.4 ? 'wow' : 'yay', arms: [0.8, 0.8 + 0.2 * sin(t * 10)], look: t < 6 ? [0.7, -0.8] : t < 8.4 ? [0, 0.9] : [0.9, 0], rot: q2 * 0.25 + sin(t * 2) * 0.04, sq: ice > 0 && ice < 1 ? sin(t * 12) * 0.05 : 0, wind: q2 ? -0.8 : 0.3 });
    if (ice > 0 && ice < 1) sparkle(900, 750, 150, t, 12, 4, '#fff');
    if (t > 7.6) [1, 2, 4].forEach((k, i) => { const a = back(seg(t, 7.8 + i * 0.35, 8.4 + i * 0.35)); if (a > 0) damla([700, 1090, 560][i] + q2 * q2 * 900, [800, 806, 826][i] - abs(sin(t * 5 + i)) * 22 + q2 * 100, 0.8 * a, t, { hero: false, tint: k, mood: 'yay', arms: [0.9, 0.9] }); });
    buyutec(330, 260, 0.95, t, { show: seg(t, 2.8, 3.5) * (1 - seg(t, 9.6, 10.2)), temp: K(t, [3.4, 0.05], [8, 0.55]), st: K(t, [5.8, 0], [8.4, 1]) });
  } else if (t < 22.6) kayma(t - 11); else if (t < 29) selale(t - 22.6); else nehir(t - 29);
  // sahne içi su sıçramalı geçişler
  for (const x of [11, 22.6, 29]) { const k = (t - x) / 0.45; if (abs(k) < 1) { c.save(); c.translate(-k * 2700, 0); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) circ(W / 2 + e * (W / 2 + 110), i / 8 * H, 150 + 40 * rnd(i + e), '#c9f3ff'); c.fillStyle = '#7fd8fb'; c.fillRect(-130, -10, W + 260, H + 20); for (let i = 0; i < 30; i++) circ(rnd(i) * W, rnd(i * 3) * H, 20 + 50 * rnd(i * 5), 'rgba(255,255,255,.35)'); c.restore(); } }
};
// ---------- 9. Denize dönüş ----------
S2.s9 = t => {
  deniz(t + 60, 900 + t * 60);
  const m = S(t, 2.6, 4), ring = S(t, 5, 7), [dx, dy] = path(t, [[0, 860, -220], [0.5, 860, -140], [1.6, 860, 560], [2.6, 880, 440], [4, 900, 500], [12, 960, 500]]);
  for (let i = 0; i < 14; i++) { const an = -t * 0.9 + i / 14 * TAU; const x = lerp(2300 + i * 60, 960 + cos(an) * 760, S(t, 3.5, 7)), y = lerp(300 + (i % 4) * 90, 510 + sin(an) * 400, S(t, 3.5, 7)); minik(x, y, 1.15, t, ['#ffe14d', '#ff7ab8', '#7df0c0'][i % 3], ring > 0.5 ? (sin(an) > 0 ? 1 : -1) : -1, i); }
  kaplumbaga(lerp(-300, 330, S(t, 3, 7)), 800 + sin(t) * 24, 1.1, t); denizanasi(lerp(2200, 1640, S(t, 3, 7)), 760, 0.95, t);
  [[1, 0], [2, 1], [3, 2], [4, 3]].forEach(([k, i]) => { const a = t * 1.0 + i / 4 * TAU, q = S(t, 1 + i * 0.4, 3 + i * 0.4); damla(lerp(700 + i * 140, 960 + cos(a) * 430, q), lerp(-200, 510 + sin(a) * 250, q), 0.85, t, { hero: false, tint: k, mood: i % 2 ? 'laugh' : 'yay', arms: [0.8 + 0.2 * sin(t * 10 + i), 0.8 - 0.2 * sin(t * 10 + i)], rot: sin(t * 3 + i) * 0.25, walk: 9 }); });
  const fq = K(t, [1, 0], [3, 1]), sp = t > 4.4 ? S(t, 4.6, 6.2) * TAU : 0;
  balik(lerp(2200, 1120, fq) + sin(t * 2) * 14, lerp(620, 505, fq) + cos(t * 2.4) * 18, 1.3, t, { dir: -1, mood: 'yay', sp: 14, rot: -sp });
  for (let i = 0; i < 26; i++) { const g = t - 0.8 - rnd(i) * 0.6; if (g > 0 && g < 3) circ(860 + (rnd(i * 3) - 0.5) * 300, 60 + rnd(i * 5) * 480 - g * 150, (7 + 17 * rnd(i)) * (1 - g / 3), 'rgba(255,255,255,.6)'); }
  damla(dx, dy, 1.35, t, { tint: 3, mood: t < 1.4 ? 'wow' : 'laugh', arms: [0.8, 0.9 + 0.1 * sin(t * 12)], rot: sin(t * 3) * 0.14, look: [1, 0], sq: sin(t * 7) * 0.03 });
  if (t > 2.6) for (let i = 0; i < 7; i++) { const q = mod(t * 0.5 + i / 7, 1), x = 1010 + sin(i * 5) * 100 + sin(t * 3 + i) * 14, y = 400 - q * 260; alpha(sin(q * PI), () => at(x, y, 0.55 + 0.4 * rnd(i), sin(t * 4 + i) * 0.2, () => { c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-52, -10, -26, -44, 0, -18); c.bezierCurveTo(26, -44, 52, -10, 0, 26); fill('#ff6f91'); ell(-12, -14, 6, 4, -0.6, 'rgba(255,255,255,.8)'); })); }
};
// ---------- 10. Tüm döngü ----------
const LP = [[0, 400, 850], [0.1, 350, 640], [0.2, 400, 400], [0.3, 640, 215], [0.42, 930, 135], [0.53, 1230, 145], [0.63, 1500, 340], [0.7, 1500, 470], [0.78, 1290, 640], [0.86, 1050, 745], [0.93, 720, 800], [1, 400, 850]];
const loopP = u => path(mod(u, 1), LP);
S2.s10 = t => {
  const zf = S(t, 13.6, 16.2);
  cam(lerp(960, 510, zf), lerp(540, 740, zf), lerp(1.0, 1.95, zf) + 0.05 * (1 - S(t, 0, 3)), 0, () => {
    rect(lin(0, 0, 0, H, '#3fa9f0', '#a5e2fb', '#eafaff'));
    gunes(170, 175, 0.95, t, { mood: 'laugh', power: 0.4 + 0.3 * sin(t * 3), look: [0.6, 0.8], arms: [0.6, 0.6 + 0.4 * sin(t * 6)] });
    dag(1240, 860, 420, 430, '#8fa0d8', 0.4, 3); dag(1790, 880, 430, 520, '#8595d2', 0.45, 6); dag(1530, 900, 520, 560, '#7485c8', 0.48, 1);
    c.beginPath(); c.moveTo(560, 1100); c.bezierCurveTo(620, 900, 760, 770, 1000, 740); c.bezierCurveTo(1300, 700, 1600, 740, 1960, 700); c.lineTo(1960, 1100); c.closePath(); fill(lin(0, 700, 0, 1080, '#a4e06a', '#4fa548'));
    // nehir
    const rv = () => { c.beginPath(); c.moveTo(1500, 470); c.bezierCurveTo(1470, 580, 1330, 600, 1290, 650); c.bezierCurveTo(1230, 720, 1120, 700, 1040, 755); c.bezierCurveTo(940, 820, 800, 790, 700, 830); c.lineTo(560, 880); }; rv(); stroke('#3d93d8', 56); rv(); stroke('#7fdcff', 42);
    for (let i = 0; i < 16; i++) { const [x, y] = path(lerp(0.7, 0.96, mod(t * 0.25 + i / 16, 1)), LP); ell(x, y + 6, 13, 4, -0.4, '#fff'); }
    for (const [x, y, s, k] of [[1130, 850, 0.9, 0], [1290, 830, 0.8, 1], [1700, 800, 0.9, 2], [900, 930, 0.9, 1], [1820, 880, 1.1, 0]]) agac(x, y, s, t, k, ['#58bb4b', '#7ccf4f', '#ffb347'][k]);
    ev(1430, 815, 0.72, t, '#ffd0d8', '#5b8def'); ev(1560, 830, 0.8, t, '#ffe3b0', '#f2664f', 1); degirmen(1740, 850, 0.75, t, t * 1.8);
    [980, 1080, 1190, 1310, 1430, 1550].forEach((x, i) => cicek(x, 1010 + (i % 2) * 24, 0.68, t, 1, FC[i % 5], i)); { const j = max(0, sin(t * 4)); kurbaga(830, 985 - j * 60, 0.72, t, { mood: 'laugh', jump: j }); } tavsan(1660, 990 - abs(sin(t * 5)) * 24, 0.7, t, { mood: 'yay', arms: [0.9, 0.9] });
    // deniz
    c.save(); c.beginPath(); c.moveTo(-40, 800); c.lineTo(760, 800); c.bezierCurveTo(680, 880, 640, 960, 610, 1100); c.lineTo(-40, 1100); c.closePath(); c.clip(); water(t, 826, 9, 420, 1.3, '#5cc6f3', '#1670be', { foam: 'rgba(255,255,255,.7)' }); water(t, 900, 12, 520, 1.6, 'rgba(30,140,220,.7)', '#0a4c94', { foam: 'rgba(255,255,255,.35)' }); c.restore();
    { const q = mod(t, 4) / 1.5; if (q < 1) yunus(60 + q * 250, 960 - sin(q * PI) * 180, 0.55, lerp(-0.9, 0.9, q), t); }
    // döngü okları ve bulut
    const la = S(t, 0.8, 2) * (1 - zf);
    alpha(la, () => { for (let i = 0; i < 30; i++) { const u = mod(i / 30 + t * 0.035, 1), [x, y] = loopP(u), [x2, y2] = loopP(u + 0.004); at(x, y, 0.9 + 0.2 * sin(t * 6 - i), Math.atan2(y2 - y, x2 - x), () => { c.beginPath(); c.moveTo(-14, -19); c.lineTo(10, 0); c.lineTo(-14, 19); stroke('#ffffff', 17); stroke(u < 0.22 ? '#ff8a4c' : u < 0.58 ? '#7f9cff' : u < 0.7 ? '#6fd4ff' : '#1f6fe0', 9); }); } });
    for (let i = 0; i < 6; i++) { const q = mod(t * 0.3 + i / 6, 1); alpha(sin(q * PI) * 0.7, () => { ell(120 + i * 90 + sin(q * 8 + i) * 14, 810 - q * 460, 15, 24, 0, 'rgba(255,255,255,.7)'); }); }
    snowfallAt(1530, 300, t); 
    bulut(925 + sin(t) * 16, 262, 0.92, t, { mood: 'happy', look: [0.5, 0.7] }); bulut(1600 + sin(t * 0.8) * 12, 215, 0.8, t, { dark: 0.35, mood: 'laugh' });
    ruzgar(560, 95 + sin(t * 1.5) * 10, 0.5, t, { blow: 0.7 + 0.3 * sin(t * 5) });
    // Damla ve arkadaşlar döngüde
    const who = (k, ph, s) => { const T1 = 13.4, u0 = K(t, [0.6, 0], [T1, 1]), lin_ = seg(t, 0.6, T1), u = mod(lerp(u0, lin_, 0.7) + ph, 1), [x, y] = loopP(u), vap = u > 0.03 && u < 0.34 ? S(u, 0.03, 0.08) * (1 - S(u, 0.27, 0.33)) : 0, ice = S(u, 0.52, 0.57) * (1 - S(u, 0.7, 0.75)); const tr = k ? 1 - S(t, 12.6, 13.6) : 1 - S(t, 13.35, 13.4); damla(x, y - 34, s, t, { hero: !k, tint: k, vap, ice, a: tr, mood: k ? 'yay' : u > 0.7 ? 'laugh' : 'yay', arms: [0.9, 0.9], rot: sin(t * 3 + k) * 0.15, spin: t, seed: k * 3, wind: u > 0.3 && u < 0.6 ? 0.8 : u > 0.7 ? -0.6 : 0.2 }); };
    who(1, 0.72, 0.5); who(2, 0.45, 0.5); who(4, 0.22, 0.5); who(0, 0, 0.82);
    if (t > 13.35) { // final selamı
      const e = S(t, 18.6, 20.4), wy = waveY(400, t, 826, 9, 420, 1.3);
      [[1, 250, 0.45], [2, 560, 0.45], [4, 640, 0.36], [3, 170, 0.36]].forEach(([k, x, s], i) => { const a = back(seg(t, 14 + i * 0.3, 14.8 + i * 0.3)); if (a > 0) damla(x, wy - 14 - abs(sin(t * 4.4 + i)) * 26, s * a, t, { hero: false, tint: k, mood: i % 2 ? 'yay' : 'laugh', arms: [0.8, 0.8 + 0.2 * sin(t * 12 + i)] }); });
      { const q = mod(t - 14.6, 2.2) / 1.2; if (t > 14.6 && q < 1) balik(330 + q * 220, 860 - sin(q * PI) * 150, 0.45, t, { rot: lerp(-0.9, 0.9, q), mood: 'yay' }); }
      damla(400, wy - 26 - e * 110 - abs(sin(t * 4.4)) * 14 * (1 - e), 0.82, t, { vap: e, mood: e > 0.1 && e < 0.8 ? 'wow' : 'laugh', arms: [0.3, 0.75 + 0.25 * sin(t * 11)], rot: sin(t * 2.4) * 0.08, look: [0, 0] }); if (e > 0 && e < 1) sparkle(400, wy - 80, 80, t, 9, 3, '#fff6b0');
      c.save(); c.beginPath(); c.moveTo(-40, 800); c.lineTo(760, 800); c.bezierCurveTo(680, 880, 640, 960, 610, 1100); c.lineTo(-40, 1100); c.closePath(); c.clip(); water(t, 868, 9, 460, 1.7, 'rgba(50,160,230,.9)', '#0a4c94', { foam: 'rgba(255,255,255,.6)' }); c.restore();
    }
  });
  const ir = S(t, 20.6, 22.4); if (ir > 0) { c.save(); c.beginPath(); c.rect(-10, -10, W + 20, H + 20); const s = Math.pow(1 - ir, 2) * 60; const X = 740, Y = 500; if (s > 0.02) { // damla biçimli kapanış
    c.moveTo(X, Y - 92 * s); c.bezierCurveTo(X + 9 * s, Y - 62 * s, X + 50 * s, Y - 38 * s, X + 50 * s, Y + 4 * s); c.bezierCurveTo(X + 50 * s, Y + 34 * s, X + 28 * s, Y + 50 * s, X, Y + 50 * s); c.bezierCurveTo(X - 28 * s, Y + 50 * s, X - 50 * s, Y + 34 * s, X - 50 * s, Y + 4 * s); c.bezierCurveTo(X - 50 * s, Y - 38 * s, X - 9 * s, Y - 62 * s, X, Y - 92 * s); c.closePath(); } c.fillStyle = '#0f2f6b'; c.fill('evenodd'); c.restore(); }
};
const snowfallAt = (x, y, t) => { for (let i = 0; i < 16; i++) { const q = mod(t * 0.4 + rnd(i), 1); alpha(sin(q * PI), () => flake(x + (rnd(i * 3) - 0.5) * 300 + sin(t * 2 + i) * 12, y - 60 + q * 260, 0.12, t + i, i, '#fff', '#a9d8f8')); } };

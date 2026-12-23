// Sahne 1-5: gün doğumu, deniz altı, buharlaşma, yükseliş/yoğuşma, bulut ve rüzgâr
const S1 = {}; module.exports = S1;
const G = globalThis;
G.hill = (sx, base, amp, len, seed, top, bot, x0 = -1e9, o = {}) => { c.beginPath(); const a = max(-40, x0 - sx); if (a > W + 40) return; c.moveTo(a, H + 80); for (let x = a; x <= W + 60; x += 20) c.lineTo(x, hillY(x + sx, base, amp, len, seed) + (x + sx - x0 < 300 ? (1 - sm((x + sx - x0) / 300)) * (o.drop || 260) : 0)); c.lineTo(W + 60, H + 80); c.closePath(); fill(lin(0, base - amp, 0, H, top, bot)); };
G.hillY = (wx, base, amp, len, seed) => base + sin(wx / len * TAU + seed) * amp + sin(wx / len * TAU * 0.41 + seed * 2.3) * amp * 0.7;
G.clouds = (t, sx, seed, a = 1, y0 = 80, y1 = 380, n = 6, col, sh) => { for (let i = 0; i < n; i++) { const d = 0.4 + 0.6 * rnd(seed + i); kbulut(mod(rnd(seed + i * 5) * 2600 - sx * d + t * 12 * d, 2600) - 340, lerp(y0, y1, rnd(seed + i * 9)), d, t, seed + i, a, col, sh); } };
const seaSet = (t, base, sx = 0, o = {}) => {
  water(t, base, 9, 520, 0.8, o.c0 || '#58c6ee', o.c1 || '#1f86cf', { sx: sx * 0.4 }); glitter(t, base + 10, o.gl ?? 0.6);
  water(t, base + 80, 15, 640, 1.1, o.c2 || '#3cb4ea', o.c3 || '#1670be', { sx: sx * 0.7, foam: 'rgba(255,255,255,.35)' });
};
const glitter = (t, y, a) => alpha(a, () => { for (let i = 0; i < 46; i++) { const q = mod(t * 0.7 + rnd(i), 1); ell(rnd(i * 3 + floor(t * 0.7 + rnd(i))) * W, y + rnd(i * 7) * 130, 26 * sin(q * PI), 3, 0, '#fff'); } });
G.seaSet = seaSet;
// ---------- 1. Gün doğumu ----------
S1.s1 = t => {
  const d = S(t, 1, 9), z = K(t, [0, 1], [12, 1], [16, 1.28], [21, 1.28], [24, 1.7]);
  cam(K(t, [12, 960], [16, 900], [24, 900]), K(t, [0, 500], [6, 540], [12, 540], [16, 640], [21, 640], [24, 800]), z, 0, () => {
    c.save(); c.translate(-200, -200); c.fillStyle = lin(0, 0, 0, 900, mix(mix('#1b2358', '#4a63c8', d), '#3fa9f0', S(t, 5, 13)), mix(mix('#4b3a86', '#ff9d8a', d), '#9fe0fb', S(t, 6, 14)), mix(mix('#c65b7c', '#ffd58a', d), '#e8f9ff', S(t, 7, 15))); c.fillRect(0, 0, W + 400, H + 500); c.restore();
    alpha(1 - S(t, 2, 6), () => { for (let i = 0; i < 70; i++) star4(rnd(i) * W, rnd(i * 5) * 480, 5 + 6 * abs(sin(t * 2 + i * 2)), '#fff8d8'); });
    const gy = K(t, [1, 880], [9, 330], [16, 250]);
    c.save(); c.translate(1330, gy); for (let i = 0; i < 14; i++) at(0, 0, 1, i / 14 * TAU + t * 0.06, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -120); c.lineTo(1500, 120); c.closePath(); fill(rad(0, 0, 1300, 'rgba(255,240,170,.35)', 'rgba(255,240,170,0)')); }); c.restore();
    clouds(t, t * 14, 3, 1, 60, 330, 5, mix('#ffc9c9', '#ffffff', S(t, 7, 14)), mix('#c98fb8', '#cfe8f8', S(t, 7, 14)));
    const yawn = pulse(t, 4.4, 7, 0.5);
    gunes(1330, gy, 1.35 * (1 + yawn * 0.08), t, { mood: t < 4.4 ? 'sleep' : t < 7 ? 'yay' : t < 9.4 ? 'laugh' : 'happy', arms: [K(t, [4, 0], [5.4, 1], [7, 0.4]), K(t, [4, 0], [5.4, 1], [7, 0.3], [9, 0.9 + 0], [30, 0.9])].map((v, i) => i && t > 9 ? 0.7 + 0.3 * sin(t * 7) : v), power: 0.3, look: [-0.7, 0.8] });
    for (let i = 0; i < 4; i++) marti(lerp(-150 - i * 130, 2300, seg(t, 6 + i * 0.3, 21)), 230 + i * 48 + sin(t + i) * 30, 0.42 + 0.06 * i, t + i, { sp: 6 });
    const p = [S(t, 6, 13)];
    seaSet(t, 640, t * 30, { c0: mix('#5a4a92', '#58c6ee', p[0]), c1: mix('#2a2f74', '#1f86cf', p[0]), c2: mix('#3f4796', '#3cb4ea', p[0]), c3: mix('#1f2566', '#1670be', p[0]) });
    at(lerp(2100, 1250, seg(t, 0, 24)), 700 + sin(t * 1.3) * 6, 0.62, sin(t * 1.3) * 0.06, () => { c.beginPath(); c.moveTo(-90, 0); c.lineTo(90, 0); c.quadraticCurveTo(70, 50, 40, 50); c.lineTo(-50, 50); c.quadraticCurveTo(-80, 40, -90, 0); fill('#ef5b4c'); rr(-90, -6, 180, 12, 6, '#fff'); rr(-4, -190, 8, 190, 3, '#8a5430'); c.beginPath(); c.moveTo(10, -186); c.quadraticCurveTo(104 + sin(t * 2) * 8, -90, 10, -20); fill('#fff6dd'); c.beginPath(); c.moveTo(-10, -170); c.quadraticCurveTo(-70, -90, -10, -30); fill('#ffd23f'); });
    for (const [t0, x0, dx] of [[9.5, 250, 560], [10.1, 90, 520], [12.6, 1180, 480]]) { const q = seg(t, t0, t0 + 1.7); if (q > 0 && q < 1) yunus(x0 + dx * q, 800 - sin(q * PI) * 400, 0.95, lerp(-1.0, 1.05, q), t); for (const [tt, xx] of [[t0, x0], [t0 + 1.55, x0 + dx]]) burst(xx, 780, t - tt, 24, { sp: 520, seed: xx }); }
    water(t, 790, 20, 760, 1.4, mix('#36408c', '#2ba3e4', p[0]), mix('#191f58', '#0d5dab', p[0]), { sx: t * 40, foam: 'rgba(255,255,255,.55)', fw: 7 });
    // Damla dalgadan fırlar
    const wy = waveY(800 + t * 40, t, 790, 20, 760, 1.4) - 46, ph = t - 14.4;
    if (t > 14.4) {
      let y = wy, rot = 0, sq = 0, mood = 'yay', arms = [0.9, 0.9];
      const J = [[14.4, 1.5, 420, 1], [16.1, 1.1, 210, 0], [22.2, 1.3, 260, 0.5]];
      for (const [a, l, h, r] of J) if (t >= a && t < a + l) { const q = (t - a) / l; y = wy - sin(q * PI) * h + (a === 14.4 ? (1 - S(t, 14.4, 14.7)) * 120 : 0) + (a > 20 ? q * q * 260 : 0); rot = r === 1 ? sm(q) * TAU : r ? sm(q) * PI : 0; sq = -0.1 * abs(cos(q * PI)); }
      if (t > 17.2 && t < 22.2) { mood = t < 19.8 ? 'happy' : 'laugh'; arms = [0.15, 0.75 + 0.25 * sin(t * 11)]; sq = 0.05 * sin(t * 4); rot = 0.07 * sin(t * 2.4); }
      if (t < 23.5) damla(800, y, 1.05, t, { mood, rot, sq, arms, look: [0, 0.1], wind: 0.35 });
      burst(800, 790, ph, 34, { sp: 640, seed: 3 }); burst(800, 790, t - 15.85, 24, { seed: 9 }); burst(800, 790, t - 23.35, 34, { sp: 600, seed: 12 });
    }
    water(t, 862, 22, 900, 1.7, mix('#262d70', '#1b8bd4', p[0]), mix('#141844', '#0a4c94', p[0]), { sx: t * 60 + 300, foam: 'rgba(255,255,255,.4)', bottom: H + 200 });
    c.fillStyle = mix('#141844', '#0a4c94', p[0]); c.fillRect(-300, H + 50, W + 600, 600);
  });
};
// ---------- 2. Deniz altı ----------
const yosun = (x, y, h, t, col, i, w = 22) => { for (const k of [-1, 0, 1]) { c.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14; c.lineTo(x + k * 26 * (0.4 + u) + sin(t * 1.6 + u * 4 + i + k) * 34 * u, y - h * (1 - abs(k) * 0.25) * u); } stroke(k ? mix(col, '#063a5a', 0.25) : col, w * (k ? 0.75 : 1)); } };
const mercan = (x, y, s, t, col, i) => at(x, y, s, sin(t * 1.3 + i) * 0.03, () => { const br = (l, a, w, d) => at(0, 0, 1, a, () => { line([[0, 0], [0, -l]], col, w); circ(0, -l, w * 0.62, mix(col, '#ffffff', 0.35)); if (d) at(0, -l * 0.75, 1, 0, () => { br(l * 0.66, -0.62, w * 0.75, d - 1); br(l * 0.62, 0.6, w * 0.75, d - 1); }); }); br(95, -0.45, 24, 1); br(125, 0.04, 26, 2); br(90, 0.55, 24, 1); });
const deniz = (t, sx, o = {}) => {
  const { cy = 0 } = o;
  rect(lin(0, 0, 0, H, '#5fe0f0', '#1c9ddb', '#0f5db0', '#123f8a'));
  for (let i = 0; i < 9; i++) { const x = mod(i * 290 - sx * 0.12, 2600) - 300, a = 0.14 + 0.07 * sin(t * 0.8 + i * 2); c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 90 + 30 * sin(t * 0.5 + i), -20); c.lineTo(x - 180, 980); c.lineTo(x - 460, 980); c.closePath(); fill(lin(0, 0, 0, 950, `rgba(255,255,230,${a * 1.8})`, 'rgba(255,255,255,0)')); }
  for (const [p, b, a, l, sd, c0, c1] of [[0.25, 800, 60, 1400, 1, '#2b86c8', '#1c5fa6'], [0.5, 880, 46, 1100, 4, '#23a0a8', '#175f8f']]) hill(sx * p, b, a, l, sd, c0, c1);
  for (let i = 0; i < 9; i++) { const x = mod(i * 330 - sx * 0.5, 2970) - 250; yosun(x, hillY(x + sx * 0.5, 880, 46, 1100, 4) + 20, 190 + 110 * rnd(i), t, ['#2fb58a', '#3f9fd0', '#7a78d8'][i % 3], i, 18); }
  hill(sx, 985, 20, 900, 2, '#ffe2a0', '#dca25c');
  for (let i = 0; i < 12; i++) { const x = mod(i * 285 - sx, 3420) - 300, y = hillY(x + sx, 985, 20, 900, 2) + 14, k = i % 4; k === 0 ? mercan(x, y, 0.95, t, '#ff6f91', i) : k === 1 ? yosun(x, y, 270, t, '#37c871', i) : k === 2 ? mercan(x, y, 0.8, t, '#ffa53d', i) : (at(x, y + 22, 0.5 + 0.12 * sin(t * 2 + i), 0.3, () => { c.beginPath(); for (let q = 0; q < 10; q++) { const an = q * PI / 5, r = q % 2 ? 34 : 76; c.lineTo(cos(an) * r, sin(an) * r); } c.closePath(); fill('#ff8a5c'); stroke('#ff8a5c', 22); face(t, { seed: i, es: 0.9, gap: 16 }); })); }
  for (let i = 0; i < 26; i++) { const q = mod(t * (0.1 + 0.1 * rnd(i)) + rnd(i * 3), 1), r = 6 + 15 * rnd(i * 7), x = mod(rnd(i * 5) * 2200 - sx * 0.8, 2200) - 100 + sin(t * 2 + i) * 16; circ(x, H + 40 - q * (H + 100), r, 'rgba(255,255,255,.16)'); stroke('rgba(255,255,255,.6)', 2.5); circ(x - r * 0.35, H + 40 - q * (H + 100) - r * 0.35, r * 0.22, '#fff'); }
};
G.deniz = deniz;
S1.s2 = t => {
  const sx = K(t, [0, 0], [3, 260], [23, 5600], [28, 6100]);
  c.save(); const up = K(t, [23.5, 0], [28, 420]); c.translate(0, 0);
  deniz(t, sx);
  for (let i = 0; i < 16; i++) { const q = lerp(2500, -900, seg(t, 3, 14)); minik(q + (i % 5) * 88 + rnd(i) * 50, 210 + floor(i / 5) * 72 + sin(t * 2 + i) * 14 + rnd(i * 2) * 30, 0.95, t, ['#ffe14d', '#ff7ab8', '#7df0c0'][i % 3], -1, i); }
  kaplumbaga(lerp(2300, -400, seg(t, 9, 23)), 560 + sin(t) * 50, 1.35, t, -1);
  if (t > 9 && t < 22) at(lerp(2300, -400, seg(t, 9, 23)) + 10, 560 + sin(t) * 50 - 122, 0.55, 0, () => damla(0, 0, 1, t, { hero: false, tint: 1, mood: 'laugh', arms: [1, 1] }));
  for (let i = 0; i < 4; i++) denizanasi(mod(1900 + i * 480 - (sx - 1800) * 0.85, 3800) - 300, 300 + 150 * rnd(i * 3), 0.95, t + i * 1.3, ['#ff9de0', '#a9a0ff', '#8ff0ff', '#ffc08a'][i]);
  yengec(1500 - (sx - 2600), 955, 1.05, t, abs(sin(t * 2))); yengec(1000 - (sx - 4700), 960, 0.9, t + 1, 1);
  // Kovalamaca: balık önde, Damla peşinde
  const fk = [[0, 1700, 300], [3, 1300, 420], [6, 1240, 640], [9, 1400, 420], [12, 1180, 300], [15, 1330, 600], [18, 1120, 720], [20, 1200, 520], [22, 1190, 500], [25, 1150, 520], [28, 1150, 620]];
  const dk = [[0, 560, -120], [1.4, 620, 380], [3, 640, 520], [6, 760, 660], [9, 850, 460], [12, 720, 330], [15, 860, 560], [18, 700, 660], [20, 940, 520], [22, 960, 500], [23.5, 950, 520], [28, 960, -260]];
  const [fx, fy] = path(t, fk), [fx2, fy2] = path(t + 0.05, fk), [dx, dy] = path(t, dk), [dx2, dy2] = path(t + 0.05, dk);
  const meet = t > 19.6 && t < 23.6, loop = pulse(t, 7, 8.6, 0.1) ? S(t, 7, 8.6) * TAU : 0;
  balik(fx, fy, 1.15, t, { dir: t > 18.6 ? -1 : 1, rot: clamp((fy2 - fy) / 14, -0.6, 0.6) * (t > 18.6 ? 0 : 1) + loop, mood: meet || t < 9 ? 'yay' : 'happy', sp: 11 });
  const ang = clamp((dy2 - dy) / 18, -0.7, 0.7);
  for (let i = 0; i < 9; i++) { const [bx, by] = path(t - 0.12 * i - 0.2, dk); circ(bx - 60 - i * 16, by + sin(i * 2 + t * 5) * 14, 9 - i * 0.7, 'rgba(255,255,255,.35)'); }
  damla(dx, dy, 1.1, t, { mood: meet ? 'laugh' : t < 2 ? 'wow' : t > 23.6 ? 'wow' : 'yay', rot: meet ? sin(t * 5) * 0.12 : t > 23.6 ? 0 : 0.35 + ang, arms: meet ? [0.9 + 0.1 * sin(t * 12), 0.6] : t > 23.6 ? [0.2, 0.5 + 0.4 * sin(t * 10)] : [0.5 + 0.5 * sin(t * 8), 0.5 - 0.5 * sin(t * 8)], walk: meet ? 0 : 12, wind: meet ? 0.3 : -0.7, look: t > 23.6 ? [0, -1] : [1, 0], tint: 3 });
  if (t < 2.5) for (let i = 0; i < 22; i++) { const g = t - 0.2 - rnd(i) * 0.5; if (g > 0) circ(560 + (rnd(i * 3) - 0.5) * 240 + sin(g * 5 + i) * 12, 40 + rnd(i * 5) * 380 - g * 130, (6 + 16 * rnd(i)) * (1 - g / 2.6), 'rgba(255,255,255,.6)'); }
  if (meet) sparkle(1070, 500, 210, t, 7, 3, '#fff6b0');
  c.restore();
  if (up) alpha(S(t, 25.5, 28), () => glow(960, -100, 1100, '#ffffff', 0.9));
};
// ---------- 3. Buharlaşma ----------
S1.s3 = t => {
  const cy = K(t, [21, 540], [33, -160]), hot = S(t, 5, 13), base = 730;
  cam(960, cy, 1, 0, () => {
    c.fillStyle = lin(0, -800, 0, 900, '#2f8fe6', mix('#6fd0fa', '#7fcdf5', hot), mix('#d5f5ff', '#fff0c0', hot)); c.fillRect(-10, -900, W + 20, 2000);
    clouds(t, t * 8, 21, 0.9, -500, 330, 8);
    const pw = hot * (1 - S(t, 24, 32) * 0.5);
    gunes(1500, 215, 1.25 + 0.2 * pw, t, { mood: t > 5 && t < 14 ? 'yay' : 'laugh', power: pw + 0.2 * sin(t * 5) * pw, look: [-0.9, 0.8], arms: [0.3 + 0.2 * sin(t * 4), 0.6] });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const q = mod(t * 0.45 + i / 3 + r * 0.13, 1), an = [2.75, 2.42, 2.05][r], d = 300 + q * 520; alpha(pw * sin(q * PI) * 0.85, () => at(1500 + cos(an) * d, 215 + sin(an) * d, 1, an, () => { c.beginPath(); for (let k = 0; k <= 20; k++) c.lineTo(-60 + k * 6, sin(k * 0.75 - t * 8) * 13); stroke('#ffb52e', 11); })); }
    seaSet(t, 600, t * 20);
    for (let i = 0; i < 26; i++) { const st = 14 + rnd(i) * 8, g = t - st; if (g > 0) { const q = mod(g * 0.12, 1); alpha(sin(q * PI) * 0.8, () => { const x = rnd(i * 3) * W + sin(g * 1.4 + i) * 40, y = 680 - q * 1100; ell(x, y, 26 + 14 * sin(g * 2 + i), 34, 0, 'rgba(255,255,255,.45)'); ell(x + 12, y + 34, 16, 20, 0, 'rgba(255,255,255,.35)'); }); } }
    water(t, base, 20, 800, 1.2, '#35aee8', '#0f66b6', { sx: t * 30, foam: 'rgba(255,255,255,.55)' });
    const guy = (x, t0, o) => { // t0: buharlaşma anı
      const v = S(t, t0, t0 + 2.6), wy = waveY(x + t * 30, t, base, 20, 800, 1.2) - 30, rise = max(0, t - t0 - 1.2), y = wy - (rise < 3 ? rise * rise * 14 : 126 + (rise - 3) * 84), h = S(t, t0 - 9, t0 - 2) * (1 - v), xx = x + sin(rise * 1.3) * 70 * min(1, rise / 3);
      const floatRot = t < t0 - 6 ? sin(t * 1.4 + x) * 0.12 : 0;
      damla(xx, y, (o.s || 1.1) * (1 + v * 0.12), t, { ...o, vap: v, heat: h, rot: floatRot + (v ? sin(t * 2) * 0.12 : 0), sq: (h > 0.8 ? sin(t * 14) * 0.03 : sin(t * 2.4 + x) * 0.04) - pulse(t, t0, t0 + 1.4, 0.5) * 0.16, mood: v > 0.75 ? (rise < 4.5 ? 'wow' : 'laugh') : v > 0.05 ? 'wow' : h > 0.35 ? 'hot' : t < 3 ? 'yay' : 'happy', arms: v > 0.1 ? [0.6 + 0.4 * sin(t * 4), 0.6 - 0.4 * sin(t * 4)] : h > 0.35 ? [0.2, 0.62 + 0.3 * sin(t * 16)] : [0.3, 0.3 + 0.2 * sin(t * 3)], look: v > 0.1 ? [0, rise < 4 ? 0.9 : -0.8] : [0.8, -0.7], wind: v ? 0.1 : 0.25 });
      if (h > 0.4) for (let i = 0; i < 4; i++) { const q = mod(t * 1.3 + i / 4, 1); ell(xx + (i % 2 ? 1 : -1) * (50 + q * 26), y - 30 - sin(q * PI) * 26 + q * 30, 5 * (1 - q) + 2, 8 * (1 - q) + 2, 0, '#e6fbff'); }
      // tuz denizde kalır
      for (let i = 0; i < 9; i++) { const g = t - t0 - 0.5 - i * 0.16; if (g > 0 && g < 2.2) { const sy = wy + 20 - 60 * g + 260 * g * g; if (sy < wy + 190) at(x + (rnd(i + x) - 0.5) * (70 + 90 * g), sy, 1, g * 4 + i, () => { alpha(1 - seg(sy, wy + 60, wy + 180), () => { rr(-10, -10, 20, 20, 3, '#ffffff'); stroke('#9fc3e6', 3); rr(-6, -6, 7, 7, 1, '#dff2ff'); }); }); } }
      if (v > 0 && v < 1) sparkle(xx, y, 110, t, 8, x, '#fff7c0');
    };
    guy(330, 18.2, { hero: false, tint: 1, s: 0.9 }); guy(1210, 19.6, { hero: false, tint: 2, s: 0.95 }); guy(1640, 21, { hero: false, tint: 4, s: 0.8 }); guy(800, 16, {});
    water(t, 792, 20, 900, 1.6, 'rgba(50,160,228,.82)', '#0a4c94', { sx: t * 55 + 200, foam: 'rgba(255,255,255,.4)' });
    c.fillStyle = '#0a4c94'; c.fillRect(-10, H, W + 20, 400);
  });
  buyutec(330, 235, 0.95, t, { show: seg(t, 6.5, 7.2) * (1 - seg(t, 26.4, 27)), temp: K(t, [7, 0.5], [16, 0.97]), st: K(t, [13, 1], [18.5, 2]) });
};
// ---------- 4. Yükseliş ve yoğuşma ----------
const toz = (x, y, s, t, i) => at(x, y, s, sin(t * 2 + i) * 0.4, () => { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; line([[cos(a) * 14, sin(a) * 14], [cos(a + 0.2) * (25 + 3 * sin(t * 9 + k)), sin(a + 0.2) * 25]], '#b98a5a', 4); } circ(0, 0, 18, '#d9ab78'); at(0, -1, 0.45, 0, () => face(t, { seed: i, gap: 15 })); });
S1.s4 = t => {
  const alt = K(t, [0, 0], [4, 500], [24, 4600], [32, 5000]), h = S(alt, 0, 4600);
  rect(lin(0, 0, 0, H, mix('#4db2f5', '#2456b8', h), mix('#a8e4fc', '#5b9fe6', h), mix('#dff7ff', '#a9d4f7', h)));
  // aşağıda küçülen kıyı
  if (alt < 2600) at(960, 760 + alt * 0.42, 1, 0, () => { ell(0, 420, 1700, 560, 0, '#2f9fe0'); c.beginPath(); c.moveTo(300, -60); c.bezierCurveTo(500, 60, 380, 140, 700, 260); c.lineTo(1700, 300); c.lineTo(1500, 0); c.bezierCurveTo(1000, -130, 700, -140, 300, -60); fill('#8ed36b'); for (let i = 0; i < 9; i++) agac(620 + i * 95, 40 + (i % 3) * 50, 0.45, t, i); });
  for (let i = 0; i < 15; i++) { const d = 0.35 + 0.65 * rnd(i), y = -300 - i * 330 * d + alt * d; kbulut(mod(rnd(i * 5) * 2200 + t * 14, 2300) - 200, y, 0.5 + d * 0.9, t, i, 0.55 + 0.4 * d); }
  ucurtma(330 + sin(t * 0.9) * 90, -160 + alt * 0.62, 1.15, t); { const kx = 330 + sin(t * 0.9) * 90, ky = -160 + alt * 0.62; curve(kx - 20, ky + 60, kx - 200, ky + 500, kx - 100, ky + 1300, 'rgba(255,255,255,.8)', 3); }
  balon(1480, -900 + alt * 0.72, 1.15, t);
  marti(lerp(2200, -300, seg(t, 3, 9.5)), 420 + sin(t * 1.5) * 40, 1.15, t, { dir: -1, mood: t > 4.8 && t < 7.6 ? 'wow' : '', rot: 0 });
  marti(lerp(-300, 2300, seg(t, 9, 17)), 760 + sin(t * 1.5) * 40, 0.8, t + 1, {});
  const vap = 1 - S(t, 23, 25.2), cold = S(t, 17, 20), ga = S(t, 25.5, 30.5);
  // bulut etraflarında oluşur
  if (ga > 0) { for (let i = 0; i < 34; i++) { const a = rnd(i) * TAU, r = (1 - ga) * (500 + 500 * rnd(i * 2)); const x = 960 + (rnd(i * 3) - 0.5) * 700 + cos(a) * r, y = 700 + (rnd(i * 4) - 0.5) * 130 + sin(a) * r; circ(x, y, (40 + 50 * rnd(i * 6)) * back(ga), 'rgba(255,255,255,.8)'); } alpha(S(t, 27.5, 31), () => bulut(960, 700, 1.7, t, { mood: 'sleep' })); }
  const pos = [[960, 500], [480, 620], [1440, 600], [700, 700], [1220, 720]], tints = [0, 1, 2, 3, 4];
  [3, 4, 1, 2, 0].forEach(i => {
    const st = 23 + i * 0.7, v = i ? 1 - S(t, st, st + 2) : vap, sw = 1 - ga;
    const x = lerp(pos[i][0], 960 + [0, -230, 230, -120, 120][i], ga) + sin(t * 0.9 + i * 2) * 90 * sw, y = lerp(pos[i][1], [505, 570, 570, 545, 545][i], ga) + cos(t * 1.2 + i * 1.3) * 34 * sw + (t < 2 && i ? (1 - S(t, 0, 2)) * 300 : 0) - (t > 30 ? abs(sin(t * 6 + i)) * 24 : 0);
    const g0 = st - 1.6, near = S(t, g0 - 2, g0); // toz tanesi yaklaşır
    const mood = t > st + 0.6 ? (t > st + 2 ? 'laugh' : 'yay') : cold > 0.4 ? (near > 0.9 ? 'wow' : 'cold') : t < 3 ? 'wow' : (t > 4.8 && t < 7.4) ? 'laugh' : 'happy';
    damla(x + (cold > 0.4 && t < st ? sin(t * 40) * 3 : 0), y, i ? 1 : 1.35, t, { hero: !i, tint: tints[i], vap: v, mood, look: t < 9.5 && t > 3 ? [clamp((lerp(2200, -300, seg(t, 3, 9.5)) - x) / 300, -1, 1), -0.2] : t < 17 ? [0.8, -0.4] : near > 0 && t < st ? [0.8, 0] : [0, 0.2], arms: cold > 0.4 && t < g0 ? [0.55, 0.55] : t > st ? [0.9 + 0.1 * sin(t * 12), 0.9] : [0.6 + 0.4 * sin(t * 3 + i), 0.6 - 0.4 * sin(t * 3 + i)], rot: sin(t * 1.4 + i) * 0.1, wind: 0.15, seed: i + 0, legs: 1 });
    if (t > 17 && t < st + 0.8) { const s = i ? 0.8 : 1.15; alpha(1 - S(t, st, st + 0.8), () => toz(lerp(x + 420 * (i % 2 ? -1 : 1), x + (i % 2 ? -68 : 68) * s, near), lerp(y - 260, y + 4, near) + sin(t * 3 + i) * 5, s, t, i)); }
    if (t > st - 0.2 && t < st + 2) sparkle(x, y, 130, t, 9, i * 7, '#eaffff');
  });
  if (t > 15) for (let i = 0; i < 24; i++) alpha(S(t, 15, 18) * (1 - S(t, 28, 31)), () => circ(mod(rnd(i) * W + t * 22, W), mod(rnd(i * 3) * H + t * 30, H), 4 + 4 * rnd(i * 7), '#d9b98f'));
  buyutec(330, 260, 0.95, t, { show: seg(t, 15.5, 16.2) * (1 - seg(t, 28.4, 29)), temp: K(t, [16, 0.8], [23, 0.3]), st: K(t, [21, 2], [25, 1]) });
};
// ---------- 5. Bulut ve rüzgâr ----------
G.degirmen = (x, y, s, t, sp) => at(x, y, s, 0, () => { c.beginPath(); c.moveTo(-44, 0); c.lineTo(-28, -190); c.lineTo(28, -190); c.lineTo(44, 0); c.closePath(); fill(lin(-44, 0, 44, 0, '#fff7e4', '#e4cda6')); c.beginPath(); c.moveTo(-36, -186); c.quadraticCurveTo(0, -250, 36, -186); c.closePath(); fill('#e25c4a'); rr(-13, -44, 26, 46, [13, 13, 0, 0], '#8a5430'); circ(0, -110, 11, '#8fd0f0'); at(0, -196, 1, sp, () => { for (let i = 0; i < 4; i++) at(0, 0, 1, i * PI / 2, () => { line([[0, 0], [0, -150]], '#8a5430', 7); rr(4, -150, 36, 112, 4, '#fff'); stroke('#c9a878', 3); line([[4, -112], [40, -112]], '#c9a878', 3); line([[4, -76], [40, -76]], '#c9a878', 3); }); circ(0, 0, 11, '#e25c4a'); }); });
const rider = (t, cx, cy, s, sq, sel, o = {}) => sel.forEach(([i, dx, dy, sc]) => { const f = 5 + i * 0.35, b = abs(sin(t * f / 2 + i * 1.1)), land = max(0, 0.25 - b) * 0.9; damla(cx + dx * s, cy + dy * s - b * (o.jump ?? 90) * s, sc * s, t, { hero: !i, tint: i % 5, mood: o.mood || (i % 2 ? 'laugh' : 'yay'), sq: land, arms: [0.5 + 0.5 * b, 0.5 + 0.5 * b], rot: sin(t * 2 + i) * 0.1, wind: o.wind ?? 0.2, look: o.look || [0, 0] }); });
G.rider = rider;
S1.s5 = t => {
  const b = S(t, 9, 11), sx = t < 9 ? 0 : (t - 9) * (t - 9) * (t < 12 ? 55 : 0) + (t >= 12 ? 495 + (t - 12) * 330 : 0), gry = S(t, 19, 30), L = 1700;
  rect(lin(0, 0, 0, H, mix('#3fa4ee', '#5f83b8', gry), mix('#a5e2fb', '#a4c2dc', gry), mix('#e6f9ff', '#dbe4ea', gry)));
  gunes(1640 - sx * 0.02, 160, 0.8, t, { mood: 'happy', look: [-0.9, 0.5] });
  clouds(t, sx * 0.25, 8, 0.85, 60, 420, 6);
  hill(sx * 0.3, 760, 60, 1500, 2, '#9ad7b0', '#76bfa0', L * 0.55); 
  water(t, 860, 9, 600, 1, '#4fc0ee', '#1670be', { sx, foam: 'rgba(255,255,255,.4)' });
  hill(sx * 0.6, 850, 40, 1200, 5, '#8fd676', '#5fb465', L * 0.8);
  for (let i = 0; i < 9; i++) { const wx = L * 0.8 + 520 + i * 330, x = wx - sx * 0.6; if (x > -150 && x < W + 150) i % 4 === 2 ? degirmen(x, hillY(wx, 850, 40, 1200, 5) + 8, 0.85, t, t * 1.4 + b * max(0, t - 9) * 2.2) : agac(x, hillY(wx, 850, 40, 1200, 5) + 8, 0.7 + 0.2 * rnd(i), t, i, ['#58bb4b', '#7ccf4f', '#3fae6a'][i % 3]); }
  hill(sx, 975, 22, 900, 1, '#ffe2a0', '#f0c878', L, { drop: 160 }); hill(sx, 965, 22, 900, 1, '#a4e06a', '#56ad4c', L + 330, { drop: 90 });
  for (let i = 0; i < 26; i++) { const wx = L + 650 + i * 240, x = wx - sx, y = hillY(wx, 965, 22, 900, 1) + 12; if (x < -200 || x > W + 200) continue; const k = i % 6; k < 3 ? ev(x, y, 0.95 + 0.15 * rnd(i), t, ['#ffe3b0', '#ffd0d8', '#cfeaff', '#fff'][i % 4], ['#f2664f', '#5b8def', '#f29a2e', '#8a6fe0'][(i * 7) % 4], i) : k === 4 ? tavsan(x, y - 45, 0.6, t, { mood: 'yay', arms: [0.3, 0.8 + 0.2 * sin(t * 10)], look: [0, -1] }) : agac(x, y, 0.95, t, i, ['#58bb4b', '#ffb347', '#7ccf4f'][i % 3]); }
  // yeni su damlacıkları buluta katılır
  for (let i = 0; i < 12; i++) { const t0 = 12 + i * 1.25, q = seg(t, t0, t0 + 3); if (q > 0 && q < 1) damla(lerp(400 + rnd(i) * 1300, 960 + (rnd(i * 2) - 0.5) * 320, q), lerp(950, 470, q * q * 0.3 + q * 0.7), 0.5, t, { hero: false, tint: i % 5, vap: 1 - S(q, 0.6, 0.9), mood: 'yay', a: 1 - S(q, 0.92, 1), arms: [1, 1] }); }
  const s = K(t, [0, 1.55], [12, 1.45], [28, 1.85]), bx = 960 + b * sin(t * 1.3) * 40 + K(t, [0, 0], [9, 0], [10, 90], [12, 0]), by = 520 + sin(t * 1.5) * 14, wake = t > 2.4;
  const sel = [[1, -215, -118, 0.62], [2, 215, -118, 0.62], [3, -105, -150, 0.58], [4, 112, -150, 0.58], [0, 0, -175, 0.78]];
  rider(t, bx, by, s, 0, sel, { jump: t < 8.6 ? 85 : 22, wind: b > 0.2 ? 0.8 : 0.2, mood: t > 8.6 && t < 11 ? 'wow' : undefined, look: t > 7 && t < 11 ? [-1, 0] : undefined });
  bulut(bx, by, s, t, { dark: gry * 0.55, mood: !wake ? 'sleep' : t < 3.6 ? 'wow' : t > 8.8 && t < 10.5 ? 'wow' : t < 8 ? 'laugh' : gry > 0.75 ? 'sleepy' : 'happy', look: t < 7 ? [0, -0.9] : t < 11 ? [-1, 0] : [0.6, 0], sq: sin(t * 5) * 0.018 + pulse(t, 9.2, 10.4, 0.3) * 0.09, rot: b * 0.04 * sin(t * 2) });
  const rx = K(t, [6, -350], [8, 260], [24, 250], [28, -400]);
  ruzgar(rx, 480 + sin(t * 1.7) * 26, 1.15, t, { blow: t > 9 && t < 25 ? 0.75 + 0.25 * sin(t * 5) : S(t, 8, 9) });
  streaks(t, b * (1 - S(t, 26, 29)) * 0.9, 13, 200, 860, 4);
};

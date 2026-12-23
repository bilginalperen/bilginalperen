// Karakterler. Hepsi ~100 birimlik yerel uzayda çizilir, s ile ölçeklenir.
const INK = '#17325c';
const G = globalThis;
// ---------- ortak yüz ----------
G.face = (t, o = {}) => {
  const { mood = 'happy', look = [0, 0], gap = 19, es = 1, my = 20, ink = INK, cheek = '#ff8fa8', seed = 0, ms = 1, lash } = o;
  const bt = mod(t + seed * 1.37, 3.3 + rnd(seed) * 1.2), blink = bt < 0.16 ? abs(bt / 0.08 - 1) : 1;
  const closed = mood === 'laugh' || mood === 'sleep';
  for (const d of [-1, 1]) {
    const x = d * gap;
    ell(d * (gap + 14 * es), 13 * es, 8.5 * es, 5.5 * es, 0, rgba(cheek, mood === 'hot' ? 0.95 : 0.6));
    if (closed) {
      c.beginPath(); mood === 'laugh' ? c.arc(x, 3 * es, 8 * es, PI * 1.08, PI * 1.92) : c.arc(x, -2 * es, 8 * es, PI * 0.1, PI * 0.9); stroke(ink, 3.8 * es); continue;
    }
    const big = mood === 'wow' || mood === 'scared' ? 1.18 : 1, lid = (mood === 'hot' || mood === 'cold' || mood === 'sleepy') ? 0.62 : 1;
    const h = 14.5 * es * big * max(0.08, blink * lid), w = 11.5 * es * big;
    if (blink < 0.25) { line([[x - 9 * es, 0], [x + 9 * es, 0]], ink, 3.6 * es); continue; }
    c.save(); ell(x, 0, w, h, 0, '#fff'); stroke(ink, 2.2 * es); ell(x, 0, w, h, 0); c.clip();
    const pr = (mood === 'scared' ? 4.6 : 8.4) * es * big, px = x + clamp(look[0], -1, 1) * 4 * es, py = clamp(look[1], -1, 1) * 5 * es + (lid < 1 ? 1 : 0);
    circ(px, py, pr, ink); circ(px + 2.8 * es, py - 3.2 * es, pr * 0.36, '#fff'); circ(px - 2.6 * es, py + 3 * es, pr * 0.18, '#fff');
    c.restore();
    if (lash) for (const k of [0, 1]) line([[x + d * (w * 0.75 + k * 1.5), -h * (0.72 - k * 0.3)], [x + d * (w + 5 + k), -h * (1.02 - k * 0.42)]], ink, 2.4 * es);
    if (mood === 'scared' || mood === 'cold') curve(x - 9 * es, (-20 + d * -3) * es, x, -25 * es, x + 9 * es, (-20 + d * 3) * es, ink, 2.6 * es);
  }
  at(0, my, es * ms, 0, () => {
    if (mood === 'yay' || mood === 'laugh' || mood === 'hot') {
      const op = mood === 'hot' ? 0.75 + 0.15 * sin(t * 9) : 0.92 + 0.12 * sin(t * 16);
      c.save(); c.beginPath(); c.moveTo(-11, -3); c.quadraticCurveTo(0, -0.5, 11, -3); c.bezierCurveTo(11, 14 * op, -11, 14 * op, -11, -3); c.closePath(); fill('#8c1f3f'); c.clip(); ell(0, 9.5 * op, 8, 5, 0, '#ff7d8f'); c.restore();
      c.beginPath(); c.moveTo(-11, -3); c.quadraticCurveTo(0, -0.5, 11, -3); c.bezierCurveTo(11, 14 * op, -11, 14 * op, -11, -3); c.closePath(); stroke(ink, 2.2);
    } else if (mood === 'wow') { ell(0, 3, 5.5, 7.5 + sin(t * 8), 0, '#8c1f3f'); stroke(ink, 2.2); }
    else if (mood === 'sleep') ell(0, 2, 3.5 + sin(t * 2.2), 3.5 + sin(t * 2.2), 0, '#8c1f3f');
    else if (mood === 'cold' || mood === 'scared') { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(-10 + i * 20 / 12, 2 + sin(i * 1.6 + t * 26) * 2.2); stroke(ink, 2.8); }
    else if (mood === 'blow') { ell(0, 2, 5, 5, 0, '#8c1f3f'); stroke(ink, 2.4); }
    else if (mood === 'sad') { c.beginPath(); c.arc(0, 9, 8, PI * 1.15, PI * 1.85); stroke(ink, 3); }
    else { c.beginPath(); c.arc(0, -6, 11, PI * 0.15, PI * 0.85); stroke(ink, 3.2); }
  });
};
const dropPath = (tip, w = 1) => { c.beginPath(); c.moveTo(tip, -92); c.bezierCurveTo(tip * 0.4 + 9, -62, 50 * w, -38, 50 * w, 4); c.bezierCurveTo(50 * w, 34, 28 * w, 50, 0, 50); c.bezierCurveTo(-28 * w, 50, -50 * w, 34, -50 * w, 4); c.bezierCurveTo(-50 * w, -38, tip * 0.4 - 9, -62, tip, -92); c.closePath(); };
G.dropPath = dropPath;
// ---------- Damla ve arkadaşları ----------
// o: mood, look, rot, sq (ezilme), arms:[sol,sağ] (0 aşağı, 1 yukarı), walk, wind, vap 0..1, ice 0..1, hero, tint
const TINTS = [['#b8f1ff', '#2fa9f5', '#1267c9'], ['#c5fff0', '#2fcdb9', '#0e8c8c'], ['#dcd9ff', '#7c8cff', '#4a4fd0'], ['#d2f5ff', '#5cc3ff', '#2a7fd8'], ['#ffe0f6', '#d98cf0', '#8f4cc0']];
G.damla = (x, y, s, t, o = {}) => {
  const { mood = 'happy', look = [0, 0], rot = 0, sq = 0, arms = [0.25, 0.25], walk = 0, wind = 0.25, vap = 0, ice = 0, hero = true, tint = 0, seed = hero ? 0 : 3, heat = 0, a = 1, legs = 1, spin = 0 } = o;
  let [hi, md, dk] = TINTS[tint];
  if (heat) { hi = mix(hi, '#ffe3f0', heat); md = mix(md, '#ff86b4', heat * (hero ? 0.7 : 0.88)); dk = mix(dk, '#c23a8c', heat * (hero ? 0.7 : 0.85)); }
  const wa = clamp(1 - max(vap, ice) * 1.15), tip = sin(t * 3.1 + seed) * 7 - wind * 22;
  alpha(a, () => at(x, y, [s * (1 + sq), s * (1 - sq)], rot, () => {
    if (wa > 0) alpha(wa, () => {
      if (legs) for (const d of [-1, 1]) { // çizmeler
        const st = walk ? sin(t * walk + (d > 0 ? PI : 0)) : sin(t * 2 + d) * 0.12, fx = d * 18 + st * 14, fy = 68 - max(0, walk ? cos(t * walk + (d > 0 ? PI : 0)) : 0) * 12;
        curve(d * 16, 44, d * 18, 56, fx, fy - 4, dk, 9);
        if (hero) { at(fx, fy, 1, 0, () => { c.beginPath(); c.moveTo(-9, -12); c.lineTo(9, -12); c.lineTo(10, -2); c.quadraticCurveTo(d * 4 + 17, -1, d * 3 + 16, 8); c.lineTo(d * 3 - 14, 8); c.quadraticCurveTo(d * 3 - 15, -1, -9, -4); c.closePath(); fill('#ffc93c'); stroke('#c98500', 2.5); rr(-10, -14, 20, 5, 2.5, '#fff0b0'); }); }
        else ell(fx + d * 3, fy, 11, 7, 0, dk);
      }
      const arm = d => { const k = arms[d < 0 ? 0 : 1], an = lerp(PI * 0.36, -PI * 0.42, k), hx = d * (42 + cos(an) * 34), hy = 14 + sin(an) * 36; curve(d * 44, 14, d * (56 + 4 * cos(an)), 18 + sin(an) * 8, hx, hy, dk, 9); circ(hx, hy, 9, md); stroke(dk, 2.5); };
      arm(-1); arm(1);
      dropPath(tip); fill(lin(-30, -80, 30, 50, hi, md, mix(md, dk, 0.55))); stroke(dk, 4);
      c.save(); dropPath(tip); c.clip(); ell(-6, 60, 60, 26, 0, rgba(dk, 0.25)); ell(30, 10, 14, 34, -0.2, rgba('#ffffff', 0.12)); c.restore();
      ell(-24, -36, 6, 15, 0.5, rgba('#ffffff', 0.85)); circ(-34, -14, 4, rgba('#ffffff', 0.8));
    });
    if (vap > 0) alpha(clamp(vap * 1.15), () => { // su buharı: yarı saydam, dağılan pufçuklar
      glow(0, 0, 130, '#ffffff', 0.35);
      for (let i = 0; i < 5; i++) { const q = mod(t * 0.35 + i / 5, 1); ell(sin(t * 2.4 + i * 2 + q * 5) * 20 * (0.4 + q), 40 + q * 85, 26 * (1 - q) + 5, 19 * (1 - q) + 4, 0, rgba(hi, 0.5 * (1 - q))); }
      for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + t * 0.5, r = 34 + sin(t * 2.2 + i * 1.9) * 5; circ(cos(an) * r, sin(an) * r * 0.95 - 4, 26 + sin(t * 1.8 + i) * 4, rgba(i % 2 ? '#ffffff' : hi, 0.42)); }
      circ(0, -2, 46, rad(-12, -18, 70, 'rgba(255,255,255,.9)', rgba(hi, 0.65), rgba(md, 0.35)));
      curve(-2, -48, 14 + tip, -66, tip * 0.4, -80 + sin(t * 3) * 4, rgba('#ffffff', 0.75), 11);
      for (const d of [-1, 1]) { const k = arms[d < 0 ? 0 : 1]; circ(d * (62 + 4 * sin(t * 3 + d)), 16 - k * 44, 12, rgba('#ffffff', 0.75)); }
    });
    if (ice > 0) alpha(clamp(ice * 1.15), () => { // altı kollu kar tanesi
      glow(0, 0, 150, '#d8f3ff', 0.5); G.flake(0, 0, 1 + sin(t * 2) * 0.02, spin + sin(t * 0.8) * 0.12, seed + (hero ? 0 : tint * 2 + 1));
      c.beginPath(); for (let i = 0; i < 6; i++) { const an = i * PI / 3 + PI / 6; c.lineTo(cos(an) * 50, sin(an) * 50); } c.closePath();
      fill(lin(-40, -50, 40, 50, '#ffffff', '#d3f1ff', '#93d3f9')); stroke('#5aa9e0', 4); line([[-28, -30], [-12, -38]], '#fff', 6);
    });
    at(0, vap > 0.5 ? -6 : 0, 1, 0, () => face(t, { mood, look, seed, lash: hero, ink: vap > 0.5 ? '#2b5d92' : INK }));
    if (hero) { // turuncu atkı: her hâlde aynı kişi olduğunu gösterir
      const f = [], wv = i => sin(t * 7 - i * 0.9) * (2 + i * 1.5);
      for (let i = 0; i <= 6; i++) f.push([34 + i * (5 + 9 * abs(wind)) * (wind < 0 ? 0.2 : 1) - (wind < 0 ? i * 14 * -wind : 0), 38 + i * (9 - 8 * min(1, abs(wind))) + wv(i)]);
      line(f, '#c9402a', 17); line(f, '#ff6b45', 12);
      c.beginPath(); c.moveTo(-43, 29); c.quadraticCurveTo(0, 52, 43, 29); stroke('#c9402a', 17); c.beginPath(); c.moveTo(-43, 29); c.quadraticCurveTo(0, 52, 43, 29); stroke('#ff6b45', 12);
      for (const p of [-0.6, -0.2, 0.2, 0.6]) { const xx = p * 43, yy = 40.5 - 11.5 * p * p; line([[xx - 2, yy - 4], [xx + 2, yy + 4]], '#ffd9a0', 4); }
      circ(35, 36, 9, '#ff6b45'); stroke('#c9402a', 2.5);
    }
  }));
};
G.flake = (x, y, s, rot, seed, col = '#e9f9ff', edge = '#6bb7e8') => at(x, y, s, rot, () => {
  const b1 = 0.45 + 0.2 * rnd(seed + 1), b2 = 0.7 + 0.12 * rnd(seed + 2), l1 = 16 + 14 * rnd(seed + 3), l2 = 10 + 9 * rnd(seed + 4), dot = rnd(seed + 5) > 0.5;
  for (const [cl, w] of [[edge, 13], [col, 7]]) for (let i = 0; i < 6; i++) {
    const a = i * PI / 3, p = (r, o) => [cos(a) * r - sin(a) * o, sin(a) * r + cos(a) * o], R = 96;
    line([[0, 0], p(R, 0)], cl, w);
    for (const d of [-1, 1]) { line([p(R * b1 + 8, 0), p(R * b1 + 8 + l1 * 0.6, d * l1)], cl, w * 0.85); line([p(R * b2, 0), p(R * b2 + l2 * 0.6, d * l2)], cl, w * 0.8); }
    if (dot) circ(...p(R, 0), w * 0.8, cl);
  }
});
// ---------- Güneş ----------
G.gunes = (x, y, s, t, o = {}) => {
  const { mood = 'happy', look = [0, 0], power = 0.3, arms } = o;
  glow(x, y, s * (260 + power * 160 + sin(t * 3) * 10), '#fff2a8', 0.75);
  at(x, y, s, 0, () => {
    for (const [n, r0, r1, col, sp] of [[12, 78, 128, '#ff9d2e', 0.25], [12, 74, 112, '#ffd23f', -0.18]]) for (let i = 0; i < n; i++) at(0, 0, 1, i / n * TAU + t * sp + (sp < 0 ? 0.26 : 0), () => { const L = r1 + (sin(t * 4 + i * 2) * 6 + power * 22); c.beginPath(); c.moveTo(r0 - 20, -19); c.quadraticCurveTo(L * 0.85, -10, L, 0); c.quadraticCurveTo(L * 0.85, 10, r0 - 20, 19); c.closePath(); fill(col); });
    if (arms) for (const d of [-1, 1]) { const k = arms[d < 0 ? 0 : 1], hx = d * (108 + 20 * cos(k * 2)), hy = 20 - k * 110; curve(d * 70, 20, d * 118, 30, hx, hy, '#f0801a', 14); circ(hx, hy, 17, '#ffd23f'); stroke('#f0801a', 4); }
    circ(0, 0, 82, rad(-24, -30, 125, '#fff7b8', '#ffd93b', '#ffae1f')); stroke('#f58f14', 5);
    ell(-34, -48, 20, 9, -0.6, 'rgba(255,255,255,.65)');
    at(0, -4, 1.45, 0, () => face(t, { mood, look, seed: 7, ink: '#6b2e08', cheek: '#ff7a4d' }));
  });
};
// ---------- Bulut ----------
G.puff = (t, o = {}) => {
  const { col = '#ffffff', shade = '#bcd9f2', n = 9, w = 170, h = 70, seed = 0, wob = 1 } = o, L = [];
  for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1; L.push([p * w, -Math.sqrt(1 - p * p * 0.85) * h * (0.75 + 0.45 * rnd(seed + i)) + sin(t * 1.6 + i * 1.7) * 4 * wob, h * (0.72 + 0.36 * rnd(seed + i * 3)) * (1 - 0.35 * abs(p))]); }
  L.forEach(p => circ(p[0], p[1] + 9, p[2] + 2, shade)); ell(0, 12, w * 1.1, h * 0.72, 0, shade);
  const g = lin(0, -h * 1.7, 0, h * 0.7, col, col, mix(col, shade, 0.75)); L.forEach(p => circ(p[0], p[1], p[2], g)); ell(0, 0, w * 1.07, h * 0.66, 0, g);
};
G.bulut = (x, y, s, t, o = {}) => {
  const { dark = 0, mood = 'happy', look = [0, 0], sq = 0, rot = 0, ms = 1, w = 180 } = o;
  at(x, y, [s * (1 + sq), s * (1 - sq)], rot, () => {
    puff(t, { col: mix('#ffffff', '#7f8fb0', dark), shade: mix('#b9d8f3', '#4e5d85', dark), w, h: 82, seed: 4 });
    at(0, -22, 1.5, 0, () => face(t, { mood, look, seed: 11, cheek: '#ff9db8', ms, gap: 24 }));
  });
};
G.kbulut = (x, y, s, t, seed, a = 1, col = '#ffffff', shade = '#d2e8f8') => alpha(a, () => at(x, y, s, 0, () => puff(t, { col, shade, seed, n: 7, w: 120, h: 50, wob: 0.6 })));
// ---------- Rüzgâr ----------
G.ruzgar = (x, y, s, t, o = {}) => {
  const { blow = 0, a = 1 } = o;
  alpha(a, () => at(x, y, [s * (1 + 0.06 * sin(t * 3) - blow * 0.05), s * (1 + blow * 0.07)], 0, () => {
    for (let i = 0; i < 4; i++) { c.beginPath(); const y0 = -46 + i * 36; for (let k = 0; k <= 14; k++) { const u = k / 14; c.lineTo(-60 - u * (150 + 30 * rnd(i)), y0 + sin(u * 7 - t * 6 + i) * 16 * u); } stroke(i % 2 ? '#c5b8ff' : '#a7d8ff', 20 - i * 2); }
    circ(0, 0, 90, rad(-25, -35, 135, '#ffffff', '#d9e4ff', '#a9b6f5')); stroke('#8793dc', 5);
    c.beginPath(); for (let k = 0; k <= 26; k++) { const u = k / 26, an = u * 8 + t, r = 30 * (1 - u) + 2; c.lineTo(-8 + cos(an) * r, -98 + sin(an) * r * 0.8); } stroke('#a9b6f5', 14);
    ell(48, 22, 26 + blow * 10, 22 + blow * 10, 0, rgba('#ff9db8', 0.45));
    at(24, -10, 1.45, 0, () => face(t, { mood: blow > 0.3 ? 'blow' : 'happy', look: [1, 0], seed: 13, ms: 1.4, cheek: '#ff9db8' }));
  }));
};
G.streaks = (t, a, n = 14, y0 = 150, y1 = 900, seed = 0) => alpha(a, () => { for (let i = 0; i < n; i++) { const p = mod(t * (0.45 + 0.4 * rnd(seed + i)) + rnd(seed + i * 3), 1), x = -500 + p * (W + 1000), y = lerp(y0, y1, rnd(seed + i * 7)), L = 260 + 200 * rnd(i); c.beginPath(); for (let k = 0; k <= 16; k++) c.lineTo(x + k / 16 * L, y + sin(k / 16 * 5 + i + t * 2) * 14); stroke('rgba(255,255,255,.55)', 5 + 5 * rnd(i * 2)); if (i % 3 === 0) { c.beginPath(); for (let k = 0; k <= 18; k++) { const an = k / 18 * 5 - PI / 2, r = 30 * (1 - k / 22); c.lineTo(x + L + sin(an + PI / 2) * r, y + sin(5 + i + t * 2) * 14 - 30 + cos(an + PI / 2) * r); } stroke('rgba(255,255,255,.55)', 6); } } });
// ---------- Hayvanlar ----------
G.balik = (x, y, s, t, o = {}) => {
  const { dir = 1, rot = 0, col = '#ff8a2b', col2 = '#ffffff', dk = '#c9540c', mood = 'happy', sp = 9, stripe = true } = o;
  at(x, y, [s * dir, s], rot * dir, () => {
    const w = sin(t * sp);
    at(-52, 0, [1 - 0.22 * abs(w), 1], w * 0.25, () => { c.beginPath(); c.moveTo(6, 0); c.bezierCurveTo(-20, -44, -52, -44, -44, -26); c.bezierCurveTo(-36, -10, -36, 10, -44, 26); c.bezierCurveTo(-52, 44, -20, 44, 6, 0); fill(col); stroke(dk, 4); });
    c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(0, -72 + w * 4, 28, -34); fill(col); stroke(dk, 4);
    ell(0, 0, 62, 42, 0, lin(0, -42, 0, 42, mix(col, '#ffffff', 0.25), col, mix(col, dk, 0.4))); 
    if (stripe) { c.save(); ell(0, 0, 62, 42); c.clip(); c.beginPath(); c.moveTo(6, -50); c.quadraticCurveTo(20, 0, 6, 50); stroke(col2, 17); c.beginPath(); c.moveTo(-34, -50); c.quadraticCurveTo(-24, 0, -34, 50); stroke(col2, 12); c.restore(); }
    ell(0, 0, 62, 42); stroke(dk, 4);
    at(-6, 12, 1, 0.5 + w * 0.4, () => { ell(-10, 4, 18, 10, 0.3, col); stroke(dk, 3.5); });
    circ(36, -8, 13, '#fff'); stroke(INK, 2.5); circ(39.5, -7, 7.5, INK); circ(42, -10, 2.8, '#fff');
    if (mood === 'yay') { c.beginPath(); c.arc(45, 12, 9, 0, PI); c.closePath(); fill('#8c1f3f'); stroke(INK, 2.5); } else { c.beginPath(); c.arc(47, 9, 9, PI * 0.3, PI * 0.95); stroke(INK, 3); }
    ell(26, 13, 7, 4.5, 0, 'rgba(255,90,110,.55)');
  });
};
G.minik = (x, y, s, t, col, dir, i) => at(x, y, [s * dir, s], sin(t * 3 + i) * 0.12, () => { const w = sin(t * 12 + i); c.beginPath(); c.moveTo(-18, 0); c.lineTo(-38, -14 + w * 5); c.lineTo(-38, 14 + w * 5); c.closePath(); fill(mix(col, '#1a2a6a', 0.25)); ell(0, 0, 24, 14, 0, col); ell(0, -4, 16, 5, 0, 'rgba(255,255,255,.35)'); circ(13, -3, 4.5, '#fff'); circ(14.5, -3, 2.6, INK); });
G.denizanasi = (x, y, s, t, col = '#ff9de0') => { const p = sin(t * 2.4); at(x, y + p * 14, s, sin(t) * 0.08, () => { for (let i = 0; i < 6; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(-38 + i * 15 + sin(k * 0.6 - t * 4 + i) * 7, k * 11); stroke(rgba(mix(col, '#ffffff', i % 2 * 0.4), 0.75), 7); } at(0, 0, [1 - p * 0.08, 1 + p * 0.1], 0, () => { c.beginPath(); c.moveTo(-60, 10); c.bezierCurveTo(-64, -72, 64, -72, 60, 10); c.quadraticCurveTo(45, 24, 30, 10); c.quadraticCurveTo(15, 24, 0, 10); c.quadraticCurveTo(-15, 24, -30, 10); c.quadraticCurveTo(-45, 24, -60, 10); fill(lin(0, -60, 0, 20, mix(col, '#ffffff', 0.55), rgba(col, 0.9))); stroke(mix(col, '#7a2a90', 0.4), 3.5); at(0, -14, 0.8, 0, () => face(t, { seed: 5 + x * 0 })); }); }); };
G.kaplumbaga = (x, y, s, t, dir = 1) => at(x, y, [s * dir, s], sin(t * 1.2) * 0.07, () => { const w = sin(t * 2.4); at(38, 18, 1, 0.6 + w * 0.6, () => { ell(18, 16, 40, 14, 0.7, '#5fc27a'); stroke('#2d7c4c', 4); }); at(-48, 20, 1, 0.8 - w * 0.4, () => { ell(0, 12, 24, 11, 0.7, '#5fc27a'); stroke('#2d7c4c', 4); }); ell(92, -14, 32, 27, 0, '#7bd891'); stroke('#2d7c4c', 4); c.beginPath(); c.moveTo(-82, 16); c.bezierCurveTo(-72, -72, 62, -76, 76, 14); c.quadraticCurveTo(0, 36, -82, 16); fill(lin(0, -60, 0, 30, '#e8b04f', '#b8702c')); stroke('#7a4316', 4.5); for (const [a, b, r] of [[-38, -14, 15], [0, -28, 18], [38, -12, 15]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + cos(i * PI / 3) * r, b + sin(i * PI / 3) * r * 0.85); c.closePath(); fill('#8f5320'); } circ(101, -20, 9.5, '#fff'); stroke(INK, 2.5); circ(103.5, -19, 5.5, INK); circ(105, -21, 2, '#fff'); c.beginPath(); c.arc(106, -8, 9, PI * 0.2, PI * 0.9); stroke(INK, 3); });
G.yengec = (x, y, s, t, up = 0) => at(x + sin(t * 1.5) * 30, y - abs(sin(t * 6)) * 5, s, sin(t * 6) * 0.05, () => { for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) curve(d * 36, 14, d * (62 + i * 4), -2 + i * 12, d * (64 + i * 3), 28 + i * 6 + sin(t * 12 + i * 2) * 4, '#c93636', 7); const hy = -30 - up * 26 + sin(t * 5 + d) * 6; curve(d * 44, 0, d * 78, -4, d * 70, hy, '#c93636', 9); at(d * 70, hy - 12, 1, d * 0.2, () => { const o = 0.25 + 0.25 * sin(t * 9 + d); c.beginPath(); c.moveTo(0, 6); c.arc(0, 0, 21, -PI / 2 + o, -PI / 2 - o + TAU); c.closePath(); fill('#ff5d50'); stroke('#c93636', 4); }); line([[d * 15, -20], [d * 17, -40]], '#c93636', 6); } ell(0, 6, 54, 34, 0, lin(0, -28, 0, 40, '#ff8a75', '#f04a42')); stroke('#c93636', 4); for (const d of [-1, 1]) { circ(d * 17, -44, 11, '#fff'); stroke(INK, 2.5); circ(d * 17 + 1, -43, 6, INK); circ(d * 17 + 3, -46, 2, '#fff'); } c.beginPath(); c.arc(0, 6, 14, PI * 0.12, PI * 0.88); stroke(INK, 3.5); });
G.yunus = (x, y, s, rot, t) => at(x, y, s, rot, () => { at(-104, 6, 1, sin(t * 10) * 0.35, () => { c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(-26, -40, -48, -34); c.quadraticCurveTo(-30, 0, -44, 32); c.quadraticCurveTo(-22, 32, 12, 8); fill('#4b86d8'); }); c.beginPath(); c.moveTo(-20, -40); c.quadraticCurveTo(-34, -84, -56, -86); c.quadraticCurveTo(-58, -50, -56, -30); fill('#4b86d8'); c.beginPath(); c.moveTo(-112, 6); c.bezierCurveTo(-60, -66, 60, -66, 88, -18); c.quadraticCurveTo(128, -16, 132, -4); c.quadraticCurveTo(116, 10, 88, 8); c.bezierCurveTo(50, 44, -40, 38, -112, 6); fill(lin(0, -50, 0, 36, '#77b4f5', '#4b86d8')); c.beginPath(); c.moveTo(108, 8); c.bezierCurveTo(50, 44, -40, 38, -90, 14); c.bezierCurveTo(-20, 14, 40, 14, 108, 6); fill('#e8f5ff'); at(10, 22, 1, 0.5 + sin(t * 6) * 0.2, () => ell(-8, 18, 13, 30, 0.5, '#4b86d8')); circ(66, -16, 8, INK); circ(68.5, -19, 2.8, '#fff'); curve(84, 2, 98, 6, 122, -2, INK, 3); ell(56, 2, 9, 5, 0, 'rgba(255,120,150,.5)'); });
G.marti = (x, y, s, t, o = {}) => { const { dir = 1, mood, rot = 0, sp = 6 } = o, w = sin(t * sp); at(x, y - w * 10, [s * dir, s], rot, () => { c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(-22, -54 * w - 14, -74, -72 * w); c.quadraticCurveTo(-44, -14 * w + 6, -26, 4); fill('#c9d8e8'); c.beginPath(); c.moveTo(-44, 4); c.lineTo(-76, -4); c.lineTo(-72, 14); c.closePath(); fill('#fff'); ell(0, 0, 50, 24, -0.08, lin(0, -22, 0, 24, '#ffffff', '#dbe8f5')); circ(44, -14, 21, '#fff'); c.beginPath(); c.moveTo(60, -20); c.lineTo(88, -10 + (mood === 'wow' ? -6 : 0)); c.lineTo(60, -6); c.closePath(); fill('#ffb02e'); if (mood === 'wow') { c.beginPath(); c.moveTo(58, -6); c.lineTo(82, 6); c.lineTo(56, 2); c.closePath(); fill('#f08a1c'); circ(49, -18, 9, '#fff'); stroke(INK, 2.5); circ(50, -18, 4, INK); } else { circ(49, -18, 5.2, INK); circ(51, -20, 1.8, '#fff'); } c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(-6, -64 * w - 16, -58, -96 * w); c.quadraticCurveTo(-34, -20 * w + 8, -20, 8); fill('#eef5fb'); stroke('#b5c8dc', 3); }); };
G.kurbaga = (x, y, s, t, o = {}) => { const { mood = 'happy', jump = 0, look = [0, 0], dry = 0 } = o, g = mix('#6fd14e', '#b5b56a', dry), d = mix('#2f8f35', '#7c7a3c', dry); at(x, y, [s * (1 - jump * 0.12), s * (1 + jump * 0.16)], 0, () => { for (const k of [-1, 1]) { if (jump > 0.1) curve(k * 34, 24, k * 60, 44, k * 46, 78, d, 14); else { ell(k * 46, 26, 24, 20, k * 0.5, g); stroke(d, 4); } ell(k * 42, (jump > 0.1 ? 82 : 46), 22, 8, 0, g); stroke(d, 3); circ(k * 27, -42, 21, g); stroke(d, 4); } ell(0, 10, 56, 44, 0, lin(0, -34, 0, 54, mix(g, '#ffffff', 0.25), g)); stroke(d, 4); ell(0, 26, 36, 24, 0, rgba('#f4ffd0', 0.75)); for (const k of [-1, 1]) circ(k * 27, -40, 17, g); at(0, -40, 1, 0, () => face(t, { mood, look, gap: 27, my: 40, ms: 1.7, seed: 21 })); }); };
G.tavsan = (x, y, s, t, o = {}) => { const { mood = 'happy', arms = [0.2, 0.2], look = [0, 0], col = '#ffffff', dk = '#b9a9c9', ear = 0 } = o; at(x, y, s, 0, () => { for (const d of [-1, 1]) at(d * 18, -62, 1, d * (0.16 + ear) + sin(t * 2.3 + d) * 0.06, () => { ell(0, -36, 14, 42, 0, col); stroke(dk, 4); ell(0, -34, 7, 30, 0, '#ffc2d4'); }); ell(0, 44, 40, 40, 0, col); stroke(dk, 4); for (const d of [-1, 1]) { ell(d * 24, 80, 20, 10, 0, col); stroke(dk, 4); const k = arms[d < 0 ? 0 : 1]; curve(d * 30, 30, d * 52, 34, d * 56, 48 - k * 80, dk, 20); curve(d * 30, 30, d * 52, 34, d * 56, 48 - k * 80, col, 13); } ell(0, -24, 48, 42, 0, lin(0, -66, 0, 20, '#ffffff', col, '#efe6f5')); stroke(dk, 4); at(0, -26, 1, 0, () => { face(t, { mood, look, seed: 31 }); ell(0, 10, 5, 3.6, 0, '#ff7d9c'); }); }); };
G.ordek = (x, y, s, t, o = {}) => { const { col = '#ffffff', dir = 1, dk = '#c3cfde', baby } = o; at(x, y + sin(t * 2.4 + x * 0.01) * 5, [s * dir, s], sin(t * 2 + x * 0.01) * 0.05, () => { c.beginPath(); c.moveTo(-66, -26); c.quadraticCurveTo(-52, 0, -30, -8); c.quadraticCurveTo(20, -20, 34, -8); c.quadraticCurveTo(66, 26, 20, 32); c.lineTo(-24, 32); c.quadraticCurveTo(-62, 26, -66, -26); fill(col); stroke(dk, 4); circ(36, -38, baby ? 29 : 25, col); stroke(dk, 4); ell(33, -18, 17, 14, 0, col); c.beginPath(); c.moveTo(56, -42); c.quadraticCurveTo(84, -40 + sin(t * 9) * 2, 84, -32); c.quadraticCurveTo(70, -24, 56, -28); c.closePath(); fill('#ff9f1c'); circ(43, -44, 6, INK); circ(45, -46, 2.2, '#fff'); at(-12, 4, 1, sin(t * 3) * 0.1, () => { ell(0, 0, 27, 15, 0.1, mix(col, dk, 0.3)); }); }); };
G.kelebek = (x, y, s, t, col, i = 0) => at(x, y, s, sin(t * 2 + i) * 0.3, () => { const w = 0.35 + 0.65 * abs(sin(t * 9 + i)); for (const d of [-1, 1]) { ell(d * 17 * w, -10, 17 * w, 18, d * 0.4, col); ell(d * 13 * w, 12, 12 * w, 12, 0, mix(col, '#ffffff', 0.4)); circ(d * 17 * w, -10, 5 * w, '#fff'); } rr(-3, -16, 6, 34, 3, INK); });
// ---------- Bitki ve manzara ----------
// b: 0 solgun -> 1 açmış
G.cicek = (x, y, s, t, b, col, i = 0, o = {}) => { const sway = sin(t * 1.7 + i) * 7 * (0.4 + b), h = lerp(95, 165, b) * (o.h || 1), dr = 1 - b, hx = sway + dr * 52, hy = -h + dr * 34, st = mix('#a89a4e', '#3fae49', b); at(x, y, s, 0, () => { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(0, -h * 0.5, sway * 0.4, -h * 1.02, hx, hy); stroke(mix(st, '#1d5c2c', 0.25), 11); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(0, -h * 0.5, sway * 0.4, -h * 1.02, hx, hy); stroke(st, 7); for (const d of [-1, 1]) at(0, -h * 0.32, 1, d * lerp(1.0, 0.15, b) + (d < 0 ? PI : 0), () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26, -20, 54, 0); c.quadraticCurveTo(26, 14, 0, 0); fill(st); }); at(hx, hy, 1, dr * 1.9 + sin(t * 2.2 + i) * 0.08 * b, () => { const n = 8, L = lerp(17, 37, back(b)), cl = mix('#b99a7e', col, b); for (let k = 0; k < n; k++) at(0, 0, 1, k / n * TAU, () => { ell(L * 0.85, 0, L * 0.72, lerp(6, 16, b), 0, cl); stroke(mix(cl, '#5a1c50', 0.22), 2); }); circ(0, 0, 25, rad(-6, -8, 34, '#fff1a3', '#ffc62e')); stroke('#dd8a15', 2.5); if (!o.plain) at(0, -2, 0.66, -dr * 1.9 * 0.5, () => face(t, { mood: b > 0.8 ? 'laugh' : b > 0.3 ? 'wow' : 'sad', seed: 40 + i, gap: 14, ink: '#6b2e08' })); }); }); };
G.cam_agaci = (x, y, s, t, i = 0, snow = 0, col = '#2f9e6b') => at(x, y, s, sin(t * 1.1 + i) * 0.025, () => { rr(-9, -24, 18, 34, 4, '#8a5430'); for (let k = 0; k < 3; k++) { const yy = -20 - k * 44, w = 66 - k * 15; const tri = () => { c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(-w * 0.35, yy - 24, 0, yy - 78); c.quadraticCurveTo(w * 0.35, yy - 24, w, yy); c.quadraticCurveTo(w * 0.5, yy + 13, 0, yy + 9); c.quadraticCurveTo(-w * 0.5, yy + 13, -w, yy); c.closePath(); }; tri(); fill(lin(-w, 0, w, 0, mix(col, '#ffffff', 0.16), mix(col, '#0b3b4a', 0.28))); if (snow) { c.save(); tri(); c.clip(); c.beginPath(); c.moveTo(-w, yy - 14); c.quadraticCurveTo(-w * 0.3, yy - 34, -4, yy - 34); c.quadraticCurveTo(w * 0.3, yy - 34, w, yy - 14); c.lineTo(0, yy - 90); fill(rgba('#ffffff', snow)); c.restore(); } } });
G.agac = (x, y, s, t, i = 0, col = '#58bb4b') => at(x, y, s, 0, () => { c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(-6, -40, -10, -80); c.lineTo(10, -80); c.quadraticCurveTo(6, -40, 14, 8); fill('#94603a'); at(0, -70, 1, sin(t * 1.2 + i) * 0.04, () => { const d = mix(col, '#0d4a4a', 0.28); for (const [a, b, r] of [[-38, -16, 38], [38, -16, 38], [0, -52, 50], [0, -8, 42]]) circ(a, b + 6, r, d); for (const [a, b, r] of [[-38, -20, 36], [38, -20, 36], [0, -56, 48], [0, -14, 38]]) circ(a, b, r, col); circ(-18, -70, 20, rgba('#ffffff', 0.18)); }); });
G.ev = (x, y, s, t, wall, roof, i = 0) => at(x, y, s, 0, () => { rr(26, -158, 22, 50, 3, '#b0604a'); for (let k = 0; k < 3; k++) { const q = mod(t * 0.35 + k / 3 + i * 0.2, 1); circ(37 + q * 44 + sin(q * 6) * 6, -168 - q * 80, 9 + q * 16, `rgba(255,255,255,${0.6 * (1 - q)})`); } rr(-62, -92, 124, 94, 6, wall); c.beginPath(); c.moveTo(-82, -86); c.lineTo(0, -160); c.lineTo(82, -86); c.closePath(); fill(roof); rr(-14, -48, 28, 50, [14, 14, 0, 0], '#8a5430'); circ(8, -22, 3, '#ffd23f'); for (const d of [-1, 1]) { rr(d * 40 - 14, -72, 28, 26, 5, '#fff6c9'); line([[d * 40, -72], [d * 40, -46]], wall, 4); } });
G.balon = (x, y, s, t) => at(x, y + sin(t * 1.1) * 12, s, sin(t * 0.8) * 0.05, () => { const cs = ['#ff5d6c', '#ffd23f', '#38c6d9', '#ff9d2e', '#9a7bff']; for (const d of [-1, 1]) line([[d * 62, 108], [d * 30, 196]], '#8a5430', 4); c.save(); c.beginPath(); c.moveTo(-40, 130); c.bezierCurveTo(-170, 20, -150, -150, 0, -150); c.bezierCurveTo(150, -150, 170, 20, 40, 130); c.closePath(); c.clip(); for (let k = 4; k >= 0; k--) { ell(0, -10, 28 + k * 33, 165, 0, cs[k]); } ell(-62, -70, 22, 54, 0.4, 'rgba(255,255,255,.3)'); c.restore(); tavsan(0, 178, 0.62, t, { mood: 'yay', arms: [0.4 + 0.5 * abs(sin(t * 5)), 0.9 + 0.1 * sin(t * 12)], look: o_look(-1, 0.3) }); rr(-42, 190, 84, 58, [6, 6, 18, 18], '#c98a4b'); for (let k = 0; k < 3; k++) line([[-40, 204 + k * 15], [40, 204 + k * 15]], '#a66a30', 3); rr(-47, 184, 94, 12, 6, '#e6ab67'); });
G.o_look = (a, b) => [a, b];
G.ucurtma = (x, y, s, t) => at(x, y, s, 0.4 + sin(t * 2.2) * 0.18, () => { for (let k = 0; k < 6; k++) { const yy = 74 + k * 26, xx = sin(t * 5 - k * 0.7) * (6 + k * 3); at(xx, yy, 1, sin(t * 5 - k) * 0.4, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(-15, -9); c.lineTo(-15, 9); c.moveTo(0, 0); c.lineTo(15, -9); c.lineTo(15, 9); fill(['#ff5d6c', '#ffd23f', '#38c6d9'][k % 3]); }); } for (const [p, cl] of [[[[0, -80], [54, -10], [0, 0]], '#ff5d6c'], [[[0, -80], [-54, -10], [0, 0]], '#ffd23f'], [[[54, -10], [0, 72], [0, 0]], '#38c6d9'], [[[-54, -10], [0, 72], [0, 0]], '#9a7bff']]) { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); fill(cl); } at(0, -14, 0.8, 0, () => face(t, { mood: 'yay', seed: 50, gap: 17 })); });
// ---------- Büyüteç + termometre: hâl değişiminde taneciklerin hareketi ----------
// st: 0 buz, 1 sıvı, 2 gaz ; temp 0..1
const HC = (() => { const p = [], q3 = Math.sqrt(3); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const d of [0, 1]) { const x = q3 * (i + j / 2), y = 1.5 * j + d; p.push([x, y - 1 + 0.0]); } const cx = 0, cy = 0.0; return p.map(a => [a[0] + q3 / 2 * 0, a[1] + 1]).map(a => [a[0] - q3 / 2, a[1] - 0.5 - 0.5]).filter(a => Math.hypot(a[0], a[1]) < 2.7).slice(0, 24); })();
G.buyutec = (x, y, s, t, o) => {
  const { st = 1, temp = 0.5, show = 1 } = o; if (show <= 0) return;
  at(x, y, s * back(show), (1 - show) * -0.6, () => {
    at(0, 0, 1, 0.75, () => { rr(128, -17, 104, 34, 17, '#ffb02e'); stroke('#c9780a', 5); });
    circ(0, 0, 134, '#ffb02e'); circ(0, 0, 120, rad(-30, -40, 190, mix('#ffffff', '#fff3d0', temp), mix('#cdeeff', '#ffe0b8', temp), mix('#8fd0f7', '#ffb98f', temp)));
    stroke('#c9780a', 5); c.save(); circ(0, 0, 118); c.clip();
    HC.forEach((h, i) => {
      const r = rnd(i + 1), r2 = rnd(i * 3 + 2);
      const ice = [h[0] * 36 + sin(t * 22 + i * 4) * 1.4, h[1] * 36 + cos(t * 25 + i * 3) * 1.4];
      const row = floor(i / 6), col = i % 6;
      const liq = [-82 + col * 33 + (row % 2) * 9 + sin(t * 2.6 + i * 2.1) * 13, 88 - row * 31 + cos(t * 3.1 + i * 1.3) * 11];
      const tri = u => abs(mod(u, 2) - 1) * 2 - 1, gas = [tri(t * (0.9 + r * 0.9) + r2 * 30) * 88, tri(t * (0.8 + r2 * 1.0) + r * 40) * 88];
      const p = st < 1 ? [lerp(ice[0], liq[0], sm(st)), lerp(ice[1], liq[1], sm(st))] : [lerp(liq[0], gas[0], sm(st - 1)), lerp(liq[1], gas[1], sm(st - 1))];
      at(p[0], p[1], 1, st < 0.5 ? i % 2 * PI : t * (0.7 + st) * (r > 0.5 ? 1 : -1) + i, () => { for (const d of [-1, 1]) { circ(d * 11, 9, 7.5, '#fff'); stroke('#7fa8cc', 2); } circ(0, 0, 13, rad(-4, -5, 18, '#ff9d94', '#f0453f')); });
    });
    c.restore(); c.beginPath(); c.arc(0, 0, 104, PI * 1.08, PI * 1.42); stroke('rgba(255,255,255,.75)', 10);
    at(-190, 0, 1, 0, () => { // termometre
      const col = temp > 0.5 ? mix('#ffb02e', '#ff3b30', (temp - 0.5) * 2) : mix('#2f8bff', '#2fd0c8', temp * 2);
      rr(-26, -130, 52, 220, 26, '#fff'); stroke('#5677a5', 5); circ(0, 98, 42, '#fff'); stroke('#5677a5', 5); rr(-23, 40, 46, 40, 0, '#fff');
      rr(-10, 80 - 180 * temp - 14, 20, 180 * temp + 40, 10, col); circ(0, 98, 29, col); circ(-9, 88, 8, 'rgba(255,255,255,.6)');
      for (let k = 0; k < 6; k++) line([[14, 50 - k * 30], [24, 50 - k * 30]], '#5677a5', 4);
      at(0, -168, 1, 0, () => temp > 0.5 ? at(0, 0, 0.26, t * 0.6, () => { for (let k = 0; k < 8; k++) at(0, 0, 1, k * PI / 4, () => rr(70, -11, 42, 22, 11, '#ff9d2e')); circ(0, 0, 58, '#ffd23f'); }) : flake(0, 0, 0.32, t * 0.6, 2, '#ffffff', '#3f93dc'));
    });
  });
};

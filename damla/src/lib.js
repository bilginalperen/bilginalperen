// Ortak matematik ve çizim yardımcıları. Her şey zamanın saf fonksiyonudur: aynı t => aynı kare.
const G = globalThis;
G.W = 1920; G.H = 1080; G.TAU = Math.PI * 2;
G.c = null;
G.setCtx = x => { G.c = x; };
G.sin = Math.sin; G.cos = Math.cos; G.abs = Math.abs; G.min = Math.min; G.max = Math.max; G.floor = Math.floor; G.PI = Math.PI;
G.clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
G.lerp = (a, b, p) => a + (b - a) * p;
G.sm = p => { p = clamp(p); return p * p * (3 - 2 * p); };
G.seg = (t, a, b) => clamp((t - a) / (b - a));
G.S = (t, a, b) => sm(seg(t, a, b));
G.pulse = (t, a, b, f = 0.4) => S(t, a, a + f) * (1 - S(t, b - f, b));
G.back = p => { p = clamp(p); const k = 1.9; return 1 + (k + 1) * Math.pow(p - 1, 3) + k * Math.pow(p - 1, 2); };
G.elastic = p => p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -9 * p) * sin((p * 9 - 0.75) * TAU / 3) + 1;
G.rnd = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
G.mod = (a, n) => ((a % n) + n) % n;
// anahtar kare: K(t, [t0,v0],[t1,v1]...) yumuşak geçişli
G.K = (t, ...k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], sm((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
// geçiş noktalarında durmayan eğri (Catmull-Rom) - yüzme/uçma yolları için
G.path = (t, k) => {
  const n = k.length;
  if (t <= k[0][0]) return [k[0][1], k[0][2]];
  if (t >= k[n - 1][0]) return [k[n - 1][1], k[n - 1][2]];
  let i = 0; while (t >= k[i + 1][0]) i++;
  const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]);
  const f = d => {
    const p1 = k[i][d], p2 = k[i + 1][d], dt = k[i + 1][0] - k[i][0];
    const m1 = i > 0 ? (p2 - k[i - 1][d]) / (k[i + 1][0] - k[i - 1][0]) * dt : 0;
    const m2 = i < n - 2 ? (k[i + 2][d] - p1) / (k[i + 2][0] - k[i][0]) * dt : 0;
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
  };
  return [f(1), f(2)];
};
const hexc = {};
const parse = h => hexc[h] || (hexc[h] = h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).slice(0, 3).map(Number));
G.mix = (a, b, p) => { a = parse(a); b = parse(b); p = clamp(p); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], p)).toString(16).padStart(2, '0')).join(''); };
G.rgba = (h, a) => { const p = parse(h); return `rgba(${p[0]},${p[1]},${p[2]},${clamp(a)})`; };
G.lin = (x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; };
G.rad = (x, y, r, ...st) => { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; };
G.at = (x, y, s, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); f(); c.restore(); };
G.fill = s => { c.fillStyle = s; c.fill(); };
G.stroke = (s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
G.circ = (x, y, r, f) => { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); if (f) fill(f); };
G.ell = (x, y, a, b, r, f) => { c.beginPath(); c.ellipse(x, y, max(0, a), max(0, b), r || 0, 0, TAU); if (f) fill(f); };
G.rr = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) fill(f); };
G.line = (pts, col, w) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); stroke(col, w); };
G.curve = (x0, y0, x1, y1, x2, y2, col, w) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); stroke(col, w); };
G.alpha = (a, f) => { if (a <= 0.003) return; const o = c.globalAlpha; c.globalAlpha = o * clamp(a); f(); c.globalAlpha = o; };
G.rect = f => { c.fillStyle = f; c.fillRect(-10, -10, W + 20, H + 20); };
G.glow = (x, y, r, col, a = 1) => { circ(x, y, r, rad(x, y, r, rgba(col, a), rgba(col, a * 0.35), rgba(col, 0))); };
G.cam = (x, y, z, r, f) => { c.save(); c.translate(W / 2, H / 2); c.rotate(r || 0); c.scale(z, z); c.translate(-x, -y); f(); c.restore(); };
G.star4 = (x, y, r, col, rot = 0) => at(x, y, r, rot, () => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? 0.28 : 1; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); fill(col); });
// patlayan parçacıklar
G.burst = (x, y, age, n, o = {}) => {
  const { sp = 420, g = 900, life = 0.9, col = ['#bff0ff', '#6fd0ff', '#fff'], r = 12, a0 = -PI, a1 = 0, seed = 1, star } = o;
  if (age < 0 || age > life * 1.2) return;
  for (let i = 0; i < n; i++) {
    const a = lerp(a0, a1, rnd(seed + i * 3.1)), v = sp * (0.4 + 0.8 * rnd(seed + i * 7.7)), l = life * (0.6 + 0.6 * rnd(seed + i)), q = age / l;
    if (q >= 1) continue;
    const px = x + cos(a) * v * age, py = y + sin(a) * v * age + g * age * age / 2, rr_ = r * (0.4 + 0.8 * rnd(seed + i * 1.7)) * (1 - q * q);
    star ? star4(px, py, rr_ * 1.8, col[i % col.length], age * 3 + i) : circ(px, py, rr_, col[i % col.length]);
  }
};
G.sparkle = (x, y, R, t, n, seed = 5, col = '#fff') => { for (let i = 0; i < n; i++) { const ph = t * 0.9 + rnd(seed + i), k = floor(ph), q = ph - k, a = rnd(seed + i * 9 + k * 3.3) * TAU, d = R * Math.sqrt(rnd(seed + i * 5 + k * 1.3)); star4(x + cos(a) * d, y + sin(a) * d, 16 * sin(q * PI), col, q * 1.5); } };
G.waveY = (x, t, base, amp, len, sp) => base + sin(x / len * TAU + t * sp) * amp + sin(x / len * TAU * 0.43 - t * sp * 0.7 + 1.3) * amp * 0.6;
G.water = (t, base, amp, len, sp, top, bot, o = {}) => {
  const yb = max(H + 60, o.bottom || 0);
  c.beginPath(); c.moveTo(-40, yb);
  for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, waveY(x + (o.sx || 0), t, base, amp, len, sp));
  c.lineTo(W + 40, yb); c.closePath(); fill(lin(0, base - amp, 0, o.bottom || H, top, bot));
  if (o.foam) { c.beginPath(); for (let x = -40; x <= W + 40; x += 20) { const y = waveY(x + (o.sx || 0), t, base, amp, len, sp) + 3; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } stroke(o.foam, o.fw || 6); }
};

// Zaman çizelgesi: sahneler ve geçişler
const s1 = require('./scenes1'), s2 = require('./scenes2');
const T = require('./timeline.json');
const fn = { ...s1, ...s2 };
let acc = 0; const L = T.scenes.map(s => { const o = { ...s, start: acc }; acc += s.dur; return o; });
exports.DUR = acc; exports.L = L;
const TR = 0.9; // geçiş süresinin yarısından fazlası her iki yana taşar
const reset = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); };
const draw = (s, t) => { c.save(); fn[s.id](t - s.start); c.restore(); };
exports.frame = t => {
  reset(); let i = L.findIndex(s => t < s.start + s.dur); if (i < 0) i = L.length - 1;
  const s = L[i], n = L[i + 1], toEnd = s.start + s.dur - t, fromStart = t - s.start;
  if (n && s.tr === 'drop' && toEnd < TR) { // damla biçimli açılış
    draw(s, t); const p = 1 - toEnd / TR; c.save(); at(W / 2, H / 2 + 60, 0.01 + p * p * 30, 0, () => dropPath(0)); c.clip(); draw(n, t); c.restore();
    at(W / 2, H / 2 + 60, 0.01 + p * p * 30, 0, () => { dropPath(0); stroke('#ffffff', 5 * (1 - p * 0.6)); }); return;
  }
  draw(s, t);
  const cover = (k, col, up) => { // k -1..1 : pufçuklar ekranı süpürür (0 = tamamen kapalı)
    const o = k * 1; c.save(); up ? c.translate(0, -o * 1750) : c.translate(o * 2600, 0);
    c.fillStyle = col[0]; up ? c.fillRect(-20, -160, W + 40, H + 320) : c.fillRect(-160, -20, W + 320, H + 40);
    for (let j = 0; j < 40; j++) { const u = mod(rnd(j) + t * (0.5 + 0.5 * rnd(j * 3)), 1); circ(rnd(j * 5) * W + sin(t * 4 + j) * 30, H * 1.2 - u * H * 1.4, 26 + 70 * rnd(j * 7), rgba(col[1], 0.85)); }
    for (const q of [1, 0]) for (let j = 0; j < 13; j++) for (const e of [-1, 1]) { const r = (q ? 105 : 140) + 40 * rnd(j + e), z = up ? [j / 12 * W, H / 2 + e * (H / 2 + 130 + q * 95)] : [W / 2 + e * (W / 2 + 130 + q * 95), j / 12 * H]; circ(z[0], z[1], r, col[q]); }
    c.restore();
  };
  const st = { cloud: [['#ffffff', '#e3f2fd'], 0], bubble: [['#8fe3f7', '#c9f6ff'], 1], snow: [['#f4fbff', '#cfe9fb'], 1], dark: [['#6c7ba0', '#8d9cc0'], 0] };
  const pv = L[i - 1];
  if (n && st[s.tr] && toEnd < TR) cover(-toEnd / TR, ...st[s.tr]);
  if (pv && st[pv.tr] && fromStart < TR) cover(fromStart / TR, ...st[pv.tr]);
  if (i === 0 && t < 0.8) { c.fillStyle = `rgba(10,14,40,${1 - t / 0.8})`; c.fillRect(0, 0, W, H); }
};

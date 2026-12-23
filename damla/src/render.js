// node src/render.js                -> tüm film (paralel) -> build/video.mp4
// node src/render.js sheet          -> karakter sayfası
// node src/render.js stills a,b,c   -> verilen saniyelerden küçük kontrol karesi sayfası
const { createCanvas } = require('@napi-rs/canvas');
const { spawn, fork, execFileSync } = require('child_process');
const fs = require('fs'), P = require('path'), os = require('os');
require('./lib'); require('./chars');
const B = P.join(__dirname, '../build'); fs.mkdirSync(B, { recursive: true });
const FPS = 30, a = process.argv.slice(2);
const cv = createCanvas(W, H); setCtx(cv.getContext('2d'));
(async () => {
  if (a[0] === 'sheet') {
    rect('#8fd3f5'); const t = 1.2;
    ['happy', 'yay', 'laugh', 'wow', 'hot', 'cold', 'sleep', 'scared'].forEach((m, i) => damla(120 + i * 200, 150, 1.1, t, { mood: m, heat: m === 'hot' ? 1 : 0, arms: [i / 8, 1 - i / 8] }));
    damla(140, 420, 1.3, t, { vap: 1, mood: 'wow' }); damla(400, 420, 1.2, t, { ice: 1, mood: 'happy' }); damla(620, 400, 1, t, { hero: false, tint: 1 }); damla(760, 400, 1, t, { hero: false, tint: 2, mood: 'yay' }); damla(920, 400, 1, t, { hero: false, tint: 4, vap: 1 }); damla(1100, 400, 1, t, { hero: false, tint: 1, ice: 1 });
    gunes(1400, 420, 1, t, { arms: [1, 0.4] }); ruzgar(1740, 420, 0.9, t, { blow: 1 }); bulut(250, 720, 0.9, t, {}); bulut(650, 720, 0.9, t, { dark: 1, mood: 'sad' });
    balik(930, 640, 1, t); kaplumbaga(1160, 660, 1, t); denizanasi(1370, 620, 1, t); yengec(1560, 700, 1, t); yunus(1760, 660, 1, -0.3, t);
    marti(110, 940, 1, t); kurbaga(270, 960, 0.9, t); tavsan(420, 960, 0.9, t); ordek(570, 980, 0.9, t); kelebek(680, 940, 1, t, '#ff7ac0'); cicek(760, 1040, 1, t, 0, '#ff6fae'); cicek(900, 1040, 1, t, 1, '#ff6fae'); cam_agaci(1010, 1040, 1, t, 0, 1); agac(1130, 1040, 1, t); ev(1270, 1040, 0.8, t, '#ffe3b0', '#f2664f'); ucurtma(1400, 900, 0.8, t); balon(1540, 900, 0.6, t); buyutec(1800, 940, 0.6, t, { st: 0, temp: 0.2 });
    fs.writeFileSync(P.join(B, 'sheet.png'), await cv.encode('png')); return;
  }
  const { frame, DUR } = require('./film');
  if (a[0] === 'stills') {
    const ts = a[1].split(',').map(Number), n = +(a[3] || 3), w = Math.floor(1920 / n), h = Math.round(w * 9 / 16), out = createCanvas(w * n, h * Math.ceil(ts.length / n)), o = out.getContext('2d');
    ts.forEach((t, i) => { frame(t); o.drawImage(cv, (i % n) * w, Math.floor(i / n) * h, w - 4, h - 4); });
    fs.writeFileSync(P.join(B, a[2] || 'stills.png'), await out.encode('png')); return;
  }
  if (a[0] === 'part') {
    const [, i, f0, f1] = a.map(Number);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-an', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', P.join(B, `p${String(i).padStart(3, '0')}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) { frame(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); return;
  }
  const N = Math.round(DUR * FPS), CH = 150, jobs = []; for (let i = 0, f = 0; f < N; i++, f += CH) jobs.push([i, f, Math.min(N, f + CH)]);
  const names = jobs.map(j => `p${String(j[0]).padStart(3, '0')}.mp4`), only = a[0] === 'range' ? a[1].split(',').map(r => r.split('-').map(x => +x * FPS)) : [[0, N]]; // range 10-20,50-60
  const todo = jobs.filter(j => only.some(r => j[2] > r[0] && j[1] < r[1])); let done = 0; const T0 = Date.now(), tot = todo.length;
  await Promise.all(Array.from({ length: os.cpus().length }, async () => { let j; while ((j = todo.shift())) { await new Promise((ok, no) => fork(__filename, ['part', ...j.map(String)]).on('exit', x => x ? no(new Error('part ' + j)) : ok())); done++; console.log(`${done}/${tot} ${((Date.now() - T0) / 1000) | 0}s`); } }));
  fs.writeFileSync(P.join(B, 'list.txt'), names.map(n => `file '${n}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', P.join(B, 'list.txt'), '-c', 'copy', P.join(B, 'video.mp4')]);
})();

// Kurgu: output/video.mp4 + audio/* + altyazılar -> output/son-cicek.mp4 ve .srt
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); process.chdir(root);
// [kayıttaki başlangıç, bitiş, filmdeki an, altyazı parçaları [metin, kayıttaki an]]
const L = [
  [.05, 2.68, .9, [['Çorum, yıl 2184.', .15]]],
  [2.72, 5.84, 3.9, [['Bu küçük kurye,', 2.8], ['şehrin en değerli paketini taşıyor.', 3.76]]],
  [6.28, 8.0, 7.2, [['Ama peşinde birileri var.', 6.32]]],
  [8.16, 9.78, 9.4, [['Kaç ufaklık, kaç!', 8.24]]],
  [9.86, 11.62, 17.1, [['Şehir bitti, kanyon başladı.', 9.92]]],
  [11.71, 13.3, 19.7, [['Dayan, az kaldı!', 11.76]]],
  [13.92, 17.1, 24.9, [['Üç bin yıllık aslanlar,', 13.97], ['kapıda onu bekliyordu.', 15.44]]],
  [17.22, 18.95, 28.6, [['Paketin içinde ne mi vardı?', 17.28]]],
  [19.0, 21.2, 30.6, [['Dünyanın son nohut çiçeği.', 19.04]]],
  [21.36, 23.36, 33.3, [['E, ne sandın?', 21.44], ['Burası Çorum.', 22.48]]],
];
const subs = []; for (const [a, b, at, p] of L) p.forEach(([tx, s], i) => subs.push([at + s - a - .05, i + 1 < p.length ? at + p[i + 1][1] - a - .08 : at + b - a + .15, tx]));
const tc = s => { const m = Math.round(s * 1000); return `00:00:${String(Math.floor(m / 1000)).padStart(2, '0')},${String(m % 1000).padStart(3, '0')}`; };
fs.writeFileSync('output/son-cicek.tr.srt', subs.map((s, i) => `${i + 1}\n${tc(s[0])} --> ${tc(s[1])}\n${s[2]}\n`).join('\n'));
fs.mkdirSync('output/subs', { recursive: true }); const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 300 } });
const f = n => fs.readFileSync(`node_modules/@fontsource/oswald/files/oswald-${n}-600-normal.woff2`).toString('base64');
await pg.setContent(`<style>@font-face{font-family:O;src:url(data:font/woff2;base64,${f('latin-ext')});unicode-range:U+0100-02FF}@font-face{font-family:O;src:url(data:font/woff2;base64,${f('latin')});unicode-range:U+0000-00FF,U+0131}body{margin:0;height:300px;display:flex;align-items:center;justify-content:center;background:transparent}p{font:600 66px/1.2 O;color:#fff;text-align:center;max-width:860px;margin:0;text-wrap:balance;text-shadow:0 0 14px rgba(0,0,0,.75),0 3px 6px rgba(0,0,0,.8)}</style><p></p>`);
for (let i = 0; i < subs.length; i++) { await pg.evaluate(async t => { document.querySelector('p').textContent = t; await document.fonts.ready; }, subs[i][2]); await pg.screenshot({ path: `output/subs/${i}.png`, omitBackground: true }); } await b.close();
const inp = ['-i', 'output/video.mp4', '-i', 'audio/anlatim.mp3', '-i', 'audio/whoosh.mp3', '-i', 'audio/boom.mp3', '-i', 'audio/cicek.mp3', '-i', 'audio/muzik.mp3', '-i', 'audio/final-muzik.mp3']; subs.forEach((_, i) => inp.push('-i', `output/subs/${i}.png`));
const d = s => `adelay=${Math.round(s * 1000)}:all=1`, F = 'aformat=sample_rates=48000:channel_layouts=stereo', g = [];
g.push(`[1:a]${F},asplit=${L.length}${L.map((_, i) => `[n${i}]`).join('')}`);
L.forEach(([a, e, at], i) => g.push(`[n${i}]atrim=${a}:${e},asetpts=PTS-STARTPTS,volume=${{ 2: 2.3, 5: 1.25, 6: 1.35 }[i] || 1},afade=t=in:d=0.02,afade=t=out:st=${(e - a - .05).toFixed(3)}:d=0.05,${d(at)}[v${i}]`));
g.push(`${L.map((_, i) => `[v${i}]`).join('')}amix=inputs=${L.length}:normalize=0,highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.6,apad,atrim=0:36,asplit[vo][sc]`);
g.push(`[2:a]${F},asplit=3[w0][w1][w2]`, `[w0]volume=.35,${d(5.6)}[s0]`, `[w1]volume=.5,${d(10.6)}[s1]`, `[w2]volume=.45,${d(15.2)}[s2]`);
g.push(`[3:a]${F},asplit[b0][b1]`, `[b0]volume=1.0,${d(21.1)}[s3]`, `[b1]lowpass=f=300,volume=.14,afade=t=out:st=2:d=1.5,atrim=0:3.5,${d(26.2)}[s4]`, `[4:a]${F},volume=.6,${d(28.9)}[s5]`);
g.push(`anoisesrc=color=pink:amplitude=.05:duration=20:sample_rate=48000,highpass=f=700,${F},afade=t=in:d=1,afade=t=out:st=17:d=3[s6]`);
// Müzik: gizemli giriş (0.9-7.35) + kovalamaca zirvesi (22.20-41, son vuruş patlamaya denk gelir) + bağlamalı final
g.push(`[5:a]${F},asplit[ma][mb]`, `[ma]atrim=0.9:7.5,asetpts=PTS-STARTPTS,volume=1.7,afade=t=in:d=0.4,afade=t=out:st=6.42:d=0.15[m0]`, `[mb]atrim=22.2:41,asetpts=PTS-STARTPTS,volume=.62,afade=t=in:d=0.03,${d(6.45)}[m1]`,
  `[6:a]${F},volume=1.5,afade=t=in:d=0.6,${d(22.6)}[m2]`, `[m0][m1][m2]amix=inputs=3:normalize=0,afade=t=out:st=34.6:d=1.4,apad,atrim=0:36[m]`, `[m][sc]sidechaincompress=threshold=.03:ratio=5:attack=30:release=350[md]`);
const S = [0, 1, 2, 3, 4, 5, 6].map(i => `[s${i}]`).join('');
if (process.argv[2] === 'stems') { // yalnızca denge kontrolü: anlatım ve zemin ayrı ayrı
  g.push(`[md]${S}amix=inputs=8:normalize=0,atrim=0:36[bed]`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inp, '-filter_complex', g.join(';'), '-map', '[vo]', 'output/t/vo.wav', '-map', '[bed]', 'output/t/bed.wav'], { stdio: 'inherit' }); process.exit(0);
}
g.push(`[vo][md]${[0, 1, 2, 3, 4, 5, 6].map(i => `[s${i}]`).join('')}amix=inputs=9:normalize=0,atrim=0:36,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st=35.3:d=0.7[a]`);
let v = '0:v'; subs.forEach(([s, e], i) => { g.push(`[${v}][${7 + i}:v]overlay=0:1330:enable='between(t,${s.toFixed(3)},${e.toFixed(3)})'[o${i}]`); v = `o${i}`; });
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inp, '-filter_complex', g.join(';'), '-map', `[${v}]`, '-map', '[a]', '-t', '36', '-c:v', 'libx264', '-crf', '22', '-preset', 'fast', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'output/son-cicek.mp4'], { stdio: 'inherit' });

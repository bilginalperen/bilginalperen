// Motion Canvas projesini başsız (headless) Chromium ile render eder.
// Kullanım: node scripts/render.mjs [final|preview] [fps]
//  final   -> output/project.mp4 (FFmpeg, 1920x1080, 30 fps, sesli)
//  preview -> output/frames/*.png (düşük fps kontrol kareleri)
import {spawn} from 'node:child_process';
import {writeFileSync, readdirSync, statSync, mkdirSync, rmSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execSync} from 'node:child_process';
const require = createRequire(import.meta.url);
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require(execSync('npm root -g').toString().trim() + '/playwright');
}
const {chromium} = pw;

const mode = process.argv[2] ?? 'final';
const fps = Number(process.argv[3] ?? (mode === 'final' ? 30 : 1));
const PORT = 9123;

const exporter =
  mode === 'final'
    ? {name: '@motion-canvas/ffmpeg', options: {fastStart: true, includeAudio: true}}
    : {name: '@motion-canvas/core/image-sequence', options: {fileType: 'image/jpeg', quality: 80, groupByScene: false}};

writeFileSync(
  'src/project.meta',
  JSON.stringify(
    {
      version: 0,
      shared: {background: 'rgb(245,241,234)', range: [0, null], size: {x: 1920, y: 1080}, audioOffset: 0},
      preview: {fps: 30, resolutionScale: 1},
      rendering: {fps, resolutionScale: 1, colorSpace: 'srgb', exporter},
    },
    null,
    2,
  ) + '\n',
);
if (mode !== 'final' && existsSync('output/frames')) rmSync('output/frames', {recursive: true});
mkdirSync('output', {recursive: true});

const vite = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {stdio: ['ignore', 'pipe', 'pipe']});
vite.stdout.on('data', d => process.stdout.write('[vite] ' + d));
vite.stderr.on('data', d => process.stderr.write('[vite] ' + d));
await new Promise(r => setTimeout(r, 4000));

const browser = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
const page = await browser.newPage({viewport: {width: 1600, height: 1000}});
page.on('console', m => {
  const t = m.text();
  if (/error|warn/i.test(m.type()) || /render/i.test(t)) console.log('[page]', m.type(), t);
});
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${PORT}/`, {waitUntil: 'networkidle'});
await page.waitForTimeout(3000);

// "Video Settings" sekmesini aç ve Render düğmesine bas
const btn = page.getByRole('button', {name: /^render$/i}).first();
if (!(await btn.isVisible())) {
  await page.locator('button[title="Video Settings"]').first().click();
  await page.waitForTimeout(800);
}
await btn.click();
console.log('Render başlatıldı:', mode, fps, 'fps');

const start = Date.now();
// Render bitene kadar düğmenin tekrar "Render" olmasını bekle
await page.waitForTimeout(3000);
for (;;) {
  const label = (await page.getByRole('button', {name: /^(render|abort)$/i}).first().textContent())?.trim();
  if (/render/i.test(label ?? '')) break;
  await page.waitForTimeout(5000);
  process.stdout.write(`\r… ${Math.round((Date.now() - start) / 1000)} sn`);
}
console.log(`\nBitti: ${Math.round((Date.now() - start) / 1000)} sn`);
await page.waitForTimeout(3000);
await browser.close();
vite.kill('SIGTERM');
process.exit(0);

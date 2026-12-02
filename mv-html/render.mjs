// 用法：
//   node render.mjs still  <out_dir> <秒1> <秒2> ...   [--scale=0.6667] [--guides] [--png]
//   node render.mjs video  <out.mp4> <起始秒> <結束秒> [--scale=] [--workers=4] [--samples=N] [--audio]
// 逐格以 Playwright(Chromium) 擷取 canvas，再以 FFmpeg 封裝並接上 song.mp3。
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), mode = args.shift();
const flag = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const has = k => args.includes('--' + k);
const pos = args.filter(a => !a.startsWith('--'));
const scale = +flag('scale', 0.6667), FPS = 24;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: Math.round(1920 * scale), height: Math.round(1080 * scale) } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto('file://' + path.join(dir, 'index.html') + '?scale=' + scale);
  await page.waitForFunction('window.READY === true', null, { timeout: 60000 });
  if (has('guides')) await page.evaluate('window.GUIDES = true');
  return page;
}
const launchOpts = { args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'] };

if (mode === 'still') {
  const out = pos.shift(); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(launchOpts), page = await openPage(browser);
  for (const t of pos.map(Number)) {
    const b64 = await page.evaluate(([t, png]) => png ? window.framePNG(t) : window.frameJPEG(t, { q: .95 }), [t, has('png') || true]);
    fs.writeFileSync(path.join(out, `t${t.toFixed(2).padStart(7, "0")}${has('guides') ? '_guides' : ''}.png`), Buffer.from(b64, 'base64'));
    console.log('still', t);
  }
  await browser.close();
} else if (mode === 'video') {
  const out = path.resolve(pos[0]), t0 = +pos[1], t1 = +pos[2], workers = +flag('workers', 4), samples = flag('samples', null);
  const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS), total = f1 - f0, per = Math.ceil(total / workers);
  const tmp = path.join(dir, '.chunks'); fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch(launchOpts), parts = [];
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const a = f0 + w * per, b = Math.min(f1, a + per); if (a >= b) return;
    const part = path.join(tmp, `part${w}.mp4`); parts[w] = part;
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    const page = await openPage(browser);
    for (let f = a; f < b; f++) {
      const b64 = await page.evaluate(([t, s]) => window.frameJPEG(t, s ? { samples: +s, q: .95 } : { q: .95 }), [f / FPS, samples]);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - a) % 24 === 0) console.log(`worker${w} ${f - a}/${b - a}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  await browser.close();
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  const ffArgs = ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list];
  if (has('audio')) ffArgs.push('-ss', String(t0), '-t', String(t1 - t0), '-i', path.join(dir, 'song.mp3'), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest');
  ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', flag('crf', '20'), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
  await new Promise((r, j) => spawn('ffmpeg', ffArgs, { stdio: 'inherit' }).on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
  console.log('done', out);
}

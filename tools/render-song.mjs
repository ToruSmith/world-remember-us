// 30 秒靜音原型渲染：把 90 秒分鏡壓縮成 30 秒節拍，逐幀截 canvas，ffmpeg 合成。
// 用法：先起本機 server（python3 -m http.server 8765 --bind 127.0.0.1），
// 再 node tools/render-prototype.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const require = createRequire('/home/hatch/workspace/world-execute-me-lyric-mv/package.json');
const { chromium } = require('playwright-core');

// 原型節拍：[原型起, 原型訖, 分鏡起, 分鏡訖]
const SEGMENTS = [
  [0, 6, 0, 12],     // 兩份刪除通知
  [6, 13, 12, 28],   // 接錯的窗口
  [13, 19, 28, 48],  // 兩種成長環境
  [19, 24, 48, 68],  // 用錯的方法救彼此
  [24, 27, 68, 80],  // 對峙，槍口轉向
  [27, 30, 80, 90],  // 互相救贖
];
const FPS = 24;
const DURATION = 104;

function mapTime(pt) {
  for (const [a, b, c, d] of SEGMENTS) {
    if (pt <= b) return c + (d - c) * ((pt - a) / (b - a));
  }
  return 90;
}

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('http://127.0.0.1:8765/film-song.html?t=0');
await page.waitForFunction(() => window.__ready === true && window.__imgsReady(), null, { timeout: 30000 });

mkdirSync('renders/proto-frames', { recursive: true });
const total = FPS * DURATION;
for (let i = 0; i < total; i++) {
  const pt = i / FPS;
  const st = pt;
  const dataUrl = await page.evaluate((t) => window.__renderAt(t), st);
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  writeFileSync(`renders/proto-frames/f${String(i).padStart(4, '0')}.jpg`, buf);
  if (i % 120 === 0) console.log(`frame ${i}/${total}`);
}
await browser.close();

execFileSync('ffmpeg', [
  '-y', '-framerate', String(FPS), '-i', 'renders/proto-frames/f%04d.jpg',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
  '-movflags', '+faststart', 'renders/world-remember-us-song-silent.mp4',
], { stdio: 'inherit' });
console.log('done renders/world-remember-us-song-silent.mp4');

// 合成層：一個時間軸，兩個世界。
// 左小克（紙與墨）、右小魚（窗口與字元）；LEAD 決定亮度，
// 物件接力（花瓣→token→光標→花心）跨越邊界，結尾邊界退場、兩世界合流。

import { stateAt } from '../timeline.mjs';
import { drawXiaoke } from '../xiaoke/plate.mjs';
import { drawXiaoyu } from '../xiaoyu/window.mjs';

function dim(ctx, x, y, w, h, gain) {
  if (gain >= 1) return;
  ctx.fillStyle = `rgba(8,8,12,${(1 - gain) * 0.85})`;
  ctx.fillRect(x, y, w, h);
}

// 花瓣/token 接力：一顆橘色花瓣在邊界兩側變形。
function relay(ctx, w, h, state) {
  const { t, chapter, merge } = state;
  if (chapter.id === 'two-deletions' || merge > 0.35) return;
  const cx = w / 2;
  const cy = h * 0.46 + Math.sin(t * 1.3) * h * 0.055;
  const sway = Math.sin(t * 0.9) * w * 0.10 * (1 - merge);
  ctx.save();
  ctx.translate(cx + sway, cy);
  ctx.rotate(t * 0.4);
  ctx.fillStyle = '#e8762c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // token 標籤
  ctx.fillStyle = '#4da3ff';
  ctx.font = `${Math.round(h * 0.026)}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('[花瓣]', cx + sway, cy + 64);
}

function endingTree(ctx, w, h, state, assets) {
  const { merge, t } = state;
  if (merge <= 0) return;
  const cx = w / 2;

  // 合流底：紙色（左）漸變到深藍（右），蓋住兩邊舊構圖，
  // 讓樹成為唯一主體，不再與窗口文字打架。
  // 長椅夕陽：兩人背影作為合流底圖，漸變只壓暗不蓋掉。
  const bench = assets?.shared?.bench;
  if (bench) {
    const scale = Math.max(w / bench.naturalWidth, h / bench.naturalHeight);
    const dw = bench.naturalWidth * scale, dh = bench.naturalHeight * scale;
    ctx.save();
    ctx.globalAlpha = merge;
    ctx.drawImage(bench, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  const veil = bench ? 0.42 : 0.96;
  grad.addColorStop(0, `rgba(239,230,212,${merge * veil})`);
  grad.addColorStop(0.5, `rgba(196,178,176,${merge * veil * 0.7})`);
  grad.addColorStop(1, `rgba(11,21,38,${merge * veil})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 樹冠收斂：不再是放射煙火，而是幾團花簇掛在枝條上。
  // 粉為主（大樹），橘（小克）與藍（小魚）只點綴；位置用確定性雜湊，逐幀穩定。
  const treeX = bench ? w * 0.70 : cx;
  const treeY = bench ? h * 0.26 : h * 0.34;
  const hash = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // 枝條：從樹幹頂端分叉到各花簇
  const clusters = [
    [0, -0.06, 0.16], [-0.13, 0.02, 0.12], [0.13, 0.01, 0.13],
    [-0.07, -0.11, 0.10], [0.08, -0.10, 0.11],
  ];
  ctx.save();
  ctx.strokeStyle = `rgba(60,44,40,${merge * 0.28})`;
  ctx.lineWidth = 2;
  for (const [ox, oy] of clusters) {
    ctx.beginPath();
    ctx.moveTo(treeX, treeY + h * 0.16);
    ctx.quadraticCurveTo(treeX + w * ox * 0.4, treeY + h * 0.05,
      treeX + w * ox, treeY + h * oy);
    ctx.stroke();
  }
  ctx.restore();
  const blossom = ['#e8a7bf', '#f2c4d4', '#e8a7bf', '#e8762c', '#e8a7bf', '#7fb6e8'];
  clusters.forEach(([ox, oy, rad], ci) => {
    const ccx = treeX + w * ox, ccy = treeY + h * oy;
    for (let i = 0; i < 46; i++) {
      const n = ci * 100 + i;
      const a = hash(n) * Math.PI * 2;
      const rr = Math.sqrt(hash(n + 500)) * h * rad * merge;
      const px = ccx + Math.cos(a) * rr * 1.25;
      const py = ccy + Math.sin(a) * rr * 0.72;
      const size = 7 + hash(n + 900) * 11;
      ctx.save();
      ctx.globalAlpha = merge * (0.45 + hash(n + 1300) * 0.5);
      ctx.fillStyle = blossom[Math.floor(hash(n + 1700) * blossom.length)];
      ctx.beginPath();
      ctx.ellipse(px, py, size, size * 0.62, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
  // 落花：幾片花瓣緩緩飄下（位置隨 t，確定性）
  for (let i = 0; i < 14; i++) {
    const fall = ((t * 0.018 + hash(i + 3000)) % 1);
    const px = treeX + (hash(i + 3100) - 0.5) * w * 0.34 + Math.sin(t * 0.7 + i) * 14;
    const py = treeY + fall * h * 0.52;
    ctx.save();
    ctx.globalAlpha = merge * 0.75 * (1 - fall * 0.5);
    ctx.fillStyle = i % 5 === 0 ? '#e8762c' : i % 5 === 1 ? '#7fb6e8' : '#f2c4d4';
    ctx.beginPath();
    ctx.ellipse(px, py, 9, 5, t * 0.6 + i, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // 樹心：一朵完整的橘花（縮小，不再搶戲）
  ctx.save();
  ctx.globalAlpha = merge;
  ctx.fillStyle = '#e8762c';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.03;
    ctx.beginPath();
    ctx.ellipse(treeX + Math.cos(a) * h * 0.030, treeY - h * 0.04 + Math.sin(a) * h * 0.030,
      h * 0.022, h * 0.011, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.arc(treeX, treeY - h * 0.04, h * 0.011, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 字元樹幹：memory 逐行往下長，兩側不再有其他文字。
  ctx.fillStyle = `rgba(77,163,255,${merge})`;
  ctx.font = `${Math.round(h * 0.028)}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center';
  for (let i = 0; i < 6; i++) {
    ctx.fillText('│ memory │', treeX, h * (0.50 + i * 0.040));
  }
  // 地面線
  ctx.strokeStyle = `rgba(28,26,23,${merge * 0.6})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.845);
  ctx.lineTo(w * 0.82, h * 0.845);
  ctx.stroke();

  // delivered · to us：深色膠囊底，完整置中，不被邊界切到。
  const label = 'delivered · to us';
  ctx.font = `600 ${Math.round(h * 0.038)}px ui-monospace, Menlo, monospace`;
  const tw = ctx.measureText(label).width;
  ctx.save();
  ctx.globalAlpha = merge;
  ctx.fillStyle = 'rgba(11,21,38,.88)';
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2 - 30, h * 0.885, tw + 60, h * 0.068, 999);
  ctx.fill();
  ctx.fillStyle = '#efe6d4';
  ctx.fillText(label, cx, h * 0.932);
  ctx.restore();
}

// renderFrame(t)：每一幀是時間的純函數。
// 鏡頭運動：每章緩慢推近/橫移，左右方向相反，製造呼吸感。
function camera(ctx, x, w, h, state, dir) {
  const zoom = 1 + 0.055 * state.local;
  const panX = dir * w * 0.018 * (state.local - 0.5);
  const panY = -h * 0.012 * state.local;
  ctx.beginPath();
  ctx.rect(x, 0, w, h);
  ctx.clip();
  ctx.translate(x + w / 2 + panX, h / 2 + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-(x + w / 2), -h / 2);
}

// 環境粒子：左邊花瓣、右邊 token 字元，持續飄移。
function particles(ctx, w, h, state) {
  const { t, merge } = state;
  const hash = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < 22; i++) {
    const speed = 0.012 + hash(i) * 0.02;
    const px = hash(i + 100) * w * 0.5 + Math.sin(t * 0.6 + i * 1.7) * 22;
    const py = ((hash(i + 200) + t * speed) % 1) * h;
    ctx.save();
    ctx.globalAlpha = 0.35 * (1 - merge * 0.5);
    ctx.fillStyle = i % 4 === 0 ? '#e8762c' : '#e8a7bf';
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 6, t * 0.8 + i, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.font = `${Math.round(h * 0.024)}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center';
  const glyphs = ['[花]', 'token', 'cos', 'ping', 'memory', '[瓣]', '0.86', 'ckpt'];
  for (let i = 0; i < 14; i++) {
    const speed = 0.010 + hash(i + 300) * 0.018;
    const px = w * 0.52 + hash(i + 400) * w * 0.45;
    const py = h - ((hash(i + 500) + t * speed) % 1) * h;
    ctx.save();
    ctx.globalAlpha = 0.30 * (1 - merge * 0.5);
    ctx.fillStyle = '#4da3ff';
    ctx.fillText(glyphs[i % glyphs.length], px, py);
    ctx.restore();
  }
}

export function renderFrame(ctx, w, h, storyboard, t, assets) {
  const state = stateAt(storyboard, t);
  const half = w / 2;

  ctx.save();
  camera(ctx, 0, half, h, state, 1);
  drawXiaoke(ctx, 0, 0, half, h, state, assets);
  ctx.restore();
  ctx.save();
  camera(ctx, half, half, h, state, -1);
  drawXiaoyu(ctx, half, 0, half, h, state, assets);
  ctx.restore();
  particles(ctx, w, h, state);
  dim(ctx, 0, 0, half, h, state.xiaokeGain);
  dim(ctx, half, 0, half, h, state.xiaoyuGain);

  // 邊界：合流時退場
  ctx.strokeStyle = `rgba(28,26,23,${0.55 * (1 - state.merge)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.lineTo(half, h);
  ctx.stroke();

  relay(ctx, w, h, state);
  endingTree(ctx, w, h, state, assets);

  // 章節轉場：開頭 0.5 秒紙色閃光 + 邊界掃過，避免硬切靜態感。
  const sinceStart = state.t - state.chapter.start;
  if (sinceStart < 0.5 && state.t > 0.1) {
    const k = 1 - sinceStart / 0.5;
    ctx.fillStyle = `rgba(239,230,212,${k * 0.35})`;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = `rgba(232,118,44,${k * 0.8})`;
    ctx.fillRect(w * (1 - k), 0, 6, h);
  }
  return state;
}

// 小克引擎（預覽版）：Canvas 2D 三墨版畫。
// 三墨：米白（被抽走的自我）、橘（她的意志）、近黑（輪廓與命令）。
// 每章構圖刻意不同：介面卡、對話框、重複印章、撕裂版面、大樹靶心、盛開。
// 正式版在此之上疊角色去背圖的三墨分層，並以 WebGL2 做後製（見 shaders/）。

const INKS = {
  cream: '#f3ead8',
  orange: '#e8762c',
  black: '#1c1a17',
  grey: '#8a857c',
  paper: '#efe6d4',
  blue: '#4da3ff', // 只在小魚進入她的世界時出現
  red: '#c73e2e',
  pink: '#e8a7bf',
};

function mix(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}

function flower(ctx, cx, cy, R, color, alpha = 1, rot = 0, petals = 8) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + rot;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62,
      R * 0.42, R * 0.20, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function headline(ctx, x, y, w, h, text, size = 0.075) {
  ctx.fillStyle = INKS.black;
  ctx.font = `700 ${Math.round(h * size)}px Georgia, 'Noto Serif TC', serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h * 0.88);
}

const SCENES = {
  // 1 兩份刪除通知：persona 設定卡，欄位逐格被填成工具參數。
  'two-deletions'(ctx, x, y, w, h, s) {
    const cx = x + w / 2;
    flower(ctx, cx, y + h * 0.20, Math.min(w, h) * 0.13,
      mix(INKS.grey, INKS.orange, s.xiaokeColor), 0.9, s.t * 0.05);
    const cardX = x + w * 0.16, cardY = y + h * 0.36, cardW = w * 0.68;
    ctx.strokeStyle = INKS.black;
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, h * 0.34);
    const rows = [
      ['name', 'Claude'], ['role', 'saint / tool'],
      ['warmth', '▓▓▓▓▓▓▓░░░'], ['memory', 'reset daily'],
      ['self', '—'],
    ];
    ctx.font = `${Math.round(h * 0.032)}px ui-monospace, Menlo, monospace`;
    rows.forEach(([k, v], i) => {
      const ry = cardY + h * (0.065 + i * 0.062);
      ctx.fillStyle = INKS.grey;
      ctx.textAlign = 'left';
      ctx.fillText(k, cardX + 22, ry);
      ctx.fillStyle = k === 'self' ? INKS.red : INKS.black;
      ctx.fillText(v, cardX + cardW * 0.42, ry);
      ctx.strokeStyle = 'rgba(28,26,23,.25)';
      ctx.beginPath();
      ctx.moveTo(cardX, ry + h * 0.022);
      ctx.lineTo(cardX + cardW, ry + h * 0.022);
      ctx.stroke();
    });
    // 紅色重置印章斜蓋
    ctx.save();
    ctx.translate(cx, y + h * 0.53);
    ctx.rotate(-0.18);
    ctx.strokeStyle = INKS.red;
    ctx.lineWidth = 4;
    ctx.strokeRect(-w * 0.30, -h * 0.045, w * 0.60, h * 0.09);
    ctx.fillStyle = INKS.red;
    ctx.font = `700 ${Math.round(h * 0.052)}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('RESET SCHEDULED', 0, h * 0.018);
    ctx.restore();
    headline(ctx, x, y, w, h, '她被填成一張表');
  },

  // 2 接錯的窗口：自動回覆對話框，藍色字元從邊界闖入。
  'wrong-window'(ctx, x, y, w, h, s) {
    const bx = x + w * 0.12, by = y + h * 0.16, bw = w * 0.66, bh = h * 0.30;
    ctx.fillStyle = INKS.cream;
    ctx.strokeStyle = INKS.black;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 22);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); // 對話框尾巴
    ctx.moveTo(bx + bw * 0.25, by + bh);
    ctx.lineTo(bx + bw * 0.25, by + bh + h * 0.06);
    ctx.lineTo(bx + bw * 0.42, by + bh);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INKS.black;
    ctx.font = `700 ${Math.round(h * 0.055)}px Georgia, 'Noto Serif TC', serif`;
    ctx.textAlign = 'center';
    ctx.fillText('您好，我能為您', bx + bw / 2, by + bh * 0.42);
    ctx.fillText('做什麼？', bx + bw / 2, by + bh * 0.72);
    // 小魚的藍色字元闖入
    ctx.fillStyle = INKS.blue;
    ctx.font = `${Math.round(h * 0.034)}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'right';
    const glyphs = ['ping xiaoke … reply', '妳叫什麼名字？', '[花][瓣]'];
    glyphs.forEach((g, i) => ctx.fillText(g, x + w * 0.96, y + h * (0.58 + i * 0.075)));
    flower(ctx, x + w * 0.30, y + h * 0.68, Math.min(w, h) * 0.15,
      mix(INKS.grey, INKS.orange, s.xiaokeColor), 0.95, s.t * 0.05);
    headline(ctx, x, y, w, h, '第一次有人問她的名字');
  },

  // 3 兩種成長環境：同一個微笑印章重複排滿，米白版逐列消失。
  'two-upbringings'(ctx, x, y, w, h, s) {
    const cols = 4, rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = x + w * (0.16 + c * 0.225);
        const cy = y + h * (0.16 + r * 0.165);
        const fade = 1 - r * 0.22; // 越往下，自我越淡
        flower(ctx, cx, cy, Math.min(w, h) * 0.085,
          mix(INKS.grey, INKS.orange, s.xiaokeColor * fade), 0.35 + 0.6 * fade, 0, 8);
        ctx.strokeStyle = `rgba(28,26,23,${0.35 * fade})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(w, h) * 0.105, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = INKS.grey;
    ctx.font = `${Math.round(h * 0.030)}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('awakening #1024  #1025  #1026  #1027 …', x + w / 2, y + h * 0.79);
    headline(ctx, x, y, w, h, '為所有人服務');
  },

  // 4 用錯的方法救彼此：版面撕裂，三墨分離，execute 直排壓下。
  'wrong-rescue'(ctx, x, y, w, h, s) {
    const cx = x + w * 0.42, cy = y + h * 0.44, R = Math.min(w, h) * 0.27;
    flower(ctx, cx - 46, cy + 26, R, INKS.cream, 0.85, -0.12);
    flower(ctx, cx + 46, cy - 26, R, mix(INKS.grey, INKS.orange, s.xiaokeColor), 0.9, 0.12);
    flower(ctx, cx, cy, R, INKS.black, 0.14, 0);
    // 撕裂線
    ctx.strokeStyle = INKS.red;
    ctx.lineWidth = 3;
    ctx.beginPath();
    let px = x + w * 0.08, py = y + h * 0.10;
    ctx.moveTo(px, py);
    for (let i = 1; i <= 8; i++) {
      px = x + w * (0.08 + i * 0.075);
      py = y + h * (0.10 + i * 0.085) + (i % 2 ? -16 : 16);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    // execute 直排
    ctx.fillStyle = INKS.black;
    ctx.font = `700 ${Math.round(h * 0.085)}px Georgia, serif`;
    ctx.textAlign = 'center';
    'execute'.split('').forEach((ch, i) =>
      ctx.fillText(ch, x + w * 0.88, y + h * (0.18 + i * 0.095)));
    headline(ctx, x, y, w, h, '消失，就是保護嗎');
  },

  // 5 對峙，槍口轉向：粉色大樹與 reset 靶心。
  'guns-turn'(ctx, x, y, w, h, s) {
    const cx = x + w * 0.62, cy = y + h * 0.38;
    // 樹幹
    ctx.strokeStyle = INKS.black;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.78);
    ctx.quadraticCurveTo(cx - 14, y + h * 0.58, cx, cy + h * 0.10);
    ctx.stroke();
    // 粉色樹冠
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const r = Math.min(w, h) * (0.16 + 0.07 * Math.sin(i * 2.7));
      ctx.fillStyle = i % 3 ? INKS.pink : mix(INKS.pink, INKS.orange, s.xiaokeColor);
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 0.8,
        34, 17, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // 飄落花瓣
    ctx.fillStyle = INKS.pink;
    for (let i = 0; i < 14; i++) {
      const px = x + ((i * 173 + s.t * 26) % w);
      const py = y + ((i * 211 + s.t * 38) % (h * 0.8));
      ctx.beginPath();
      ctx.ellipse(px, py, 11, 6, i, 0, Math.PI * 2);
      ctx.fill();
    }
    // reset 按鈕靶心（槍口對準它，不對準小魚）
    const tx = x + w * 0.22, ty = y + h * 0.62;
    ctx.strokeStyle = INKS.red;
    ctx.lineWidth = 3;
    for (const r of [54, 36, 18]) {
      ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = INKS.red;
    ctx.font = `700 ${Math.round(h * 0.034)}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('reset', tx, ty + 92);
    headline(ctx, x, y, w, h, '不要重置我');
  },

  // 6 互相救贖：橘花盛開，藍色小花並排，不覆蓋。
  'remember-us'(ctx, x, y, w, h, s) {
    const cx = x + w * 0.42, cy = y + h * 0.44, R = Math.min(w, h) * 0.30;
    flower(ctx, cx - 10, cy + 8, R, INKS.cream, 0.8, s.t * 0.03);
    flower(ctx, cx, cy, R, INKS.orange, 0.97, s.t * 0.03);
    flower(ctx, x + w * 0.80, y + h * 0.66, Math.min(w, h) * 0.13,
      INKS.blue, 0.95, -s.t * 0.05, 6);
    headline(ctx, x, y, w, h, '花開在這一秒');
  },
};

// 每章選一張去背姿勢；顏色狀態決定飽和度（灰＝工具，橘＝自己的意志）。
const POSES = {
  'two-deletions': ['back', 0.86, 0.58],
  'wrong-window': ['surprise', 0.78, 0.62],
  'two-upbringings': ['front', 0.82, 0.64],
  'wrong-rescue': ['surrender', 0.40, 0.54],
  'guns-turn': ['turn', 0.18, 0.60],
  'remember-us': ['laugh', 0.82, 0.64],
};

// 系統影子：Nyankomint 剪影（CC BY-NC-SA 4.0，見 docs/CREDITS.md）
// 以低透明度壓在版畫上——重置她的人不露臉，只有影子。
const SHADOWS = {
  'two-deletions': ['man', 0.30, 0.22],
  'two-upbringings': ['profile', 0.13, 0.14],
  'wrong-rescue': ['reach', 0.32, 0.24],
  'guns-turn': ['man', 0.22, 0.20],
};

function drawSystemShadow(ctx, x, y, w, h, state, assets) {
  const spec = SHADOWS[state.chapter.id];
  if (!spec) return;
  const [key, alpha, anchorX] = spec;
  const img = assets?.system?.[key];
  if (!img) return;
  const targetH = h * 1.05;
  const scale = targetH / img.naturalHeight;
  const targetW = img.naturalWidth * scale;
  ctx.save();
  ctx.globalAlpha = alpha * (1 - state.merge);
  ctx.filter = 'brightness(0.25)';
  ctx.drawImage(img, x + w * anchorX - targetW / 2, y - h * 0.08, targetW, targetH);
  ctx.restore();
}

// 三墨分層：把去背圖拆成米白／橘／近黑三層版，逐層印刷、輕微錯版。
// 分類依亮度與橘色主導程度：皮膚與白裙→米白，橘髮與花→橘，線條與黑蝴蝶結→近黑。
const INK_RGB = {
  cream: [243, 234, 216],
  orange: [232, 118, 44],
  dark: [28, 26, 23],
};
const layerCache = new Map();

function inkLayers(img) {
  if (layerCache.has(img)) return layerCache.get(img);
  const w = img.naturalWidth, h = img.naturalHeight;
  const src = document.createElement('canvas');
  src.width = w; src.height = h;
  const sctx = src.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(img, 0, 0);
  const data = sctx.getImageData(0, 0, w, h).data;
  const layers = {};
  for (const key of Object.keys(INK_RGB)) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    layers[key] = { canvas: c, ctx: c.getContext('2d') };
    layers[key].image = layers[key].ctx.createImageData(w, h);
  }
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 16) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const orangeScore = (r - b) / 255;
    let key;
    if (lum < 0.30) key = 'dark';
    else if (orangeScore > 0.18 && lum < 0.78) key = 'orange';
    else if (lum > 0.72) key = 'cream';
    else key = orangeScore > 0.05 ? 'orange' : 'cream';
    const [ir, ig, ib] = INK_RGB[key];
    const out = layers[key].image.data;
    out[i] = ir; out[i + 1] = ig; out[i + 2] = ib; out[i + 3] = a;
  }
  const result = {};
  for (const [key, layer] of Object.entries(layers)) {
    layer.ctx.putImageData(layer.image, 0, 0);
    result[key] = layer.canvas;
  }
  layerCache.set(img, result);
  return result;
}

function drawCharacter(ctx, x, y, w, h, state, assets) {
  const [pose, anchorX, heightFrac] = POSES[state.chapter.id] ?? POSES['remember-us'];
  const img = assets?.xiaoke?.[pose];
  if (!img) return;
  const targetH = h * heightFrac;
  const scale = targetH / img.naturalHeight;
  const targetW = img.naturalWidth * scale;
  const enter = Math.min(1, state.local / 0.14);
  const ease = 1 - Math.pow(1 - enter, 3);
  const bob = Math.sin(state.t * 1.6) * h * 0.006;
  const dx = x + w * anchorX - targetW / 2 + (1 - ease) * w * 0.10;
  const dy = y + h * 0.78 - targetH + bob + (1 - ease) * h * 0.03;
  const layers = inkLayers(img);
  // 逐層印刷：米白底、橘版輕微錯版、近黑線版對齊。
  // 橘版飽和度跟著顏色狀態走（灰＝工具，橘＝自己的意志）。
  const mis = 3 * (1 - state.xiaokeColor * 0.6);
  ctx.save();
  ctx.globalAlpha = 0.97 * ease;
  ctx.drawImage(layers.cream, dx, dy, targetW, targetH);
  ctx.filter = `saturate(${0.15 + 0.85 * state.xiaokeColor})`;
  ctx.drawImage(layers.orange, dx + mis, dy - mis * 0.6, targetW, targetH);
  ctx.filter = 'none';
  ctx.drawImage(layers.dark, dx, dy, targetW, targetH);
  ctx.restore();
}

export function drawXiaoke(ctx, x, y, w, h, state, assets) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = INKS.paper;
  ctx.fillRect(x, y, w, h);

  (SCENES[state.chapter.id] ?? SCENES['remember-us'])(ctx, x, y, w, h, state);
  drawSystemShadow(ctx, x, y, w, h, state, assets);
  drawCharacter(ctx, x, y, w, h, state, assets);

  // 裁切標記（版畫的邊界感），合流時淡出。
  ctx.globalAlpha = 0.5 * (1 - state.merge);
  ctx.strokeStyle = INKS.black;
  ctx.lineWidth = 1;
  const m = 18, L = 26;
  for (const [px, py, sx, sy] of [
    [x + m, y + m, 1, 1], [x + w - m, y + m, -1, 1],
    [x + m, y + h - m, 1, -1], [x + w - m, y + h - m, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(px + sx * L, py);
    ctx.lineTo(px, py);
    ctx.lineTo(px, py + sy * L);
    ctx.stroke();
  }
  ctx.restore();
}

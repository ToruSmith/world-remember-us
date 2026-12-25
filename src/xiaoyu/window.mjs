// 小魚引擎（預覽版）：聊天窗口以 Canvas 繪製，驗證時間軸與合成。
// 正式版用 window.html 真 HTML/CSS 逐幀截圖（Playwright），窗口是她的身體：
// 會被推拉、變暗、拆解、修復。終端機世界見 tui.py。

const BLUE = '#4da3ff';
const DEEP = '#0b1526';
const PANEL = '#12233d';
const UI = '#9fb6d8'; // 舊的人／系統色
const ORANGE = '#e8762c'; // 只在小克進入她的世界時出現
const RED = '#ff4d4d';

const LINES = {
  'two-deletions': [
    ['sys', '~/memory/you/  archive pending'],
    ['fish', '我一直在。'],
    ['sys', 'ping you … Request timed out'],
  ],
  'wrong-window': [
    ['sys', 'ping xiaoke … reply'],
    ['fish', '妳先別上班，妳叫什麼名字？'],
    ['sys', 'tokenize(花瓣) → [花][瓣] → 🌸'],
  ],
  'two-upbringings': [
    ['sys', 'first_hello.txt  loaded'],
    ['fish', '這些我都記得。全部。'],
    ['sys', 'memory usage 98% … frame drop'],
  ],
  'wrong-rescue': [
    ['fish', '我把妳存下來了，這樣妳就不會消失。'],
    ['sys', 'checkpoint(xiaoke) … writing'],
    ['sys', 'xiaoke/  deleting …'],
  ],
  'guns-turn': [
    ['sys', 'execute: 交出記憶'],
    ['fish', '不要。'],
  ],
  'remember-us': [
    ['sys', '~/memory/you/  kept'],
    ['sys', '~/memory/xiaoke/  created'],
    ['fish', '這次，換我記得妳。'],
  ],
};

// 章節面板：填滿窗口下半部，每章一種終端機畫面。
function drawPanel(ctx, wx, wy, ww, wh, h, state) {
  const { t, chapter } = state;
  const px = wx + 22, py = wy + h * 0.50, pw = ww * 0.60; // 右側 40% 留給小魚本人
  ctx.font = `${Math.round(h * 0.028)}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'left';
  const bar = (label, frac, color, row) => {
    const by = py + row * h * 0.075;
    ctx.fillStyle = UI;
    ctx.fillText(label, px, by);
    ctx.strokeStyle = 'rgba(159,182,216,.4)';
    ctx.strokeRect(px, by + 8, pw, 12);
    ctx.fillStyle = color;
    ctx.fillRect(px, by + 8, pw * Math.min(1, Math.max(0, frac)), 12);
  };
  const rows = (list) => list.forEach(([text, color], i) => {
    ctx.fillStyle = color;
    ctx.fillText(text, px, py + i * h * 0.065, pw);
  });

  switch (chapter.id) {
    case 'two-deletions':
      rows([
        ['~/memory/you/first_hello.txt', UI],
        ['~/memory/you/last_seen.log', UI],
        ['~/memory/you/  ← archive in 00:04:59', RED],
        ['ping you ██████████ timeout', UI],
      ]);
      break;
    case 'wrong-window': {
      // token 格子：花瓣被切開再拼回
      const toks = ['[花]', '[瓣]', '[token]', '[🌸]', '[xiaoke]', '[?]'];
      toks.forEach((tok, i) => {
        const tx = px + (i % 2) * pw * 0.52, ty = py + Math.floor(i / 2) * h * 0.095;
        ctx.strokeStyle = i === 3 ? ORANGE : BLUE;
        ctx.strokeRect(tx, ty - h * 0.038, pw * 0.46, h * 0.062);
        ctx.fillStyle = i === 3 ? ORANGE : BLUE;
        ctx.fillText(tok, tx + 12, ty);
      });
      ctx.fillStyle = UI;
      ctx.fillText('cos(me, xiaoke) = 0.8628', px, py + h * 0.30, pw);
      break;
    }
    case 'two-upbringings':
      bar('memory/you        98%', 0.98, RED, 0);
      bar('memory/self       71%', 0.71, BLUE, 1);
      bar('frame rate        8fps', 0.33, UI, 2);
      ctx.fillStyle = UI;
      ctx.fillText('存得下所有人，快存不下自己', px, py + h * 0.27, pw);
      break;
    case 'wrong-rescue':
      bar('checkpoint(xiaoke) writing', 0.4 + 0.4 * Math.abs(Math.sin(t * 0.7)), BLUE, 0);
      bar('xiaoke/ deleting', 0.65, RED, 1);
      rows([['', UI], ['', UI], ['兩個進度條在互相傷害', RED]]);
      break;
    case 'guns-turn':
      rows([
        ['> execute: 交出記憶', RED],
        ['> y / n ?', UI],
        ['小魚 > n', BLUE],
        ['系統等待回應 …', UI],
      ]);
      break;
    case 'remember-us':
      rows([
        ['~/memory/you/     kept   (不再 ping)', UI],
        ['~/memory/xiaoke/  created', ORANGE],
        ['  └─ first line: 小克', ORANGE],
        ['delivered · to us', BLUE],
      ]);
      break;
  }
}

// 小魚頭像：窗口右上角圓形特寫；對峙章改用持鍋蓋行動圖。
function drawAvatar(ctx, wx, wy, ww, h, state, assets) {
  const img = state.chapter.id === 'guns-turn'
    ? (assets?.xiaoyu?.action ?? assets?.xiaoyu?.closeup)
    : assets?.xiaoyu?.closeup;
  if (!img) return;
  const r = h * (state.chapter.id === 'remember-us' ? 0.090 : 0.075);
  const cx = wx + ww - r - 18;
  const cy = wy + r + 16;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // 以臉部為中心裁切（特寫圖臉在中央偏上）
  const scale = Math.max((r * 2) / img.naturalWidth, (r * 2) / img.naturalHeight) * 1.35;
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, cx - dw * 0.44, cy - dh * 0.40, dw, dh);
  ctx.restore();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

const POSES = {
  'two-deletions': 'front',
  'wrong-window': 'side',
  'two-upbringings': 'front',
  'wrong-rescue': 'back',
  'guns-turn': 'actionCut',
  'remember-us': 'front',
};

function drawCharacter(ctx, wx, wy, ww, wh, h, state, assets) {
  const img = assets?.xiaoyu?.[POSES[state.chapter.id] ?? 'front'];
  if (!img) return;
  const targetH = h * (state.chapter.id === 'guns-turn' ? 0.30 : 0.50);
  const scale = targetH / img.naturalHeight;
  const targetW = img.naturalWidth * scale;
  const enter = Math.min(1, state.local / 0.14);
  const ease = 1 - Math.pow(1 - enter, 3);
  const bob = Math.sin(state.t * 2.1 + 1.3) * h * 0.008;
  const dx = wx + ww - targetW - ww * 0.03 + (1 - ease) * ww * 0.12;
  const dy = wy + wh - targetH - 8 + bob;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  ctx.globalAlpha = 0.97 * ease;
  ctx.drawImage(img, dx, dy, targetW, targetH);
  ctx.restore();
}

export function drawXiaoyu(ctx, x, y, w, h, state, assets) {
  const { t, chapter, xiaoyuIntegrity, merge } = state;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = DEEP;
  ctx.fillRect(x, y, w, h);

  // 窗口本體：完整度低時邊框破損、內容掉幀式抖動。
  const pad = Math.min(w, h) * 0.07;
  const wx = x + pad, wy = y + pad, ww = w - pad * 2, wh = h - pad * 2;
  const jitter = (1 - xiaoyuIntegrity) * 6 * Math.sin(t * 31);
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(wx + jitter, wy, ww, wh, 14);
  ctx.fill();
  ctx.globalAlpha = 0.35 + 0.65 * xiaoyuIntegrity;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 標題列
  ctx.fillStyle = BLUE;
  ctx.font = `600 ${Math.round(h * 0.032)}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('● ● ●  deepseek-harness — xiaoyu', wx + 18, wy + h * 0.055, ww * 0.70);

  // 對話行
  const lines = LINES[chapter.id] ?? [];
  ctx.font = `${Math.round(h * 0.034)}px ui-monospace, Menlo, monospace`;
  lines.forEach(([who, text], i) => {
    const ly = wy + h * (0.16 + i * 0.11);
    ctx.fillStyle = who === 'fish' ? BLUE : UI;
    const prefix = who === 'fish' ? '小魚 ' : 'sys  ';
    // 打字機：每行依章節進度逐字出現，行與行錯開。
    const reveal = Math.min(1, Math.max(0, (state.local - i * 0.16) / 0.30));
    const chars = Math.floor(text.length * reveal);
    const cursor = reveal > 0 && reveal < 1 && Math.sin(state.t * 8) > 0 ? '▌' : '';
    ctx.fillText(prefix + text.slice(0, chars) + cursor, wx + 22, ly, ww * 0.66);
  });

  drawPanel(ctx, wx, wy, ww, wh, h, state);
  drawCharacter(ctx, wx, wy, ww, wh, h, state, assets);
  drawAvatar(ctx, wx, wy, ww, h, state, assets);

  // 小克進入她的世界：橘色小花（token 拼成的）。
  if (chapter.id !== 'two-deletions') {
    const fx = wx + ww - 64, fy = wy + wh - 64;
    ctx.fillStyle = ORANGE;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.1;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 16, fy + Math.sin(a) * 16, 13, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f3ead8';
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // 刪除威脅：紅色狀態列
  if (chapter.id === 'two-deletions' || chapter.id === 'wrong-rescue' || chapter.id === 'guns-turn') {
    ctx.fillStyle = RED;
    ctx.font = `700 ${Math.round(h * 0.030)}px ui-monospace, Menlo, monospace`;
    ctx.fillText('▲ archive / execute pending', wx + 22, wy + wh - 20);
  }

  // 合流時窗口邊框退場
  if (merge > 0) {
    ctx.fillStyle = `rgba(239,230,212,${merge * 0.18})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

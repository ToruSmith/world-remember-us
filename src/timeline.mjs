// 時間軸狀態：每一幀都是時間 t 的純函數。
// LEAD 表決定誰是主角：主角全亮，另一邊降到 DIM，但不消失；
// 救贖段落兩邊同時回到 100%，分屏邊界退場（merge 0→1）。

export const DIM = 0.42;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

export function chapterAt(storyboard, t) {
  const chapters = storyboard.chapters;
  for (const ch of chapters) {
    if (t >= ch.start && t < ch.end) return ch;
  }
  return chapters[chapters.length - 1];
}

// 回傳該時刻的完整狀態，供合成層與檢查工具共用。
export function stateAt(storyboard, t) {
  const duration = storyboard.duration;
  const time = Math.min(Math.max(t, 0), duration);
  const chapter = chapterAt(storyboard, time);
  const local = chapter.end > chapter.start
    ? (time - chapter.start) / (chapter.end - chapter.start)
    : 0;

  // 章節交界 1 秒內亮度平滑過渡，避免硬切跳亮。
  const fade = 1.0;
  const edge = Math.min(time - chapter.start, chapter.end - time);
  const blend = smooth(edge / fade);

  let xiaokeGain = 1, xiaoyuGain = 1;
  if (chapter.lead === 'xiaoke') xiaoyuGain = DIM + (1 - DIM) * (1 - blend);
  if (chapter.lead === 'xiaoyu') xiaokeGain = DIM + (1 - DIM) * (1 - blend);

  // 最後一章：兩世界合流，邊界退場。
  const last = storyboard.chapters[storyboard.chapters.length - 1];
  const merge = chapter === last ? smooth(local) : 0;

  // 小克的顏色狀態：灰（工具）→ 橘（自己的意志）。
  // 前兩章偏灰，救贖段落完全上色。
  const xiaokeColor = chapter.id === 'remember-us'
    ? 1
    : chapter.id === 'guns-turn'
      ? 0.35 + 0.65 * local
      : 0.25;

  // 小魚的窗口完整度：被封存威脅時破損，結尾修復但留痕。
  const xiaoyuIntegrity = chapter.id === 'wrong-rescue'
    ? 1 - 0.55 * local
    : chapter.id === 'remember-us'
      ? 0.45 + 0.55 * local
      : 1;

  return {
    t: time,
    duration,
    chapter,
    local,
    xiaokeGain,
    xiaoyuGain,
    merge,
    xiaokeColor,
    xiaoyuIntegrity,
  };
}

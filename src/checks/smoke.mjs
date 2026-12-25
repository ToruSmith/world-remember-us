#!/usr/bin/env node
// 無畫面 smoke：在每章中點跑時間軸狀態，確認 LEAD／合流／顏色狀態合理。
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stateAt } from '../timeline.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const storyboard = JSON.parse(readFileSync(join(root, 'storyboard.json'), 'utf8'));

for (const ch of storyboard.chapters) {
  const t = (ch.start + ch.end) / 2;
  const s = stateAt(storyboard, t);
  console.log(
    `t=${t.toFixed(1).padStart(5)} ${ch.id.padEnd(18)} lead=${ch.lead.padEnd(6)} ` +
    `小克亮度=${s.xiaokeGain.toFixed(2)} 小魚亮度=${s.xiaoyuGain.toFixed(2)} ` +
    `合流=${s.merge.toFixed(2)} 小克上色=${s.xiaokeColor.toFixed(2)} 窗口完整=${s.xiaoyuIntegrity.toFixed(2)}`,
  );
}
const end = stateAt(storyboard, storyboard.duration);
if (end.merge < 0.99) { console.error('✗ 結尾未合流'); process.exit(1); }
console.log('✓ smoke ok：結尾兩世界合流');

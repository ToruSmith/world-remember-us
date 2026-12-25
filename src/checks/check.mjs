#!/usr/bin/env node
// 分鏡與清單驗證：時間連續、LEAD 合法、意境與檢查點齊全、模組邊界存在。
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const errors = [];
const storyboard = readJson('storyboard.json');
const cues = readJson('cues.json');
const manifest = readJson('assets/manifest.json');

const LEADS = new Set(['xiaoke', 'xiaoyu', 'both']);
let cursor = 0;
for (const ch of storyboard.chapters) {
  if (ch.start !== cursor) errors.push(`章節 ${ch.id} 起點 ${ch.start} ≠ 前章終點 ${cursor}`);
  if (!(ch.end > ch.start)) errors.push(`章節 ${ch.id} 時間不合法`);
  if (!LEADS.has(ch.lead)) errors.push(`章節 ${ch.id} lead 不合法：${ch.lead}`);
  if (!ch.mood) errors.push(`章節 ${ch.id} 缺意境（mood）——手法必須先回答感覺什麼`);
  if (!Array.isArray(ch.checks) || ch.checks.length === 0) {
    errors.push(`章節 ${ch.id} 缺檢查點`);
  }
  cursor = ch.end;
}
if (cursor !== storyboard.duration) {
  errors.push(`總長 ${storyboard.duration} ≠ 章節終點 ${cursor}`);
}
for (const cue of cues.cues) {
  if (cue.t < 0 || cue.t > storyboard.duration) errors.push(`cue t=${cue.t} 超出時間軸`);
}
for (const side of ['xiaoke', 'xiaoyu', 'shared']) {
  if (!Array.isArray(manifest[side])) errors.push(`manifest 缺 ${side}`);
}
for (const p of [
  'src/timeline.mjs',
  'src/xiaoke/plate.mjs',
  'src/xiaoke/shaders/post.frag',
  'src/xiaoyu/window.mjs',
  'src/xiaoyu/window.html',
  'src/xiaoyu/tui.py',
  'src/compositor/compositor.mjs',
  'index.html',
]) {
  if (!existsSync(join(root, p))) errors.push(`缺模組 ${p}`);
}

if (errors.length) {
  console.error('✗ check failed');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log(`✓ storyboard ${storyboard.chapters.length} 章 / ${storyboard.duration}s 連續，LEAD、意境、檢查點齊全`);
console.log('✓ cues、manifest、雙引擎模組邊界齊全');

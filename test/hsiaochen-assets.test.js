// 建立日期：2026-12-13。每條生活冒險台詞都有可播放的曉臻音檔。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';
import { VOICE_AUDIO } from '../voice_manifest.js';

test('所有生活冒險開場、提問、選擇與回饋都有曉臻音檔', async () => {
  const lines = new Set();
  for (const mission of ADVENTURES) {
    lines.add(mission.intro);
    lines.add(mission.end);
    const steps = [mission.steps, ...Object.values(mission.branchSteps || {}),
      ...Object.values(mission.continuationSteps || {}).flatMap(routes => Object.values(routes))].flat();
    for (const step of steps) {
      lines.add(step.prompt);
      for (const choice of step.choices) { lines.add(choice.phrase); lines.add(choice.reply); }
    }
  }
  for (const line of lines) {
    assert.ok(VOICE_AUDIO[line], `缺少曉臻語音：${line}`);
    const file = await stat(resolve(import.meta.dirname, '..', VOICE_AUDIO[line]));
    assert.ok(file.size > 300, `音檔內容太少：${line}`);
  }
  assert.ok(lines.size > 400, '確實涵蓋所有冒險關卡');
  const assetsScript = await readFile(resolve(import.meta.dirname, '..', 'voice_assets.js'), 'utf8');
  const offline = {};
  new Function('self', assetsScript)(offline);
  for (const line of lines) assert.ok(offline.HSIAOCHEN_PRECACHE.includes(VOICE_AUDIO[line]), `離線版缺少：${line}`);
  const worker = await readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  assert.match(worker, /importScripts\('voice_assets\.js'\)/);
  assert.match(worker, /\.\.\.self\.HSIAOCHEN_PRECACHE/);
});

test('說話遊戲和拼音卡的固定朗讀都有曉臻音檔', async () => {
  const root = resolve(import.meta.dirname, '..');
  const lines = JSON.parse(execFileSync('node', ['tools/list_hsiaochen_lines.mjs'], { cwd: root }).toString('utf8'));
  assert.ok(lines.length > 3000, '清單包含各種玩法的固定台詞');
  for (const { text } of lines) {
    assert.ok(VOICE_AUDIO[text], `缺少曉臻音檔：${text}`);
    assert.ok((await stat(resolve(root, VOICE_AUDIO[text]))).size > 300, `音檔內容太少：${text}`);
  }
});

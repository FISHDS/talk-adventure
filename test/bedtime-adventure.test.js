// 睡前準備生活冒險測試
// 建立日期：2026-12-12。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const chars = text => (text.match(/[㐀-鿿]/g) || []).length;

test('睡前準備提供三步生活選擇，每句有對應注音與鼓勵回饋', () => {
  const mission = ADVENTURES.find(item => item.id === 'bedtime_routine');
  assert.ok(mission);
  assert.equal(mission.title, '睡前準備');
  assert.equal(mission.theme, 'bedtime');
  assert.equal(mission.steps.length, 3);
  assert.equal(mission.stage.background, 'img/bedtime/bg.webp');
  assert.ok(!/[一不]/.test(mission.intro + mission.end));
  assert.equal(chars(mission.intro) >= 3 && chars(mission.intro) <= 10, true);
  assert.equal(chars(mission.end) >= 3 && chars(mission.end) <= 10, true);

  for (const step of mission.steps) {
    assert.equal(step.choices.length, 2);
    assert.ok(!/[一不]/.test(step.prompt));
    assert.equal(step.zhuyin.split(' ').length, chars(step.prompt), step.prompt);
    assert.ok(chars(step.prompt) >= 3 && chars(step.prompt) <= 10, step.prompt);
    for (const choice of step.choices) {
      assert.ok(!/[一不]/.test(choice.phrase + choice.reply), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, chars(choice.phrase), choice.phrase);
      assert.ok(chars(choice.phrase) >= 3 && chars(choice.phrase) <= 10, choice.phrase);
      assert.ok(chars(choice.reply) >= 3 && chars(choice.reply) <= 10, choice.reply);
      assert.match(choice.reply, /真棒|真暖和/);
      assert.equal(choice.effect.kind, 'inspect');
      assert.equal(choice.effect.keep, false);
      assert.ok(existsSync(resolve(root, choice.image)), choice.image);
      assert.equal(choice.effect.background, choice.image);
      assert.equal(choice.effect.backgroundDuring, choice.image);
      assert.ok(existsSync(resolve(root, choice.effect.background)), choice.effect.background);
    }
  }
  assert.deepEqual(mission.steps.map(step => step.choices.map(choice => choice.phrase)), [
    ['我來刷牙', '我來洗臉'], ['我穿好睡衣', '我拿故事書'], ['我蓋好棉被', '我抱著玩偶']
  ]);
});

test('睡前關卡使用獨立 JS、離線登錄與既有原創圖卡', () => {
  assert.ok(existsSync(resolve(root, 'adventure_bedtime.js')));
  const worker = readFileSync(resolve(root, 'sw.js'), 'utf8');
  assert.ok(worker.includes('adventure_bedtime.js'));
  for (const path of ['img/bedtime/bg.webp', 'img/bedtime/scene.webp', 'img/bedtime/mascot.webp', ...Array.from({ length: 15 }, (_, i) => `img/bedtime/c${String(i + 1).padStart(2, '0')}.webp`), 'img/bedtime/actions/brush.png', 'img/bedtime/actions/wash.png', 'img/bedtime/actions/pajamas.png', 'img/bedtime/actions/story.png', 'img/bedtime/actions/blanket.png', 'img/bedtime/actions/plush.png']) {
    assert.ok(worker.includes(path) || worker.includes("'bedtime'"), `素材應被離線快取：${path}`);
    assert.ok(existsSync(resolve(root, path)), `缺少素材：${path}`);
  }
  for (const name of ['brush', 'wash', 'pajamas', 'story', 'blanket', 'plush']) assert.ok(worker.includes(`img/bedtime/actions/${name}.png`), `離線清單缺少 ${name} 場景`);
});

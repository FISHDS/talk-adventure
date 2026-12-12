// 建立日期：2026-12-12。洗澡生活冒險的互動與語音門檻檢查。
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../adventure_data.js';
import { createAdventure } from '../adventure.js';

const mission = ADVENTURES.find(item => item.id === 'bath_routine');

test('洗澡冒險有三步雙選，短句避開指定用語，且 ID 唯一', () => {
  assert.ok(mission);
  assert.equal(ADVENTURES.filter(item => item.id === mission.id).length, 1);
  assert.equal(mission.steps.length, 3);
  for (const step of mission.steps) {
    assert.equal(step.choices.length, 2);
    for (const text of [step.prompt, ...step.choices.map(choice => choice.phrase)]) {
      const count = [...text.replaceAll(' ', '')].length;
      assert.ok(count >= 3 && count <= 10, `${text} 字數需為 3 到 10`);
      assert.doesNotMatch(text, /[一不]/, `${text} 含禁止用字`);
    }
  }
  assert.equal(mission.requireVoice, true);
  assert.doesNotMatch(mission.id, /bath_cards/);
});

test('無聲或環境音無法前進；收音後角色依選擇累積物件', async () => {
  const saved = [];
  const acted = [];
  let spoke = false;
  const game = createAdventure({ mission, speak: async () => {},
    capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['sample']), heard: '', spoke, ms: 1100 }) }),
    save: async record => saved.push(record), act: async effect => acted.push(effect), onChange() {} });
  await game.start();
  await game.choose(1);
  await game.record(); await game.stop();
  assert.equal(game.state.phase, 'speak');
  assert.equal(game.state.quietRetry, true);
  assert.equal(saved.length, 0);
  assert.equal(acted.length, 0);
  await game.next();
  assert.equal(game.state.step, 0);

  spoke = true;
  await game.record(); await game.stop();
  assert.equal(game.state.phase, 'result');
  assert.equal(saved[0].hit, null);
  assert.equal(acted[0].sprite, mission.steps[0].choices[1].image);
  await game.next();
  await game.choose(0);
  await game.record(); await game.stop();
  assert.equal(acted[1].sprite, mission.steps[1].choices[0].image);
  assert.equal(game.state.completedEffects.length, 2);
  assert.equal(game.state.completedEffects[0].key, 'bath-wash');
  assert.equal(game.state.completedEffects[1].key, 'bath-rinse');
});

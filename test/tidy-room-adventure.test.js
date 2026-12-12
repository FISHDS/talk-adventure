// 整理玩具生活冒險單元測試
// 建立日期：2026-12-12。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

test('整理玩具三步選擇連貫，錄音前不會開始動作', async () => {
  const mission = ADVENTURES.find(item => item.id === 'tidy_toys');
  assert.ok(mission);
  assert.equal(mission.title, '整理玩具');
  assert.equal(mission.steps.length, 3);
  assert.equal(mission.steps.every(step => step.choices.length === 2), true);
  const phrases = [['我要收積木', '我要收小車'], ['我拿起玩具', '我抱起玩具'], ['我放進收納盒', '我放到玩具架']];
  for (const [index, step] of mission.steps.entries()) {
    for (const [choiceIndex, choice] of step.choices.entries()) {
      assert.equal(choice.phrase, phrases[index][choiceIndex]);
      for (const text of [step.prompt, choice.phrase, choice.reply]) {
        const count = [...text].filter(char => /[㐀-鿿]/.test(char)).length;
        assert.ok(count >= 3 && count <= 10, text);
        assert.ok(!/[一不錯]/.test(text), text);
      }
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      assert.equal(choice.effect.kind, 'carry');
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
    }
  }
  assert.equal(mission.steps[0].choices[0].effect.sprite, 'img/tidy_room/toy_blocks.png');
  assert.equal(mission.steps[0].choices[1].effect.sprite, 'img/tidy_room/toy_car.png');
  for (const firstChoice of [0, 1]) {
    const selected = mission.steps[0].choices[firstChoice];
    const state = { choices: [firstChoice], completedEffects: [{ ...selected.effect }], step: 2 };
    const picked = resolveAdventureEffect(mission, state, mission.steps[1].choices[1].effect);
    assert.equal(picked.sprite, selected.image);
    assert.deepEqual(picked.from, selected.effect.to);
    assert.ok(picked.to.y < 65, '拿起後玩具靠近角色手邊並離開地面');
    state.completedEffects = state.completedEffects.filter(item => item.key !== picked.key);
    state.completedEffects.push({ ...picked });
    const stored = resolveAdventureEffect(mission, state, mission.steps[2].choices[1].effect);
    assert.equal(stored.sprite, selected.image);
    assert.deepEqual(stored.from, picked.to);
    assert.equal(stored.destination, 'img/tidy_room/toy_shelf.svg');
    assert.deepEqual(stored.to, { x: 75, y: 55 });
    const boxed = resolveAdventureEffect(mission, state, mission.steps[2].choices[0].effect);
    assert.deepEqual(boxed.to, { x: 76, y: 59 });
  }
  assert.ok(/整齊/.test(mission.end));

  const { createAdventure } = await import('../adventure.js');
  let state;
  let actions = 0;
  const game = createAdventure({ mission,
    speak: async () => {}, capture: async () => ({ done: Promise.resolve({ audio: new Blob(['audio']), spoke: true, ms: 800 }), stop() {} }),
    save: async () => {}, act: async () => { actions++; }, onChange: value => { state = value; }
  });
  await game.start();
  await game.choose(0);
  assert.equal(actions, 0, '只選選項時角色保持等待');
  assert.equal(state.phase, 'speak');
  await game.record();
  await game.stop();
  assert.equal(actions, 1, '錄下說話後角色才動作');
});

test('整理玩具所需關卡與圖像會離線保存', async () => {
  const worker = await (await import('node:fs/promises')).readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  for (const path of ['adventure_tidy_room.js', 'img/tidy_room/toy_blocks.png', 'img/tidy_room/toy_car.png', 'img/tidy_room/toy_shelf.svg']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
  }
});

// 建立日期：2026-12-12。核對澆水冒險的短句、錄音門檻、選擇連貫與離線素材。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');

test('幫植物澆水三步各有兩個短句選擇，說話後才行動', async () => {
  const mission = ADVENTURES.find(item => item.id === 'water_plant');
  assert.ok(mission);
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.steps.every(step => step.choices.length === 2));
  assert.deepEqual(mission.steps[2].choices.map(choice => choice.phrase), ['我把工具放架上', '我把工具放桌邊']);
  assert.ok(mission.scene.includes('img/plant_water/'));
  assert.ok(mission.mascot.includes('img/plant_water/'));
  assert.ok(/嫩芽喝到水/.test(mission.end));
  for (const sentence of [mission.intro, mission.end]) {
    const count = [...sentence].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(count >= 3 && count <= 10, sentence);
    assert.ok(!/[一不]/.test(sentence), sentence);
  }

  for (const step of mission.steps) {
    assert.equal(step.zhuyin.split(' ').length, [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length, step.prompt);
    for (const sentence of [step.prompt, ...step.choices.flatMap(choice => [choice.phrase, choice.reply])]) {
      const count = [...sentence].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(count >= 3 && count <= 10, sentence);
      assert.ok(!/[一不]/.test(sentence), sentence);
      assert.ok(!/錯|不對/.test(sentence), sentence);
    }
    for (const choice of step.choices) {
      assert.equal(choice.zhuyin.split(' ').length, [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length, choice.phrase);
    }
    for (const choice of step.choices) assert.ok(existsSync(resolve(root, choice.image)), choice.image);
  }

  const wateringChoice = mission.steps[1].choices[1];
  const state = { choices: [0, 1], completedEffects: [mission.steps[1].choices[1].effect], step: 2 };
  const returned = resolveAdventureEffect(mission, state, mission.steps[2].choices[0].effect);
  assert.equal(returned.sprite, wateringChoice.effect.sprite, '花架收回的是剛才拿來澆水的工具');
  assert.deepEqual(returned.from, wateringChoice.effect.to, '工具從嫩芽旁移動');
  assert.deepEqual(returned.to, { x: 86, y: 48 });
  const savedOnTable = resolveAdventureEffect(mission, state, mission.steps[2].choices[1].effect);
  assert.equal(savedOnTable.sprite, wateringChoice.effect.sprite);
  assert.deepEqual(savedOnTable.to, { x: 75, y: 75 });

  const { createAdventure } = await import('../adventure.js');
  let view;
  let actions = 0;
  const game = createAdventure({ mission, speak: async () => {}, save: async () => {}, act: async () => { actions++; },
    capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['voice']), heard: '', spoke: true, ms: 800 }) }),
    onChange: value => { view = value; }
  });
  await game.start();
  await game.choose(0);
  assert.equal(actions, 0, '選好圖片仍保持等待');
  assert.equal(view.phase, 'speak');
  await game.record();
  await game.stop();
  assert.equal(actions, 1, '完成錄音後角色才開始動作');
  assert.equal(view.phase, 'result');
});

test('澆水冒險的新圖和資料會列入離線快取', async () => {
  const { readFile } = await import('node:fs/promises');
  const worker = await readFile(resolve(root, 'sw.js'), 'utf8');
  for (const path of ['adventure_plant_water.js', 'img/plant_water/garden_dry.png', 'img/plant_water/garden_watered.png',
    'img/plant_water/bunny.png', 'img/plant_water/place_shelf.svg', 'img/plant_water/place_table.svg',
    'img/plant_water/focus_leaves.svg', 'img/plant_water/focus_soil.svg']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
    assert.ok(existsSync(resolve(root, path)), `缺少檔案 ${path}`);
  }
});

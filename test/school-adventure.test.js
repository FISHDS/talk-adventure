// 建立日期：2026-12-12。確認借文具、畫圖與歸還形成完整的說話互動。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');

test('學校借文具關卡保留原有關卡並提供三步錄音情境', () => {
  const mission = ADVENTURES.find(item => item.id === 'school_borrow_stationery');
  assert.ok(mission, '應新增獨立的學校借文具關卡');
  assert.equal(mission.steps.length, 3);
  assert.ok(ADVENTURES.some(item => item.id === 'find_bottle'), '既有關卡仍在');
  assert.ok(mission.stage.background.includes('school_borrow_bg'));
  assert.equal(mission.stage.destination, 'img/adventure_actions/school_paper_blank.svg');

  for (const sentence of [mission.intro, mission.end, ...mission.steps.flatMap(step => [step.prompt, ...step.choices.flatMap(choice => [choice.phrase, choice.reply])])]) {
    const count = (sentence.match(/[㐀-鿿]/g) || []).length;
    assert.ok(count >= 3 && count <= 10, sentence);
    assert.ok(!/[一不]/.test(sentence), sentence);
  }
  for (const step of mission.steps) {
    const count = (step.prompt.match(/[㐀-鿿]/g) || []).length;
    assert.equal(step.zhuyin.split(' ').length, count, step.prompt);
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      const phraseCount = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
      assert.equal(choice.zhuyin.split(' ').length, phraseCount, choice.phrase);
      assert.ok(existsSync(resolve(root, choice.image)), choice.image);
      assert.ok(choice.effect, choice.phrase);
      assert.equal(choice.effect.kind, 'carry');
    }
  }
});

test('借用的同一支鉛筆或蠟筆畫出所選圖案並按方式歸還', () => {
  const mission = ADVENTURES.find(item => item.id === 'school_borrow_stationery');
  assert.ok(mission, '應新增獨立的學校借文具關卡');
  assert.deepEqual(mission.steps.map(step => step.choices.length), [2, 2, 2]);
  for (const toolChoice of [0, 1]) for (const drawingChoice of [0, 1]) for (const returnChoice of [0, 1]) {
    const state = { choices: [toolChoice], completedEffects: [] };
    const tool = mission.steps[0].choices[toolChoice].image;
    const borrowed = resolveAdventureEffect(mission, state, mission.steps[0].choices[toolChoice].effect);
    assert.equal(borrowed.sprite, tool);
    state.completedEffects.push(borrowed);

    const draw = resolveAdventureEffect(mission, state, mission.steps[1].choices[drawingChoice].effect);
    assert.equal(draw.sprite, tool, '畫圖要沿用借到的文具');
    assert.deepEqual(draw.from, borrowed.to, '文具要從同學的位置開始移動');
    assert.ok(draw.destination.includes(drawingChoice === 0 ? 'sun' : 'tree'), '畫紙上要呈現孩子選的圖');
    state.completedEffects.push(draw);

    state.choices[1] = drawingChoice;
    state.step = 2;
    const resolvedReturn = resolveAdventureEffect(mission, state, mission.steps[2].choices[returnChoice].effect);
    assert.equal(resolvedReturn.sprite, tool, '歸還的是孩子借來的文具');
    assert.deepEqual(resolvedReturn.from, draw.to, '文具從畫圖位置移動');
    assert.equal(resolvedReturn.destination, draw.destination, '歸還後仍看得到所選圖畫');
    assert.equal(resolvedReturn.keep, true, '歸還結果留在畫面');
    assert.ok(resolvedReturn.key, '歸還後的文具留有場景位置');
    if (returnChoice === 0) assert.ok(Math.abs(resolvedReturn.to.x - resolvedReturn.actorFinal.x) <= 8, '親手交還時文具落在同學手邊');
    else {
      assert.ok(Math.abs(resolvedReturn.to.x - resolvedReturn.overlayPoint.x) <= 2, '筆放在筆盒開口內');
      assert.ok(Math.abs(resolvedReturn.to.y - resolvedReturn.overlayPoint.y) <= 4, '筆和筆盒開口保持貼近');
    }
  }
});

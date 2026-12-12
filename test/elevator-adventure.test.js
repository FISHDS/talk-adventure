import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

test('搭電梯保留三步選擇，錄音後的效果延續方向與同行結果', () => {
  const mission = ADVENTURES.find(item => item.id === 'elevator_ride');
  assert.ok(mission, '新增搭電梯關卡');
  assert.equal(mission.steps.length, 3);
  assert.deepEqual(mission.steps.map(step => step.choices.map(choice => choice.phrase)), [
    ['我想去樓上', '我想去樓下'],
    ['請牽我的手', '我站在你旁邊'],
    ['請等門打開', '請陪我出去']
  ]);
  const up = mission.steps[0].choices[0].effect;
  const down = mission.steps[0].choices[1].effect;
  assert.equal(mission.stage.destination, undefined, '開場方向尚未選擇時不顯示箭頭');
  assert.equal(up.background, down.background, '兩條路都要進入車廂');
  assert.equal(up.background, 'img/adventure_actions/elevator_inside.png', '關門後人物站在車廂內');
  assert.equal(up.backgroundDuring, 'img/adventure_actions/elevator_closed.png', '進入車廂時呈現關門過程');
  assert.notEqual(
    resolveAdventureEffect(mission, { step: 0, choices: [0] }, up).destination,
    resolveAdventureEffect(mission, { step: 0, choices: [1] }, down).destination,
    '樓上樓下路線要有不同方向提示'
  );
  assert.ok(mission.steps[1].choices[0].effect.actorFinal.x !== mission.steps[1].choices[1].effect.actorFinal.x,
    '牽手與並肩要有不同站位');
  for (const choice of mission.steps[2].choices) {
    assert.equal(choice.effect.kind, 'leave');
    assert.equal(choice.effect.doorOpen, true);
    assert.equal(choice.effect.companion, true);
  }
  const downArrival = resolveAdventureEffect(mission, { step: 2, choices: [1, 0] }, mission.steps[2].choices[0].effect);
  assert.equal(downArrival.destination,
    resolveAdventureEffect(mission, { step: 0, choices: [1] }, mission.steps[0].choices[1].effect).destination,
    '出電梯目的地需沿用所選方向');
  assert.equal(downArrival.background, 'img/adventure_actions/elevator_open_down.png');
});

test('搭電梯孩子說的短句有注音，情境圖都存在', () => {
  const mission = ADVENTURES.find(item => item.id === 'elevator_ride');
  for (const phrase of [mission.intro, mission.end, ...mission.steps.flatMap(step => [step.prompt, ...step.choices.flatMap(choice => [choice.phrase, choice.reply])])]) {
    const chars = (phrase.match(/[㐀-鿿]/g) || []).length;
    assert.ok(chars >= 3 && chars <= 10, phrase);
    assert.ok(!/[一不]/.test(phrase), phrase);
  }
  for (const step of mission.steps) {
    assert.equal(step.zhuyin.split(' ').length, (step.prompt.match(/[㐀-鿿]/g) || []).length, step.prompt);
    for (const choice of step.choices) {
      assert.equal(choice.zhuyin.split(' ').length, (choice.phrase.match(/[㐀-鿿]/g) || []).length, choice.phrase);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
    }
  }
});

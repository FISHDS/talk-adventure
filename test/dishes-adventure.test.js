// 飯後收拾生活冒險測試
// 建立日期：2026-12-12。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

test('飯後收拾三步選圖錄音後才行動，保留餐具與清潔成果', () => {
  const mission = ADVENTURES.find(item => item.id === 'dishes_after_meal');
  assert.ok(mission, '要加入飯後收拾生活冒險');
  assert.equal(mission.title, '飯後收拾');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.stage.background.endsWith('/dishes_kitchen.png'));
  assert.ok(mission.mascot.endsWith('/dishes/mascot.webp'));

  const phrases = [
    ['我收好碗', '我收好杯'],
    ['我用抹布擦', '我用紙巾擦'],
    ['我放進餐具籃', '請幫我放水槽']
  ];
  for (const [stepIndex, step] of mission.steps.entries()) {
    assert.equal(step.choices.length, 2);
    const promptCount = [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(promptCount >= 3 && promptCount <= 10, step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptCount, step.prompt);
    for (const [choiceIndex, choice] of step.choices.entries()) {
      assert.equal(choice.phrase, phrases[stepIndex][choiceIndex]);
      const phraseCount = [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(phraseCount >= 3 && phraseCount <= 10, choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, phraseCount, choice.phrase);
      const replyCount = [...choice.reply].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(replyCount >= 3 && replyCount <= 10, choice.reply);
      assert.ok(!/[一不]/.test(step.prompt + choice.phrase + choice.reply), `${step.prompt} ${choice.phrase} ${choice.reply}`);
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      assert.equal(choice.effect.kind, 'carry');
      assert.equal(choice.effect.keep, stepIndex !== 1);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      if (choice.effect.sprite !== '$firstToy') assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.sprite)), choice.effect.sprite);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.background)), choice.effect.background);
    }
  }
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.key === 'dishes-main'));
  assert.ok(mission.steps[1].choices.every(choice => choice.effect.key === 'dishes-wipe' && choice.effect.background.endsWith('/dishes_clean.png')));
  assert.ok(mission.steps[2].choices.every(choice => choice.effect.key === 'dishes-main'));
  assert.notDeepEqual(mission.steps[2].choices[0].effect.to, mission.steps[2].choices[1].effect.to);
  assert.equal(mission.steps[2].choices[1].effect.actorTarget.x, 76, '請幫忙時要靠近水槽');
  assert.equal(mission.steps[2].choices[0].image, 'img/adventure_actions/dishes_basket.svg');

  const selected = mission.steps[0].choices[1];
  const state = { choices: [1], completedEffects: [{ ...selected.effect }], step: 2 };
  const final = resolveAdventureEffect(mission, state, mission.steps[2].choices[0].effect);
  assert.equal(final.sprite, selected.image, '第三步應沿用第一步選的杯子');
  assert.deepEqual(final.from, { x: 29, y: 75 });
  assert.ok(/桌面也乾淨/.test(mission.end));
});

test('飯後收拾場景與動作素材都列入離線清單', async () => {
  const worker = await (await import('node:fs/promises')).readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  for (const path of ['adventure_dishes.js','dishes_kitchen.png','dishes_cleared.png','dishes_clean.png','dishes_towel.svg','dishes_basket.svg']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
  }
});

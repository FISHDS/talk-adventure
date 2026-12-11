// 建立日期：2026-12-11。測試市場買水果關卡的實際商品流向。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');

test('市場水果關卡有三個錄音選擇並讓水果一路跟到交易完成', () => {
  const mission = ADVENTURES.find(item => item.id === 'market_fruit');
  assert.ok(mission, '要加入獨立市場關卡');
  assert.equal(mission.steps.length, 3);
  for (const sentence of [mission.intro, mission.end]) {
    const count = (sentence.match(/[㐀-鿿]/g) || []).length;
    assert.ok(count >= 3 && count <= 10, sentence);
    assert.ok(!/[一不]/.test(sentence), sentence);
  }
  assert.ok(mission.stage.background.includes('market_stall'));
  assert.ok(existsSync(resolve(root, mission.stage.background)));
  for (const step of mission.steps) {
    const promptCount = (step.prompt.match(/[㐀-鿿]/g) || []).length;
    assert.ok(promptCount >= 3 && promptCount <= 10, step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptCount, step.prompt);
    for (const choice of step.choices) {
    const count = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
    assert.ok(count >= 3 && count <= 10, choice.phrase);
    assert.equal(choice.zhuyin.split(' ').length, count, choice.phrase);
    assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
    assert.ok(!/[一不]/.test(choice.reply), choice.reply);
    assert.ok(existsSync(resolve(root, choice.image)), choice.image);
    assert.equal(choice.effect.kind, 'carry', choice.phrase);
    const replyCount = (choice.reply.match(/[㐀-鿿]/g) || []).length;
    assert.ok(replyCount >= 3 && replyCount <= 10, choice.reply);
    assert.ok(!/[一不]/.test(choice.reply), choice.reply);
    }
  }

  for (const fruitChoice of [0, 1]) for (const packageChoice of [0, 1]) for (const paymentChoice of [0, 1]) {
    const state = { choices: [fruitChoice, packageChoice], completedEffects: [] };
    const pick = resolveAdventureEffect(mission, state, mission.steps[0].choices[fruitChoice].effect);
    state.completedEffects.push(pick);
    const pack = resolveAdventureEffect(mission, state, mission.steps[1].choices[packageChoice].effect);
    assert.equal(pack.sprite, mission.steps[0].choices[fruitChoice].image, '容器裡要是孩子選的水果');
    assert.deepEqual(pack.from, pick.to, '水果要從秤盤移動');
    state.completedEffects.push(pack);
    const payment = resolveAdventureEffect(mission, state, mission.steps[2].choices[paymentChoice].effect);
    assert.equal(payment.sprite, mission.steps[2].choices[paymentChoice].image);
    assert.ok(pack.destination, '包裝結果要留在畫面');
    assert.equal(pack.keep, true);
    if (packageChoice === 0) {
      assert.ok(pack.overlay?.includes('market_bag_front.svg'), '袋子前緣要蓋住水果下半部');
      assert.deepEqual(pack.overlayPoint, pack.destinationPoint, '袋子前緣要和袋身對齊');
    }
    assert.equal(payment.keep, true, '付款結果要留在畫面');
  }
});

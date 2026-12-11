import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

test('圖書館借書三次選擇都要說話後才搬動，並留下清楚的借書結果', () => {
  const mission = ADVENTURES.find(item => item.id === 'library_borrow');
  assert.ok(mission, '要有圖書館借書關');
  assert.equal(mission.title, '圖書館借書');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.stage.background.endsWith('/library/bg.webp'));
  assert.ok(mission.stage.destination.endsWith('/adventure_actions/library_counter.png'));
  for (const [index, step] of mission.steps.entries()) {
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      assert.equal(choice.effect.kind, 'carry', choice.phrase);
      assert.ok(choice.effect.sprite === choice.image || choice.effect.sprite === '$firstToy', choice.phrase);
      assert.equal(choice.effect.keep, true, choice.phrase);
      assert.equal(choice.effect.key, index === 1 ? 'library-card' : 'library-book', choice.phrase);
      if (index < 2) assert.notEqual(choice.effect.to.x, choice.effect.from.x, choice.phrase);
      assert.ok(!/[一不]/.test(step.prompt + choice.phrase), step.prompt + choice.phrase);
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      const chars = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
      assert.ok(chars >= 3 && chars <= 10, choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, chars, choice.phrase);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
    }
  }
  assert.ok(mission.steps[1].choices.every(choice => /館員/.test(choice.reply) && /借好|借好了/.test(choice.reply)),
    '兩種借書方式都要清楚說出館員辦好借書');
  assert.equal(mission.steps[2].choices[0].reply, '書拿好了，準備回家！');
  assert.match(mission.steps[2].choices[1].reply, /閱讀角/);
  assert.match(mission.steps[2].prompt, /借好書/);
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.to.x < 20 && choice.effect.actorFinal.x > 40),
    '第一步要把所選書和貓頭鷹分開顯示');
  const chosenBook = mission.steps[0].choices[1];
  const placedBook = { key: 'library-book', sprite: chosenBook.image, to: { x: 64, y: 65 } };
  const state = { choices: [1], completedEffects: [placedBook] };
  const homeEffect = resolveAdventureEffect(mission, state, mission.steps[2].choices[0].effect);
  assert.equal(homeEffect.sprite, chosenBook.image);
  assert.deepEqual(homeEffect.from, placedBook.to);
  assert.ok(homeEffect.to.x !== homeEffect.from.x);
  assert.match(mission.end, /借回家|借書好了/);
});

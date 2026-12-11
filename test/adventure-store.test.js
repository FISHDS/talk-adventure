// 建立日期：2026-12-11。便利商店關卡的規則與錄音後場景變化驗收。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { STORE_ADVENTURE } from '../adventure_store.js';
import { resolveAdventureEffect } from '../adventure_data.js';
import { createAdventure } from '../adventure.js';
import { adventureStageHtml } from '../adventure_scene.js';

test('便利商店關卡的六個說法都有對齊注音、圖卡與鼓勵回饋', () => {
  assert.equal(STORE_ADVENTURE.steps.length, 3);
  const phrases = STORE_ADVENTURE.steps.flatMap(step => step.choices);
  for (const step of STORE_ADVENTURE.steps) {
    assert.equal(step.zhuyin.split(' ').length, [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length, step.prompt);
    for (const choice of step.choices) {
      const count = [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(count >= 3 && count <= 10, choice.phrase);
      assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, count, choice.phrase);
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      assert.ok(choice.effect?.keep, choice.phrase);
    }
  }
  assert.equal(phrases.length, 6);
  assert.ok(!/KIWI|語言治療師/.test(JSON.stringify(STORE_ADVENTURE)));
});

test('便利商店三次選擇都要先錄音才演出，完成後保留所選商品、付款與帶走方式', async () => {
  const acted = [];
  let spoken = 0;
  const game = createAdventure({ mission: STORE_ADVENTURE, speak: async () => {},
    capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['voice']), heard: '', spoke: true, ms: 900 }) }),
    save: async () => {}, act: async effect => acted.push(effect), onChange() {} });
  await game.start();
  for (const [step, choice] of [0, 1, 0].entries()) {
    await game.choose(choice);
    assert.equal(acted.length, step, '選圖後、錄音前不能先改變場景');
    await game.record();
    await game.stop();
    spoken++;
    assert.equal(game.state.phase, 'result');
    assert.equal(game.state.choices[step], choice);
    assert.equal(acted.length, step + 1);
    if (step < 2) await game.next();
  }
  assert.equal(spoken, 3);
  assert.equal(game.state.phase, 'result');
  assert.equal(game.state.completedEffects.length, 2);
  const html = adventureStageHtml(STORE_ADVENTURE, game.state, String);
  assert.equal((html.match(/class="action-placed"/g) || []).length, 2);
  assert.ok(html.includes('img/store/c03.webp'));
  assert.ok(html.includes('store_card.png'));
  assert.ok(html.includes('store_bag.png'));
});

test('選茶葉蛋後，不論裝袋或手拿，帶走的都會是茶葉蛋', async () => {
  const state = { choices: [1], completedEffects: [STORE_ADVENTURE.steps[0].choices[1].effect] };
  const bagEffect = resolveAdventureEffect(STORE_ADVENTURE, state, STORE_ADVENTURE.steps[2].choices[0].effect);
  const handEffect = resolveAdventureEffect(STORE_ADVENTURE, state, STORE_ADVENTURE.steps[2].choices[1].effect);
  assert.equal(bagEffect.sprite, 'img/store/c04.webp');
  assert.equal(handEffect.sprite, 'img/store/c04.webp');
  assert.deepEqual(bagEffect.from, { x: 74, y: 73 });
  assert.deepEqual(handEffect.from, { x: 74, y: 73 });
  assert.equal(handEffect.to.x, 34, '手拿商品要露在角色身旁');
  assert.equal(bagEffect.destinationPoint.x, bagEffect.to.x);
  assert.equal(bagEffect.destinationPoint.y, 68);
  assert.equal(bagEffect.to.y, 52, '茶葉蛋要落在袋口內');
});

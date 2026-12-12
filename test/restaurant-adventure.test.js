import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const mission = ADVENTURES.find(item => item.id === 'restaurant_order');
const file = path => resolve(import.meta.dirname, '..', path);

test('餐廳關卡依序送上孩子選的主餐、飲料與餐具', () => {
  assert.ok(mission, '新增餐廳點餐關卡');
  assert.equal(mission.title, '餐廳點餐');
  assert.equal(mission.steps.length, 3);
  assert.ok(existsSync(file(mission.stage.background)));
  assert.ok(existsSync(file(mission.stage.destination)));
  assert.ok(existsSync(file(mission.mascot)));
  for (const [stepIndex, step] of mission.steps.entries()) {
    const promptLength = [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(promptLength >= 3 && promptLength <= 10, step.prompt);
    assert.ok(!/[一不]/.test(step.prompt), step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptLength);
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      const phraseLength = [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(phraseLength >= 3 && phraseLength <= 10, choice.phrase);
      assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, phraseLength);
      assert.ok(!/錯|不對/.test(choice.reply));
      assert.ok(choice.effect, choice.phrase);
      assert.equal(choice.effect.kind, 'carry', choice.phrase);
      assert.equal(choice.effect.sprite, choice.image, choice.phrase);
      assert.equal(choice.effect.keep, true, choice.phrase);
      assert.equal(choice.effect.key, ['restaurant-main', 'restaurant-drink', 'restaurant-extra'][stepIndex]);
      assert.ok(existsSync(file(choice.image)), choice.image);
      assert.ok(existsSync(file(choice.effect.sprite)), choice.effect.sprite);
    }
  }
  assert.match(mission.end, /餐點飲料|點的餐/);
});

test('服務生、三種補畫物件與餐廳關卡資料可離線載入', () => {
  const worker = readFileSync(file('sw.js'), 'utf8');
  assert.ok(worker.includes("'adventure_restaurant.js'"));
  for (const name of ['restaurant_water.png', 'restaurant_napkin.png', 'restaurant_ketchup.png']) {
    assert.ok(worker.includes(`'img/adventure_actions/${name}'`), `離線清單缺少 ${name}`);
    assert.ok(existsSync(file(`img/adventure_actions/${name}`)), `缺少 ${name}`);
  }
});

test('餐廳關卡加入後保留其餘十一個任務', () => {
  const previousMissions = [
    'find_bottle', 'borrow_toy', 'pack_bag', 'breakfast_shop', 'bus_ride', 'library_borrow',
    'store_run', 'park_play', 'market_fruit', 'rain_outing', 'barber_shop', 'restaurant_order'
  ];
  for (const id of [...previousMissions, 'dentist_checkup']) {
    assert.ok(ADVENTURES.some(item => item.id === id), `保留生活任務 ${id}`);
  }
  assert.equal(new Set(ADVENTURES.map(item => item.id)).size, ADVENTURES.length, '關卡代號不可重複');
});

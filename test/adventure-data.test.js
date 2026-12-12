import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import * as adventureData from '../adventure_data.js';
const { ADVENTURES } = adventureData;

test('每關各有三次有意義的選擇，句子與圖片符合孩子使用規則', () => {
  const originalMissions = ['find_bottle', 'borrow_toy', 'pack_bag', 'breakfast_shop', 'bus_ride', 'library_borrow', 'store_run', 'park_play', 'market_fruit', 'rain_outing', 'barber_shop', 'restaurant_order'];
  const ids = ADVENTURES.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length, '每關都要有不同的識別名稱');
  assert.ok(originalMissions.every(id => ids.includes(id)), '原有十二關都要保留');
  assert.ok(ids.includes('school_borrow_stationery'), '新增學校借文具關卡');
  assert.ok(ids.includes('restroom_hygiene'), '新增上廁所與洗手關卡');
  assert.ok(ids.includes('elevator_ride'), '新增搭電梯關卡');
  assert.ok(ids.includes('dentist_checkup'), '新增看牙醫關卡');
  for (const mission of ADVENTURES) {
    assert.equal(mission.steps.length, 3, mission.id);
    assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.scene)), mission.scene);
    assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.mascot)), mission.mascot);
    for (const step of mission.steps) {
      assert.equal(step.choices.length, 2, step.prompt);
      assert.equal(step.zhuyin.split(' ').length, (step.prompt.match(/[㐀-鿿]/g) || []).length, step.prompt);
      for (const choice of step.choices) {
        const chars = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
        assert.ok(chars >= 3 && chars <= 10, choice.phrase);
        assert.equal(choice.zhuyin.split(' ').length, chars, choice.phrase);
        assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
        assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
        assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      }
    }
  }
});

test('整理書包前兩步讓角色把所選物品搬進書包，物品會留在場景', () => {
  const mission = ADVENTURES.find(item => item.id === 'pack_bag');
  assert.ok(mission.stage?.background);
  assert.ok(mission.stage?.destination);
  for (const step of mission.steps.slice(0, 2)) {
    for (const choice of step.choices) {
      assert.equal(choice.effect?.kind, 'carry', choice.phrase);
      assert.equal(choice.effect?.sprite, choice.image, choice.phrase);
      assert.equal(choice.effect?.keep, true, choice.phrase);
      assert.ok(choice.effect?.from?.x >= 0 && choice.effect?.from?.x <= 100, choice.phrase);
      assert.ok(choice.effect?.to?.x >= 0 && choice.effect?.to?.x <= 100, choice.phrase);
      assert.ok(choice.effect.from.x !== choice.effect.to.x, choice.phrase);
    }
  }
});

test('每關每個選擇都會造成可見動作，不靠靜態圖片冒充完成', () => {
  for (const mission of ADVENTURES) {
    assert.ok(mission.stage, mission.id);
    assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.stage.background)), mission.id);
    if (mission.stage.destination) assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.stage.destination)), mission.id);
    for (const step of mission.steps) for (const choice of step.choices) {
      assert.ok(choice.effect, `${mission.id} ${choice.phrase}`);
      assert.ok(['carry', 'reveal', 'inspect', 'close', 'leave'].includes(choice.effect.kind), choice.phrase);
      assert.ok(choice.effect.sprite || choice.effect.destination || choice.effect.actorFinal, choice.phrase);
      if (choice.effect.sprite && !choice.effect.sprite.startsWith('$')) {
        assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.sprite)), choice.phrase);
      }
    }
  }
  const friends = ADVENTURES.find(item => item.id === 'borrow_toy');
  assert.equal(typeof adventureData.resolveAdventureEffect, 'function');
  const chosenBlocks = { choices: [1], completedEffects: [{ key: 'toy', sprite: friends.steps[0].choices[1].image, to: { x: 73, y: 66 } }] };
  const effect = adventureData.resolveAdventureEffect(friends, chosenBlocks, friends.steps[1].choices[0].effect);
  assert.equal(effect.sprite, friends.steps[0].choices[1].image);
  assert.deepEqual(effect.from, { x: 73, y: 66 });
});

test('早餐店每次點餐都會搬動所選物品，先前餐點留在餐盤旁', () => {
  const mission = ADVENTURES.find(item => item.id === 'breakfast_shop');
  assert.ok(mission, '要有早餐店取餐關卡');
  assert.equal(mission.scene, mission.stage.background, '選關卡片不要把原圖小河馬和活動角色疊成兩隻');
  assert.equal(mission.steps.length, 3);
  for (const [index, step] of mission.steps.entries()) {
    for (const choice of step.choices) {
      assert.equal(choice.effect.kind, 'carry', choice.phrase);
      assert.equal(choice.effect.sprite, choice.image, choice.phrase);
      assert.equal(choice.effect.keep, true, choice.phrase);
      assert.ok(choice.effect.to.x > choice.effect.from.x, choice.phrase);
      assert.equal(choice.effect.key, `breakfast-${index}`);
    }
  }
});

test('說門旁就讓水壺出現在門旁，說書包就出現在打開的書包', () => {
  const mission = ADVENTURES.find(item => item.id === 'find_bottle');
  const [door, bag] = mission.steps[1].choices.map(choice => choice.effect);
  assert.ok(door.to.x < 40);
  assert.ok(bag.to.x > 65);
  assert.ok(bag.destination.includes('backpack_open'));
});

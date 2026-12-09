import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../adventure_data.js';
import { adventureStageHtml } from '../adventure_scene.js';

const escapeHtml = text => String(text);

test('借玩具下一步沿用孩子選的積木，畫面不出現未解析的佔位字', () => {
  const mission = ADVENTURES.find(item => item.id === 'borrow_toy');
  const html = adventureStageHtml(mission, { phase: 'speak', step: 1, selected: 0, choices: [1],
    completedEffects: [{ key: 'toy', sprite: mission.steps[0].choices[1].image, to: { x: 73, y: 75 }, keep: true }] }, escapeHtml);
  assert.ok(html.includes('img/friends/c04.webp'));
  assert.ok(!html.includes('$firstToy'));
  assert.ok(!html.includes('NaN'));
  assert.ok(html.includes('turtle_friend.webp'));
});

test('書包收好後改成關上的樣子，已放進去的東西不浮在外面', () => {
  const mission = ADVENTURES.find(item => item.id === 'pack_bag');
  const html = adventureStageHtml(mission, { phase: 'result', step: 2, selected: 0, choices: [0, 1, 0],
    completedEffects: [mission.steps[0].choices[0].effect, mission.steps[1].choices[1].effect,
      mission.steps[2].choices[0].effect] }, escapeHtml);
  assert.ok(html.includes('img/backpack/c01.webp'));
  assert.ok(!html.includes('action-placed'));
});

test('角色搬完物品後站在物品旁，下一步仍從該位置出發', () => {
  const mission = ADVENTURES.find(item => item.id === 'pack_bag');
  const first = mission.steps[0].choices[0].effect;
  const state = { phase: 'choose', step: 1, selected: null, choices: [0], completedEffects: [first] };
  const html = adventureStageHtml(mission, state, escapeHtml);
  assert.match(html, /class="action-actor"[^>]*left:45%;top:68%/);
});

test('早餐店三次選擇後，餐盤旁只留下所選的食物與餐具', () => {
  const mission = ADVENTURES.find(item => item.id === 'breakfast_shop');
  const selected = [mission.steps[0].choices[1], mission.steps[1].choices[0], mission.steps[2].choices[1]];
  const html = adventureStageHtml(mission, { phase: 'result', step: 2, selected: 1, choices: [1, 0, 1],
    completedEffects: selected.map(choice => choice.effect) }, escapeHtml);
  assert.equal((html.match(/class="action-placed"/g) || []).length, 3);
  assert.ok(html.includes('img/breakfast/c04.webp'));
  assert.ok(html.includes('img/breakfast/c02.webp'));
  assert.ok(html.includes('img/breakfast/c07.webp'));
  assert.ok(!html.includes('img/breakfast/c01.webp'));
  assert.ok(html.includes('breakfast_plate.svg'));
});

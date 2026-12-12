// 建立日期：2026-12-13。倒垃圾與回收關卡及錄音門檻檢查。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, getAdventureStep, resolveAdventureEffect } from '../adventure_data.js';
import { createAdventure } from '../adventure.js';

const mission = ADVENTURES.find(item => item.id === 'recycling_day');
const file = path => resolve(import.meta.dirname, '..', path);

test('倒垃圾與回收關卡有三步雙選，兩種收尾都保留同一件成果', () => {
  assert.ok(mission);
  assert.equal(mission.title, '倒垃圾與回收');
  assert.equal(mission.steps.length, 3);
  assert.equal(mission.stage.background, 'img/recycling/bg_home.webp');
  assert.ok(!/[一不]/.test(`${mission.intro}${mission.end}`));
  for (const first of [0, 1]) {
    const state = { step: 0, choices: [first], completedEffects: [] };
    const steps = [getAdventureStep(mission, state, 0), getAdventureStep(mission, state, 1), getAdventureStep(mission, state, 2)];
    assert.equal(steps.length, 3);
    for (const step of steps) {
    assert.equal(step.choices.length, 2);
    for (const phrase of [step.prompt, ...step.choices.map(item => item.phrase)]) {
      const count = [...phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(count >= 3 && count <= 10, phrase);
      assert.ok(!/[一不]/.test(phrase), phrase);
    }
    for (const choice of step.choices) {
      assert.ok(!/錯|不對/.test(choice.reply));
      assert.ok(!/[一不]/.test(`${choice.label}${choice.reply}`));
      assert.ok(choice.effect?.keep);
      assert.ok(existsSync(file(choice.image)), choice.image);
      if (choice.effect.sprite && !choice.effect.sprite.startsWith('$')) assert.ok(existsSync(file(choice.effect.sprite)), choice.effect.sprite);
    }
    }
  }
  const worker = readFileSync(file('sw.js'), 'utf8');
  for (const path of ['adventure_recycling.js', 'img/recycling/bg_home.webp', 'img/recycling/bg_sort.webp', 'img/recycling/bg_handoff.webp', 'img/recycling/mascot.webp', 'img/recycling/bottle.svg', 'img/recycling/bag.svg', 'img/recycling/bin.svg', 'img/recycling/truck.svg', 'img/recycling/family.svg', 'img/recycling/holding_hands.svg']) assert.ok(worker.includes(`'${path}'`), path);
});

test('兩條路線的後續每個選擇組合都合理、安全並正確完成', async () => {
  for (const first of [0, 1]) for (const second of [0, 1]) for (const third of [0, 1]) {
    const route = [first, second, third];
    const saved = [];
    const game = createAdventure({ mission, speak: async () => {}, capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['speech']), heard: '', spoke: true, ms: 800 }) }), save: async row => saved.push(row), act: async () => {}, onChange() {} });
    await game.start();
    for (let step = 0; step < route.length; step++) {
      const choice = route[step];
      const content = getAdventureStep(mission, game.state);
      assert.equal(content.choices.length, 2);
      await game.choose(choice);
      await game.record();
      await game.stop();
      assert.equal(game.state.phase, 'result');
      assert.equal(saved.at(-1).target, content.choices[choice].phrase);
      await game.next();
    }
    assert.equal(game.state.phase, 'done');
    assert.equal(saved.length, 3);
    const routeScene = first === 0 ? 'img/recycling/bg_sort.webp' : 'img/recycling/bg_handoff.webp';
    const finalEffect = game.state.completedEffects.at(-1);
    assert.equal(finalEffect.background, routeScene);
    assert.equal(finalEffect.sprite, first === 0 ? 'img/recycling/bottle.svg' : 'img/recycling/bag.svg');
    const expectedTarget = first === 0
      ? (third === 0 ? { x: 60, y: 81 } : { x: 77, y: 64 })
      : (third === 0 ? { x: 63, y: 25 } : { x: 54, y: 25 });
    assert.deepEqual(finalEffect.to, expectedTarget);
  }
});

test('無聲錄音不前進、不存錄音，孩子可留在本步重說', async () => {
  const saved = [];
  const game = createAdventure({ mission, speak: async () => {}, capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['quiet']), heard: '', spoke: false, ms: 1100 }) }), save: async row => saved.push(row), onChange() {} });
  await game.start(); await game.choose(0); await game.record(); await game.stop();
  assert.equal(game.state.phase, 'speak');
  assert.equal(game.state.quietRetry, true);
  await game.next();
  assert.equal(game.state.step, 0);
  assert.equal(saved.length, 0);
});

// 建立日期：2026-12-13。驗收打電話給阿嬤的選擇、回應時序與離線素材。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');

test('打電話給阿嬤三步各有兩種有意義的說法與對應回應', async () => {
  const mission = ADVENTURES.find(item => item.id === 'grandma_call');
  assert.ok(mission, '冒險清單包含打電話給阿嬤');
  assert.equal(mission.requireVoice, true);
  assert.equal(mission.listener, '阿嬤', '任務對話對象清楚標示為阿嬤');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.steps.every(step => step.choices.length === 2));
  assert.deepEqual(mission.steps.map(step => step.choices.map(choice => choice.phrase)), [
    ['阿嬤午安', '阿嬤早安'],
    ['我今天畫太陽', '我今天玩積木'],
    ['阿嬤下次見', '阿嬤晚安']
  ]);
  for (const sentence of [mission.intro, mission.end, ...mission.steps.flatMap(step => [step.prompt, ...step.choices.flatMap(choice => [choice.phrase, choice.reply])])]) {
    const count = [...sentence].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(count >= 3 && count <= 10, `${sentence} 字數應為三至十字`);
    assert.ok(!/[一不]/.test(sentence), `${sentence} 避開指定字`);
    assert.ok(!/錯|不對/.test(sentence), `${sentence} 只使用鼓勵語氣`);
  }
  for (const step of mission.steps) for (const choice of step.choices) {
    assert.equal(choice.zhuyin.split(' ').length, [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length, choice.phrase);
    assert.ok(existsSync(resolve(root, choice.image)), choice.image);
    assert.ok(choice.effect);
  }

  const { createAdventure } = await import('../adventure.js');
  let view;
  let actions = 0;
  const capture = spoken => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['sound']), heard: '', spoke: spoken, ms: spoken ? 800 : 0 }) });
  const game = createAdventure({ mission, speak: async () => {}, save: async () => {}, act: async () => { actions++; },
    capture: async () => capture(false), onChange: value => { view = value; } });
  await game.start(); await game.choose(0); await game.record(); await game.stop();
  assert.equal(view.phase, 'speak', '無聲錄音留在原步驟');
  assert.equal(actions, 0, '無聲時阿嬤不行動');
  game.cancel();
  const voiceGame = createAdventure({ mission, speak: async () => {}, save: async () => {}, act: async () => { actions++; },
    capture: async () => capture(true), onChange: value => { view = value; } });
  await voiceGame.start(); await voiceGame.choose(0);
  assert.equal(actions, 0, '選擇句子後阿嬤仍等待孩子錄音');
  await voiceGame.record(); await voiceGame.stop();
  assert.equal(actions, 1, '有聲錄音後阿嬤才回應');
  assert.equal(view.phase, 'result');
});

test('打電話插圖列入離線快取，八種路線成果都能保留', async () => {
  const mission = ADVENTURES.find(item => item.id === 'grandma_call');
  const worker = readFileSync(resolve(root, 'sw.js'), 'utf8');
  const art = ['scene_waiting.webp', 'grandma.png', 'grandma_listen.png', 'sun_drawing.svg', 'blocks.svg', 'morning.svg', 'noon.svg', 'phone_goodbye.svg', 'phone_night.svg'];
  for (const name of art) {
    const path = `img/grandma_call/${name}`;
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
    assert.ok(existsSync(resolve(root, path)), `缺少 ${path}`);
  }
  const { adventureStageHtml } = await import('../adventure_scene.js');
  const waitingHtml = adventureStageHtml(mission, { phase: 'choose', step: 0, selected: null, choices: [], completedEffects: [] }, value => value);
  assert.match(waitingHtml, /visibility:hidden/, '阿嬤等孩子先開口才出現在電話裡');
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
    const choices = [a, b, c];
    const state = { phase: 'done', step: 3, selected: null, choices, completedEffects: choices.map((choice, step) => resolveAdventureEffect(mission, { choices, step: step + 1, completedEffects: [] }, mission.steps[step].choices[choice].effect)) };
    const html = adventureStageHtml(mission, state, value => value);
    assert.ok(html.includes(`data-mission="grandma_call"`));
    assert.ok(html.includes(`src="${mission.steps[1].choices[b].effect.sprite}"`), '保留孩子分享的圖畫或積木');
    assert.ok(html.includes('grandma.png'), '完成後仍保留阿嬤角色');
    assert.ok(html.includes('sun_drawing.svg') || html.includes('blocks.svg'), '孩子分享的成果留在最後畫面');
    assert.ok(html.includes(`src="${mission.steps[2].choices[c].effect.actorImage}"`), '道別後才換成揮手的阿嬤');
  }
});

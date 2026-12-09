import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdventure } from '../adventure.js';

const mission = {
  id: 'find_bottle', title: '找水壺', theme: 'after_school',
  intro: '水壺去哪裡了？', end: '你帶著小松鼠找到水壺了！',
  steps: [
    { prompt: '先去哪裡找？', choices: [
      { label: '看書包', phrase: '我想看書包', reply: '好，我們看看書包。' },
      { label: '問朋友', phrase: '請你幫我找', reply: '好，我們一起找。' }
    ] },
    { prompt: '接著做什麼？', choices: [
      { label: '拿水壺', phrase: '我拿到水壺', reply: '水壺拿到了！' }
    ] }
  ]
};

test('孩子選路、開口後，角色依選擇回應並完成任務；辨識文字不負責判分', async () => {
  const spoken = [];
  const saved = [];
  const game = createAdventure({ mission, speak: async value => spoken.push(value),
    capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['聲音']), heard: '辨識成別的話', spoke: true, ms: 1000 }) }),
    save: async (record, audio) => { saved.push(record); assert.ok(audio.size); }, onChange() {} });
  await game.start();
  assert.equal(game.state.phase, 'choose');
  await game.choose(1);
  assert.equal(game.state.phase, 'speak');
  await game.record();
  await game.stop();
  assert.equal(game.state.phase, 'result');
  assert.equal(game.state.choices[0], 1);
  assert.equal(saved[0].game, 'adventure');
  assert.equal(saved[0].target, '請你幫我找');
  assert.equal(saved[0].hit, null);
  assert.ok(spoken.includes('好，我們一起找。'));
  await game.next();
  await game.choose(0);
  await game.record();
  await game.stop();
  await game.next();
  assert.equal(game.state.phase, 'done');
  assert.ok(spoken.includes(mission.end));
});

test('麥克風被拒絕或沒偵測到聲音時不能跳關，重新說話後才能繼續', async () => {
  const saved = [];
  let attempts = 0;
  const game = createAdventure({ mission, speak: async () => {}, capture: async () => {
    attempts++;
    if (attempts === 1) throw new Error('拒絕麥克風');
    return { stop() {}, done: Promise.resolve(attempts === 2
      ? { audio: new Blob(['安靜']), heard: '', spoke: false, ms: 1000 }
      : { audio: new Blob(['說話']), heard: '', spoke: true, ms: 1000 }) };
  },
    save: async record => saved.push(record), onChange() {} });
  await game.start();
  await game.choose(0);
  await game.record();
  assert.equal(game.state.phase, 'speak');
  assert.equal(game.state.micUnavailable, true);
  assert.equal(game.continueByTap, undefined);
  await game.next();
  assert.equal(game.state.step, 0);
  await game.record();
  await game.stop();
  assert.equal(game.state.phase, 'speak');
  await game.next();
  assert.equal(game.state.step, 0);
  assert.equal(saved.length, 0);
  await game.record();
  await game.stop();
  assert.equal(game.state.phase, 'result');
  assert.equal(saved.length, 1);
  await game.next();
  assert.equal(game.state.step, 1);
});

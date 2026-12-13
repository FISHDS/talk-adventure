import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../game.js';

test('一題先示範再錄音；疑似不同時只重試一次，孩子只聽到鼓勵', async () => {
  const spoken = [];
  const saved = [];
  const answers = ['飛機', '火箭'];
  const game = createGame({ theme: 'space', words: [['火箭', '']], indexes: [0],
    speak: async text => spoken.push(text),
    capture: async () => ({ done: Promise.resolve({ audio: new Blob(['音']), heard: answers.shift() }), stop() {} }),
    save: async (record, audio) => { saved.push(record); assert.ok(audio.size); },
    praise: () => '好棒喔！', onChange: () => {} });
  await game.next();
  assert.equal(game.state.phase, 'ready');
  await game.record();
  await game.stop();
  assert.equal(game.state.phase, 'retry');
  assert.equal(saved[0].hit, 0);
  assert.equal(saved[0].try, 1);
  await game.retry();
  await game.record();
  await game.stop();
  assert.equal(saved[1].try, 2);
  assert.equal(game.state.phase, 'praise');
  assert.ok(spoken.includes('你說出火箭了！')); // 先聽見說出的詞，再聽見具體稱讚
  assert.equal(spoken.at(-1), '好棒喔！');
  assert.ok(spoken.every(text => !text.includes('錯') && !text.includes('不對')));
});

test('辨識空白仍保存錄音並可結束本輪', async () => {
  const saved = [];
  const game = createGame({ theme: 'zoo', words: [['大象', '']], indexes: [0],
    speak: async () => {}, capture: async () => ({ done: Promise.resolve({ audio: new Blob(['音']), heard: '' }), stop() {} }),
    save: async record => saved.push(record), praise: () => '你好勇敢！', onChange: () => {} });
  await game.next();
  await game.record();
  await game.stop();
  assert.equal(saved[0].hit, null);
  assert.equal(game.state.phase, 'praise');
  await game.next();
  assert.equal(game.state.phase, 'done');
});

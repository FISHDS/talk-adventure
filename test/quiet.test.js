import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../game.js';
import { startCapture } from '../core.js';

// 依序回傳每次錄音的結果
function makeGame(results, words = [['蘋果', ''], ['香蕉', '']]) {
  const spoken = [];
  const saved = [];
  const game = createGame({ theme: 't', words, indexes: words.map((_, i) => i),
    speak: async text => spoken.push(text),
    capture: async () => ({ done: Promise.resolve({ audio: new Blob(['音']), ...results.shift() }), stop() {} }),
    save: async record => saved.push(record), praise: () => '好棒喔！', onChange: () => {} });
  return { game, spoken, saved };
}
const say = async game => { await game.record(); await game.stop(); };

test('沒出聲就不稱讚、不存紀錄，請孩子再說一次', async () => {
  const { game, spoken, saved } = makeGame([{ heard: '', spoke: false, ms: 3000 }]);
  await game.next();
  await say(game);
  assert.equal(game.state.phase, 'ready');
  assert.equal(game.state.quiet, 1);
  assert.equal(saved.length, 0);
  assert.ok(spoken.at(-1).includes('還沒聽到你的聲音'));
  assert.ok(!spoken.includes('好棒喔！'));
});

test('按下去馬上停（不到半秒）也算沒出聲', async () => {
  const { game, spoken } = makeGame([{ heard: '', spoke: null, ms: 200 }]);
  await game.next();
  await say(game);
  assert.equal(game.state.phase, 'ready');
  assert.ok(!spoken.includes('好棒喔！'));
});

test('連續三次沒出聲就溫和地跳到下一張', async () => {
  const quiet = { heard: '', spoke: false, ms: 3000 };
  const { game, spoken, saved } = makeGame([quiet, { ...quiet }, { ...quiet }]);
  await game.next();
  await say(game); await say(game); await say(game);
  assert.equal(game.state.index, 1);
  assert.equal(game.state.target, '香蕉');
  assert.equal(game.state.phase, 'ready');
  assert.equal(game.state.quiet, 0);
  assert.equal(saved.length, 0);
  assert.ok(spoken.some(text => text.includes('沒關係')));
  assert.ok(!spoken.includes('好棒喔！'));
});

test('最後一張連續三次沒出聲就結束本輪', async () => {
  const quiet = { heard: '', spoke: false, ms: 3000 };
  const { game } = makeGame([quiet, { ...quiet }, { ...quiet }], [['蘋果', '']]);
  await game.next();
  await say(game); await say(game); await say(game);
  assert.equal(game.state.phase, 'done');
});

test('說對了：說出他講的詞再稱讚', async () => {
  const { game, spoken, saved } = makeGame([{ heard: '蘋果', spoke: true, ms: 1500 }]);
  await game.next();
  await say(game);
  assert.equal(game.state.phase, 'praise');
  assert.equal(game.state.result, 'hit');
  assert.equal(saved[0].hit, 1);
  assert.ok(spoken.includes('你說出蘋果了！'));
  assert.equal(spoken.at(-1), '好棒喔！');
});

test('有出聲但沒聽懂：溫和回應，不說好棒', async () => {
  const { game, spoken, saved } = makeGame([{ heard: '', spoke: true, ms: 1500 }]);
  await game.next();
  await say(game);
  assert.equal(game.state.phase, 'praise');
  assert.equal(game.state.result, 'heard');
  assert.equal(saved.length, 1);
  assert.ok(spoken.at(-1).includes('我聽到你的聲音'));
  assert.ok(!spoken.includes('好棒喔！'));
});

test('第二次還是說別的：溫和回應，不說好棒，也不說錯', async () => {
  const { game, spoken } = makeGame([{ heard: '汽車', spoke: true, ms: 1500 }, { heard: '汽車', spoke: true, ms: 1500 }]);
  await game.next();
  await say(game);
  await game.retry();
  await say(game);
  assert.equal(game.state.result, 'heard');
  assert.ok(!spoken.includes('好棒喔！'));
  assert.ok(spoken.every(text => !text.includes('錯') && !text.includes('不對')));
});

test('錄音回報有沒有聲音與長度', async () => {
  async function run(level) {
    let tick;
    class Recorder {
      constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
      start() { this.state = 'recording'; }
      stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['音']) }); this.onstop(); }
    }
    class Ctx {
      createAnalyser() { return { fftSize: 0, getByteTimeDomainData: wave => wave.fill(128 + level) }; }
      createMediaStreamSource() { return { connect() {} }; }
      close() {}
    }
    const env = { MediaRecorder: Recorder, AudioContext: Ctx,
      navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
      setTimeout: () => 1, clearTimeout() {}, setInterval(fn) { tick = fn; return 2; }, clearInterval() {} };
    const capture = await startCapture(env, () => {}, { transcribe: false });
    tick(); tick();
    capture.stop();
    return capture.done;
  }
  const silent = await run(0);
  assert.equal(silent.spoke, false);
  assert.equal(typeof silent.ms, 'number');
  const soft = await run(2); // 很小聲（約 0.016）也要算有出聲，怕生的孩子常常講很小聲
  assert.equal(soft.spoke, true);
});

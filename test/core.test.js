import test from 'node:test';
import assert from 'node:assert/strict';
import { matchWord, makePraise, makeRound, startCapture } from '../core.js';

const theme = { words: [['太空人', '航天員'], ['火箭', ''], ['月亮', '月球']] };

test('目標詞與同義詞都算一樣，其他回答只標疑似', () => {
  assert.equal(matchWord('那是航天員！', theme.words[0]), true);
  assert.equal(matchWord('是月球', theme.words[2]), true);
  assert.equal(matchWord('那是飛機', theme.words[1]), false);
  assert.equal(matchWord('', theme.words[1]), null);
});

test('一輪選五張圖，誇獎至少三十種且不連續重複', () => {
  assert.equal(makeRound({ words: Array.from({ length: 15 }, (_, i) => [`詞${i}`]) }, () => .5).length, 5);
  const praise = makePraise(() => 0);
  const spoken = Array.from({ length: 40 }, () => praise());
  assert.ok(new Set(spoken).size >= 30);
  assert.ok(spoken.every((p, i) => i === 0 || p !== spoken[i - 1]));
});

test('錄音與辨識同時開始，辨識沒有結果仍交回聲音', async () => {
  let recognition;
  let recorder;
  let stopped = false;
  class Recorder {
    static isTypeSupported() { return true; }
    constructor() { recorder = this; this.state = 'inactive'; this.mimeType = 'audio/webm;codecs=opus'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['聲音']) }); this.onstop(); }
  }
  class Recognition {
    constructor() { recognition = this; }
    start() { this.started = true; }
    stop() { stopped = true; }
  }
  const stream = { getTracks: () => [{ stop() { stopped = true; } }] };
  const env = { MediaRecorder: Recorder, SpeechRecognition: Recognition,
    navigator: { mediaDevices: { getUserMedia: async () => stream } },
    setTimeout: () => 1, clearTimeout: () => {} };
  const capture = await startCapture(env);
  assert.equal(recorder.state, 'recording');
  assert.equal(recognition.lang, 'zh-TW');
  assert.equal(recognition.started, true);
  capture.stop();
  const result = await capture.done;
  assert.ok(result.audio.size > 0);
  assert.equal(result.heard, '');
  assert.equal(stopped, true);
});

test('辨識可回傳文字，錄音仍以八秒為上限', async () => {
  let recognition;
  let timeout;
  class Recorder {
    constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['音']) }); this.onstop(); }
  }
  const env = { MediaRecorder: Recorder,
    SpeechRecognition: class { constructor() { recognition = this; } start() {} stop() {} },
    navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
    setTimeout(fn, ms) { timeout = { fn, ms }; return 1; }, clearTimeout() {} };
  const capture = await startCapture(env);
  recognition.onresult({ results: [{ isFinal: true, 0: { transcript: '火箭' } }] });
  assert.equal(timeout.ms, 8000);
  timeout.fn();
  const result = await capture.done;
  assert.equal(result.heard, '火箭');
});

test('家長示範錄音不啟動語音轉文字', async () => {
  let recognitionStarted = false;
  class Recorder {
    constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['示範']) }); this.onstop(); }
  }
  const env = { MediaRecorder: Recorder,
    SpeechRecognition: class { start() { recognitionStarted = true; } },
    navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
    setTimeout: () => 1, clearTimeout: () => {} };
  const capture = await startCapture(env, () => {}, { transcribe: false });
  capture.stop();
  await capture.done;
  assert.equal(recognitionStarted, false);
});

test('停止錄音後仍等待語音辨識最後一句', async () => {
  class Recorder {
    constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['聲音']) }); this.onstop(); }
  }
  class Recognition {
    start() {}
    stop() {
      setTimeout(() => this.onresult({ results: [{ isFinal: true, 0: { transcript: '火箭' } }] }), 30);
      setTimeout(() => this.onend?.(), 45);
    }
  }
  const capture = await startCapture({ MediaRecorder: Recorder, SpeechRecognition: Recognition,
    navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } },
    setTimeout: () => 1, clearTimeout: () => {} });
  capture.stop();
  assert.equal((await capture.done).heard, '火箭');
});

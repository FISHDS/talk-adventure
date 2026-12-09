import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';

test('拼音小卡：點卡片會念，說句子遊戲錄音後出現在家長區', async () => {
  const listeners = {};
  const app = { innerHTML: '', addEventListener(name, callback) { listeners[name] = callback; } };
  const message = { textContent: '' };
  globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? message : null; } };
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  globalThis.indexedDB = fakeIndexedDB();
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } } });
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { queueMicrotask(() => utterance.onend?.()); } };
  globalThis.MediaRecorder = class {
    constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['聲音']) }); this.onstop(); }
  };
  globalThis.SpeechRecognition = class { start() {} stop() { queueMicrotask(() => this.onend?.()); } };
  await import('../data/talk_data.js');
  await import('../app.js');
  const waitFor = async predicate => {
    for (let i = 0; i < 100; i++) { if (predicate()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
    throw new Error(`畫面逾時：${app.innerHTML.slice(0, 150)}`);
  };
  const click = action => listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset: { action } } : null; } } });
  const spoken = [];
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { spoken.push(utterance.text); queueMicrotask(() => utterance.onend?.()); } };
  const clickWith = dataset => listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset, classList: { add() {}, remove() {} } } : null; } } });
  await waitFor(() => app.innerHTML.includes('家長區（長按'));
  click('pinyin');
  await waitFor(() => app.innerHTML.includes('py-card'));
  clickWith({ action: 'pinyin-page', page: '0' }); // 切到基礎單字「動物」頁（預設是首頁選的主題）
  await waitFor(() => app.innerHTML.includes('小貓喵喵叫') || app.innerHTML.includes('🐱'));
  clickWith({ action: 'py-say', i: '0' });
  assert.ok(spoken.includes('貓，小貓'));
  click('py-start');
  await waitFor(() => app.innerHTML.includes('data-action="record"'));
  assert.ok(app.innerHTML.includes('py-game') && app.innerHTML.includes('回拼音小卡'));
  assert.ok(spoken.some(text => /。$/.test(text)), '示範時念整句');
  click('record');
  await waitFor(() => app.innerHTML.includes('data-action="stop"'));
  await new Promise(resolve => setTimeout(resolve, 600)); // 模擬孩子說了一會兒（新規則：不到半秒就按停算沒出聲）
  click('stop');
  await waitFor(() => app.innerHTML.includes('data-action="next"'));
  click('home');
  await waitFor(() => app.innerHTML.includes('py-card'));
  click('home');
  await waitFor(() => app.innerHTML.includes('家長區（長按'));
  listeners.pointerdown({ target: { id: 'parent-entry' } });
  await waitFor(() => app.innerHTML.includes('小朋友的錄音'));
  assert.ok(app.innerHTML.includes('示範'));
  assert.ok(app.innerHTML.includes('<audio controls'));
  assert.ok(app.innerHTML.includes('刪除這段錄音'));
  assert.ok(!app.innerHTML.includes('你錯了'));
});

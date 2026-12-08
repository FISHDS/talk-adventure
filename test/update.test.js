import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';

// 網站有新版時：在首頁就自動換；正在玩的時候不打斷，回到首頁才換
test('有新版時，遊戲中不打斷，回到首頁才自動重新整理', async () => {
  const listeners = {};
  const swListeners = {};
  let reloads = 0;
  const app = { innerHTML: '', addEventListener(name, callback) { listeners[name] = callback; } };
  globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? { textContent: '' } : null; } };
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  globalThis.indexedDB = fakeIndexedDB();
  globalThis.location = { reload() { reloads++; } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
    mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) },
    serviceWorker: { controller: {}, addEventListener(name, cb) { swListeners[name] = cb; }, register: async () => {} } } });
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { queueMicrotask(() => utterance.onend?.()); } };
  await import('../data/talk_data.js');
  await import('../app.js');
  const waitFor = async predicate => {
    for (let i = 0; i < 100; i++) { if (predicate()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
    throw new Error(`畫面逾時：${app.innerHTML.slice(0, 150)}`);
  };
  const click = action => listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset: { action } } : null; } } });
  await waitFor(() => app.innerHTML.includes('家長區（長按'));
  click('start');
  await waitFor(() => app.innerHTML.includes('data-action="record"'));
  swListeners.controllerchange();
  assert.equal(reloads, 0, '遊戲中不可以重新整理');
  click('home');
  await waitFor(() => reloads > 0);
  assert.equal(reloads, 1);
});

test('在首頁時有新版就馬上換；第一次打開網站不重新整理', async () => {
  // 用子程序各自載入一次 app.js，避免與上一個測試共用狀態
  const { execFileSync } = await import('node:child_process');
  const run = controller => execFileSync(process.execPath, ['test/update-helper.mjs', controller ? '1' : '0'], { encoding: 'utf8' }).trim();
  assert.equal(run(true), 'reloads=1');
  assert.equal(run(false), 'reloads=0');
});

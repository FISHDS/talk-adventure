import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';

// 主題很多時，點下面的主題要讓孩子馬上看得出「換了」
test('點主題後捲回最上面、換吉祥物，並念出開場白', async () => {
  const listeners = {};
  const spoken = [];
  const scrolls = [];
  const app = { innerHTML: '', addEventListener(name, callback) { listeners[name] = callback; } };
  globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? { textContent: '' } : null; } };
  globalThis.window = globalThis;
  globalThis.scrollTo = options => scrolls.push(options);
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  globalThis.indexedDB = fakeIndexedDB();
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { spoken.push(utterance.text); queueMicrotask(() => utterance.onend?.()); } };
  await import('../data/talk_data.js');
  await import('../app.js');
  for (let i = 0; i < 100 && !app.innerHTML.includes('家長區（長按'); i++) await new Promise(r => setTimeout(r, 20));
  const key = Object.keys(globalThis.TALK_THEMES).at(-1);
  listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset: { action: 'theme', theme: key } } : null; } } });
  await new Promise(r => setTimeout(r, 20));
  assert.ok(app.innerHTML.includes(`img/${key}/mascot.webp" alt="${globalThis.TALK_THEMES[key].name}的吉祥物`), '最上面換成新主題的吉祥物');
  assert.equal(scrolls.at(-1)?.top, 0, '捲回最上面');
  assert.equal(spoken.at(-1), globalThis.TALK_THEMES[key].greet, '吉祥物念開場白');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';

test('首頁可進入生活冒險，選路後只能靠說話推進', async () => {
  const listeners = {};
  const app = { innerHTML: '', addEventListener(name, callback) { listeners[name] = callback; } };
  const message = { textContent: '' };
  globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? message : null; } };
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  globalThis.indexedDB = fakeIndexedDB();
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { queueMicrotask(() => utterance.onend?.()); } };
  await import('../data/talk_data.js');
  await import('../app.js');
  const until = async predicate => {
    for (let i = 0; i < 100; i++) { if (predicate()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
    throw new Error(`畫面逾時：${app.innerHTML.slice(0, 150)}`);
  };
  const click = dataset => listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset } : null; } } });
  await until(() => app.innerHTML.includes('家長區（長按'));
  assert.ok(app.innerHTML.includes('生活冒險'));
  click({ action: 'adventures' });
  await until(() => app.innerHTML.includes('找水壺') && app.innerHTML.includes('借玩具') &&
    app.innerHTML.includes('整理書包') && app.innerHTML.includes('早餐店取餐') &&
    app.innerHTML.includes('圖書館借書') && app.innerHTML.includes('便利商店買東西') &&
    app.innerHTML.includes('公園一起玩') && app.innerHTML.includes('市場買水果') && app.innerHTML.includes('下雨天出門'));
  click({ action: 'adventure-start', mission: 'find_bottle' });
  await until(() => app.innerHTML.includes('先去哪裡找'));
  assert.ok(app.innerHTML.includes('img/after_school/bg.webp'));
  assert.ok(app.innerHTML.includes('ㄒㄧㄢ'), '問題先顯示大注音');
  click({ action: 'adventure-choose', choice: '1' });
  await until(() => app.innerHTML.includes('ㄑㄧㄥˇ'));
  assert.ok(app.innerHTML.includes('adventure-record'));
  assert.equal(app.innerHTML.includes('adventure-tap'), false);
  assert.equal(app.innerHTML.includes('先用圖片繼續'), false);
  click({ action: 'adventure-tap' });
  assert.equal(app.innerHTML.includes('小松鼠來幫忙'), false);
  click({ action: 'adventure-next' });
  assert.equal(app.innerHTML.includes('水壺躲在哪裡'), false);
  click({ action: 'adventures' });
  click({ action: 'adventure-start', mission: 'pack_bag' });
  await until(() => app.innerHTML.includes('先放什麼'));
  assert.ok(app.innerHTML.includes('action-stage'), '書包關要用分層場景');
  assert.ok(app.innerHTML.includes('action-actor'), '角色要能移動');
  assert.ok(app.innerHTML.includes('action-destination'), '書包要留在場景');
  click({ action: 'adventure-choose', choice: '0' });
  await until(() => app.innerHTML.includes('action-prop'));
  assert.ok(app.innerHTML.includes('img/backpack/c02.webp'), '課本應獨立出現在場景中');
  click({ action: 'adventures' });
  click({ action: 'adventure-start', mission: 'breakfast_shop' });
  await until(() => app.innerHTML.includes('你想吃什麼'));
  assert.ok(app.innerHTML.includes('breakfast_counter.webp'));
  assert.ok(app.innerHTML.includes('breakfast_plate.svg'));
  click({ action: 'adventure-choose', choice: '1' });
  await until(() => app.innerHTML.includes('我想吃香蕉'));
  assert.ok(app.innerHTML.includes('img/breakfast/c04.webp'), '香蕉要是獨立可搬動的物品');
  assert.equal(app.innerHTML.includes('adventure-tap'), false);
});

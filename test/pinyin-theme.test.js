import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';
await import('../data/talk_data.js');
await import('../data/zhuyin.js');
const { THEME_PAGE, themePage, modelSentence, pinyinScreen, sayText, gameWords, gameKey, findGameWord, gameVisual } = await import('../pinyin.js');
const T = globalThis.TALK_THEMES;

test('每個主題都能變成拼音小卡：15 張原創圖卡＋查過的注音', () => {
  for (const key of Object.keys(T)) {
    const page = themePage(key);
    assert.equal(page.title, T[key].name);
    assert.equal(page.items.length, T[key].words.length, key);
    page.items.forEach((item, i) => {
      assert.equal(item.img, `img/${key}/c${String(i + 1).padStart(2, '0')}.webp`);
      assert.equal(item.chars.map(([c]) => c).join(''), item.word);
      assert.equal(item.chars.map(([, z]) => z).join(' '), globalThis.TALK_ZHUYIN[item.word], item.word);
    });
  }
});

test('示範句：去掉開頭的「對！」，「是…」開頭補成「這是…」', () => {
  assert.equal(modelSentence('對！是消防車，消防員會搭它出發。'), '這是消防車，消防員會搭它出發。');
  assert.equal(modelSentence('對！火箭發射了，往上飛！'), '火箭發射了，往上飛！');
  for (const t of Object.values(T)) for (const w of t.words) {
    const s = modelSentence(w[2]);
    assert.ok(!s.startsWith('對') && !s.includes('你錯') && !s.includes('不對'), s); // 「畫錯線」這種描述可以，不能對孩子說錯
  }
});

test('主題頁畫面：分頁第一個是目前主題，卡片用圖卡，一次只拆一個字', () => {
  const html = pinyinScreen(THEME_PAGE, null, 'fire', {});
  assert.equal((html.match(/data-action="py-say"/g) || []).length, 15);
  assert.ok(html.includes('img/fire/c01.webp'));
  assert.ok(html.indexOf('消防救援') < html.indexOf('動物'), '目前主題排在基礎分頁前面');
  assert.ok(html.includes('我的名字'));
  assert.ok(html.includes('點我拼拼看'));
  const picked = pinyinScreen(THEME_PAGE, null, 'fire', { 0: 1 });
  assert.ok(picked.includes('<span class="eq-ans">ㄈㄤˊ</span>'), '選到「防」就拆「防」的拼法');
  assert.ok(!picked.includes('<span class="eq-ans">ㄒㄧㄠ</span>'));
});

test('主題頁：念字、說句子遊戲、家長區都找得到', () => {
  assert.equal(sayText(THEME_PAGE, 0, null, 'fire', 2), '車，消防車');
  assert.deepEqual(gameWords(THEME_PAGE, 'fire')[0], ['消防車', '救火車', '這是消防車，消防員會搭它出發。']);
  assert.equal(gameKey(THEME_PAGE, 'fire'), 'py-fire');
  assert.equal(findGameWord('py-fire', '消防車')[0], '消防車');
  assert.ok(gameVisual(THEME_PAGE, 0, 'fire').includes('img/fire/c01.webp'));
});

test('從首頁打開拼音小卡，直接是首頁選的主題；點同一張卡會一個字一個字往下拆', async () => {
  const listeners = {};
  const spoken = [];
  const app = { innerHTML: '', addEventListener(name, callback) { listeners[name] = callback; } };
  globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? { textContent: '' } : null; } };
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem() { return null; }, setItem() {} };
  globalThis.indexedDB = fakeIndexedDB();
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.speechSynthesis = { cancel() {}, speak(utterance) { spoken.push(utterance.text); queueMicrotask(() => utterance.onend?.()); } };
  await import('../app.js');
  const waitFor = async predicate => {
    for (let i = 0; i < 100; i++) { if (predicate()) return; await new Promise(r => setTimeout(r, 20)); }
    throw new Error(`畫面逾時：${app.innerHTML.slice(0, 150)}`);
  };
  const clickWith = dataset => listeners.click({ target: { closest(selector) { return selector === '[data-action]' ? { dataset, classList: { add() {}, remove() {} } } : null; } } });
  await waitFor(() => app.innerHTML.includes('家長區（長按'));
  clickWith({ action: 'theme', theme: 'fire' });
  clickWith({ action: 'pinyin' });
  await waitFor(() => app.innerHTML.includes('img/fire/c01.webp'));
  clickWith({ action: 'py-say', i: '0' });
  clickWith({ action: 'py-say', i: '0' });
  assert.deepEqual(spoken.slice(-2), ['消，消防車', '防，消防車']);
  assert.ok(app.innerHTML.includes('<span class="eq-ans">ㄈㄤˊ</span>'));
  clickWith({ action: 'py-start' });
  await waitFor(() => app.innerHTML.includes('data-action="record"'));
  assert.ok(app.innerHTML.includes('py-game') && app.innerHTML.includes('img/fire/'));
});

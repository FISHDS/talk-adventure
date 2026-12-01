import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAME_PAGE, PINYIN_PAGES, isZhuyin, parseName, parseZhuyin, pinyinScreen, toneName } from '../pinyin.js';

const strip = z => z.replace(/^˙/, '');

test('6 個主題，每個主題 10 個字，注音格式正確', () => {
  assert.equal(PINYIN_PAGES.length, 6);
  for (const page of PINYIN_PAGES) {
    assert.equal(page.items.length, 10, page.title);
    for (const [, ch, z, word] of page.items) {
      assert.ok(isZhuyin(z), `${ch} 的注音 ${z}`);
      const self = word.find(([c]) => c === ch);
      assert.ok(self, `${ch} 的詞語要包含這個字`);
      assert.equal(strip(self[1]), z, `${ch} 在詞語裡的注音要一致`);
      for (const [c, w] of word) assert.ok(isZhuyin(w), `${c} 的注音 ${w}`);
    }
  }
});

test('跟說話遊戲共用的詞，注音要和遊戲裡一樣', async () => {
  await import('../data/zhuyin.js');
  const table = globalThis.TALK_ZHUYIN;
  let compared = 0;
  for (const page of PINYIN_PAGES) for (const [, , , word] of page.items) {
    const text = word.map(([c]) => c).join('');
    if (!table[text]) continue;
    compared++;
    assert.equal(word.map(([, w]) => w).join(' '), table[text], text);
  }
  assert.ok(compared >= 3, `至少比對到幾個共用詞（實際 ${compared}）`);
});

test('聲調與輕聲判斷', () => {
  assert.equal(toneName('ㄇㄠ'), '一聲');
  assert.equal(toneName('ㄋㄧㄡˊ'), '二聲');
  assert.equal(toneName('˙ㄗ'), '輕聲');
  assert.deepEqual(parseZhuyin('ㄕㄨㄟˇ').syms, ['ㄕ', 'ㄨ', 'ㄟ']);
});

test('名字由家長輸入，字數和注音要對得上，並且會跳脫特殊字元', () => {
  assert.deepEqual(parseName('王小明', 'ㄨㄤˊ ㄒㄧㄠˇ ㄇㄧㄥˊ'), [['王', 'ㄨㄤˊ'], ['小', 'ㄒㄧㄠˇ'], ['明', 'ㄇㄧㄥˊ']]);
  assert.equal(parseName('王小明', 'ㄨㄤˊ ㄒㄧㄠˇ'), null);
  assert.equal(parseName('王小明', 'abc def ghi'), null);
  assert.equal(parseName('', ''), null);
  const html = pinyinScreen(NAME_PAGE, [['<', 'ㄇㄠ']]);
  assert.ok(html.includes('&lt;') && !html.includes('<span class="ch"><</span>'));
});

test('平板畫面：每個主題 10 張卡，網站上沒有列印功能', () => {
  assert.equal((pinyinScreen(0, null).match(/class="py-card"/g) || []).length, 10);
  assert.ok(pinyinScreen(NAME_PAGE, null).includes('還沒有設定名字'));
  assert.equal((pinyinScreen(NAME_PAGE, parseName('王小明', 'ㄨㄤˊ ㄒㄧㄠˇ ㄇㄧㄥˊ')).match(/py-name-card/g) || []).length, 3);
  const source = ['pinyin.js', 'app.js', 'index.html', 'styles.css'].map(f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('');
  assert.ok(!source.includes('window.print') && !source.includes('print-area') && !source.includes('@media print'));
});

test('說句子遊戲：每個字都有示範句，句子包含那個字，避開「一」「不」', async () => {
  const { gameWords, findGameWord, sayText } = await import('../pinyin.js');
  for (let p = 0; p < PINYIN_PAGES.length; p++) {
    const words = gameWords(p);
    assert.equal(words.length, 10);
    for (const [ch, alt, sentence] of words) {
      assert.ok(sentence.includes(ch), `${ch}：${sentence}`);
      assert.ok(!/[一不]/.test(sentence), `${ch}：${sentence}`);
      assert.ok(alt.includes(ch));
    }
  }
  assert.deepEqual(findGameWord('py0', '貓'), ['貓', '小貓', '小貓喵喵叫。']);
  assert.equal(findGameWord('space', '貓'), null);
  assert.equal(sayText(0, 0), '貓，小貓');
  assert.equal(sayText(NAME_PAGE, 1, [['王', 'ㄨㄤˊ'], ['小', 'ㄒㄧㄠˇ']]), '小');
});

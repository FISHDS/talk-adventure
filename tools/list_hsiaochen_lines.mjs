// 建立日期：2026-12-13。列出網站會唸出的固定台詞，供曉臻語音批次製作。
import '../data/talk_data.js';
import '../data/zhuyin.js';
import { ADVENTURES } from '../adventure_data.js';
import { MONSTER_LINES } from '../monster_data.js';
import { PRAISE } from '../core.js';
import { PINYIN_PAGES, THEME_PAGE, gameWords, sayText, themePage } from '../pinyin.js';

const lines = new Map();
const priority = { adventure: 0, practice: 1, pinyin: 2 };
function add(text, group) {
  if (typeof text !== 'string' || !text.trim()) return;
  text = text.trim();
  const earlier = lines.get(text);
  if (!earlier || priority[group] < priority[earlier]) lines.set(text, group);
}

for (const mission of ADVENTURES) {
  add(mission.intro, 'adventure');
  add(mission.end, 'adventure');
  const steps = [
    ...mission.steps,
    ...Object.values(mission.branchSteps || {}).flat(),
    ...Object.values(mission.continuationSteps || {}).flatMap(routes => Object.values(routes).flat())
  ];
  for (const step of steps) {
    add(step.prompt, 'adventure');
    for (const choice of step.choices) {
      add(choice.phrase, 'adventure');
      add(choice.reply, 'adventure');
    }
  }
}

// 小怪獸的台詞跟生活冒險一樣，安裝時就存好供離線使用
for (const line of MONSTER_LINES) add(line.text, 'adventure');

for (const [key, theme] of Object.entries(globalThis.TALK_THEMES)) {
  add(theme.greet, 'practice');
  for (const word of theme.words) {
    add(word[0], 'practice');
    add(word[2], 'practice');
    add(`你說出${word[0]}了！`, 'practice');
  }
  const page = themePage(key);
  for (let i = 0; i < page.items.length; i++) {
    for (let selected = 0; selected < page.items[i].chars.length; selected++) {
      add(sayText(THEME_PAGE, i, [], key, selected), 'pinyin');
    }
  }
  for (const word of gameWords(THEME_PAGE, key)) add(word[2], 'pinyin');
}

for (const line of [
  '我們再一起說一次好不好？', '我還沒聽到你的聲音耶，再說一次給我聽好不好？',
  '沒關係，我們看下一張！', '我聽到你的聲音了！', '我聽到你的聲音了，謝謝你！',
  ...PRAISE
]) add(line, 'practice');

for (let page = 0; page < PINYIN_PAGES.length; page++) {
  for (let i = 0; i < PINYIN_PAGES[page].items.length; i++) {
    add(sayText(page, i, []), 'pinyin');
  }
  for (const word of gameWords(page)) {
    add(word[0], 'pinyin');
    add(word[2], 'pinyin');
    add(`你說出${word[0]}了！`, 'pinyin');
  }
}

process.stdout.write(JSON.stringify([...lines].map(([text, group]) => ({ text, group }))));

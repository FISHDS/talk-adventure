// 建立日期：2026-12-25。小怪獸的規則：聲音才會推動遊戲，聽不懂永遠是怪獸的問題。
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, FOODS, GAMES, LINES, SILLY } from '../monster_data.js';
import { createMonster, matchItem, pickFoods } from '../monster.js';

const say = (heard, extra = {}) => ({ spoke: true, heard: heard ? [heard] : [], audio: { size: 9 }, ms: 800, peak: .2, ...extra });
const quiet = { spoke: false, heard: [], audio: null, ms: 0, peak: 0 };

function setup(replies, options = {}) {
  const log = { spoken: [], phases: [], saved: [], echoed: 0, closed: 0, opened: 0 };
  let game;
  const ear = {
    async open() { log.opened++; if (options.noMic) throw new Error('no'); },
    close() { log.closed++; },
    abort() {},
    async listen() {
      const next = replies.shift();
      if (next === undefined) { game.cancel(); return { aborted: true }; }
      return typeof next === 'function' ? next(game) : next;
    },
    async echo() { log.echoed++; }
  };
  const album = new Set(options.album || []);
  game = createMonster({
    ear, speak: async text => { log.spoken.push(text); }, sfx() {}, wait: async () => {}, random: () => 0,
    now: options.now || (() => 0), save: async record => { log.saved.push(record); },
    album: { has: id => album.has(id), add: id => album.add(id), get size() { return album.size; } },
    onChange: state => { log.phases.push(state.phase); options.onChange?.(state, game); }
  });
  return { game, log, album };
}
const shownWord = game => game.state.foods[0].word;

test('近音字也聽得懂；沒聽到文字或說別的就回 null', () => {
  assert.equal(matchItem(['我要吃辣椒'], FOODS).id, 'chili');
  assert.equal(matchItem(['補丁'], FOODS).id, 'pudding');
  assert.equal(matchItem(['嗯嗯', '西瓜'], FOODS).id, 'melon', '候選文字有一個對就算聽懂');
  assert.equal(matchItem(['棉花糖水'], FOODS).id, 'cotton', '完整的詞優先於近音字');
  assert.equal(matchItem([], FOODS), null);
  assert.equal(matchItem(['我要尿尿'], FOODS), null);
});

test('每次給三種食物，優先放還沒變身過的，而且不重複上一個', () => {
  const album = new Set(['chili', 'melon', 'ice', 'cotton', 'soda']);
  const foods = pickFoods(album, 'pudding', Math.random);
  assert.equal(new Set(foods.map(food => food.id)).size, 3);
  assert.ok(foods.some(food => food.id === 'noodle') && foods.some(food => food.id === 'grape'));
  assert.ok(!foods.some(food => food.id === 'pudding'));
});

test('說出食物，怪獸就吃下去、變成那個樣子，並收進圖鑑', async () => {
  let word;
  const { game, log, album } = setup([g => { word = shownWord(g); return say(word); }]);
  await game.start('feed');
  const food = FOODS.find(item => item.word === word);
  assert.ok(log.spoken.includes(food.react.text));
  assert.ok(album.has(food.id));
  assert.deepEqual(['eat', 'chew', 'change'].map(phase => log.phases.includes(phase)), [true, true, true]);
  assert.equal(log.saved[0].target, word);
  assert.equal(log.saved[0].hit, 1);
});

test('說了畫面上沒有的食物也算數，主動多說有驚喜', async () => {
  let other;
  const { game, album } = setup([g => { other = FOODS.find(food => !g.state.foods.includes(food)); return say(other.word); }]);
  await game.start('feed');
  assert.ok(album.has(other.id));
});

test('沒聽懂時怪獸先怪自己的耳朵，第二次請孩子指圖，不會一直重來', async () => {
  const { game, log, album } = setup([say('啊巴巴'), say('啊巴巴')], {
    onChange(state, g) { if (state.phase === 'point') queueMicrotask(() => g.tap(state.foods[1].id)); }
  });
  await game.start('feed');
  assert.ok(log.spoken.includes(LINES.ear.text) && log.spoken.includes(LINES.point.text));
  assert.equal(album.size, 1);
  assert.equal(log.saved.length, 2, '兩次開口都有留下錄音');
  assert.ok(log.saved.every(record => record.hit === null), '不替孩子記成說錯');
  assert.ok(log.spoken.every(text => !/錯|不對|不是/.test(text)));
});

test('平板連續聽不出文字時，之後直接用指的，不讓孩子白說兩次', async () => {
  const { game, log } = setup([say(''), say(''), say('')], {
    onChange(state, g) { if (state.phase === 'point') queueMicrotask(() => g.tap(state.foods[0].id)); }
  });
  await game.start('feed');
  assert.equal(log.spoken.filter(text => text === LINES.ear.text).length, 1);
  assert.equal(log.spoken.filter(text => text === LINES.point.text).length, 2);
});

test('還沒開口只點食物，怪獸只示範念法，不會吃', async () => {
  const { game, log, album } = setup([g => { g.tap(g.state.foods[0].id); return { aborted: true }; }]);
  await game.start('feed');
  assert.equal(album.size, 0);
  assert.ok(FOODS.some(food => food.word === log.spoken.at(-1)));
});

test('一直沒出聲：先示範、再鼓勵、最後睡著；出聲就叫醒牠', async () => {
  const { game, log } = setup([quiet, quiet, quiet, say('起床')]);
  await game.start('feed');
  assert.ok(log.spoken.includes(LINES.quiet.text));
  assert.ok(log.phases.includes('sleep'));
  assert.ok(log.spoken.includes(LINES.wake.text));
});

test('睡著後還是沒人，就關掉麥克風', async () => {
  const { game, log } = setup([quiet, quiet, quiet, quiet]);
  await game.start('feed');
  assert.equal(game.state.phase, 'rest');
  assert.ok(log.closed >= 1);
});

test('餵三次後怪獸耍笨，孩子說什麼牠都會發現自己搞混', async () => {
  const feed = g => say(shownWord(g));
  const { game, log } = setup([feed, feed, feed, say('那是鞋子')]);
  await game.start('feed');
  assert.ok(log.spoken.includes(SILLY[0].ask.text) && log.spoken.includes(SILLY[0].fix.text));
  assert.equal(log.saved.at(-1).target, '鞋子');
});

test('八種都變身過就開派對', async () => {
  const { game, log } = setup([g => say(g.state.foods.find(food => food.id === 'grape').word)],
    { album: FOODS.filter(food => food.id !== 'grape').map(food => food.id) });
  await game.start('feed');
  assert.ok(log.phases.includes('party'));
});

test('學舌：每次開口都用好笑的聲音學一遍並留下紀錄', async () => {
  const { game, log } = setup([say('你好'), say('')]);
  await game.start('copy');
  assert.equal(log.echoed, 2);
  assert.equal(log.saved.length, 2);
});

test('玩滿十二分鐘會說明天再玩並關掉麥克風', async () => {
  let t = 0;
  const { game, log } = setup([g => { t = 13 * 60000; return say(shownWord(g)); }], { now: () => t });
  await game.start('feed');
  assert.equal(game.state.phase, 'bye');
  assert.ok(log.spoken.includes(LINES.bye.text));
  assert.ok(log.closed >= 1);
});

test('麥克風打不開時請大人幫忙，不會假裝有聽到', async () => {
  const { game, log } = setup([], { noMic: true });
  await game.start('feed');
  assert.equal(game.state.phase, 'nomic');
  assert.equal(log.spoken.length, 0);
});

test('玩到一半換成學舌，舊的那輪不會再繼續', async () => {
  let switched;
  const { game, log } = setup([g => { switched = g.start('copy'); return { aborted: true }; }, say('哈囉')]);
  await game.start('feed');
  await switched;
  assert.equal(log.echoed, 1);
  assert.equal(log.opened, 1, '換玩法不用重新要麥克風');
});

// 怪獸聽命令
test('叫牠做動作：先照做，再變成誇張的樣子，收進自己的圖鑑', async () => {
  let word;
  const { game, log, album } = setup([g => { word = shownWord(g); return say(word); }]);
  await game.start('act');
  const item = ACTIONS.find(action => action.word === word);
  assert.ok(log.phases.includes('ready') && log.phases.includes('change') && !log.phases.includes('chew'));
  assert.ok(log.spoken.includes(item.react.text) && album.has(item.id));
  assert.equal(log.saved[0].mode, 'act');
});

test('第三個命令怪獸會做成別的，孩子開口後牠說自己弄混了，再照做', async () => {
  const act = g => say(shownWord(g));
  let wanted, wrongPose, cards;
  const { game, log, album } = setup([act, act, g => { wanted = g.state.foods[0]; return say(wanted.word); },
    g => { wrongPose = g.state.pose; cards = g.state.foods.map(item => item.id); return say(''); }]);
  await game.start('act');
  assert.notEqual(wrongPose, wanted.card);
  assert.deepEqual(cards, [wanted.id], '畫面要留著孩子剛剛說的那張');
  assert.ok(log.spoken.includes(LINES.trick.text) && log.spoken.includes(LINES.mixed.text));
  assert.equal(log.spoken.filter(text => text === wanted.react.text).length, 1);
  assert.equal(album.size, 3);
  assert.ok(log.spoken.every(text => !/錯|不對|不是/.test(text)));
});

test('怪獸做成別的時，孩子沒出聲牠也會自己發現', async () => {
  const act = g => say(shownWord(g));
  const { game, log, album } = setup([act, act, act, quiet]);
  await game.start('act');
  assert.ok(log.spoken.includes(LINES.mixed.text));
  assert.equal(album.size, 3);
});

test('兩個主題的圖鑑分開算：食物收滿不影響動作，動作收滿才開派對', async () => {
  const last = ACTIONS.at(-1);
  const { game, log } = setup([g => say(g.state.foods.find(item => item.id === last.id).word)],
    { album: [...FOODS, ...ACTIONS.slice(0, -1)].map(item => item.id) });
  await game.start('act');
  assert.ok(log.spoken.includes(GAMES.act.party.text));
});

test('動作的常見說法聽得懂，而且不會互相搞混', () => {
  for (const [heard, word] of [['我要跳舞', '跳舞'], ['跳武', '跳舞'], ['跳', '跳高'], ['跳高高', '跳高'], ['水餃', '睡覺'], ['哈啾', '打噴嚏'], ['放皮', '放屁'], ['轉轉', '轉圈'], ['洗早', '洗澡'], ['唱個', '唱歌']]) {
    assert.equal(matchItem([heard], ACTIONS)?.word, word, heard);
  }
  for (const item of ACTIONS) assert.equal(matchItem([item.word], ACTIONS).id, item.id);
});

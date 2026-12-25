// 建立日期：2026-12-25。「小怪獸聽你的」流程：孩子的聲音推動遊戲，麥克風開一次就好。
// 原則：聽不懂永遠是怪獸耳朵塞住；最多再說一次，就改用指的，絕不讓孩子卡住。
import { FOODS, GAMES, LINES, SILLY } from './monster_data.js';

const PLAY_LIMIT = 12 * 60 * 1000;
const clean = text => String(text || '').replace(/[\s\p{P}\p{S}]/gu, '');

// 先比完整的詞，再比近音字，避免「棉花糖水」被當成汽水
export function matchItem(heard, items) {
  const texts = heard.map(clean).filter(Boolean);
  return items.find(item => texts.some(text => text.includes(item.word)))
    || items.find(item => texts.some(text => item.alias.some(alias => text.includes(alias))))
    || null;
}

function shuffle(list, random) {
  const deck = [...list];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function pickFoods(album, lastId, random = Math.random, items = FOODS) {
  const pool = shuffle(items.filter(food => food.id !== lastId), random);
  const fresh = pool.filter(food => !album.has(food.id));
  const known = pool.filter(food => album.has(food.id));
  // 有收過的就留一個熟悉的，其餘給新的
  const count = Math.min(fresh.length, known.length ? 2 : 3);
  return shuffle([...fresh.slice(0, count), ...known].slice(0, 3), random);
}

export function createMonster({ ear, speak, sfx, save, album, onChange, random = Math.random, now = Date.now,
  wait = ms => new Promise(resolve => setTimeout(resolve, ms)) }) {
  const state = { phase: 'rest', mode: 'feed', foods: [], food: null, pose: 'idle', line: null, highlight: null, fresh: null, loud: 0 };
  let turn = 0;          // 每次換玩法或離開就加一，舊的流程看到號碼不同會自己停
  let micOpen = false;
  let startedAt = 0;
  let session = 0;
  let counts = {};       // 這次開麥克風後，每個主題各玩了幾次
  let game = GAMES.feed;
  let sillyCount = 0;
  let effect = 0;
  let deaf = 0;          // 連續幾次有出聲卻沒有文字
  let lastItem = null;
  let onTap = null;
  let model = null;

  const alive = id => id === turn;
  const show = (phase, changes = {}) => { Object.assign(state, { phase, highlight: null }, changes); onChange({ ...state }); };
  const tell = async (phase, line, changes = {}) => { show(phase, { line, ...changes }); await speak(line.text); };
  const shutMic = () => { if (micOpen) { micOpen = false; ear.close(); } };

  async function keep(result, target, hit, game) {
    if (!result.audio?.size) return;
    const text = result.heard[0] || '';
    try {
      await save({ t: now(), game: 'monster', mode: game, session, theme: 'monster', target, heard: text, fixed: null,
        chars: (text.match(/[㐀-鿿]/g) || []).length, hit, try: 1 }, result.audio);
    } catch (_) { /* 存不進去也不打斷孩子玩 */ }
  }

  // 睡著後，任何聲音或點一下都會叫醒；一直沒人就關麥克風
  async function sleep(id) {
    await tell('sleep', LINES.sleep, { pose: 'sleep', foods: [] });
    if (!alive(id)) return false;
    const result = await ear.listen({ timeout: 40000 });
    if (!alive(id)) return false;
    if (!result.spoke && !result.tapped) { shutMic(); turn++; show('rest', { pose: 'sleep', line: LINES.sleep }); return false; }
    await keep(result, '叫醒怪獸', null, 'wake');
    await tell('wake', LINES.wake, { pose: 'laugh' });
    return alive(id);
  }

  // 故意做成別的動作，讓孩子有理由開口；說什麼或沒說，都是怪獸自己弄混
  async function trick(id, item) {
    const others = GAMES.act.items.filter(other => other.id !== item.id);
    const wrong = others[Math.floor(random() * others.length)];
    sfx('pop');
    await tell('trick', LINES.trick, { foods: [item], food: null, pose: wrong.card, fresh: null });
    if (!alive(id)) return;
    show('trick-listen');
    const result = await ear.listen({ timeout: 8000, match: texts => Boolean(matchItem(texts, [item])) });
    if (!alive(id)) return;
    if (result.spoke) await keep(result, item.word, matchItem(result.heard, [item]) ? 1 : null, 'act');
    if (!alive(id)) return;
    await tell('trick-fix', LINES.mixed, { pose: 'laugh' });
  }

  async function perform(id, food, loud) {
    lastItem = food.id;
    if (state.mode === 'act') {
      if (counts.act % 3 === 2) await trick(id, food);
      if (!alive(id)) return;
      show('ready', { food, pose: food.card, line: null, loud });
      sfx('whoosh');
      await wait(1100);
    } else {
      show('eat', { food, pose: 'open', line: null, loud });
      sfx('whoosh');
      await wait(800);
      if (!alive(id)) return;
      show('chew', { pose: 'chew' });
      sfx('munch');
      await wait(1000);
    }
    if (!alive(id)) return;
    const fresh = !album.has(food.id);
    album.add(food.id);
    sfx(food.sound);
    await tell('change', food.react, { pose: food.pose, fresh: fresh ? food.id : null });
    if (!alive(id)) return;
    await wait(1600);
    if (!alive(id)) return;
    counts[state.mode]++;
    if (fresh && game.items.every(item => album.has(item.id))) {
      sfx('party');
      await tell('party', game.party, { pose: 'laugh', foods: [], fresh: null });
      await wait(3500);
    }
  }

  async function pointAt(id) {
    for (let i = 0; i < 2; i++) {
      const tapped = new Promise(resolve => { onTap = resolve; });
      await tell('point', LINES.point, { pose: 'listen' });
      if (!alive(id)) return null;
      const chosen = await Promise.race([tapped, wait(15000).then(() => null)]);
      onTap = null;
      if (!alive(id) || chosen) return chosen;
    }
    return null;
  }

  async function feedTurn(id) {
    const { items } = game;
    const foods = pickFoods(album, lastItem, random, items);
    const line = game.ask[counts[state.mode] % game.ask.length];
    await tell('ask', line, { foods, food: null, pose: 'idle', fresh: null });
    let silent = 0;
    let missed = 0;
    while (alive(id)) {
      show('listen', { pose: 'listen' });
      const result = await ear.listen({ timeout: 9000, match: texts => Boolean(matchItem(texts, items)) });
      if (!alive(id)) return;
      if (model) {
        // 只點圖：怪獸示範怎麼念，換孩子說
        const food = model;
        model = null;
        show('model', { highlight: food.id });
        await speak(food.say || food.word, { clear: true });
        continue;
      }
      if (!result.spoke) {
        silent++;
        if (silent >= 3) { await sleep(id); return; }
        if (silent === 2) await tell('nudge', LINES.quiet, { pose: 'idle' });
        for (const food of foods) {
          if (!alive(id)) return;
          show('model', { highlight: food.id, pose: 'idle' });
          await speak(food.say || food.word, { clear: true });
        }
        continue;
      }
      silent = 0;
      const food = matchItem(result.heard, foods) || matchItem(result.heard, items);
      await keep(result, food?.word || (state.mode === 'act' ? '叫怪獸做' : '餵怪獸'), food ? 1 : null, state.mode);
      if (!alive(id)) return;
      deaf = result.heard.length ? 0 : deaf + 1;
      if (food) return perform(id, food, result.peak);
      missed++;
      if (missed === 1 && deaf < 2) {
        sfx('pop');
        await tell('ear', LINES.ear, { pose: 'ear' });
        if (!alive(id)) return;
        await tell('ear', LINES.again, { pose: 'laugh' });
        continue;
      }
      const chosen = await pointAt(id);
      if (!alive(id)) return;
      if (!chosen) { await sleep(id); return; }
      await speak(chosen.say || chosen.word, { clear: true });
      if (alive(id)) await perform(id, chosen, result.peak);
      return;
    }
  }

  async function sillyTurn(id) {
    const item = SILLY[sillyCount++ % SILLY.length];
    sfx('pop');
    await tell('silly', item.ask, { pose: item.pose, foods: [], food: null, fresh: null });
    if (!alive(id)) return;
    show('silly-listen');
    const result = await ear.listen({ timeout: 8000, match: texts => Boolean(matchItem(texts, [item])) });
    if (!alive(id)) return;
    if (result.spoke) await keep(result, item.word, matchItem(result.heard, [item]) ? 1 : null, 'silly');
    if (!alive(id)) return;
    sfx('pop');
    await tell('silly-fix', item.fix, { pose: 'laugh' });
    await wait(700);
  }

  async function copyLoop(id) {
    await tell('copy', LINES.copy, { foods: [], food: null, pose: 'idle', fresh: null });
    let silent = 0;
    while (alive(id)) {
      if (await tired(id)) return;
      show('copy-listen', { pose: 'listen', line: LINES.copy });
      const result = await ear.listen({ timeout: 12000 });
      if (!alive(id)) return;
      if (!result.spoke) {
        if (++silent < 3) { await tell('nudge', LINES.quiet, { pose: 'idle' }); continue; }
        if (!await sleep(id)) return;
        silent = 0;
        continue;
      }
      silent = 0;
      await keep(result, '學我說', null, 'copy');
      if (!alive(id)) return;
      show('copy-play', { pose: 'open', line: null });
      await ear.echo(result.audio, effect++);
      if (!alive(id)) return;
      show('copy-play', { pose: 'laugh' });
      await wait(500);
    }
  }

  async function tired(id) {
    if (now() - startedAt < PLAY_LIMIT) return false;
    await tell('bye', game.bye, { pose: 'sleep', foods: [], food: null, fresh: null });
    if (alive(id)) { turn++; shutMic(); }
    return true;
  }

  return {
    state,
    async start(mode = 'feed') {
      const id = ++turn;
      onTap = null;
      model = null;
      state.mode = mode;
      ear.abort();
      if (!micOpen) {
        show('opening', { line: null });
        try { await ear.open(); }
        catch (_) { if (alive(id)) show('nomic', { pose: 'idle', line: null }); return; }
        if (!alive(id)) { if (!micOpen) ear.close(); return; }
        micOpen = true;
        startedAt = now();
        session = startedAt;
        counts = {};
      }
      if (mode === 'copy') return copyLoop(id);
      game = GAMES[mode];
      lastItem = null;
      if (!counts[mode]) { counts[mode] = 0; await tell('hello', game.hello, { pose: 'idle', foods: [], food: null, fresh: null }); }
      let sillyAt = 3;
      while (sillyAt <= counts[mode]) sillyAt += 3;
      while (alive(id)) {
        if (await tired(id)) return;
        if (mode === 'feed' && counts.feed >= sillyAt) { sillyAt += 3; await sillyTurn(id); }
        else await feedTurn(id);
      }
    },
    // 點食物：輪到用指的時候就是答案，其他時候只示範念法
    tap(foodId) {
      const food = state.foods.find(item => item.id === foodId);
      if (state.phase === 'sleep') { ear.abort({ tapped: true }); return; }
      if (!food) return;
      if (onTap) { onTap(food); return; }
      if (state.phase === 'listen') { model = food; ear.abort(); }
    },
    cancel() { turn++; onTap = null; ear.abort(); shutMic(); show('rest', { pose: 'idle', line: null, foods: [], food: null }); }
  };
}

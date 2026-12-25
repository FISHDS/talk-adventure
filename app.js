import { makePraise, makeRound, matchWord, startCapture } from './core.js';
import { createVoicePlayer } from './voice_audio.js';
import { VOICE_AUDIO } from './voice_manifest.js';
import { createGame } from './game.js';
import { openStore } from './storage.js';
import { buildZip } from './zip.js';
import { THEME_PAGE, findGameWord, gameKey, gameVisual, gameWords, parseName, pinyinScreen, sayText, themePage } from './pinyin.js';
import { createAdventure } from './adventure.js';
import { ADVENTURES, getAdventureStep } from './adventure_data.js';
import { adventureStageHtml, playAdventureAction } from './adventure_scene.js';
import { createMonster } from './monster.js';
import { createEar } from './monster_audio.js';
import { mountMonster } from './monster_view.js';
import { playSummary } from './play_stats.js';

const THEMES = globalThis.TALK_THEMES;
const app = document.querySelector('#app');
const message = document.querySelector('#message');
const soundNames = 'ㄅ ㄆ ㄇ ㄈ ㄉ ㄊ ㄋ ㄌ ㄍ ㄎ ㄏ ㄐ ㄑ ㄒ ㄓ ㄔ ㄕ ㄖ ㄗ ㄘ ㄙ ㄧ ㄨ ㄩ ㄚ ㄛ ㄜ ㄝ ㄞ ㄟ ㄠ ㄡ ㄢ ㄣ ㄤ ㄥ ㄦ'.split(' ');
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const image = (theme, name) => `img/${theme}/${name}.webp`;
const card = (theme, i) => image(theme, `c${String(i + 1).padStart(2, '0')}`);
// 注音是主角（他會拼注音），國字小小的放下面（docs/注音規則.md §4）
const zhuyinLabel = word => {
  const zy = (globalThis.TALK_ZHUYIN || {})[word];
  if (!zy) return `<div class="word">${escapeHtml(word)}</div>`;
  return `<div class="zy-big">${zy.split(' ').map(s => `<span>${escapeHtml(s)}</span>`).join('')}</div><div class="hz-small">${escapeHtml(word)}</div>`;
};
const toneOptions = selected => `<option value="">選擇注音</option>${soundNames.map(sound => `<option value="${sound}" ${selected === sound ? 'selected' : ''}>${sound}</option>`).join('')}`;
let store;
let screen = 'home';
let theme = localStorage.getItem('talk-theme') in THEMES ? localStorage.getItem('talk-theme') : 'space';
let parentTab = 'records';
let demoTheme = theme;
let demoIndex = 0;
let demoCapture = null;
let demoFinishing = false;
let game = null;
let adventure = null;
let activeMission = null;
let monster = null;
let monsterView = null;
let demoEar = null; // 只有網址加 ?demo 才有
let renderToken = 0;
let urls = [];
const praise = makePraise();
// 小名只存在這台平板，公開的程式裡不寫孩子的名字
const readName = () => { try { return localStorage.getItem('kid-name') || ''; } catch (_) { return ''; } };
let kidName = readName();
const who = () => kidName || '小朋友';
// 練寫名字用的全名＋注音，也只存在這台平板
const readFullName = () => { try { return JSON.parse(localStorage.getItem('kid-fullname') || 'null') || { name: '', zhuyin: '' }; } catch (_) { return { name: '', zhuyin: '' }; } };
let fullName = readFullName();
const nameChars = () => parseName(fullName.name, fullName.zhuyin);
let pinyinPage = THEME_PAGE; // 拼音小卡預設打開首頁選的主題
let pySel = {}; // 主題頁：每張卡現在拆到第幾個字
let gameSource = null; // null = 說話遊戲；數字 = 拼音小卡第幾個主題的說句子遊戲

function showMessage(text) {
  message.textContent = text;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => { message.textContent = ''; }, 6000);
}

function releaseUrls() { for (const url of urls) URL.revokeObjectURL(url); urls = []; }
function audioUrl(blob) { const url = URL.createObjectURL(blob); urls.push(url); return url; }

function speakWithDevice(text) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(resolve => {
    let finished = false;
    const finish = () => { if (finished) return; finished = true; clearTimeout(timer); resolve(); };
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-TW';
    utterance.rate = .95;
    const voices = speechSynthesis.getVoices?.() || [];
    const hsiaoChen = voices.find(item => /^zh-TW$/i.test(item.lang) && /HsiaoChen|曉臻/i.test(item.name));
    if (hsiaoChen) utterance.voice = hsiaoChen;
    utterance.onend = finish;
    utterance.onerror = finish;
    const timer = setTimeout(finish, 6000);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  });
}

const voicePlayer = createVoicePlayer({
  manifest: VOICE_AUDIO,
  makeAudio: src => new Audio(src),
  fallback: speakWithDevice
});

// 怪獸的聲音：同一套曉臻語音放快、變高，跟示範念法的正常聲音分開
const monsterVoice = createVoicePlayer({
  manifest: VOICE_AUDIO,
  makeAudio: src => {
    const audio = new Audio(src);
    audio.preservesPitch = false;
    audio.playbackRate = 1.24;
    return audio;
  },
  fallback: speakWithDevice
});

function stopSpeaking() {
  voicePlayer.stop();
  monsterVoice.stop();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function speakText(text) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  return voicePlayer.speak(text);
}

async function playBlob(blob) {
  const url = URL.createObjectURL(blob);
  const player = new Audio(url);
  try {
    await new Promise((resolve, reject) => {
      player.onended = resolve;
      player.onerror = reject;
      player.play().catch(reject);
    });
  } finally { URL.revokeObjectURL(url); }
}

async function speak(text, info) {
  if (info?.word) {
    const demo = await store.getDemo(info.theme, info.word);
    if (demo) { try { await playBlob(demo); return; } catch (_) { /* 改用電腦語音 */ } }
  }
  await speakText(text);
}

function renderHome() {
  const current = THEMES[theme];
  app.innerHTML = `<button class="monster-entry" data-action="monster"><img src="img/monster/idle.webp" alt="">
    <span><b>小怪獸聽你的</b><small>說話餵牠，牠會變身！</small></span></button><div class="spacer"></div>
    <section class="card hero">
    <img src="${image(theme, 'mascot')}" alt="${escapeHtml(current.name)}的吉祥物">
    <div><div class="eyebrow">說話小冒險</div><h1>${escapeHtml(who())}，今天一起說說話！</h1>
    <p class="lead">聽一聽、說一說，每一句都很棒。</p></div></section>
    <div class="spacer"></div><button class="primary full adventure-entry" data-action="adventures">🗺️ 生活冒險 <span>選關卡，帶隊友完成任務</span></button>
    <div class="spacer"></div><button class="secondary full" data-action="start">🎤 跟我說</button>
    <div class="spacer"></div><button class="secondary full py-entry" data-action="pinyin">🔤 拼音小卡</button>
    <h2 class="center" style="margin:28px 0 16px">今天想去哪裡？</h2>
    <div class="themes">${Object.entries(THEMES).map(([key, item]) => `<button class="theme ${theme === key ? 'selected' : ''}" data-action="theme" data-theme="${key}">
    <img src="${image(key, 'mascot')}" alt=""><strong>${escapeHtml(item.name)}</strong></button>`).join('')}</div>
    <button class="parent-link" id="parent-entry" aria-label="長按兩秒開啟家長區">家長區（長按 2 秒）</button>`;
}

function adventureZhuyin(value) {
  return `<div class="zy-big adventure-zy">${value.split(' ').map(part => `<span>${escapeHtml(part)}</span>`).join('')}</div>`;
}

function renderAdventureList() {
  app.innerHTML = `<div class="row between adventure-top"><button class="secondary small" data-action="home">← 回首頁</button><span class="eyebrow">生活冒險</span></div>
    <header class="adventure-heading"><div><div class="eyebrow">今天當小隊長</div><h1>想去哪裡玩？</h1><p>選個任務，說出你的想法，故事就會往前走。</p></div><span aria-hidden="true">✨</span></header>
    <div class="adventure-list">${ADVENTURES.map((mission, i) => `<button class="adventure-tile tile-${i}" data-action="adventure-start" data-mission="${mission.id}">
      <img class="adventure-tile-scene" src="${mission.scene}" alt=""><span class="adventure-tile-shade"></span>${mission.tileMascot === false ? '' : `<img class="adventure-tile-mascot" src="${mission.mascot}" alt="">`}
      <span class="adventure-tile-copy"><small>${escapeHtml(mission.kind)}</small><strong>${escapeHtml(mission.title)}</strong><span>開始冒險 →</span></span></button>`).join('')}</div>`;
}

function renderAdventure() {
  const state = adventure?.state;
  if (!activeMission || !state) { screen = 'adventure-list'; renderAdventureList(); return; }
  const done = state.phase === 'done';
  const listener = escapeHtml(activeMission.listener || '隊友');
  const step = getAdventureStep(activeMission, state);
  const choice = state.selected == null ? null : step?.choices[state.selected];
  const bubble = state.phase === 'choose'
    ? `<div class="adventure-bubble question-bubble"><span aria-hidden="true">💬</span><div>${adventureZhuyin(step.zhuyin)}<span class="hz-small">${escapeHtml(step.prompt)}</span></div></div>`
    : ['result', 'acting'].includes(state.phase)
      ? `<div class="adventure-bubble result-bubble"><span aria-hidden="true">✨</span><div>${adventureZhuyin(choice.zhuyin)}<span class="hz-small">${escapeHtml(choice.phrase)}</span></div></div>`
      : `<div class="adventure-bubble"><span aria-hidden="true">💬</span><strong>${escapeHtml(done ? activeMission.end : step?.prompt || '')}</strong></div>`;
  let play = '';
  if (done) {
    play = `<div class="adventure-finish"><div class="finish-star" aria-hidden="true">✦</div><h1>任務完成！</h1><p>${escapeHtml(activeMission.end)}</p><div class="adventure-actions"><button class="primary" data-action="adventure-replay">再玩一次</button><button class="secondary" data-action="adventures">換個任務</button></div></div>`;
  } else if (state.phase === 'choose') {
    play = `<div class="adventure-choices">${step.choices.map((item, i) => `<button class="adventure-choice" data-action="adventure-choose" data-choice="${i}">
      <img src="${item.image}" alt=""><div>${adventureZhuyin(item.zhuyin)}<span class="hz-small">${escapeHtml(item.phrase)}</span></div><span class="choice-arrow" aria-hidden="true">→</span></button>`).join('')}</div>`;
  } else if (choice && ['speak', 'starting', 'recording', 'saving'].includes(state.phase)) {
    const prompt = state.phase === 'recording' ? '我在聽你說…' : state.phase === 'saving' ? '正在收藏你的聲音…' : `說給${listener}聽！`;
    play = `<div class="adventure-say"><img src="${choice.image}" alt="${escapeHtml(choice.label)}">${adventureZhuyin(choice.zhuyin)}<span class="hz-small">${escapeHtml(choice.phrase)}</span>
      <p>${prompt}</p><div class="adventure-actions">${state.phase === 'speak' ? `<button class="primary adventure-mic" data-action="adventure-record" aria-label="按下開始說話">🎤 說給${listener}聽</button>` : ''}
      ${state.phase === 'recording' ? '<button class="primary adventure-mic recording" data-action="adventure-stop">■ 說完了</button>' : ''}
      </div>
      ${state.micUnavailable ? `<p class="adventure-help">請找大人幫忙開啟麥克風，再說給${listener}聽。</p>` : ''}
      ${state.quietRetry ? `<p class="adventure-help">${listener}還在等你說，試著再說一次～</p>` : ''}</div>`;
  } else if (state.phase === 'result') {
    play = `<div class="adventure-result"><div class="result-spark" aria-hidden="true">✦ ✧ ✦</div><p>${escapeHtml(choice.reply)}</p><button class="primary" data-action="adventure-next">${state.step === activeMission.steps.length - 1 ? '完成任務 ✨' : '繼續冒險 →'}</button></div>`;
  } else if (state.phase === 'acting') {
    play = `<div class="adventure-acting" role="status">${listener}正在照你說的做…</div>`;
  }
  app.innerHTML = `<div class="row between adventure-top"><button class="secondary small" data-action="adventures">← 換關卡</button><span class="adventure-step">${done ? '任務完成' : `任務 ${state.step + 1} / ${activeMission.steps.length}`}</span></div>
    ${adventureStageHtml(activeMission, state, escapeHtml)}
    <section class="adventure-panel">${bubble}${play}</section>`;
}

// 變身圖鑑只存在這台平板
function monsterAlbum() {
  let ids = [];
  try { ids = JSON.parse(localStorage.getItem('monster-album') || '[]'); } catch (_) { /* 從空的圖鑑開始 */ }
  const set = new Set(Array.isArray(ids) ? ids : []);
  return {
    has: id => set.has(id),
    add(id) { set.add(id); try { localStorage.setItem('monster-album', JSON.stringify([...set])); } catch (_) { /* 只在這次使用 */ } },
    get size() { return set.size; }
  };
}

async function openMonster() {
  const token = renderToken;
  // 試玩功能要先下載好才畫出卡片，不然太快按會沒反應；等的時候換了畫面就不再打開
  const demo = /[?&]demo\b/.test(globalThis.location?.search || '') ? await import('./monster_demo.js') : null;
  if (token !== renderToken || screen !== 'monster') return;
  const album = monsterAlbum();
  const view = mountMonster(app, album);
  let ear = createEar({ onLevel: value => view.level(value) });
  demoEar = null;
  if (demo) ear = demoEar = demo.createDemoEar(ear);
  monsterView = view;
  monster = createMonster({ ear, album, sfx: ear.sfx, onChange: view.update,
    speak: (text, { clear = false } = {}) => clear ? speakText(text) : monsterVoice.speak(text),
    save: (record, audio) => store.saveAttempt(record, audio) });
}

function closeMonster() {
  if (!monster) return;
  monster.cancel();
  monsterView.destroy();
  monster = null;
  monsterView = null;
}

function renderGame() {
  const state = game?.state;
  if (!state) { screen = 'home'; renderHome(); return; }
  if (state.phase === 'done') {
    app.innerHTML = `<section class="card center"><img style="width:180px" src="${image(theme, 'mascot')}" alt=""><h1>今天說了好多話！</h1>
      <p class="response">謝謝你陪我玩！</p><div class="actions"><button class="primary" data-action="${gameSource == null ? 'start' : 'py-start'}">再玩一次</button><button class="secondary" data-action="home">回首頁</button></div></section>`;
    return;
  }
  const word = THEMES[theme].words[state.wordIndex];
  const progress = `${state.index + 1} / 5`;
  const visual = gameSource != null ? gameVisual(gameSource, state.wordIndex, theme)
    : word ? `<img src="${card(theme, state.wordIndex)}" alt="${escapeHtml(state.target)}">${zhuyinLabel(state.target)}` : '';
  let prompt = '先聽我說…';
  let action = '';
  if (state.phase === 'hush') prompt = '我還沒聽到你的聲音耶…';
  if (state.phase === 'skip') prompt = '沒關係，我們看下一張！';
  if (state.phase === 'ready') { prompt = state.quiet ? '大聲說給我聽～' : '換你說囉！'; action = '<button class="mic" data-action="record" aria-label="按下開始說話">🎤</button>'; }
  if (state.phase === 'starting') prompt = '正在打開麥克風…';
  if (state.phase === 'recording') { prompt = '我在聽你說…'; action = '<button class="mic recording" data-action="stop" aria-label="說完了">■</button><p class="muted">說完按一下；安靜一會兒也會自己停</p>'; }
  if (state.phase === 'saving') prompt = '正在收藏你的聲音…';
  if (state.phase === 'retry') { prompt = '我聽到你的聲音了！'; action = `<div class="actions"><button class="primary" data-action="retry">我們再一起說一次</button></div>`; }
  if (state.phase === 'praise') { prompt = state.result === 'hit' ? '你說出來了！' : '我聽到你的聲音了！'; action = '<div class="actions"><button class="primary" data-action="next">下一張圖 ▶</button></div>'; }
  app.innerHTML = `<div class="row between"><button class="secondary small" data-action="home">${gameSource == null ? '← 回首頁' : '← 回拼音小卡'}</button><span class="step">${progress}</span></div>
    <div class="spacer"></div><section class="card game-card">${visual}<div class="prompt">${prompt}</div>${action}</section>`;
}

// 網站有新版時自動換：在首頁就馬上重新整理；正在玩或在家長區時先等，回到首頁才換，不打斷孩子
let updateReady = false;
const reloadIfSafe = () => { if (updateReady && screen === 'home') { location.reload(); return true; } return false; };

function render() {
  if (reloadIfSafe()) return;
  renderToken++;
  releaseUrls();
  if (screen === 'home') renderHome();
  else if (screen === 'monster') openMonster();
  else if (screen === 'game') renderGame();
  else if (screen === 'pinyin') app.innerHTML = pinyinScreen(pinyinPage, nameChars(), theme, pySel);
  else if (screen === 'adventure-list') renderAdventureList();
  else if (screen === 'adventure') renderAdventure();
  else renderParent(renderToken).catch(error => showMessage(error.message));
}

function renderParentShell(content) {
  app.innerHTML = `<div class="row between"><h1>家長區</h1><button class="secondary" data-action="home">回遊戲</button></div>
    <nav class="tabs" aria-label="家長區功能">${[['records','說話紀錄'],['demos','示範錄音'],['data','匯出與刪除']]
      .map(([key, label]) => `<button class="${parentTab === key ? 'active' : ''}" data-action="tab" data-tab="${key}">${label}</button>`).join('')}</nav>
    ${content}`;
}

async function renderParent(token) {
  if (parentTab === 'records') return renderRecords(token);
  if (parentTab === 'demos') return renderDemos(token);
  renderParentShell(`<section class="card"><h2>孩子的小名</h2>
    <p>只存在這台平板，遊戲會用這個名字叫他。</p>
    <div class="fields"><label>小名<input id="kid-name" maxlength="12" autocomplete="off" value="${escapeHtml(kidName)}"></label><button data-action="save-name">儲存小名</button></div></section>
    <div class="spacer"></div><section class="card"><h2>練寫名字（拼音小卡用）</h2>
    <p>輸入孩子的全名和每個字的注音（用空白分開），只存在這台平板，不會放到網站上。</p>
    <div class="fields"><label>全名<input id="full-name" maxlength="4" autocomplete="off" value="${escapeHtml(fullName.name)}"></label>
      <label>注音（例：ㄨㄤˊ ㄒㄧㄠˇ ㄇㄧㄥˊ）<input id="full-zhuyin" maxlength="24" autocomplete="off" value="${escapeHtml(fullName.zhuyin)}"></label></div>
    <div class="spacer"></div><button data-action="save-fullname">儲存名字</button></section>
    <div class="spacer"></div><section class="card"><h2>把資料帶給老師或治療師</h2>
    <p>下載的壓縮檔含說話紀錄、孩子的錄音與家長示範錄音。檔案只在這台裝置製作，不會上傳。</p>
    <button class="primary full" data-action="export">下載錄音＋紀錄</button>
    <div class="spacer"></div><p class="notice">錄音保存在這台裝置的瀏覽器。語音轉文字可能把聲音送到瀏覽器的語音服務；離線時辨識可能失效，錄音仍可保存。若清除瀏覽器網站資料，錄音可能消失，請定期下載備份。</p>
    <h2>刪除全部錄音</h2><p>會刪除孩子與家長的全部聲音；文字紀錄保留。</p>
    <label class="confirm">請輸入「刪除」<input id="delete-confirm" autocomplete="off"></label>
    <div class="spacer"></div><button class="danger full" data-action="delete-all">刪除全部錄音</button></section>`);
}

async function renderRecords(token) {
  const records = await store.listRecords();
  const cards = await Promise.all(records.map(async record => {
    const demo = await store.getDemo(record.theme, record.target);
    const audio = await store.getAudio(record.audioId);
    return { record, demo, audio };
  }));
  if (token !== renderToken || screen !== 'parent' || parentTab !== 'records') return;
  const played = records.length ? `<section class="card"><h2>哪種玩法讓孩子說比較多？</h2><table class="monster-numbers"><tr><th>玩法</th><th>說了幾句</th><th>玩了幾回</th><th>每回幾句</th><th>聽得懂的不同詞</th></tr>${playSummary(records)
    .map(item => `<tr><th>${item.name}</th><td>${item.count}</td><td>${item.rounds}</td><td>${item.perRound}</td><td>${item.game === 'adventure' ? '—' : item.words}</td></tr>`).join('')}</table></section><div class="spacer"></div>` : '';
  renderParentShell(`${played}<p class="notice">「一樣／疑似不一樣」只根據轉出的文字，不能判斷發音。請以錄音為準；不清楚的音可標記給老師或治療師參考。</p>
    <div class="record-list">${cards.length ? cards.map(({ record: r, demo, audio }) => `<article class="record" data-id="${r.id}">
      <header><div><span class="label">${new Date(r.t).toLocaleString('zh-TW')} · 第 ${r.try || 1} 次</span><div class="word">${escapeHtml(r.target)}</div></div>
        <strong>${r.hit === 1 ? '文字相同' : r.hit === 0 ? '文字疑似不同' : '待家長確認'}</strong></header>
      <div class="players"><div><strong>示範</strong>${demo ? `<audio controls preload="none" src="${audioUrl(demo)}"></audio>` : '<p class="muted">尚無家長示範，可聽電腦語音</p>'}</div>
        <div><strong>${escapeHtml(who())}的錄音</strong>${audio ? `<audio controls preload="none" src="${audioUrl(audio)}"></audio>` : '<p class="muted">錄音已刪除</p>'}</div></div>
      <p>系統聽到：${escapeHtml(r.heard || '（沒有轉出文字）')}${r.fixed ? `　家長修正：${escapeHtml(r.fixed)}` : ''}</p>
      <div class="fields"><label>修正成他實際說的話<input class="fixed" maxlength="80" value="${escapeHtml(r.fixed || r.heard || '')}"></label>
        <button data-action="fix">儲存文字修正</button></div>
      <div class="fields"><label>原本想說的音<select class="sound-from">${toneOptions(r.unclear?.from)}</select></label>
        <label>聽起來像的音<select class="sound-to">${toneOptions(r.unclear?.to)}</select></label></div>
      <div class="row"><button class="secondary" data-action="mark">${r.unclear ? '更新不清楚的音' : '標記確認說得不清楚'}</button>
        ${r.unclear ? '<button class="secondary" data-action="unmark">取消標記</button>' : ''}
        ${audio ? '<button class="danger" data-action="delete-one">刪除這段錄音</button>' : ''}</div></article>`).join('') : '<section class="card"><p>還沒有說話紀錄。玩一次「跟我說」就會出現在這裡。</p></section>'}</div>`);
}

async function renderDemos(token) {
  const words = THEMES[demoTheme].words;
  const word = words[demoIndex][0];
  const blob = await store.getDemo(demoTheme, word);
  if (token !== renderToken || screen !== 'parent' || parentTab !== 'demos') return;
  renderParentShell(`<section class="card center"><h2>家長先說一遍</h2><p>選一個詞，錄下您的聲音。遊戲會優先播放這段示範。</p>
    <div class="fields"><label>主題<select class="selector" id="demo-theme">${Object.entries(THEMES).map(([key, item]) => `<option value="${key}" ${key === demoTheme ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}</select></label>
      <label>詞語<select class="selector" id="demo-word">${words.map(([label], i) => `<option value="${i}" ${i === demoIndex ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('')}</select></label></div>
    <div class="spacer"></div><img style="width:min(260px,65vw)" src="${card(demoTheme, demoIndex)}" alt=""><div class="word">${escapeHtml(word)}</div>
    <div class="actions">${demoCapture ? '<button class="danger" data-action="demo-stop">■ 錄好了</button>' : '<button class="primary" data-action="demo-start">🎤 錄示範聲音</button>'}</div>
    ${blob ? `<div class="players" style="display:block;max-width:340px;margin:auto"><div><strong>目前的示範</strong><audio controls src="${audioUrl(blob)}"></audio></div></div>` : '<p class="muted">目前會播放電腦語音</p>'}</section>`);
}

async function finishDemo() {
  if (!demoCapture || demoFinishing) return;
  demoFinishing = true;
  const current = demoCapture;
  demoCapture = null;
  try {
    current.stop();
    const { audio } = await current.done;
    if (audio.size) await store.saveDemo(demoTheme, THEMES[demoTheme].words[demoIndex][0], audio);
    showMessage('示範聲音已保存');
  } catch (error) { showMessage(error.message); }
  finally { demoFinishing = false; render(); }
}

async function exportData() {
  const records = await store.listRecords();
  const audio = await store.listAudio();
  const files = [{ name: '說話紀錄.json', data: new Blob([JSON.stringify({ createdAt: new Date().toISOString(), records }, null, 2)], { type: 'application/json' }) }];
  for (const item of audio) {
    const ext = item.blob.type.includes('mp4') ? 'm4a' : 'webm';
    const folder = item.id.startsWith('d:') ? '家長示範' : '孩子錄音';
    files.push({ name: `${folder}/${item.id.replaceAll(':', '_')}.${ext}`, data: item.blob });
  }
  const zip = await buildZip(files);
  const url = URL.createObjectURL(zip);
  const link = document.createElement('a');
  link.href = url;
  link.download = `說話紀錄_${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  showMessage(`已打包 ${records.length} 筆紀錄、${audio.length} 段聲音`);
}

async function action(button) {
  const type = button.dataset.action;
  if (type === 'monster') { stopSpeaking(); closeMonster(); screen = 'monster'; render(); window.scrollTo?.({ top: 0 }); return; }
  if (type === 'monster-play') { stopSpeaking(); return monster?.start(button.dataset.mode); }
  if (type === 'monster-food') {
    if (demoEar?.say(button.querySelector('small')?.textContent)) return;
    monster?.tap(button.dataset.food);
    return;
  }
  if (type === 'monster-wake') { if (!demoEar?.say('')) monster?.tap(); return; }
  if (type === 'adventures') { stopSpeaking(); adventure?.cancel(); adventure = null; activeMission = null; screen = 'adventure-list'; render(); return; }
  if (type === 'adventure-start' || type === 'adventure-replay') {
    adventure?.cancel();
    activeMission = type === 'adventure-replay' ? activeMission : ADVENTURES.find(item => item.id === button.dataset.mission);
    if (!activeMission) return;
    screen = 'adventure';
    adventure = createAdventure({ mission: activeMission, speak: speakText, act: playAdventureAction,
      capture: () => startCapture(window, showMessage, { transcribe: !activeMission.requireVoice }), save: (record, audio) => store.saveAttempt(record, audio), onChange: render });
    render();
    await adventure.start();
    return;
  }
  if (type === 'adventure-choose') return adventure?.choose(Number(button.dataset.choice));
  if (type === 'adventure-record') {
    stopSpeaking();
    return adventure?.record();
  }
  if (type === 'adventure-stop') return adventure?.stop();
  if (type === 'adventure-next') return adventure?.next();
  if (type === 'theme') {
    theme = button.dataset.theme; localStorage.setItem('talk-theme', theme); pySel = {}; render();
    // 主題很多、選的地方在下面：捲回最上面讓孩子看到新吉祥物，並念開場白
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
    document.querySelector('.hero img')?.classList?.add('pop');
    speakText(THEMES[theme].greet);
    return;
  }
  if (type === 'home') { stopSpeaking(); closeMonster(); game?.cancel(); adventure?.cancel(); screen = screen === 'game' && gameSource != null ? 'pinyin' : 'home'; render(); return; }
  if (type === 'start') {
    game?.cancel();
    gameSource = null;
    screen = 'game';
    game = createGame({ theme, words: THEMES[theme].words, indexes: makeRound(THEMES[theme]), speak,
      capture: () => startCapture(window, showMessage), save: (record, audio) => store.saveAttempt(record, audio),
      praise, onChange: render });
    await game.next();
    return;
  }
  if (type === 'record') return game.record();
  if (type === 'stop') return game.stop();
  if (type === 'retry') return game.retry();
  if (type === 'next') return game.next();
  if (type === 'pinyin') { stopSpeaking(); game?.cancel(); screen = 'pinyin'; pinyinPage = themePage(theme).items.length ? THEME_PAGE : 0; pySel = {}; render(); return; } // 主題資料缺注音時退回基礎頁
  if (type === 'py-say') {
    const i = Number(button.dataset.i);
    if (pinyinPage === THEME_PAGE) {
      // 主題頁：每點一下輪到下一個字，畫面只拆那一個字的拼法
      const count = themePage(theme).items[i]?.chars.length || 1;
      pySel[i] = ((pySel[i] ?? -1) + 1) % count;
      render();
      document.querySelector(`.py-card[data-i="${i}"]`)?.classList?.add('pop');
      speakText(sayText(pinyinPage, i, nameChars(), theme, pySel[i]));
      return;
    }
    button.classList?.remove('pop'); void button.offsetWidth; button.classList?.add('pop');
    speakText(sayText(pinyinPage, i, nameChars()));
    return;
  }
  if (type === 'py-start') {
    game?.cancel();
    gameSource = pinyinPage;
    screen = 'game';
    const words = gameWords(pinyinPage, theme);
    // 示範時念整句（例：小貓喵喵叫），其他提示照原本的說話遊戲
    const sayModel = (text, info) => info?.word ? speakText(words.find(w => w[0] === info.word)[2]) : speak(text, info);
    game = createGame({ theme: gameKey(pinyinPage, theme), words, indexes: makeRound({ words }), speak: sayModel,
      capture: () => startCapture(window, showMessage), save: (record, audio) => store.saveAttempt(record, audio),
      praise, onChange: render });
    await game.next();
    return;
  }
  if (type === 'pinyin-page') { pinyinPage = Number(button.dataset.page) || 0; pySel = {}; render(); return; }
  if (type === 'save-fullname') {
    const name = (document.querySelector('#full-name')?.value || '').trim();
    const zhuyin = (document.querySelector('#full-zhuyin')?.value || '').trim();
    if (name && !parseName(name, zhuyin)) { showMessage('注音的字數要跟名字一樣，用空白分開，例如：ㄨㄤˊ ㄒㄧㄠˇ ㄇㄧㄥˊ'); return; }
    fullName = { name, zhuyin };
    try { localStorage.setItem('kid-fullname', JSON.stringify(fullName)); } catch (_) { /* 無法儲存時只在這次使用 */ }
    showMessage(name ? '名字已儲存，可到拼音小卡的「我的名字」練習' : '已清除名字'); return;
  }
  if (type === 'tab') { parentTab = button.dataset.tab; render(); return; }
  if (type === 'demo-start') {
    demoCapture = await startCapture(window, showMessage, { transcribe: false });
    demoCapture.done.then(() => finishDemo()).catch(error => showMessage(error.message));
    render(); return;
  }
  if (type === 'demo-stop') return finishDemo();
  if (type === 'export') return exportData();
  if (type === 'save-name') {
    kidName = (document.querySelector('#kid-name')?.value || '').trim().slice(0, 12);
    try { localStorage.setItem('kid-name', kidName); } catch (_) { /* 無法儲存時只在這次使用 */ }
    showMessage(kidName ? `已儲存小名：${kidName}` : '已清除小名'); return;
  }
  if (type === 'delete-all') {
    if (document.querySelector('#delete-confirm')?.value !== '刪除') { showMessage('請先在欄位輸入「刪除」'); return; }
    await store.deleteAllAudio(); showMessage('全部錄音已刪除，文字紀錄保留'); render(); return;
  }
  const cardNode = button.closest('.record');
  if (!cardNode) return;
  const id = cardNode.dataset.id;
  if (type === 'delete-one') { await store.deleteRecording(id); showMessage('這段錄音已刪除'); render(); }
  if (type === 'fix') {
    const fixed = cardNode.querySelector('.fixed').value.trim();
    const record = (await store.listRecords()).find(item => item.id === id);
    const entry = THEMES[record.theme]?.words.find(word => word[0] === record.target) || findGameWord(record.theme, record.target);
    const result = fixed && entry ? matchWord(fixed, entry) : null;
    await store.updateRecord(id, { fixed: fixed || null, hit: result == null ? null : result ? 1 : 0 });
    showMessage('文字已修正'); render();
  }
  if (type === 'mark') {
    const from = cardNode.querySelector('.sound-from').value;
    const to = cardNode.querySelector('.sound-to').value;
    if (!from || !to) { showMessage('請先選擇兩個音'); return; }
    await store.updateRecord(id, { unclear: { from, to } }); showMessage('已標記，供老師或治療師參考'); render();
  }
  if (type === 'unmark') { await store.updateRecord(id, { unclear: null }); showMessage('已取消標記'); render(); }
}

app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (button) Promise.resolve(action(button)).catch(error => showMessage(error.message));
});
app.addEventListener('change', event => {
  if (event.target.id === 'demo-theme') { demoTheme = event.target.value; demoIndex = 0; render(); }
  if (event.target.id === 'demo-word') { demoIndex = Number(event.target.value); render(); }
});
let holdTimer = null;
app.addEventListener('pointerdown', event => {
  if (event.target.id !== 'parent-entry') return;
  holdTimer = setTimeout(() => { screen = 'parent'; parentTab = 'records'; render(); }, 2000);
});
for (const name of ['pointerup','pointercancel','pointerleave']) app.addEventListener(name, () => { clearTimeout(holdTimer); holdTimer = null; });
// 平板切到別的畫面時，怪獸不再偷聽
document.addEventListener?.('visibilitychange', () => { if (document.hidden && monster) { stopSpeaking(); monster.cancel(); } });
app.addEventListener('contextmenu', event => { if (event.target.id === 'parent-entry') event.preventDefault(); });

try {
  store = await openStore();
  render();
  if ('serviceWorker' in navigator) {
    // 第一次打開網站時沒有舊版，不需要重新整理
    const hadOldVersion = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadOldVersion) return;
      updateReady = true;
      reloadIfSafe();
    });
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
} catch (error) {
  app.innerHTML = `<section class="card"><h1>暫時無法開始</h1><p>${escapeHtml(error.message)}</p><p>請用 Chrome 的 localhost 或安全連線開啟，並確認瀏覽器允許儲存網站資料。</p></section>`;
}

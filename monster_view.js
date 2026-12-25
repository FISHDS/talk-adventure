// 建立日期：2026-12-25。小怪獸的房間。畫面只建一次，之後原地更新，動畫才不會被打斷。
import { GAMES, MONSTER_IMAGES, poseImage } from './monster_data.js';

const zhuyin = value => value.split(' ').map(part => `<span>${part}</span>`).join('');
const album = (has, items) => items.map(food => `<span class="monster-stamp ${has(food.id) ? 'got' : ''}" data-stamp="${food.id}">
  <img src="${poseImage(food.pose)}" alt=""></span>`).join('');

export function mountMonster(root, collection) {
  for (const src of MONSTER_IMAGES) { const image = new Image(); image.src = src; }
  root.innerHTML = `<section class="monster-game" data-phase="rest">
    <div class="monster-top"><button class="secondary small monster-home" data-action="home" aria-label="回首頁">🏠</button>
      <div class="monster-album" aria-label="變身圖鑑">${album(collection.has, GAMES.feed.items)}</div></div>
    <div class="monster-room">
      <div class="monster-foods"></div>
      <div class="monster-bubble" hidden></div>
      <div class="monster-body" data-action="monster-wake"><i class="monster-voice"></i><img class="monster-img" src="${poseImage('idle')}" alt="小怪獸"></div>
      <div class="monster-curtain" data-action="monster-wake" aria-hidden="true"><i></i><i></i></div>
      <img class="monster-fly" alt="" hidden>
      <div class="monster-confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--i:${i};--x:${(i * 37) % 100}"></i>`).join('')}</div>
      <div class="monster-starts">
        <button class="monster-start" data-action="monster-play" data-mode="feed"><img src="${poseImage('fire')}" alt=""><b>${zhuyin('ㄨㄟˋ ㄨㄛˇ ㄔ')}</b><small>餵我吃</small></button>
        <button class="monster-start" data-action="monster-play" data-mode="act"><img src="${poseImage('act_dance')}" alt=""><b>${zhuyin('ㄐㄧㄠˋ ㄨㄛˇ ㄗㄨㄛˋ')}</b><small>叫我做</small></button>
        <button class="monster-start" data-action="monster-play" data-mode="hide"><img src="${poseImage('hide_box')}" alt=""><b>${zhuyin('ㄌㄞˊ ㄓㄠˇ ㄨㄛˇ')}</b><small>來找我</small></button>
        <button class="monster-start" data-action="monster-play" data-mode="dress"><img src="${poseImage('dress_crown')}" alt=""><b>${zhuyin('ㄅㄤ ㄨㄛˇ ㄔㄨㄢ')}</b><small>幫我穿</small></button>
      </div>
      <p class="monster-help" hidden>請大人幫忙開啟麥克風，再按一次。</p>
    </div>
    <div class="monster-modes">
      <button data-action="monster-play" data-mode="feed"><span aria-hidden="true">🍽️</span><b>${zhuyin('ㄨㄟˋ ㄨㄛˇ ㄔ')}</b><small>餵我吃</small></button>
      <button data-action="monster-play" data-mode="act"><span aria-hidden="true">📣</span><b>${zhuyin('ㄐㄧㄠˋ ㄨㄛˇ ㄗㄨㄛˋ')}</b><small>叫我做</small></button>
      <button data-action="monster-play" data-mode="hide"><span aria-hidden="true">🔍</span><b>${zhuyin('ㄌㄞˊ ㄓㄠˇ ㄨㄛˇ')}</b><small>來找我</small></button>
      <button data-action="monster-play" data-mode="dress"><span aria-hidden="true">👑</span><b>${zhuyin('ㄅㄤ ㄨㄛˇ ㄔㄨㄢ')}</b><small>幫我穿</small></button>
      <button data-action="monster-play" data-mode="copy"><span aria-hidden="true">🦜</span><b>${zhuyin('ㄒㄩㄝˊ ㄋㄧˇ ㄕㄨㄛ')}</b><small>學你說</small></button>
    </div></section>`;
  const $ = selector => root.querySelector(selector);
  const game = $('.monster-game');
  const image = $('.monster-img');
  const foods = $('.monster-foods');
  const bubble = $('.monster-bubble');
  const fly = $('.monster-fly');
  let shown = '';
  let phase = '';
  let pose = 'idle';
  let partyTimer = null;
  let items = GAMES.feed.items;

  // hidden＝躲起來了：畫面用樣式藏住怪獸，不換圖
  function setPose(name) { if (name !== 'hidden' && pose !== name) { pose = name; image.src = poseImage(name); } }

  return {
    update(state) {
      const changed = phase !== state.phase;
      phase = state.phase;
      game.dataset.phase = state.phase;
      game.dataset.mode = state.mode;
      game.dataset.pose = state.pose;
      const next = GAMES[state.mode]?.items || items;
      if (next !== items) { items = next; $('.monster-album').innerHTML = album(collection.has, items); }
      clearInterval(partyTimer);
      setPose(state.pose);
      const key = state.foods.map(food => food.id).join();
      if (key !== shown) {
        shown = key;
        foods.innerHTML = state.foods.map((food, i) => `<button class="monster-food" style="--i:${i}" data-action="monster-food" data-food="${food.id}">
          <i class="monster-horns" aria-hidden="true"><img src="${poseImage('idle')}" alt=""></i><img src="${food.image}" alt=""><b>${zhuyin(food.zhuyin)}</b><small>${food.word}</small></button>`).join('');
      }
      for (const button of foods.children) {
        button.classList.toggle('talking', button.dataset.food === state.highlight);
        button.classList.toggle('peek', button.dataset.food === state.peek);
        button.classList.toggle('taken', Boolean(state.food) && button.dataset.food === state.food.id);
      }
      bubble.hidden = !state.line;
      if (state.line) bubble.innerHTML = `<b>${zhuyin(state.line.zhuyin)}</b><small>${state.line.text}</small>`;
      if (changed && state.phase === 'eat') {
        // 從食物原本的位置飛進嘴巴；說的是畫面外的食物就從天上掉下來
        const room = $('.monster-room').getBoundingClientRect();
        const from = foods.querySelector(`[data-food="${state.food.id}"] img`)?.getBoundingClientRect();
        const to = image.getBoundingClientRect();
        fly.src = state.food.image;
        fly.hidden = false;
        const x = from ? from.left - room.left + from.width / 2 : room.width / 2;
        const y = from ? from.top - room.top + from.height / 2 : -60;
        fly.animate?.([
          { left: `${x}px`, top: `${y}px`, transform: 'translate(-50%,-50%) scale(1)' },
          { left: `${(x + to.left - room.left + to.width / 2) / 2}px`, top: `${y - 20}px`, transform: 'translate(-50%,-50%) scale(1.35) rotate(180deg)', offset: .5 },
          { left: `${to.left - room.left + to.width / 2}px`, top: `${to.top - room.top + to.height * .5}px`, transform: 'translate(-50%,-50%) scale(.3) rotate(360deg)' }
        ], { duration: 780, easing: 'ease-in', fill: 'forwards' });
      } else if (changed && state.phase === 'miss') {
        // 沒猜中：好吃的從那個地方蹦出來
        fly.src = state.snack;
        fly.hidden = false;
        fly.animate?.([
          { left: '50%', top: '46%', transform: 'translate(-50%,-50%) scale(.2)' },
          { left: '50%', top: '22%', transform: 'translate(-50%,-50%) scale(1.5) rotate(200deg)', offset: .45 },
          { left: '74%', top: '46%', transform: 'translate(-50%,-50%) scale(1.5) rotate(360deg)' }
        ], { duration: 800, easing: 'ease-out', fill: 'forwards' });
      } else if (!['eat', 'miss'].includes(state.phase)) fly.hidden = true;
      // 越大聲變身越誇張，但小聲也有完整的變身
      if (state.phase === 'change') game.style.setProperty('--boost', (1 + Math.min(state.loud || 0, .3) * .6).toFixed(2));
      if (state.fresh) {
        const stamp = root.querySelector(`[data-stamp="${state.fresh}"]`);
        stamp?.classList.add('got', 'new');
      } else root.querySelector('.monster-stamp.new')?.classList.remove('new');
      if (state.phase === 'party') {
        let i = 0;
        partyTimer = setInterval(() => setPose(items[i++ % items.length].pose), 520);
      }
      const resting = ['rest', 'nomic', 'opening', 'bye'].includes(state.phase);
      $('.monster-starts').hidden = !resting || state.phase === 'bye';
      $('.monster-help').hidden = state.phase !== 'nomic';
    },
    // 每 50 毫秒更新一次：聲音越大，嘴巴張越開、身體越大
    level(value) {
      const level = Math.min(1, Math.sqrt(Math.max(0, value - .006)) * 2.4);
      game.style.setProperty('--level', level.toFixed(2));
      if (['listen', 'copy-listen'].includes(phase) && game.dataset.pose !== 'hidden') setPose(level > .42 ? 'open' : level < .25 ? 'listen' : pose);
      if (phase === 'copy-play') setPose(level > 0 && level % .1 > .05 ? 'open' : 'laugh');
    },
    destroy() { clearInterval(partyTimer); }
  };
}

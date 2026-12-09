// 建立日期：2026-12-09。故事使用既有原創角色與圖卡；注音須通過 tools/check_adventures.py。
const card = (theme, number) => `img/${theme}/c${String(number).padStart(2, '0')}.webp`;

export const ADVENTURES = [
  {
    id: 'find_bottle', title: '找水壺', theme: 'after_school', kind: '小偵探',
    scene: 'img/after_school/scene.webp', mascot: 'img/after_school/mascot.webp',
    intro: '小松鼠的水壺躲起來了！', end: '你帶小松鼠找到水壺了！',
    steps: [
      { prompt: '先去哪裡找？', zhuyin: 'ㄒㄧㄢ ㄑㄩˋ ㄋㄚˇ ㄌㄧˇ ㄓㄠˇ', choices: [
        { label: '看書包', phrase: '我想看書包', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄎㄢˋ ㄕㄨ ㄅㄠ', image: card('after_school', 1), reply: '好，我們先看看書包！' },
        { label: '找小松鼠幫忙', phrase: '請你幫我找', zhuyin: 'ㄑㄧㄥˇ ㄋㄧˇ ㄅㄤ ㄨㄛˇ ㄓㄠˇ', image: 'img/after_school/mascot.webp', reply: '小松鼠來幫忙，繼續找！' }
      ] },
      { prompt: '水壺躲在哪裡？', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄉㄨㄛˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ', choices: [
        { label: '門旁', phrase: '水壺在門旁', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄗㄞˋ ㄇㄣˊ ㄆㄤˊ', image: card('after_school', 5), reply: '門旁有水壺，找到了！' },
        { label: '書包裡', phrase: '水壺在書包', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄗㄞˋ ㄕㄨ ㄅㄠ', image: card('after_school', 1), reply: '書包裡有水壺，找到了！' }
      ] },
      { prompt: '找到後做什麼？', zhuyin: 'ㄓㄠˇ ㄉㄠˋ ㄏㄡˋ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '先喝水', phrase: '我先喝水', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄏㄜ ㄕㄨㄟˇ', image: card('after_school', 3), reply: '喝水後更有精神了！' },
        { label: '先放好', phrase: '我先放水壺', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄕㄨㄟˇ ㄏㄨˊ', image: card('after_school', 1), reply: '你把水壺放好了！' }
      ] }
    ]
  },
  {
    id: 'borrow_toy', title: '借玩具', theme: 'friends', kind: '交朋友',
    scene: 'img/friends/scene.webp', mascot: 'img/friends/mascot.webp',
    intro: '小變色龍想跟你玩！', end: '你跟朋友玩得真開心！',
    steps: [
      { prompt: '你想玩什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄨㄢˊ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '皮球', phrase: '我想玩皮球', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄆㄧˊ ㄑㄧㄡˊ', image: card('friends', 3), reply: '好！皮球滾過來了！' },
        { label: '積木', phrase: '我想玩積木', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄐㄧ ㄇㄨˋ', image: card('friends', 4), reply: '好！積木可以疊高高！' }
      ] },
      { prompt: '想跟朋友怎麼說？', zhuyin: 'ㄒㄧㄤˇ ㄍㄣ ㄆㄥˊ ㄧㄡˇ ㄗㄣˇ ˙ㄇㄜ ㄕㄨㄛ', choices: [
        { label: '請朋友借你', phrase: '可以借我嗎', zhuyin: 'ㄎㄜˇ ㄧˇ ㄐㄧㄝˋ ㄨㄛˇ ˙ㄇㄚ', image: card('friends', 13), reply: '朋友把玩具借給你了！' },
        { label: '輪流玩', phrase: '我們輪流玩', zhuyin: 'ㄨㄛˇ ˙ㄇㄣ ㄌㄨㄣˊ ㄌㄧㄡˊ ㄨㄢˊ', image: card('friends', 11), reply: '你們輪流玩，真有趣！' }
      ] },
      { prompt: '玩完後說什麼？', zhuyin: 'ㄨㄢˊ ㄨㄢˊ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '說謝謝', phrase: '謝謝你借我玩', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄋㄧˇ ㄐㄧㄝˋ ㄨㄛˇ ㄨㄢˊ', image: card('friends', 15), reply: '朋友聽到謝謝，笑得好開心！' },
        { label: '換朋友玩', phrase: '換你玩了', zhuyin: 'ㄏㄨㄢˋ ㄋㄧˇ ㄨㄢˊ ˙ㄌㄜ', image: card('friends', 11), reply: '換朋友玩，大家都開心！' }
      ] }
    ]
  },
  {
    id: 'pack_bag', title: '整理書包', theme: 'backpack', kind: '合作任務',
    scene: 'img/backpack/scene.webp', mascot: 'img/backpack/mascot.webp',
    intro: '小松鼠出門前，要整理書包！', end: '書包整理好了，準備出發！',
    steps: [
      { prompt: '先放什麼？', zhuyin: 'ㄒㄧㄢ ㄈㄤˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '課本', phrase: '我先放課本', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄎㄜˋ ㄅㄣˇ', image: card('backpack', 2), reply: '課本放進書包了！' },
        { label: '水壺', phrase: '我先放水壺', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄕㄨㄟˇ ㄏㄨˊ', image: card('backpack', 6), reply: '水壺放進書包了！' }
      ] },
      { prompt: '再放什麼？', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '鉛筆盒', phrase: '再放鉛筆盒', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄑㄧㄢ ㄅㄧˇ ㄏㄜˊ', image: card('backpack', 5), reply: '鉛筆盒也放好了！' },
        { label: '雨傘', phrase: '再放雨傘', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄩˇ ㄙㄢˇ', image: card('backpack', 8), reply: '雨傘也放好了！' }
      ] },
      { prompt: '整理好後說什麼？', zhuyin: 'ㄓㄥˇ ㄌㄧˇ ㄏㄠˇ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '整理好了', phrase: '書包整理好了', zhuyin: 'ㄕㄨ ㄅㄠ ㄓㄥˇ ㄌㄧˇ ㄏㄠˇ ˙ㄌㄜ', image: card('backpack', 15), reply: '書包整齊，東西都找得到！' },
        { label: '準備出門', phrase: '我準備出門了', zhuyin: 'ㄨㄛˇ ㄓㄨㄣˇ ㄅㄟˋ ㄔㄨ ㄇㄣˊ ˙ㄌㄜ', image: card('backpack', 14), reply: '準備好了，出門囉！' }
      ] }
    ]
  }
];

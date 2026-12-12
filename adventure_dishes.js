// 建立日期：2026-12-12。孩子選餐具、擦桌，再決定餐具要放到哪裡。
const card = number => `img/dishes/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/adventure_actions/${name}`;

export const DISHES_ADVENTURE = {
  id: 'dishes_after_meal', title: '飯後收拾', theme: 'dishes', kind: '收餐具擦桌',
  scene: action('dishes_kitchen.png'), mascot: 'img/dishes/mascot.webp',
  stage: { background: action('dishes_kitchen.png') },
  intro: '吃完飯了，小水獺陪你收拾！', end: '餐具放好了，桌面也乾淨了，真棒！',
  steps: [
    { prompt: '先收什麼？', zhuyin: 'ㄒㄧㄢ ㄕㄡ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '收碗', phrase: '我收好碗', zhuyin: 'ㄨㄛˇ ㄕㄡ ㄏㄠˇ ㄨㄢˇ', image: card(3), reply: '碗收好了，真棒！', effect: { kind: 'carry', sprite: card(3), from: { x: 40, y: 70 }, to: { x: 29, y: 75 }, key: 'dishes-main', keep: true, background: action('dishes_cleared.png'), actorFinal: { x: 14, y: 75 } } },
      { label: '收杯', phrase: '我收好杯', zhuyin: 'ㄨㄛˇ ㄕㄡ ㄏㄠˇ ㄅㄟ', image: card(7), reply: '杯收好了，真棒！', effect: { kind: 'carry', sprite: card(7), from: { x: 70, y: 70 }, to: { x: 29, y: 75 }, key: 'dishes-main', keep: true, background: action('dishes_cleared.png'), actorFinal: { x: 14, y: 75 } } }
    ] },
    { prompt: '拿什麼擦桌？', zhuyin: 'ㄋㄚˊ ㄕㄣˊ ˙ㄇㄜ ㄘㄚ ㄓㄨㄛ', choices: [
      { label: '抹布', phrase: '我用抹布擦', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄇㄛˇ ㄅㄨˋ ㄘㄚ', image: card(9), reply: '抹布擦乾淨了！', effect: { kind: 'carry', sprite: card(9), from: { x: 15, y: 76 }, to: { x: 75, y: 76 }, key: 'dishes-wipe', keep: false, background: action('dishes_clean.png'), actorFinal: { x: 16, y: 75 } } },
      { label: '紙巾', phrase: '我用紙巾擦', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄓˇ ㄐㄧㄣ ㄘㄚ', image: action('dishes_towel.svg'), reply: '紙巾擦乾淨了！', effect: { kind: 'carry', sprite: action('dishes_towel.svg'), from: { x: 15, y: 76 }, to: { x: 75, y: 76 }, key: 'dishes-wipe', keep: false, background: action('dishes_clean.png'), actorFinal: { x: 16, y: 75 } } }
    ] },
    { prompt: '餐具放哪裡？', zhuyin: 'ㄘㄢ ㄐㄩˋ ㄈㄤˋ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '放進餐具籃', phrase: '我放進餐具籃', zhuyin: 'ㄨㄛˇ ㄈㄤˋ ㄐㄧㄣˋ ㄘㄢ ㄐㄩˋ ㄌㄢˊ', image: action('dishes_basket.svg'), reply: '餐具放好了，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$dishes-main', to: { x: 25, y: 25 }, key: 'dishes-main', keep: true, background: action('dishes_clean.png'), actorFinal: { x: 15, y: 74 } } },
      { label: '請幫忙放水槽', phrase: '請幫我放水槽', zhuyin: 'ㄑㄧㄥˇ ㄅㄤ ㄨㄛˇ ㄈㄤˋ ㄕㄨㄟˇ ㄘㄠˊ', image: card(1), reply: '謝謝你開口求助！', effect: { kind: 'carry', sprite: '$firstToy', from: '$dishes-main', to: { x: 83, y: 30 }, actorTarget: { x: 76 }, key: 'dishes-main', keep: true, background: action('dishes_clean.png'), actorFinal: { x: 16, y: 74 } } }
    ] }
  ]
};

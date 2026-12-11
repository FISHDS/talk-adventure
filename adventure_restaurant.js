// 建立日期：2026-12-11。孩子坐定後逐項點餐，服務生等錄音完成才送上桌。
const card = number => `img/restaurant/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/adventure_actions/${name}`;

export const RESTAURANT_ADVENTURES = [{
  id: 'restaurant_order', title: '餐廳點餐', theme: 'restaurant', kind: '坐下點餐',
  scene: 'img/restaurant/bg.webp', mascot: 'img/restaurant/mascot.webp',
  stage: { background: 'img/restaurant/bg.webp', destination: card(11), destinationPoint: { x: 74, y: 64 } },
  intro: '你坐好，準備點餐！', end: '餐點飲料到齊了，真棒！',
  steps: [
    { prompt: '主餐想吃什麼？', zhuyin: 'ㄓㄨˇ ㄘㄢ ㄒㄧㄤˇ ㄔ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '漢堡', phrase: '我想吃漢堡', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄏㄢˋ ㄅㄠˇ', image: card(3), reply: '漢堡上桌了，真開心！', effect: { kind: 'carry', sprite: card(3), from: { x: 42, y: 67 }, to: { x: 74, y: 88 }, key: 'restaurant-main', keep: true, actorFinal: { x: 42, y: 68 } } },
      { label: '義大利麵', phrase: '我想吃義大利麵', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄧˋ ㄉㄚˋ ㄌㄧˋ ㄇㄧㄢˋ', image: card(7), reply: '義大利麵上桌了，真開心！', effect: { kind: 'carry', sprite: card(7), from: { x: 42, y: 67 }, to: { x: 74, y: 88 }, key: 'restaurant-main', keep: true, actorFinal: { x: 42, y: 68 } } }
    ] },
    { prompt: '你想喝什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄏㄜ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '果汁', phrase: '我想喝果汁', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄏㄜ ㄍㄨㄛˇ ㄓ', image: card(5), reply: '果汁送來了，真清涼！', effect: { kind: 'carry', sprite: card(5), from: { x: 42, y: 67 }, to: { x: 86, y: 86 }, key: 'restaurant-drink', keep: true, actorFinal: { x: 48, y: 68 } } },
      { label: '水', phrase: '我想喝水', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄏㄜ ㄕㄨㄟˇ', image: action('restaurant_water.png'), reply: '水送來了，你真會點！', effect: { kind: 'carry', sprite: action('restaurant_water.png'), from: { x: 42, y: 67 }, to: { x: 86, y: 86 }, key: 'restaurant-drink', keep: true, actorFinal: { x: 48, y: 68 } } }
    ] },
    { prompt: '你還要什麼？', zhuyin: 'ㄋㄧˇ ㄏㄞˊ ㄧㄠˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '餐巾', phrase: '我想要餐巾', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄧㄠˋ ㄘㄢ ㄐㄧㄣ', image: action('restaurant_napkin.png'), reply: '餐巾送來了，謝謝你！', effect: { kind: 'carry', sprite: action('restaurant_napkin.png'), from: { x: 42, y: 67 }, to: { x: 62, y: 88 }, key: 'restaurant-extra', keep: true, actorFinal: { x: 54, y: 68 } } },
      { label: '番茄醬', phrase: '我想要番茄醬', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄧㄠˋ ㄈㄢ ㄑㄧㄝˊ ㄐㄧㄤˋ', image: action('restaurant_ketchup.png'), reply: '番茄醬送來了，謝謝你！', effect: { kind: 'carry', sprite: action('restaurant_ketchup.png'), from: { x: 42, y: 67 }, to: { x: 62, y: 88 }, key: 'restaurant-extra', keep: true, actorFinal: { x: 54, y: 68 } } }
    ] }
  ]
}];

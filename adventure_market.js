// 建立日期：2026-12-11。市場買水果冒險沿用市場圖卡，背景與容器為原創素材。
const marketCard = number => `img/market/c${String(number).padStart(2, '0')}.webp`;

export const MARKET_FRUIT_ADVENTURE = {
  id: 'market_fruit', title: '市場買水果', theme: 'market', kind: '市場小任務',
  scene: 'img/adventure_actions/market_stall.webp', mascot: 'img/adventure_actions/market_vendor.webp', tileMascot: false,
  stage: { background: 'img/adventure_actions/market_stall.webp', destination: 'img/adventure_actions/market_blank.svg', destinationPoint: { x: 68, y: 40 } },
  intro: '到市場買水果！', end: '水果買好了，說得真清楚！',
  steps: [
    { prompt: '你想買什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄇㄞˇ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '蘋果', phrase: '我想買蘋果', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄇㄞˇ ㄆㄧㄥˊ ㄍㄨㄛˇ', image: marketCard(7), reply: '蘋果上秤了，選得真棒！',
        effect: { kind: 'carry', sprite: marketCard(7), from: { x: 44, y: 67 }, to: { x: 56, y: 34 }, key: 'market-fruit', keep: true, actorFinal: { x: 42, y: 68 } } },
      { label: '香蕉', phrase: '我想買香蕉', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄇㄞˇ ㄒㄧㄤ ㄐㄧㄠ', image: marketCard(6), reply: '香蕉上秤了，選得真棒！',
        effect: { kind: 'carry', sprite: marketCard(6), from: { x: 43, y: 68 }, to: { x: 56, y: 34 }, key: 'market-fruit', keep: true, actorFinal: { x: 42, y: 68 } } }
    ] },
    { prompt: '水果裝哪裡？', zhuyin: 'ㄕㄨㄟˇ ㄍㄨㄛˇ ㄓㄨㄤ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '紙袋', phrase: '請裝進紙袋', zhuyin: 'ㄑㄧㄥˇ ㄓㄨㄤ ㄐㄧㄣˋ ㄓˇ ㄉㄞˋ', image: 'img/adventure_actions/market_bag_back.svg', reply: '水果進紙袋，真會挑！',
        effect: { kind: 'carry', sprite: '$firstToy', from: '$market-fruit', to: { x: 80, y: 61 }, destination: 'img/adventure_actions/market_bag_back.svg', destinationPoint: { x: 80, y: 70 }, overlay: 'img/adventure_actions/market_bag_front.svg', overlayPoint: { x: 80, y: 70 }, key: 'market-fruit', keep: true, actorFinal: { x: 65, y: 68 } } },
      { label: '菜籃', phrase: '放進菜籃', zhuyin: 'ㄈㄤˋ ㄐㄧㄣˋ ㄘㄞˋ ㄌㄢˊ', image: 'img/adventure_actions/market_basket.webp', reply: '水果放進菜籃，真棒！',
        effect: { kind: 'carry', sprite: '$firstToy', from: '$market-fruit', to: { x: 80, y: 63 }, destination: 'img/adventure_actions/market_basket.webp', destinationPoint: { x: 80, y: 75 }, key: 'market-fruit', keep: true, actorFinal: { x: 65, y: 68 } } }
    ] },
    { prompt: '你要怎麼付錢？', zhuyin: 'ㄋㄧˇ ㄧㄠˋ ㄗㄣˇ ˙ㄇㄜ ㄈㄨˋ ㄑㄧㄢˊ', choices: [
      { label: '硬幣', phrase: '我付硬幣', zhuyin: 'ㄨㄛˇ ㄈㄨˋ ㄧㄥˋ ㄅㄧˋ', image: 'img/adventure_actions/store_coins.png', reply: '硬幣交給攤販，水果到手！',
        effect: { kind: 'carry', sprite: 'img/adventure_actions/store_coins.png', from: { x: 46, y: 71 }, to: { x: 43, y: 62 }, key: 'market-payment', keep: true, actorFinal: { x: 18, y: 68 } } },
      { label: '紙鈔', phrase: '我付紙鈔', zhuyin: 'ㄨㄛˇ ㄈㄨˋ ㄓˇ ㄔㄠ', image: 'img/adventure_actions/market_note.webp', reply: '紙鈔交給攤販，水果到手！',
        effect: { kind: 'carry', sprite: 'img/adventure_actions/market_note.webp', from: { x: 46, y: 70 }, to: { x: 43, y: 62 }, key: 'market-payment', keep: true, actorFinal: { x: 18, y: 68 } } }
    ] }
  ]
};

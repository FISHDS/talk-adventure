// 建立日期：2026-12-11。便利商店關卡沿用既有原創店景與商品圖卡。
const card = number => `img/store/c${String(number).padStart(2, '0')}.webp`;

export const STORE_ADVENTURE = {
  id: 'store_run', title: '便利商店買東西', theme: 'store', kind: '購物任務',
  scene: 'img/store/scene.webp', mascot: 'img/store/mascot.webp', tileMascot: false,
  stage: { background: 'img/store/bg.webp', destination: card(1), destinationPoint: { x: 20, y: 68 } },
  intro: '小企鵝陪你買東西！', end: '商品買好了，回家分享！',
  steps: [
    { prompt: '想買什麼？', zhuyin: 'ㄒㄧㄤˇ ㄇㄞˇ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '飯糰', phrase: '我想買飯糰', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄇㄞˇ ㄈㄢˋ ㄊㄨㄢˊ', image: card(3), reply: '飯糰放上櫃台了！',
        effect: { kind: 'carry', sprite: card(3), from: { x: 31, y: 69 }, to: { x: 74, y: 73 }, key: 'store-product', keep: true, actorFinal: { x: 57, y: 68 } } },
      { label: '茶葉蛋', phrase: '我想買茶葉蛋', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄇㄞˇ ㄔㄚˊ ㄧㄝˋ ㄉㄢˋ', image: card(4), reply: '茶葉蛋放上櫃台了！',
        effect: { kind: 'carry', sprite: card(4), from: { x: 38, y: 62 }, to: { x: 74, y: 73 }, key: 'store-product', keep: true, actorFinal: { x: 57, y: 68 } } }
    ] },
    { prompt: '你要怎麼付款？', zhuyin: 'ㄋㄧˇ ㄧㄠˋ ㄗㄣˇ ˙ㄇㄜ ㄈㄨˋ ㄎㄨㄢˇ', choices: [
      { label: '付現金', phrase: '我要付現金', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄈㄨˋ ㄒㄧㄢˋ ㄐㄧㄣ', image: 'img/adventure_actions/store_coins.png', reply: '現金交給店員了！',
        effect: { kind: 'carry', sprite: 'img/adventure_actions/store_coins.png', from: { x: 51, y: 70 }, to: { x: 86, y: 64 }, key: 'store-payment', keep: true, actorFinal: { x: 57, y: 68 } } },
      { label: '刷卡', phrase: '我要刷卡', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄕㄨㄚ ㄎㄚˇ', image: 'img/adventure_actions/store_card.png', reply: '卡片交給店員了！',
        effect: { kind: 'carry', sprite: 'img/adventure_actions/store_card.png', from: { x: 51, y: 70 }, to: { x: 86, y: 64 }, key: 'store-payment', keep: true, actorFinal: { x: 57, y: 68 } } }
    ] },
    { prompt: '買好後怎麼拿？', zhuyin: 'ㄇㄞˇ ㄏㄠˇ ㄏㄡˋ ㄗㄣˇ ˙ㄇㄜ ㄋㄚˊ', choices: [
      { label: '裝袋子', phrase: '我把東西裝袋', zhuyin: 'ㄨㄛˇ ㄅㄚˇ ㄉㄨㄥ ㄒㄧ ㄓㄨㄤ ㄉㄞˋ', image: 'img/adventure_actions/store_bag.png', reply: '商品裝進袋子了！',
        effect: { kind: 'carry', sprite: '$firstToy', from: '$store-product', to: { x: 25, y: 52 }, destination: 'img/adventure_actions/store_bag.png', destinationPoint: { x: 25, y: 68 }, key: 'store-product', keep: true, actorFinal: { x: 17, y: 68 } } },
      { label: '手拿走', phrase: '我用手拿走', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄕㄡˇ ㄋㄚˊ ㄗㄡˇ', image: card(3), reply: '商品拿在手上了！',
        effect: { kind: 'carry', sprite: '$firstToy', from: '$store-product', to: { x: 34, y: 62 }, key: 'store-product', keep: true, actorFinal: { x: 17, y: 68 } } }
    ] }
  ]
};

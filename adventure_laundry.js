// 建立日期：2026-12-12。三步完成挑衣、洗衣與整理。
const card = number => `img/laundry/c${String(number).padStart(2, '0')}.webp`;

export const LAUNDRY_ADVENTURE = {
  id: 'laundry_day', title: '洗衣服', theme: 'laundry', kind: '生活練習',
  scene: 'img/laundry/scene.webp', mascot: 'img/laundry/mascot.webp',
  stage: { background: 'img/laundry/bg.webp', deferDestination: true },
  intro: '小熊想和你洗衣服！', end: '衣服洗好整理好了，真棒！',
  steps: [
    { prompt: '先挑哪件衣服？', zhuyin: 'ㄒㄧㄢ ㄊㄧㄠ ㄋㄚˇ ㄐㄧㄢˋ ㄧ ˙ㄈㄨ', choices: [
      { label: '紅色衣服', phrase: '我拿紅色衣服', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄏㄨㄥˊ ㄙㄜˋ ㄧ ˙ㄈㄨ', image: card(5), reply: '紅衣服拿好了，真棒！', effect: { kind: 'carry', sprite: card(5), from: { x: 14, y: 29 }, to: { x: 67, y: 59 }, key: 'laundry-clothes', keep: true, actorFinal: { x: 58, y: 70 } } },
      { label: '長褲', phrase: '我拿長褲', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄔㄤˊ ㄎㄨˋ', image: card(4), reply: '褲子拿好了，真棒！', effect: { kind: 'carry', sprite: card(4), from: { x: 14, y: 29 }, to: { x: 67, y: 59 }, key: 'laundry-clothes', keep: true, actorFinal: { x: 58, y: 70 } } }
    ] },
    { prompt: '衣服怎麼洗？', zhuyin: 'ㄧ ˙ㄈㄨ ㄗㄣˇ ˙ㄇㄜ ㄒㄧˇ', choices: [
      { label: '洗衣機', phrase: '我用洗衣機洗', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄒㄧˇ ㄧ ㄐㄧ ㄒㄧˇ', image: card(1), reply: '洗衣機開始洗衣服了！', effect: { kind: 'carry', sprite: '$firstToy', from: '$laundry-clothes', to: { x: 14, y: 70 }, key: 'laundry-clothes', keep: true, actorFinal: { x: 27, y: 70 } } },
      { label: '用手洗', phrase: '我用手洗衣服', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄕㄡˇ ㄒㄧˇ ㄧ ˙ㄈㄨ', image: card(10), reply: '你用手洗衣服了，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$laundry-clothes', to: { x: 43, y: 72 }, key: 'laundry-clothes', keep: true, destination: 'img/adventure_actions/laundry_basin.png', destinationPoint: { x: 43, y: 72 }, actorFinal: { x: 56, y: 70 } } }
    ] },
    { prompt: '洗好衣服怎麼辦？', zhuyin: 'ㄒㄧˇ ㄏㄠˇ ㄧ ˙ㄈㄨ ㄗㄣˇ ˙ㄇㄜ ㄅㄢˋ', choices: [
      { label: '晾在衣架', phrase: '我把衣服晾好', zhuyin: 'ㄨㄛˇ ㄅㄚˇ ㄧ ˙ㄈㄨ ㄌㄧㄤˋ ㄏㄠˇ', image: card(11), reply: '衣服晾好了，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$laundry-clothes', to: { x: 52, y: 27 }, key: 'laundry-clothes', keep: true, actorFinal: { x: 58, y: 70 } } },
      { label: '摺好衣服', phrase: '我把衣服摺好', zhuyin: 'ㄨㄛˇ ㄅㄚˇ ㄧ ˙ㄈㄨ ㄓㄜˊ ㄏㄠˇ', image: card(12), reply: '衣服摺好了，你真棒！', effect: { kind: 'carry', sprite: '$laundryFolded', from: '$laundry-clothes', to: { x: 89, y: 47 }, key: 'laundry-clothes', keep: true, destination: '$previousDestination', actorFinal: { x: 58, y: 70 } } }
    ] }
  ]
};

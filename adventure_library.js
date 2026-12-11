// 圖書館借書生活冒險
// 建立日期：2026-12-11。
const card = (theme, number) => `img/${theme}/c${String(number).padStart(2, '0')}.webp`;

export const LIBRARY_BORROW_ADVENTURE = {
  id: 'library_borrow', title: '圖書館借書', theme: 'library', kind: '圖書館小幫手',
  scene: 'img/library/bg.webp', mascot: 'img/library/mascot.webp',
  stage: { background: 'img/library/bg.webp', destination: 'img/adventure_actions/library_counter.png', destinationPoint: { x: 77, y: 72 } },
  intro: '貓頭鷹陪你挑本好書！', end: '借書好了，真棒！',
  steps: [
    { prompt: '你想看什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄎㄢˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '繪本', phrase: '我想看繪本', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄎㄢˋ ㄏㄨㄟˋ ㄅㄣˇ', image: card('library', 2), reply: '繪本選好了，你眼光真棒！', effect: { kind: 'carry', sprite: card('library', 2), from: { x: 40, y: 72 }, to: { x: 16, y: 76 }, key: 'library-book', keep: true, actorFinal: { x: 50, y: 68 } } },
      { label: '厚書', phrase: '我想看厚書', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄎㄢˋ ㄏㄡˋ ㄕㄨ', image: card('library', 14), reply: '厚書選好了，你眼光真棒！', effect: { kind: 'carry', sprite: card('library', 14), from: { x: 40, y: 72 }, to: { x: 16, y: 76 }, key: 'library-book', keep: true, actorFinal: { x: 50, y: 68 } } }
    ] },
    { prompt: '要請館員借書嗎？', zhuyin: 'ㄧㄠˋ ㄑㄧㄥˇ ㄍㄨㄢˇ ㄩㄢˊ ㄐㄧㄝˋ ㄕㄨ ˙ㄇㄚ', choices: [
      { label: '拿出借書證', phrase: '我拿借書證', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄐㄧㄝˋ ㄕㄨ ㄓㄥˋ', image: 'img/adventure_actions/library_card.png', reply: '館員收下借書證，書借好了！', effect: { kind: 'carry', sprite: 'img/adventure_actions/library_card.png', from: { x: 45, y: 70 }, to: { x: 78, y: 53 }, key: 'library-card', keep: true, actorFinal: { x: 45, y: 68 } } },
      { label: '請館員幫忙', phrase: '請館員幫忙', zhuyin: 'ㄑㄧㄥˇ ㄍㄨㄢˇ ㄩㄢˊ ㄅㄤ ㄇㄤˊ', image: card('library', 4), reply: '館員幫你借好書了！', effect: { kind: 'carry', sprite: card('library', 4), from: { x: 45, y: 70 }, to: { x: 78, y: 53 }, key: 'library-card', keep: true, actorFinal: { x: 45, y: 68 } } }
    ] },
    { prompt: '借好書做什麼？', zhuyin: 'ㄐㄧㄝˋ ㄏㄠˇ ㄕㄨ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '帶書回家', phrase: '我要帶書回家', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄉㄞˋ ㄕㄨ ㄏㄨㄟˊ ㄐㄧㄚ', image: card('library', 10), reply: '書拿好了，準備回家！', effect: { kind: 'carry', sprite: '$firstToy', from: '$library-book', to: { x: 58, y: 76 }, key: 'library-book', keep: true, actorFinal: { x: 35, y: 68 } } },
      { label: '館內看書', phrase: '我要在館內看', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄗㄞˋ ㄍㄨㄢˇ ㄋㄟˋ ㄎㄢˋ', image: card('library', 12), reply: '你在閱讀角看書，好專心！', effect: { kind: 'carry', sprite: '$firstToy', from: '$library-book', to: { x: 30, y: 76 }, key: 'library-book', keep: true, actorFinal: { x: 52, y: 68 } } }
    ] }
  ]
};

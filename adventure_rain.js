// 下雨天出門生活冒險
// 建立日期：2026-12-11。
const card = (theme, number) => `img/${theme}/c${String(number).padStart(2, '0')}.webp`;

export const RAIN_OUTING_ADVENTURE = {
  id: 'rain_outing', title: '下雨天出門', theme: 'weather', kind: '雨天準備',
  scene: 'img/adventure_actions/rain_entryway.webp',
  mascot: 'img/adventure_actions/rain_child.webp', tileMascot: false,
  stage: {
    background: 'img/adventure_actions/rain_entryway.webp',
    destination: 'img/adventure_actions/rain_mat.webp',
    destinationPoint: { x: 37, y: 77 }
  },
  intro: '小夥伴陪你準備出門！', end: '雨具準備好，平安出門！',
  steps: [
    { prompt: '下雨天帶什麼？', zhuyin: 'ㄒㄧㄚˋ ㄩˇ ㄊㄧㄢ ㄉㄞˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '雨傘', phrase: '我帶雨傘', zhuyin: 'ㄨㄛˇ ㄉㄞˋ ㄩˇ ㄙㄢˇ', image: card('weather', 7), reply: '雨傘帶好了，真棒！', effect: { kind: 'carry', sprite: 'img/adventure_actions/rain_umbrella.webp', from: { x: 42, y: 72 }, to: { x: 44, y: 56 }, key: 'rain-gear', keep: true, actorFinal: { x: 50, y: 67 } } },
      { label: '雨衣', phrase: '我帶雨衣', zhuyin: 'ㄨㄛˇ ㄉㄞˋ ㄩˇ ㄧ', image: card('weather', 8), reply: '雨衣穿好了，真棒！', effect: { kind: 'inspect', focus: { x: 50, y: 65 }, key: 'rain-gear', keep: true, actorFinal: { x: 50, y: 67 } } }
    ] },
    { prompt: '腳上穿什麼？', zhuyin: 'ㄐㄧㄠˇ ㄕㄤˋ ㄔㄨㄢ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '紅雨鞋', phrase: '我穿紅雨鞋', zhuyin: 'ㄨㄛˇ ㄔㄨㄢ ㄏㄨㄥˊ ㄩˇ ㄒㄧㄝˊ', image: 'img/adventure_actions/rainboots.webp', reply: '紅雨鞋穿好了，真棒！', effect: { kind: 'carry', sprite: 'img/adventure_actions/rainboots.webp', from: { x: 42, y: 72 }, to: { x: 50, y: 84 }, key: 'rain-shoes', keep: true, actorFinal: { x: 50, y: 67 } } },
      { label: '藍雨鞋', phrase: '我穿藍雨鞋', zhuyin: 'ㄨㄛˇ ㄔㄨㄢ ㄌㄢˊ ㄩˇ ㄒㄧㄝˊ', image: 'img/adventure_actions/rainboots_blue.webp', reply: '藍雨鞋穿好了，真棒！', effect: { kind: 'carry', sprite: 'img/adventure_actions/rainboots_blue.webp', from: { x: 42, y: 72 }, to: { x: 50, y: 84 }, key: 'rain-shoes', keep: true, actorFinal: { x: 50, y: 67 } } }
    ] },
    { prompt: '出門走哪裡？', zhuyin: 'ㄔㄨ ㄇㄣˊ ㄗㄡˇ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '走騎樓', phrase: '我走騎樓', zhuyin: 'ㄨㄛˇ ㄗㄡˇ ㄑㄧˊ ㄌㄡˊ', image: 'img/adventure_actions/rain_arcade.webp', reply: '騎樓遮雨，走得安心！', effect: { kind: 'leave', focus: { x: 70, y: 68 }, actorFinal: { x: 42, y: 67 }, background: 'img/adventure_actions/rain_arcade.webp', hideDestination: true, key: 'rain-route', keep: true } },
      { label: '走人行道', phrase: '我走人行道', zhuyin: 'ㄨㄛˇ ㄗㄡˇ ㄖㄣˊ ㄒㄧㄥˊ ㄉㄠˋ', image: 'img/adventure_actions/rain_sidewalk.webp', reply: '沿著人行道，準備出門！', effect: { kind: 'leave', focus: { x: 80, y: 68 }, actorFinal: { x: 62, y: 67 }, background: 'img/adventure_actions/rain_sidewalk.webp', hideDestination: true, key: 'rain-route', keep: true } }
    ] }
  ]
};

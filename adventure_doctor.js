// 一般看診生活冒險，沿用醫院主題原創素材。
// 建立日期：2026-12-12。
const card = number => `img/hospital/c${String(number).padStart(2, '0')}.webp`;

export const DOCTOR_ADVENTURE = {
  id: 'doctor_visit', title: '看醫生', theme: 'hospital', kind: '勇敢看診',
  scene: 'img/hospital/bg.webp', mascot: 'img/hospital/mascot.webp', tileMascot: false,
  stage: { background: 'img/hospital/bg.webp' },
  intro: '小綿羊陪你看醫生！', end: '看診完成，你說得真清楚！',
  steps: [
    { prompt: '先量體溫', zhuyin: 'ㄒㄧㄢ ㄌㄧㄤˊ ㄊㄧˇ ㄨㄣ', choices: [
      { label: '量體溫', phrase: '我想量體溫', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄌㄧㄤˊ ㄊㄧˇ ㄨㄣ', image: card(5), reply: '體溫量好了，你很勇敢！', effect: { kind: 'carry', sprite: card(5), from: { x: 42, y: 67 }, to: { x: 72, y: 67 }, key: 'doctor-check', keep: true, actorFinal: { x: 45, y: 68 } } },
      { label: '聽心跳', phrase: '我想聽心跳', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄊㄧㄥ ㄒㄧㄣ ㄊㄧㄠˋ', image: card(3), reply: '心跳聽好了，你真勇敢！', effect: { kind: 'carry', sprite: card(3), from: { x: 42, y: 67 }, to: { x: 72, y: 67 }, key: 'doctor-check', keep: true, actorFinal: { x: 45, y: 68 } } }
    ] },
    { prompt: '哪裡覺得難受', zhuyin: 'ㄋㄚˇ ㄌㄧˇ ㄐㄩㄝˊ ˙ㄉㄜ ㄋㄢˊ ㄕㄡˋ', choices: [
      { label: '咳嗽', phrase: '我在咳嗽', zhuyin: 'ㄨㄛˇ ㄗㄞˋ ㄎㄜˊ ㄙㄡˋ', image: card(7), reply: '你告訴醫生了，真清楚！', effect: { kind: 'inspect', focus: { x: 66, y: 63 }, destination: card(7), destinationPoint: { x: 76, y: 65 }, actorFinal: { x: 48, y: 68 } } },
      { label: '流鼻水', phrase: '我流鼻水', zhuyin: 'ㄨㄛˇ ㄌㄧㄡˊ ㄅㄧˊ ㄕㄨㄟˇ', image: card(8), reply: '你說出身體感覺了，真棒！', effect: { kind: 'inspect', focus: { x: 66, y: 63 }, destination: card(8), destinationPoint: { x: 76, y: 65 }, actorFinal: { x: 48, y: 68 } } }
    ] },
    { prompt: '看完怎麼休息', zhuyin: 'ㄎㄢˋ ㄨㄢˊ ㄗㄣˇ ˙ㄇㄜ ㄒㄧㄡ ㄒㄧˊ', choices: [
      { label: '吃藥', phrase: '我想吃藥', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄧㄠˋ', image: card(4), reply: '醫生開藥給你，真棒！', effect: { kind: 'carry', sprite: card(4), from: { x: 42, y: 67 }, to: { x: 26, y: 70 }, key: 'doctor-care', destination: card(4), destinationPoint: { x: 26, y: 67 }, keep: true, actorFinal: { x: 48, y: 68 } } },
      { label: '躺著休息', phrase: '我想躺著休息', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄊㄤˇ ˙ㄓㄜ ㄒㄧㄡ ㄒㄧˊ', image: card(12), reply: '你休息好了，身體舒服！', effect: { kind: 'inspect', focus: { x: 74, y: 66 }, destination: card(12), destinationPoint: { x: 74, y: 65 }, actorFinal: { x: 48, y: 68 } } }
    ] }
  ]
};

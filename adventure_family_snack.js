// 建立日期：2026-12-13。孩子在家挑點心、開口請家人幫忙，再邀家人同桌分享。
const art = name => `img/family_snack/${name}`;

export const FAMILY_SNACK_ADVENTURE = {
  id: 'family_snack', title: '邀家人吃點心', theme: 'family_snack', kind: '家庭分享',
  scene: art('scene.webp'), mascot: art('caregiver.webp'),
  requireVoice: true,
  stage: { background: art('scene.webp'), actorStart: { x: 82, y: 68 } },
  intro: '點心時間到囉！', end: '家人陪你吃點心真棒！',
  steps: [
    { prompt: '你想吃什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄔ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '香蕉', phrase: '我想吃香蕉', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄒㄧㄤ ㄐㄧㄠ', image: art('banana.webp'), reply: '香蕉放盤子裡了！', effect: { kind: 'carry', sprite: art('banana.webp'), from: { x: 74, y: 56 }, to: { x: 38, y: 61 }, key: 'snack', keep: true, actorTarget: { x: 75 }, actorFinal: { x: 82, y: 68 } } },
      { label: '餅乾', phrase: '我想吃餅乾', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄅㄧㄥˇ ㄍㄢ', image: art('crackers.webp'), reply: '餅乾放盤子裡了！', effect: { kind: 'carry', sprite: art('crackers.webp'), from: { x: 74, y: 56 }, to: { x: 38, y: 61 }, key: 'snack', keep: true, actorTarget: { x: 75 }, actorFinal: { x: 82, y: 68 } } }
    ] },
    { prompt: '想請家人倒什麼？', zhuyin: 'ㄒㄧㄤˇ ㄑㄧㄥˇ ㄐㄧㄚ ㄖㄣˊ ㄉㄠˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '倒水', phrase: '請幫我倒水', zhuyin: 'ㄑㄧㄥˇ ㄅㄤ ㄨㄛˇ ㄉㄠˋ ㄕㄨㄟˇ', image: art('water.svg'), reply: '水倒進杯子了！', effect: { kind: 'inspect', focus: { x: 50, y: 70 }, backgroundDuring: art('scene.webp'), background: art('scene_water.webp'), actorFinal: { x: 82, y: 68 } } },
      { label: '倒牛奶', phrase: '請幫我倒牛奶', zhuyin: 'ㄑㄧㄥˇ ㄅㄤ ㄨㄛˇ ㄉㄠˋ ㄋㄧㄡˊ ㄋㄞˇ', image: art('milk.svg'), reply: '牛奶倒進杯子了！', effect: { kind: 'inspect', focus: { x: 50, y: 70 }, backgroundDuring: art('scene.webp'), background: art('scene_milk.webp'), actorFinal: { x: 82, y: 68 } } }
    ] },
    { prompt: '你想怎麼邀請？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄧㄠ ㄑㄧㄥˇ', choices: [
      { label: '陪我吃點心', phrase: '請陪我吃點心', zhuyin: 'ㄑㄧㄥˇ ㄆㄟˊ ㄨㄛˇ ㄔ ㄉㄧㄢˇ ㄒㄧㄣ', image: art('caregiver_seated.webp'), reply: '家人陪你吃點心！', effect: { kind: 'inspect', actorImage: art('caregiver_seated.webp'), focus: { x: 76, y: 68 }, actorFinal: { x: 66, y: 68 } } },
      { label: '坐我旁邊', phrase: '請坐我旁邊', zhuyin: 'ㄑㄧㄥˇ ㄗㄨㄛˋ ㄨㄛˇ ㄆㄤˊ ㄅㄧㄢ', image: art('caregiver_seated.webp'), reply: '家人陪你吃點心！', effect: { kind: 'inspect', actorImage: art('caregiver_seated.webp'), focus: { x: 82, y: 68 }, actorFinal: { x: 72, y: 68 } } }
    ] }
  ]
};

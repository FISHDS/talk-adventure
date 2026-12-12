// 建立日期：2026-12-12。孩子先準備看診，再選檢查方式與檢查後的照護。
const card = number => `img/dentist/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/adventure_actions/${name}`;

export const DENTIST_ADVENTURES = [{
  id: 'dentist_checkup', title: '看牙醫', theme: 'dentist', kind: '牙齒檢查',
  scene: 'img/dentist/bg.webp', mascot: action('dentist_mirror_doctor.png'),
  stage: { background: 'img/dentist/bg.webp' },
  intro: '小河馬陪你看牙醫！', end: '牙齒檢查完成，真棒！',
  steps: [
    { prompt: '準備好了嗎？', zhuyin: 'ㄓㄨㄣˇ ㄅㄟˋ ㄏㄠˇ ˙ㄌㄜ ˙ㄇㄚ', choices: [
      { label: '坐上診療椅', phrase: '我坐好了', zhuyin: 'ㄨㄛˇ ㄗㄨㄛˋ ㄏㄠˇ ˙ㄌㄜ', image: card(9), reply: '你坐好囉，真勇敢！', effect: { kind: 'inspect', destination: action('dentist_child_seated.png'), destinationPoint: { x: 75, y: 65 }, focus: { x: 68, y: 66 }, actorFinal: { x: 43, y: 68 } } },
      { label: '戴上圍兜', phrase: '請給我圍兜', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄨㄟˊ ㄉㄡ', image: action('dentist_child_bib.png'), reply: '圍兜戴好了，真安心！', effect: { kind: 'inspect', destination: action('dentist_child_bib.png'), destinationPoint: { x: 75, y: 65 }, focus: { x: 68, y: 66 }, actorFinal: { x: 43, y: 68 } } }
    ] },
    { prompt: '想用什麼檢查？', zhuyin: 'ㄒㄧㄤˇ ㄩㄥˋ ㄕㄣˊ ˙ㄇㄜ ㄐㄧㄢˇ ㄔㄚˊ', choices: [
      { label: '牙鏡看看', phrase: '請用牙鏡看看', zhuyin: 'ㄑㄧㄥˇ ㄩㄥˋ ㄧㄚˊ ㄐㄧㄥˋ ㄎㄢˋ ˙ㄎㄢ', image: card(6), reply: '牙鏡看清牙齒了，真棒！', effect: { kind: 'inspect', focus: { x: 75, y: 66 }, key: 'dentist-check', actorFinal: { x: 65, y: 68 } } },
      { label: '小燈照照', phrase: '請開小燈看看', zhuyin: 'ㄑㄧㄥˇ ㄎㄞ ㄒㄧㄠˇ ㄉㄥ ㄎㄢˋ ˙ㄎㄢ', image: action('dentist_exam_light.png'), reply: '小燈照亮牙齒了，真棒！', effect: { kind: 'carry', sprite: action('dentist_exam_light.png'), from: { x: 43, y: 67 }, to: { x: 75, y: 54 }, key: 'dentist-check', keep: true, actorFinal: { x: 65, y: 68 } } }
    ] },
    { prompt: '看完想做什麼？', zhuyin: 'ㄎㄢˋ ㄨㄢˊ ㄒㄧㄤˇ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '漱漱口', phrase: '我想漱漱口', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄕㄨˋ ㄕㄨˋ ㄎㄡˇ', image: card(7), reply: '你漱好口了，真棒！', effect: { kind: 'carry', sprite: card(7), from: { x: 43, y: 67 }, to: { x: 23, y: 69 }, key: 'dentist-finish', destination: card(12), destinationPoint: { x: 23, y: 69 }, keep: false, actorFinal: { x: 46, y: 68 } } },
      { label: '學刷牙', phrase: '請教我刷牙', zhuyin: 'ㄑㄧㄥˇ ㄐㄧㄠˋ ㄨㄛˇ ㄕㄨㄚ ㄧㄚˊ', image: card(3), reply: '你學會刷牙了，真棒！', effect: { kind: 'carry', sprite: card(3), from: { x: 59, y: 67 }, to: { x: 74, y: 58 }, key: 'dentist-finish', destination: card(11), destinationPoint: { x: 74, y: 69 }, keep: false, actorFinal: { x: 46, y: 68 } } }
    ] }
  ]
}];

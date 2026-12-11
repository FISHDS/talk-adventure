// 建立日期：2026-12-11。理髮步驟讓孩子先選擇、錄音，再看角色實際完成動作。
const card = number => `img/barber/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/adventure_actions/${name}`;

export const BARBER_ADVENTURES = [{
  id: 'barber_shop', title: '理髮店剪頭髮', theme: 'barber', kind: '剪髮小任務',
  scene: 'img/barber/bg.webp', mascot: 'img/barber/mascot.webp',
  stage: { background: 'img/barber/bg.webp', destination: card(13), destinationPoint: { x: 75, y: 69 } },
  intro: '小朋友坐好，準備剪髮！', end: '你剪好頭髮，精神真好！',
  steps: [
    { prompt: '剪髮前要做什麼？', zhuyin: 'ㄐㄧㄢˇ ㄈㄚˇ ㄑㄧㄢˊ ㄧㄠˋ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '噴點水', phrase: '我想噴點水', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄆㄣ ㄉㄧㄢˇ ㄕㄨㄟˇ', image: card(6), reply: '頭髮噴濕了，準備剪髮！', effect: { kind: 'carry', sprite: card(6), from: { x: 38, y: 70 }, to: { x: 61, y: 70 }, key: 'barber-prep', keep: true, actorFinal: { x: 48, y: 68 } } },
      { label: '梳順頭髮', phrase: '我想梳順頭髮', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄕㄨ ㄕㄨㄣˋ ㄊㄡˊ ㄈㄚˇ', image: card(2), reply: '頭髮梳順了，準備剪髮！', effect: { kind: 'carry', sprite: card(2), from: { x: 38, y: 70 }, to: { x: 61, y: 70 }, key: 'barber-prep', keep: true, actorFinal: { x: 48, y: 68 } } }
    ] },
    { prompt: '你想剪什麼髮型？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄐㄧㄢˇ ㄕㄣˊ ˙ㄇㄜ ㄈㄚˇ ㄒㄧㄥˊ', choices: [
      { label: '剪短頭髮', phrase: '我想剪短髮', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄐㄧㄢˇ ㄉㄨㄢˇ ㄈㄚˇ', image: action('barber_short.png'), reply: '短髮剪好了，精神真好！', effect: { kind: 'reveal', sprite: card(1), from: { x: 42, y: 68 }, to: { x: 63, y: 60 }, key: 'barber-cut', keep: true, destination: action('barber_short.png'), destinationPoint: { x: 79, y: 64 }, actorFinal: { x: 40, y: 68 } } },
      { label: '修整瀏海', phrase: '我想修整瀏海', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄒㄧㄡ ㄓㄥˇ ㄌㄧㄡˊ ㄏㄞˇ', image: action('barber_fringe.png'), reply: '瀏海修好了，精神真好！', effect: { kind: 'reveal', sprite: card(1), from: { x: 42, y: 68 }, to: { x: 63, y: 60 }, key: 'barber-cut', keep: true, destination: action('barber_fringe.png'), destinationPoint: { x: 79, y: 64 }, actorFinal: { x: 40, y: 68 } } }
    ] },
    { prompt: '剪好後想做什麼？', zhuyin: 'ㄐㄧㄢˇ ㄏㄠˇ ㄏㄡˋ ㄒㄧㄤˇ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '照鏡子', phrase: '我照鏡子看看', zhuyin: 'ㄨㄛˇ ㄓㄠˋ ㄐㄧㄥˋ ˙ㄗ ㄎㄢˋ ˙ㄎㄢ', image: card(3), reply: '你照過鏡子，髮型真好看！', effect: { kind: 'carry', sprite: card(3), from: { x: 40, y: 70 }, to: { x: 57, y: 66 }, key: 'barber-finish', keep: true, actorFinal: { x: 40, y: 68 } } },
      { label: '梳順頭髮', phrase: '我梳順頭髮', zhuyin: 'ㄨㄛˇ ㄕㄨ ㄕㄨㄣˋ ㄊㄡˊ ㄈㄚˇ', image: card(2), reply: '頭髮梳順了，真整齊！', effect: { kind: 'carry', sprite: card(2), from: { x: 40, y: 70 }, to: { x: 57, y: 66 }, key: 'barber-finish', keep: true, actorFinal: { x: 40, y: 68 } } }
    ] }
  ]
}];

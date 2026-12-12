// 建立日期：2026-12-12。孩子選玩具、練習收拾，再挑一個收納位置。
const toy = name => `img/tidy_room/${name}`;
const card = number => `img/tidy_room/c${String(number).padStart(2, '0')}.webp`;

export const TIDY_ROOM_ADVENTURE = {
  id: 'tidy_toys', title: '整理玩具', theme: 'tidy_room', kind: '玩具收納小幫手',
  scene: toy('scene.webp'), mascot: toy('mascot.webp'),
  stage: { background: toy('bg.webp') },
  intro: '小刺蝟陪你收玩具！', end: '玩具收好了，房間真整齊！',
  steps: [
    { prompt: '想收哪個玩具？', zhuyin: 'ㄒㄧㄤˇ ㄕㄡ ㄋㄚˇ ㄍㄜˋ ㄨㄢˊ ㄐㄩˋ', choices: [
      { label: '積木', phrase: '我要收積木', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄕㄡ ㄐㄧ ㄇㄨˋ', image: toy('toy_blocks.png'), reply: '積木選好了，真棒！', effect: { kind: 'carry', sprite: toy('toy_blocks.png'), from: { x: 31, y: 75 }, to: { x: 42, y: 75 }, key: 'tidy-toy', keep: true, actorFinal: { x: 25, y: 69 } } },
      { label: '小車', phrase: '我要收小車', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄕㄡ ㄒㄧㄠˇ ㄔㄜ', image: toy('toy_car.png'), reply: '小車選好了，真棒！', effect: { kind: 'carry', sprite: toy('toy_car.png'), from: { x: 68, y: 75 }, to: { x: 42, y: 75 }, key: 'tidy-toy', keep: true, actorFinal: { x: 25, y: 69 } } }
    ] },
    { prompt: '你想怎麼收？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄕㄡ', choices: [
      { label: '拿起來', phrase: '我拿起玩具', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄑㄧˇ ㄨㄢˊ ㄐㄩˋ', image: toy('toy_blocks.png'), reply: '玩具拿穩了，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$tidy-toy', to: { x: 52, y: 63 }, key: 'tidy-toy', keep: true, actorFinal: { x: 42, y: 69 } } },
      { label: '抱起來', phrase: '我抱起玩具', zhuyin: 'ㄨㄛˇ ㄅㄠˋ ㄑㄧˇ ㄨㄢˊ ㄐㄩˋ', image: toy('toy_car.png'), reply: '玩具抱好了，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$tidy-toy', to: { x: 52, y: 63 }, key: 'tidy-toy', keep: true, actorFinal: { x: 42, y: 69 } } }
    ] },
    { prompt: '玩具放哪裡？', zhuyin: 'ㄨㄢˊ ㄐㄩˋ ㄈㄤˋ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '收納盒', phrase: '我放進收納盒', zhuyin: 'ㄨㄛˇ ㄈㄤˋ ㄐㄧㄣˋ ㄕㄡ ㄋㄚˋ ㄏㄜˊ', image: card(7), reply: '玩具放進盒子，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$tidy-toy', to: { x: 76, y: 59 }, key: 'tidy-toy', keep: true, destination: card(7), destinationPoint: { x: 76, y: 70 }, actorFinal: { x: 60, y: 69 } } },
      { label: '玩具架', phrase: '我放到玩具架', zhuyin: 'ㄨㄛˇ ㄈㄤˋ ㄉㄠˋ ㄨㄢˊ ㄐㄩˋ ㄐㄧㄚˋ', image: toy('toy_shelf.svg'), reply: '玩具放上架子，真棒！', effect: { kind: 'carry', sprite: '$firstToy', from: '$tidy-toy', to: { x: 75, y: 55 }, key: 'tidy-toy', keep: true, destination: toy('toy_shelf.svg'), destinationPoint: { x: 75, y: 58 }, actorFinal: { x: 59, y: 69 } } }
    ] }
  ]
};

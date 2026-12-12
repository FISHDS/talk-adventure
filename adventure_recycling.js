// 建立日期：2026-12-13。注音依教育部辭典逐字核對。
const art = name => `img/recycling/${name}.svg`;

export const RECYCLING_ADVENTURE = {
  id: 'recycling_day', title: '倒垃圾與回收', theme: 'recycling', kind: '生活小幫手',
  scene: 'img/recycling/bg_sort.webp', mascot: 'img/recycling/mascot.webp',
  stage: { background: 'img/recycling/bg_home.webp' },
  intro: '今天和爸媽整理', end: '你和爸媽完成整理了！',
  steps: [
    { prompt: '這次拿什麼？', zhuyin: 'ㄓㄜˋ ㄘˋ ㄋㄚˊ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '寶特瓶', phrase: '我拿寶特瓶', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄅㄠˇ ㄊㄜˋ ㄆㄧㄥˊ', image: art('bottle'), reply: '瓶子拿好了，和爸媽出發！', effect: { kind: 'reveal', sprite: art('bottle'), from: { x: 31, y: 69 }, to: { x: 38, y: 69 }, key: 'recycling-item', keep: true } },
      { label: '垃圾袋', phrase: '我拿垃圾袋', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄌㄜˋ ㄙㄜˋ ㄉㄞˋ', image: art('bag'), reply: '袋子拿好了，和爸媽出發！', effect: { kind: 'reveal', sprite: art('bag'), from: { x: 31, y: 69 }, to: { x: 38, y: 69 }, key: 'recycling-item', keep: true } }
    ] }, {}, {}
  ],
  branchSteps: {
    0: [
      { prompt: '爸媽陪你怎麼走？', zhuyin: 'ㄅㄚˋ ㄇㄚ ㄆㄟˊ ㄋㄧˇ ㄗㄣˇ ˙ㄇㄜ ㄗㄡˇ', choices: [
        { label: '我跟爸媽走', phrase: '我跟爸媽走', zhuyin: 'ㄨㄛˇ ㄍㄣ ㄅㄚˋ ㄇㄚ ㄗㄡˇ', image: art('family'), reply: '你和爸媽到回收區了！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 71, y: 62 }, key: 'recycling-item', keep: true, background: '$recycling-destination', backgroundDuring: 'img/recycling/bg_home.webp', actorFinal: { x: 69, y: 69 } } },
        { label: '我牽爸媽的手', phrase: '我牽爸媽的手', zhuyin: 'ㄨㄛˇ ㄑㄧㄢ ㄅㄚˋ ㄇㄚ ˙ㄉㄜ ㄕㄡˇ', image: art('holding_hands'), reply: '你牽著爸媽到回收區了！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 71, y: 62 }, key: 'recycling-item', keep: true, background: '$recycling-destination', backgroundDuring: 'img/recycling/bg_home.webp', actorFinal: { x: 69, y: 69 } } }
      ] },
      { prompt: '接著怎麼整理？', zhuyin: 'ㄐㄧㄝ ˙ㄓㄜ ㄗㄣˇ ˙ㄇㄜ ㄓㄥˇ ㄌㄧˇ', choices: [
        { label: '放進回收箱', phrase: '我放進回收箱', zhuyin: 'ㄨㄛˇ ㄈㄤˋ ㄐㄧㄣˋ ㄏㄨㄟˊ ㄕㄡ ㄒㄧㄤ', image: art('bin'), reply: '瓶子進箱了，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 60, y: 81 }, key: 'recycling-item', keep: true, background: '$recycling-destination', actorFinal: { x: 68, y: 69 } } },
        { label: '請爸媽幫忙', phrase: '請爸媽幫忙', zhuyin: 'ㄑㄧㄥˇ ㄅㄚˋ ㄇㄚ ㄅㄤ ㄇㄤˊ', image: art('family'), reply: '爸媽陪你分類，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 77, y: 64 }, key: 'recycling-item', keep: true, background: '$recycling-destination', actorFinal: { x: 68, y: 69 } } }
      ] }
    ],
    1: [
      { prompt: '爸媽陪你怎麼走？', zhuyin: 'ㄅㄚˋ ㄇㄚ ㄆㄟˊ ㄋㄧˇ ㄗㄣˇ ˙ㄇㄜ ㄗㄡˇ', choices: [
        { label: '我跟爸媽走', phrase: '我跟爸媽走', zhuyin: 'ㄨㄛˇ ㄍㄣ ㄅㄚˋ ㄇㄚ ㄗㄡˇ', image: art('family'), reply: '你和爸媽安全等候！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 72, y: 67 }, key: 'recycling-item', keep: true, background: '$recycling-destination', backgroundDuring: 'img/recycling/bg_home.webp', actorFinal: { x: 80, y: 70 } } },
        { label: '我牽爸媽的手', phrase: '我牽爸媽的手', zhuyin: 'ㄨㄛˇ ㄑㄧㄢ ㄅㄚˋ ㄇㄚ ˙ㄉㄜ ㄕㄡˇ', image: art('holding_hands'), reply: '你牽著爸媽安全等候！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 72, y: 67 }, key: 'recycling-item', keep: true, background: '$recycling-destination', backgroundDuring: 'img/recycling/bg_home.webp', actorFinal: { x: 80, y: 70 } } }
      ] },
      { prompt: '接著怎麼整理？', zhuyin: 'ㄐㄧㄝ ˙ㄓㄜ ㄗㄣˇ ˙ㄇㄜ ㄓㄥˇ ㄌㄧˇ', choices: [
        { label: '我拿給爸媽', phrase: '我拿給爸媽', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄍㄟˇ ㄅㄚˋ ㄇㄚ', image: art('bag'), reply: '爸媽接住袋子，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 63, y: 25 }, key: 'recycling-item', keep: true, background: '$recycling-destination', actorFinal: { x: 80, y: 70 } } },
        { label: '請爸媽幫忙', phrase: '請爸媽幫忙', zhuyin: 'ㄑㄧㄥˇ ㄅㄚˋ ㄇㄚ ㄅㄤ ㄇㄤˊ', image: art('truck'), reply: '清潔員接到袋子了，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 54, y: 25 }, key: 'recycling-item', keep: true, background: '$recycling-destination', actorFinal: { x: 80, y: 70 } } }
      ] }
    ]
  }
};

// 共用的關卡檢查會逐步讀取 steps；實際遊玩則依第一步選的物品切換分支。
RECYCLING_ADVENTURE.steps[1] = RECYCLING_ADVENTURE.branchSteps[0][0];
RECYCLING_ADVENTURE.steps[2] = RECYCLING_ADVENTURE.branchSteps[0][1];

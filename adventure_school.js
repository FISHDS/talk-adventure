// 建立日期：2026-12-12。借用同學文具、完成圖畫，再親手歸還或收回筆盒。
const schoolCard = number => `img/school/c${String(number).padStart(2, '0')}.webp`;

export const SCHOOL_BORROW_ADVENTURE = {
  id: 'school_borrow_stationery', title: '學校借文具', theme: 'school', kind: '教室小任務',
  scene: schoolCard(2), mascot: 'img/adventure_actions/school_classmate.png', tileMascot: false,
  stage: { background: 'img/adventure_actions/school_borrow_bg.png', destination: 'img/adventure_actions/school_paper_blank.svg', destinationPoint: { x: 31, y: 68 } },
  intro: '陪同學借文具', end: '圖畫完成，文具歸還！',
  steps: [
    { prompt: '你想借哪支筆？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄐㄧㄝˋ ㄋㄚˇ ㄓ ㄅㄧˇ', choices: [
      { label: '鉛筆', phrase: '我想借鉛筆', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄐㄧㄝˋ ㄑㄧㄢ ㄅㄧˇ', image: schoolCard(4), reply: '鉛筆借到手，真棒！', effect: { kind: 'carry', sprite: schoolCard(4), from: { x: 54, y: 76 }, to: { x: 42, y: 75 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } },
      { label: '蠟筆', phrase: '我想借蠟筆', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄐㄧㄝˋ ㄌㄚˋ ㄅㄧˇ', image: 'img/adventure_actions/school_crayon.svg', reply: '蠟筆借到手，真棒！', effect: { kind: 'carry', sprite: 'img/adventure_actions/school_crayon.svg', from: { x: 54, y: 76 }, to: { x: 42, y: 75 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } }
    ] },
    { prompt: '想畫什麼圖？', zhuyin: 'ㄒㄧㄤˇ ㄏㄨㄚˋ ㄕㄣˊ ˙ㄇㄜ ㄊㄨˊ', choices: [
      { label: '畫太陽', phrase: '我想畫太陽', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄏㄨㄚˋ ㄊㄞˋ ㄧㄤˊ', image: 'img/adventure_actions/school_paper_sun.svg', reply: '太陽畫好了，真美！', effect: { kind: 'carry', sprite: '$firstToy', from: '$school-tool', to: { x: 42, y: 76 }, destination: 'img/adventure_actions/school_paper_sun.svg', destinationPoint: { x: 31, y: 68 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } },
      { label: '畫大樹', phrase: '我想畫大樹', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄏㄨㄚˋ ㄉㄚˋ ㄕㄨˋ', image: 'img/adventure_actions/school_paper_tree.svg', reply: '大樹畫好了，真美！', effect: { kind: 'carry', sprite: '$firstToy', from: '$school-tool', to: { x: 42, y: 76 }, destination: 'img/adventure_actions/school_paper_tree.svg', destinationPoint: { x: 31, y: 68 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } }
    ] },
    { prompt: '文具怎麼歸還？', zhuyin: 'ㄨㄣˊ ㄐㄩˋ ㄗㄣˇ ˙ㄇㄜ ㄍㄨㄟ ㄏㄨㄢˊ', choices: [
      { label: '交給同學', phrase: '謝謝，還給同學', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄏㄨㄢˊ ㄍㄟˇ ㄊㄨㄥˊ ㄒㄩㄝˊ', reply: '文具交還了，謝謝你！', image: schoolCard(2), effect: { kind: 'carry', sprite: '$firstToy', from: '$school-tool', to: { x: 46, y: 81 }, destination: '$previousDestination', destinationPoint: { x: 31, y: 68 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } },
      { label: '放回筆盒', phrase: '謝謝，放回筆盒', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄈㄤˋ ㄏㄨㄟˊ ㄅㄧˇ ㄏㄜˊ', reply: '筆放回筆盒，謝謝你！', image: 'img/adventure_actions/school_pencil_box.svg', effect: { kind: 'carry', sprite: '$firstToy', from: '$school-tool', to: { x: 62, y: 68 }, destination: '$previousDestination', destinationPoint: { x: 31, y: 68 }, overlay: 'img/adventure_actions/school_pencil_box.svg', overlayPoint: { x: 62, y: 71 }, key: 'school-tool', keep: true, actorFinal: { x: 50, y: 80 } } }
    ] }
  ]
};

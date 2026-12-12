// 建立日期：2026-12-13。注音依教育部辭典逐字核對。
const art = name => `img/recycling/${name}.svg`;

export const RECYCLING_ADVENTURE = {
  id: 'recycling_day', title: '倒垃圾與回收', theme: 'recycling', kind: '生活小幫手',
  scene: 'img/recycling/bg_sort.webp', mascot: 'img/recycling/mascot.webp',
  stage: { background: 'img/recycling/bg_home.webp' },
  intro: '今天和爸媽整理', end: '你和爸媽完成整理了！',
  steps: [
    { prompt: '這次拿什麼？', zhuyin: 'ㄓㄜˋ ㄘˋ ㄋㄚˊ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '寶特瓶', phrase: '我拿寶特瓶', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄅㄠˇ ㄊㄜˋ ㄆㄧㄥˊ', image: art('bottle'), reply: '瓶子拿好了，和爸媽出發！', effect: { kind: 'reveal', sprite: art('bottle'), from: { x: 30, y: 73 }, to: { x: 34, y: 72 }, key: 'recycling-item', keep: true, background: 'img/recycling/bg_sort.webp' } },
      { label: '垃圾袋', phrase: '我拿垃圾袋', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄌㄜˋ ㄙㄜˋ ㄉㄞˋ', image: art('bag'), reply: '袋子拿好了，和爸媽出發！', effect: { kind: 'reveal', sprite: art('bag'), from: { x: 30, y: 73 }, to: { x: 34, y: 72 }, key: 'recycling-item', keep: true, background: 'img/recycling/bg_sort.webp' } }
    ] },
    { prompt: '接著去哪裡？', zhuyin: 'ㄐㄧㄝ ˙ㄓㄜ ㄑㄩˋ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '找回收箱', phrase: '跟爸媽找回收箱', zhuyin: 'ㄍㄣ ㄅㄚˋ ㄇㄚ ㄓㄠˇ ㄏㄨㄟˊ ㄕㄡ ㄒㄧㄤ', image: art('bin'), reply: '你跟爸媽找到回收箱了！', effect: { kind: 'inspect', focus: { x: 42, y: 68 }, key: 'recycling-station', keep: true, background: 'img/recycling/bg_sort.webp', actorFinal: { x: 63, y: 72 } } },
      { label: '等垃圾車', phrase: '牽手等垃圾車', zhuyin: 'ㄑㄧㄢ ㄕㄡˇ ㄉㄥˇ ㄌㄜˋ ㄙㄜˋ ㄔㄜ', image: art('truck'), reply: '你牽手和爸媽安心等候！', effect: { kind: 'inspect', focus: { x: 47, y: 50 }, key: 'recycling-station', keep: true, background: 'img/recycling/bg_handoff.webp', actorFinal: { x: 79, y: 70 } } }
    ] },
    { prompt: '接下來做什麼？', zhuyin: 'ㄐㄧㄝ ㄒㄧㄚˋ ㄌㄞˊ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '我們放好了', phrase: '我們放好了', zhuyin: 'ㄨㄛˇ ˙ㄇㄣ ㄈㄤˋ ㄏㄠˇ ˙ㄌㄜ', image: art('bin'), reply: '東西放好了，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 47, y: 74 }, key: 'recycling-item', keep: true, actorFinal: { x: 63, y: 72 } } },
      { label: '請爸媽幫忙', phrase: '請爸媽幫忙', zhuyin: 'ㄑㄧㄥˇ ㄅㄚˋ ㄇㄚ ㄅㄤ ㄇㄤˊ', image: art('bag'), reply: '東西放好了，真棒！', effect: { kind: 'carry', sprite: '$recycling-item', from: '$recycling-item', to: { x: 56, y: 72 }, key: 'recycling-item', keep: true, actorFinal: { x: 79, y: 70 } } }
    ] }
  ]
};

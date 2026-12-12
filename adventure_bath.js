// 建立日期：2026-12-12。洗澡生活冒險資料。
const bath = name => `img/bath/${name}`;
const action = name => `img/adventure_actions/${name}`;
const card = number => bath(`c${String(number).padStart(2, '0')}.webp`);

export const BATH_ADVENTURE = {
  id: 'bath_routine', title: '洗澡小幫手', theme: 'bath', kind: '浴室生活冒險', requireVoice: true,
  scene: action('bath_scene.webp'), mascot: bath('mascot.webp'),
  stage: { background: action('bath_bg.webp') },
  intro: '小河馬準備洗澡', end: '澡洗好了，真棒！',
  steps: [
    { prompt: '先挑洗髮用品', zhuyin: 'ㄒㄧㄢ ㄊㄧㄠ ㄒㄧˇ ㄈㄚˇ ㄩㄥˋ ㄆㄧㄣˇ', choices: [
      { label: '綠色洗髮露', phrase: '拿綠色洗髮露', zhuyin: 'ㄋㄚˊ ㄌㄩˋ ㄙㄜˋ ㄒㄧˇ ㄈㄚˇ ㄌㄨˋ', image: card(4), reply: '綠色洗髮露準備好了', effect: { kind: 'carry', sprite: card(4), from: { x: 28, y: 42 }, to: { x: 40, y: 54 }, key: 'bath-wash', keep: true, actorFinal: { x: 28, y: 68 } } },
      { label: '粉色香皂', phrase: '拿粉色香皂', zhuyin: 'ㄋㄚˊ ㄈㄣˇ ㄙㄜˋ ㄒㄧㄤ ㄗㄠˋ', image: card(3), reply: '粉色香皂準備好了', effect: { kind: 'carry', sprite: card(3), from: { x: 28, y: 42 }, to: { x: 40, y: 54 }, key: 'bath-wash', keep: true, actorFinal: { x: 28, y: 68 } } }
    ] },
    { prompt: '再選沖水方式', zhuyin: 'ㄗㄞˋ ㄒㄩㄢˇ ㄔㄨㄥ ㄕㄨㄟˇ ㄈㄤ ㄕˋ', choices: [
      { label: '蓮蓬頭', phrase: '用蓮蓬頭沖水', zhuyin: 'ㄩㄥˋ ㄌㄧㄢˊ ˙ㄆㄥ ㄊㄡˊ ㄔㄨㄥ ㄕㄨㄟˇ', image: card(2), reply: '清水沖過頭髮了', effect: { kind: 'carry', sprite: card(2), from: { x: 16, y: 18 }, to: { x: 57, y: 46 }, key: 'bath-rinse', keep: true, actorFinal: { x: 44, y: 68 } } },
      { label: '水杯', phrase: '用水杯沖水', zhuyin: 'ㄩㄥˋ ㄕㄨㄟˇ ㄅㄟ ㄔㄨㄥ ㄕㄨㄟˇ', image: action('bath_rinse_cup.png'), reply: '水杯裝滿清水了', effect: { kind: 'carry', sprite: action('bath_rinse_cup.png'), from: { x: 78, y: 76 }, to: { x: 57, y: 46 }, key: 'bath-rinse', keep: true, actorFinal: { x: 44, y: 68 } } }
    ] },
    { prompt: '最後拿毛巾', zhuyin: 'ㄗㄨㄟˋ ㄏㄡˋ ㄋㄚˊ ㄇㄠˊ ㄐㄧㄣ', choices: [
      { label: '黃色毛巾', phrase: '拿黃色毛巾', zhuyin: 'ㄋㄚˊ ㄏㄨㄤˊ ㄙㄜˋ ㄇㄠˊ ㄐㄧㄣ', image: card(5), reply: '黃色毛巾接住水珠了', effect: { kind: 'carry', sprite: card(5), from: { x: 88, y: 30 }, to: { x: 62, y: 63 }, key: 'bath-towel', keep: true, actorFinal: { x: 50, y: 68 } } },
      { label: '紫色毛巾', phrase: '拿紫色毛巾', zhuyin: 'ㄋㄚˊ ㄗˇ ㄙㄜˋ ㄇㄠˊ ㄐㄧㄣ', image: action('bath_towel_purple.png'), reply: '紫色毛巾接住水珠了', effect: { kind: 'carry', sprite: action('bath_towel_purple.png'), from: { x: 88, y: 30 }, to: { x: 62, y: 63 }, key: 'bath-towel', keep: true, actorFinal: { x: 50, y: 68 } } }
    ] }
  ]
};

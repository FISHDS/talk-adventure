// 建立日期：2026-12-11。公園關卡資料使用既有原創圖卡與兩張原創場景圖。
const card = number => `img/park/c${String(number).padStart(2, '0')}.webp`;

export const PARK_ADVENTURES = [{
  id: 'park_play', title: '公園一起玩', theme: 'park', kind: '公園遊戲',
  scene: 'img/park/scene.webp', mascot: 'img/adventure_actions/park_squirrel_empty.png', tileMascot: false,
  stage: { background: 'img/park/bg.webp' },
  intro: '小松鼠邀你到公園玩！', end: '你和朋友玩得真開心！',
  steps: [
    { prompt: '公園裡想玩什麼？', zhuyin: 'ㄍㄨㄥ ㄩㄢˊ ㄌㄧˇ ㄒㄧㄤˇ ㄨㄢˊ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '溜滑梯', phrase: '我想玩溜滑梯', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄌㄧㄡ ㄏㄨㄚˊ ㄊㄧ', image: card(1), reply: '你玩到溜滑梯，真開心！', effect: { kind: 'inspect', focus: { x: 39, y: 72 }, background: 'img/adventure_actions/park_slide.png', key: 'park-0', actorFinal: { x: 29, y: 70 } } },
      { label: '盪鞦韆', phrase: '我想盪鞦韆', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄉㄤˋ ㄑㄧㄡ ㄑㄧㄢ', image: card(2), reply: '你盪鞦韆，笑得開心！', effect: { kind: 'inspect', focus: { x: 67, y: 72 }, background: 'img/adventure_actions/park_swing.png', key: 'park-0', actorFinal: { x: 62, y: 70 } } }
    ] },
    { prompt: '你想拿什麼來玩？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄋㄚˊ ㄕㄣˊ ˙ㄇㄜ ㄌㄞˊ ㄨㄢˊ', choices: [
      { label: '皮球', phrase: '我想玩皮球', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄆㄧˊ ㄑㄧㄡˊ', image: card(6), reply: '你拿到皮球，準備玩了！', effect: { kind: 'carry', sprite: card(6), from: { x: 40, y: 72 }, to: { x: 84, y: 68 }, key: 'park-1', keep: true, actorFinal: { x: 56, y: 68 } } },
      { label: '風箏', phrase: '我想放風箏', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄈㄤˋ ㄈㄥ ㄓㄥ', image: card(7), reply: '你拿好風箏，準備出發！', effect: { kind: 'carry', sprite: card(7), from: { x: 40, y: 72 }, to: { x: 84, y: 68 }, key: 'park-1', keep: true, actorFinal: { x: 56, y: 68 } } }
    ] },
    { prompt: '想邀朋友怎麼玩？', zhuyin: 'ㄒㄧㄤˇ ㄧㄠ ㄆㄥˊ ㄧㄡˇ ㄗㄣˇ ˙ㄇㄜ ㄨㄢˊ', choices: [
      { label: '邀朋友玩', phrase: '我想邀朋友玩', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄧㄠ ㄆㄥˊ ㄧㄡˇ ㄨㄢˊ', image: card(13), reply: '你邀朋友來玩，真開心！', effect: { kind: 'carry', sprite: card(13), from: { x: 90, y: 64 }, to: { x: 77, y: 64 }, key: 'park-2', keep: true, actorFinal: { x: 56, y: 68 } } },
      { label: '交到朋友', phrase: '我想交到朋友', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄐㄧㄠ ㄉㄠˋ ㄆㄥˊ ㄧㄡˇ', image: card(13), reply: '你交到朋友，真開心！', effect: { kind: 'carry', sprite: card(13), from: { x: 90, y: 64 }, to: { x: 77, y: 64 }, key: 'park-2', keep: true, actorFinal: { x: 56, y: 68 } } }
    ] }
  ]
}];

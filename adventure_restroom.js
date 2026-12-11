// 上廁所與洗手生活冒險
// 建立日期：2026-12-11。
const card = number => `img/restroom/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/adventure_actions/${name}`;

export const RESTROOM_ADVENTURE = {
  id: 'restroom_hygiene', title: '上廁所與洗手', theme: 'restroom', kind: '生活小任務',
  scene: 'img/restroom/scene.webp', mascot: 'img/restroom/mascot.webp',
  stage: { background: action('restroom_hallway.webp'), deferDestination: true },
  intro: '小夥伴陪你去廁所！', end: '小手洗乾淨，真棒！',
  steps: [
    { prompt: '上廁所怎麼說？', zhuyin: 'ㄕㄤˋ ㄘㄜˋ ㄙㄨㄛˇ ㄗㄣˇ ˙ㄇㄜ ㄕㄨㄛ', choices: [
      { label: '說出需求', phrase: '我想上廁所', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄕㄤˋ ㄘㄜˋ ㄙㄨㄛˇ', image: card(2), reply: '廁所找到啦，真棒！', effect: { kind: 'inspect', focus: { x: 76, y: 68 }, background: action('restroom_stalls.webp'), hideDestination: true, actorFinal: { x: 49, y: 68 }, key: 'restroom-request', keep: true } },
      { label: '請大人陪我', phrase: '請陪我去廁所', zhuyin: 'ㄑㄧㄥˇ ㄆㄟˊ ㄨㄛˇ ㄑㄩˋ ㄘㄜˋ ㄙㄨㄛˇ', image: card(10), reply: '大人陪你，真棒！', effect: { kind: 'inspect', focus: { x: 76, y: 68 }, background: action('restroom_stalls.webp'), destination: action('restroom_caregiver.webp'), destinationPoint: { x: 78, y: 66 }, actorFinal: { x: 48, y: 68 }, key: 'restroom-request', keep: true } }
    ] },
    { prompt: '馬桶怎麼沖水？', zhuyin: 'ㄇㄚˇ ㄊㄨㄥˇ ㄗㄣˇ ˙ㄇㄜ ㄔㄨㄥ ㄕㄨㄟˇ', choices: [
      { label: '按沖水鈕', phrase: '我按沖水鈕', zhuyin: 'ㄨㄛˇ ㄢˋ ㄔㄨㄥ ㄕㄨㄟˇ ㄋㄧㄡˇ', image: card(11), reply: '沖水完成，真棒！', effect: { kind: 'carry', sprite: action('restroom_button_press.webp'), from: { x: 43, y: 71 }, to: { x: 72, y: 24 }, actorTarget: { x: 42 }, backgroundDuring: action('restroom_toilet_button.webp'), background: action('restroom_flush_button.webp'), hideDestination: true, actorFinal: { x: 40, y: 68 }, key: 'restroom-flush' } },
      { label: '拉沖水把手', phrase: '我拉沖水把手', zhuyin: 'ㄨㄛˇ ㄌㄚ ㄔㄨㄥ ㄕㄨㄟˇ ㄅㄚˇ ㄕㄡˇ', image: action('restroom_handle_pull.webp'), reply: '沖水完成，真棒！', effect: { kind: 'carry', sprite: action('restroom_handle_pull.webp'), from: { x: 43, y: 71 }, to: { x: 60, y: 49 }, actorTarget: { x: 42 }, backgroundDuring: action('restroom_toilet_handle.webp'), background: action('restroom_flush_handle.webp'), hideDestination: true, actorFinal: { x: 40, y: 68 }, key: 'restroom-flush' } }
    ] },
    { prompt: '洗手用什麼？', zhuyin: 'ㄒㄧˇ ㄕㄡˇ ㄩㄥˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '拿肥皂', phrase: '我用肥皂洗手', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄈㄟˊ ㄗㄠˋ ㄒㄧˇ ㄕㄡˇ', image: card(5), reply: '肥皂洗好小手，真棒！', effect: { kind: 'carry', sprite: card(5), from: { x: 38, y: 72 }, to: { x: 70, y: 52 }, background: 'img/restroom/bg.webp', destination: card(12), destinationPoint: { x: 79, y: 67 }, actorFinal: { x: 37, y: 68 }, key: 'restroom-soap', keep: true } },
      { label: '拿洗手乳', phrase: '我用洗手乳', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄒㄧˇ ㄕㄡˇ ㄖㄨˇ', image: card(8), reply: '洗手乳洗好小手，真棒！', effect: { kind: 'carry', sprite: card(8), from: { x: 38, y: 72 }, to: { x: 70, y: 52 }, background: 'img/restroom/bg.webp', destination: card(12), destinationPoint: { x: 79, y: 67 }, actorFinal: { x: 37, y: 68 }, key: 'restroom-soap', keep: true } }
    ] }
  ]
};

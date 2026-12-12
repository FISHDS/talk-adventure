// 建立日期：2026-12-13。孩子練習問候阿嬤、分享近況和好好道別。
const art = name => `img/grandma_call/${name}`;

export const GRANDMA_CALL_ADVENTURE = {
  id: 'grandma_call', title: '打電話給阿嬤', theme: 'grandma_call', kind: '電話問候', listener: '阿嬤',
  scene: art('scene_waiting.webp'), mascot: art('grandma.png'), requireVoice: true,
  stage: { background: art('scene_waiting.webp'), actorStart: { x: 61, y: 51 } },
  intro: '電話接通了！', end: '你和阿嬤聊得真開心！',
  steps: [
    { prompt: '你想怎麼問候？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄨㄣˋ ㄏㄡˋ', choices: [
      { label: '午安', phrase: '阿嬤午安', zhuyin: 'ㄚ ㄇㄚ ㄨˇ ㄢ', image: art('noon.svg'), reply: '阿嬤笑著說午安！', effect: { kind: 'inspect', focus: { x: 61, y: 52 }, actorImage: art('grandma_listen.png'), actorFinal: { x: 61, y: 51 } } },
      { label: '早安', phrase: '阿嬤早安', zhuyin: 'ㄚ ㄇㄚ ㄗㄠˇ ㄢ', image: art('morning.svg'), reply: '阿嬤笑著說早安！', effect: { kind: 'inspect', focus: { x: 61, y: 52 }, actorImage: art('grandma_listen.png'), actorFinal: { x: 61, y: 51 } } }
    ] },
    { prompt: '你想分享什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄈㄣ ㄒㄧㄤˇ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '畫太陽', phrase: '我今天畫太陽', zhuyin: 'ㄨㄛˇ ㄐㄧㄣ ㄊㄧㄢ ㄏㄨㄚˋ ㄊㄞˋ ㄧㄤˊ', image: art('sun_drawing.svg'), reply: '阿嬤誇你畫得漂亮！', effect: { kind: 'carry', sprite: art('sun_drawing.svg'), from: { x: 50, y: 43 }, to: { x: 61, y: 54 }, key: 'shared', keep: true, actorImage: art('grandma_listen.png'), actorTarget: { x: 62 }, actorFinal: { x: 61, y: 51 } } },
      { label: '玩積木', phrase: '我今天玩積木', zhuyin: 'ㄨㄛˇ ㄐㄧㄣ ㄊㄧㄢ ㄨㄢˊ ㄐㄧ ㄇㄨˋ', image: art('blocks.svg'), reply: '阿嬤聽得真開心！', effect: { kind: 'carry', sprite: art('blocks.svg'), from: { x: 50, y: 43 }, to: { x: 61, y: 54 }, key: 'shared', keep: true, actorImage: art('grandma_listen.png'), actorTarget: { x: 62 }, actorFinal: { x: 61, y: 51 } } }
    ] },
    { prompt: '掛電話前說什麼？', zhuyin: 'ㄍㄨㄚˋ ㄉㄧㄢˋ ㄏㄨㄚˋ ㄑㄧㄢˊ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '下次見', phrase: '阿嬤下次見', zhuyin: 'ㄚ ㄇㄚ ㄒㄧㄚˋ ㄘˋ ㄐㄧㄢˋ', image: art('phone_goodbye.svg'), reply: '阿嬤揮手等你再聊！', effect: { kind: 'inspect', focus: { x: 61, y: 52 }, actorImage: art('grandma.png'), actorFinal: { x: 61, y: 51 } } },
      { label: '說晚安', phrase: '阿嬤晚安', zhuyin: 'ㄚ ㄇㄚ ㄨㄢˇ ㄢ', image: art('phone_night.svg'), reply: '阿嬤揮手祝你好夢！', effect: { kind: 'inspect', focus: { x: 61, y: 52 }, actorImage: art('grandma.png'), actorFinal: { x: 61, y: 51 } } }
    ] }
  ]
};

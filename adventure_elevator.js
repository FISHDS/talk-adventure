// 建立日期：2026-12-12。孩子和大人一起搭電梯，練習安全乘梯。
const action = name => `img/adventure_actions/${name}`;

export const ELEVATOR_RIDE_ADVENTURE = {
  id: 'elevator_ride', title: '搭電梯', theme: 'elevator', kind: '搭電梯小旅程',
  scene: action('elevator_open_cabin.png'), mascot: action('elevator_hand.png'), tileMascot: false,
  stage: { background: action('elevator_open_cabin.png') },
  intro: '和大人搭電梯', end: '安全到達，真棒！',
  steps: [
    { prompt: '想去哪個方向', zhuyin: 'ㄒㄧㄤˇ ㄑㄩˋ ㄋㄚˇ ㄍㄜˋ ㄈㄤ ㄒㄧㄤˋ', choices: [
      { label: '樓上', phrase: '我想去樓上', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄑㄩˋ ㄌㄡˊ ㄕㄤˋ', image: action('elevator_up.svg'), reply: '進電梯了，準備上樓！', effect: { kind: 'inspect', focus: { x: 46, y: 70 }, actorFinal: { x: 43, y: 70 }, backgroundDuring: action('elevator_closed.png'), background: action('elevator_inside.png'), destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 } } },
      { label: '樓下', phrase: '我想去樓下', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄑㄩˋ ㄌㄡˊ ㄒㄧㄚˋ', image: action('elevator_down.svg'), reply: '進電梯了，準備下樓！', effect: { kind: 'inspect', focus: { x: 46, y: 70 }, actorFinal: { x: 43, y: 70 }, backgroundDuring: action('elevator_closed.png'), background: action('elevator_inside.png'), destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 } } }
    ] },
    { prompt: '想怎麼站著', zhuyin: 'ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄓㄢˋ ˙ㄓㄜ', choices: [
      { label: '牽著手', phrase: '請牽我的手', zhuyin: 'ㄑㄧㄥˇ ㄑㄧㄢ ㄨㄛˇ ˙ㄉㄜ ㄕㄡˇ', image: action('elevator_hand.png'), reply: '大人牽著你，真棒', effect: { kind: 'inspect', focus: { x: 55, y: 68 }, actorFinal: { x: 49, y: 70 }, destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 } } },
      { label: '站在旁邊', phrase: '我站在你旁邊', zhuyin: 'ㄨㄛˇ ㄓㄢˋ ㄗㄞˋ ㄋㄧˇ ㄆㄤˊ ㄅㄧㄢ', image: action('elevator_near.png'), reply: '你和大人並肩站好', effect: { kind: 'inspect', focus: { x: 60, y: 68 }, actorFinal: { x: 57, y: 70 }, destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 } } }
    ] },
    { prompt: '門開了怎麼做', zhuyin: 'ㄇㄣˊ ㄎㄞ ˙ㄌㄜ ㄗㄣˇ ˙ㄇㄜ ㄗㄨㄛˋ', choices: [
      { label: '等門打開', phrase: '請等門打開', zhuyin: 'ㄑㄧㄥˇ ㄉㄥˇ ㄇㄣˊ ㄉㄚˇ ㄎㄞ', image: action('elevator_open_up.png'), reply: '門全開了，安全到達', effect: { kind: 'leave', focus: { x: 67, y: 69 }, actorFinal: { x: 27, y: 70 }, background: '$elevatorOpen', destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 }, doorOpen: true, companion: true } },
      { label: '大人陪我', phrase: '請陪我出去', zhuyin: 'ㄑㄧㄥˇ ㄆㄟˊ ㄨㄛˇ ㄔㄨ ㄑㄩˋ', image: action('elevator_hand.png'), reply: '大人陪你安全到達', effect: { kind: 'leave', focus: { x: 67, y: 69 }, actorFinal: { x: 33, y: 70 }, background: '$elevatorOpen', destination: '$elevatorDirection', destinationPoint: { x: 87, y: 37 }, doorOpen: true, companion: true } }
    ] }
  ]
};

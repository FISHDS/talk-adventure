// 睡前準備生活冒險
// 建立日期：2026-12-12。
const card = number => `img/bedtime/c${String(number).padStart(2, '0')}.webp`;
const action = name => `img/bedtime/actions/${name}.png`;
const sceneEffect = (name, key, actorX) => ({ kind: 'inspect', focus: { x: 58, y: 68 }, backgroundDuring: action(name), background: action(name), key, keep: false, actorFinal: { x: actorX, y: 68 } });

export const BEDTIME_ADVENTURE = {
  id: 'bedtime_routine', title: '睡前準備', theme: 'bedtime', kind: '睡前小任務',
  scene: 'img/bedtime/scene.webp', mascot: 'img/bedtime/mascot.webp',
  stage: { background: 'img/bedtime/bg.webp' },
  intro: '小兔陪你準備睡覺！', end: '睡前準備好了，晚安！',
  steps: [
    { prompt: '先準備哪件事？', zhuyin: 'ㄒㄧㄢ ㄓㄨㄣˇ ㄅㄟˋ ㄋㄚˇ ㄐㄧㄢˋ ㄕˋ', choices: [
      { label: '刷牙', phrase: '我來刷牙', zhuyin: 'ㄨㄛˇ ㄌㄞˊ ㄕㄨㄚ ㄧㄚˊ', image: action('brush'), reply: '牙齒刷好了，真棒！', effect: sceneEffect('brush', 'bedtime-first', 39) },
      { label: '洗臉', phrase: '我來洗臉', zhuyin: 'ㄨㄛˇ ㄌㄞˊ ㄒㄧˇ ㄌㄧㄢˇ', image: action('wash'), reply: '小臉洗好了，真棒！', effect: sceneEffect('wash', 'bedtime-first', 39) }
    ] },
    { prompt: '接著準備什麼？', zhuyin: 'ㄐㄧㄝ ˙ㄓㄜ ㄓㄨㄣˇ ㄅㄟˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '穿睡衣', phrase: '我穿好睡衣', zhuyin: 'ㄨㄛˇ ㄔㄨㄢ ㄏㄠˇ ㄕㄨㄟˋ ㄧ', image: action('pajamas'), reply: '睡衣穿好了，真棒！', effect: sceneEffect('pajamas', 'bedtime-second', 32) },
      { label: '拿故事書', phrase: '我拿故事書', zhuyin: 'ㄨㄛˇ ㄋㄚˊ ㄍㄨˋ ˙ㄕ ㄕㄨ', image: action('story'), reply: '故事書拿好了，真棒！', effect: sceneEffect('story', 'bedtime-second', 32) }
    ] },
    { prompt: '上床後做什麼？', zhuyin: 'ㄕㄤˋ ㄔㄨㄤˊ ㄏㄡˋ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
      { label: '蓋好棉被', phrase: '我蓋好棉被', zhuyin: 'ㄨㄛˇ ㄍㄞˋ ㄏㄠˇ ㄇㄧㄢˊ ㄅㄟˋ', image: action('blanket'), reply: '棉被蓋好了，真暖和！', effect: sceneEffect('blanket', 'bedtime-third', 25) },
      { label: '抱著玩偶', phrase: '我抱著玩偶', zhuyin: 'ㄨㄛˇ ㄅㄠˋ ˙ㄓㄜ ㄨㄢˊ ㄡˇ', image: action('plush'), reply: '玩偶陪你睡覺，真棒！', effect: sceneEffect('plush', 'bedtime-third', 25) }
    ] }
  ]
};

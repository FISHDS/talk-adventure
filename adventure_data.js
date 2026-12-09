// 建立日期：2026-12-09。故事使用既有原創角色與圖卡；注音須通過 tools/check_adventures.py。
const card = (theme, number) => `img/${theme}/c${String(number).padStart(2, '0')}.webp`;

export const ADVENTURES = [
  {
    id: 'find_bottle', title: '找水壺', theme: 'after_school', kind: '小偵探',
    scene: 'img/after_school/scene.webp', mascot: 'img/after_school/mascot.webp',
    stage: { background: 'img/after_school/bg.webp', destination: card('after_school', 1), destinationPoint: { x: 75, y: 69 } },
    intro: '小松鼠的水壺躲起來了！', end: '你帶小松鼠找到水壺了！',
    steps: [
      { prompt: '先去哪裡找？', zhuyin: 'ㄒㄧㄢ ㄑㄩˋ ㄋㄚˇ ㄌㄧˇ ㄓㄠˇ', choices: [
        { label: '看書包', phrase: '我想看書包', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄎㄢˋ ㄕㄨ ㄅㄠ', image: card('after_school', 1), reply: '好，我們先看看書包！', effect: { kind: 'inspect', focus: { x: 70, y: 68 }, destination: 'img/adventure_actions/backpack_open.webp', actorFinal: { x: 57, y: 68 } } },
        { label: '找小松鼠幫忙', phrase: '請你幫我找', zhuyin: 'ㄑㄧㄥˇ ㄋㄧˇ ㄅㄤ ㄨㄛˇ ㄓㄠˇ', image: 'img/after_school/mascot.webp', reply: '小松鼠來幫忙，繼續找！', effect: { kind: 'inspect', focus: { x: 49, y: 68 }, actorFinal: { x: 39, y: 68 } } }
      ] },
      { prompt: '水壺躲在哪裡？', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄉㄨㄛˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ', choices: [
        { label: '門旁', phrase: '水壺在門旁', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄗㄞˋ ㄇㄣˊ ㄆㄤˊ', image: card('after_school', 5), reply: '門旁有水壺，找到了！', effect: { kind: 'reveal', sprite: card('after_school', 3), from: { x: 29, y: 68 }, to: { x: 29, y: 68 }, key: 'bottle', keep: true } },
        { label: '書包裡', phrase: '水壺在書包', zhuyin: 'ㄕㄨㄟˇ ㄏㄨˊ ㄗㄞˋ ㄕㄨ ㄅㄠ', image: card('after_school', 1), reply: '書包裡有水壺，找到了！', effect: { kind: 'reveal', sprite: card('after_school', 3), from: { x: 73, y: 58 }, to: { x: 73, y: 58 }, key: 'bottle', keep: true, destination: 'img/adventure_actions/backpack_open.webp', actorFinal: { x: 48, y: 68 } } }
      ] },
      { prompt: '找到後做什麼？', zhuyin: 'ㄓㄠˇ ㄉㄠˋ ㄏㄡˋ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '先喝水', phrase: '我先喝水', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄏㄜ ㄕㄨㄟˇ', image: card('after_school', 3), reply: '喝水後更有精神了！', effect: { kind: 'carry', sprite: card('after_school', 3), from: '$bottle', to: { x: 28, y: 61 }, key: 'bottle', keep: true } },
        { label: '先放好', phrase: '我先放水壺', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄕㄨㄟˇ ㄏㄨˊ', image: card('after_school', 1), reply: '你把水壺放好了！', effect: { kind: 'carry', sprite: card('after_school', 3), from: '$bottle', to: { x: 74, y: 57 }, key: 'bottle', keep: true } }
      ] }
    ]
  },
  {
    id: 'borrow_toy', title: '借玩具', theme: 'friends', kind: '交朋友',
    scene: 'img/friends/scene.webp', mascot: 'img/friends/mascot.webp',
    stage: { background: 'img/friends/bg.webp', destination: 'img/adventure_actions/turtle_friend.webp', destinationPoint: { x: 78, y: 67 } },
    intro: '小變色龍想跟你玩！', end: '你跟朋友玩得真開心！',
    steps: [
      { prompt: '你想玩什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄨㄢˊ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '皮球', phrase: '我想玩皮球', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄆㄧˊ ㄑㄧㄡˊ', image: card('friends', 3), reply: '皮球送到朋友旁了！', effect: { kind: 'carry', sprite: card('friends', 3), from: { x: 42, y: 75 }, to: { x: 62, y: 75 }, key: 'toy', keep: true, actorFinal: { x: 42, y: 68 } } },
        { label: '積木', phrase: '我想玩積木', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄨㄢˊ ㄐㄧ ㄇㄨˋ', image: card('friends', 4), reply: '積木送到朋友旁了！', effect: { kind: 'carry', sprite: card('friends', 4), from: { x: 42, y: 75 }, to: { x: 62, y: 75 }, key: 'toy', keep: true, actorFinal: { x: 42, y: 68 } } }
      ] },
      { prompt: '想跟朋友怎麼說？', zhuyin: 'ㄒㄧㄤˇ ㄍㄣ ㄆㄥˊ ㄧㄡˇ ㄗㄣˇ ˙ㄇㄜ ㄕㄨㄛ', choices: [
        { label: '請朋友借你', phrase: '可以借我嗎', zhuyin: 'ㄎㄜˇ ㄧˇ ㄐㄧㄝˋ ㄨㄛˇ ˙ㄇㄚ', image: card('friends', 13), reply: '朋友把玩具借給你了！', effect: { kind: 'carry', sprite: '$firstToy', from: '$toy', to: { x: 38, y: 75 }, key: 'toy', keep: true } },
        { label: '輪流玩', phrase: '我們輪流玩', zhuyin: 'ㄨㄛˇ ˙ㄇㄣ ㄌㄨㄣˊ ㄌㄧㄡˊ ㄨㄢˊ', image: card('friends', 11), reply: '你們輪流玩，真有趣！', effect: { kind: 'carry', sprite: '$firstToy', from: '$toy', to: { x: 55, y: 75 }, key: 'toy', keep: true } }
      ] },
      { prompt: '玩完後說什麼？', zhuyin: 'ㄨㄢˊ ㄨㄢˊ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '說謝謝', phrase: '謝謝你借我玩', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄋㄧˇ ㄐㄧㄝˋ ㄨㄛˇ ㄨㄢˊ', image: card('friends', 15), reply: '朋友聽到謝謝，笑得好開心！', effect: { kind: 'carry', sprite: '$firstToy', from: '$toy', to: { x: 62, y: 75 }, key: 'toy', keep: true, actorFinal: { x: 42, y: 68 } } },
        { label: '換朋友玩', phrase: '換你玩了', zhuyin: 'ㄏㄨㄢˋ ㄋㄧˇ ㄨㄢˊ ˙ㄌㄜ', image: card('friends', 11), reply: '換朋友玩，大家都開心！', effect: { kind: 'carry', sprite: '$firstToy', from: '$toy', to: { x: 62, y: 75 }, key: 'toy', keep: true, actorFinal: { x: 42, y: 68 } } }
      ] }
    ]
  },
  {
    id: 'pack_bag', title: '整理書包', theme: 'backpack', kind: '合作任務',
    scene: 'img/backpack/scene.webp', mascot: 'img/backpack/mascot.webp',
    stage: { background: 'img/adventure_actions/backpack_bg.webp', destination: 'img/adventure_actions/backpack_open.webp' },
    intro: '小松鼠出門前，要整理書包！', end: '書包整理好了，準備出發！',
    steps: [
      { prompt: '先放什麼？', zhuyin: 'ㄒㄧㄢ ㄈㄤˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '課本', phrase: '我先放課本', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄎㄜˋ ㄅㄣˇ', image: card('backpack', 2), reply: '課本放進書包了！', effect: { kind: 'carry', sprite: card('backpack', 2), from: { x: 42, y: 73 }, to: { x: 69, y: 63 }, key: 'packed-first', keep: true, actorFinal: { x: 45, y: 68 } } },
        { label: '水壺', phrase: '我先放水壺', zhuyin: 'ㄨㄛˇ ㄒㄧㄢ ㄈㄤˋ ㄕㄨㄟˇ ㄏㄨˊ', image: card('backpack', 6), reply: '水壺放進書包了！', effect: { kind: 'carry', sprite: card('backpack', 6), from: { x: 42, y: 73 }, to: { x: 69, y: 63 }, key: 'packed-first', keep: true, actorFinal: { x: 45, y: 68 } } }
      ] },
      { prompt: '再放什麼？', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '鉛筆盒', phrase: '再放鉛筆盒', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄑㄧㄢ ㄅㄧˇ ㄏㄜˊ', image: card('backpack', 5), reply: '鉛筆盒也放好了！', effect: { kind: 'carry', sprite: card('backpack', 5), from: { x: 40, y: 73 }, to: { x: 77, y: 63 }, key: 'packed-second', keep: true, actorFinal: { x: 45, y: 68 } } },
        { label: '雨傘', phrase: '再放雨傘', zhuyin: 'ㄗㄞˋ ㄈㄤˋ ㄩˇ ㄙㄢˇ', image: card('backpack', 8), reply: '雨傘也放好了！', effect: { kind: 'carry', sprite: card('backpack', 8), from: { x: 40, y: 73 }, to: { x: 77, y: 63 }, key: 'packed-second', keep: true, actorFinal: { x: 45, y: 68 } } }
      ] },
      { prompt: '整理好後說什麼？', zhuyin: 'ㄓㄥˇ ㄌㄧˇ ㄏㄠˇ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '整理好了', phrase: '書包整理好了', zhuyin: 'ㄕㄨ ㄅㄠ ㄓㄥˇ ㄌㄧˇ ㄏㄠˇ ˙ㄌㄜ', image: card('backpack', 15), reply: '書包整齊，東西都找得到！', effect: { kind: 'close', focus: { x: 74, y: 69 }, destination: card('backpack', 1), hidePlaced: true, actorFinal: { x: 45, y: 68 } } },
        { label: '準備出門', phrase: '我準備出門了', zhuyin: 'ㄨㄛˇ ㄓㄨㄣˇ ㄅㄟˋ ㄔㄨ ㄇㄣˊ ˙ㄌㄜ', image: card('backpack', 14), reply: '準備好了，出門囉！', effect: { kind: 'leave', focus: { x: 22, y: 68 }, destination: card('backpack', 1), hidePlaced: true, actorFinal: { x: 12, y: 68 } } }
      ] }
    ]
  },
  {
    id: 'breakfast_shop', title: '早餐店取餐', theme: 'breakfast', kind: '點餐任務',
    scene: 'img/adventure_actions/breakfast_counter.webp', mascot: 'img/adventure_actions/breakfast_hippo.webp',
    stage: { background: 'img/adventure_actions/breakfast_counter.webp',
      destination: 'img/adventure_actions/breakfast_plate.svg', destinationPoint: { x: 75, y: 77 } },
    intro: '小河馬在等你點早餐！', end: '早餐準備好了，你說得真清楚！',
    steps: [
      { prompt: '你想吃什麼？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄔ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '吐司', phrase: '我想吃吐司', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄊㄨˇ ㄙ', image: card('breakfast', 1), reply: '吐司放在餐盤上了！', effect: { kind: 'carry', sprite: card('breakfast', 1), from: { x: 42, y: 74 }, to: { x: 67, y: 74 }, key: 'breakfast-0', keep: true, actorFinal: { x: 40, y: 68 } } },
        { label: '香蕉', phrase: '我想吃香蕉', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄔ ㄒㄧㄤ ㄐㄧㄠ', image: card('breakfast', 4), reply: '香蕉放在餐盤上了！', effect: { kind: 'carry', sprite: card('breakfast', 4), from: { x: 42, y: 74 }, to: { x: 67, y: 74 }, key: 'breakfast-0', keep: true, actorFinal: { x: 40, y: 68 } } }
      ] },
      { prompt: '還想要什麼？', zhuyin: 'ㄏㄞˊ ㄒㄧㄤˇ ㄧㄠˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '牛奶', phrase: '請給我牛奶', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄋㄧㄡˊ ㄋㄞˇ', image: card('breakfast', 2), reply: '牛奶也送過來了！', effect: { kind: 'carry', sprite: card('breakfast', 2), from: { x: 42, y: 74 }, to: { x: 76, y: 74 }, key: 'breakfast-1', keep: true, actorFinal: { x: 40, y: 68 } } },
        { label: '雞蛋', phrase: '請給我雞蛋', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄐㄧ ㄉㄢˋ', image: card('breakfast', 3), reply: '雞蛋也送過來了！', effect: { kind: 'carry', sprite: card('breakfast', 3), from: { x: 42, y: 74 }, to: { x: 76, y: 74 }, key: 'breakfast-1', keep: true, actorFinal: { x: 40, y: 68 } } }
      ] },
      { prompt: '還需要什麼？', zhuyin: 'ㄏㄞˊ ㄒㄩ ㄧㄠˋ ㄕㄣˊ ˙ㄇㄜ', choices: [
        { label: '湯匙', phrase: '請給我湯匙，謝謝', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄊㄤ ㄔˊ ㄒㄧㄝˋ ˙ㄒㄧㄝ', image: card('breakfast', 6), reply: '湯匙放好了，你真有禮貌！', effect: { kind: 'carry', sprite: card('breakfast', 6), from: { x: 42, y: 74 }, to: { x: 84, y: 74 }, key: 'breakfast-2', keep: true, actorFinal: { x: 40, y: 68 } } },
        { label: '杯子', phrase: '請給我杯子，謝謝', zhuyin: 'ㄑㄧㄥˇ ㄍㄟˇ ㄨㄛˇ ㄅㄟ ˙ㄗ ㄒㄧㄝˋ ˙ㄒㄧㄝ', image: card('breakfast', 7), reply: '杯子放好了，你真有禮貌！', effect: { kind: 'carry', sprite: card('breakfast', 7), from: { x: 42, y: 74 }, to: { x: 84, y: 74 }, key: 'breakfast-2', keep: true, actorFinal: { x: 40, y: 68 } } }
      ] }
    ]
  }
];

export function resolveAdventureEffect(mission, state, effect) {
  if (!effect) return null;
  const resolved = { ...effect };
  if (effect.sprite === '$firstToy') resolved.sprite = mission.steps[0].choices[state.choices[0]].image;
  if (typeof effect.from === 'string' && effect.from.startsWith('$')) {
    const previous = [...state.completedEffects].reverse().find(item => item.key === effect.from.slice(1));
    if (!previous) throw new Error(`找不到先前物品：${effect.from}`);
    resolved.from = previous.to;
  }
  return resolved;
}

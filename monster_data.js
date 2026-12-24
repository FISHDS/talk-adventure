// 建立日期：2026-12-25。「小怪獸聽你的」的食物、變身與台詞；注音須通過 ../tools/check_monster.py。
// alias：語音辨識常把孩子的話轉成的近音字，只用來幫怪獸聽懂，不顯示、不評分。
const pose = name => `img/monster/${name}.webp`;

export const POSES = ['idle', 'listen', 'open', 'chew', 'laugh', 'sleep', 'ear', 'fire', 'round', 'frozen', 'float',
  'bubbles', 'jelly', 'long', 'mini', 'shoe', 'pants', 'banana'];
export const poseImage = pose;

const line = (text, zhuyin) => ({ text, zhuyin });

export const FOODS = [
  { id: 'chili', word: '辣椒', zhuyin: 'ㄌㄚˋ ㄐㄧㄠ', image: pose('food_chili'), pose: 'fire', sound: 'fire',
    alias: ['辣', '拉椒', '拉角', '拉交', '臘腳'], react: line('好辣！我會噴火了！', 'ㄏㄠˇ ㄌㄚˋ ㄨㄛˇ ㄏㄨㄟˋ ㄆㄣ ㄏㄨㄛˇ ˙ㄌㄜ') },
  { id: 'melon', word: '西瓜', zhuyin: 'ㄒㄧ ㄍㄨㄚ', image: pose('food_melon'), pose: 'round', sound: 'grow',
    alias: ['瓜', '西刮', '嘻呱', '吸刮'], react: line('我變成大西瓜了！', 'ㄨㄛˇ ㄅㄧㄢˋ ㄔㄥˊ ㄉㄚˋ ㄒㄧ ㄍㄨㄚ ˙ㄌㄜ') },
  { id: 'ice', word: '冰棒', zhuyin: 'ㄅㄧㄥ ㄅㄤˋ', image: pose('food_ice'), pose: 'frozen', sound: 'freeze',
    alias: ['冰', '兵棒', '兵胖', '乒乓'], react: line('好冰！我結冰了！', 'ㄏㄠˇ ㄅㄧㄥ ㄨㄛˇ ㄐㄧㄝˊ ㄅㄧㄥ ˙ㄌㄜ') },
  { id: 'cotton', word: '棉花糖', zhuyin: 'ㄇㄧㄢˊ ㄏㄨㄚ ㄊㄤˊ', image: pose('food_cotton'), pose: 'float', sound: 'float',
    alias: ['棉花', '花糖', '麵花', '糖'], react: line('我飄起來了！', 'ㄨㄛˇ ㄆㄧㄠ ㄑㄧˇ ㄌㄞˊ ˙ㄌㄜ') },
  { id: 'soda', word: '汽水', zhuyin: 'ㄑㄧˋ ㄕㄨㄟˇ', image: pose('food_soda'), pose: 'bubbles', sound: 'bubbles',
    alias: ['氣水', '七水', '汽睡', '喝水', '水'], react: line('好多泡泡跑出來！', 'ㄏㄠˇ ㄉㄨㄛ ㄆㄠˋ ㄆㄠˋ ㄆㄠˇ ㄔㄨ ㄌㄞˊ') },
  { id: 'pudding', word: '布丁', zhuyin: 'ㄅㄨˋ ㄉㄧㄥ', image: pose('food_pudding'), pose: 'jelly', sound: 'wobble',
    alias: ['補丁', '不丁', '不叮', '布釘', '不停', '不定'], react: line('我變成布丁了！', 'ㄨㄛˇ ㄅㄧㄢˋ ㄔㄥˊ ㄅㄨˋ ㄉㄧㄥ ˙ㄌㄜ') },
  { id: 'noodle', word: '麵條', zhuyin: 'ㄇㄧㄢˋ ㄊㄧㄠˊ', image: pose('food_noodle'), pose: 'long', sound: 'stretch',
    alias: ['麵', '面條', '麵調', '面'], react: line('我變得好長好長！', 'ㄨㄛˇ ㄅㄧㄢˋ ˙ㄉㄜ ㄏㄠˇ ㄔㄤˊ ㄏㄠˇ ㄔㄤˊ') },
  { id: 'grape', word: '葡萄', zhuyin: 'ㄆㄨˊ ㄊㄠˊ', image: pose('food_grape'), pose: 'mini', sound: 'pop',
    alias: ['葡', '不逃', '撲桃', '桃'], react: line('變出好多小怪獸！', 'ㄅㄧㄢˋ ㄔㄨ ㄏㄠˇ ㄉㄨㄛ ㄒㄧㄠˇ ㄍㄨㄞˋ ㄕㄡˋ') }
];

// 怪獸耍笨：孩子說什麼都會讓牠發現自己搞錯，搞錯的永遠是怪獸
export const SILLY = [
  { id: 'shoe', word: '鞋子', pose: 'shoe', alias: ['鞋'], ask: line('看我的新帽子！', 'ㄎㄢˋ ㄨㄛˇ ˙ㄉㄜ ㄒㄧㄣ ㄇㄠˋ ˙ㄗ'),
    fix: line('哎呀，這是鞋子！', 'ㄞ ㄧㄚ ㄓㄜˋ ㄕˋ ㄒㄧㄝˊ ˙ㄗ') },
  { id: 'pants', word: '褲子', pose: 'pants', alias: ['褲'], ask: line('這頂帽子好看嗎？', 'ㄓㄜˋ ㄉㄧㄥˇ ㄇㄠˋ ˙ㄗ ㄏㄠˇ ㄎㄢˋ ˙ㄇㄚ'),
    fix: line('哎呀，這是褲子！', 'ㄞ ㄧㄚ ㄓㄜˋ ㄕˋ ㄎㄨˋ ˙ㄗ') },
  { id: 'banana', word: '香蕉', pose: 'banana', alias: ['蕉', '香腳'], ask: line('我正在打電話！', 'ㄨㄛˇ ㄓㄥˋ ㄗㄞˋ ㄉㄚˇ ㄉㄧㄢˋ ㄏㄨㄚˋ'),
    fix: line('哎呀，這是香蕉！', 'ㄞ ㄧㄚ ㄓㄜˋ ㄕˋ ㄒㄧㄤ ㄐㄧㄠ') }
];

export const LINES = {
  hello: line('我的肚子好餓！', 'ㄨㄛˇ ˙ㄉㄜ ㄉㄨˋ ˙ㄗ ㄏㄠˇ ㄜˋ'),
  ask: [
    line('你要給我吃什麼？', 'ㄋㄧˇ ㄧㄠˋ ㄍㄟˇ ㄨㄛˇ ㄔ ㄕㄣˊ ˙ㄇㄜ'),
    line('還有什麼好吃的？', 'ㄏㄞˊ ㄧㄡˇ ㄕㄣˊ ˙ㄇㄜ ㄏㄠˇ ㄔ ˙ㄉㄜ'),
    line('快點餵我吃東西！', 'ㄎㄨㄞˋ ㄉㄧㄢˇ ㄨㄟˋ ㄨㄛˇ ㄔ ㄉㄨㄥ ˙ㄒㄧ')
  ],
  quiet: line('小小聲也可以！', 'ㄒㄧㄠˇ ㄒㄧㄠˇ ㄕㄥ ㄧㄝˇ ㄎㄜˇ ㄧˇ'),
  ear: line('我的耳朵塞住了！', 'ㄨㄛˇ ˙ㄉㄜ ㄦˇ ˙ㄉㄨㄛ ㄙㄞ ㄓㄨˋ ˙ㄌㄜ'),
  again: line('好了，再說給我聽！', 'ㄏㄠˇ ˙ㄌㄜ ㄗㄞˋ ㄕㄨㄛ ㄍㄟˇ ㄨㄛˇ ㄊㄧㄥ'),
  point: line('用手指給我看！', 'ㄩㄥˋ ㄕㄡˇ ㄓˇ ㄍㄟˇ ㄨㄛˇ ㄎㄢˋ'),
  copy: line('你說話，我學你！', 'ㄋㄧˇ ㄕㄨㄛ ㄏㄨㄚˋ ㄨㄛˇ ㄒㄩㄝˊ ㄋㄧˇ'),
  sleep: line('我睡著了，叫醒我！', 'ㄨㄛˇ ㄕㄨㄟˋ ㄓㄠˊ ˙ㄌㄜ ㄐㄧㄠˋ ㄒㄧㄥˇ ㄨㄛˇ'),
  wake: line('我聽到你的聲音了！', 'ㄨㄛˇ ㄊㄧㄥ ㄉㄠˋ ㄋㄧˇ ˙ㄉㄜ ㄕㄥ ㄧㄣ ˙ㄌㄜ'),
  party: line('全部變身！你好厲害！', 'ㄑㄩㄢˊ ㄅㄨˋ ㄅㄧㄢˋ ㄕㄣ ㄋㄧˇ ㄏㄠˇ ㄌㄧˋ ㄏㄞˋ'),
  bye: line('我吃飽了，明天再玩！', 'ㄨㄛˇ ㄔ ㄅㄠˇ ˙ㄌㄜ ㄇㄧㄥˊ ㄊㄧㄢ ㄗㄞˋ ㄨㄢˊ')
};

// 所有會顯示注音或念出來的句子，供配音與注音檢查共用
export const MONSTER_LINES = [
  ...FOODS.flatMap(food => [line(food.word, food.zhuyin), food.react]),
  ...SILLY.flatMap(item => [item.ask, item.fix]),
  ...Object.values(LINES).flat()
];
export const MONSTER_IMAGES = [...POSES.map(pose), ...FOODS.map(food => food.image), 'img/monster/bg.webp'];

// 建立日期：2026-12-25。「小怪獸聽你的」的食物、變身與台詞；注音須通過 ../tools/check_monster.py。
// alias：語音辨識常把孩子的話轉成的近音字，只用來幫怪獸聽懂，不顯示、不評分。
const pose = name => `img/monster/${name}.webp`;

export const POSES = ['idle', 'listen', 'open', 'chew', 'laugh', 'sleep', 'ear', 'fire', 'round', 'frozen', 'float',
  'bubbles', 'jelly', 'long', 'mini', 'shoe', 'pants', 'banana',
  ...['dance', 'spin', 'sleep', 'jump', 'sneeze', 'fart', 'bath', 'sing'].flatMap(name => [`do_${name}`, `act_${name}`]),
  'seek', ...['bed', 'table', 'fridge', 'box', 'hat', 'door', 'tree', 'cloud'].map(name => `hide_${name}`),
  ...['hat', 'glasses', 'scarf', 'gloves', 'raincoat', 'skirt', 'cape', 'crown'].map(name => `dress_${name}`)];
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

// 怪獸聽命令：card 是普通的動作（也是卡片圖），pose 是說出來之後的誇張結果
export const ACTIONS = [
  { id: 'act_dance', word: '跳舞', zhuyin: 'ㄊㄧㄠˋ ㄨˇ', image: pose('do_dance'), card: 'do_dance', pose: 'act_dance', sound: 'dance',
    alias: ['跳五', '跳武', '跳無', '舞'], react: line('我是跳舞大王！', 'ㄨㄛˇ ㄕˋ ㄊㄧㄠˋ ㄨˇ ㄉㄚˋ ㄨㄤˊ') },
  { id: 'act_spin', word: '轉圈', say: '賺圈', zhuyin: 'ㄓㄨㄢˋ ㄑㄩㄢ', // 語音會把「轉」念成三聲，改用同音字念
    image: pose('do_spin'), card: 'do_spin', pose: 'act_spin', sound: 'spin',
    alias: ['轉', '圈', '賺圈', '賺錢'], react: line('我的頭好暈！', 'ㄨㄛˇ ˙ㄉㄜ ㄊㄡˊ ㄏㄠˇ ㄩㄣ') },
  { id: 'act_sleep', word: '睡覺', zhuyin: 'ㄕㄨㄟˋ ㄐㄧㄠˋ', image: pose('do_sleep'), card: 'do_sleep', pose: 'act_sleep', sound: 'sleep',
    alias: ['睡', '水餃', '水腳', '碎覺'], react: line('我要睡到明天！', 'ㄨㄛˇ ㄧㄠˋ ㄕㄨㄟˋ ㄉㄠˋ ㄇㄧㄥˊ ㄊㄧㄢ') },
  { id: 'act_jump', word: '跳高', zhuyin: 'ㄊㄧㄠˋ ㄍㄠ', image: pose('do_jump'), card: 'do_jump', pose: 'act_jump', sound: 'jump',
    alias: ['跳', '高高', '條高'], react: line('我碰到雲了！', 'ㄨㄛˇ ㄆㄥˋ ㄉㄠˋ ㄩㄣˊ ˙ㄌㄜ') },
  { id: 'act_sneeze', word: '打噴嚏', zhuyin: 'ㄉㄚˇ ㄆㄣ ㄊㄧˋ', image: pose('do_sneeze'), card: 'do_sneeze', pose: 'act_sneeze', sound: 'sneeze',
    alias: ['噴嚏', '噴', '哈啾', '打盆', '噴剃'], react: line('噴嚏飛得好遠！', 'ㄆㄣ ㄊㄧˋ ㄈㄟ ˙ㄉㄜ ㄏㄠˇ ㄩㄢˇ') },
  { id: 'act_fart', word: '放屁', zhuyin: 'ㄈㄤˋ ㄆㄧˋ', image: pose('do_fart'), card: 'do_fart', pose: 'act_fart', sound: 'fart',
    alias: ['屁', '放皮', '放批', '胖屁'], react: line('好臭！我飛走了！', 'ㄏㄠˇ ㄔㄡˋ ㄨㄛˇ ㄈㄟ ㄗㄡˇ ˙ㄌㄜ') },
  { id: 'act_bath', word: '洗澡', zhuyin: 'ㄒㄧˇ ㄗㄠˇ', image: pose('do_bath'), card: 'do_bath', pose: 'act_bath', sound: 'bath',
    alias: ['洗', '習早', '喜早'], react: line('我變成泡泡山了！', 'ㄨㄛˇ ㄅㄧㄢˋ ㄔㄥˊ ㄆㄠˋ ㄆㄠˋ ㄕㄢ ˙ㄌㄜ') },
  { id: 'act_sing', word: '唱歌', zhuyin: 'ㄔㄤˋ ㄍㄜ', image: pose('do_sing'), card: 'do_sing', pose: 'act_sing', sound: 'sing',
    alias: ['唱', '暢歌', '歌'], react: line('我唱得好大聲！', 'ㄨㄛˇ ㄔㄤˋ ˙ㄉㄜ ㄏㄠˇ ㄉㄚˋ ㄕㄥ') }
];

// 怪獸躲貓貓：說出地方就去找。loose 是只說「上面、下面、裡面、後面」時的備用，最後才比
const place = (name, word, zhuyin, sound, loose, alias, react) => ({ id: `hide_${name}`, word, zhuyin, image: pose(`place_${name}`), pose: `hide_${name}`, sound, loose, alias, react });
const UNDER = ['下面', '底下', '夏面'];
const ON = ['上面', '尚面'];
const INSIDE = ['裡面', '裏面', '裡頭', '李面'];
const BEHIND = ['後面', '後頭', '厚面'];
export const PLACES = [
  place('bed', '床下面', 'ㄔㄨㄤˊ ㄒㄧㄚˋ ㄇㄧㄢˋ', 'sneeze', UNDER, ['床', '創下', '闖下'], line('我找到臭襪子！', 'ㄨㄛˇ ㄓㄠˇ ㄉㄠˋ ㄔㄡˋ ㄨㄚˋ ˙ㄗ')),
  place('table', '桌子下面', 'ㄓㄨㄛ ˙ㄗ ㄒㄧㄚˋ ㄇㄧㄢˋ', 'munch', UNDER, ['桌', '捉子', '卓子'], line('我在偷吃餅乾！', 'ㄨㄛˇ ㄗㄞˋ ㄊㄡ ㄔ ㄅㄧㄥˇ ㄍㄢ')),
  // 「冰箱」要排在「箱子」前面，才不會被當成箱子
  place('fridge', '冰箱上面', 'ㄅㄧㄥ ㄒㄧㄤ ㄕㄤˋ ˙ㄇㄧㄢ', 'freeze', ON, ['冰箱', '冰', '兵箱'], line('我的屁股好冰！', 'ㄨㄛˇ ˙ㄉㄜ ㄆㄧˋ ˙ㄍㄨ ㄏㄠˇ ㄅㄧㄥ')),
  place('box', '箱子裡面', 'ㄒㄧㄤ ˙ㄗ ㄌㄧˇ ㄇㄧㄢˋ', 'jump', INSIDE, ['箱', '香子', '相子'], line('我跳出來了！', 'ㄨㄛˇ ㄊㄧㄠˋ ㄔㄨ ㄌㄞˊ ˙ㄌㄜ')),
  place('hat', '帽子裡面', 'ㄇㄠˋ ˙ㄗ ㄌㄧˇ ㄇㄧㄢˋ', 'grow', INSIDE, ['帽', '冒子', '貓子'], line('我會變魔術！', 'ㄨㄛˇ ㄏㄨㄟˋ ㄅㄧㄢˋ ㄇㄛˊ ㄕㄨˋ')),
  place('door', '門後面', 'ㄇㄣˊ ㄏㄡˋ ㄇㄧㄢˋ', 'stretch', BEHIND, ['門', '們後', '悶後'], line('我被壓扁了！', 'ㄨㄛˇ ㄅㄟˋ ㄧㄚ ㄅㄧㄢˇ ˙ㄌㄜ')),
  place('tree', '樹後面', 'ㄕㄨˋ ㄏㄡˋ ㄇㄧㄢˋ', 'pop', BEHIND, ['樹', '數後', '書後'], line('我假裝是大樹！', 'ㄨㄛˇ ㄐㄧㄚˇ ㄓㄨㄤ ㄕˋ ㄉㄚˋ ㄕㄨˋ')),
  place('cloud', '雲上面', 'ㄩㄣˊ ㄕㄤˋ ˙ㄇㄧㄢ', 'float', ON, ['雲', '勻上', '暈上'], line('我坐著雲飛走！', 'ㄨㄛˇ ㄗㄨㄛˋ ˙ㄓㄜ ㄩㄣˊ ㄈㄟ ㄗㄡˇ'))
];
// 怪獸變裝秀：說出要穿什麼，再把怪獸從布幕後面叫出來
const wear = (name, word, zhuyin, sound, alias, react) => ({ id: `dress_${name}`, word, zhuyin, image: pose(`wear_${name}`), pose: `dress_${name}`, sound, alias, react });
export const CLOTHES = [
  wear('hat', '帽子', 'ㄇㄠˋ ˙ㄗ', 'grow', ['帽', '冒子', '貓子'], line('帽子太大了！', 'ㄇㄠˋ ˙ㄗ ㄊㄞˋ ㄉㄚˋ ˙ㄌㄜ')),
  wear('glasses', '眼鏡', 'ㄧㄢˇ ㄐㄧㄥˋ', 'pop', ['眼', '演進', '掩鏡'], line('我的眼睛好大！', 'ㄨㄛˇ ˙ㄉㄜ ㄧㄢˇ ㄐㄧㄥ ㄏㄠˇ ㄉㄚˋ')),
  wear('scarf', '圍巾', 'ㄨㄟˊ ㄐㄧㄣ', 'stretch', ['圍', '維京', '唯今', '巾'], line('我變成春捲了！', 'ㄨㄛˇ ㄅㄧㄢˋ ㄔㄥˊ ㄔㄨㄣ ㄐㄩㄢˇ ˙ㄌㄜ')),
  wear('gloves', '手套', 'ㄕㄡˇ ㄊㄠˋ', 'wobble', ['套', '手', '守套'], line('我的耳朵會招手！', 'ㄨㄛˇ ˙ㄉㄜ ㄦˇ ˙ㄉㄨㄛ ㄏㄨㄟˋ ㄓㄠ ㄕㄡˇ')),
  wear('raincoat', '雨衣', 'ㄩˇ ㄧ', 'bubbles', ['雨', '魚衣', '語意', '羽衣'], line('我最愛下雨天！', 'ㄨㄛˇ ㄗㄨㄟˋ ㄞˋ ㄒㄧㄚˋ ㄩˇ ㄊㄧㄢ')),
  wear('skirt', '裙子', 'ㄑㄩㄣˊ ˙ㄗ', 'dance', ['裙', '群子', '群組'], line('我的裙子開花了！', 'ㄨㄛˇ ˙ㄉㄜ ㄑㄩㄣˊ ˙ㄗ ㄎㄞ ㄏㄨㄚ ˙ㄌㄜ')),
  wear('cape', '披風', 'ㄆㄧ ㄈㄥ', 'float', ['披', '批風', '皮蜂', '屁風'], line('我是超級怪獸！', 'ㄨㄛˇ ㄕˋ ㄔㄠ ㄐㄧˊ ㄍㄨㄞˋ ㄕㄡˋ')),
  wear('crown', '皇冠', 'ㄏㄨㄤˊ ㄍㄨㄢ', 'sing', ['皇', '黃冠', '王冠', '黃光'], line('我是怪獸國王！', 'ㄨㄛˇ ㄕˋ ㄍㄨㄞˋ ㄕㄡˋ ㄍㄨㄛˊ ㄨㄤˊ'))
];
// 沒猜中時從那個地方跑出來的東西
export const SNACKS = FOODS.map(food => ({ image: food.image, line: line(`這裡有${food.word}！`, `ㄓㄜˋ ㄌㄧˇ ㄧㄡˇ ${food.zhuyin}`) }));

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
  trick: line('我這樣做，對嗎？', 'ㄨㄛˇ ㄓㄜˋ ㄧㄤˋ ㄗㄨㄛˋ ㄉㄨㄟˋ ˙ㄇㄚ'),
  mixed: line('哎呀，我弄混了！', 'ㄞ ㄧㄚ ㄨㄛˇ ㄋㄨㄥˋ ㄏㄨㄣˋ ˙ㄌㄜ'),
  copy: line('你說話，我學你！', 'ㄋㄧˇ ㄕㄨㄛ ㄏㄨㄚˋ ㄨㄛˇ ㄒㄩㄝˊ ㄋㄧˇ'),
  sleep: line('我睡著了，叫醒我！', 'ㄨㄛˇ ㄕㄨㄟˋ ㄓㄠˊ ˙ㄌㄜ ㄐㄧㄠˋ ㄒㄧㄥˇ ㄨㄛˇ'),
  wake: line('我聽到你的聲音了！', 'ㄨㄛˇ ㄊㄧㄥ ㄉㄠˋ ㄋㄧˇ ˙ㄉㄜ ㄕㄥ ㄧㄣ ˙ㄌㄜ'),
  party: line('全部變身！你好厲害！', 'ㄑㄩㄢˊ ㄅㄨˋ ㄅㄧㄢˋ ㄕㄣ ㄋㄧˇ ㄏㄠˇ ㄌㄧˋ ㄏㄞˋ'),
  bye: line('我吃飽了，明天再玩！', 'ㄨㄛˇ ㄔ ㄅㄠˇ ˙ㄌㄜ ㄇㄧㄥˊ ㄊㄧㄢ ㄗㄞˋ ㄨㄢˊ')
};

// 每個主題共用同一套聽話流程，只換東西、台詞和驚喜
export const GAMES = {
  feed: { items: FOODS, hello: LINES.hello, ask: LINES.ask, party: LINES.party, bye: LINES.bye },
  act: { items: ACTIONS, party: line('全部學會！你好厲害！', 'ㄑㄩㄢˊ ㄅㄨˋ ㄒㄩㄝˊ ㄏㄨㄟˋ ㄋㄧˇ ㄏㄠˇ ㄌㄧˋ ㄏㄞˋ'),
    hello: line('我會聽你的話！', 'ㄨㄛˇ ㄏㄨㄟˋ ㄊㄧㄥ ㄋㄧˇ ˙ㄉㄜ ㄏㄨㄚˋ'),
    ask: [
      line('你要我做什麼？', 'ㄋㄧˇ ㄧㄠˋ ㄨㄛˇ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ'),
      line('再叫我做別的！', 'ㄗㄞˋ ㄐㄧㄠˋ ㄨㄛˇ ㄗㄨㄛˋ ㄅㄧㄝˊ ˙ㄉㄜ'),
      line('快點叫我做事！', 'ㄎㄨㄞˋ ㄉㄧㄢˇ ㄐㄧㄠˋ ㄨㄛˇ ㄗㄨㄛˋ ㄕˋ')
    ],
    bye: line('我好累，明天再玩！', 'ㄨㄛˇ ㄏㄠˇ ㄌㄟˋ ㄇㄧㄥˊ ㄊㄧㄢ ㄗㄞˋ ㄨㄢˊ') },
  hide: { items: PLACES, party: line('全部找到！你好厲害！', 'ㄑㄩㄢˊ ㄅㄨˋ ㄓㄠˇ ㄉㄠˋ ㄋㄧˇ ㄏㄠˇ ㄌㄧˋ ㄏㄞˋ'),
    hello: line('我們來玩躲貓貓！', 'ㄨㄛˇ ˙ㄇㄣ ㄌㄞˊ ㄨㄢˊ ㄉㄨㄛˇ ㄇㄠ ㄇㄠ'),
    ask: [
      line('我躲好了，我在哪裡？', 'ㄨㄛˇ ㄉㄨㄛˇ ㄏㄠˇ ˙ㄌㄜ ㄨㄛˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ'),
      line('猜猜我在哪裡？', 'ㄘㄞ ㄘㄞ ㄨㄛˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ'),
      line('快來找我！', 'ㄎㄨㄞˋ ㄌㄞˊ ㄓㄠˇ ㄨㄛˇ')
    ],
    peek: line('我的角跑出來了！', 'ㄨㄛˇ ˙ㄉㄜ ㄐㄧㄠˇ ㄆㄠˇ ㄔㄨ ㄌㄞˊ ˙ㄌㄜ'),
    // 角色對調：孩子躲，怪獸找。孩子出聲就是線索
    swap: { ask: line('換你躲，躲好叫我！', 'ㄏㄨㄢˋ ㄋㄧˇ ㄉㄨㄛˇ ㄉㄨㄛˇ ㄏㄠˇ ㄐㄧㄠˋ ㄨㄛˇ'),
      where: line('你在哪裡？', 'ㄋㄧˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ'),
      found: line('我找到你了！', 'ㄨㄛˇ ㄓㄠˇ ㄉㄠˋ ㄋㄧˇ ˙ㄌㄜ') },
    bye: line('我玩累了，明天再玩！', 'ㄨㄛˇ ㄨㄢˊ ㄌㄟˋ ˙ㄌㄜ ㄇㄧㄥˊ ㄊㄧㄢ ㄗㄞˋ ㄨㄢˊ') },
  dress: { items: CLOTHES, party: line('全部穿過！你好厲害！', 'ㄑㄩㄢˊ ㄅㄨˋ ㄔㄨㄢ ㄍㄨㄛˋ ㄋㄧˇ ㄏㄠˇ ㄌㄧˋ ㄏㄞˋ'),
    hello: line('變裝秀開始了！', 'ㄅㄧㄢˋ ㄓㄨㄤ ㄒㄧㄡˋ ㄎㄞ ㄕˇ ˙ㄌㄜ'),
    ask: [
      line('你要我穿什麼？', 'ㄋㄧˇ ㄧㄠˋ ㄨㄛˇ ㄔㄨㄢ ㄕㄣˊ ˙ㄇㄜ'),
      line('再幫我換新的！', 'ㄗㄞˋ ㄅㄤ ㄨㄛˇ ㄏㄨㄢˋ ㄒㄧㄣ ˙ㄉㄜ'),
      line('快點幫我打扮！', 'ㄎㄨㄞˋ ㄉㄧㄢˇ ㄅㄤ ㄨㄛˇ ㄉㄚˇ ㄅㄢˋ')
    ],
    call: line('我穿好了，叫我出來！', 'ㄨㄛˇ ㄔㄨㄢ ㄏㄠˇ ˙ㄌㄜ ㄐㄧㄠˋ ㄨㄛˇ ㄔㄨ ㄌㄞˊ'),
    wrong: line('我這樣穿，對嗎？', 'ㄨㄛˇ ㄓㄜˋ ㄧㄤˋ ㄔㄨㄢ ㄉㄨㄟˋ ˙ㄇㄚ'),
    fix: line('哎呀，我拿到褲子了！', 'ㄞ ㄧㄚ ㄨㄛˇ ㄋㄚˊ ㄉㄠˋ ㄎㄨˋ ˙ㄗ ˙ㄌㄜ'),
    bye: line('表演結束，明天再玩！', 'ㄅㄧㄠˇ ㄧㄢˇ ㄐㄧㄝˊ ㄕㄨˋ ㄇㄧㄥˊ ㄊㄧㄢ ㄗㄞˋ ㄨㄢˊ') }
};

// 所有會顯示注音或念出來的句子，供配音與注音檢查共用
export const MONSTER_LINES = [
  ...[...FOODS, ...ACTIONS, ...PLACES, ...CLOTHES].flatMap(food => [line(food.say || food.word, food.zhuyin), food.react]),
  ...SILLY.flatMap(item => [item.ask, item.fix]),
  ...Object.values(LINES).flat(),
  ...SNACKS.map(snack => snack.line), GAMES.hide.peek, ...Object.values(GAMES.hide.swap), GAMES.dress.call, GAMES.dress.wrong, GAMES.dress.fix,
  ...[GAMES.act, GAMES.hide, GAMES.dress].flatMap(game => [game.hello, ...game.ask, game.party, game.bye])
];
export const MONSTER_IMAGES = [...POSES.map(pose), ...[...FOODS, ...PLACES, ...CLOTHES].map(item => item.image), 'img/monster/bg.webp'];

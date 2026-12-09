// 拼音小卡：注音拼讀＋國字＋圖＋詞語，在平板上看、念。列印另用 PDF，不放在網站。
// 建立日期：2026-12-01
// 孩子的全名不寫在這裡：由家長在家長區輸入，只存在該台裝置（網站是公開的）。

// 每一格：[圖, 字, 注音, 詞語[[字, 注音], ...], 示範句]；拼音算式直接由注音符號拆出
// 示範句避開「一」「不」（變調標法未定，見 docs/注音規則.md）
export const PINYIN_PAGES = [
  { title: '動物', color: '#e8743b', items: [
    ['🐱','貓','ㄇㄠ',[['小','ㄒㄧㄠˇ'],['貓','ㄇㄠ']],'小貓喵喵叫。'],
    ['🐶','狗','ㄍㄡˇ',[['小','ㄒㄧㄠˇ'],['狗','ㄍㄡˇ']],'小狗汪汪叫。'],
    ['🐮','牛','ㄋㄧㄡˊ',[['牛','ㄋㄧㄡˊ'],['奶','ㄋㄞˇ']],'牛會給我們牛奶。'],
    ['🐴','馬','ㄇㄚˇ',[['馬','ㄇㄚˇ'],['車','ㄔㄜ']],'馬跑得好快。'],
    ['🐷','豬','ㄓㄨ',[['小','ㄒㄧㄠˇ'],['豬','ㄓㄨ']],'小豬愛睡覺。'],
    ['🐔','雞','ㄐㄧ',[['雞','ㄐㄧ'],['蛋','ㄉㄢˋ']],'雞會下雞蛋。'],
    ['🐑','羊','ㄧㄤˊ',[['小','ㄒㄧㄠˇ'],['羊','ㄧㄤˊ']],'小羊在吃草。'],
    ['🦆','鴨','ㄧㄚ',[['鴨','ㄧㄚ'],['子','˙ㄗ']],'鴨子在水裡游泳。'],
    ['🐰','兔','ㄊㄨˋ',[['兔','ㄊㄨˋ'],['子','˙ㄗ']],'兔子跳來跳去。'],
    ['🐻','熊','ㄒㄩㄥˊ',[['小','ㄒㄧㄠˇ'],['熊','ㄒㄩㄥˊ']],'小熊愛吃蜂蜜。'],
  ]},
  { title: '好吃的', color: '#d6457a', items: [
    ['🍉','瓜','ㄍㄨㄚ',[['西','ㄒㄧ'],['瓜','ㄍㄨㄚ']],'西瓜好甜。'],
    ['🍑','桃','ㄊㄠˊ',[['桃','ㄊㄠˊ'],['子','˙ㄗ']],'桃子粉粉的。'],
    ['🍐','梨','ㄌㄧˊ',[['水','ㄕㄨㄟˇ'],['梨','ㄌㄧˊ']],'水梨好多汁。'],
    ['🎂','糕','ㄍㄠ',[['蛋','ㄉㄢˋ'],['糕','ㄍㄠ']],'生日要吃蛋糕。'],
    ['🍬','糖','ㄊㄤˊ',[['糖','ㄊㄤˊ'],['果','ㄍㄨㄛˇ']],'糖果甜甜的。'],
    ['🍜','麵','ㄇㄧㄢˋ',[['麵','ㄇㄧㄢˋ'],['條','ㄊㄧㄠˊ']],'我愛吃麵條。'],
    ['🍪','餅','ㄅㄧㄥˇ',[['餅','ㄅㄧㄥˇ'],['乾','ㄍㄢ']],'餅乾脆脆的。'],
    ['🥬','菜','ㄘㄞˋ',[['青','ㄑㄧㄥ'],['菜','ㄘㄞˋ']],'多吃青菜長得高。'],
    ['🍞','包','ㄅㄠ',[['麵','ㄇㄧㄢˋ'],['包','ㄅㄠ']],'早餐吃麵包。'],
    ['🍌','蕉','ㄐㄧㄠ',[['香','ㄒㄧㄤ'],['蕉','ㄐㄧㄠ']],'猴子愛吃香蕉。'],
  ]},
  { title: '大自然', color: '#3a9b5c', items: [
    ['🌸','花','ㄏㄨㄚ',[['花','ㄏㄨㄚ'],['園','ㄩㄢˊ']],'花園裡有好多花。'],
    ['🌿','草','ㄘㄠˇ',[['小','ㄒㄧㄠˇ'],['草','ㄘㄠˇ']],'小草綠綠的。'],
    ['⛰️','山','ㄕㄢ',[['爬','ㄆㄚˊ'],['山','ㄕㄢ']],'我們去爬山。'],
    ['🌳','樹','ㄕㄨˋ',[['大','ㄉㄚˋ'],['樹','ㄕㄨˋ']],'大樹好高。'],
    ['⭐','星','ㄒㄧㄥ',[['星','ㄒㄧㄥ'],['星','ㄒㄧㄥ']],'晚上有星星。'],
    ['💧','水','ㄕㄨㄟˇ',[['喝','ㄏㄜ'],['水','ㄕㄨㄟˇ']],'口渴要喝水。'],
    ['☁️','雲','ㄩㄣˊ',[['白','ㄅㄞˊ'],['雲','ㄩㄣˊ']],'天上有白雲。'],
    ['🌬️','風','ㄈㄥ',[['大','ㄉㄚˋ'],['風','ㄈㄥ']],'風吹過來好涼。'],
    ['🍃','葉','ㄧㄝˋ',[['葉','ㄧㄝˋ'],['子','˙ㄗ']],'葉子掉下來了。'],
    ['🌊','海','ㄏㄞˇ',[['大','ㄉㄚˋ'],['海','ㄏㄞˇ']],'大海好藍。'],
  ]},
  { title: '我的身體', color: '#c9952b', items: [
    ['✋','手','ㄕㄡˇ',[['小','ㄒㄧㄠˇ'],['手','ㄕㄡˇ']],'我用手拍拍。'],
    ['🦶','腳','ㄐㄧㄠˇ',[['腳','ㄐㄧㄠˇ'],['印','ㄧㄣˋ']],'我用腳走路。'],
    ['🦷','牙','ㄧㄚˊ',[['刷','ㄕㄨㄚ'],['牙','ㄧㄚˊ']],'睡覺前要刷牙。'],
    ['👃','鼻','ㄅㄧˊ',[['鼻','ㄅㄧˊ'],['子','˙ㄗ']],'我用鼻子聞花。'],
    ['👄','嘴','ㄗㄨㄟˇ',[['嘴','ㄗㄨㄟˇ'],['巴','˙ㄅㄚ']],'我用嘴巴吃飯。'],
    ['👀','眼','ㄧㄢˇ',[['眼','ㄧㄢˇ'],['睛','ㄐㄧㄥ']],'我用眼睛看書。'],
    ['👦','頭','ㄊㄡˊ',[['頭','ㄊㄡˊ'],['髮','ㄈㄚˇ']],'我摸摸我的頭。'],
    ['🦵','腿','ㄊㄨㄟˇ',[['大','ㄉㄚˋ'],['腿','ㄊㄨㄟˇ']],'我的腿會跑。'],
    ['😊','臉','ㄌㄧㄢˇ',[['笑','ㄒㄧㄠˋ'],['臉','ㄌㄧㄢˇ']],'早上要洗臉。'],
    ['❤️','心','ㄒㄧㄣ',[['開','ㄎㄞ'],['心','ㄒㄧㄣ']],'我今天好開心。'],
  ]},
  { title: '玩具和交通', color: '#3b78c4', items: [
    ['🚗','車','ㄔㄜ',[['汽','ㄑㄧˋ'],['車','ㄔㄜ']],'汽車叭叭叭。'],
    ['⛵','船','ㄔㄨㄢˊ',[['小','ㄒㄧㄠˇ'],['船','ㄔㄨㄢˊ']],'小船在水上。'],
    ['⚽','球','ㄑㄧㄡˊ',[['皮','ㄆㄧˊ'],['球','ㄑㄧㄡˊ']],'我們來踢球。'],
    ['📖','書','ㄕㄨ',[['看','ㄎㄢˋ'],['書','ㄕㄨ']],'我喜歡看書。'],
    ['✏️','筆','ㄅㄧˇ',[['鉛','ㄑㄧㄢ'],['筆','ㄅㄧˇ']],'我用鉛筆畫畫。'],
    ['🥁','鼓','ㄍㄨˇ',[['打','ㄉㄚˇ'],['鼓','ㄍㄨˇ']],'咚咚咚打鼓。'],
    ['✈️','機','ㄐㄧ',[['飛','ㄈㄟ'],['機','ㄐㄧ']],'飛機飛上天。'],
    ['🚚','卡','ㄎㄚˇ',[['卡','ㄎㄚˇ'],['車','ㄔㄜ']],'卡車好大。'],
    ['🔔','鈴','ㄌㄧㄥˊ',[['鈴','ㄌㄧㄥˊ'],['鐺','˙ㄉㄤ']],'鈴鐺叮叮響。'],
    ['🧱','木','ㄇㄨˋ',[['積','ㄐㄧ'],['木','ㄇㄨˋ']],'我用積木蓋房子。'],
  ]},
  { title: '我的家', color: '#8a56b8', items: [
    ['🥛','杯','ㄅㄟ',[['杯','ㄅㄟ'],['子','˙ㄗ']],'我用杯子喝水。'],
    ['🍚','碗','ㄨㄢˇ',[['飯','ㄈㄢˋ'],['碗','ㄨㄢˇ']],'飯碗裝滿飯。'],
    ['🚪','門','ㄇㄣˊ',[['開','ㄎㄞ'],['門','ㄇㄣˊ']],'請幫我開門。'],
    ['🛏️','床','ㄔㄨㄤˊ',[['上','ㄕㄤˋ'],['床','ㄔㄨㄤˊ']],'晚上上床睡覺。'],
    ['💡','燈','ㄉㄥ',[['電','ㄉㄧㄢˋ'],['燈','ㄉㄥ']],'天黑了開電燈。'],
    ['☂️','傘','ㄙㄢˇ',[['雨','ㄩˇ'],['傘','ㄙㄢˇ']],'下雨要撐傘。'],
    ['⏰','鐘','ㄓㄨㄥ',[['時','ㄕˊ'],['鐘','ㄓㄨㄥ']],'時鐘滴答滴答。'],
    ['👟','鞋','ㄒㄧㄝˊ',[['鞋','ㄒㄧㄝˊ'],['子','˙ㄗ']],'出門要穿鞋子。'],
    ['🧢','帽','ㄇㄠˋ',[['帽','ㄇㄠˋ'],['子','˙ㄗ']],'戴上帽子出門。'],
    ['🧦','襪','ㄨㄚˋ',[['襪','ㄨㄚˋ'],['子','˙ㄗ']],'我穿上襪子。'],
  ]},
];

export const NAME_PAGE = PINYIN_PAGES.length; // 最後一個分頁是「我的名字」
const NAME_COLOR = '#2a9d8f';
const SYMBOLS = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ';
const TONES = { 'ˊ': '二聲', 'ˇ': '三聲', 'ˋ': '四聲' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function parseZhuyin(z) {
  let light = false, tone = '';
  if (z[0] === '˙') { light = true; z = z.slice(1); }
  if ('ˊˇˋ'.includes(z.at(-1))) { tone = z.at(-1); z = z.slice(0, -1); }
  return { light, tone, syms: [...z] };
}
export const isZhuyin = z => { const p = parseZhuyin(z || ''); return p.syms.length > 0 && p.syms.length <= 3 && p.syms.every(s => SYMBOLS.includes(s)); };
export const toneName = z => { const p = parseZhuyin(z); return p.light ? '輕聲' : (TONES[p.tone] || '一聲'); };

// 直式注音：符號由上往下，聲調在右邊，輕聲點在最上面
export function zyHtml(z) {
  const p = parseZhuyin(z);
  const col = (p.light ? '<span class="zy-light">˙</span>' : '') + p.syms.map(esc).join('<br>');
  return `<span class="zy"><span class="zy-sy">${col}</span><span class="zy-tn">${esc(p.tone) || '&nbsp;'}</span></span>`;
}
export const charHtml = (ch, z) => `<span class="cz"><span class="ch">${esc(ch)}</span>${zyHtml(z)}</span>`;
export function equationHtml(z) {
  const syms = parseZhuyin(z).syms.map(esc);
  const ans = `<span class="eq-ans">${esc(z)}</span>`;
  return `${syms.join('<span class="eq-op">＋</span>')}<span class="eq-op">→</span>${ans}`;
}

// 家長輸入「全名」與「每個字的注音（空白分開）」→ [[字, 注音], ...]；不合格回傳 null
export function parseName(name, zhuyin) {
  const chars = [...String(name || '').replace(/\s/g, '')];
  const zys = String(zhuyin || '').trim().split(/\s+/).filter(Boolean);
  if (!chars.length || chars.length > 4 || chars.length !== zys.length || !zys.every(isZhuyin)) return null;
  return chars.map((ch, i) => [ch, zys[i]]);
}

// ===== 主題頁：拿「跟我說」的主題當拼音小卡（圖卡、注音、句子都已核對過）=====
export const THEME_PAGE = -1;
const THEME_COLOR = '#2f7fb5';
// 回饋句改成示範句：去掉「對！」；「是…」開頭補成「這是…」
export const modelSentence = s => { const t = String(s || '').replace(/^對！/, ''); return t.startsWith('是') ? `這${t}` : t; };
export function themePage(key) {
  const theme = globalThis.TALK_THEMES?.[key];
  const table = globalThis.TALK_ZHUYIN || {};
  if (!theme) return { title: '', color: THEME_COLOR, items: [] };
  const items = theme.words.map(([word, syn, reply], i) => {
    const zys = String(table[word] || '').split(' ');
    return { img: `img/${key}/c${String(i + 1).padStart(2, '0')}.webp`, word, syn: syn || '', sentence: modelSentence(reply),
      chars: [...word].map((c, k) => [c, zys[k] || '']) };
  }).filter(item => item.chars.every(([, z]) => isZhuyin(z)));
  return { title: theme.name, color: THEME_COLOR, items };
}
// 主題卡：大注音＋小國字＋圖；點一下就輪到下一個字，只拆那一個字的拼法
function themeCard(item, i, sel) {
  const word = item.chars.map(([c, z], k) => `<span class="py-ch ${k === sel ? 'py-on' : ''}">${charHtml(c, z)}</span>`).join('');
  const eq = sel >= 0 && item.chars[sel] ? `<div class="py-eq">${equationHtml(item.chars[sel][1])}</div><span class="py-tone">${toneName(item.chars[sel][1])}</span>`
    : '<div class="py-eq"><span class="py-tap">點我拼拼看</span></div>';
  return `<button class="py-card py-theme-card" data-action="py-say" data-i="${i}" aria-label="${esc(item.word)}，點一下拼拼看">
    <span class="py-pic" aria-hidden="true"><img src="${esc(item.img)}" alt=""></span>
    <div class="py-word py-theme-word">${word}</div>${eq}</button>`;
}

// ===== 平板畫面 =====
function screenCard([pic, ch, z, word], i) {
  return `<button class="py-card" data-action="py-say" data-i="${i}" aria-label="${esc(ch)}，點一下聽聽看">
    <div class="py-top"><span class="py-pic" aria-hidden="true">${pic}</span><span class="py-big">${charHtml(ch, z)}</span></div>
    <div class="py-eq">${equationHtml(z)}</div>
    <div class="py-foot"><span class="py-tone">${toneName(z)}</span><span class="py-word">${word.map(([c, w]) => charHtml(c, w)).join('')}</span></div>
  </button>`;
}
function nameScreen(name) {
  if (!name) return `<section class="card center"><h2>還沒有設定名字</h2><p>請家長到「家長區 → 匯出與刪除」輸入名字和注音，名字只會存在這台平板。</p></section>`;
  return `<div class="py-name">${name.map(([ch, z], i) => `<button class="py-card py-name-card" data-action="py-say" data-i="${i}" aria-label="${esc(ch)}，點一下聽聽看">
    <span class="py-big">${charHtml(ch, z)}</span><div class="py-eq">${equationHtml(z)}</div><span class="py-tone">${toneName(z)}</span></button>`).join('')}</div>`;
}
export function pinyinScreen(pageIndex, name, themeKey, sel = {}) {
  const isName = pageIndex === NAME_PAGE;
  const isTheme = pageIndex === THEME_PAGE;
  const tp = isTheme || themeKey ? themePage(themeKey) : null;
  const page = isTheme ? tp : PINYIN_PAGES[pageIndex];
  const color = isName ? NAME_COLOR : page.color;
  const tab = (title, i) => `<button class="py-tab ${i === pageIndex ? 'active' : ''}" data-action="pinyin-page" data-page="${i}">${esc(title)}</button>`;
  // 目前主題排第一個；原本 6 頁是「基礎」單字，放在後面
  const tabs = (tp?.items.length ? tab(`⭐ ${tp.title}`, THEME_PAGE) : '') + PINYIN_PAGES.map((p, i) => tab(p.title, i)).join('') + tab('我的名字', NAME_PAGE);
  const cards = isName ? '' : isTheme ? page.items.map((item, i) => themeCard(item, i, sel[i] ?? -1)).join('') : page.items.map(screenCard).join('');
  const body = isName ? nameScreen(name) : `<button class="primary full py-start" data-action="py-start">🎤 用這些字說句子</button>
    <p class="py-hint">${isTheme ? '點一下卡片，一個字一個字拼拼看！' : '點一下卡片，聽聽看怎麼念！'}</p><div class="py-grid">${cards}</div>`;
  return `<div class="row between"><button class="secondary small" data-action="home">← 回首頁</button></div>
    <nav class="py-tabs" aria-label="拼音小卡主題">${tabs}</nav>
    <section class="py-wrap" style="--c:${color}">${body}</section>`;
}

// 點卡片時要念的話：「貓，小貓」；名字頁念那個字；主題頁念輪到的字再念整個詞：「防，消防車」
export function sayText(pageIndex, i, name, themeKey, selIndex = 0) {
  if (pageIndex === NAME_PAGE) return name?.[i]?.[0] || '';
  if (pageIndex === THEME_PAGE) {
    const item = themePage(themeKey).items[i];
    return item ? `${item.chars[selIndex]?.[0] || ''}，${item.word}` : '';
  }
  const item = PINYIN_PAGES[pageIndex]?.items[i];
  return item ? `${item[1]}，${item[3].map(([c]) => c).join('')}` : '';
}

// 說句子遊戲的題目，格式跟說話遊戲相同：[目標字, 同義詞(用 | 分隔), 示範句]
export const gameWords = (pageIndex, themeKey) => pageIndex === THEME_PAGE
  ? themePage(themeKey).items.map(item => [item.word, item.syn, item.sentence])
  : PINYIN_PAGES[pageIndex].items.map(([, ch, , word, sentence]) => [ch, word.map(([c]) => c).join(''), sentence]);
export const gameKey = (pageIndex, themeKey) => pageIndex === THEME_PAGE ? `py-${themeKey}` : `py${pageIndex}`;
export function findGameWord(key, target) {
  const t = /^py-(.+)$/.exec(key || '');
  if (t) return gameWords(THEME_PAGE, t[1]).find(w => w[0] === target) || null;
  const m = /^py(\d+)$/.exec(key || '');
  return m && PINYIN_PAGES[m[1]] ? gameWords(Number(m[1])).find(w => w[0] === target) : null;
}
// 遊戲畫面上的圖與字
export function gameVisual(pageIndex, wordIndex, themeKey) {
  if (pageIndex === THEME_PAGE) {
    const item = themePage(themeKey).items[wordIndex];
    return `<div class="py-game" style="--c:${THEME_COLOR}"><span class="py-pic py-game-pic" aria-hidden="true"><img src="${esc(item.img)}" alt=""></span>
    <span class="py-word py-theme-word">${item.chars.map(([c, z]) => charHtml(c, z)).join('')}</span></div>`;
  }
  const [pic, ch, z, word] = PINYIN_PAGES[pageIndex].items[wordIndex];
  return `<div class="py-game" style="--c:${PINYIN_PAGES[pageIndex].color}"><span class="py-pic py-game-pic" aria-hidden="true">${pic}</span>
    <span class="py-big">${charHtml(ch, z)}</span><span class="py-word">${word.map(([c, w]) => charHtml(c, w)).join('')}</span></div>`;
}

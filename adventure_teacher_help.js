// 建立日期：2026-12-13。孩子說出課堂的小困難，請老師協助後再接著完成。
const art = name => `img/adventure_actions/teacher_help_${name}`;

const issueStep = {
  prompt: '你遇到什麼困難？', zhuyin: 'ㄋㄧˇ ㄩˋ ㄉㄠˋ ㄕㄣˊ ˙ㄇㄜ ㄎㄨㄣˋ ˙ㄋㄢ', choices: [
    { label: '畫紙破了', phrase: '我的畫紙破了', zhuyin: 'ㄨㄛˇ ˙ㄉㄜ ㄏㄨㄚˋ ㄓˇ ㄆㄛˋ ˙ㄌㄜ', image: art('paper_torn.svg'), reply: '老師聽見了，真棒！', effect: { kind: 'inspect', focus: { x: 42, y: 66 }, key: 'issue', keep: true, sprite: art('paper_torn.svg'), from: { x: 41, y: 54 }, to: { x: 39, y: 69 }, actorFinal: { x: 51, y: 68 } } },
    { label: '抽屜卡住', phrase: '我的抽屜卡住', zhuyin: 'ㄨㄛˇ ˙ㄉㄜ ㄔㄡ ˙ㄊㄧ ㄎㄚˇ ㄓㄨˋ', image: art('drawer.svg'), reply: '老師聽見了，真棒！', effect: { kind: 'inspect', focus: { x: 34, y: 72 }, key: 'issue', keep: true, sprite: art('drawer.svg'), from: { x: 39, y: 59 }, to: { x: 34, y: 75 }, actorFinal: { x: 48, y: 68 } } }
  ]
};

const paperHelp = {
  prompt: '想請老師怎麼幫？', zhuyin: 'ㄒㄧㄤˇ ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄗㄣˇ ˙ㄇㄜ ㄅㄤ', choices: [
    { label: '給我新紙', phrase: '請老師給我新紙', zhuyin: 'ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄍㄟˇ ㄨㄛˇ ㄒㄧㄣ ㄓˇ', image: art('new_paper.svg'), reply: '老師拿來新畫紙！', effect: { kind: 'carry', sprite: art('new_paper.svg'), from: { x: 68, y: 55 }, to: { x: 40, y: 63 }, key: 'help', hideKeys: ['issue'], keep: true, actorTarget: { x: 62 }, actorFinal: { x: 51, y: 68 } } },
    { label: '幫忙貼好', phrase: '請老師幫忙貼好', zhuyin: 'ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄅㄤ ㄇㄤˊ ㄊㄧㄝ ㄏㄠˇ', image: art('paper_fixed.svg'), reply: '老師幫你貼好了！', effect: { kind: 'carry', sprite: art('paper_fixed.svg'), from: { x: 68, y: 55 }, to: { x: 40, y: 63 }, key: 'help', hideKeys: ['issue'], keep: true, actorTarget: { x: 62 }, actorFinal: { x: 51, y: 68 } } }
  ]
};

const drawerHelp = {
  prompt: '想請老師怎麼幫？', zhuyin: 'ㄒㄧㄤˇ ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄗㄣˇ ˙ㄇㄜ ㄅㄤ', choices: [
    { label: '拉開抽屜', phrase: '請老師拉開抽屜', zhuyin: 'ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄌㄚ ˙ㄎㄞ ㄔㄡ ˙ㄊㄧ', image: art('drawer_open.svg'), reply: '老師幫你拉開了！', effect: { kind: 'carry', sprite: art('drawer_open.svg'), from: { x: 65, y: 57 }, to: { x: 40, y: 61 }, key: 'help', hideKeys: ['issue'], keep: true, actorTarget: { x: 60 }, actorFinal: { x: 64, y: 68 } } },
    { label: '陪我整理', phrase: '請老師陪我整理', zhuyin: 'ㄑㄧㄥˇ ㄌㄠˇ ㄕ ㄆㄟˊ ㄨㄛˇ ㄓㄥˇ ㄌㄧˇ', image: art('drawer_tidy.svg'), reply: '老師陪你整理好！', effect: { kind: 'carry', sprite: art('drawer_tidy.svg'), from: { x: 65, y: 57 }, to: { x: 40, y: 61 }, key: 'help', hideKeys: ['issue'], keep: true, actorTarget: { x: 60 }, actorFinal: { x: 64, y: 68 } } }
  ]
};

const paperThanks = {
  prompt: '老師幫忙後說什麼？', zhuyin: 'ㄌㄠˇ ㄕ ㄅㄤ ㄇㄤˊ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
    { label: '接著畫圖', phrase: '謝謝老師，我接著畫', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄐㄧㄝ ˙ㄓㄜ ㄏㄨㄚˋ', image: art('picture.svg'), reply: '你開口求助，真勇敢！', effect: { kind: 'inspect', focus: { x: 38, y: 69 }, actorFinal: { x: 58, y: 68 }, overlay: art('picture.svg'), overlayPoint: { x: 42, y: 63 }, keep: true, hideKeys: ['help'] } },
    { label: '收好畫紙', phrase: '謝謝老師，我收好畫紙', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄕㄡ ㄏㄠˇ ㄏㄨㄚˋ ㄓˇ', image: art('new_paper.svg'), reply: '你勇敢開口，真棒！', effect: { kind: 'inspect', focus: { x: 38, y: 69 }, actorFinal: { x: 58, y: 68 }, overlay: art('new_paper.svg'), overlayPoint: { x: 42, y: 63 }, keep: true, hideKeys: ['help'] } }
  ]
};

const paperThanksFixed = {
  ...paperThanks,
  choices: paperThanks.choices.map((choice, index) => ({ ...choice,
    image: index === 0 ? art('picture_fixed.svg') : art('paper_fixed.svg'),
    effect: { ...choice.effect, overlay: index === 0 ? art('picture_fixed.svg') : art('paper_fixed.svg'), hideKeys: ['help'] }
  }))
};

const drawerThanks = {
  prompt: '老師幫忙後說什麼？', zhuyin: 'ㄌㄠˇ ㄕ ㄅㄤ ㄇㄤˊ ㄏㄡˋ ㄕㄨㄛ ㄕㄣˊ ˙ㄇㄜ', choices: [
    { label: '放好文具', phrase: '謝謝老師，我放好文具', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄈㄤˋ ㄏㄠˇ ㄨㄣˊ ㄐㄩˋ', image: art('drawer_tidy.svg'), reply: '你開口求助，真勇敢！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 65, y: 68 }, overlay: art('drawer_tidy.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } },
    { label: '回座位', phrase: '謝謝老師，我回座位', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄏㄨㄟˊ ㄗㄨㄛˋ ㄨㄟˋ', image: art('drawer_tidy.svg'), reply: '你勇敢開口，真棒！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 67, y: 68 }, overlay: art('drawer_tidy.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } }
  ]
};

const drawerOpenThanks = {
  ...drawerThanks,
  choices: [
    { label: '放好文具', phrase: '謝謝老師，我放好文具', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄈㄤˋ ㄏㄠˇ ㄨㄣˊ ㄐㄩˋ', image: art('drawer_tidy.svg'), reply: '你開口求助，真勇敢！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 65, y: 68 }, overlay: art('drawer_tidy.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } },
    { label: '關好抽屜', phrase: '謝謝老師，我關好抽屜', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄍㄨㄢ ㄏㄠˇ ㄔㄡ ˙ㄊㄧ', image: art('drawer_closed.svg'), reply: '你勇敢開口，真棒！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 65, y: 68 }, overlay: art('drawer_closed.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } }
  ]
};

const drawerTidyThanks = {
  ...drawerThanks,
  choices: [
    { label: '收好文具', phrase: '謝謝老師，我收好文具', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄕㄡ ㄏㄠˇ ㄨㄣˊ ㄐㄩˋ', image: art('drawer_tidy.svg'), reply: '你開口求助，真勇敢！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 65, y: 68 }, overlay: art('drawer_tidy.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } },
    { label: '回座位', phrase: '謝謝老師，我回座位', zhuyin: 'ㄒㄧㄝˋ ˙ㄒㄧㄝ ㄌㄠˇ ㄕ ㄨㄛˇ ㄏㄨㄟˊ ㄗㄨㄛˋ ㄨㄟˋ', image: art('drawer_tidy.svg'), reply: '你勇敢開口，真棒！', effect: { kind: 'inspect', focus: { x: 40, y: 62 }, actorFinal: { x: 67, y: 68 }, overlay: art('drawer_tidy.svg'), overlayPoint: { x: 40, y: 61 }, keep: true, hideKeys: ['help'] } }
  ]
};

export const TEACHER_HELP_ADVENTURE = {
  id: 'teacher_help', title: '請老師幫忙', theme: 'school', kind: '教室求助', listener: '老師',
  scene: art('classroom.png'), mascot: art('teacher.png'), tileMascot: false,
  requireVoice: true,
  stage: { background: art('classroom.png'), destination: art('child.png'), destinationPoint: { x: 28, y: 70 }, actorStart: { x: 78, y: 68 } },
  intro: '課堂遇到小困難', end: '你會開口求助，真棒！',
  steps: [issueStep, paperHelp, paperThanks],
  branchSteps: { 0: [paperHelp, paperThanks], 1: [drawerHelp, drawerThanks] },
  continuationSteps: { 0: { 0: [paperThanks], 1: [paperThanksFixed] }, 1: { 0: [drawerOpenThanks], 1: [drawerTidyThanks] } }
};

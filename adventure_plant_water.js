// 建立日期：2026-12-12。小兔陪孩子照顧陽台嫩芽並收好澆水工具。
const art = name => `img/plant_water/${name}`;
const plantCard = number => `img/plant/c${String(number).padStart(2, '0')}.webp`;

export const PLANT_WATER_ADVENTURE = {
  id: 'water_plant', title: '幫植物澆水', theme: 'plant', kind: '陽台照顧任務',
  scene: art('garden_dry.png'), mascot: art('bunny.png'),
  stage: { background: art('garden_dry.png') },
  intro: '小兔陪你澆水！', end: '嫩芽喝到水了，真棒！',
  steps: [
    { prompt: '先看哪裡？', zhuyin: 'ㄒㄧㄢ ㄎㄢˋ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '看嫩芽', phrase: '我看嫩芽', zhuyin: 'ㄨㄛˇ ㄎㄢˋ ㄋㄣˋ ㄧㄚˊ', image: plantCard(7), reply: '嫩芽需要喝水，真棒！', effect: { kind: 'inspect', focus: { x: 57, y: 50 }, destination: art('focus_leaves.svg'), destinationPoint: { x: 57, y: 49 }, actorFinal: { x: 39, y: 68 } } },
      { label: '看泥土', phrase: '我看泥土', zhuyin: 'ㄨㄛˇ ㄎㄢˋ ㄋㄧˊ ㄊㄨˇ', image: plantCard(3), reply: '花盆泥土真乾燥，真棒！', effect: { kind: 'inspect', focus: { x: 57, y: 62 }, destination: art('focus_soil.svg'), destinationPoint: { x: 57, y: 61 }, actorFinal: { x: 44, y: 68 } } }
    ] },
    { prompt: '你想怎麼澆水？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄐㄧㄠ ㄕㄨㄟˇ', choices: [
      { label: '澆花盆泥土', phrase: '我澆花盆泥土', zhuyin: 'ㄨㄛˇ ㄐㄧㄠ ㄏㄨㄚ ㄆㄣˊ ㄋㄧˊ ㄊㄨˇ', image: plantCard(5), reply: '水澆進泥土裡了！', effect: { kind: 'carry', sprite: plantCard(5), from: { x: 77, y: 73 }, to: { x: 57, y: 61 }, key: 'plant-water-tool', keep: true, backgroundDuring: art('garden_dry.png'), background: art('garden_watered.png'), actorFinal: { x: 43, y: 70 } } },
      { label: '輕噴葉子', phrase: '我用水噴葉子', zhuyin: 'ㄨㄛˇ ㄩㄥˋ ㄕㄨㄟˇ ㄆㄣ ㄧㄝˋ ˙ㄗ', image: plantCard(6), reply: '葉子沾到水了，真棒！', effect: { kind: 'carry', sprite: plantCard(6), from: { x: 77, y: 73 }, to: { x: 57, y: 52 }, key: 'plant-water-tool', keep: true, backgroundDuring: art('garden_dry.png'), background: art('garden_watered.png'), actorFinal: { x: 43, y: 70 } } }
    ] },
    { prompt: '工具放在哪裡？', zhuyin: 'ㄍㄨㄥ ㄐㄩˋ ㄈㄤˋ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ', choices: [
      { label: '放回花架', phrase: '我把工具放架上', zhuyin: 'ㄨㄛˇ ㄅㄚˇ ㄍㄨㄥ ㄐㄩˋ ㄈㄤˋ ㄐㄧㄚˋ ㄕㄤˋ', image: art('place_shelf.svg'), reply: '工具放回花架了，真棒！', effect: { kind: 'carry', sprite: '$plantWaterTool', from: '$plant-water-tool', to: { x: 86, y: 48 }, key: 'plant-water-tool', keep: true, background: art('garden_watered.png'), actorFinal: { x: 69, y: 69 } } },
      { label: '放在桌邊', phrase: '我把工具放桌邊', zhuyin: 'ㄨㄛˇ ㄅㄚˇ ㄍㄨㄥ ㄐㄩˋ ㄈㄤˋ ㄓㄨㄛ ㄅㄧㄢ', image: art('place_table.svg'), reply: '工具放在桌邊了，真棒！', effect: { kind: 'carry', sprite: '$plantWaterTool', from: '$plant-water-tool', to: { x: 75, y: 75 }, key: 'plant-water-tool', keep: true, background: art('garden_watered.png'), actorFinal: { x: 61, y: 69 } } }
    ] }
  ]
};

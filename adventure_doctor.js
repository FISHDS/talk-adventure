// 同一位病童先說出感受，再接受檢查，最後喝水或休息。
// 建立日期：2026-12-12。
const card = number => `img/hospital/c${String(number).padStart(2, '0')}.webp`;
const doctor = name => `img/doctor/${name}.svg`;

export const DOCTOR_ADVENTURE = {
  id: 'doctor_visit', title: '看醫生', theme: 'hospital', kind: '勇敢看診',
  scene: 'img/hospital/bg.webp', mascot: 'img/hospital/mascot.webp', tileMascot: false,
  stage: { background: 'img/hospital/bg.webp', destination: doctor('patient'), destinationPoint: { x: 69, y: 60 } },
  intro: '小綿羊陪你看醫生！', end: '看診完成，你真勇敢！',
  steps: [
    { prompt: '哪裡覺得難受', zhuyin: 'ㄋㄚˇ ㄌㄧˇ ㄐㄩㄝˊ ˙ㄉㄜ ㄋㄢˊ ㄕㄡˋ', choices: [
      { label: '咳嗽', phrase: '我在咳嗽', zhuyin: 'ㄨㄛˇ ㄗㄞˋ ㄎㄜˊ ㄙㄡˋ', image: doctor('cough'), reply: '咳嗽告訴醫生了，真棒！', effect: { kind: 'reveal', sprite: doctor('cough'), from: { x: 48, y: 51 }, to: { x: 62, y: 55 }, key: 'doctor-symptom', keep: true, focus: { x: 67, y: 55 }, actorFinal: { x: 49, y: 68 } } },
      { label: '流鼻水', phrase: '我流鼻水', zhuyin: 'ㄨㄛˇ ㄌㄧㄡˊ ㄅㄧˊ ㄕㄨㄟˇ', image: doctor('nose_drop'), reply: '鼻水告訴醫生了，真棒！', effect: { kind: 'reveal', sprite: doctor('nose_drop'), from: { x: 48, y: 51 }, to: { x: 69, y: 43 }, key: 'doctor-symptom', keep: true, focus: { x: 67, y: 55 }, actorFinal: { x: 49, y: 68 } } }
    ] },
    { prompt: '想做什麼檢查', zhuyin: 'ㄒㄧㄤˇ ㄗㄨㄛˋ ㄕㄣˊ ˙ㄇㄜ ㄐㄧㄢˇ ㄔㄚˊ', choices: [
      { label: '量體溫', phrase: '請量體溫', zhuyin: 'ㄑㄧㄥˇ ㄌㄧㄤˊ ㄊㄧˇ ㄨㄣ', image: card(5), reply: '體溫量好了，真勇敢！', effect: { kind: 'carry', sprite: card(5), from: { x: 48, y: 63 }, to: { x: 67, y: 55 }, key: 'doctor-check', keep: true, focus: { x: 66, y: 54 }, actorFinal: { x: 49, y: 68 } } },
      { label: '聽心跳', phrase: '請聽心跳', zhuyin: 'ㄑㄧㄥˇ ㄊㄧㄥ ㄒㄧㄣ ㄊㄧㄠˋ', image: card(3), reply: '心跳聽好了，真勇敢！', effect: { kind: 'carry', sprite: card(3), from: { x: 48, y: 63 }, to: { x: 67, y: 63 }, key: 'doctor-check', keep: true, focus: { x: 66, y: 54 }, actorFinal: { x: 49, y: 68 } } }
    ] },
    { prompt: '看完怎麼照顧', zhuyin: 'ㄎㄢˋ ㄨㄢˊ ㄗㄣˇ ˙ㄇㄜ ㄓㄠˋ ㄍㄨˋ', choices: [
      { label: '喝水', phrase: '我想喝水', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄏㄜ ㄕㄨㄟˇ', image: doctor('water'), reply: '喝水好了，真舒服！', effect: { kind: 'inspect', focus: { x: 68, y: 59 }, destination: doctor('patient_drinking'), destinationPoint: { x: 69, y: 60 }, key: 'doctor-check', keep: true, actorFinal: { x: 49, y: 68 } } },
      { label: '休息', phrase: '我想休息', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄒㄧㄡ ㄒㄧˊ', image: doctor('blanket'), reply: '你躺著休息，真安心！', effect: { kind: 'inspect', focus: { x: 68, y: 60 }, destination: doctor('patient_resting'), destinationPoint: { x: 69, y: 60 }, key: 'doctor-check', keep: true, actorFinal: { x: 49, y: 68 } } }
    ] }
  ]
};

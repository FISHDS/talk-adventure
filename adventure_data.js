// 建立日期：2026-12-09。故事使用既有原創角色與圖卡；注音須通過 tools/check_adventures.py。
import { LIBRARY_BORROW_ADVENTURE } from './adventure_library.js';
import { STORE_ADVENTURE } from './adventure_store.js';
import { PARK_ADVENTURES } from './adventure_park.js';
import { MARKET_FRUIT_ADVENTURE } from './adventure_market.js';
import { RAIN_OUTING_ADVENTURE } from './adventure_rain.js';
import { BARBER_ADVENTURES } from './adventure_barber.js';
import { RESTAURANT_ADVENTURES } from './adventure_restaurant.js';
import { SCHOOL_BORROW_ADVENTURE } from './adventure_school.js';
import { RESTROOM_ADVENTURE } from './adventure_restroom.js';
import { ELEVATOR_RIDE_ADVENTURE } from './adventure_elevator.js';
import { DENTIST_ADVENTURES } from './adventure_dentist.js';
import { DISHES_ADVENTURE } from './adventure_dishes.js';
import { BEDTIME_ADVENTURE } from './adventure_bedtime.js';
import { TIDY_ROOM_ADVENTURE } from './adventure_tidy_room.js';
import { LAUNDRY_ADVENTURE } from './adventure_laundry.js';
import { BATH_ADVENTURE } from './adventure_bath.js';
import { DOCTOR_ADVENTURE } from './adventure_doctor.js';
import { PLANT_WATER_ADVENTURE } from './adventure_plant_water.js';
import { RECYCLING_ADVENTURE } from './adventure_recycling.js';
import { FAMILY_SNACK_ADVENTURE } from './adventure_family_snack.js';
import { GRANDMA_CALL_ADVENTURE } from './adventure_grandma_call.js';
import { TEACHER_HELP_ADVENTURE } from './adventure_teacher_help.js';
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
  ,{
    id: 'bus_ride', title: '搭公車', theme: 'transport', kind: '公車小旅程',
    scene: 'img/transport/scene.webp', mascot: 'img/adventure_actions/bus_passenger.webp', tileMascot: false,
    stage: { background: 'img/transport/bg.webp', destination: card('transport', 1), destinationPoint: { x: 74, y: 64 } },
    intro: '小狐狸要搭公車出發！', end: '你帶小狐狸搭車到站了！',
    steps: [
      { prompt: '上車怎麼付錢？', zhuyin: 'ㄕㄤˋ ㄔㄜ ㄗㄣˇ ˙ㄇㄜ ㄈㄨˋ ㄑㄧㄢˊ', choices: [
        { label: '刷卡', phrase: '我要刷卡', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄕㄨㄚ ㄎㄚˇ', image: card('metro', 7), reply: '卡片刷好了，小狐狸上車了！', effect: { kind: 'carry', sprite: card('metro', 7), from: { x: 36, y: 72 }, to: { x: 69, y: 76 }, key: 'fare', keep: true, background: 'img/adventure_actions/bus_interior.webp', hideDestination: true, actorFinal: { x: 61, y: 70 } } },
        { label: '投零錢', phrase: '我要投零錢', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄊㄡˊ ㄌㄧㄥˊ ㄑㄧㄢˊ', image: 'img/adventure_actions/bus_coins.svg', reply: '零錢投好了，小狐狸上車了！', effect: { kind: 'carry', sprite: 'img/adventure_actions/bus_coins.svg', from: { x: 36, y: 72 }, to: { x: 69, y: 76 }, key: 'fare', keep: true, background: 'img/adventure_actions/bus_interior.webp', hideDestination: true, actorFinal: { x: 61, y: 70 } } }
      ] },
      { prompt: '你想怎麼搭車？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄣˇ ˙ㄇㄜ ㄉㄚ ㄔㄜ', choices: [
        { label: '坐椅子', phrase: '我想坐椅子', zhuyin: 'ㄨㄛˇ ㄒㄧㄤˇ ㄗㄨㄛˋ ㄧˇ ˙ㄗ', image: card('home', 5), reply: '小狐狸坐穩了，準備出發！', effect: { kind: 'inspect', focus: { x: 33, y: 69 }, actorFinal: { x: 27, y: 69 } } },
        { label: '扶扶手', phrase: '我要扶扶手', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄈㄨˊ ㄈㄨˊ ˙ㄕㄡ', image: card('elevator', 6), reply: '小狐狸扶好扶手，站穩了！', effect: { kind: 'inspect', focus: { x: 76, y: 69 }, actorFinal: { x: 68, y: 69 } } }
      ] },
      { prompt: '你想在哪裡下車？', zhuyin: 'ㄋㄧˇ ㄒㄧㄤˇ ㄗㄞˋ ㄋㄚˇ ㄌㄧˇ ㄒㄧㄚˋ ㄔㄜ', choices: [
        { label: '公園', phrase: '我要在公園下車', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄗㄞˋ ㄍㄨㄥ ㄩㄢˊ ㄒㄧㄚˋ ㄔㄜ', image: 'img/park/scene.webp', reply: '公園到了，小狐狸下車了！', effect: { kind: 'leave', focus: { x: 45, y: 69 }, actorFinal: { x: 24, y: 43 }, background: 'img/adventure_actions/bus_park.webp', destination: card('transport', 1), hideDestination: false } },
        { label: '圖書館', phrase: '我要在圖書館下車', zhuyin: 'ㄨㄛˇ ㄧㄠˋ ㄗㄞˋ ㄊㄨˊ ㄕㄨ ㄍㄨㄢˇ ㄒㄧㄚˋ ㄔㄜ', image: 'img/library/scene.webp', reply: '圖書館到了，小狐狸下車了！', effect: { kind: 'leave', focus: { x: 45, y: 69 }, actorFinal: { x: 24, y: 43 }, background: 'img/adventure_actions/bus_library.webp', destination: card('transport', 1), hideDestination: false } }
      ] }
    ]
  },
  LIBRARY_BORROW_ADVENTURE,
  STORE_ADVENTURE,
  ...PARK_ADVENTURES,
  MARKET_FRUIT_ADVENTURE,
  RAIN_OUTING_ADVENTURE,
  ...BARBER_ADVENTURES,
  ...RESTAURANT_ADVENTURES,
  SCHOOL_BORROW_ADVENTURE,
  RESTROOM_ADVENTURE,
  ELEVATOR_RIDE_ADVENTURE,
  ...DENTIST_ADVENTURES,
  DISHES_ADVENTURE,
  BEDTIME_ADVENTURE,
  TIDY_ROOM_ADVENTURE,
  LAUNDRY_ADVENTURE,
  BATH_ADVENTURE,
  DOCTOR_ADVENTURE,
  PLANT_WATER_ADVENTURE,
  RECYCLING_ADVENTURE,
  FAMILY_SNACK_ADVENTURE,
  GRANDMA_CALL_ADVENTURE,
  TEACHER_HELP_ADVENTURE
];

export function getAdventureStep(mission, state, index = state.step) {
  if (index === 0) return mission.steps[0];
  const continuation = mission.continuationSteps?.[state.choices?.[0]]?.[state.choices?.[1]];
  if (index > 1 && continuation?.[index - 2]) return continuation[index - 2];
  const branch = mission.branchSteps?.[state.choices?.[0]];
  return branch?.[index - 1] || mission.steps[index];
}

export function resolveAdventureEffect(mission, state, effect) {
  if (!effect) return null;
  const resolved = { ...effect };
  if (effect.sprite === '$firstToy') resolved.sprite = mission.steps[0].choices[state.choices[0]].image;
  if (mission.id === 'water_plant' && effect.sprite === '$plantWaterTool') {
    resolved.sprite = mission.steps[1].choices[state.choices[1]].effect.sprite;
  }
  if (mission.id === 'laundry_day' && effect.sprite === '$laundryFolded') {
    resolved.sprite = `img/adventure_actions/laundry_folded_${state.choices[0] === 0 ? 'red' : 'navy'}.png`;
  }
  if (mission.id === 'recycling_day' && effect.sprite === '$recycling-item') {
    resolved.sprite = mission.steps[0].choices[state.choices[0]].effect.sprite;
  }
  if (mission.id === 'recycling_day' && effect.background === '$recycling-destination') {
    resolved.background = state.choices[0] === 0 ? 'img/recycling/bg_sort.webp' : 'img/recycling/bg_handoff.webp';
  }
  if (effect.destination === '$previousDestination') {
    resolved.destination = mission.steps[state.step - 1].choices[state.choices[state.step - 1]].effect.destination;
  }
  if (mission.id === 'elevator_ride' && effect.destination === '$elevatorDirection') {
    resolved.destination = `img/adventure_actions/elevator_${state.choices[0] === 1 ? 'down' : 'up'}.svg`;
  }
  if (mission.id === 'elevator_ride' && effect.background === '$elevatorOpen') {
    resolved.background = `img/adventure_actions/elevator_open_${state.choices[0] === 1 ? 'down' : 'up'}.png`;
  }
  if (typeof effect.from === 'string' && effect.from.startsWith('$')) {
    const previous = [...state.completedEffects].reverse().find(item => item.key === effect.from.slice(1));
    if (!previous) throw new Error(`找不到先前物品：${effect.from}`);
    resolved.from = previous.to;
  }
  return resolved;
}

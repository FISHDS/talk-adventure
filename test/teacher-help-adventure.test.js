// 建立日期：2026-12-13。檢查向老師求助的分支內容、錄音門檻與離線素材。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, getAdventureStep } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const mission = ADVENTURES.find(item => item.id === 'teacher_help');
const zhuyinCount = value => value.split(' ').length;
const hanCount = value => [...value].filter(char => /[㐀-鿿]/.test(char)).length;

test('求助冒險有兩條符合幼兒生活的三步路線', () => {
  assert.ok(mission, '冒險清單包含請老師幫忙');
  assert.equal(mission.requireVoice, true, '每一步都要錄到有聲音');
  assert.equal(mission.steps.length, 3);
  for (const route of [0, 1]) for (const help of [0, 1]) {
    const steps = [0, 1, 2].map(index => getAdventureStep(mission, { step: index, choices: [route, help] }));
    assert.ok(steps.every(step => step.choices.length === 2));
    assert.deepEqual(steps.map(step => step.choices.map(choice => choice.phrase)), route === 0
      ? [['我的畫紙破了', '我的抽屜卡住'], ['請老師給我新紙', '請老師幫忙貼好'], ['謝謝老師，我接著畫', '謝謝老師，我收好畫紙']]
      : help === 0
        ? [['我的畫紙破了', '我的抽屜卡住'], ['請老師拉開抽屜', '請老師陪我整理'], ['謝謝老師，我放好文具', '謝謝老師，我關好抽屜']]
        : [['我的畫紙破了', '我的抽屜卡住'], ['請老師拉開抽屜', '請老師陪我整理'], ['謝謝老師，我收好文具', '謝謝老師，我回座位']]);
    for (const step of steps) {
      assert.equal(step.zhuyin.split(' ').length, hanCount(step.prompt), `注音組數：${step.prompt}`);
      for (const choice of step.choices) {
        assert.ok(choice.effect, `${choice.phrase}有老師或孩子的場景結果`);
        assert.ok(existsSync(resolve(root, choice.image)), choice.image);
        assert.equal(zhuyinCount(choice.zhuyin), hanCount(choice.phrase), `注音組數：${choice.phrase}`);
      }
    }
  }
  const spokenStrings = [mission.intro, mission.end, ...[0, 1].flatMap(route => [0, 1].flatMap(help => [0, 1, 2].flatMap(index => {
    const step = getAdventureStep(mission, { step: index, choices: [route, help] });
    return [step.prompt, ...step.choices.map(choice => choice.phrase)];
  })))];
  for (const phrase of spokenStrings) {
    assert.ok(hanCount(phrase) >= 3 && hanCount(phrase) <= 10, `${phrase}字數在三到十字`);
    assert.ok(!/[一不錯]/.test(phrase), `${phrase}避開禁字與否定回饋`);
  }
});

test('各路線四種交叉選擇都留下自己的求助成果', async () => {
  const { adventureStageHtml } = await import('../adventure_scene.js');
  for (const route of [0, 1]) for (const help of [0, 1]) for (const thanks of [0, 1]) {
    const choices = [route, help, thanks];
    const effects = choices.map((choice, step) => getAdventureStep(mission, { step, choices }).choices[choice].effect);
    const html = adventureStageHtml(mission, { phase: 'done', step: 3, choices, completedEffects: effects, selected: null }, value => value);
    const routeResult = getAdventureStep(mission, { step: 2, choices }).choices[thanks];
    assert.ok(html.includes(`src="${routeResult.effect.overlay}"`), '最後畫面保留所選協助後的成果');
    assert.ok(!html.includes('teacher_help_paper_torn.svg') && !html.includes('teacher_help_drawer.svg'), '舊困難已由老師處理');
  }
});

test('選擇後要錄到聲音才會讓老師幫忙', async () => {
  const { createAdventure } = await import('../adventure.js');
  let view;
  let actions = 0;
  const makeGame = spoken => createAdventure({ mission, speak: async () => {}, save: async () => {},
    act: async () => { actions++; }, capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['sample']), heard: '', spoke: spoken, ms: spoken ? 800 : 0 }) }),
    onChange: value => { view = value; } });
  const silent = makeGame(false);
  await silent.start(); await silent.choose(0); await silent.record(); await silent.stop();
  assert.equal(view.phase, 'speak', '無聲錄音仍停在原來步驟');
  assert.equal(actions, 0, '沒有聲音時老師不行動');
  silent.cancel();

  const voiced = makeGame(true);
  await voiced.start(); await voiced.choose(0);
  assert.equal(actions, 0, '選項不會直接讓老師幫忙');
  await voiced.record(); await voiced.stop();
  assert.equal(actions, 1, '錄到聲音後老師才靠近並提供協助');
  assert.equal(view.phase, 'result');
});

test('新人物、教室和無字圖卡都在離線清單', () => {
  const worker = readFileSync(resolve(root, 'sw.js'), 'utf8');
  for (const path of ['adventure_teacher_help.js', 'img/adventure_actions/teacher_help_classroom.png', 'img/adventure_actions/teacher_help_teacher.png', 'img/adventure_actions/teacher_help_child.png',
    'img/adventure_actions/teacher_help_paper_torn.svg', 'img/adventure_actions/teacher_help_new_paper.svg', 'img/adventure_actions/teacher_help_paper_fixed.svg', 'img/adventure_actions/teacher_help_picture.svg',
    'img/adventure_actions/teacher_help_drawer.svg', 'img/adventure_actions/teacher_help_drawer_open.svg', 'img/adventure_actions/teacher_help_drawer_tidy.svg',
    'img/adventure_actions/teacher_help_drawer_closed.svg', 'img/adventure_actions/teacher_help_picture_fixed.svg']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
    assert.ok(existsSync(resolve(root, path)), `缺少 ${path}`);
  }
});

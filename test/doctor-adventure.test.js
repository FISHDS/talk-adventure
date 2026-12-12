// 建立日期：2026-12-12。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';
import { createAdventure } from '../adventure.js';

const mission = ADVENTURES.find(item => item.id === 'doctor_visit');
const file = path => resolve(import.meta.dirname, '..', path);

test('看醫生有三步雙選，場景成果會保留並呈現分支', () => {
  assert.ok(mission);
  assert.equal(mission.title, '看醫生');
  assert.equal(mission.steps.length, 3);
  assert.equal(mission.stage.background, 'img/hospital/bg.webp');
  assert.equal(mission.stage.destination, 'img/doctor/patient.svg', '同一位病童從開場留到結尾');
  assert.ok(!/[一不]/.test(`${mission.intro}${mission.end}`));
  for (const step of mission.steps) {
    assert.equal(step.choices.length, 2);
    for (const phrase of [step.prompt, ...step.choices.map(item => item.phrase)]) {
      const count = [...phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(count >= 3 && count <= 10, phrase);
      assert.ok(!/[一不]/.test(phrase), phrase);
    }
    for (const choice of step.choices) {
      assert.ok(!/錯|不對/.test(choice.reply));
      assert.ok(!/[一不]/.test(`${choice.label}${choice.reply}`));
      assert.ok(choice.effect);
      assert.ok(existsSync(file(choice.image)), choice.image);
      if (choice.effect.sprite) assert.ok(existsSync(file(choice.effect.sprite)), choice.effect.sprite);
      if (choice.effect.destination) assert.ok(existsSync(file(choice.effect.destination)), choice.effect.destination);
    }
  }
  assert.deepEqual(mission.steps[0].choices.map(choice => choice.effect.sprite), ['img/doctor/cough.svg', 'img/doctor/nose_drop.svg']);
  assert.deepEqual(mission.steps[1].choices.map(choice => choice.effect.sprite), ['img/hospital/c05.webp', 'img/hospital/c03.webp']);
  assert.equal(mission.steps[2].choices[0].effect.destination, 'img/doctor/patient_drinking.svg');
  assert.equal(mission.steps[2].choices[1].effect.destination, 'img/doctor/patient_resting.svg');
  assert.ok(mission.steps.every(step => step.choices.every(choice => choice.effect.keep)));
  assert.ok(!JSON.stringify(mission).includes('img/hospital/c07.webp'));
  assert.ok(!JSON.stringify(mission).includes('img/hospital/c08.webp'));
});

test('看診資料和醫院圖卡有加入離線快取', () => {
  const worker = readFileSync(file('sw.js'), 'utf8');
  assert.ok(worker.includes("'adventure_doctor.js'"));
  for (const path of ['img/doctor/patient.svg', 'img/doctor/patient_drinking.svg', 'img/doctor/patient_resting.svg', 'img/doctor/cough.svg', 'img/doctor/nose_drop.svg', 'img/doctor/water.svg', 'img/doctor/blanket.svg']) {
    assert.ok(worker.includes(`'${path}'`), `離線快取清單缺少 ${path}`);
  }
  for (const path of ['img/hospital/bg.webp', 'img/hospital/mascot.webp', 'img/doctor/patient.svg', 'img/doctor/patient_drinking.svg', 'img/doctor/patient_resting.svg', 'img/doctor/cough.svg', 'img/doctor/nose_drop.svg', 'img/doctor/water.svg', 'img/doctor/blanket.svg', ...mission.steps.flatMap(step => step.choices.flatMap(choice => [choice.image, choice.effect.sprite, choice.effect.overlay, choice.effect.destination].filter(Boolean)))]) {
    assert.ok(existsSync(file(path)), path);
  }
});

test('病童喝水與休息姿勢保留同一角色的頭髮、膚色與上衣', () => {
  const base = readFileSync(file('img/doctor/patient.svg'), 'utf8');
  for (const path of ['img/doctor/patient_drinking.svg', 'img/doctor/patient_resting.svg']) {
    const pose = readFileSync(file(path), 'utf8');
    for (const color of ['#493d42', '#ffd3ad', '#49a8c1']) assert.ok(pose.includes(color), `${path} 沿用角色顏色 ${color}`);
  }
  for (const color of ['#493d42', '#ffd3ad', '#49a8c1']) assert.ok(base.includes(color));
});

test('看醫生遇到無聲錄音或亂點，不能直接跳到下一步', async () => {
  const saved = [];
  const game = createAdventure({ mission, speak: async () => {},
    capture: async () => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['靜音']), heard: '', spoke: false, ms: 1100 }) }),
    save: async row => saved.push(row), onChange() {} });
  await game.start();
  await game.choose(0);
  await game.choose(1);
  await game.next();
  assert.equal(game.state.step, 0);
  assert.equal(game.state.selected, 0);
  await game.record();
  await game.stop();
  assert.equal(game.state.phase, 'speak');
  assert.equal(game.state.quietRetry, true);
  await game.next();
  assert.equal(game.state.step, 0);
  assert.equal(saved.length, 0);
});


import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const mission = ADVENTURES.find(item => item.id === 'dentist_checkup');
const file = path => resolve(import.meta.dirname, '..', path);

test('看牙醫關卡有三次連貫選擇並留下實際檢查成果', () => {
  assert.ok(mission, '新增看牙醫關卡');
  assert.equal(mission.title, '看牙醫');
  assert.equal(mission.steps.length, 3);
  assert.equal(mission.stage.background, 'img/dentist/bg.webp');
  for (const [stepIndex, step] of mission.steps.entries()) {
    const promptLength = [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(promptLength >= 3 && promptLength <= 10, step.prompt);
    assert.ok(!/[一不]/.test(step.prompt), step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptLength, step.prompt);
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      const phraseLength = [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(phraseLength >= 3 && phraseLength <= 10, choice.phrase);
      assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, phraseLength, choice.phrase);
      assert.ok(!/錯|不對/.test(choice.reply));
      assert.ok(choice.effect, choice.phrase);
    }
    if (stepIndex === 0) {
      assert.deepEqual(new Set(step.choices.map(item => item.effect.destination)), new Set([
        'img/adventure_actions/dentist_child_seated.png', 'img/adventure_actions/dentist_child_bib.png'
      ]));
    }
    if (stepIndex === 1) {
      assert.equal(step.choices[0].effect.kind, 'inspect', '牙醫用手上原有牙鏡檢查，不再多放一支鏡子');
      assert.equal(step.choices[0].effect.sprite, undefined);
      assert.ok(step.choices[0].effect.actorFinal.x > 62 && step.choices[0].effect.actorFinal.x < 68, '牙醫走到孩子嘴邊檢查');
      assert.equal(step.choices[1].effect.sprite, 'img/adventure_actions/dentist_exam_light.png');
      assert.equal(step.choices[1].effect.kind, 'carry');
      assert.equal(step.choices[1].effect.keep, true);
    }
    if (stepIndex === 2) {
      assert.deepEqual(new Set(step.choices.map(item => item.effect.destination)), new Set([
        'img/dentist/c12.webp', 'img/dentist/c11.webp'
      ]));
      assert.ok(step.choices.every(item => item.effect.keep || item.effect.destination));
    }
    for (const choice of step.choices) {
      assert.ok(existsSync(file(choice.image)), choice.image);
      if (choice.effect.sprite) assert.ok(existsSync(file(choice.effect.sprite)), choice.effect.sprite);
      if (choice.effect.destination) assert.ok(existsSync(file(choice.effect.destination)), choice.effect.destination);
    }
  }
  assert.match(mission.end, /檢查完成|牙齒/);
});

test('牙醫新圖卡由服務工作者離線保存', () => {
  const worker = readFileSync(file('sw.js'), 'utf8');
  assert.ok(worker.includes("'adventure_dentist.js'"));
  for (const name of ['dentist_child_seated.png', 'dentist_child_bib.png', 'dentist_exam_light.png', 'dentist_mirror_doctor.png']) {
    assert.ok(worker.includes(`'img/adventure_actions/${name}'`), `離線清單缺少 ${name}`);
    assert.ok(existsSync(file(`img/adventure_actions/${name}`)), `缺少 ${name}`);
  }
});

test('看牙醫關卡加入後保留原有十二關', () => {
  const existing = [
    'find_bottle', 'borrow_toy', 'pack_bag', 'breakfast_shop', 'bus_ride', 'library_borrow',
    'store_run', 'park_play', 'market_fruit', 'rain_outing', 'barber_shop', 'restaurant_order'
  ];
  for (const id of [...existing, 'dentist_checkup']) assert.ok(ADVENTURES.some(item => item.id === id), `缺少任務 ${id}`);
  assert.equal(new Set(ADVENTURES.map(item => item.id)).size, ADVENTURES.length, '新增關卡不重複代號');
});

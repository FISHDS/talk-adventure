// 建立日期：2026-12-13。檢查邀家人吃點心的選擇、錄音門檻與離線素材。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');

test('邀家人吃點心三步各有兩個選擇，家中分享流程完整', async () => {
  const mission = ADVENTURES.find(item => item.id === 'family_snack');
  assert.ok(mission, '新生活冒險清單包含邀家人吃點心');
  assert.equal(mission.requireVoice, true, '需要真實有聲錄音才完成每一步');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.steps.every(step => step.choices.length === 2));
  assert.deepEqual(mission.steps.map(step => step.choices.map(choice => choice.phrase)), [
    ['我想吃香蕉', '我想吃餅乾'],
    ['請幫我倒水', '請幫我倒牛奶'],
    ['請陪我吃點心', '請坐我旁邊']
  ]);
  assert.ok(!/便利商店|早餐店|餐廳|買東西|點餐/.test(mission.intro + mission.end));
  assert.ok(/家人陪你/.test(mission.end), '完成時鼓勵家人陪伴分享');

  for (const sentence of [mission.intro, mission.end, ...mission.steps.flatMap(step => [step.prompt, ...step.choices.flatMap(choice => [choice.phrase, choice.reply])])]) {
    const count = [...sentence].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(count >= 3 && count <= 10, `${sentence} 字數應為三至十字`);
    assert.ok(!/[一不]/.test(sentence), `${sentence} 避開指定字`);
    assert.ok(!/錯|不對/.test(sentence), `${sentence} 只使用鼓勵語氣`);
  }
  for (const step of mission.steps) {
    assert.equal(step.zhuyin.split(' ').length, [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length, step.prompt);
    for (const choice of step.choices) {
      assert.equal(choice.zhuyin.split(' ').length, [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length, choice.phrase);
      assert.ok(existsSync(resolve(root, choice.image)), choice.image);
      assert.ok(choice.effect, `${choice.phrase} 有場景動作`);
    }
  }

  const { createAdventure } = await import('../adventure.js');
  let view;
  let actions = 0;
  const capture = spoken => ({ stop() {}, done: Promise.resolve({ audio: new Blob(['sound']), heard: '', spoke: spoken, ms: spoken ? 800 : 0 }) });
  const game = createAdventure({ mission, speak: async () => {}, save: async () => {}, act: async () => { actions++; },
    capture: async () => capture(false), onChange: value => { view = value; } });
  await game.start();
  await game.choose(0);
  await game.record();
  await game.stop();
  assert.equal(view.phase, 'speak', '無聲錄音留在原步驟');
  assert.equal(actions, 0, '無聲時角色不行動');
  game.cancel();

  const voiceGame = createAdventure({ mission, speak: async () => {}, save: async () => {}, act: async () => { actions++; },
    capture: async () => capture(true), onChange: value => { view = value; } });
  await voiceGame.start();
  await voiceGame.choose(0);
  assert.equal(actions, 0, '選擇後角色仍等待錄音');
  await voiceGame.record();
  await voiceGame.stop();
  assert.equal(actions, 1, '有聲後角色才行動');
  assert.equal(view.phase, 'result');
});

test('家庭點心冒險的插圖、資料檔列入離線快取', () => {
  const worker = readFileSync(resolve(root, 'sw.js'), 'utf8');
  for (const path of ['adventure_family_snack.js', 'img/family_snack/scene.webp', 'img/family_snack/scene_water.webp', 'img/family_snack/scene_milk.webp', 'img/family_snack/caregiver.webp', 'img/family_snack/caregiver_seated.webp', 'img/family_snack/banana.webp', 'img/family_snack/crackers.webp', 'img/family_snack/water.svg', 'img/family_snack/milk.svg']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
    assert.ok(existsSync(resolve(root, path)), `缺少檔案 ${path}`);
  }
});

test('香蕉或餅乾搭水或牛奶時，兩種邀請都保留完整餐桌成果', async () => {
  const mission = ADVENTURES.find(item => item.id === 'family_snack');
  const { adventureStageHtml } = await import('../adventure_scene.js');
  for (let snack = 0; snack < 2; snack++) {
    for (let drink = 0; drink < 2; drink++) {
      for (let invitation = 0; invitation < 2; invitation++) {
        const choices = [snack, drink, invitation];
        const completedEffects = choices.map((choice, step) => mission.steps[step].choices[choice].effect);
        const state = { phase: 'done', step: 3, selected: null, choices, completedEffects };
        const html = adventureStageHtml(mission, state, value => value);
        assert.ok(html.includes(`src="${mission.steps[0].choices[snack].image}"`), '保留孩子選的點心');
        assert.ok(html.includes(`src="${mission.steps[1].choices[drink].effect.background}"`), '保留倒入杯中的正確飲料');
        assert.ok(html.includes(`src="${mission.steps[2].choices[invitation].effect.actorImage}"`), '家人以坐姿完成任一邀請');
        assert.ok(html.includes('data-mission="family_snack"'));
      }
    }
  }
});

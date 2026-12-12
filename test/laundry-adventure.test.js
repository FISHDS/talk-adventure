// 洗衣服生活冒險測試
// 建立日期：2026-12-12。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES, resolveAdventureEffect } from '../adventure_data.js';

test('洗衣服三步先選再說，角色才行動並留下衣物成果', () => {
  const mission = ADVENTURES.find(item => item.id === 'laundry_day');
  assert.ok(mission);
  assert.equal(mission.title, '洗衣服');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.scene.endsWith('/laundry/scene.webp'));
  assert.ok(mission.mascot.endsWith('/laundry/mascot.webp'));
  const phrases = [
    ['我拿紅色衣服', '我拿長褲'],
    ['我用洗衣機洗', '我用手洗衣服'],
    ['我把衣服晾好', '我把衣服摺好']
  ];
  for (const [stepIndex, step] of mission.steps.entries()) {
    assert.equal(step.choices.length, 2);
    assert.equal(step.zhuyin.split(' ').length, [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length, step.prompt);
    assert.ok(!/[一不]/.test(step.prompt), step.prompt);
    for (const [choiceIndex, choice] of step.choices.entries()) {
      assert.equal(choice.phrase, phrases[stepIndex][choiceIndex]);
      for (const text of [choice.phrase, choice.reply]) {
        const count = [...text].filter(char => /[㐀-鿿]/.test(char)).length;
        assert.ok(count >= 3 && count <= 10, text);
        if (text === choice.phrase) assert.equal(choice.zhuyin.split(' ').length, count, text);
      }
      assert.ok(!/[一不]/.test(choice.phrase + choice.reply), `${choice.phrase} ${choice.reply}`);
      assert.ok(!/錯|不對/.test(choice.reply));
      assert.equal(choice.effect.kind, 'carry');
      assert.equal(choice.effect.keep, true);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      const resolvedSprite = choice.effect.sprite.replace('$firstToy', 'img/laundry/c05.webp')
        .replace('$laundryFolded', 'img/adventure_actions/laundry_folded_red.png');
      assert.ok(existsSync(resolve(import.meta.dirname, '..', resolvedSprite)), choice.effect.sprite);
    }
  }
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.key === 'laundry-clothes'));
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.from.x === 14 && choice.effect.from.y === 29), '從左上洗衣籃拿衣服');
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.to.x === 67 && choice.effect.to.y === 59), '把衣服拿到小熊手邊');
  assert.ok(mission.steps[1].choices.every(choice => choice.effect.key === 'laundry-clothes'));
  for (const [choiceIndex, foldedSprite] of [[0, 'img/adventure_actions/laundry_folded_red.png'], [1, 'img/adventure_actions/laundry_folded_navy.png']]) {
    const chosen = mission.steps[0].choices[choiceIndex];
    const handwash = resolveAdventureEffect(mission, { choices: [choiceIndex], step: 1, completedEffects: [{ ...chosen.effect }] }, mission.steps[1].choices[1].effect);
    assert.equal(handwash.sprite, chosen.image, '手洗時沿用第一步挑選的衣物');
    assert.ok(handwash.destination.endsWith('laundry_basin.png'), '手洗會出現洗衣盆');
    assert.deepEqual(handwash.from, chosen.effect.to, '小熊從先前的位置拿起衣物');
    const finish = resolveAdventureEffect(mission, { choices: [choiceIndex, 1], step: 2, completedEffects: [handwash] }, mission.steps[2].choices[1].effect);
    assert.equal(finish.sprite, foldedSprite, '摺衣後依第一步保留同一件紅衣或長褲');
    assert.equal(finish.destination, handwash.destination, '手洗盆持續留在畫面');
    assert.deepEqual(finish.from, handwash.to, '從洗衣盆拿起衣物');
    assert.ok(existsSync(resolve(import.meta.dirname, '..', finish.sprite)), finish.sprite);
  }
  assert.ok(mission.end.includes('整理好了'));
});

test('洗衣關卡程式與圖卡加入離線清單', async () => {
  const worker = await (await import('node:fs/promises')).readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  assert.match(worker, /adventure_laundry\.js/);
  assert.match(worker, /'laundry'/, '衣物主題圖卡已列入離線素材清單');
  for (const asset of ['laundry_basin.png', 'laundry_folded_red.png', 'laundry_folded_navy.png']) assert.ok(worker.includes(asset), asset);
});

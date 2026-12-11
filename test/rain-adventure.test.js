// 下雨天出門冒險測試
// 建立日期：2026-12-11。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

test('下雨天出門三次選擇都要開口後才行動，雨具留在畫面且路線一致', () => {
  const mission = ADVENTURES.find(item => item.id === 'rain_outing');
  assert.ok(mission, '要有下雨天出門關卡');
  assert.equal(mission.title, '下雨天出門');
  assert.equal(mission.steps.length, 3);
  assert.ok(mission.stage.background.endsWith('/rain_entryway.webp'));
  assert.ok(mission.stage.destination.endsWith('/rain_mat.webp'));
  assert.ok(mission.mascot.endsWith('/rain_child.webp'));

  for (const [stepIndex, step] of mission.steps.entries()) {
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      const characters = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
      assert.ok(characters >= 3 && characters <= 10, choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, characters, choice.phrase);
      assert.ok(!/[一不]/.test(step.prompt + choice.phrase), step.prompt + choice.phrase);
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      assert.ok(choice.effect, choice.phrase);
      assert.equal(choice.effect.keep, true, choice.phrase);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      if (stepIndex === 0) assert.ok(['carry', 'inspect'].includes(choice.effect.kind), choice.phrase);
      else if (stepIndex === 1) assert.equal(choice.effect.kind, 'carry', choice.phrase);
      else assert.equal(choice.effect.kind, 'leave', choice.phrase);
      if (choice.effect.sprite) assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.sprite)), choice.effect.sprite);
    }
  }

  const exits = mission.steps[2].choices.map(choice => choice.effect);
  assert.notEqual(exits[0].background, exits[1].background, '兩條路要進入各自清楚的路線場景');
  assert.ok(exits[0].background.endsWith('/rain_arcade.webp'));
  assert.ok(exits[1].background.endsWith('/rain_sidewalk.webp'));
  assert.ok(exits.every(effect => existsSync(resolve(import.meta.dirname, '..', effect.background))));
  assert.notEqual(exits[0].actorFinal.x, exits[1].actorFinal.x, '騎樓與人行道要走向不同位置');
  assert.equal(mission.steps[0].choices[0].effect.sprite, 'img/adventure_actions/rain_umbrella.webp');
  assert.equal(mission.steps[0].choices[1].effect.kind, 'inspect', '選雨衣後由角色實際穿上');
  assert.match(mission.end, /雨具準備好|平安出門/);
});

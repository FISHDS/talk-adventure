import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';
import { adventureStageHtml } from '../adventure_scene.js';
import { createAdventure } from '../adventure.js';

const mission = () => ADVENTURES.find(item => item.id === 'park_play');

test('公園關卡三次選擇皆有短句、原創圖卡與鼓勵回饋', () => {
  const park = mission();
  assert.ok(park, '要有公園一起玩關卡');
  assert.equal(park.steps.length, 3);
  assert.equal(park.scene, 'img/park/scene.webp');
  assert.equal(park.mascot, 'img/adventure_actions/park_squirrel_empty.png');
  assert.ok(existsSync(resolve(import.meta.dirname, '..', park.mascot)), '公園角色要空手，不能一直抱著球');
  assert.equal(park.stage.background, 'img/park/bg.webp');
  assert.equal(park.tileMascot, false, '背景已有吉祥物時，關卡卡片不要再疊一隻');
  assert.equal(park.stage.destination, undefined, '公園場景已有遊具，不需要再疊沙坑圖卡');
  for (const [index, step] of park.steps.entries()) {
    assert.equal(step.choices.length, 2);
    for (const choice of step.choices) {
      const chars = [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(chars >= 3 && chars <= 10, choice.phrase);
      assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, chars, choice.phrase);
      assert.ok(!/[錯不對]/.test(choice.reply), choice.reply);
      assert.ok(choice.reply.startsWith('你') || choice.reply.startsWith('大家'), choice.reply);
      if (index === 0) {
        assert.equal(choice.effect.kind, 'inspect', choice.phrase);
        assert.ok(choice.effect.background, choice.phrase);
        assert.equal(choice.effect.sprite, undefined, '背景已有遊具時不可再疊同張遊具圖卡');
      } else {
        assert.equal(choice.effect.kind, 'carry', choice.phrase);
        assert.equal(choice.effect.sprite, choice.image, choice.phrase);
        assert.equal(choice.effect.keep, true, choice.phrase);
      }
      assert.equal(choice.effect.key, `park-${index}`);
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
    }
  }
});

test('選擇圖片與句子會留在場景，活動地點依首選改變', () => {
  const park = mission();
  assert.ok(park, '要有公園一起玩關卡');
  const selected = [park.steps[0].choices[1], park.steps[1].choices[0], park.steps[2].choices[1]];
  const state = { phase: 'result', step: 2, selected: 1, choices: [1, 0, 1], completedEffects: selected.map(item => item.effect) };
  const html = adventureStageHtml(park, state, String);
  assert.ok(html.includes('park_swing.png'));
  assert.ok(!html.includes('class="action-destination"'));
  assert.equal((html.match(/class="action-placed"/g) || []).length, 2);
  assert.ok(!html.includes('class="action-placed" src="img/park/c02.webp"'));
  assert.ok(html.includes('img/park/c06.webp'));
  assert.ok(html.includes('img/park/c13.webp'));
  assert.ok(html.includes('data-key="park-2"'), '朋友圖要能放大呈現並留下互動成果');
  assert.ok(html.includes('img/adventure_actions/park_squirrel_empty.png'));
  const styles = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.ok(styles.includes('.action-stage[data-mission="park_play"] .action-placed[data-key="park-2"]'), '朋友要以大圖留在場景');
  assert.ok(styles.includes('.action-stage[data-mission="park_play"] .action-placed[data-key="park-1"]'), '球和風箏要放大顯示');
  for (const choice of park.steps[1].choices) {
    assert.equal(choice.effect.to.x, 84, choice.label);
    assert.equal(choice.effect.actorFinal.x, 56, choice.label);
    assert.ok(choice.effect.actorFinal.x + 13.5 < choice.effect.to.x - 10, `${choice.label}不可擋住松鼠`);
  }
});

test('公園選圖後未錄音不能演出，錄音完成才保存選擇並執行動作', async () => {
  const park = mission();
  assert.ok(park, '要有公園一起玩關卡');
  const events = [];
  let finishCapture;
  const game = createAdventure({ mission: park, speak: async () => {},
    capture: async () => ({ stop() { events.push('stop'); finishCapture({ audio: { size: 1 }, heard: '聲音', ms: 800 }); },
      done: new Promise(resolveDone => { finishCapture = resolveDone; }) }),
    save: async () => events.push('save'), act: async () => events.push('act'), onChange: state => events.push(state.phase) });
  await game.start();
  await game.choose(1);
  assert.equal(events.includes('act'), false);
  await game.record();
  await game.stop();
  assert.ok(events.indexOf('save') < events.indexOf('act'));
  assert.equal(game.state.phase, 'result');
  assert.deepEqual(game.state.choices, [1]);
  assert.equal(game.state.completedEffects[0].background, 'img/adventure_actions/park_swing.png');
});

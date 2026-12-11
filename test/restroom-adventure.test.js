// 上廁所與洗手生活冒險測試
// 建立日期：2026-12-11。
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

test('新增上廁所與洗手關，保留原有十一關並提供三步隱私安全流程', () => {
  assert.ok(ADVENTURES.length >= 12, '需要保留原有關卡並新增此關');
  for (const id of ['find_bottle', 'borrow_toy', 'pack_bag', 'breakfast_shop', 'bus_ride', 'library_borrow', 'store_run', 'park_play', 'market_fruit', 'rain_outing', 'barber_shop']) {
    assert.ok(ADVENTURES.some(item => item.id === id), `原有關卡需保留：${id}`);
  }
  const mission = ADVENTURES.find(item => item.id === 'restroom_hygiene');
  assert.ok(mission, '要加入獨立新關卡');
  assert.equal(mission.title, '上廁所與洗手');
  assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.stage.background)));
  assert.equal(mission.stage.deferDestination, true);
  assert.equal(mission.steps.length, 3);
  assert.ok(!/[一不]/.test(mission.intro + mission.end));
  for (const value of [mission.intro, mission.end]) assert.ok((value.match(/[㐀-鿿]/g) || []).length >= 3 && (value.match(/[㐀-鿿]/g) || []).length <= 10, value);
  assert.equal(mission.steps[0].choices[1].phrase, '請陪我去廁所');
  assert.equal(mission.steps[1].choices[0].phrase, '我按沖水鈕');
  assert.equal(mission.steps[1].choices[1].phrase, '我拉沖水把手');
  assert.equal(mission.steps[2].choices[0].phrase, '我用肥皂洗手');
  assert.equal(mission.steps[2].choices[1].phrase, '我用洗手乳');

  for (const [stepIndex, step] of mission.steps.entries()) {
    assert.equal(step.choices.length, 2);
    const promptCount = (step.prompt.match(/[㐀-鿿]/g) || []).length;
    assert.ok(promptCount >= 3 && promptCount <= 10, step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptCount, step.prompt);
    for (const choice of step.choices) {
      const count = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
      assert.ok(count >= 3 && count <= 10, choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, count, choice.phrase);
      assert.ok(!/[一不]/.test(`${step.prompt}${choice.phrase}${choice.reply}`), `${step.prompt}${choice.phrase}${choice.reply}`);
      assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
      const replyCount = (choice.reply.match(/[㐀-鿿]/g) || []).length;
      assert.ok(replyCount >= 3 && replyCount <= 10, choice.reply);
      if (stepIndex !== 1) assert.ok(choice.effect?.keep, choice.phrase);
      if (stepIndex === 1) assert.ok(!choice.effect?.keep, '沖水方式以成果背景留下，不要把動作手留在畫面');
      assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      if (choice.effect.sprite) assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.sprite)), choice.effect.sprite);
      if (choice.effect.background) assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.background)), choice.effect.background);
      if (choice.effect.backgroundDuring) assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.backgroundDuring)), choice.effect.backgroundDuring);
      if (choice.effect.destination) assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.effect.destination)), choice.effect.destination);
      assert.equal(choice.effect.kind, stepIndex === 0 ? 'inspect' : 'carry', choice.phrase);
    }
  }

  const flush = mission.steps[1].choices.map(choice => choice.effect.background);
  assert.notEqual(mission.steps[1].choices[0].image, mission.steps[1].choices[1].image, '沖水鈕和把手選圖清楚不同');
  assert.notEqual(flush[0], flush[1], '按鈕和把手要有不同沖水結果');
  assert.ok(flush[0].endsWith('/restroom_flush_button.webp'));
  assert.ok(flush[1].endsWith('/restroom_flush_handle.webp'));
  assert.ok(mission.steps[0].choices[1].effect.destination.endsWith('/restroom_caregiver.webp'));
  assert.ok(mission.steps[2].choices.every(choice => choice.effect.destination.endsWith('/c12.webp')));
  assert.match(mission.end, /洗乾淨|洗好了/);
});

test('廁所流程場景與手部動作列入離線素材清單', async () => {
  const worker = await (await import('node:fs/promises')).readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  for (const path of ['adventure_restroom.js','restroom_hallway.webp','restroom_stalls.webp','restroom_toilet_button.webp','restroom_toilet_handle.webp','restroom_flush_button.webp','restroom_flush_handle.webp','restroom_button_press.webp','restroom_handle_pull.webp','restroom_caregiver.webp']) {
    assert.ok(worker.includes(path), `離線清單缺少 ${path}`);
  }
});

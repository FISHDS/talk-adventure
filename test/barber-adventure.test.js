import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const mission = ADVENTURES.find(item => item.id === 'barber_shop');
const file = path => resolve(import.meta.dirname, '..', path);

test('理髮店關卡以三次錄音選擇完成理髮並保留畫面成果', () => {
  assert.ok(mission, '選關列表要有理髮店');
  assert.equal(mission.title, '理髮店剪頭髮');
  assert.equal(mission.steps.length, 3);
  assert.ok(ADVENTURES.some(item => item.id === 'bus_ride'), '原有搭公車關卡要保留');
  assert.ok(existsSync(file(mission.mascot)));
  for (const step of mission.steps) {
    assert.equal(step.choices.length, 2);
    const promptChars = [...step.prompt].filter(char => /[㐀-鿿]/.test(char)).length;
    assert.ok(promptChars >= 3 && promptChars <= 10, step.prompt);
    assert.ok(!/[一不]/.test(step.prompt), step.prompt);
    assert.equal(step.zhuyin.split(' ').length, promptChars);
    for (const choice of step.choices) {
      assert.ok(existsSync(file(choice.image)), choice.image);
      assert.ok(existsSync(file(choice.effect.sprite || choice.effect.destination)), choice.phrase);
      assert.equal(choice.zhuyin.split(' ').length, [...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length);
      assert.ok([...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length >= 3);
      assert.ok([...choice.phrase].filter(char => /[㐀-鿿]/.test(char)).length <= 10);
      assert.ok(!/[一不]/.test(choice.phrase));
      assert.ok(!/錯|不對/.test(choice.reply));
      const replyChars = [...choice.reply].filter(char => /[㐀-鿿]/.test(char)).length;
      assert.ok(replyChars >= 3 && replyChars <= 10, choice.reply);
      assert.ok(!/[一不]/.test(choice.reply), choice.reply);
      assert.ok(choice.effect, choice.phrase);
    }
  }
  assert.ok(mission.steps[0].choices.every(choice => choice.effect.kind === 'carry' && choice.effect.keep));
  assert.ok(mission.steps[1].choices.every(choice => choice.effect.kind === 'reveal' && choice.effect.destination));
  assert.notEqual(mission.steps[1].choices[0].effect.destination, mission.steps[1].choices[1].effect.destination);
  assert.ok(mission.steps[2].choices.every(choice => choice.effect.kind === 'carry' && choice.effect.keep));
  assert.match(mission.end, /剪好頭髮|精神/);
  assert.ok([...mission.intro].filter(char => /[㐀-鿿]/.test(char)).length <= 10);
  assert.ok(!/[一不]/.test(mission.intro + mission.end));
});

test('關卡素材在服務工作者離線清單中', async () => {
  const worker = await (await import('node:fs/promises')).readFile(file('sw.js'), 'utf8');
  assert.ok(worker.includes("'adventure_barber.js'"));
  assert.ok(worker.includes("'barber'"), '理髮店原有圖像要離線載入');
  for (const path of [mission.mascot, mission.stage.background, ...mission.steps.flatMap(step => step.choices.flatMap(choice => [choice.image, choice.effect.sprite, choice.effect.destination]))].filter(Boolean)) {
    if (path.startsWith('img/adventure_actions/')) assert.ok(worker.includes(`'${path}'`), `離線清單缺少 ${path}`);
  }
});

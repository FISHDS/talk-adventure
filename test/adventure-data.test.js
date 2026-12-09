import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

test('三關各有三次有意義的選擇，句子與圖片符合孩子使用規則', () => {
  assert.deepEqual(ADVENTURES.map(item => item.id), ['find_bottle', 'borrow_toy', 'pack_bag']);
  for (const mission of ADVENTURES) {
    assert.equal(mission.steps.length, 3, mission.id);
    assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.scene)), mission.scene);
    assert.ok(existsSync(resolve(import.meta.dirname, '..', mission.mascot)), mission.mascot);
    for (const step of mission.steps) {
      assert.equal(step.choices.length, 2, step.prompt);
      assert.equal(step.zhuyin.split(' ').length, (step.prompt.match(/[㐀-鿿]/g) || []).length, step.prompt);
      for (const choice of step.choices) {
        const chars = (choice.phrase.match(/[㐀-鿿]/g) || []).length;
        assert.ok(chars >= 3 && chars <= 10, choice.phrase);
        assert.equal(choice.zhuyin.split(' ').length, chars, choice.phrase);
        assert.ok(!/[一不]/.test(choice.phrase), choice.phrase);
        assert.ok(!/錯|不對/.test(choice.reply), choice.reply);
        assert.ok(existsSync(resolve(import.meta.dirname, '..', choice.image)), choice.image);
      }
    }
  }
});

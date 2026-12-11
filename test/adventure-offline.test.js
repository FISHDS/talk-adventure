import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVENTURES } from '../adventure_data.js';

test('生活冒險新增的角色與場景圖都可離線載入', () => {
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(worker.includes("'adventure_library.js'"), '離線快取缺少圖書館關卡資料');
  assert.ok(worker.includes("'img/adventure_actions/library_card.png'"), '離線快取缺少借書證圖片');
  assert.ok(worker.includes("'img/adventure_actions/library_counter.png'"), '離線快取缺少借書櫃檯圖片');
  for (const mission of ADVENTURES) {
    for (const image of [mission.mascot, mission.stage.background, mission.stage.destination]) {
      if (image.startsWith('img/adventure_actions/')) {
        assert.ok(worker.includes(`'${image}'`), `離線快取缺少 ${image}`);
      }
    }
  }
});

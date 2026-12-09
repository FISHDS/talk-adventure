import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVENTURES } from '../adventure_data.js';

test('生活冒險新增的角色與場景圖都可離線載入', () => {
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const mission of ADVENTURES) {
    for (const image of [mission.mascot, mission.stage.background, mission.stage.destination]) {
      if (image.startsWith('img/adventure_actions/')) {
        assert.ok(worker.includes(`'${image}'`), `離線快取缺少 ${image}`);
      }
    }
  }
});

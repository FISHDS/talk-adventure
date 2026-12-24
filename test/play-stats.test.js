// 建立日期：2026-12-25。
import test from 'node:test';
import assert from 'node:assert/strict';
import { playSummary } from '../play_stats.js';

test('分玩法統計說了幾句、玩了幾回、幾個不同的詞', () => {
  const minute = 60000;
  const [monster, adventure] = playSummary([
    { game: 'monster', t: 30 * minute, target: '西瓜', hit: 1 },
    { game: 'monster', t: 0, target: '辣椒', hit: 1 },
    { game: 'monster', t: minute, target: '辣椒', hit: 1 },
    { game: 'monster', t: 2 * minute, target: '餵怪獸', hit: null }
  ]);
  assert.deepEqual([monster.count, monster.rounds, monster.words, monster.perRound], [4, 2, 2, 2]);
  assert.deepEqual([adventure.count, adventure.rounds, adventure.perRound], [0, 0, 0]);
});

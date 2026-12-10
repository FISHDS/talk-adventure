import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../adventure_data.js';
import { adventureStageHtml } from '../adventure_scene.js';

test('搭公車三步選擇各自改變可見結果', () => {
  const mission = ADVENTURES.find(item => item.id === 'bus_ride');
  assert.ok(mission);
  assert.equal(mission.steps.length, 3);
  for (const step of mission.steps) assert.equal(step.choices.length, 2);
  assert.notEqual(mission.steps[0].choices[0].effect.sprite, mission.steps[0].choices[1].effect.sprite);
  assert.notDeepEqual(mission.steps[1].choices[0].effect.actorFinal, mission.steps[1].choices[1].effect.actorFinal);
  assert.notEqual(mission.steps[2].choices[0].effect.background, mission.steps[2].choices[1].effect.background);
  const state = { phase: 'result', step: 2, selected: 1, choices: [0, 1, 1],
    completedEffects: [mission.steps[0].choices[0].effect, mission.steps[1].choices[1].effect, mission.steps[2].choices[1].effect] };
  const html = adventureStageHtml(mission, state, String);
  assert.ok(html.includes('bus_library.webp'));
  assert.ok(html.includes('action-placed'));
});


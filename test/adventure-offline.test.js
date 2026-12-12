import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADVENTURES } from '../adventure_data.js';

test('生活冒險新增的角色與場景圖都可離線載入', () => {
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(worker.includes("'adventure_library.js'"), '離線快取缺少圖書館關卡資料');
  assert.ok(worker.includes("'adventure_rain.js'"), '離線快取缺少雨天關卡資料');
  assert.ok(worker.includes("'img/adventure_actions/library_card.png'"), '離線快取缺少借書證圖片');
  assert.ok(worker.includes("'img/adventure_actions/library_counter.png'"), '離線快取缺少借書櫃檯圖片');
  assert.ok(worker.includes("'adventure_park.js'"), '公園關卡資料要離線載入');
  for (const path of ['rain_entryway.webp', 'rain_child.webp', 'rain_child_holding.webp', 'rain_child_raincoat.webp', 'rain_umbrella.webp', 'rainboots.webp', 'rainboots_blue.webp', 'rain_mat.webp', 'rain_arcade.webp', 'rain_sidewalk.webp']) {
    assert.ok(worker.includes(`'img/adventure_actions/${path}'`), `離線快取缺少 ${path}`);
  }
  assert.ok(worker.includes("'adventure_barber.js'"), '理髮店關卡資料要離線載入');
  assert.ok(worker.includes("'adventure_restaurant.js'"), '餐廳關卡資料要離線載入');
  assert.ok(worker.includes("'adventure_dentist.js'"), '牙醫關卡資料要離線載入');
  for (const name of ['dentist_child_seated.png', 'dentist_child_bib.png', 'dentist_exam_light.png', 'dentist_mirror_doctor.png']) {
    assert.ok(worker.includes(`'img/adventure_actions/${name}'`), `離線快取缺少 ${name}`);
  }
  assert.ok(worker.includes("'img/adventure_actions/barber_short.png'"), '離線快取缺少短髮成果圖');
  assert.ok(worker.includes("'img/adventure_actions/barber_fringe.png'"), '離線快取缺少瀏海成果圖');
  for (const name of ['restaurant_water.png', 'restaurant_napkin.png', 'restaurant_ketchup.png']) {
    assert.ok(worker.includes(`'img/adventure_actions/${name}'`), `離線快取缺少 ${name}`);
  }
  assert.ok(worker.includes("'adventure_school.js'"), '學校借文具關卡資料要離線載入');
  assert.ok(worker.includes("'adventure_bath.js'"), '洗澡冒險資料要離線載入');
  for (const path of ['img/adventure_actions/bath_bg.webp', 'img/adventure_actions/bath_scene.webp',
    'img/adventure_actions/bath_rinse_cup.png', 'img/adventure_actions/bath_towel_purple.png',
    'img/adventure_actions/bath_wash_pose.png', 'img/adventure_actions/bath_rinse_pose.png',
    'img/adventure_actions/bath_dry_pose.png']) {
    assert.ok(worker.includes(`'${path}'`), `洗澡冒險素材要離線載入：${path}`);
  }
  for (const path of ['school_classmate.png', 'school_borrow_bg.png', 'school_crayon.svg', 'school_paper_blank.svg', 'school_paper_sun.svg', 'school_paper_tree.svg', 'school_pencil_box.svg']) {
    assert.ok(worker.includes(`'img/adventure_actions/${path}'`), `離線快取缺少 ${path}`);
  }
  for (const mission of ADVENTURES) {
    for (const image of [mission.mascot, mission.stage.background, mission.stage.destination,
      ...mission.steps.flatMap(step => step.choices.map(choice => choice.effect?.background))].filter(Boolean)) {
      if (image.startsWith('img/adventure_actions/')) {
        assert.ok(worker.includes(`'${image}'`), `離線快取缺少 ${image}`);
      }
    }
  }
});

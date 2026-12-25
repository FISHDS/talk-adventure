importScripts('voice_assets.js');
const CACHE = 'talk-adventure-v3-84';
const themes = ['space', 'zoo', 'sweets', 'transport', 'home', 'market', 'body', 'kitchen', 'hospital', 'park', 'restaurant', 'school', 'birthday', 'weather', 'nightmarket', 'clothes', 'store', 'beach', 'bath', 'library', 'barber', 'metro', 'farm', 'newyear', 'restroom', 'laundry', 'breakfast', 'camping', 'bedtime', 'backpack', 'insects', 'dentist', 'after_school', 'tidy_room', 'dishes', 'fire', 'friends', 'elevator', 'plant'];
const images = themes.flatMap(theme => [
  ...Array.from({ length: 15 }, (_, i) => `img/${theme}/c${String(i + 1).padStart(2, '0')}.webp`),
  `img/${theme}/mascot.webp`, `img/${theme}/bg.webp`, `img/${theme}/scene.webp`
]);
const ASSETS = ['.', 'index.html', 'styles.css', 'app.js', 'core.js', 'game.js', 'adventure.js', 'adventure_data.js', 'adventure_library.js', 'adventure_store.js', 'adventure_park.js', 'adventure_market.js', 'adventure_rain.js', 'adventure_barber.js', 'adventure_restaurant.js', 'adventure_school.js', 'adventure_restroom.js', 'adventure_elevator.js', 'adventure_dentist.js', 'adventure_dishes.js', 'adventure_bedtime.js', 'adventure_tidy_room.js', 'adventure_laundry.js', 'adventure_bath.js', 'adventure_doctor.js', 'adventure_plant_water.js', 'adventure_recycling.js', 'adventure_family_snack.js', 'adventure_grandma_call.js', 'adventure_teacher_help.js', 'adventure_scene.js', 'monster.js', 'monster_data.js', 'monster_audio.js', 'monster_view.js', 'monster.css', 'play_stats.js', 'storage.js', 'zip.js', 'pinyin.js', 'voice_audio.js', 'voice_manifest.js', 'voice_assets.js',
  'img/monster/idle.webp', 'img/monster/listen.webp', 'img/monster/open.webp', 'img/monster/chew.webp', 'img/monster/laugh.webp', 'img/monster/sleep.webp', 'img/monster/ear.webp', 'img/monster/fire.webp', 'img/monster/round.webp', 'img/monster/frozen.webp', 'img/monster/float.webp', 'img/monster/bubbles.webp', 'img/monster/jelly.webp', 'img/monster/long.webp', 'img/monster/mini.webp', 'img/monster/shoe.webp', 'img/monster/pants.webp', 'img/monster/banana.webp', 'img/monster/food_chili.webp', 'img/monster/food_melon.webp', 'img/monster/food_ice.webp', 'img/monster/food_cotton.webp', 'img/monster/food_soda.webp', 'img/monster/food_pudding.webp', 'img/monster/food_noodle.webp', 'img/monster/food_grape.webp', 'img/monster/bg.webp', 'img/monster/do_dance.webp', 'img/monster/act_dance.webp', 'img/monster/do_spin.webp', 'img/monster/act_spin.webp', 'img/monster/do_sleep.webp', 'img/monster/act_sleep.webp', 'img/monster/do_jump.webp', 'img/monster/act_jump.webp', 'img/monster/do_sneeze.webp', 'img/monster/act_sneeze.webp', 'img/monster/do_fart.webp', 'img/monster/act_fart.webp', 'img/monster/do_bath.webp', 'img/monster/act_bath.webp', 'img/monster/do_sing.webp', 'img/monster/act_sing.webp', 'img/monster/seek.webp', 'img/monster/place_bed.webp', 'img/monster/hide_bed.webp', 'img/monster/place_table.webp', 'img/monster/hide_table.webp', 'img/monster/place_fridge.webp', 'img/monster/hide_fridge.webp', 'img/monster/place_box.webp', 'img/monster/hide_box.webp', 'img/monster/place_hat.webp', 'img/monster/hide_hat.webp', 'img/monster/place_door.webp', 'img/monster/hide_door.webp', 'img/monster/place_tree.webp', 'img/monster/hide_tree.webp', 'img/monster/place_cloud.webp', 'img/monster/hide_cloud.webp', 'img/monster/wear_hat.webp', 'img/monster/dress_hat.webp', 'img/monster/wear_glasses.webp', 'img/monster/dress_glasses.webp', 'img/monster/wear_scarf.webp', 'img/monster/dress_scarf.webp', 'img/monster/wear_gloves.webp', 'img/monster/dress_gloves.webp', 'img/monster/wear_raincoat.webp', 'img/monster/dress_raincoat.webp', 'img/monster/wear_skirt.webp', 'img/monster/dress_skirt.webp', 'img/monster/wear_cape.webp', 'img/monster/dress_cape.webp', 'img/monster/wear_crown.webp', 'img/monster/dress_crown.webp',
  'img/family_snack/scene.webp', 'img/family_snack/scene_water.webp', 'img/family_snack/scene_milk.webp', 'img/family_snack/caregiver.webp', 'img/family_snack/caregiver_seated.webp', 'img/family_snack/banana.webp', 'img/family_snack/crackers.webp', 'img/family_snack/water.svg', 'img/family_snack/milk.svg',
  'img/grandma_call/scene_waiting.webp', 'img/grandma_call/grandma.png', 'img/grandma_call/grandma_listen.png', 'img/grandma_call/sun_drawing.svg', 'img/grandma_call/blocks.svg', 'img/grandma_call/morning.svg', 'img/grandma_call/noon.svg', 'img/grandma_call/phone_goodbye.svg', 'img/grandma_call/phone_night.svg',
  'img/adventure_actions/bath_bg.webp', 'img/adventure_actions/bath_scene.webp',
  'img/adventure_actions/bath_rinse_cup.png', 'img/adventure_actions/bath_towel_purple.png',
  'img/adventure_actions/bath_wash_pose.png', 'img/adventure_actions/bath_rinse_pose.png', 'img/adventure_actions/bath_dry_pose.png',
  'img/plant_water/garden_dry.png', 'img/plant_water/garden_watered.png', 'img/plant_water/bunny.png', 'img/plant_water/place_shelf.svg', 'img/plant_water/place_table.svg', 'img/plant_water/focus_leaves.svg', 'img/plant_water/focus_soil.svg',
  'img/tidy_room/toy_car.png', 'img/tidy_room/toy_blocks.png', 'img/tidy_room/toy_shelf.svg',
  'img/adventure_actions/backpack_bg.webp', 'img/adventure_actions/backpack_open.webp', 'img/adventure_actions/turtle_friend.webp',
  'img/adventure_actions/breakfast_counter.webp', 'img/adventure_actions/breakfast_hippo.webp', 'img/adventure_actions/breakfast_plate.svg',
  'img/adventure_actions/bus_interior.webp', 'img/adventure_actions/bus_passenger.webp', 'img/adventure_actions/bus_coins.svg',
  'img/adventure_actions/bus_park.webp', 'img/adventure_actions/bus_library.webp',
  'img/adventure_actions/library_card.png', 'img/adventure_actions/library_counter.png',
  'img/adventure_actions/store_coins.png', 'img/adventure_actions/store_card.png', 'img/adventure_actions/store_bag.png',
  'img/adventure_actions/park_slide.png', 'img/adventure_actions/park_swing.png', 'img/adventure_actions/park_squirrel_empty.png',
  'img/adventure_actions/market_stall.webp', 'img/adventure_actions/market_basket.webp', 'img/adventure_actions/market_note.webp',
  'img/adventure_actions/market_vendor.webp', 'img/adventure_actions/market_blank.svg',
  'img/adventure_actions/market_bag_back.svg', 'img/adventure_actions/market_bag_front.svg',
  'img/adventure_actions/rain_entryway.webp', 'img/adventure_actions/rain_child.webp', 'img/adventure_actions/rain_child_holding.webp', 'img/adventure_actions/rain_child_raincoat.webp', 'img/adventure_actions/rain_umbrella.webp', 'img/adventure_actions/rainboots.webp', 'img/adventure_actions/rainboots_blue.webp', 'img/adventure_actions/rain_mat.webp', 'img/adventure_actions/rain_arcade.webp', 'img/adventure_actions/rain_sidewalk.webp',
  'img/adventure_actions/barber_short.png', 'img/adventure_actions/barber_fringe.png',
  'img/adventure_actions/restaurant_water.png', 'img/adventure_actions/restaurant_napkin.png', 'img/adventure_actions/restaurant_ketchup.png',
  'img/adventure_actions/school_classmate.png', 'img/adventure_actions/school_borrow_bg.png', 'img/adventure_actions/school_crayon.svg',
  'img/adventure_actions/elevator_open_cabin.png', 'img/adventure_actions/elevator_closed.png', 'img/adventure_actions/elevator_inside.png', 'img/adventure_actions/elevator_open_up.png', 'img/adventure_actions/elevator_open_down.png', 'img/adventure_actions/elevator_hand.png', 'img/adventure_actions/elevator_near.png', 'img/adventure_actions/elevator_up.svg', 'img/adventure_actions/elevator_down.svg',
  'img/adventure_actions/school_paper_blank.svg', 'img/adventure_actions/school_paper_sun.svg',
  'img/adventure_actions/school_paper_tree.svg', 'img/adventure_actions/school_pencil_box.svg',
  'adventure_teacher_help.js', 'img/adventure_actions/teacher_help_classroom.png', 'img/adventure_actions/teacher_help_teacher.png', 'img/adventure_actions/teacher_help_child.png',
  'img/adventure_actions/teacher_help_paper_torn.svg', 'img/adventure_actions/teacher_help_new_paper.svg', 'img/adventure_actions/teacher_help_paper_fixed.svg', 'img/adventure_actions/teacher_help_picture.svg',
  'img/adventure_actions/teacher_help_drawer.svg', 'img/adventure_actions/teacher_help_drawer_open.svg', 'img/adventure_actions/teacher_help_drawer_tidy.svg',
  'img/adventure_actions/teacher_help_drawer_closed.svg', 'img/adventure_actions/teacher_help_picture_fixed.svg',
  'img/adventure_actions/restroom_hallway.webp', 'img/adventure_actions/restroom_stalls.webp', 'img/adventure_actions/restroom_toilet_button.webp', 'img/adventure_actions/restroom_toilet_handle.webp', 'img/adventure_actions/restroom_flush_button.webp', 'img/adventure_actions/restroom_flush_handle.webp', 'img/adventure_actions/restroom_button_press.webp', 'img/adventure_actions/restroom_handle_pull.webp', 'img/adventure_actions/restroom_caregiver.webp',
  'img/adventure_actions/dentist_child_seated.png', 'img/adventure_actions/dentist_child_bib.png', 'img/adventure_actions/dentist_exam_light.png', 'img/adventure_actions/dentist_mirror_doctor.png',
  'img/adventure_actions/dishes_kitchen.png', 'img/adventure_actions/dishes_cleared.png', 'img/adventure_actions/dishes_clean.png', 'img/adventure_actions/dishes_towel.svg', 'img/adventure_actions/dishes_basket.svg',
  'img/doctor/patient.svg', 'img/doctor/patient_drinking.svg', 'img/doctor/patient_resting.svg', 'img/doctor/cough.svg', 'img/doctor/nose_drop.svg', 'img/doctor/water.svg', 'img/doctor/blanket.svg',
  'img/recycling/bg_home.webp', 'img/recycling/bg_sort.webp', 'img/recycling/bg_handoff.webp', 'img/recycling/mascot.webp',
  'img/recycling/bottle.svg', 'img/recycling/bag.svg', 'img/recycling/bin.svg', 'img/recycling/truck.svg', 'img/recycling/family.svg', 'img/recycling/holding_hands.svg',
  'img/bedtime/actions/brush.png', 'img/bedtime/actions/wash.png', 'img/bedtime/actions/pajamas.png', 'img/bedtime/actions/story.png', 'img/bedtime/actions/blanket.png', 'img/bedtime/actions/plush.png',
  'img/adventure_actions/laundry_basin.png', 'img/adventure_actions/laundry_folded_red.png', 'img/adventure_actions/laundry_folded_navy.png',
  'data/talk_data.js', 'data/zhuyin.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', ...images, ...self.HSIAOCHEN_PRECACHE];
self.addEventListener('install', event => {
  // cache:'reload' 繞過瀏覽器暫存，確保更新版本時抓到的是最新檔案
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (let index = 0; index < ASSETS.length; index += 40) {
      const batch = ASSETS.slice(index, index + 40).map(url => new Request(url, { cache: 'reload' }));
      // 網路偶爾斷一下就重試這一批，不要讓前面存好的全部白費
      for (let attempt = 1; ; attempt++) {
        try { await cache.addAll(batch); break; }
        catch (error) {
          if (attempt === 4) throw error;
          await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        }
      }
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const isVoice = new URL(event.request.url).pathname.includes('/audio/hsiaochen/');
    // 音訊播放器可能要求部分檔案；完整取得一次，才能可靠地保存供離線播放。
    const request = isVoice ? new Request(event.request.url, { credentials: 'same-origin' }) : event.request;
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (isVoice && response.status === 200) {
      await cache.put(request, response.clone());
    }
    return response;
  })());
});

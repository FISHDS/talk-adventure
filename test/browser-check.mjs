import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import '../data/talk_data.js';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)?.[1];
assert.ok(cacheName, '要能讀到目前離線快取版本');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); });
  server.on('error', reject);
});
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
async function until(fn, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const result = await Promise.race([fn(), wait(1000).then(() => null)]);
      if (result) return result;
    } catch (_) { /* 瀏覽器啟動中 */ }
    await wait(150);
  }
  throw new Error('等待 Chrome 畫面逾時');
}

const webPort = await port();
const debugPort = await port();
const profile = await mkdtemp(join(import.meta.dirname, '.chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu', '--disable-features=Vulkan',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`],
  { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(750) });
    return (await response.json()).find(tab => tab.type === 'page' && tab.url.includes(`localhost:${webPort}`));
  });
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => { ws.onopen = resolveOpen; ws.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: ok, reject, timer } = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Chrome 未回應 ${method}`)); }, 4000);
    pending.set(id, { resolve: ok, reject, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const previewDir = process.env.ADVENTURE_PREVIEW_DIR;
  const screenshot = async name => {
    if (!previewDir) return;
    await wait(450);
    await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const recordAdventure = async (onActing = async () => {}) => {
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-tap]') != null"), false, '不能靠圖片跳過說話');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1100);
    await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
    await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
    await onActing();
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
  };
  const finishMissionBySpeaking = async (fromStep = 0, onResult = async () => {}, choiceForStep = () => 0, onActing = async () => {}) => {
    for (let step = fromStep; step < 3; step++) {
      await until(() => evaluate("document.querySelector('[data-action=adventure-choose]') != null"));
      await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choiceForStep(step)}"]').click()`);
      await recordAdventure(() => onActing(step));
      await onResult(step);
      await evaluate("document.querySelector('[data-action=adventure-next]').click()");
    }
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
  };
  try { await until(() => evaluate("document.querySelector('#parent-entry')?.textContent")); }
  catch (error) {
    console.error('Chrome 畫面：', await evaluate("({url:location.href, text:document.body?.innerText?.slice(0,500)})").catch(other => other.message));
    throw error;
  }
  assert.equal(await evaluate("document.querySelectorAll('.theme').length"), Object.keys(globalThis.TALK_THEMES).length);
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await screenshot('01_首頁');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  const tileRows = await evaluate("[...document.querySelectorAll('.adventure-tile')].map(tile => Math.round(tile.getBoundingClientRect().top))");
  assert.ok(tileRows[0] === tileRows[1] && tileRows[2] === tileRows[3] && tileRows[4] === tileRows[5] &&
    tileRows[2] > tileRows[0] && tileRows[4] > tileRows[2] && tileRows[6] > tileRows[4],
    '直式平板關卡卡片應排整齊');
  await screenshot('02_選關');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  const landscapeTiles = await evaluate("[...document.querySelectorAll('.adventure-tile')].map(tile => ({top: Math.round(tile.getBoundingClientRect().top), bottom: Math.round(tile.getBoundingClientRect().bottom)}))");
  assert.ok(landscapeTiles.slice(0, 3).every(tile => tile.top === landscapeTiles[0].top) &&
    landscapeTiles.slice(3, 6).every(tile => tile.top > landscapeTiles[0].top && tile.bottom <= 800),
    '橫式平板前六張關卡卡片要完整可見');
  await screenshot('02a_選關橫式');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await evaluate("document.querySelector('[data-mission=find_bottle]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('03_找水壺');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth > window.innerWidth + 1'), false, '平板橫式不能左右溢出');
  await screenshot('03c_平板橫式');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式平板要看得到兩個選項');
  await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth > window.innerWidth + 1'), false, '手機寬度不能左右溢出');
  await screenshot('03b_手機畫面');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await evaluate("document.querySelector('[data-action=adventure-choose]').click()");
  await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.ok(await evaluate("document.querySelector('[data-action=adventure-record]').getBoundingClientRect().bottom <= innerHeight"), '橫式平板要看得到錄音按鈕');
  await screenshot('04c_平板橫式說話');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await screenshot('04_說給隊友聽');
  await recordAdventure();
  await wait(550);
  await screenshot('05_角色回應');
  for (let step = 1; step < 3; step++) {
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-choose]') != null"));
    await evaluate("document.querySelector('[data-action=adventure-choose]').click()");
    await recordAdventure();
    if (step === 1) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '找到的水壺要留在場景');
      await screenshot('05c_水壺出現');
    }
  }
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
  await screenshot('05b_任務完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await evaluate("document.querySelector('[data-mission=borrow_toy]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('06_借玩具');
  await finishMissionBySpeaking(0, async step => {
    assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '玩具要跟著交接並留在場景');
    if (step === 0) await screenshot('06a_玩具送到朋友');
    if (step === 1) await screenshot('06b_朋友借玩具');
  });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await evaluate("document.querySelector('[data-mission=pack_bag]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('07_整理書包');
  await evaluate("document.querySelector('[data-action=adventure-choose]').click()");
  await until(() => evaluate("document.querySelector('.action-prop') != null"));
  const actorStart = await evaluate("document.querySelector('.action-actor').getBoundingClientRect().left");
  await evaluate("document.querySelector('[data-action=adventure-record]').click()");
  await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
  await wait(1100);
  await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
  try { await until(() => evaluate("document.querySelector('.adventure-acting') != null")); }
  catch (error) {
    console.error('動作階段診斷：', await evaluate("({ text: document.querySelector('.adventure-panel')?.innerText?.slice(0, 250), acting: !!document.querySelector('.adventure-acting'), next: !!document.querySelector('[data-action=adventure-next]'), record: !!document.querySelector('[data-action=adventure-record]'), actor: !!document.querySelector('.action-actor') })"));
    throw error;
  }
  await wait(300);
  const actorMoving = await evaluate("document.querySelector('.action-actor').getBoundingClientRect().left");
  assert.ok(actorMoving > actorStart + 15, '角色要真的走向物品');
  await screenshot('07a_角色搬物品');
  await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
  assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '物品放進書包後要留在場景');
  await screenshot('07b_物品留在書包');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '進入下一步時物品仍要留著');
  await finishMissionBySpeaking(1, async step => {
    if (step === 1) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 2, '兩樣物品都要放進書包');
      await screenshot('07c_雨傘放入書包');
    }
    if (step === 2) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 0, '書包關上後物品要收在裡面');
      await screenshot('07d_書包整理完成');
    }
  }, step => step === 1 ? 1 : 0, async step => {
    if (step !== 1) return;
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/backpack/c08.webp')"), '選雨傘就要搬雨傘');
    await wait(850);
    await screenshot('07c_角色搬雨傘');
  });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await evaluate("document.querySelector('[data-mission=breakfast_shop]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('08_早餐店取餐');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '早餐店橫式平板要看得到選項');
  assert.equal(await evaluate('document.documentElement.scrollWidth > window.innerWidth + 1'), false, '早餐店橫式平板不能左右溢出');
  await screenshot('08a_早餐店橫式');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await finishMissionBySpeaking(0, async step => {
    assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), step + 1, '先前選的早餐要留在桌上');
    if (step === 0) await screenshot('08c_吐司上桌');
    if (step === 1) await screenshot('08d_雞蛋上桌');
    if (step === 2) await screenshot('08e_杯子上桌');
  }, step => step === 0 ? 0 : 1, async step => {
    if (step === 0) {
      assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/breakfast/c01.webp')"), '小河馬要搬孩子點的吐司');
      await wait(850);
      await screenshot('08b_小河馬端吐司');
    }
  });
  await screenshot('08f_早餐完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bus_ride]') != null"));
  await evaluate("document.querySelector('[data-mission=bus_ride]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('09_搭公車選擇');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false);
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"));
  await screenshot('09a_搭公車橫式');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await finishMissionBySpeaking(0, async step => {
    if (step === 0) {
      assert.ok(await evaluate("document.querySelector('.adventure-scene').src.endsWith('bus_interior.webp')"));
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1);
      await screenshot('09b_刷卡上車');
    }
    if (step === 1) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1);
      await screenshot('09c_車上扶手');
    }
    if (step === 2) {
      assert.ok(await evaluate("document.querySelector('.adventure-scene').src.endsWith('/bus_library.webp')"));
      await screenshot('09d_圖書館下車');
    }
  }, step => step === 0 ? 0 : 1);
  await screenshot('09e_公車完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await screenshot('10_便利商店關卡');
  await evaluate("document.querySelector('[data-mission=store_run]').click()");
  await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=store_run]') != null"));
  assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.includes('ㄇㄞˇ')"), '問題要先顯示大注音');
  await screenshot('10a_挑選商品');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '便利商店橫式平板不能左右溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式平板要看得到商品選項');
  await screenshot('10b_便利商店橫式平板');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await finishMissionBySpeaking(0, async step => {
    if (step === 0) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '商品要留在櫃台');
      assert.ok(await evaluate("document.querySelector('.action-placed')?.src.endsWith('/img/store/c04.webp')"), '選茶葉蛋後要留下茶葉蛋');
      await screenshot('10c_茶葉蛋送到櫃台');
    }
    if (step === 1) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 2, '商品和付款方式都要留在場景');
      await screenshot('10d_卡片交給店員');
    }
    if (step === 2) {
      assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/store_bag.png')"), '袋子要留在門口');
      assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"store/c04.webp\"]') != null"), '袋口要顯示孩子挑的茶葉蛋');
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 2, '帶走後櫃台不應留下重複商品');
      await screenshot('10e_茶葉蛋裝袋');
    }
  }, step => step === 2 ? 0 : 1, async step => {
    if (step === 0) {
      assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/store/c04.webp')"), '小企鵝要搬孩子挑的茶葉蛋');
      await wait(850);
      await screenshot('10c_小企鵝送茶葉蛋');
    }
    if (step === 2) {
      assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/store/c04.webp')"), '裝袋時要移動所選的茶葉蛋');
      await wait(850);
      await screenshot('10f_小企鵝把茶葉蛋裝袋');
    }
  });
  await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
  await screenshot('10g_便利商店任務完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await evaluate("document.querySelector('[data-mission=store_run]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await finishMissionBySpeaking(0, async step => {
    if (step === 2) {
      assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/img/store/c01.webp')"), '手拿分支保留店門');
      assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"store/c04.webp\"]') != null"), '手拿分支帶走茶葉蛋');
      assert.equal(await evaluate("document.querySelector('.action-placed[src$=\"store/c04.webp\"]')?.style.left"), '34%', '商品要露在小企鵝旁邊');
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 2, '手拿商品後櫃台沒有重複商品');
      await screenshot('11c_手拿茶葉蛋完成');
    }
  }, step => step === 2 ? 1 : 1, async step => {
    if (step !== 2) return;
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/store/c04.webp')"), '手拿分支要搬孩子選的茶葉蛋');
    await wait(850);
    await screenshot('11b_小企鵝手拿茶葉蛋');
  });
  await screenshot('11d_便利商店手拿完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  await evaluate("document.querySelector('[data-mission=park_play]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('10a_公園一起玩');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth > window.innerWidth + 1'), false, '公園關橫式平板不能左右溢出');
  assert.ok(await evaluate("[...document.querySelectorAll('.adventure-choice')].every(choice => choice.getBoundingClientRect().bottom <= innerHeight)"), '橫式平板要看得到兩個公園選項');
  await screenshot('10a_公園橫式');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  for (let step = 0; step < 3; step++) {
    const choice = 1;
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    if (step === 0) {
      assert.ok(await evaluate("document.querySelector('.action-actor').src.endsWith('/park_squirrel_empty.png')"), '公園角色要用空手松鼠');
      assert.ok(await evaluate("document.querySelector('.adventure-scene').src.endsWith('/park/bg.webp')"), '選好鞦韆後仍要等錄音才換場景');
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 0, '錄音前選圖不能先演出');
    }
    await recordAdventure();
    if (step === 0) {
      assert.ok(await evaluate("document.querySelector('.adventure-scene').src.endsWith('/park_swing.png')"), '錄音完成後要移到鞦韆場景');
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 0, '背景已呈現鞦韆，不再疊放鞦韆圖卡');
      await screenshot('10b_公園選擇鞦韆');
    }
    if (step === 1) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 1, '風箏要留在公園畫面');
      assert.ok(await evaluate("document.querySelector('.action-actor').src.endsWith('/park_squirrel_empty.png')"), '選風箏時角色仍要空手');
      assert.ok(await evaluate("[...document.querySelectorAll('.action-placed')].some(image => image.src.endsWith('/park/c07.webp'))"));
      assert.ok(await evaluate("![...document.querySelectorAll('.action-placed')].some(image => image.src.endsWith('/park/c06.webp'))"), '選風箏時場景不可出現皮球');
      await screenshot('10c_公園放風箏');
      await wait(700);
      const kiteLayout = await evaluate("(() => { const s=document.querySelector('.action-stage').getBoundingClientRect(); const a=document.querySelector('.action-actor').getBoundingClientRect(); const p=document.querySelector('.action-placed[data-key=park-1]').getBoundingClientRect(); return { stageWidth:s.width, propWidth:p.width, propLeft:p.left, propRight:p.right, actorRight:a.right, stageRight:s.right }; })()");
      assert.ok(kiteLayout.propWidth >= kiteLayout.stageWidth*.19 && kiteLayout.propLeft >= kiteLayout.actorRight && kiteLayout.propRight <= kiteLayout.stageRight, `風箏要放大並在松鼠旁，不遮住角色：${JSON.stringify(kiteLayout)}`);
    }
    if (step === 2) {
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 2, '朋友活動成果要留在畫面');
      await screenshot('10d_公園邀朋友');
      await wait(700);
      assert.ok(await evaluate("document.querySelector('.action-placed[data-key=park-2]').getBoundingClientRect().width >= document.querySelector('.action-stage').getBoundingClientRect().width * .29"), '朋友要清楚可見');
      assert.ok(await evaluate("[...document.querySelectorAll('.action-placed[data-key=park-2]')].some(image => image.src.endsWith('/park/c13.webp'))"));
      assert.ok(await evaluate("(() => { const actor=document.querySelector('.action-actor').getBoundingClientRect(); const friends=document.querySelector('.action-placed[data-key=park-2]').getBoundingClientRect(); return actor.left < friends.left && actor.right > friends.left; })()"), '角色要走到朋友身旁');
    }
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  }
  await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
  await screenshot('10e_公園任務完成');
  await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await evaluate("document.querySelectorAll('[data-action=adventure-choose]')[0].click()");
  await recordAdventure();
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await evaluate("document.querySelectorAll('[data-action=adventure-choose]')[0].click()");
  await recordAdventure();
  await screenshot('10f_公園玩皮球');
  await wait(700);
  assert.ok(await evaluate("[...document.querySelectorAll('.action-placed')].some(image => image.src.endsWith('/park/c06.webp'))"), '皮球要留在公園畫面');
  assert.ok(await evaluate("(() => { const s=document.querySelector('.action-stage').getBoundingClientRect(); const a=document.querySelector('.action-actor').getBoundingClientRect(); const p=document.querySelector('.action-placed[data-key=park-1]').getBoundingClientRect(); return p.width >= s.width*.19 && p.left >= a.right && p.right <= s.right; })()"), '皮球要放大並在松鼠旁，不遮住角色');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await evaluate("document.querySelector('[data-action=home]').click()");
  await until(() => evaluate("document.querySelector('[data-action=start]') != null"));
  await until(() => evaluate('navigator.serviceWorker.controller != null'), 60000);
  await evaluate('performance.clearResourceTimings()');
  await evaluate("document.querySelector('[data-action=start]').click()");
  await until(() => evaluate("document.querySelector('[data-action=record]') != null"), 12000);
  const practiceVoiceUrl = await evaluate("performance.getEntriesByType('resource').find(item => item.name.includes('/audio/hsiaochen/') && item.responseEnd > 0)?.name");
  assert.ok(practiceVoiceUrl, '跟讀示範也使用曉臻音檔');
  await until(() => evaluate(`caches.open('talk-adventure-v3-72').then(cache => cache.match(${JSON.stringify(practiceVoiceUrl)}).then(Boolean))`), 30000);
  await evaluate("document.querySelector('[data-action=record]').click()");
  await until(() => evaluate("document.querySelector('[data-action=stop]') != null"));
  await wait(1100);
  await evaluate("document.querySelector('[data-action=stop]')?.click()");
  await until(() => evaluate("document.querySelector('[data-action=retry], [data-action=next]') != null"));
  await evaluate("document.querySelector('[data-action=home]').click()");
  await evaluate("document.querySelector('#parent-entry').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}))");
  await until(() => evaluate("document.querySelector('.record audio') != null"), 7000);
  const details = await evaluate(`(async () => {
    const db = await new Promise((resolve, reject) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); });
    const tx=db.transaction(['records','audio'],'readonly');
    const get = store => new Promise(resolve => { const r=tx.objectStore(store).getAll(); r.onsuccess=()=>resolve(r.result); });
    const [records,audios]=await Promise.all([get('records'),get('audio')]);
    return { records: records.length, audios: audios.length, games: records.map(x => x.game), size: audios[0]?.blob?.size || 0 };
  })()`);
  assert.ok(details.records >= 1);
  assert.ok(details.audios >= 1);
  assert.ok(details.size > 0);
  assert.ok(details.games.includes('adventure'), '生活冒險錄音要進入家長區');
  assert.ok(details.games.includes('repeat'), '原本跟讀錄音仍要保存');
  const played = await evaluate(`(async () => { const audio=document.querySelector('.record audio'); await audio.play(); return !audio.paused; })()`);
  assert.equal(played, true);
  const deleteId = await evaluate("document.querySelector('.record [data-action=delete-one]')?.closest('.record')?.dataset.id");
  assert.ok(deleteId);
  await evaluate(`document.querySelector('.record[data-id="${deleteId}"] [data-action=delete-one]').click()`);
  await until(() => evaluate(`document.querySelector('.record[data-id="${deleteId}"] [data-action=delete-one]') == null`));
  assert.equal(await evaluate(`document.querySelector('.record[data-id="${deleteId}"] audio') == null`), true);
  try { await until(() => evaluate(`(async () => {
    const keys = await caches.keys();
    const name = keys.find(key => key === ${JSON.stringify(cacheName)});
    if (!name) return false;
    const cache = await caches.open(name);
    return !!(await cache.match('adventure.js')) && !!(await cache.match('adventure_data.js'))
      && !!(await cache.match('adventure_store.js'))
      && !!(await cache.match('adventure_park.js'))
      && !!(await cache.match('adventure_scene.js'))
      && !!(await cache.match('img/adventure_actions/backpack_bg.webp'))
      && !!(await cache.match('img/adventure_actions/backpack_open.webp'))
      && !!(await cache.match('img/adventure_actions/turtle_friend.webp'))
      && !!(await cache.match('img/adventure_actions/breakfast_counter.webp'))
      && !!(await cache.match('img/adventure_actions/breakfast_hippo.webp'))
      && !!(await cache.match('img/adventure_actions/breakfast_plate.svg'))
      && !!(await cache.match('img/adventure_actions/bus_interior.webp'))
      && !!(await cache.match('img/adventure_actions/bus_passenger.webp'))
      && !!(await cache.match('img/adventure_actions/bus_coins.svg'))
      && !!(await cache.match('img/adventure_actions/bus_park.webp'))
      && !!(await cache.match('img/adventure_actions/bus_library.webp'))
      && !!(await cache.match('img/adventure_actions/store_coins.png'))
      && !!(await cache.match('img/adventure_actions/store_card.png'))
      && !!(await cache.match('img/adventure_actions/store_bag.png'))
      && !!(await cache.match('img/adventure_actions/park_slide.png'))
      && !!(await cache.match('img/adventure_actions/park_swing.png'))
      && !!(await cache.match('img/adventure_actions/park_squirrel_empty.png'));
  })()`), 20000); }
  catch (error) {
    console.error('離線快取診斷：', await evaluate("(async () => ({ keys:await caches.keys(), controller:!!navigator.serviceWorker.controller, registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({installing:r.installing?.state, waiting:r.waiting?.state, active:r.active?.state})) }))()"));
    throw error;
  }
  await until(() => evaluate('navigator.serviceWorker.controller != null'), 10000);
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 12000);
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log(`Chrome 整合檢查通過：${details.records} 筆紀錄、${details.audios} 段錄音、${details.size} 位元組；可播放，刪除後消失。`);
} finally {
  ws?.close();
  chrome.kill();
  server.kill();
  await wait(500);
  if (resolve(profile).startsWith(resolve(import.meta.dirname) + '\\')) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

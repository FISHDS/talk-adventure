import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/restaurant-preview');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 頁面載入中 */ }
    await wait(100);
  }
  throw new Error('餐廳瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-restaurant-chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
  '--disable-gpu-sandbox', '--in-process-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
  `http://localhost:${webPort}/`], { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(750) });
    return (await response.json()).find(tab => tab.type === 'page' && tab.url.includes(`localhost:${webPort}`));
  });
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: ok, reject, timer } = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 未回應 ${method}`)); }, 8000);
    pending.set(id, { resolve: ok, reject: fail, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const value = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (value.exceptionDetails) throw new Error(value.exceptionDetails.exception?.description || value.exceptionDetails.text);
    return value.result.value;
  };
  const screenshot = async name => {
    await wait(350); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const act = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後須錄音才能繼續');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '目標注音有顯示');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1200);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('.action-prop') != null"));
    const positions = [];
    for (let frame = 0; frame < 16; frame++) {
      positions.push(await evaluate("document.querySelector('.action-actor').getBoundingClientRect().left"));
      await wait(100);
    }
    assert.ok(Math.max(...positions) - Math.min(...positions) > 12, `第 ${step + 1} 步錄音後服務生要移動：${positions.join(',')}`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.length > 0"), '結果要有鼓勵回饋');
    const expected = route === 0
      ? ['/img/restaurant/c03.webp', '/img/restaurant/c05.webp', '/img/adventure_actions/restaurant_napkin.png'][step]
      : ['/img/restaurant/c07.webp', '/img/adventure_actions/restaurant_water.png', '/img/adventure_actions/restaurant_ketchup.png'][step];
    const key = ['restaurant-main', 'restaurant-drink', 'restaurant-extra'][step];
    assert.ok(await evaluate(`document.querySelector('.action-placed[data-key="${key}"]')?.src.endsWith(${JSON.stringify(expected)})`), '服務生送來孩子選的物品並留在場景');
    assert.equal(await evaluate('document.querySelectorAll(".action-placed").length'), step + 1, '已送到桌上的選擇持續保留');
    if (step === 0) {
      const nearPlate = await evaluate(`(() => { const d=document.querySelector('.action-placed[data-key="restaurant-main"]').getBoundingClientRect(), girl=document.querySelector('.action-destination').getBoundingClientRect(); return {x:d.left+d.width/2,y:d.top+d.height/2,girlX:girl.left+girl.width*.72,girlY:girl.top+girl.height*.85,w:d.width,h:d.height}; })()`);
      assert.ok(nearPlate.w > 75 && nearPlate.h > 45, '主餐要清楚可見');
      assert.ok(Math.abs(nearPlate.x-nearPlate.girlX) < 150 && Math.abs(nearPlate.y-nearPlate.girlY) < 140, '主餐要落在女孩桌上盤子附近');
      if (!route) await screenshot('02_主餐送到桌上');
    }
    if (step === 1 && !route) await screenshot('03_飲料送到');
    if (step === 2 && !route) await screenshot('04_補充需求送到');
    if (route === 1) await screenshot(['08_義大利麵送上', '09_水送到', '10_番茄醬送來'][step]);
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${ADVENTURES.length}`));
  assert.ok(await evaluate("document.querySelector('[data-mission=restaurant_order]')?.textContent.includes('餐廳點餐')"));
  await screenshot('00_餐廳點餐選關直式');
  await evaluate("document.querySelector('[data-mission=restaurant_order]').click()");
  await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=restaurant_order]') != null"));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/img/restaurant/c11.webp')"), '初始顯示空桌女孩');
  assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 0, '初始桌面沒有未選餐點');
  await screenshot('01_初始空桌');
  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await act(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('餐點飲料到齊了')"), '結尾具體鼓勵並呈現點餐成果');
    assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 3, '主餐、飲料與補充品都留在桌上');
    if (!route) await screenshot('05_餐點送齊完成');
    else await screenshot('11_義大利麵分支完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok, fail) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const get = name => new Promise((ok, fail) => { const r=db.transaction(name,'readonly').objectStore(name).getAll(); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const [records,audios] = await Promise.all([get('records'),get('audio')]);
    return {records:records.filter(item=>item.missionId==='restaurant_order').length, audio:audios.length, bytes:audios.reduce((sum,item)=>sum+(item.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6, '兩條點餐路徑各完成三步並保存');
  assert.ok(saved.audio >= 6 && saved.bytes > 0, 'Chrome 錄到有內容的聲音');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=restaurant_order]') != null"));
  await evaluate("document.querySelector('[data-mission=restaurant_order]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式畫面沒有水平溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式選項完整可見');
  await screenshot('06_橫式預覽');

  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)}); const found=await Promise.all(['adventure_restaurant.js','img/adventure_actions/restaurant_water.png','img/adventure_actions/restaurant_napkin.png','img/adventure_actions/restaurant_ketchup.png'].map(async path=>!!await c.match(path))); return found.every(Boolean);})()`);
  assert.ok(cached, '餐廳資料和新增圖卡都已離線快取');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=restaurant_order]') != null"));
  await evaluate("document.querySelector('[data-mission=restaurant_order]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=restaurant_order]') != null"));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.complete && document.querySelector('.action-destination')?.naturalWidth > 0"), '離線重載後場景正常顯示');
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '離線直式畫面沒有溢出');
  await screenshot('07_離線重載直式');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log(`餐廳點餐直式與橫式驗收通過：六次真實錄音、兩條分支、送餐落點、結果保留及離線重載成功（${saved.bytes} 位元組）。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

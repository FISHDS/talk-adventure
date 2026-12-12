// 建立日期：2026-12-12。真實 Chrome 平板尺寸、假麥克風及離線重載驗收。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/tidy_room-preview');
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const n = server.address().port; server.close(() => ok(n)); });
  server.on('error', fail);
});
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等畫面更新 */ }
    await wait(100);
  }
  throw new Error('整理玩具瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-tidy-room-chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'], { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`
], { windowsHide: true, stdio: 'ignore' });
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
    const { ok, fail, timer } = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) fail(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 未回應 ${method}`)); }, 8000);
    pending.set(id, { ok, fail, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const screenshot = async name => {
    await wait(300); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const chosenSprites = ['img/tidy_room/toy_blocks.png', 'img/tidy_room/toy_car.png'];
  const play = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選完尚未說話不能跳關');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '顯示大注音');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1100);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.includes('真棒')"), '每一步都有鼓勵');
    const state = await evaluate(`(() => ({placed:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),left:parseFloat(n.style.left),top:parseFloat(n.style.top)})), destination:document.querySelector('.action-destination')?.getAttribute('src')}))()`);
    if (step === 0) {
      assert.ok(state.placed.some(item => item.key === 'tidy-toy' && item.src === chosenSprites[route]), '選中的玩具留在場景');
      await screenshot(route ? '02_選小車' : '01_選積木');
    }
    if (step === 1) {
      assert.ok(state.placed.some(item => item.key === 'tidy-toy' && item.src === chosenSprites[route] && item.top < 65), '收拾後同一件玩具留在角色手邊');
      assert.ok(state.placed.every(item => item.src === chosenSprites[route]), '沒有換成另一件玩具');
      await screenshot(route ? '04_抱起玩具' : '03_拿起玩具');
    }
    if (step === 2) {
      const item = state.placed.find(entry => entry.key === 'tidy-toy');
      assert.equal(item?.src, chosenSprites[route], '收納的是先前選的玩具');
      assert.ok(Math.abs(item.left - (route ? 75 : 76)) < 1, '玩具到達所選位置');
      assert.ok(Math.abs(item.top - (route ? 55 : 59)) < 1, '盒內或架上位置正確');
      assert.equal(state.destination, route ? 'img/tidy_room/toy_shelf.svg' : 'img/tidy_room/c07.webp');
      assert.equal(state.placed.filter(entry => entry.key === 'tidy-toy').length, 1, '移動後只有一份玩具');
      await screenshot(route ? '06_玩具放上架' : '05_玩具放進盒');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };
  const missionCount = ADVENTURES.length;
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await evaluate("document.querySelector('[data-mission=tidy_toys]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=tidy_toys]') != null"));
  await screenshot('00_整理玩具開場');
  for (const route of [0, 1]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await play(step, route, route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('房間真整齊')"));
    await screenshot(route ? '08_小車收納完成' : '07_積木收納完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const records = await new Promise((ok,fail)=>{const r=db.transaction('records','readonly').objectStore('records').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const audio = await new Promise((ok,fail)=>{const r=db.transaction('audio','readonly').objectStore('audio').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    return {records:records.filter(r=>r.missionId==='tidy_toys').length,audio:audio.length,bytes:audio.reduce((n,r)=>n+(r.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6); assert.ok(saved.audio >= 6 && saved.bytes > 0, '每一步都有真實假麥克風錄音');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await evaluate("document.querySelector('[data-mission=tidy_toys]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板不能水平溢出');
  await screenshot('09_橫式平板');
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  assert.ok(await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return (await Promise.all(['adventure_tidy_room.js','img/tidy_room/toy_blocks.png','img/tidy_room/toy_car.png','img/tidy_room/toy_shelf.svg'].map(p=>c.match(p)))).every(Boolean)})()`), '關卡與新增素材都已離線保存');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await evaluate("document.querySelector('[data-mission=tidy_toys]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=tidy_toys]') != null"));
  await screenshot('10_離線重開');
  console.log(`整理玩具驗收通過：六段錄音、積木與小車路線、兩種拿取方式、盒子與玩具架收納、橫式平板及離線重開。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

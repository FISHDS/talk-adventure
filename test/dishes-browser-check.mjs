// 建立日期：2026-12-12。用平板尺寸、假麥克風及離線重載走完飯後收拾兩條路線。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/dishes-preview');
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
  throw new Error('飯後收拾瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-dishes-chrome-'));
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
  const stage = () => evaluate(`(() => ({
    background:document.querySelector('.action-stage')?.dataset.background,
    placed:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),left:parseFloat(n.style.left)})),
    actor:parseFloat(document.querySelector('.action-actor')?.style.left)
  }))()`);
  const play = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選完尚未說話不能跳關');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '顯示大注音');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1200);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.includes('真棒') || document.querySelector('.adventure-result')?.textContent.includes('乾淨') || document.querySelector('.adventure-result')?.textContent.includes('謝謝')"), '每步都有鼓勵');
    const result = await stage();
    if (step === 0) {
      assert.ok(result.background.endsWith('dishes_cleared.png'), '餐具拿開後顯示尚未擦的桌面');
      assert.ok(result.placed.some(n => n.key === 'dishes-main' && n.src.endsWith(route ? 'c07.webp' : 'c03.webp')), '所選碗或杯留在旁邊');
      await screenshot(route ? '05_杯子放旁邊' : '02_碗放旁邊');
    }
    if (step === 1) {
      assert.ok(result.background.endsWith('dishes_clean.png'), '擦桌後飯粒水痕消失');
      assert.ok(result.placed.some(n => n.key === 'dishes-main'), '擦桌時餐具仍留著');
      await screenshot(route ? '06_紙巾擦淨' : '03_抹布擦淨');
    }
    if (step === 2) {
      const item = result.placed.find(n => n.key === 'dishes-main');
      assert.ok(item?.src.endsWith(route ? 'c07.webp' : 'c03.webp'), '最後仍是先前選的餐具');
      assert.ok(Math.abs(item.left - (route ? 83 : 25)) < 1, '餐具依選擇到籃子或水槽');
      assert.equal(result.placed.filter(n => n.key === 'dishes-main').length, 1, '舊位置不留重複餐具');
      await screenshot(route ? '07_請幫忙放水槽' : '04_放進餐具籃');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };
  const count = ADVENTURES.length;
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await screenshot('00_飯後收拾選關');
  await evaluate("document.querySelector('[data-mission=dishes_after_meal]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=dishes_after_meal]') != null"));
  await screenshot('01_飯後桌面');
  for (const route of [0, 1]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await play(step, route, route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('桌面也乾淨')"));
    await screenshot(route ? '09_杯子路線完成' : '08_碗路線完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const get = name => new Promise((ok,fail)=>{const r=db.transaction(name,'readonly').objectStore(name).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const [records,audio]=await Promise.all([get('records'),get('audio')]);
    return {records:records.filter(r=>r.missionId==='dishes_after_meal').length,audio:audio.length,bytes:audio.reduce((n,r)=>n+(r.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6); assert.ok(saved.audio >= 6 && saved.bytes > 0, '六段錄音須有聲音資料');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await evaluate("document.querySelector('[data-mission=dishes_after_meal]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板不能水平溢出');
  await screenshot('10_橫式平板');
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  assert.ok(await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return (await Promise.all(['adventure_dishes.js','img/adventure_actions/dishes_kitchen.png','img/adventure_actions/dishes_cleared.png','img/adventure_actions/dishes_clean.png','img/adventure_actions/dishes_towel.svg','img/adventure_actions/dishes_basket.svg'].map(p=>c.match(p)))).every(Boolean)})()`), '場景與紙巾已離線保存');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await evaluate("document.querySelector('[data-mission=dishes_after_meal]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=dishes_after_meal]') != null"));
  await screenshot('11_離線重開');
  console.log(`飯後收拾驗收通過：六段有聲錄音、兩條路線、餐具留存、桌面清潔、橫式平板與離線重開。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

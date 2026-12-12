// 建立日期：2026-12-12。用真實 Chrome 假麥克風驗收睡前關卡與離線畫面。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'test', 'preview_bedtime');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等畫面或錄音準備好 */ }
    await wait(120);
  }
  throw new Error('睡前準備關瀏覽器驗收逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-bedtime-chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
  '--disable-gpu-sandbox', '--in-process-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
  `http://localhost:${webPort}/`], { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(900) });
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
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 未回應 ${method}`)); }, 10000);
    pending.set(id, { resolve: ok, reject: fail, timer }); ws.send(JSON.stringify({ id, method, params }));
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

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(async () => await evaluate("document.querySelectorAll('.adventure-tile').length") === ADVENTURES.length);
  assert.ok(await evaluate("document.querySelector('[data-mission=bedtime_routine]')?.textContent.includes('睡前準備')"));
  await screenshot('01_選關直式');
  await evaluate("document.querySelector('[data-mission=bedtime_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bedtime_routine]') != null"));
  await screenshot('02_臥室初始');

  const perform = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    const expectedScene = await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"] img').src`);
    const before = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,placed:document.querySelectorAll('.action-placed').length}))()");
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '錄音前不能跳步');
    const waiting = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,p:!!document.querySelector('.action-prop')}))()");
    assert.equal(waiting.x, before.x, `第 ${step + 1} 步選圖後小兔還在原位`);
    assert.equal(waiting.bg, before.bg, `第 ${step + 1} 步選圖後場景還沒變`);
    assert.equal(waiting.p, false, `第 ${step + 1} 步錄音前沒有先表演`);
    if (step === 0 && route === 0) await screenshot('03_選好等待開口');

    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(900);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"), 30000);
    const after = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,placed:[...document.querySelectorAll('.action-placed')].map(x=>({key:x.dataset.key,src:x.src})),result:document.querySelector('.adventure-result')?.innerText}))()");
    assert.ok(after.result?.length > 0, '每一步都有鼓勵回饋');
    assert.equal(after.bg, expectedScene, `第 ${step + 1} 步錄音後切換成小兔實際行動場景`);
    assert.equal(after.placed.length, 0, '成果直接呈現在場景，沒有浮動的動作圖卡');
    if (step === 0 && route === 0) await screenshot('04_刷牙場景成果留畫面');
    if (step === 1 && route === 0) await screenshot('05_睡前準備場景');
    if (step === 2 && route === 0) await screenshot('06_完成上床準備');
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await perform(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('睡前準備好了')"));
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok, fail) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    return new Promise((ok, fail) => { const r=db.transaction('records','readonly').objectStore('records').getAll(); r.onsuccess=()=>ok(r.result.filter(item=>item.missionId==='bedtime_routine').length); r.onerror=()=>fail(r.error); });
  })()`);
  assert.equal(saved, 6, '兩條路線各保存三次說話紀錄');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bedtime_routine]') != null"));
  await evaluate("document.querySelector('[data-mission=bedtime_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bedtime_routine]') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有水平溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式平板可同時看見場景和說話選項');
  await screenshot('07_橫式平板');

  const sw = await readFile(join(root, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'bedtime'"), '睡前圖卡列入離線清單');
  assert.ok(sw.includes('adventure_bedtime.js'), '睡前關卡程式列入離線清單');
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = sw.match(/const CACHE = '([^']+)'/)[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return !!await c.match('adventure_bedtime.js')&&!!await c.match('img/bedtime/bg.webp')&&!!await c.match('img/bedtime/actions/brush.png')&&!!await c.match('img/bedtime/actions/plush.png');})()`);
  assert.ok(cached, '睡前關卡和圖卡已進入離線快取');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 30000);
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bedtime_routine]') != null"));
  await evaluate("document.querySelector('[data-mission=bedtime_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bedtime_routine]') != null"));
  await until(() => evaluate("document.querySelector('.adventure-scene').complete && document.querySelector('.adventure-scene').naturalWidth > 0"), 15000);
  assert.ok(await evaluate("document.querySelector('.adventure-scene').naturalWidth > 0"), '離線重載後臥室場景仍可見');
  await screenshot('08_離線重載');
  console.log(`睡前準備關瀏覽器驗收通過：Chrome 假麥克風保存 ${saved} 段錄音，兩條分支完整；直式、橫式與離線重載正常。截圖：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

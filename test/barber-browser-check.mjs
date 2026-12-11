import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/barber-preview');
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
  throw new Error('理髮店瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-barber-chrome-'));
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
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後尚未錄音，不能繼續');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '目標注音需清楚顯示');
    if (route === 0 && step === 0) await screenshot('01_選好準備方式');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1200);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
    const positions = [];
    for (let frame = 0; frame < 10; frame++) {
      positions.push(await evaluate("document.querySelector('.action-actor').getBoundingClientRect().left"));
      if (route === 0 && step === 0 && frame === 2) await screenshot('02_開口後角色準備');
      await wait(90);
    }
    assert.ok(Math.max(...positions) - Math.min(...positions) > 12, `第 ${step + 1} 步錄音後角色要移動`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.length > 0"), '結果須有鼓勵回饋');
    if (step === 0) {
      const expected = choice === 0 ? '/img/barber/c06.webp' : '/img/barber/c02.webp';
      assert.ok(await evaluate(`document.querySelector('.action-placed')?.src.endsWith(${JSON.stringify(expected)})`), '所選準備工具要留在場景');
    }
    if (step === 1) {
      const hair = choice === 0 ? 'barber_short.png' : 'barber_fringe.png';
      assert.ok(await evaluate(`document.querySelector('.action-destination')?.src.endsWith(${JSON.stringify(hair)})`), '剪好的髮型必須在被理髮孩子頭上');
      assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"barber/c01.webp\"]') != null"), '剪刀要留在理髮場景');
      const hairRect = await evaluate("(() => { const r=document.querySelector('.action-destination').getBoundingClientRect(); return {w:r.width,h:r.height}; })()");
      assert.ok(hairRect.w > 210 && hairRect.h > 220, '新髮型圖要夠大且清楚可見');
      if (route === 0) await screenshot('03_剪髮成果短髮');
      else await screenshot('07_剪髮成果瀏海');
    }
    if (step === 2) {
      const hair = route === 0 ? 'barber_short.png' : 'barber_fringe.png';
      assert.ok(await evaluate(`document.querySelector('.action-destination')?.src.endsWith(${JSON.stringify(hair)})`), '最後仍保留已剪好的髮型');
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), 3, '準備、剪刀與最後選擇都留在場景');
      const overlap = await evaluate(`(() => { const a=document.querySelector('.action-placed[data-key="barber-finish"]').getBoundingClientRect(), b=document.querySelector('.action-destination').getBoundingClientRect(); return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))/(a.width*a.height); })()`);
      assert.ok(overlap < 0.3, '鏡子不能遮住被理髮孩子');
      if (route === 0) await screenshot('04_照鏡完成');
      else await screenshot('08_梳髮完成');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-tile').length").then(count => count === ADVENTURES.length));
  assert.ok(await evaluate("document.querySelector('[data-mission=barber_shop]')?.textContent.includes('理髮店剪頭髮')"));
  await screenshot('00_理髮店選關直式');
  await evaluate("document.querySelector('[data-mission=barber_shop]').click()");
  await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=barber_shop]') != null"));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/img/barber/c13.webp')"));
  await screenshot('00a_理髮店初始場景');
  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await act(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('你剪好頭髮')"), '結尾具體說出理髮成果');
    if (route === 0) await screenshot('05_理髮任務完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok, fail) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const get = name => new Promise((ok, fail) => { const r=db.transaction(name,'readonly').objectStore(name).getAll(); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const [records,audios] = await Promise.all([get('records'),get('audio')]);
    return {records:records.filter(item=>item.missionId==='barber_shop').length, audio:audios.length, bytes:audios.reduce((sum,item)=>sum+(item.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6, '兩條髮型路徑各錄完三步並保存');
  assert.ok(saved.audio >= 6 && saved.bytes > 0, '瀏覽器實際產生有內容的錄音');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=barber_shop]') != null"));
  await evaluate("document.querySelector('[data-mission=barber_shop]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '桌面畫面沒有水平溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式桌面選項要完整顯示');
  await screenshot('09_橫式桌面預覽');
  const cacheFiles = await readFile(join(root, 'sw.js'), 'utf8');
  assert.ok(cacheFiles.includes("'adventure_barber.js'"));
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 60000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)}); const found=await Promise.all(['adventure_barber.js','img/adventure_actions/barber_short.png','img/adventure_actions/barber_fringe.png'].map(async path=>!!await c.match(path))); return found.every(Boolean);})()`);
  assert.ok(cached, '理髮店資料和成果圖已進離線快取');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=barber_shop]') != null"));
  await evaluate("document.querySelector('[data-mission=barber_shop]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=barber_shop]') != null"));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.complete && document.querySelector('.action-destination')?.naturalWidth > 0"), '離線重載後仍載入理髮場景');
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '離線直式平板沒有水平溢出');
  await screenshot('10_離線重載預覽');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log(`理髮店電腦與直式平板驗收通過：三步各需錄音才演出、兩種髮型分支成立、錄音 ${saved.records} 段共 ${saved.bytes} 位元組、離線重載成功。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

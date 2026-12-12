// 建立日期：2026-12-11。用真實 Chrome 假麥克風驗收廁所流程、畫面與離線重載。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'reports', 'restroom-preview');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等頁面或錄音準備好 */ }
    await wait(120);
  }
  throw new Error('上廁所與洗手關瀏覽器驗收逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-restroom-chrome-'));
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
    await wait(350); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(async () => await evaluate("document.querySelectorAll('.adventure-tile').length") === ADVENTURES.length);
  assert.ok(await evaluate("document.querySelector('[data-mission=borrow_toy]') != null"), '原有生活冒險仍在');
  assert.ok(await evaluate("document.querySelector('[data-mission=restroom_hygiene]')?.textContent.includes('上廁所與洗手')"));
  await screenshot('00_選關直式');
  await evaluate("document.querySelector('[data-mission=restroom_hygiene]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=restroom_hygiene]') != null"));
  assert.ok(await evaluate("document.querySelector('.adventure-scene').src.endsWith('/restroom_hallway.webp')"));
  await screenshot('01_走廊初始');

  const perform = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    const before = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,d:!!document.querySelector('.action-destination'),p:!!document.querySelector('.action-prop')}))()");
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '說完錄音前不能跳到下一步');
    const waiting = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,d:!!document.querySelector('.action-destination'),p:!!document.querySelector('.action-prop')}))()");
    assert.equal(waiting.x, before.x, `第 ${step + 1} 步選圖後角色先維持原位`);
    assert.equal(waiting.bg, before.bg, `第 ${step + 1} 步選圖後場景尚未變化`);
    assert.equal(waiting.p, false, `第 ${step + 1} 步尚未錄音，物件不能先移動`);
    if (step === 0 && choice === 1) assert.equal(waiting.d, false, '請求陪同後須錄音才顯示大人同行');
    if (step === 2) assert.equal(waiting.d, false, '洗手用品選好後錄音前不先顯示洗手結果');
    if (step === 0 && route === 0) await screenshot('02_選圖尚未錄音');

    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1200);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    if (step === 1) {
      await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
      const actionView = await evaluate("(() => ({bg:document.querySelector('.adventure-scene').src,prop:document.querySelector('.action-prop')?.src}))()");
      assert.ok(actionView.bg.endsWith(choice === 0 ? '/restroom_toilet_button.webp' : '/restroom_toilet_handle.webp'), '錄音後先顯示所選沖水方式及未沖水的馬桶');
      assert.ok(actionView.prop?.endsWith(choice === 0 ? '/restroom_button_press.webp' : '/restroom_handle_pull.webp'), '角色執行對應的按鈕或把手動作');
      await wait(1000);
      assert.ok(await evaluate("document.querySelector('.action-actor').getBoundingClientRect().right < document.querySelector('.action-stage').getBoundingClientRect().left + document.querySelector('.action-stage').getBoundingClientRect().width * .52"), '角色站在馬桶左側，沒有坐到馬桶上');
      await screenshot(route === 0 ? '05a_角色按鈕沖水' : '06a_角色拉把手沖水');
    }
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"), 30000);
    const after = await evaluate("(() => ({x:document.querySelector('.action-actor').getBoundingClientRect().left,bg:document.querySelector('.adventure-scene').src,d:document.querySelector('.action-destination')?.src,p:document.querySelector('.action-prop')?.src,placed:[...document.querySelectorAll('.action-placed')].map(x=>x.src),result:document.querySelector('.adventure-result')?.innerText}))()");
    assert.ok(Math.abs(after.x - before.x) > 12, `第 ${step + 1} 步錄到聲音後角色有移動`);
    assert.ok(after.result?.length > 0, '每步都顯示鼓勵回饋');
    if (step === 0) {
      assert.ok(after.bg.endsWith('/restroom_stalls.webp'), '走到關好的廁所隔間外');
      assert.equal(Boolean(after.d), choice === 1, '只有請大人陪同路線顯示陪伴的大人');
      if (choice === 1) assert.ok(after.d.endsWith('/restroom_caregiver.webp'));
      await screenshot(route ? '04_大人陪同結果' : '03_自己表達結果');
    } else if (step === 1) {
      const filename = choice === 0 ? 'restroom_flush_button.webp' : 'restroom_flush_handle.webp';
      assert.ok(after.bg.endsWith(`/${filename}`), '按鈕和把手有各自的沖水結果場景');
      assert.equal(after.placed.some(src => src.includes('restroom_') && (src.endsWith('/restroom_button_press.webp') || src.endsWith('/restroom_handle_pull.webp'))), false, '沖水結果以場景呈現，沒有手部插圖遮住馬桶');
      await screenshot(choice === 0 ? '05_按鈕沖水結果' : '06_把手沖水結果');
    } else {
      assert.ok(after.bg.endsWith('/restroom/bg.webp'));
      assert.ok(after.d?.endsWith('/restroom/c12.webp'), '結果呈現洗手台洗手畫面');
      const soapFile = choice === 0 ? '/restroom/c05.webp' : '/restroom/c08.webp';
      assert.ok(after.placed.some(src => src.endsWith(soapFile)), '所選肥皂用品留在畫面');
      await screenshot(route ? '08_洗手乳洗手成果' : '07_肥皂洗手成果');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await perform(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('小手洗乾淨')"));
    await screenshot(route ? '10_洗手乳路線完成' : '09_肥皂路線完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok, fail) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const get = name => new Promise((ok, fail) => { const r=db.transaction(name,'readonly').objectStore(name).getAll(); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const [records,audios] = await Promise.all([get('records'),get('audio')]);
    const selected=records.filter(item=>item.missionId==='restroom_hygiene');
    return {records:selected.length,audios:audios.length,bytes:audios.reduce((sum,item)=>sum+(item.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6, '兩條主要路線各保存三次說話紀錄');
  assert.ok(saved.audios >= 6 && saved.bytes > 0, '假麥克風實際錄到可保存的聲音');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=restroom_hygiene]') != null"));
  await evaluate("document.querySelector('[data-mission=restroom_hygiene]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=restroom_hygiene]') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有水平溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式選項完整顯示');
  await screenshot('11_橫式初始場景');

  const sw = await readFile(join(root, 'sw.js'), 'utf8');
  for (const path of ['adventure_restroom.js','img/adventure_actions/restroom_hallway.webp','img/adventure_actions/restroom_stalls.webp','img/adventure_actions/restroom_toilet_button.webp','img/adventure_actions/restroom_toilet_handle.webp','img/adventure_actions/restroom_flush_button.webp','img/adventure_actions/restroom_flush_handle.webp','img/adventure_actions/restroom_button_press.webp','img/adventure_actions/restroom_handle_pull.webp','img/adventure_actions/restroom_caregiver.webp']) assert.ok(sw.includes(`'${path}'`), `離線清單缺少 ${path}`);
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = sw.match(/const CACHE = '([^']+)'/)[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});const found=await Promise.all(['adventure_restroom.js','img/adventure_actions/restroom_hallway.webp','img/adventure_actions/restroom_toilet_button.webp','img/adventure_actions/restroom_toilet_handle.webp','img/adventure_actions/restroom_flush_button.webp','img/adventure_actions/restroom_flush_handle.webp','img/adventure_actions/restroom_caregiver.webp'].map(async path=>!!await c.match(path)));return found.every(Boolean);})()`);
  assert.ok(cached, '關卡資料與兩種沖水成果都已離線快取');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 30000);
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=restroom_hygiene]') != null"));
  await evaluate("document.querySelector('[data-mission=restroom_hygiene]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=restroom_hygiene]') != null"));
  assert.ok(await evaluate("document.querySelector('.adventure-scene').complete && document.querySelector('.adventure-scene').naturalWidth > 0"), '離線重載後場景圖片仍可見');
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '離線直式平板沒有水平溢出');
  await screenshot('12_離線重載');
  console.log(`上廁所與洗手關瀏覽器驗收通過：錄到 ${saved.records} 段有內容的聲音；兩種沖水及陪同分支成功；橫式、直式與離線重載正常。截圖：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

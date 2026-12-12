// 建立日期：2026-12-12。用直式、橫式平板與假麥克風走完兩條洗衣路線。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/laundry-preview-final');
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const n = server.address().port; server.close(() => ok(n)); });
  server.on('error', fail);
});
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等畫面載入 */ }
    await wait(100);
  }
  throw new Error('洗衣服瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-laundry-chrome-'));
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
  const snapshot = () => evaluate(`(() => ({
    background:document.querySelector('.action-stage')?.dataset.background,
    destination:document.querySelector('.action-destination')?.getAttribute('src'),
    actor:parseFloat(document.querySelector('.action-actor')?.style.left),
    placed:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),left:parseFloat(n.style.left),top:parseFloat(n.style.top)})),
    stage:document.querySelector('.action-stage')?.dataset.mission
  }))()`);
  const play = async (step, choice, selections, scenario) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    if (step === 1) assert.equal(await evaluate("document.querySelector('.action-destination') == null"), true, '還沒開口時，洗衣盆不會先出現');
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選好圖還要開口才能往下');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '顯示大注音');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1100);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.trim().length > 0"), '每步都給鼓勵回饋');
    const result = await snapshot();
    assert.equal(result.stage, 'laundry_day');
    if (step === 0) {
      const item = result.placed.find(node => node.key === 'laundry-clothes');
      const pants = selections[0] === 1;
      assert.ok(item?.src.endsWith(pants ? 'c04.webp' : 'c05.webp'), '第一步留下所選衣物');
      assert.ok(Math.abs(item.left - 67) < 1 && Math.abs(item.top - 59) < 1, '衣物停在小熊手邊');
      assert.ok(Math.abs(item.left - result.actor) < 10, '衣物貼近小熊而不是留在房間另一側');
      if (scenario < 2) await screenshot(pants ? '02_小熊拿長褲' : '02_小熊拿紅衣');
    }
    if (step === 1) {
      const item = result.placed.find(node => node.key === 'laundry-clothes');
      const pants = selections[0] === 1;
      const handwash = selections[1] === 1;
      assert.ok(item?.src.endsWith(pants ? 'c04.webp' : 'c05.webp'), '小熊帶著剛才挑的衣物');
      assert.ok(Math.abs(item.left - (handwash ? 43 : 14)) < 1, '衣物移到手洗盆或洗衣機門');
      assert.equal(Boolean(result.destination?.endsWith('laundry_basin.png')), handwash, '手洗出現洗衣盆，機洗使用背景中的洗衣機');
      assert.ok(Math.abs(result.actor - (handwash ? 56 : 27)) < 1, '同一隻小熊走到洗衣盆或洗衣機旁');
      if (scenario === 0) await screenshot(handwash ? '03_小熊手洗衣服' : '03_小熊把衣服放進洗衣機');
    }
    if (step === 2) {
      const item = result.placed.find(node => node.key === 'laundry-clothes');
      const pants = selections[0] === 1;
      const handwash = selections[1] === 1;
      const fold = selections[2] === 1;
      const folded = `laundry_folded_${pants ? 'navy' : 'red'}.png`;
      assert.ok(item?.src.endsWith(fold ? folded : (pants ? 'c04.webp' : 'c05.webp')), '摺衣後保留原本挑的衣物顏色與類型');
      assert.ok(Math.abs(item.top - (fold ? 47 : 27)) < 1, '衣物依選擇移到衣架或摺衣處');
      assert.equal(Boolean(result.destination?.endsWith('laundry_basin.png')), handwash, '手洗盆留在場景，機洗成果在洗衣機旁');
      if (scenario < 2 || (scenario === 2 && fold)) await screenshot(fold ? (pants ? '04_深藍長褲摺好了' : '04_紅衣摺好了') : '04_衣服晾好了');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  const count = ADVENTURES.length;
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  assert.ok(await evaluate("document.querySelector('[data-mission=laundry_day]')?.textContent.includes('洗衣服')"), '關卡列在生活冒險');
  await screenshot('00_洗衣服選關');
  await evaluate("document.querySelector('[data-mission=laundry_day]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=laundry_day]') != null"));
  await screenshot('01_洗衣場景');
  const paths = [[0, 0, 0], [1, 1, 1], [0, 0, 1]];
  for (const [scenario, selections] of paths.entries()) {
    if (scenario > 0) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await play(step, selections[step], selections, scenario);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('整理好了')"));
    await screenshot(['05_機洗與晾紅衣完成', '06_手洗與摺深藍長褲完成', '07_機洗與摺紅衣完成'][scenario]);
  }
  const saved = await evaluate(`(async () => {
    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const get=name=>new Promise((ok,fail)=>{const r=db.transaction(name,'readonly').objectStore(name).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const [records,audio]=await Promise.all([get('records'),get('audio')]);
    return {records:records.filter(r=>r.missionId==='laundry_day').length,audio:audio.length,bytes:audio.reduce((n,r)=>n+(r.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 9, '三種生活流程各保存三次開口');
  assert.ok(saved.audio >= 9 && saved.bytes > 0, '假麥克風留下錄音資料');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await evaluate("document.querySelector('[data-mission=laundry_day]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');
  await screenshot('08_橫式平板');
  try { await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000); }
  catch (error) {
    const state = await evaluate("navigator.serviceWorker.getRegistrations().then(rs=>rs.map(r=>({scope:r.scope,installing:r.installing?.state,waiting:r.waiting?.state,active:r.active?.state,controller:!!navigator.serviceWorker.controller})))").catch(() => 'unavailable');
    throw new Error(`離線快取安裝逾時：${JSON.stringify(state)}；${error.message}`);
  }
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  assert.ok(await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return (await Promise.all(['adventure_laundry.js','img/laundry/bg.webp','img/laundry/scene.webp','img/adventure_actions/laundry_basin.png','img/adventure_actions/laundry_folded_red.png','img/adventure_actions/laundry_folded_navy.png'].map(p=>c.match(p)))).every(Boolean)})()`), '關卡、洗衣盆與兩款摺衣圖已離線保存');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await evaluate("document.querySelector('[data-mission=laundry_day]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=laundry_day]') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '離線直式平板沒有橫向溢出');
  await screenshot('09_離線重開');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log(`洗衣服平板驗收通過：九次有聲開口、紅衣與長褲的摺衣圖、機洗與手洗畫面、橫式與離線重開。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

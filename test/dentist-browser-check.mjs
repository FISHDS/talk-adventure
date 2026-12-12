import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/dentist-preview');
const missionCount = ADVENTURES.length;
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
  throw new Error('看牙醫瀏覽器檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-dentist-chrome-'));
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
  const recordChoice = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後一定要錄音才能推進');
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '大注音要顯示');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1200);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.trim().length > 0"), '每步都要有鼓勵回饋');
    const stageData = await evaluate(`(() => {
      const dest=document.querySelector('.action-destination');
      const placed=[...document.querySelectorAll('.action-placed')].map(node=>({key:node.dataset.key,src:node.src}));
      return {destination:dest?.src || '', placed, stage:document.querySelector('.action-stage')?.getAttribute('data-mission')};
    })()`);
    assert.equal(stageData.stage, 'dentist_checkup');
    if (step === 0) {
      const expected = route === 0 ? 'dentist_child_seated.png' : 'dentist_child_bib.png';
      assert.ok(stageData.destination.endsWith(expected), '錄音後孩子依選擇坐好或戴上圍兜');
      assert.ok(await evaluate("document.querySelector('.action-destination')?.complete && document.querySelector('.action-destination')?.naturalWidth > 0"));
      if (!route) await screenshot('02_坐好或戴圍兜');
    }
    if (step === 1) {
      if (route === 0) {
        const actorLeft = await evaluate("parseFloat(document.querySelector('.action-actor').style.left)");
        assert.ok(actorLeft > 62 && actorLeft < 68, '牙醫站在椅旁，用手上牙鏡檢查');
        assert.ok(!stageData.placed.some(item => item.key === 'dentist-check'), '不再把第二支牙鏡放在孩子臉旁');
      } else {
        assert.ok(stageData.placed.some(item => item.key === 'dentist-check' && item.src.endsWith('/img/adventure_actions/dentist_exam_light.png')), '小燈照著牙齒並留下');
      }
      const seatedImage = route === 0 ? 'dentist_child_seated.png' : 'dentist_child_bib.png';
      assert.ok(stageData.destination.endsWith(seatedImage), '牙醫檢查時仍保留孩子的準備結果');
      if (!route) await screenshot('03_牙醫用手上牙鏡檢查');
      else await screenshot('08_小燈檢查成果');
    }
    if (step === 2) {
      const expected = route === 0 ? '/img/dentist/c12.webp' : '/img/dentist/c11.webp';
      assert.ok(stageData.destination.endsWith(expected), '漱口或學刷牙要反映在孩子身上');
      if (route === 0) {
        const actorLeft = await evaluate("parseFloat(document.querySelector('.action-actor').style.left)");
        assert.ok(actorLeft > 40 && actorLeft < 52, '牙醫留在畫面中央並看得到');
      } else {
        assert.ok(stageData.placed.some(item => item.key === 'dentist-check'), '檢查燈持續留在場景');
      }
      if (!route) await screenshot('04_漱口完成');
      else await screenshot('09_牙醫示範刷牙');
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  assert.ok(await evaluate("document.querySelector('[data-mission=dentist_checkup]')?.textContent.includes('看牙醫')"));
  await screenshot('00_看牙醫選關直式');
  await evaluate("document.querySelector('[data-mission=dentist_checkup]').click()");
  await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=dentist_checkup]') != null"));
  assert.equal(await evaluate("document.querySelector('.action-destination') == null"), true, '開場診療椅保持空白');
  await screenshot('01_空診療椅');
  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await recordChoice(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('牙齒檢查完成')"), '結尾要具體鼓勵完成牙齒檢查');
    if (!route) await screenshot('05_看診任務完成');
    else await screenshot('10_圍兜與刷牙分支完成');
  }
  const saved = await evaluate(`(async () => {
    const db = await new Promise((ok, fail) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const get = name => new Promise((ok, fail) => { const r=db.transaction(name,'readonly').objectStore(name).getAll(); r.onsuccess=()=>ok(r.result); r.onerror=()=>fail(r.error); });
    const [records,audios] = await Promise.all([get('records'),get('audio')]);
    return {records:records.filter(item=>item.missionId==='dentist_checkup').length, audio:audios.length, bytes:audios.reduce((sum,item)=>sum+(item.blob?.size||0),0)};
  })()`);
  assert.equal(saved.records, 6, '兩條牙醫流程都保存三個選擇');
  assert.ok(saved.audio >= 6 && saved.bytes > 0, '假麥克風錄出有內容的聲音');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await evaluate("document.querySelector('[data-mission=dentist_checkup]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式畫面沒有水平溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式選項完整顯示');
  await screenshot('06_橫式平板');

  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)}); const paths=['adventure_dentist.js','img/adventure_actions/dentist_child_seated.png','img/adventure_actions/dentist_child_bib.png','img/adventure_actions/dentist_exam_light.png','img/adventure_actions/dentist_mirror_doctor.png']; const found=await Promise.all(paths.map(async path=>!!await c.match(path))); return found.every(Boolean);})()`);
  assert.ok(cached, '牙醫資料與新增圖卡已離線快取');
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await evaluate("document.querySelector('[data-mission=dentist_checkup]').click()");
  await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=dentist_checkup]') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '離線直式畫面沒有溢出');
  await screenshot('07_離線重載直式');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  console.log(`看牙醫直式與橫式驗收通過：六次有聲錄音、座椅與圍兜分支、牙鏡與小燈檢查、漱口與學刷牙分支、結果保留及離線重載成功（${saved.bytes} 位元組）。預覽：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

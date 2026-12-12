// 建立日期：2026-12-12。Chrome 假麥克風、平板版面與離線驗收。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'reports/test/bath');
const mission = ADVENTURES.find(item => item.id === 'bath_routine');
let layout = '直向';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch { /* 等待頁面準備 */ }
    await wait(100);
  }
  throw new Error('Chrome 等待逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-bath-chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'], { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`
], { windowsHide: true, stdio: 'ignore' });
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
    const { ok, fail, timer } = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) fail(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 指令逾時：${method}`)); }, 12000);
    pending.set(id, { ok, fail, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const screenshot = async name => {
    await wait(250); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const stage = () => evaluate(`(() => ({
    background:document.querySelector('.action-stage')?.dataset.background,
    placed:[...document.querySelectorAll('.action-placed')].map(node=>{const actor=document.querySelector('.action-actor').getBoundingClientRect();const item=node.getBoundingClientRect();return {key:node.dataset.key,src:node.getAttribute('src'),overlap:actor.left<item.right&&actor.right>item.left&&actor.top<item.bottom&&actor.bottom>item.top}}),
    actor:parseFloat(document.querySelector('.action-actor')?.style.left),
    actorSrc:document.querySelector('.action-actor')?.getAttribute('src')
  }))()`);
  const count = ADVENTURES.length;
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${count}`));
  await screenshot('01_冒險清單直向');
  await evaluate("document.querySelector('[data-mission=bath_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bath_routine]') != null"));
  await screenshot('02_浴室開場');

  const play = async (step, choice, route) => {
    await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    const image = await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"] img').getAttribute('src')`);
    const before = await stage();
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '說話前不能前進');
    if (step === 0 && route === 0 && layout === '直向') {
      await evaluate(`(() => { const proto=AudioContext.prototype; proto.__bathGetData ||= proto.createAnalyser; proto.createAnalyser=function(...args){const analyser=proto.__bathGetData.apply(this,args);const read=analyser.getByteTimeDomainData.bind(analyser);analyser.getByteTimeDomainData=(array)=>window.__bathSilent?array.fill(128):read(array);return analyser};window.__bathSilent=true; })()`);
      await evaluate("document.querySelector('[data-action=adventure-record]').click()");
      await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
      await wait(800);
      await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
      await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
      assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '無聲錄音不可前進');
      assert.equal((await stage()).actor, before.actor, '無聲時角色保持原位');
      await screenshot('03_無聲停在原地');
      const quiet = await stage();
      assert.equal(quiet.actorSrc, mission.mascot, '無聲時角色不開始洗澡動作');
      assert.equal(quiet.placed.length, 0, '無聲時用品不會到角色手邊');
      await evaluate('window.__bathSilent=false');
    }
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1000);
    await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"), 20000);
    const after = await stage();
    assert.ok(after.placed.some(item => item.src === image), `第 ${step + 1} 步所選物品要留在場景`);
    assert.deepEqual(after.placed.map(item => item.key).sort(), [['bath-wash'],['bath-rinse'],['bath-towel']][step], `第 ${step + 1} 步只留當下成果，用過的工具回到場景`);
    assert.ok(after.actorSrc.endsWith(['bath_wash_pose.png','bath_rinse_pose.png','bath_dry_pose.png'][step]), `第 ${step + 1} 步要顯示小河馬的動作姿勢`);
    assert.equal(after.placed.find(item => item.key === ['bath-wash','bath-rinse','bath-towel'][step])?.overlap, true, `第 ${step + 1} 步用品要到小河馬手邊`);
    assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.length > 0"), '完成後要顯示鼓勵');
    await screenshot(`${layout}_路線${route + 1}_第${step + 1}步完成`);
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  };

  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await play(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('澡洗好了，真棒！')"));
    await screenshot(`${layout}_路線${route + 1}_完成`);
  }
  layout = '橫向';
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bath_routine]') != null"));
  await evaluate("document.querySelector('[data-mission=bath_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bath_routine]') != null"));
  await screenshot('橫向_浴室開場');
  for (const [route, choices] of [[0, [0, 0, 0]], [1, [1, 1, 1]]]) {
    if (route) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    for (let step = 0; step < 3; step++) await play(step, choices[step], route);
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    await screenshot(`橫向_路線${route + 1}_完成`);
  }
  const saved = await evaluate(`(async()=>{const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const rows=await new Promise((ok,fail)=>{const r=db.transaction('records','readonly').objectStore('records').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});return rows.filter(row=>row.missionId==='bath_routine').length})()`);
  assert.equal(saved, 12, '直橫兩條路線的十二次有聲選擇都要保存');

  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bath_routine]') != null"));
  await evaluate("document.querySelector('[data-mission=bath_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage') != null"));
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫向平板不可水平溢出');
  await screenshot('橫向_選擇畫面');

  const sw = await readFile(join(root, 'sw.js'), 'utf8');
  const cacheName = sw.match(/const CACHE = '([^']+)'/)[1];
  await until(() => evaluate('navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)'), 120000);
  assert.ok(await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return (await Promise.all(['adventure_bath.js','img/adventure_actions/bath_bg.webp','img/adventure_actions/bath_scene.webp','img/adventure_actions/bath_rinse_cup.png','img/adventure_actions/bath_towel_purple.png','img/adventure_actions/bath_wash_pose.png','img/adventure_actions/bath_rinse_pose.png','img/adventure_actions/bath_dry_pose.png','img/bath/mascot.webp','img/bath/c03.webp','img/bath/c04.webp'].map(path=>c.match(path)))).every(Boolean)})()`), '洗澡冒險程式與專屬圖片都要進離線快取');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=bath_routine]') != null"));
  await evaluate("document.querySelector('[data-mission=bath_routine]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=bath_routine]') != null"));
  await until(() => evaluate("document.querySelector('.adventure-scene').complete && document.querySelector('.adventure-scene').naturalWidth > 0"));
  await screenshot('離線可開啟');
  console.log(`洗澡冒險 Chrome 驗收通過；已保存 ${saved} 次收音、六個分支截圖、直橫平板與離線畫面：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(400);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

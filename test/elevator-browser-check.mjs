// 建立日期：2026-12-12。搭電梯關卡以 Chrome 假麥克風跑完兩路及離線重載。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'reports', 'elevator-preview');
const mission = ADVENTURES.find(item => item.id === 'elevator_ride');
assert.ok(mission, '要顯示搭電梯關卡');
const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)?.[1];
assert.ok(cacheName);
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const freePort = () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); });
  server.on('error', reject);
});
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
function toneWav(seconds = 6) {
  const rate = 44100, frames = rate * seconds, data = Buffer.alloc(frames * 2);
  for (let i = 0; i < frames; i++) data.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 440 * i / rate) * 9000), i * 2);
  const wav = Buffer.alloc(44 + data.length);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + data.length, 4); wav.write('WAVE', 8);
  wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(data.length, 40); data.copy(wav, 44);
  return wav;
}
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await Promise.race([fn(), wait(700).then(() => null)]); if (value) return value; } catch (_) { /* 等瀏覽器準備好 */ }
    await wait(150);
  }
  throw new Error('搭電梯瀏覽器檢查逾時');
}

const webPort = await freePort();
const debugPort = await freePort();
const profile = await mkdtemp(join(import.meta.dirname, '.elevator-chrome-'));
const tonePath = join(profile, 'recording-check.wav');
await writeFile(tonePath, toneWav());
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--use-file-for-fake-audio-capture=${tonePath}`,
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`],
  { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(900) });
    return (await response.json()).find(tab => tab.type === 'page' && tab.url.includes(`localhost:${webPort}`));
  });
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, reject) => { ws.onopen = ok; ws.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: ok, reject, timer } = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Chrome 未回應 ${method}`)); }, 6000);
    pending.set(id, { resolve: ok, reject, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const screenshot = async name => {
    await wait(350); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const metrics = (width, height) => command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  const openMission = async () => {
    if (!await evaluate("document.querySelector('[data-mission=elevator_ride]') != null")) await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate("document.querySelector('[data-mission=elevator_ride]') != null"));
    const roster = await evaluate("import('./adventure_data.js').then(({ADVENTURES})=>({count:ADVENTURES.length,ids:ADVENTURES.map(item=>item.id)}))");
    assert.equal(await evaluate("document.querySelectorAll('.adventure-tile').length"), roster.count, '關卡數量要跟資料清單一致');
    assert.equal(roster.ids.includes('find_bottle') && roster.ids.includes('school_borrow_stationery'), true, '既有關卡仍保留');
    assert.ok(roster.ids.includes('elevator_ride'));
    await evaluate("document.querySelector('[data-mission=elevator_ride]').click()");
    await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=elevator_ride]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-scene')?.src.endsWith('/elevator_open_cabin.png')"), '開場是門打開的電梯');
    assert.equal(await evaluate("document.querySelector('.action-destination') != null"), false, '選方向前沒有上樓或下樓提示');
    assert.ok(await evaluate("document.querySelector('.action-actor')?.src.endsWith('/elevator_hand.png')"), '大人和孩子一起等電梯');
  };
  const speakChoice = async (choice, actingCheck, preRecordCheck) => {
    await until(() => evaluate("document.querySelector('[data-action=adventure-choose]') != null"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') != null"), false, '選圖不能直接跳過錄音');
    await preRecordCheck?.();
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1300);
    await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
    await until(() => evaluate("document.querySelector('.adventure-acting') != null || document.querySelector('[data-action=adventure-next]') != null"));
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    await actingCheck?.();
  };
  const next = () => evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await metrics(800, 1280);
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await openMission();
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有橫向溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.includes('ㄒㄧㄤˇ')"), '題目顯示大注音');
  await screenshot('01_選方向前_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice')?.getBoundingClientRect().bottom <= innerHeight"), '橫式看得到選圖');
  await screenshot('02_選方向前_橫式平板');
  await metrics(800, 1280);

  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.adventure-scene')?.src.endsWith('/elevator_inside.png')"), '錄音後母子進入關門的車廂');
    assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/elevator_up.svg')"), '上樓選擇留下上箭頭');
  }, async () => {
    assert.ok(await evaluate("document.querySelector('.adventure-scene')?.src.endsWith('/elevator_open_cabin.png')"), '選圖還沒錄音，電梯門維持打開');
    assert.equal(await evaluate("document.querySelector('.action-destination') != null"), false, '未錄音前方向尚未出現');
  });
  await screenshot('02a_上樓進車廂_直式平板');
  await next();
  await speakChoice(0, async () => assert.ok(await evaluate("document.querySelector('.action-actor')?.src.endsWith('/elevator_hand.png')"), '牽手路徑顯示牽手姿勢'), async () => {
    assert.ok(await evaluate("document.querySelector('.action-actor')?.src.endsWith('/elevator_hand.png')"), '選圖錄音前角色姿勢維持原樣');
  });
  await screenshot('02b_上樓牽手站好_直式平板');
  await next();
  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.adventure-scene')?.src.endsWith('/elevator_open_up.png')"), '樓上目的地開門');
    assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/elevator_up.svg')"), '到達後保留上樓方向');
  });
  await screenshot('03_樓上牽手等門_直式平板');
  await metrics(1280, 800);
  await screenshot('04_樓上牽手等門_橫式平板');

  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await openMission();
  await metrics(800, 1280);
  await speakChoice(1, async () => assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/elevator_down.svg')"), '下樓選擇留下下箭頭'));
  await screenshot('04a_下樓進車廂_直式平板');
  await next();
  await speakChoice(1, async () => assert.ok(await evaluate("document.querySelector('.action-actor')?.src.endsWith('/elevator_near.png')"), '並肩路徑顯示分開站姿'));
  await screenshot('04b_下樓並肩站好_直式平板');
  await next();
  await speakChoice(1, async () => {
    assert.ok(await evaluate("document.querySelector('.adventure-scene')?.src.endsWith('/elevator_open_down.png')"), '樓下目的地開門');
    assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/elevator_down.svg')"), '到達後保留下樓方向');
  });
  await screenshot('05_樓下並肩陪同_直式平板');
  await metrics(1280, 800);
  await screenshot('06_樓下並肩陪同_橫式平板');

  const audioStats = await evaluate(`(async () => {
    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const tx=db.transaction(['records','audio'],'readonly');
    const all=name=>new Promise((ok,fail)=>{const r=tx.objectStore(name).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const [records,audios]=await Promise.all([all('records'),all('audio')]);
    const rows=records.filter(row=>row.missionId==='elevator_ride');
    const clips=audios.filter(row=>rows.some(record=>record.audioId===row.id));
    return {records:rows.length,audios:clips.length,size:clips.reduce((sum,row)=>sum+(row.blob?.size||0),0)};
  })()`);
  assert.ok(audioStats.records >= 6, '兩條路徑共六次選擇都有錄音紀錄');
  assert.ok(audioStats.audios >= 6 && audioStats.size > 0, 'Chrome 假麥克風實際錄到聲音');
  await until(() => evaluate('navigator.serviceWorker.controller != null'), 120000);
  const offlineReady = await evaluate(`(async () => {
    const cache=await caches.open(${JSON.stringify(cacheName)});
    const paths=['adventure_elevator.js','img/adventure_actions/elevator_open_cabin.png','img/adventure_actions/elevator_closed.png','img/adventure_actions/elevator_inside.png','img/adventure_actions/elevator_open_up.png','img/adventure_actions/elevator_open_down.png','img/adventure_actions/elevator_hand.png','img/adventure_actions/elevator_near.png','img/adventure_actions/elevator_up.svg','img/adventure_actions/elevator_down.svg'];
    return {paths:await Promise.all(paths.map(async path=>!!(await cache.match(path)))),images:[...document.querySelectorAll('.action-stage img')].every(image=>image.complete&&image.naturalWidth>0)};
  })()`);
  assert.ok(offlineReady.paths.every(Boolean), '新關卡程式與圖片已離線快取');
  assert.ok(offlineReady.images, '完成畫面所有圖片均載入');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await openMission();
  assert.ok(await evaluate("document.querySelector('.adventure-scene')?.complete"), '離線重載後新關卡仍可開啟');
  console.log(`搭電梯瀏覽器檢查通過；${audioStats.records} 筆錄音紀錄、${audioStats.audios} 段實際錄音；上下樓、牽手／並肩、直橫式、離線重載；截圖位於 ${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(500);
  if (resolve(profile).startsWith(resolve(import.meta.dirname) + '\\')) await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}

// 建立日期：2026-12-13。Chrome 平板直橫向、兩條錄音路線、無聲門檻與離線驗收。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const preview = resolve(root, 'reports/recycling-preview');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const n = server.address().port; server.close(() => ok(n)); }); server.on('error', fail); });
async function until(fn, timeout = 30000) { const start = Date.now(); while (Date.now() - start < timeout) { try { const result = await fn(); if (result) return result; } catch {} await wait(100); } throw new Error('Chrome 驗收等待逾時'); }
const webPort = await port();
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'], { cwd: root, windowsHide: true, stdio: 'ignore' });
const profiles = [];
const browsers = [];

async function openChrome(extra = []) {
  const dbg = await port();
  const profile = await mkdtemp(join(tmpdir(), 'kiwi-recycling-chrome-'));
  profiles.push(profile);
  const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, ...extra, `http://localhost:${webPort}/`], { windowsHide: true, stdio: 'ignore' });
  browsers.push(chrome);
  const tab = await until(async () => { const response = await fetch(`http://127.0.0.1:${dbg}/json/list`, { signal: AbortSignal.timeout(750) }); return (await response.json()).find(item => item.type === 'page' && item.url.includes(`localhost:${webPort}`)); });
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = event => { const msg = JSON.parse(event.data); if (!msg.id || !pending.has(msg.id)) return; const entry = pending.get(msg.id); clearTimeout(entry.timer); pending.delete(msg.id); msg.error ? entry.reject(new Error(msg.error.message)) : entry.resolve(msg.result); };
  const command = (method, params = {}) => new Promise((ok, fail) => { const nextId = ++id; const timer = setTimeout(() => { pending.delete(nextId); fail(new Error(`Chrome 指令逾時：${method}`)); }, 15000); pending.set(nextId, { resolve: ok, reject: fail, timer }); ws.send(JSON.stringify({ id: nextId, method, params })); });
  const evaluate = async expression => { const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text); return result.result.value; };
  const screenshot = async name => { await wait(250); await mkdir(preview, { recursive: true }); const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); await writeFile(join(preview, `${name}.png`), Buffer.from(data, 'base64')); };
  return { command, evaluate, screenshot, ws };
}

async function enterMission(browser, width, height) {
  await browser.command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < height });
  await until(() => browser.evaluate("document.querySelector('[data-action=adventures]') != null"));
  await browser.evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => browser.evaluate(`[...document.querySelectorAll('.adventure-tile')].some(n=>n.dataset.mission==='recycling_day')`));
  await browser.evaluate("document.querySelector('[data-mission=recycling_day]').click()");
  await until(() => browser.evaluate("document.querySelector('.action-stage[data-mission=recycling_day]') != null"));
}

async function recordRoute(browser, route, name) {
  for (let step = 0; step < route.length; step++) {
    await until(() => browser.evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    const displayedPhrases = await browser.evaluate("[...document.querySelectorAll('[data-action=adventure-choose] .hz-small')].map(n=>n.textContent.trim())");
    const expectedPhrases = step === 0
      ? ['我拿寶特瓶', '我拿垃圾袋']
      : step === 1
        ? ['我跟爸媽走', '我牽爸媽的手']
        : route[0] === 0
          ? ['我放進回收箱', '請爸媽幫忙']
          : ['我拿給爸媽', '請爸媽幫忙'];
    assert.deepEqual(displayedPhrases, expectedPhrases, '畫面說法依首步選擇保持合理');
    await browser.evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${route[step]}"]').click()`);
    assert.equal(await browser.evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選擇後仍須錄音');
    await browser.evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => browser.evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1100);
    await browser.evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => browser.evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    const stepState = await browser.evaluate("({background:document.querySelector('.action-stage')?.dataset.background,placed:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),style:n.getAttribute('style')})),actor:document.querySelector('.action-actor')?.getAttribute('src'),reply:document.querySelector('.adventure-result')?.textContent})");
    assert.ok(stepState.reply?.includes('真棒') || stepState.reply?.length > 3, '回饋使用鼓勵語');
    assert.ok(stepState.actor?.endsWith('img/recycling/mascot.webp'), '原創夥伴持續陪伴');
    if (step === 0) assert.equal(stepState.placed.at(-1)?.src, route[0] === 0 ? 'img/recycling/bottle.svg' : 'img/recycling/bag.svg');
    if (step === 1) {
      assert.equal(stepState.background, route[0] === 0 ? 'img/recycling/bg_sort.webp' : 'img/recycling/bg_handoff.webp', '地點跟著首步選擇變化');
      const expectedWaiting = route[0] === 0 ? 'left:71%;top:62%' : 'left:72%;top:67%';
      assert.ok(stepState.placed[0].style.includes(expectedWaiting), '第二步物品仍在等待位置');
      await browser.screenshot(`${name}_第二步等待`);
    }
    if (step === 2) {
      assert.equal(stepState.placed.length, 1, '所選物件移到完成位置後只留一件');
      assert.ok(stepState.placed.every(item => item.src === (route[0] === 0 ? 'img/recycling/bottle.svg' : 'img/recycling/bag.svg')), '最後保留孩子先選的物品');
      const expectedFinal = route[0] === 0
        ? (route[2] === 0 ? 'left:60%;top:81%' : 'left:77%;top:64%')
        : (route[2] === 0 ? 'left:63%;top:25%' : 'left:54%;top:25%');
      assert.ok(stepState.placed[0].style.includes(expectedFinal), '物品抵達該路線的回收箱或家長交接位置');
    }
    await browser.screenshot(`${name}_第${step + 1}步`);
    await browser.evaluate("document.querySelector('[data-action=adventure-next]').click()");
  }
  await until(() => browser.evaluate("document.querySelector('.adventure-finish') != null"));
}

try {
  const browser = await openChrome();
  await enterMission(browser, 800, 1280);
  await browser.screenshot('00_直向開場');
  let routeIndex = 0;
  for (const first of [0, 1]) for (const second of [0, 1]) for (const third of [0, 1]) {
    const route = [first, second, third];
    const name = `組合${++routeIndex}_${first === 0 ? '回收' : '倒垃圾'}_陪伴${second}_收尾${third}`;
    if (routeIndex > 1) {
      await browser.evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => browser.evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    }
    await recordRoute(browser, route, name);
  }
  const saved = await browser.evaluate(`(async()=>{const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const get=n=>new Promise((ok,fail)=>{const r=db.transaction(n,'readonly').objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const [records,audios]=await Promise.all([get('records'),get('audio')]);return {count:records.filter(x=>x.missionId==='recycling_day').length,bytes:audios.reduce((sum,row)=>sum+(row.blob?.size||0),0)}})()`);
  assert.equal(saved.count, 24, '八種組合共保存二十四次錄音紀錄');
  assert.ok(saved.bytes > 0, 'Chrome 已保存實際錄音檔');

  await browser.command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await browser.evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => browser.evaluate("document.querySelector('[data-mission=recycling_day]') != null"));
  await browser.evaluate("document.querySelector('[data-mission=recycling_day]').click()");
  await until(() => browser.evaluate("document.querySelector('.action-stage[data-mission=recycling_day]') != null"));
  assert.equal(await browser.evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫向平板沒有橫向溢出');
  await browser.screenshot('07_橫向開場');

  await until(() => browser.evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)?.[1];
  assert.ok(cacheName, '離線快取要有版本名稱');
  assert.equal(await browser.evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});const paths=['adventure_recycling.js','img/recycling/bg_home.webp','img/recycling/bg_sort.webp','img/recycling/bg_handoff.webp','img/recycling/mascot.webp','img/recycling/bottle.svg','img/recycling/bag.svg','img/recycling/bin.svg','img/recycling/truck.svg','img/recycling/family.svg','img/recycling/holding_hands.svg'];return (await Promise.all(paths.map(p=>c.match(p)))).every(Boolean)})()`), true, '關卡程式和所有圖片已快取');
  await browser.command('Network.enable');
  await browser.command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await browser.command('Page.reload', { ignoreCache: true });
  await until(() => browser.evaluate("document.querySelector('[data-action=adventures]') != null"));
  await browser.evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => browser.evaluate("document.querySelector('[data-mission=recycling_day]') != null"));
  await browser.evaluate("document.querySelector('[data-mission=recycling_day]').click()");
  await until(() => browser.evaluate("document.querySelector('.action-stage[data-mission=recycling_day]') != null"));
  assert.equal(await browser.evaluate("[...document.querySelectorAll('.adventure-scene,.adventure-tile-mascot')].every(n=>n.complete&&n.naturalWidth>0)"), true, '離線開場圖完整顯示');
  await browser.screenshot('08_離線開場');
  await browser.ws.close();

  const silent = join(tmpdir(), 'kiwi-recycling-silence.wav');
  const sampleRate = 48000;
  const wav = Buffer.alloc(44 + sampleRate * 8 * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVE', 8); wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(sampleRate, 24); wav.writeUInt32LE(sampleRate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(wav.length - 44, 40);
  await writeFile(silent, wav);
  const quietBrowser = await openChrome([`--use-file-for-fake-audio-capture=${silent}`]);
  await enterMission(quietBrowser, 800, 1280);
  await quietBrowser.evaluate("document.querySelector('[data-action=adventure-choose][data-choice=\"0\"]').click()");
  await quietBrowser.evaluate("document.querySelector('[data-action=adventure-record]').click()");
  await until(() => quietBrowser.evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
  await wait(1300);
  await quietBrowser.evaluate("document.querySelector('[data-action=adventure-stop]').click()");
  await until(() => quietBrowser.evaluate("document.querySelector('.adventure-help')?.textContent.includes('再說')"));
  assert.equal(await quietBrowser.evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '無聲錄音停留原步');
  assert.equal(await quietBrowser.evaluate("(async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result)});return await new Promise(ok=>{const r=db.transaction('records','readonly').objectStore('records').getAll();r.onsuccess=()=>ok(r.result.filter(x=>x.missionId==='recycling_day').length)})})()"), 0, '無聲錄音不會存成完成紀錄');
  await quietBrowser.screenshot('09_無聲錄音留在原步');
  await quietBrowser.ws.close();
  console.log(`倒垃圾與回收 Chrome 驗收通過：兩路六次錄音、直橫畫面、無聲錄音門檻與離線載入；預覽：${preview}`);
} finally {
  for (const browser of browsers) browser.kill();
  server.kill();
  await wait(500);
  for (const profile of profiles) if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

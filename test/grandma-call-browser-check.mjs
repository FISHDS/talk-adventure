// 建立日期：2026-12-13。以 Chrome 驗收阿嬤接聽時機、八種選擇、平板與離線重開。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/grandma-call-preview');
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等待畫面載入 */ }
    await wait(100);
  }
  throw new Error('打電話給阿嬤 Chrome 驗收逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-grandma-call-chrome-'));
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
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 未回應 ${method}`)); }, 10000);
    pending.set(id, { ok, fail, timer }); ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.result.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const screenshot = async name => {
    await wait(250); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const missionCount = ADVENTURES.length;
  const routes = [[0, 0, 0], [1, 1, 1], [0, 1, 0], [1, 0, 1]];
  const openMission = async () => {
    await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
    await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
    await evaluate("document.querySelector('[data-mission=grandma_call]').click()");
    await until(() => evaluate("document.querySelector('.action-stage[data-mission=grandma_call]') != null"));
  };
  const runRoutes = async (orientation, testSilence) => {
    for (const [routeIndex, choices] of routes.entries()) {
      if (routeIndex) {
        await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
      }
      for (let step = 0; step < 3; step++) {
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
        const bounds = await evaluate("(() => {const r=document.querySelector('.adventure-choice')?.getBoundingClientRect();return r&&{top:r.top,bottom:r.bottom,height:r.height}})()");
        const viewportHeight = await evaluate('innerHeight');
        assert.ok(bounds?.height > 0 && bounds.top >= 0 && bounds.bottom <= viewportHeight, `${orientation}選項完整可見 ${JSON.stringify({ bounds, viewportHeight })}`);
        await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choices[step]}"]').click()`);
        await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
        assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選好句子仍需錄音');
        assert.ok(await evaluate("document.querySelector('.adventure-say')?.textContent.includes('說給阿嬤聽')"), '電話關卡提示說給阿嬤聽');
        assert.equal(await evaluate("document.querySelector('.adventure-say')?.textContent.includes('隊友')"), false, '電話關卡不顯示泛稱隊友');
        assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '畫面顯示大注音');
        if (step === 0 && routeIndex === 0) {
          assert.equal(await evaluate("getComputedStyle(document.querySelector('.action-actor')).visibility"), 'hidden', '孩子開口前阿嬤尚未出現');
          await screenshot(`${orientation}_錄音前阿嬤等待`);
        }
        if (testSilence && routeIndex === 0 && step === 0) {
          await evaluate('window.__grandmaForceSilent=true');
          await evaluate("document.querySelector('[data-action=adventure-record]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
          await wait(1000);
          await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
          assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '無聲錄音仍不能往下');
          assert.equal(await evaluate("getComputedStyle(document.querySelector('.action-actor')).visibility"), 'hidden', '無聲時阿嬤不會接話');
          assert.ok(await evaluate("document.querySelector('.adventure-help')?.textContent.includes('還在等你說')"), '溫和邀請孩子再說一次');
          assert.ok(await evaluate("document.querySelector('.adventure-help')?.textContent.includes('阿嬤')"), '無聲重說提示仍指向阿嬤');
          await screenshot(`${orientation}_無聲時阿嬤等待`);
          await evaluate('window.__grandmaForceSilent=false');
        }
        await evaluate("document.querySelector('[data-action=adventure-record]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
        await wait(1100);
        await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
        const result = await evaluate(`(() => ({
          props:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src')})),
          actor:document.querySelector('.action-actor')?.getAttribute('src'),
          actorVisibility:getComputedStyle(document.querySelector('.action-actor')).visibility,
          background:document.querySelector('.adventure-scene')?.getAttribute('src'),
          text:document.querySelector('.adventure-result')?.textContent||''
        }))()`);
        assert.equal(await evaluate("document.querySelector('.action-stage')?.dataset.mission"), 'grandma_call');
        assert.ok(result.text.length > 0, '阿嬤錄音後給出具體回應');
        assert.notEqual(result.actorVisibility, 'hidden', '孩子有聲錄音後阿嬤才出現');
        if (step === 0) {
          assert.ok(result.actor.endsWith('grandma_listen.png'), '問候後阿嬤以聆聽姿勢接聽');
          await screenshot(`${orientation}_${choices[0] ? '早安' : '午安'}後阿嬤接聽`);
        }
        if (step === 1) {
          const expected = choices[1] ? 'blocks.svg' : 'sun_drawing.svg';
          assert.ok(result.props.some(item => item.key === 'shared' && item.src.endsWith(expected)), '選擇的分享成果留在電話畫面');
          assert.ok(result.actor.endsWith('grandma_listen.png'), '分享期間阿嬤保持聆聽姿勢');
          await screenshot(`${orientation}_${choices[1] ? '積木' : '太陽'}留在畫面`);
        }
        if (step === 2) {
          const expected = choices[1] ? 'blocks.svg' : 'sun_drawing.svg';
          assert.ok(result.props.some(item => item.key === 'shared' && item.src.endsWith(expected)), '道別後分享成果仍保留');
          assert.ok(result.actor.endsWith('grandma.png'), '道別錄音後阿嬤才揮手');
          await screenshot(`${orientation}_${choices[2] ? '晚安' : '下次見'}完成揮手`);
        }
        await evaluate("document.querySelector('[data-action=adventure-next]').click()");
      }
      await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
      assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('你和阿嬤聊得真開心')"), '完成畫面鼓勵這次通話');
    }
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await openMission();
  await evaluate(`(()=>{
    const devices=navigator.mediaDevices;const real=devices.getUserMedia.bind(devices);window.__grandmaForceSilent=false;
    Object.defineProperty(devices,'getUserMedia',{configurable:true,writable:true,value:async constraints=>{
      if(!window.__grandmaForceSilent)return real(constraints);
      const context=new AudioContext();await context.resume();const dest=context.createMediaStreamDestination();
      const oscillator=context.createOscillator();const gain=context.createGain();gain.gain.value=0;
      oscillator.connect(gain).connect(dest);oscillator.start();return dest.stream;
    }});
  })()`);
  await screenshot('直式_接通前手機空畫面');
  await runRoutes('直式', true);
  assert.ok(await evaluate("performance.getEntriesByType('resource').some(item => item.name.includes('/audio/hsiaochen/') && item.responseEnd > 0)"), 'Chrome 實際載入曉臻音檔');
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有橫向溢出');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await openMission();
  await screenshot('橫式_接通前手機空畫面');
  await runRoutes('橫式', false);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');

  const worker = await readFile(resolve(root, 'sw.js'), 'utf8');
  const assets = ['adventure_grandma_call.js', 'img/grandma_call/scene_waiting.webp', 'img/grandma_call/grandma.png', 'img/grandma_call/grandma_listen.png', 'img/grandma_call/sun_drawing.svg', 'img/grandma_call/blocks.svg', 'img/grandma_call/morning.svg', 'img/grandma_call/noon.svg', 'img/grandma_call/phone_goodbye.svg', 'img/grandma_call/phone_night.svg'];
  for (const asset of assets) assert.ok(worker.includes(asset), `離線快取清單包含 ${asset}`);
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cacheName = worker.match(/const CACHE = '([^']+)'/)?.[1];
  const cached = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});const a=${JSON.stringify(assets)};return Promise.all(a.map(async p=>!!await c.match(new URL(p,location.href).href)))})()`);
  assert.ok(cached.every(Boolean), '關卡和所有插圖都已離線快取');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 30000);
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`), 30000);
  await evaluate("document.querySelector('[data-mission=grandma_call]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=grandma_call] .adventure-scene')?.complete"), 30000);
  assert.ok(await evaluate("document.querySelector('.action-stage .adventure-scene')?.naturalWidth > 0"), '離線重開後場景正常顯示');
  await screenshot('離線_重新開啟阿嬤電話');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
  console.log(`阿嬤電話 Chrome 驗收通過；直橫式共走完八種交叉路線，含錄音前後角色變化、無聲阻擋、成果保留、離線快取與重新開啟；截圖：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(250);
  try { await rm(profile, { recursive: true, force: true }); } catch (_) { /* 清理測試用瀏覽器設定 */ }
}

// 建立日期：2026-12-13。以 Chrome 驗收點心冒險的兩條路線、收音門檻、平板畫面與離線重開。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/family-snack-preview-v4');
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等畫面載入 */ }
    await wait(100);
  }
  throw new Error('邀家人吃點心 Chrome 檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-family-snack-chrome-'));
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
  const routes = [[0, 0, 0], [1, 1, 1]];
  const openMission = async () => {
    await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
    await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
    await evaluate("document.querySelector('[data-mission=family_snack]').click()");
    await until(() => evaluate("document.querySelector('.action-stage[data-mission=family_snack]') != null"));
  };
  const runRoutes = async (orientation, testSilence) => {
    for (const [routeIndex, choices] of routes.entries()) {
      if (routeIndex) {
        await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
      }
      for (let step = 0; step < 3; step++) {
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
        const bounds = await evaluate("(() => { const r=document.querySelector('.adventure-choice')?.getBoundingClientRect(); return r && {top:r.top,bottom:r.bottom,height:r.height}; })()");
        const viewportHeight = await evaluate('innerHeight');
        assert.ok(bounds?.height > 0 && bounds.top >= 0 && bounds.bottom <= viewportHeight, `${orientation}按鈕完整可見 ${JSON.stringify({ bounds, viewportHeight })}`);
        await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choices[step]}"]').click()`);
        await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
        assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後不能跳過錄音');
        assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '畫面顯示大注音');
        if (testSilence && routeIndex === 0 && step === 0) {
          await evaluate('window.__familyForceSilent=true');
          await evaluate("document.querySelector('[data-action=adventure-record]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
          await wait(1000);
          await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
          assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '無聲錄音仍不能跳關');
          assert.ok(await evaluate("document.querySelector('.adventure-help')?.textContent.includes('還在等你說')"), '無聲時溫和邀請孩子再說一次');
          await screenshot(`${orientation}_無聲留在原步驟`);
          await evaluate('window.__familyForceSilent=false');
        }
        await evaluate("document.querySelector('[data-action=adventure-record]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
        await wait(1100);
        await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
        const result = await evaluate(`(() => ({ props:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),x:parseFloat(n.style.left)})), background:document.querySelector('.adventure-scene')?.getAttribute('src'), actor:parseFloat(document.querySelector('.action-actor')?.style.left), actorImage:document.querySelector('.action-actor')?.getAttribute('src'), end:document.querySelector('.adventure-result')?.textContent||'' }))()`);
        assert.equal(await evaluate("document.querySelector('.action-stage')?.dataset.mission"), 'family_snack');
        assert.ok(result.end.length > 0, '錄音後角色給出具體鼓勵');
        if (step === 0) {
          assert.ok(result.props.some(item => item.key === 'snack' && item.src.endsWith(choices[0] === 0 ? 'banana.webp' : 'crackers.webp')), '餐盤保留剛才選的點心');
          if (routeIndex === 0) await screenshot(`${orientation}_香蕉放上餐盤`);
          else await screenshot(`${orientation}_餅乾放上餐盤`);
        }
        if (step === 1) {
          assert.ok(result.props.some(item => item.key === 'snack' && item.src.endsWith(choices[0] === 0 ? 'banana.webp' : 'crackers.webp')), '前一步的點心仍留在畫面');
          if (routeIndex === 0) await screenshot(`${orientation}_請家人倒水`);
          else await screenshot(`${orientation}_請家人倒牛奶`);
          assert.ok(result.background.endsWith(choices[1] === 0 ? 'scene_water.webp' : 'scene_milk.webp'), '?????????');
        }
        if (step === 2) {
          assert.ok(result.props.some(item => item.key === 'snack'), '完成時仍保留點心');
          assert.ok(result.background.endsWith(choices[1] === 0 ? 'scene_water.webp' : 'scene_milk.webp'), '??????????');
          assert.equal(result.actor, choices[2] === 0 ? 66 : 72, '家人依邀請坐到相應位置');
          assert.ok(result.actorImage.endsWith('caregiver_seated.webp'), '家人以坐姿出現在餐桌旁');
          await screenshot(`${orientation}_${routeIndex ? '坐我旁邊' : '陪我吃點心'}`);
        }
        await evaluate("document.querySelector('[data-action=adventure-next]').click()");
      }
      await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
      assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('家人陪你吃點心')"), '完成畫面保留家人分享鼓勵');
    }
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await openMission();
  await evaluate(`(() => {
    const devices=navigator.mediaDevices;
    const realGetUserMedia=devices.getUserMedia.bind(devices);
    window.__familyForceSilent=false;
    Object.defineProperty(devices,'getUserMedia',{configurable:true,writable:true,value:async constraints=>{
      if(!window.__familyForceSilent) return realGetUserMedia(constraints);
      const context=new AudioContext(); await context.resume();
      const destination=context.createMediaStreamDestination();
      const oscillator=context.createOscillator(); const gain=context.createGain(); gain.gain.value=0;
      oscillator.connect(gain).connect(destination); oscillator.start();
      return destination.stream;
    }});
  })()`);
  await screenshot('直式_點心時間開場');
  await runRoutes('直式', true);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有橫向溢出');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await openMission();
  await screenshot('橫式_點心時間開場');
  await runRoutes('橫式', false);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');

  if (process.env.KIWI_SKIP_OFFLINE !== '1') {
    const worker = await readFile(resolve(root, 'sw.js'), 'utf8');
    const assets = ['adventure_family_snack.js', 'img/family_snack/scene.webp', 'img/family_snack/scene_water.webp', 'img/family_snack/scene_milk.webp', 'img/family_snack/caregiver.webp', 'img/family_snack/caregiver_seated.webp',
      'img/family_snack/banana.webp', 'img/family_snack/crackers.webp', 'img/family_snack/water.svg', 'img/family_snack/milk.svg'];
    for (const asset of assets) assert.ok(worker.includes(asset), `離線快取登錄 ${asset}`);
    await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
    const cacheName = worker.match(/const CACHE = '([^']+)'/)?.[1];
    assert.ok(cacheName, '由 sw.js 讀取目前快取版本');
    const cached = await evaluate(`(async()=>{const cache=await caches.open(${JSON.stringify(cacheName)});const paths=${JSON.stringify(assets)};return Promise.all(paths.map(async path=>!!await cache.match(new URL(path,location.href).href)))})()`);
    assert.ok(cached.every(Boolean), '新關卡資料和插圖都已快取');
    await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
    await command('Network.enable');
    await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
    await command('Page.reload', { ignoreCache: true });
    await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 30000);
    await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`), 30000);
    await evaluate("document.querySelector('[data-mission=family_snack]').click()");
    await until(() => evaluate("document.querySelector('.action-stage[data-mission=family_snack] .adventure-scene')?.complete"), 30000);
    assert.ok(await evaluate("document.querySelector('.action-stage .adventure-scene')?.naturalWidth > 0"), '離線重新開啟後載入家庭點心場景');
    await screenshot('離線_重新開啟點心關卡');
    await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
    console.log(`家庭點心 Chrome 驗收通過；直橫式各完成兩條路線，含無聲阻擋、素材離線快取與離線重開；截圖：${previewDir}`);
  } else {
    console.log(`家庭點心 Chrome 路線驗收通過；直橫式各完成兩條路線，含無聲阻擋；離線重開待整站測試結束後再跑；截圖：${previewDir}`);
  }
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(250);
  try { await rm(profile, { recursive: true, force: true }); } catch (_) { /* 清理測試用瀏覽器資料 */ }
}

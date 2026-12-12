// 建立日期：2026-12-12。以真 Chrome、平板直橫畫面與假麥克風檢查澆水流程。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'reports/plant-water-preview-final');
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
  throw new Error('幫植物澆水 Chrome 檢查逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-plant-water-chrome-'));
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
  const missionCount = ADVENTURES.length;
  const routes = [[0, 0, 0], [1, 1, 1]];
  const openMission = async () => {
    await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
    await evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
    await evaluate("document.querySelector('[data-mission=water_plant]').click()");
    await until(() => evaluate("document.querySelector('.action-stage[data-mission=water_plant]') != null"));
  };
  const runRoutes = async (orientation, shortSilence) => {
    for (const [routeIndex, choices] of routes.entries()) {
      if (routeIndex) {
        await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
      }
      for (let step = 0; step < 3; step++) {
        const [plantView, waterChoice, storageChoice] = choices;
        const choice = step === 0 ? plantView : step === 1 ? waterChoice : storageChoice;
        await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
        const choiceBounds = await evaluate("(() => { const r=document.querySelector('.adventure-choice')?.getBoundingClientRect(); return r && {top:r.top,bottom:r.bottom,height:r.height}; })()");
        const viewportHeight = await evaluate('innerHeight');
        assert.ok(choiceBounds?.height > 0 && choiceBounds.top >= 0 && choiceBounds.bottom <= viewportHeight,
          `${orientation}選圖按鈕完整可見：${JSON.stringify({ choiceBounds, viewportHeight })}`);
        const actorBeforeChoice = await evaluate("parseFloat(document.querySelector('.action-actor')?.style.left) || 18");
        await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
        await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
        assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後還不能跳過開口說話');
        assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '畫面顯示大注音');
        assert.equal(await evaluate("parseFloat(document.querySelector('.action-actor')?.style.left) || 18"), actorBeforeChoice, '開口前角色仍在原位');
        if (shortSilence && routeIndex === 0 && step === 0) {
          await evaluate('window.__plantForceSilent=true');
          await evaluate("document.querySelector('[data-action=adventure-record]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
          await wait(1100);
          await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
          await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
          assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '有錄音但沒出聲仍不能跳關');
          assert.ok(await evaluate("document.querySelector('.adventure-help')?.textContent.includes('還在等你說')"), '無聲時溫和邀請孩子再說一次');
          await screenshot('00_無聲錄音停在原步驟');
          await evaluate('window.__plantForceSilent=false');
        }
        await evaluate("document.querySelector('[data-action=adventure-record]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
        await wait(1100);
        await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
        await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
        assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.trim().length > 0"), '每步都顯示鼓勵回饋');
        const result = await evaluate(`(() => ({background:document.querySelector('.action-stage')?.dataset.background,
          destination:document.querySelector('.action-destination')?.getAttribute('src'),
          actor:parseFloat(document.querySelector('.action-actor')?.style.left),
          props:[...document.querySelectorAll('.action-placed')].map(n=>({key:n.dataset.key,src:n.getAttribute('src'),x:parseFloat(n.style.left),y:parseFloat(n.style.top)}))}))()`);
        assert.equal(await evaluate("document.querySelector('.action-stage')?.dataset.mission"), 'water_plant');
        if (step === 0) {
          assert.ok(result.destination?.endsWith(plantView === 0 ? 'focus_leaves.svg' : 'focus_soil.svg'), '選定的嫩芽或泥土仍有醒目提示');
          assert.ok(Math.abs(result.actor - (plantView === 0 ? 39 : 44)) < 1, '角色停在孩子選定的位置旁');
          if (routeIndex === 0) await screenshot(`01_${orientation}_看嫩芽`);
          else await screenshot(`05_${orientation}_看泥土`);
        }
        if (step === 1) {
          assert.ok(result.background.endsWith('garden_watered.png'), '說完澆水句子後嫩芽變得健康');
          const tool = result.props.find(item => item.key === 'plant-water-tool');
          assert.ok(tool?.src.endsWith(waterChoice === 0 ? 'c05.webp' : 'c06.webp'), '角色拿著選好的澆水工具');
          await screenshot(routeIndex ? `06_${orientation}_噴水瓶滋潤葉子` : `02_${orientation}_澆水壺照顧泥土`);
        }
        if (step === 2) {
          const tool = result.props.find(item => item.key === 'plant-water-tool');
          assert.ok(tool?.src.endsWith(waterChoice === 0 ? 'c05.webp' : 'c06.webp'), '收好的仍是先前所選工具');
          assert.ok(Math.abs(tool.x - (storageChoice === 0 ? 86 : 75)) < 1, '工具到達花架或桌邊');
          assert.ok(result.background.endsWith('garden_watered.png'), '完成後保留已澆水場景');
          await screenshot(routeIndex ? `07_${orientation}_噴水瓶放回桌邊` : `03_${orientation}_澆水壺放回花架`);
        }
        await evaluate("document.querySelector('[data-action=adventure-next]').click()");
      }
      await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
      assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('嫩芽喝到水')"), '結尾說出澆水成果');
      await screenshot(routeIndex ? `08_${orientation}_嫩芽照顧完成_噴水瓶` : `04_${orientation}_嫩芽照顧完成_澆水壺`);
    }
  };

  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await openMission();
  await evaluate(`(() => {
    const devices=navigator.mediaDevices;
    const realGetUserMedia=devices.getUserMedia.bind(devices);
    window.__plantForceSilent=false;
    Object.defineProperty(devices,'getUserMedia',{configurable:true,writable:true,value:async constraints=>{
      if(!window.__plantForceSilent) return realGetUserMedia(constraints);
      const context=new AudioContext(); await context.resume();
      const destination=context.createMediaStreamDestination();
      const oscillator=context.createOscillator(); const gain=context.createGain(); gain.gain.value=0;
      oscillator.connect(gain).connect(destination); oscillator.start();
      return destination.stream;
    }});
  })()`);
  await screenshot('00_直式_陽台嫩芽開場');
  await runRoutes('直式', true);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有橫向溢出');

  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await openMission();
  await screenshot('09_橫式_陽台嫩芽開場');
  await runRoutes('橫式', false);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');

  const sw = await readFile(resolve(root, 'sw.js'), 'utf8');
  for (const asset of ['adventure_plant_water.js', 'img/plant_water/garden_dry.png', 'img/plant_water/garden_watered.png', 'img/plant_water/bunny.png',
    'img/plant_water/focus_leaves.svg', 'img/plant_water/focus_soil.svg', 'img/plant_water/place_shelf.svg', 'img/plant_water/place_table.svg']) {
    assert.ok(sw.includes(asset), `離線快取包含 ${asset}`);
  }
  await until(() => evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)"), 120000);
  const cached = await evaluate(`(async()=>{const paths=${JSON.stringify([
    'adventure_plant_water.js','img/plant_water/garden_dry.png','img/plant_water/garden_watered.png','img/plant_water/bunny.png',
    'img/plant_water/focus_leaves.svg','img/plant_water/focus_soil.svg','img/plant_water/place_shelf.svg','img/plant_water/place_table.svg'
  ])};return Promise.all(paths.map(async path=>!!await caches.match(new URL(path,location.href).href)))})()`);
  assert.ok(cached.every(Boolean), '新關卡所有場景圖離線快取完成');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`));
  await command('Network.enable');
  await command('Network.setBypassServiceWorker', { bypass: false });
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"), 30000);
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate(`document.querySelectorAll('.adventure-tile').length === ${missionCount}`), 30000);
  await evaluate("document.querySelector('[data-mission=water_plant]').click()");
  await until(() => evaluate("document.querySelector('.action-stage[data-mission=water_plant] .adventure-scene')?.complete"), 30000);
  assert.ok(await evaluate("document.querySelector('.action-stage .adventure-scene')?.naturalWidth > 0"), '離線重新開啟後仍載入澆水場景');
  await screenshot('10_離線重新開啟');
  await command('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
  console.log(`Chrome 驗收通過；直式與橫式各完成 ${routes.length} 條路線，另含無聲阻擋與離線重載；截圖：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(250);
  try { await rm(profile, { recursive: true, force: true }); } catch (_) { /* 測試瀏覽器 profile 清理 */ }
}

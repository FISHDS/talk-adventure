// 下雨天出門平板瀏覽器驗收
// 建立日期：2026-12-11。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'test', 'preview_rain');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', fail);
});
async function until(fn, timeout = 18000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等畫面或錄音準備好 */ }
    await wait(100);
  }
  throw new Error('下雨天關卡瀏覽器操作逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-rain-chrome-'));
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
    const timer = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome 未回應 ${method}`)); }, 6000);
    pending.set(id, { resolve: ok, reject: fail, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const screenshot = async name => {
    await wait(250); await mkdir(previewDir, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(previewDir, `${name}.png`), Buffer.from(data, 'base64'));
  };
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=rain_outing]') != null"));
  await screenshot('01_直式_雨天選關');
  await evaluate("document.querySelector('[data-mission=rain_outing]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  assert.equal(await evaluate("document.querySelector('.action-stage')?.dataset.mission"), 'rain_outing');
  assert.ok(await evaluate("document.querySelector('.adventure-zy').textContent.includes('ㄒㄧㄚˋ')"), '問題先顯示注音');
  await screenshot('02_直式_挑雨具');

  const routes = [[0, 0, 0], [1, 1, 1]];
  for (const [routeIndex, choices] of routes.entries()) {
    if (routeIndex) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
    }
    for (let step = 0; step < choices.length; step++) {
      if (!routeIndex && step === 2) await screenshot('06a_直式_選擇路線');
      await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choices[step]}"]').click()`);
      await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
      const before = await evaluate("({actor: document.querySelector('.action-actor').getBoundingClientRect().left, prop: document.querySelector('.action-prop')?.src, background: document.querySelector('.action-stage .adventure-scene').getAttribute('src'), next: !!document.querySelector('[data-action=adventure-next]')})");
      assert.equal(before.next, false, '選圖後必須錄音才可繼續');
      if (step === 1 || (step === 0 && routeIndex === 0)) assert.ok(before.prop, '所選物件要先出現在動作場景');
      assert.ok(before.background.endsWith('rain_entryway.webp'), '第三步開口前仍留在玄關');
      if (!routeIndex && step === 0) await screenshot('03_直式_選圖後待開口');
      await evaluate("document.querySelector('[data-action=adventure-record]').click()");
      await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
      await wait(1100);
      await evaluate("document.querySelector('[data-action=adventure-stop]').click()");
      await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
      const actorPositions = [];
      if (step === 2) {
        for (let frame = 0; frame < 24; frame++) {
          const position = await evaluate("document.querySelector('.action-actor')?.getBoundingClientRect().left");
          if (position != null) actorPositions.push(position);
          if (await evaluate("document.querySelector('[data-action=adventure-next]') != null")) break;
          await wait(55);
        }
      }
      await until(async () => (await evaluate("document.querySelector('[data-action=adventure-next]') != null")));
      const state = await evaluate(`(() => {
        const stage=document.querySelector('.action-stage'); const actor=stage.querySelector('.action-actor');
        const chosen=stage.querySelectorAll('.action-placed'); const sr=stage.getBoundingClientRect(); const rects=[...chosen].map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:(r.left+r.width/2-sr.left)/sr.width*100,cy:(r.top+r.height/2-sr.top)/sr.height*100,src:el.getAttribute('src')}});
        return {actorX:parseFloat(actor.style.left)||18, props:rects, background:stage.querySelector('.adventure-scene').getAttribute('src'), reply:document.querySelector('.adventure-result')?.textContent||'', loaded:[...stage.querySelectorAll('img')].every(img=>img.complete&&img.naturalWidth>0)};
      })()`);
      const expectedProps = step === 0 ? (routeIndex === 0 ? 1 : 0) : (routeIndex === 0 ? 2 : 1);
      assert.equal(state.props.length, expectedProps, '先前選過的物件必須留在場景');
      assert.ok(state.reply.length > 0, '每次動作後都要有具體鼓勵');
      assert.equal(state.loaded, true, '場景與物件圖片都要成功載入');
      if (step === 2) {
        assert.ok(state.background.endsWith(routeIndex ? 'rain_sidewalk.webp' : 'rain_arcade.webp'), '第三步後場景要符合所選路線');
        if (routeIndex === 0) assert.ok(state.props.some(item => item.src.includes('rain_umbrella.webp')),
          '傘分支第一步所選雨具在最後仍看得見');
        assert.ok(state.props.some(item => item.src.includes(routeIndex ? 'rainboots_blue.webp' : 'rainboots.webp')),
          '第二步所選鞋子在最後仍看得見');
        const gear = state.props.find(item => item.src.includes('rain_umbrella.webp'));
        const shoes = state.props.find(item => item.src.includes('rainboots'));
        if (routeIndex === 0) {
          assert.ok(Math.abs(gear.cx - state.actorX) < 10, '雨傘要貼近抬起的手，不能留在路邊');
          assert.ok(await evaluate("document.querySelector('.action-actor').src.endsWith('rain_child_holding.webp')"), '拿傘時角色要舉手');
        } else {
          assert.ok(await evaluate("document.querySelector('.action-actor').src.endsWith('rain_child_raincoat.webp')"), '選雨衣後角色要穿上雨衣');
        }
        assert.ok(Math.abs(shoes.cx - state.actorX) < 2 && shoes.cy > 78, '雨鞋要留在角色腳上');
        assert.ok(state.actorX === (routeIndex ? 62 : 42), '選擇不同路線要走向畫面不同位置');
        assert.ok(Math.max(...actorPositions) - Math.min(...actorPositions) > 8, '第三次開口後角色要沿路移動');
        assert.ok(state.reply.includes(routeIndex ? '人行道' : '騎樓'), '回饋內容要和所選路線相符');
      }
      if (!routeIndex) await screenshot(`0${4 + step}_直式_完成第${step + 1}步`);
      else if (step === 2) await screenshot('08_直式_人行道結果');
      await evaluate("document.querySelector('[data-action=adventure-next]').click()");
      if (step < 2) await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
    }
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    if (!routeIndex) await screenshot('07_直式_任務完成');
  }
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  await screenshot('09_橫式_挑雨具');
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=rain_outing]') != null"));
  await screenshot('10_橫式_選關');

  await evaluate("navigator.serviceWorker.ready.then(()=>true)");
  const cacheState = await evaluate("Promise.all(['adventure_rain.js','img/adventure_actions/rain_entryway.webp','img/adventure_actions/rain_child.webp','img/adventure_actions/rain_child_holding.webp','img/adventure_actions/rain_child_raincoat.webp','img/adventure_actions/rain_umbrella.webp','img/adventure_actions/rainboots.webp','img/adventure_actions/rainboots_blue.webp','img/adventure_actions/rain_mat.webp','img/adventure_actions/rain_arcade.webp','img/adventure_actions/rain_sidewalk.webp'].map(async path=>({path, cached:!!await caches.match(path)})))");
  assert.ok(cacheState.every(item => item.cached), `離線快取須含雨天檔案：${JSON.stringify(cacheState)}`);
  console.log(`下雨天出門平板驗收通過：兩條選擇路線各走完三步，錄音才觸發動作，直橫式畫面與離線素材確認。截圖：${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(350);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

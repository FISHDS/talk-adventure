import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const root = resolve(import.meta.dirname, '..');
const previewDir = resolve(root, 'test', 'preview_library');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
const port = () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); });
  server.on('error', reject);
});
async function until(fn, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch (_) { /* 等待頁面載入 */ }
    await wait(100);
  }
  throw new Error('圖書館關卡瀏覽器操作逾時');
}

const [webPort, debugPort] = await Promise.all([port(), port()]);
const profile = await mkdtemp(join(tmpdir(), 'kiwi-library-chrome-'));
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
  let id = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: ok, reject, timer } = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, fail) => {
    const requestId = ++id;
    const timer = setTimeout(() => { pending.delete(requestId); fail(new Error(`Chrome 未回應 ${method}`)); }, 5000);
    pending.set(requestId, { resolve: ok, reject: fail, timer });
    ws.send(JSON.stringify({ id: requestId, method, params }));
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
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await command('Emulation.setDeviceMetricsOverride', { width: 800, height: 1280, deviceScaleFactor: 1, mobile: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => evaluate("document.querySelector('[data-mission=library_borrow]') != null"));
  await screenshot('01_圖書館選關');
  await evaluate("document.querySelector('[data-mission=library_borrow]').click()");
  await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
  assert.equal(await evaluate("document.querySelector('.adventure-stage')?.dataset.mission"), 'library_borrow');
  assert.ok(await evaluate("document.querySelector('.adventure-zy').textContent.includes('ㄋㄧˇ')"), '問題要先顯示大注音');
  await screenshot('02_挑選繪本');

  const routes = [[1, 0, 0], [1, 1, 1]];
  const placedCounts = [1, 2, 2];
  for (const [routeIndex, choices] of routes.entries()) {
    if (routeIndex > 0) {
      await evaluate("document.querySelector('[data-action=adventure-replay]').click()");
      await until(() => evaluate("document.querySelectorAll('.adventure-choice').length === 2"));
    }
    for (let step = 0; step < choices.length; step++) {
      await until(() => evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
      await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choices[step]}"]').click()`);
      await until(() => evaluate("document.querySelector('[data-action=adventure-record]') != null"));
      assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選圖後仍需錄音才能推進');
      assert.ok(await evaluate("document.querySelector('.action-prop') != null"), '所選圖卡要成為待搬物品');
      if (step === 0 && routeIndex === 0) await screenshot('03_開口前');
      await evaluate("document.querySelector('[data-action=adventure-record]').click()");
      await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
      await wait(1100);
      await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
      await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
      const actorPositions = [];
      for (let frame = 0; frame < 16; frame++) {
        actorPositions.push(await evaluate("document.querySelector('.action-actor').getBoundingClientRect().left"));
        if (step === 0 && frame === 5 && routeIndex === 0) await screenshot('04_角色搬書');
        await wait(65);
      }
      assert.ok(Math.max(...actorPositions) - Math.min(...actorPositions) > 12, `第 ${step + 1} 步錄音後角色要移動`);
      await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
      assert.equal(await evaluate("document.querySelectorAll('.action-placed').length"), placedCounts[step], `第 ${step + 1} 步成果要留在場景`);
      const selectedBook = await evaluate("(() => { const book = document.querySelector('.action-placed[src*=\"library/c14.webp\"]'); if (!book) return null; const a=book.getBoundingClientRect(), b=document.querySelector('.action-actor').getBoundingClientRect(); const overlap=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)); return {visible: a.width > 0 && a.height > 0, overlap: overlap/(a.width*a.height)}; })()");
      if (step === 0 || step === 2) {
        assert.ok(selectedBook?.visible, '第一步選的書要留在場景');
        assert.ok(selectedBook.overlap < 0.2, '貓頭鷹不能遮住孩子選的書');
      }
      assert.ok(await evaluate("document.querySelector('.adventure-result')?.textContent.length > 0"), '完成後要顯示鼓勵回饋');
      if (step === 2) {
        const expected = routeIndex === 0 ? '書拿好了，準備回家！' : '你在閱讀角看書，好專心！';
        assert.ok(await evaluate(`document.querySelector('.adventure-result')?.textContent.includes(${JSON.stringify(expected)})`),
          '最後回饋要和畫面中的成果相符');
      }
      if (routeIndex === 0) await screenshot(`0${5 + step}_完成第${step + 1}步`);
      else if (step === 2) await screenshot('09_閱讀角結果');
      if (step < 2) await evaluate("document.querySelector('[data-action=adventure-next]').click()");
    }
    await evaluate("document.querySelector('[data-action=adventure-next]').click()");
    await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
    if (routeIndex === 0) {
      assert.ok(await evaluate("document.querySelector('.adventure-finish').textContent.includes('借書好了')"));
      await screenshot('08_借書完成');
    }
  }

  const images = await readFile(join(root, 'sw.js'), 'utf8');
  assert.ok(images.includes("'adventure_library.js'"), '離線檔案要包含圖書館關卡');
  assert.ok(images.includes("'img/adventure_actions/library_card.png'"), '離線檔案要包含借書證圖');
  assert.ok(images.includes("'img/adventure_actions/library_counter.png'"), '離線檔案要包含櫃檯圖');
  const loaded = await evaluate("[...document.querySelectorAll('.action-stage img')].every(image => image.complete && image.naturalWidth > 0)");
  assert.equal(loaded, true, '場景所有圖片都要載入');
  console.log(`圖書館借書平板檢查通過：三次選擇都要錄音才演出，成果保留；預覽已存至 ${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(300);
  if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 }).catch(() => {});
}

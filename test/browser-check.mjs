import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); });
  server.on('error', reject);
});
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
async function until(fn, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const result = await Promise.race([fn(), wait(1000).then(() => null)]);
      if (result) return result;
    } catch (_) { /* 瀏覽器啟動中 */ }
    await wait(150);
  }
  throw new Error('等待 Chrome 畫面逾時');
}

const webPort = await port();
const debugPort = await port();
const profile = await mkdtemp(join(import.meta.dirname, '.chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu', '--disable-features=Vulkan',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`],
  { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(750) });
    return (await response.json()).find(tab => tab.type === 'page' && tab.url.includes(`localhost:${webPort}`));
  });
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => { ws.onopen = resolveOpen; ws.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: ok, reject, timer } = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Chrome 未回應 ${method}`)); }, 4000);
    pending.set(id, { resolve: ok, reject, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  try { await until(() => evaluate("document.querySelector('#parent-entry')?.textContent")); }
  catch (error) {
    console.error('Chrome 畫面：', await evaluate("({url:location.href, text:document.body?.innerText?.slice(0,500)})").catch(other => other.message));
    throw error;
  }
  assert.equal(await evaluate("document.querySelectorAll('.theme').length"), 4);
  await evaluate("document.querySelector('[data-action=start]').click()");
  await until(() => evaluate("document.querySelector('[data-action=record]') != null"), 12000);
  await evaluate("document.querySelector('[data-action=record]').click()");
  await until(() => evaluate("document.querySelector('[data-action=stop]') != null"));
  await wait(1100);
  await evaluate("document.querySelector('[data-action=stop]')?.click()");
  await until(() => evaluate("document.querySelector('[data-action=retry], [data-action=next]') != null"));
  await evaluate("document.querySelector('[data-action=home]').click()");
  await evaluate("document.querySelector('#parent-entry').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}))");
  await until(() => evaluate("document.querySelector('.record audio') != null"), 7000);
  const details = await evaluate(`(async () => {
    const db = await new Promise((resolve, reject) => { const r=indexedDB.open('talk-adventure-v3'); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); });
    const tx=db.transaction(['records','audio'],'readonly');
    const get = store => new Promise(resolve => { const r=tx.objectStore(store).getAll(); r.onsuccess=()=>resolve(r.result); });
    const [records,audios]=await Promise.all([get('records'),get('audio')]);
    return { records: records.length, audios: audios.length, size: audios[0]?.blob?.size || 0 };
  })()`);
  assert.ok(details.records >= 1);
  assert.ok(details.audios >= 1);
  assert.ok(details.size > 0);
  const played = await evaluate(`(async () => { const audio=document.querySelector('.record audio'); await audio.play(); return !audio.paused; })()`);
  assert.equal(played, true);
  await evaluate("document.querySelector('[data-action=delete-one]').click()");
  await until(() => evaluate("document.querySelector('.record [data-action=delete-one]') == null"));
  assert.equal(await evaluate("document.querySelector('.record audio') == null"), true);
  console.log(`Chrome 整合檢查通過：${details.records} 筆紀錄、${details.audios} 段錄音、${details.size} 位元組；可播放，刪除後消失。`);
} finally {
  ws?.close();
  chrome.kill();
  server.kill();
  await wait(500);
  if (resolve(profile).startsWith(resolve(import.meta.dirname) + '\\')) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

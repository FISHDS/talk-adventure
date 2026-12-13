// 建立日期：2026-12-13。以 Chrome 驗收求助冒險的完整選擇、真實收音、平板畫面與離線重開。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const preview = resolve(root, 'reports/teacher-help-preview');
const wait = ms => new Promise(done => setTimeout(done, ms));
const port = () => new Promise((ok, fail) => {
  const server = createServer(); server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); }); server.on('error', fail);
});
async function until(fn, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { try { const value = await fn(); if (value) return value; } catch (_) { /* 等瀏覽器載入 */ } await wait(100); }
  throw new Error('請老師幫忙 Chrome 檢查逾時');
}
function wav(seconds, amplitude) {
  const rate = 48000, frames = rate * seconds, data = Buffer.alloc(frames * 2);
  for (let i = 0; i < frames; i++) data.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 440 * i / rate) * amplitude), i * 2);
  const output = Buffer.alloc(44 + data.length); output.write('RIFF', 0); output.writeUInt32LE(output.length - 8, 4); output.write('WAVE', 8);
  output.write('fmt ', 12); output.writeUInt32LE(16, 16); output.writeUInt16LE(1, 20); output.writeUInt16LE(1, 22); output.writeUInt32LE(rate, 24);
  output.writeUInt32LE(rate * 2, 28); output.writeUInt16LE(2, 32); output.writeUInt16LE(16, 34); output.write('data', 36); output.writeUInt32LE(data.length, 40); data.copy(output, 44); return output;
}

const [webPort] = await Promise.all([port()]);
const tone = join(tmpdir(), 'kiwi-teacher-help-tone.wav');
const silent = join(tmpdir(), 'kiwi-teacher-help-silence.wav');
await writeFile(tone, wav(8, 10000)); await writeFile(silent, wav(8, 0));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'], { cwd: root, windowsHide: true, stdio: 'ignore' });
const browsers = [];
const profiles = [];
async function openChrome(audioFile) {
  const debugPort = await port(); const profile = await mkdtemp(join(tmpdir(), 'kiwi-teacher-help-chrome-')); profiles.push(profile);
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-gpu-sandbox', '--in-process-gpu',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
    `--use-file-for-fake-audio-capture=${audioFile}`, `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, `http://localhost:${webPort}/`
  ], { windowsHide: true, stdio: 'ignore' });
  browsers.push(chrome);
  const tab = await until(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(900) });
    return (await response.json()).find(item => item.type === 'page' && item.url.includes(`localhost:${webPort}`));
  });
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0; const pending = new Map();
  ws.onmessage = event => { const item = JSON.parse(event.data); if (!pending.has(item.id)) return; const waitFor = pending.get(item.id); pending.delete(item.id); clearTimeout(waitFor.timer); item.error ? waitFor.fail(new Error(item.error.message)) : waitFor.ok(item.result); };
  const command = (method, params = {}) => new Promise((ok, fail) => {
    const key = ++id; const timer = setTimeout(() => { pending.delete(key); fail(new Error(`Chrome 未回應 ${method}`)); }, 10000);
    pending.set(key, { ok, fail, timer }); ws.send(JSON.stringify({ id: key, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(`Chrome 執行檢查失敗：${expression}；${JSON.stringify(result.exceptionDetails)}`); return result.result.value;
  };
  const metrics = (width, height) => command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  const screenshot = async name => { await wait(250); await mkdir(preview, { recursive: true }); const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); await writeFile(join(preview, `${name}.png`), Buffer.from(data, 'base64')); };
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  return { ws, command, evaluate, metrics, screenshot };
}

const mission = ADVENTURES.find(item => item.id === 'teacher_help');
assert.ok(mission, '關卡清單有請老師幫忙');
const main = await openChrome(tone);
try {
  const combinations = [];
  for (const route of [0, 1]) for (const help of [0, 1]) for (const thanks of [0, 1]) combinations.push([route, help, thanks]);
  let screenshotIndex = 0;
  const openMission = async (width, height) => {
    await main.metrics(width, height);
    await until(() => main.evaluate("document.querySelector('[data-action=adventures]') != null"));
    await main.evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => main.evaluate(`[...document.querySelectorAll('.adventure-tile')].some(node=>node.dataset.mission==='teacher_help')`));
    await main.evaluate("document.querySelector('[data-mission=teacher_help]').click()");
    await until(() => main.evaluate("document.querySelector('.action-stage[data-mission=teacher_help]') != null"));
    assert.equal(await main.evaluate("document.querySelector('.action-actor')?.getAttribute('src').endsWith('teacher_help_teacher.png')"), true, '老師在場景等候');
    assert.equal(await main.evaluate("document.querySelector('.action-destination')?.getAttribute('src').endsWith('teacher_help_child.png')"), true, '孩子在座位遇到困難');
  };
  await openMission(800, 1280);
  assert.equal(await main.evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有左右溢出');
  await main.screenshot('01_直式_教室開場');
  assert.ok(await main.evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '畫面主角顯示注音');

  async function speakChoice(choice, width, height) {
    if (await main.evaluate("document.querySelector('.adventure-finish') != null")) {
      await main.evaluate("document.querySelector('[data-action=adventure-replay]').click()");
    }
    if (width && height) await main.metrics(width, height);
    await until(() => main.evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    const button = await main.evaluate(`(() => { const el=document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]'), r=el.getBoundingClientRect(); return {bottom:r.bottom,top:r.top,height:r.height}; })()`);
    assert.ok(button.height > 0 && button.top >= 0 && button.bottom <= height, '平板選項完整顯示');
    await main.evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    assert.equal(await main.evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '選擇不能跳過錄音');
    assert.equal(await main.evaluate("document.querySelector('.adventure-mic')?.textContent.includes('老師')"), true, '畫面明確邀孩子說給老師聽');
    assert.ok(await main.evaluate("document.querySelector('.adventure-zy')?.textContent.trim().length > 0"), '說話前顯示注音');
    await main.evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => main.evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1050);
    await main.evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => main.evaluate("document.querySelector('[data-action=adventure-next]') != null"));
    assert.ok(await main.evaluate("document.querySelector('.adventure-result')?.textContent.length > 0"), '老師行動後顯示具體鼓勵');
  }

  let count = 0;
  for (const [route, help, thanks] of combinations) {
    if (count > 0) {
      if (count === 4) await main.metrics(1280, 800);
      await main.evaluate("document.querySelector('[data-action=adventure-replay]')?.click()");
    }
    const isLandscape = count >= 4;
    const width = isLandscape ? 1280 : 800, height = isLandscape ? 800 : 1280;
    await main.metrics(width, height);
    await until(() => main.evaluate("document.querySelectorAll('[data-action=adventure-choose]').length === 2"));
    assert.equal(await main.evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, `${isLandscape ? '橫' : '直'}式平板沒有左右溢出`);
    await speakChoice(route, width, height);
    if (route === 0) assert.ok(await main.evaluate("[...document.querySelectorAll('.action-placed')].some(el=>el.src.endsWith('teacher_help_paper_torn.svg'))"), '孩子選畫紙困難後，畫紙留在畫面');
    else assert.ok(await main.evaluate("[...document.querySelectorAll('.action-placed')].some(el=>el.src.endsWith('teacher_help_drawer.svg'))"), '孩子選抽屜困難後，抽屜留在畫面');
    await main.screenshot(`${String(++screenshotIndex).padStart(2, '0')}_${route === 0 ? '畫紙' : '抽屜'}_說出困難`);
    await main.evaluate("document.querySelector('[data-action=adventure-next]').click()");
    await speakChoice(help, width, height);
    const helpResult = await main.evaluate("[...document.querySelectorAll('.action-placed')].map(el=>el.getAttribute('src')).join('|')");
    const expectedHelp = route === 0 ? (help === 0 ? 'teacher_help_new_paper.svg' : 'teacher_help_paper_fixed.svg') : (help === 0 ? 'teacher_help_drawer_open.svg' : 'teacher_help_drawer_tidy.svg');
    assert.ok(helpResult.includes(expectedHelp), `老師的${route === 0 ? '畫紙' : '抽屜'}協助顯示${expectedHelp}`);
    await main.screenshot(`${String(++screenshotIndex).padStart(2, '0')}_${route === 0 ? '畫紙' : '抽屜'}_老師完成協助${help}`);
    await main.evaluate("document.querySelector('[data-action=adventure-next]').click()");
    await speakChoice(thanks, width, height);
    const expectedFinal = route === 0
      ? (help === 0 ? (thanks === 0 ? 'teacher_help_picture.svg' : 'teacher_help_new_paper.svg') : (thanks === 0 ? 'teacher_help_picture_fixed.svg' : 'teacher_help_paper_fixed.svg'))
      : (help === 0 ? (thanks === 0 ? 'teacher_help_drawer_tidy.svg' : 'teacher_help_drawer_closed.svg') : 'teacher_help_drawer_tidy.svg');
    assert.ok(await main.evaluate(`[...document.querySelectorAll('.action-overlay')].some(el=>el.src.endsWith(${JSON.stringify(expectedFinal)}))`), `最後畫面延續對應協助結果：${expectedFinal}`);
    await main.screenshot(`${String(++screenshotIndex).padStart(2, '0')}_完成_${route}${help}${thanks}`);
    await main.evaluate("document.querySelector('[data-action=adventure-next]').click()");
    await until(() => main.evaluate("document.querySelector('.adventure-finish') != null"));
    count++;
  }

  const stats = await main.evaluate(`(async()=>{const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const tx=db.transaction(['records','audio'],'readonly');const rows=await new Promise((ok,fail)=>{const r=tx.objectStore('records').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const sounds=await new Promise((ok,fail)=>{const r=tx.objectStore('audio').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const mine=rows.filter(row=>row.missionId==='teacher_help');return {records:mine.length,audios:sounds.filter(sound=>mine.some(row=>row.audioId===sound.id)).length,size:sounds.filter(sound=>mine.some(row=>row.audioId===sound.id)).reduce((sum,sound)=>sum+(sound.blob?.size||0),0)}})()`);
  assert.equal(stats.records, 24, '八種分支選擇各三次都有聲音紀錄');
  assert.equal(stats.audios, 24, '每一步都保存實際錄音檔');
  assert.ok(stats.size > 0, '錄音檔有聲音資料');

  const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)?.[1]; assert.ok(cacheName);
  await until(() => main.evaluate("navigator.serviceWorker.ready.then(registration => registration.active?.state === 'activated')"), 30000);
  const files = ['adventure_teacher_help.js', 'img/adventure_actions/teacher_help_classroom.png', 'img/adventure_actions/teacher_help_teacher.png', 'img/adventure_actions/teacher_help_child.png',
    'img/adventure_actions/teacher_help_paper_torn.svg', 'img/adventure_actions/teacher_help_new_paper.svg', 'img/adventure_actions/teacher_help_paper_fixed.svg', 'img/adventure_actions/teacher_help_picture.svg', 'img/adventure_actions/teacher_help_picture_fixed.svg',
    'img/adventure_actions/teacher_help_drawer.svg', 'img/adventure_actions/teacher_help_drawer_open.svg', 'img/adventure_actions/teacher_help_drawer_tidy.svg', 'img/adventure_actions/teacher_help_drawer_closed.svg'];
  assert.equal(await main.evaluate(`(async()=>{const cache=await caches.open(${JSON.stringify(cacheName)});return (await Promise.all(${JSON.stringify(files)}.map(path=>cache.match(path)))).every(Boolean)})()`), true, '新關卡和全部畫面都離線快取');
  await main.command('Network.enable'); await main.command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await main.command('Page.reload', { ignoreCache: true });
  await until(() => main.evaluate("document.querySelector('[data-action=adventures]') != null"));
  await main.evaluate("document.querySelector('[data-action=adventures]').click()");
  await until(() => main.evaluate("document.querySelector('[data-mission=teacher_help]') != null"));
  await main.evaluate("document.querySelector('[data-mission=teacher_help]').click()");
  await until(() => main.evaluate("document.querySelector('.action-stage[data-mission=teacher_help]') != null"));
  assert.equal(await main.evaluate("[...document.querySelectorAll('.action-stage img')].every(el=>el.complete&&el.naturalWidth>0)"), true, '離線重開後場景圖片全部載入');
  await main.screenshot(`${String(++screenshotIndex).padStart(2, '0')}_離線重新開啟`);
  await main.ws.close();

  const quiet = await openChrome(silent); await quiet.metrics(800, 1280);
  try {
    await until(() => quiet.evaluate("document.querySelector('[data-action=adventures]') != null"));
    await quiet.evaluate("document.querySelector('[data-action=adventures]').click()");
    await until(() => quiet.evaluate("document.querySelector('[data-mission=teacher_help]') != null"));
    await quiet.evaluate("document.querySelector('[data-mission=teacher_help]').click()");
    await until(() => quiet.evaluate("document.querySelector('.action-stage[data-mission=teacher_help]') != null"));
    await quiet.evaluate("document.querySelector('[data-action=adventure-choose][data-choice=\"0\"]').click()");
    await wait(400);
    const quietState = await quiet.evaluate("({record:!!document.querySelector('[data-action=adventure-record]'),say:document.querySelector('.adventure-say')?.innerText||'',panel:document.querySelector('.adventure-panel')?.innerText||''})");
    assert.ok(quietState.record, `靜音測試停在開口畫面：${JSON.stringify(quietState)}`);
    await quiet.evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => quiet.evaluate("document.querySelector('[data-action=adventure-stop]') != null")); await wait(1500);
    await quiet.evaluate("document.querySelector('[data-action=adventure-stop]').click()");
    await until(() => quiet.evaluate("document.querySelector('.adventure-help')?.textContent.includes('老師還在等你說')"));
    assert.equal(await quiet.evaluate("document.querySelector('[data-action=adventure-next]') == null"), true, '無聲不能前進');
    assert.equal(await quiet.evaluate("document.querySelector('.action-placed') == null"), true, '無聲時老師沒有行動');
    await quiet.screenshot(`${String(++screenshotIndex).padStart(2, '0')}_無聲仍留在原步`);
    const silentCount = await quiet.evaluate(`(async()=>{const db=await new Promise(ok=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result)});return await new Promise(ok=>{const r=db.transaction('records','readonly').objectStore('records').getAll();r.onsuccess=()=>ok(r.result.filter(row=>row.missionId==='teacher_help').length)})})()`);
    assert.equal(silentCount, 0, '無聲不建立完成紀錄');
  } finally { await quiet.ws.close(); }
  console.log(`Chrome 驗收通過：兩路八種交叉選擇、24 段已保存錄音、直橫平板、無聲阻擋、離線重開；截圖：${preview}`);
} finally {
  for (const browser of browsers) browser.kill(); server.kill(); await wait(500);
  for (const profile of profiles) if (resolve(profile).startsWith(resolve(tmpdir()))) await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 }).catch(() => {});
}

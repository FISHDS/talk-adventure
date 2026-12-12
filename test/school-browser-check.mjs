// 建立日期：2026-12-12。Chrome 平板尺寸錄音測試兩種借筆與歸還路徑，並檢查離線重載。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'reports', 'school-preview');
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
    try { const value = await Promise.race([fn(), wait(700).then(() => null)]); if (value) return value; } catch (_) { /* 等瀏覽器準備 */ }
    await wait(150);
  }
  throw new Error('學校借文具瀏覽器檢查逾時');
}

const webPort = await freePort();
const debugPort = await freePort();
const profile = await mkdtemp(join(import.meta.dirname, '.school-chrome-'));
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
    if (!await evaluate("document.querySelector('[data-mission=school_borrow_stationery]') != null")) {
      await evaluate("document.querySelector('[data-action=adventures]').click()");
    }
    await until(() => evaluate("document.querySelector('[data-mission=school_borrow_stationery]') != null"));
    const roster = await evaluate("import('./adventure_data.js').then(({ADVENTURES})=>({count:ADVENTURES.length,ids:ADVENTURES.map(item=>item.id)}))");
    assert.equal(await evaluate("document.querySelectorAll('.adventure-tile').length"), roster.count, '選關畫面要顯示全部生活冒險');
    assert.ok(roster.ids.includes('find_bottle') && roster.ids.includes('barber_shop'), '既有關卡仍保留');
    assert.ok(roster.ids.includes('school_borrow_stationery'), '選關畫面包含學校借文具');
    await evaluate("document.querySelector('[data-mission=school_borrow_stationery]').click()");
    await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=school_borrow_stationery]') != null"));
    assert.ok(await evaluate("document.querySelector('.action-actor')?.src.endsWith('/school_classmate.png')"), '場景由單獨同學遞還文具');
    assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/school_paper_blank.svg')"), '開始時畫紙是空白');
  };
  const speakChoice = async (choice, actingCheck) => {
    await until(() => evaluate("document.querySelector('[data-action=adventure-choose]') != null"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-next]') != null"), false, '選圖不能直接略過錄音完成');
    assert.ok(await evaluate("document.querySelector('.adventure-say')?.textContent.includes('請說給隊友聽') || document.querySelector('[data-action=adventure-record]') != null"), '選圖後要求開口錄音');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1300);
    await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
    await until(() => evaluate("document.querySelector('.adventure-acting') != null || document.querySelector('[data-action=adventure-next]') != null || document.querySelector('.adventure-help') != null"));
    if (!await evaluate("document.querySelector('.adventure-acting') != null || document.querySelector('[data-action=adventure-next]') != null")) {
      throw new Error(`錄音沒有觸發角色動作：${await evaluate("document.querySelector('.adventure-panel')?.innerText")}`);
    }
    await actingCheck?.();
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
  };

  await metrics(800, 1280);
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await openMission();
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板沒有橫向溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.includes('ㄐㄧㄝˋ')"), '題目顯示大注音');
  await screenshot('01_空白畫紙_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板沒有橫向溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice')?.getBoundingClientRect().bottom <= innerHeight"), '橫式平板看得到選圖');
  await screenshot('02_空白畫紙_橫式平板');
  await metrics(800, 1280);

  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/school/c04.webp')"), '鉛筆從同學手邊遞來');
    await wait(600); await screenshot('03_同學遞出鉛筆');
  });
  assert.ok(await evaluate("[...document.querySelectorAll('.action-placed')].some(image=>image.src.endsWith('/school/c04.webp'))"), '錄音後鉛筆留在孩子桌邊');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/school/c04.webp')"), '用借來的鉛筆畫圖');
    await wait(600); await screenshot('04_鉛筆畫太陽動作');
  });
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/school_paper_sun.svg')"), '太陽圖畫留在桌上');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/school/c04.webp')"), '親手交還的是借來的鉛筆');
    await wait(600); await screenshot('05_鉛筆親手交還');
  });
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/school_paper_sun.svg')"), '交還後太陽畫仍在桌上');
  assert.ok(await evaluate("[...document.querySelectorAll('.action-placed')].some(image=>image.src.endsWith('/school/c04.webp'))"), '鉛筆留在同學身邊');
  await screenshot('06_鉛筆畫太陽親手交還_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式分支完成畫面可在橫式平板顯示');
  await screenshot('07_鉛筆畫太陽親手交還_橫式平板');

  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await openMission();
  await metrics(800, 1280);
  await speakChoice(1, async () => assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/school_crayon.svg')"), '蠟筆由同學遞出'));
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(1, async () => assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/school_crayon.svg')"), '畫樹沿用借來的蠟筆'));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/school_paper_tree.svg')"), '大樹圖畫留在桌上');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(1, async () => assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/school_crayon.svg')"), '放回筆盒的是同一支蠟筆'));
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/school_paper_tree.svg')"), '放回筆盒後大樹畫仍留桌上');
  assert.ok(await evaluate("[...document.querySelectorAll('.action-overlay')].some(image=>image.src.endsWith('/school_pencil_box.svg'))"), '筆盒出現在蠟筆歸還位置');
  assert.ok(await evaluate("[...document.querySelectorAll('.action-placed')].some(image=>image.src.endsWith('/school_crayon.svg'))"), '蠟筆留在筆盒位置');
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.action-placed')).zIndex > getComputedStyle(document.querySelector('.action-overlay')).zIndex"), true, '蠟筆畫在筆盒前方，清楚看得到');
  assert.equal(await evaluate(`(() => { const pen=document.querySelector('.action-placed').getBoundingClientRect(), box=document.querySelector('.action-overlay').getBoundingClientRect(); return pen.left>=box.left && pen.right<=box.right && pen.top>=box.top && pen.bottom<=box.bottom; })()`), true, '蠟筆完整落在筆盒開口範圍內');
  assert.equal(await evaluate("document.querySelector('.action-placed').getBoundingClientRect().left >= document.querySelector('.action-actor').getBoundingClientRect().right"), true, '筆盒與同學分開，蠟筆放在同學手臂以外的盒內');
  await screenshot('08_蠟筆畫大樹放回筆盒_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '蠟筆歸還完成畫面適合橫式平板');
  await screenshot('09_蠟筆畫大樹放回筆盒_橫式平板');

  const audioStats = await evaluate(`(async () => {
    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const tx=db.transaction(['records','audio'],'readonly');
    const all=name=>new Promise((ok,fail)=>{const r=tx.objectStore(name).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const [records,audios]=await Promise.all([all('records'),all('audio')]);
    const school=records.filter(row=>row.missionId==='school_borrow_stationery');
    return {records:school.length,audios:audios.filter(row=>school.some(record=>record.audioId===row.id)).length,size:audios.filter(row=>school.some(record=>record.audioId===row.id)).reduce((sum,row)=>sum+(row.blob?.size||0),0)};
  })()`);
  assert.ok(audioStats.records >= 6, '六次選擇都留下錄音紀錄');
  assert.ok(audioStats.audios >= 6 && audioStats.size > 0, 'Chrome 錄音檔已保存');

  await until(() => evaluate('navigator.serviceWorker.controller != null'), 120000);
  const offlineReady = await evaluate(`(async () => {
    const cache=await caches.open(${JSON.stringify(cacheName)});
    const paths=['adventure_school.js','img/adventure_actions/school_classmate.png','img/adventure_actions/school_borrow_bg.png','img/adventure_actions/school_crayon.svg','img/adventure_actions/school_paper_blank.svg','img/adventure_actions/school_paper_sun.svg','img/adventure_actions/school_paper_tree.svg','img/adventure_actions/school_pencil_box.svg'];
    return { paths:await Promise.all(paths.map(async path=>!!(await cache.match(path)))), images:[...document.querySelectorAll('.action-stage img')].every(image=>image.complete&&image.naturalWidth>0) };
  })()`);
  assert.ok(offlineReady.paths.every(Boolean), '程式與所有新圖都在離線快取');
  assert.ok(offlineReady.images, '關卡完成畫面上的圖片全部載入');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await openMission();
  assert.ok(await evaluate("document.querySelector('.action-stage img.adventure-scene')?.complete"), '離線重載後仍能開啟新關卡背景');
  console.log(`學校借文具瀏覽器檢查通過；${audioStats.records} 筆錄音紀錄、${audioStats.audios} 段實際錄音；鉛筆／蠟筆兩路、直橫式平板、離線重載；截圖位於 ${previewDir}`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(500);
  if (resolve(profile).startsWith(resolve(import.meta.dirname) + '\\')) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

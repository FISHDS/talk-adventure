// 建立日期：2026-12-11。用平板尺寸、假麥克風與離線快取檢查市場關卡。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { ADVENTURES } from '../adventure_data.js';

const root = resolve(import.meta.dirname, '..');
const previewDir = join(root, 'reports', 'market-preview');
const cacheName = (await readFile(join(root, 'sw.js'), 'utf8')).match(/const CACHE = '([^']+)'/)?.[1];
assert.ok(cacheName);
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const freePort = () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); });
  server.on('error', reject);
});
const wait = ms => new Promise(resolveWait => setTimeout(resolveWait, ms));
async function until(fn, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await Promise.race([fn(), wait(700).then(() => null)]); if (value) return value; } catch (_) { /* 等瀏覽器準備好 */ }
    await wait(150);
  }
  throw new Error('市場關卡瀏覽器檢查逾時');
}

const webPort = await freePort();
const debugPort = await freePort();
const profile = await mkdtemp(join(import.meta.dirname, '.market-chrome-'));
const server = spawn('python', ['-m', 'http.server', String(webPort), '--bind', '127.0.0.1'],
  { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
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
  const begin = async () => {
    if (!await evaluate("document.querySelector('[data-mission=market_fruit]') != null")) {
      await evaluate("document.querySelector('[data-action=adventures]').click()");
    }
    await until(() => evaluate("document.querySelector('[data-mission=market_fruit]') != null"));
    assert.equal(await evaluate("document.querySelectorAll('.adventure-tile').length"), ADVENTURES.length, '市場關卡要在選關頁');
    await evaluate("document.querySelector('[data-mission=market_fruit]').click()");
    await until(() => evaluate("document.querySelector('.adventure-stage[data-mission=market_fruit]') != null"));
    assert.ok(await evaluate("document.querySelector('.adventure-zy')?.textContent.includes('ㄇㄞˇ')"), '題目先顯示大注音');
    assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/market_blank.svg')"), '尚未選容器時不能先顯示菜籃或紙袋');
  };
  const speakChoice = async (choice, afterAct) => {
    await until(() => evaluate("document.querySelector('[data-action=adventure-choose]') != null"));
    await evaluate(`document.querySelector('[data-action=adventure-choose][data-choice="${choice}"]').click()`);
    assert.equal(await evaluate("document.querySelector('[data-action=adventure-tap]') != null"), false, '不能只選圖就完成');
    await evaluate("document.querySelector('[data-action=adventure-record]').click()");
    await until(() => evaluate("document.querySelector('[data-action=adventure-stop]') != null"));
    await wait(1100);
    await evaluate("document.querySelector('[data-action=adventure-stop]')?.click()");
    await until(() => evaluate("document.querySelector('.adventure-acting') != null"));
    await afterAct?.();
    await until(() => evaluate("document.querySelector('[data-action=adventure-next]') != null"));
  };
  const assertPaymentClear = async selector => {
    const bounds = await evaluate(`(() => {
      const actor=document.querySelector('.action-actor')?.getBoundingClientRect();
      const cash=document.querySelector('.action-placed[src$="${selector}"]')?.getBoundingClientRect();
      return actor&&cash?{actor:{left:actor.left,right:actor.right,top:actor.top,bottom:actor.bottom},cash:{left:cash.left,right:cash.right,top:cash.top,bottom:cash.bottom}}:null;
    })()`);
    assert.ok(bounds, `付款結果要顯示 ${selector}`);
    assert.ok(bounds.cash.right <= bounds.actor.left || bounds.cash.left >= bounds.actor.right || bounds.cash.bottom <= bounds.actor.top || bounds.cash.top >= bounds.actor.bottom,
      '付款圖要在攤販手邊且不能遮住角色');
  };
  await metrics(800, 1280);
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await begin();
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '直式平板不能左右溢出');
  await screenshot('01_市場選水果_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '橫式平板不能左右溢出');
  assert.ok(await evaluate("document.querySelector('.adventure-choice').getBoundingClientRect().bottom <= innerHeight"), '橫式平板看得到選項');
  await screenshot('02_市場選水果_橫式平板');
  await metrics(800, 1280);

  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/market/c07.webp')"), '蘋果選項會搬蘋果');
    await wait(650); await screenshot('03_蘋果移到秤盤');
  });
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"market/c07.webp\"]') != null"), '蘋果留在秤盤');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/market/c07.webp')"), '紙袋分支仍搬蘋果');
    await wait(650); await screenshot('04_蘋果裝紙袋動作');
  });
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/market_bag_back.svg')"), '紙袋選項顯示紙袋後層');
  assert.ok(await evaluate("document.querySelector('.action-overlay')?.src.endsWith('/market_bag_front.svg')"), '紙袋前緣要遮住水果下半部');
  assert.equal(await evaluate("document.querySelector('.action-placed[src$=\"market/c07.webp\"]')?.style.top"), '61%', '蘋果下移進袋中，只露出上半部');
  assert.equal(await evaluate("document.querySelectorAll('.action-placed[src$=\"market/c07.webp\"]').length"), 1, '蘋果只留在紙袋位置');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(0, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/store_coins.png')"), '硬幣選項會搬硬幣');
    await wait(650); await screenshot('05_硬幣交給攤販');
  });
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"market/c07.webp\"]') != null"), '付款後仍看得到蘋果');
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"store_coins.png\"]') != null"), '付款後仍看得到硬幣');
  assert.ok(await evaluate("document.querySelector('.action-overlay[src$=\"market_bag_front.svg\"]') != null"), '付款後紙袋前緣與蘋果都留在畫面');
  await assertPaymentClear('store_coins.png');
  await screenshot('06_蘋果紙袋硬幣完成');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await until(() => evaluate("document.querySelector('.adventure-finish') != null"));
  await evaluate("document.querySelector('[data-action=adventures]').click()");
  await begin();
  await speakChoice(1);
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"market/c06.webp\"]') != null"), '香蕉上秤後是香蕉');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(1, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/img/market/c06.webp')"), '菜籃分支仍搬香蕉');
    await wait(650); await screenshot('07_香蕉裝菜籃動作');
  });
  assert.ok(await evaluate("document.querySelector('.action-destination')?.src.endsWith('/market_basket.webp')"), '菜籃選項顯示菜籃');
  assert.equal(await evaluate("document.querySelectorAll('.action-placed[src$=\"market/c06.webp\"]').length"), 1, '香蕉只留在菜籃位置');
  await evaluate("document.querySelector('[data-action=adventure-next]').click()");
  await speakChoice(1, async () => {
    assert.ok(await evaluate("document.querySelector('.action-prop')?.src.endsWith('/market_note.webp')"), '紙鈔選項會搬紙鈔');
    await wait(650); await screenshot('08_紙鈔交給攤販');
  });
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"market/c06.webp\"]') != null"), '付款後仍看得到香蕉');
  assert.ok(await evaluate("document.querySelector('.action-placed[src$=\"market_note.webp\"]') != null"), '付款後仍看得到紙鈔');
  await assertPaymentClear('market_note.webp');
  await screenshot('09_香蕉菜籃紙鈔完成_直式平板');
  await metrics(1280, 800);
  assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, '香蕉完成畫面橫式平板不能溢出');
  await screenshot('10_香蕉菜籃紙鈔完成_橫式平板');

  const audioStats = await evaluate(`(async () => {
    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('talk-adventure-v3');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const tx=db.transaction(['records','audio'],'readonly');
    const all=name=>new Promise((ok,fail)=>{const r=tx.objectStore(name).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const [records,audios]=await Promise.all([all('records'),all('audio')]);
    const market=records.filter(row=>row.missionId==='market_fruit');
    return {records:market.length,audios:audios.filter(row=>market.some(record=>record.audioId===row.id)).length,size:audios.filter(row=>market.some(record=>record.audioId===row.id)).reduce((sum,row)=>sum+(row.blob?.size||0),0)};
  })()`);
  assert.ok(audioStats.records >= 6, '六次選擇都有留下錄音紀錄');
  assert.ok(audioStats.audios >= 6 && audioStats.size > 0, '錄音檔確實保存到家長區資料');

  await until(() => evaluate('navigator.serviceWorker.controller != null'), 20000);
  const offlineReady = await evaluate(`(async () => {
    const cache=await caches.open(${JSON.stringify(cacheName)});
    const paths=['adventure_market.js','img/adventure_actions/market_stall.webp','img/adventure_actions/market_basket.webp','img/adventure_actions/market_note.webp','img/adventure_actions/market_vendor.webp','img/adventure_actions/market_blank.svg','img/adventure_actions/market_bag_back.svg','img/adventure_actions/market_bag_front.svg'];
    return { paths:await Promise.all(paths.map(async path=>!!(await cache.match(path)))), images:[...document.querySelectorAll('.action-stage img')].every(image=>image.complete&&image.naturalWidth>0) };
  })()`);
  assert.ok(offlineReady.paths.every(Boolean), '關卡程式、攤位背景和透明物件都在離線快取');
  assert.ok(offlineReady.images, '完成畫面所有圖都成功載入');
  await command('Network.enable');
  await command('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await command('Page.reload', { ignoreCache: true });
  await until(() => evaluate("document.querySelector('[data-action=adventures]') != null"));
  await begin();
  assert.ok(await evaluate("document.querySelector('.action-stage img.adventure-scene')?.complete"), '離線仍能開啟市場背景');
  console.log(`市場關卡瀏覽器檢查通過；${audioStats.records} 筆錄音紀錄、${audioStats.audios} 段實際錄音，完成蘋果紙袋硬幣與香蕉菜籃紙鈔，平板截圖共 10 張，離線素材 ${offlineReady.paths.length} 項齊全。`);
} finally {
  ws?.close(); chrome.kill(); server.kill(); await wait(500);
  if (resolve(profile).startsWith(resolve(import.meta.dirname) + '\\')) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
}

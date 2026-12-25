// 建立日期：2026-12-25。用真的 Chrome 玩小怪獸：假麥克風播放真的人聲，只有「轉成文字」用模擬的。
// 分段互不相依，可以同時跑：node test/monster-browser-check.mjs basic｜copy｜party｜morph1｜morph2｜offline｜demo｜demoslow｜act1｜act2｜act3｜hide1｜hide2｜hide3｜hide4｜dress1｜dress2｜dress3｜dress4
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { GAMES, MONSTER_IMAGES } from '../monster_data.js';
import { VOICE_AUDIO } from '../voice_manifest.js';

const part = process.argv[2];
const PARTS = { basic: [], copy: [], offline: [], demo: [], demoslow: [], party: ['chili', 'melon', 'ice'], morph1: ['cotton', 'soda', 'pudding'], morph2: ['noodle', 'grape'],
  act1: ['act_dance', 'act_spin', 'act_sleep'], act2: ['act_jump', 'act_sneeze', 'act_fart'], act3: ['act_bath', 'act_sing'],
  hide1: ['hide_bed'], hide2: ['hide_table', 'hide_fridge', 'hide_box'], hide3: ['hide_hat', 'hide_door'], hide4: ['hide_tree', 'hide_cloud'],
  dress1: ['dress_hat', 'dress_glasses'], dress2: ['dress_scarf', 'dress_gloves'], dress3: ['dress_raincoat', 'dress_skirt'], dress4: ['dress_cape', 'dress_crown'] };
const mode = part?.match(/^(act|hide|dress)/)?.[0] || 'feed';
const [CHANGE_SHOT, PARTY_SHOT] = { feed: ['09_變身', '10_派對'], act: ['14_聽命令', '15_聽命令派對'], hide: ['16_躲貓貓', '17_躲貓貓派對'], dress: ['21_變裝秀', '22_變裝秀派對'] }[mode];
const ITEMS = GAMES[mode].items;
assert.ok(PARTS[part], `請指定要跑哪一段：${Object.keys(PARTS).join('、')}`);
const root = resolve(import.meta.dirname, '..');
const port = () => new Promise((ok, reject) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
  server.on('error', reject);
});
const wait = ms => new Promise(ok => setTimeout(ok, ms));
async function until(fn, label, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const result = await fn(); if (result) return result; } catch (_) { /* 等畫面 */ }
    await wait(60);
  }
  throw new Error(`等待逾時：${label}`);
}

const webPort = await port();
const debugPort = await port();
const profile = await mkdtemp(join(import.meta.dirname, '.chrome-'));
// 小小聲的「辣椒」（音量調低到三成），前後留安靜，循環播放
const wav = join(profile, 'voice.wav');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(root, VOICE_AUDIO['辣椒']),
  '-af', 'volume=0.3,adelay=1500,apad=pad_dur=2.5', '-ar', '48000', '-ac', '1', wav]);
// 預設連線只排 5 個，Chrome 同時要幾十個檔案會偶爾失敗，所以加大
const server = spawn('python', ['-c', `import http.server as h; h.ThreadingHTTPServer.request_queue_size = 128; h.ThreadingHTTPServer(('127.0.0.1', ${webPort}), h.SimpleHTTPRequestHandler).serve_forever()`], { cwd: root, windowsHide: true, stdio: 'ignore' });
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-gpu', '--in-process-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`,
  '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
let ws;
try {
  const page = await until(async () => (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find(tab => tab.type === 'page'), 'Chrome');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, reject) => { ws.onopen = ok; ws.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    if (!pending.has(message.id)) return;
    const { ok, reject } = pending.get(message.id);
    pending.delete(message.id);
    message.error ? reject(new Error(message.error.message)) : ok(message.result);
  };
  const command = (method, params = {}) => new Promise((ok, reject) => { const id = ++nextId; pending.set(id, { ok, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const size = (width, height) => command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  const out = process.env.MONSTER_PREVIEW_DIR;
  const shot = async name => {
    if (!out) return;
    await mkdir(out, { recursive: true });
    const { data } = await command('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(out, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const phase = name => until(() => evaluate(`document.querySelector('.monster-game')?.dataset.phase === '${name}'`), name);
  const fits = async label => {
    assert.equal(await evaluate('document.documentElement.scrollWidth > innerWidth + 1'), false, `${label}：不能左右溢出`);
    assert.ok(await evaluate("[...document.querySelectorAll('.monster-food,.monster-modes button,.monster-bubble:not([hidden])')].every(node => { const r = node.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; })"), `${label}：按鈕和食物都要完整看見`);
  };
  await command('Runtime.enable');
  await command('Page.enable');
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  // 模擬語音轉文字：window.heard() 決定聽到什麼；空字串代表沒聽懂
  await command('Page.addScriptToEvaluateOnNewDocument', { source: `
    if (location.protocol === 'http:' && !localStorage.getItem('monster-album')) localStorage.setItem('monster-album', '${JSON.stringify(PARTS[part].length ? ITEMS.map(item => item.id).filter(id => !PARTS[part].includes(id)) : [])}');
    // 躲貓貓：第一段固定沒猜中（看露出角的提示），其他段固定猜中；要在遊戲載入前設定
    ${mode === 'hide' ? `Math.random = () => ${part === 'hide1' ? .9 : 0};` : ''}
    window.heard = () => ''; window.micOpens = 0; window.liveTracks = [];
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() {} abort() { this.onend?.(); }
      stop() { const text = window.heard(); if (text) this.onresult?.({ results: [[{ transcript: text }]] }); this.onend?.(); }
    };
    const getMic = navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices);
    if (getMic) navigator.mediaDevices.getUserMedia = async options => { window.micOpens++; const stream = await getMic(options); window.liveTracks.push(...stream.getTracks()); return stream; };` });
  await size(1280, 800);
  await until(async () => (await fetch(`http://localhost:${webPort}/index.html`)).ok, '網頁伺服器');
  await command('Page.navigate', { url: `http://localhost:${webPort}/` });
  await until(() => evaluate("document.querySelector('[data-action=monster]') != null"), '首頁入口');
  await wait(600);
  await shot('01_首頁入口');
  await evaluate("document.querySelector('[data-action=monster]').click()");
  await phase('rest');
  await wait(900);
  await shot('02_開始');
  for (const [width, height] of [[1280, 800], [800, 1280], [390, 844]]) {
    await size(width, height);
    await wait(120);
    assert.ok(await evaluate(`[...document.querySelectorAll('.monster-start b,.monster-modes b')].every(node => node.scrollWidth <= node.closest('button').clientWidth && node.getClientRects().length === 1 && node.offsetHeight < ${width < 600 ? 80 : 50})`), `${width} 寬：玩法按鈕的注音要在同一行`);
    await fits(`開始畫面 ${width}`);
    assert.ok(await evaluate(`innerWidth <= ${width} && [...document.querySelectorAll('.monster-start,.monster-modes button')].every(node => { const r = node.getBoundingClientRect(); return r.left >= 0 && r.right <= ${width}; })`), `${width} 寬：玩法按鈕不能被切掉`);
    if (width === 390) await shot('02_開始_手機');
    if (width === 800) await shot('02_開始_直式');
  }
  await size(1280, 800);
  assert.equal(await evaluate(`Promise.all(${JSON.stringify(MONSTER_IMAGES)}.map(src => fetch(src).then(r => r.ok))).then(all => all.every(Boolean))`), true, '圖片都要存在');

  if (part === 'basic') {
    const food = "[...document.querySelectorAll('.monster-food small')].map(node => node.textContent)";
    await evaluate(`window.heard = () => ${food}.find(word => !window.done?.includes(word)) || ''; document.querySelector('.monster-start').click()`);
    await phase('listen');
    await wait(500);
    await fits('橫式');
    await shot('03_聽孩子說');
    await until(() => evaluate("Number(document.querySelector('.monster-game').style.getPropertyValue('--level')) > .2"), '小小聲也要有反應');
    await shot('04_出聲時嘴巴張開');
    await phase('eat');
    await wait(400);
    await shot('05_食物飛進嘴巴');
    await phase('change');
    assert.equal(await evaluate("document.querySelectorAll('.monster-stamp.got').length"), 1, '變身要收進圖鑑');

    // 聽不懂：先怪耳朵，再請他指；指了就吃
    await evaluate("window.heard = () => '巴巴巴'");
    await phase('ear');
    await wait(250);
    await fits('耳朵塞住');
    await shot('06_怪獸耳朵塞住');
    await phase('point');
    await wait(300);
    await size(800, 1280);
    await wait(300);
    await fits('直式');
    await shot('07_直式_用手指');
    await evaluate("document.querySelector('.monster-food').click()");
    await phase('change');
    await size(1280, 800);
    assert.equal(await evaluate("document.querySelectorAll('.monster-stamp.got').length"), 2);

  }
  if (PARTS[part].length) {
    // 每段從快收滿的圖鑑開始，把指定的變身餵出來並拍照
    const names = Object.fromEntries(ITEMS.map(item => [item.id, item.word]));
    await evaluate(`window.heard = () => { const got = [...document.querySelectorAll('.monster-stamp.got')].map(node => node.dataset.stamp);
      const button = [...document.querySelectorAll('.monster-food')].find(node => !got.includes(node.dataset.food)) || document.querySelector('.monster-food');
      return button ? button.querySelector('small').textContent : '鞋子'; }`);
    await evaluate(`document.querySelector('.monster-start[data-mode=${mode}]').click()`);
    let trailSeen = '';
    let silly = false;
    let looked = false;
    let peeked = false;
    let missed = false;
    let swapped = false;
    let curtained = false;
    let dressed = false;
    let tricked = false;
    const seen = new Set();
    let last = '';
    let trail = '';
    let partied = false;
    await until(async () => {
      const now = await evaluate("({ phase: document.querySelector('.monster-game').dataset.phase, pose: document.querySelector('.monster-game').dataset.pose })");
      if (!trail.endsWith(now.phase)) trail += ` ${now.phase}`;
      trailSeen = trail;
      if (now.phase === 'silly-listen' && !silly) { silly = true; await shot('08_怪獸耍笨'); }
      if (now.phase === 'trick-listen' && !tricked) { tricked = true; await wait(300); await fits('故意做成別的'); await shot(mode === 'dress' ? '25_穿錯了' : '13_故意做成別的'); }
      if (mode === 'hide' && now.phase === 'listen' && now.pose === 'hidden') {
        const peek = await evaluate("document.querySelector('.monster-food.peek') != null");
        if (part === 'hide1' ? peek && !peeked : part === 'hide4' && !looked) {
          // 停住這一回合，慢慢量三種畫面
          await evaluate("window.keepHeard = window.heard; window.heard = () => ''");
          if (peek) peeked = true; else looked = true;
          assert.equal(await evaluate("getComputedStyle(document.querySelector('.monster-img')).visibility"), 'hidden', '躲起來時看不到怪獸');
          for (const [width, height, label] of [[1280, 800, '橫式'], [800, 1280, '直式'], [390, 844, '手機']]) {
            await size(width, height); await wait(150); await fits(`躲貓貓${label}`);
            assert.ok(await evaluate("[...document.querySelectorAll('.monster-food b')].every(node => [...node.children].every(part => { const r = part.getBoundingClientRect(), box = node.closest('button').getBoundingClientRect(); return r.left >= box.left + 4 && r.right <= box.right - 4; }))"), `${label}：地名不能超出卡片`);
            await shot(`18_${peek ? '露出角' : '在哪裡'}_${label}`);
          }
          await size(1280, 800);
          await evaluate('window.heard = window.keepHeard');
        }
      }
      if (mode === 'dress' && now.phase === 'listen' && !dressed) { dressed = true; await fits('變裝秀'); await shot('23_要穿什麼'); }
      if (now.phase === 'curtain-listen' && !curtained) {
        curtained = true;
        await wait(200);
        await fits('布幕');
        assert.ok(await evaluate("(() => { const room = document.querySelector('.monster-room').getBoundingClientRect(); return [.2, .5, .8].every(x => document.elementFromPoint(room.left + room.width * x, room.top + room.height * .7)?.closest('.monster-curtain')); })()"), '布幕要把怪獸完全遮住');
        await shot('24_叫我出來');
      }
      if (now.phase === 'miss' && !missed) { missed = true; await wait(500); await shot('19_跑出好吃的'); }
      if (now.phase === 'swap-listen' && !swapped) { swapped = true; await wait(200); await fits('換孩子躲'); await shot('20_換孩子躲'); }
      if (now.phase === 'change' && now.pose !== last) { last = now.pose; seen.add(ITEMS.find(item => item.pose === last).id); await wait(650); await shot(`${CHANGE_SHOT}_${names[ITEMS.find(item => item.pose === last).id]}`); }
      if (now.phase === 'party' && !partied) { partied = true; await wait(700); await shot(PARTY_SHOT); }
      return partied && (part !== 'party' || silly) && (!['act1', 'dress1'].includes(part) || tricked) && (part !== 'hide1' || (missed && peeked)) && (part !== 'hide2' || swapped);
    }, '變身收滿後開派對，再耍笨', 90000).catch(error => { throw new Error(`${error.message}；經過：${trailSeen}`); });
    assert.ok(PARTS[part].every(id => seen.has(id)), '指定的變身都要出現');

  }
  if (part === 'copy') {
    // 學舌：同一支麥克風，真的把錄到的聲音變聲播出來
    await evaluate("document.querySelector('.monster-start').click()");
    await phase('listen');
    await evaluate("document.querySelector('.monster-modes [data-mode=copy]').click()");
    await phase('copy-play');
    await wait(200);
    await shot('11_學孩子說話');
    await phase('copy-listen');
    assert.equal(await evaluate('window.micOpens'), 1, '整場只要一次麥克風');

    await size(390, 844);
    await wait(250);
    await fits('手機');
    await size(1280, 800);
    await evaluate("document.querySelector('.monster-home').click()");
    await until(() => evaluate("document.querySelector('#parent-entry') != null"), '回首頁');
    assert.ok(await evaluate("window.liveTracks.every(track => track.readyState === 'ended')"), '離開後麥克風要關掉');
    // 錄音真的存進平板，內容聽得到聲音
    const saved = await evaluate(`new Promise(ok => { const open = indexedDB.open('talk-adventure-v3'); open.onsuccess = () => { const tx = open.result.transaction(['records', 'audio']);
      const records = tx.objectStore('records').getAll(); const audio = tx.objectStore('audio').getAll();
      tx.oncomplete = () => ok({ count: records.result.length, games: [...new Set(records.result.map(r => r.game))], bytes: audio.result.map(a => a.blob.size) }); }; })`);
    assert.ok(saved.count >= 1 && saved.bytes.length === saved.count && saved.bytes.every(bytes => bytes > 1000), JSON.stringify(saved));
    assert.deepEqual(saved.games, ['monster']);
    // 家長區看得到比較表
    await evaluate("document.querySelector('#parent-entry').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))");
    await until(() => evaluate("document.querySelector('.monster-numbers') != null"), '家長比較表');
    await shot('12_家長區比較');

  }
  if (part === 'offline') {
    // 離線重開：聽不出文字時仍能玩（說完用指的）
    // 不等 ready：安裝失敗時它永遠不會回應，看不出原因
    const offlineState = () => evaluate("navigator.serviceWorker.getRegistration().then(async r => ({ installing: r?.installing?.state, waiting: r?.waiting?.state, active: r?.active?.state, files: await Promise.all((await caches.keys()).map(async k => k + ':' + (await (await caches.open(k)).keys()).length)) }))");
    await until(async () => (await offlineState()).active === 'activated', '離線版安裝', 60000)
      .catch(async error => { throw new Error(`${error.message} ${JSON.stringify(await offlineState())}`); });
    server.kill();
    await wait(500);
    await command('Page.reload');
    await until(() => evaluate("document.querySelector('[data-action=monster]') != null"), '離線首頁');
    await evaluate("document.querySelector('[data-action=monster]').click()");
    await until(() => evaluate("document.querySelector('.monster-start') != null"), '離線怪獸');
    await evaluate("document.querySelector('.monster-start').click()");
    await phase('point');
    await until(() => evaluate("document.querySelector('.monster-img').naturalWidth > 0"), '離線圖片');
    await evaluate("document.querySelector('.monster-food').click()");
    await phase('change');
  }
  if (part === 'demoslow') {
    // 網路慢：試玩功能晚 2.5 秒才下載完，卡片要等它準備好才出現，出現後一按就要開始
    let asked = 0;
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.method !== 'Fetch.requestPaused') return;
      asked++;
      setTimeout(() => command('Fetch.continueRequest', { requestId: message.params.requestId }).catch(() => {}), 2500);
    });
    await command('Fetch.enable', { patterns: [{ urlPattern: '*monster_demo.js*' }] });
    const home = () => command('Page.navigate', { url: `http://localhost:${webPort}/?demo` }).then(() => until(() => evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[data-action=monster]'))"), '首頁'));
    const card = "document.querySelector('.monster-start[data-mode=dress]')";
    await home();
    // 等不及連按兩下，也只能開出一個遊戲
    await evaluate("document.querySelector('[data-action=monster]').click(); document.querySelector('[data-action=monster]')?.click()");
    await wait(700);
    assert.equal(await evaluate(`Boolean(${card})`), false, '試玩功能還沒好，卡片不能先出現');
    await until(() => evaluate(`Boolean(${card})`), '開始卡片');
    await evaluate(`${card}.click()`);
    await until(() => evaluate("['hello', 'ask', 'listen'].includes(document.querySelector('.monster-game').dataset.phase)"), '一按就開始', 3000);
    await until(() => evaluate("document.querySelector('.monster-game').dataset.phase === 'listen'"), '輪到孩子說');
    assert.equal(await evaluate("document.querySelectorAll('.monster-game').length"), 1);
    assert.ok(asked >= 1, '這段要真的延遲到試玩功能的下載');
  }
  if (part === 'demo') {
    // 沒有麥克風的電腦：點食物代替說話，點怪獸代表「說了但沒聽懂」
    await command('Page.navigate', { url: `http://localhost:${webPort}/?demo` });
    await until(() => evaluate("document.querySelector('[data-action=monster]') != null"), '試玩首頁');
    await evaluate("navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('沒有麥克風')); document.querySelector('[data-action=monster]').click()");
    await until(() => evaluate("document.querySelector('.monster-start') != null"), '試玩開始');
    await wait(300);
    await evaluate("document.querySelector('.monster-start').click()");
    await phase('listen');
    await evaluate("document.querySelector('.monster-body').click()");
    await phase('ear');
    await phase('listen');
    await evaluate("document.querySelector('.monster-food').click()");
    await phase('change');
    await phase('ask');
    await evaluate("document.querySelector('.monster-food').click()"); // 怪獸還在講話就點，也要吃下去
    await phase('eat');
    await evaluate("document.querySelector('.monster-modes [data-mode=copy]').click()");
    await phase('copy-listen');
    await evaluate("document.querySelector('.monster-body').click()");
    await phase('copy-play');
    await phase('copy-listen');
    await evaluate("document.querySelector('.monster-modes [data-mode=hide]').click()");
    await phase('listen');
    await evaluate("document.querySelector('.monster-food').click()");
    await phase('change');
    await evaluate("document.querySelector('.monster-modes [data-mode=dress]').click()");
    await phase('listen');
    await evaluate("document.querySelector('.monster-food').click()");
    await phase('curtain-listen');
    await evaluate("document.querySelector('.monster-curtain').click()");
    await phase('change');
  }
  assert.deepEqual(errors, [], '不能有程式錯誤');
  console.log(`小怪獸 Chrome 實測通過：${part}`);
} finally {
  ws?.close();
  chrome.kill();
  server.kill();
  await wait(800);
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }).catch(() => {});
}

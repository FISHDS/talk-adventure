// 建立日期：2026-12-25。離線版要存一千多個檔案，網路偶爾斷一下不能整個放棄。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function install(failures) {
  const handlers = {};
  let calls = 0, skipped = false;
  const self = { HSIAOCHEN_PRECACHE: [], addEventListener: (name, fn) => { handlers[name] = fn; }, skipWaiting: async () => { skipped = true; } };
  const caches = { open: async () => ({ addAll: async () => { calls++; if (failures-- > 0) throw new TypeError('Failed to fetch'); } }) };
  const run = new Function('self', 'caches', 'importScripts', 'Request', 'setTimeout', readFileSync(new URL('../sw.js', import.meta.url), 'utf8'));
  run(self, caches, () => {}, class {}, fn => { queueMicrotask(fn); });
  let done;
  handlers.install({ waitUntil: promise => { done = promise; } });
  return done.then(() => ({ calls, skipped }));
}

test('某一批檔案暫時抓不到會重試，最後仍裝好', async () => {
  const smooth = await install(0);
  const bumpy = await install(2);
  assert.equal(bumpy.calls, smooth.calls + 2);
  assert.equal(bumpy.skipped, true);
});

test('一直抓不到就停止，不換掉原本能用的舊版', async () => {
  await assert.rejects(install(Infinity), /Failed to fetch/);
});

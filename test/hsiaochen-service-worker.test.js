// 建立日期：2026-12-13。平板要求部分音檔時，離線版仍保存完整曉臻語音。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

test('音訊 Range 請求會取得並快取完整音檔', async () => {
  const handlers = {};
  const stored = [];
  const fetched = [];
  const cache = {
    match: async () => undefined,
    put: async (request, response) => stored.push({ request, response })
  };
  const self = { location: { origin: 'https://example.test' },
    addEventListener: (name, handler) => { handlers[name] = handler; } };
  const code = await readFile(resolve(import.meta.dirname, '..', 'sw.js'), 'utf8');
  runInNewContext(code, {
    self, URL, Request, Response,
    importScripts: () => { self.HSIAOCHEN_PRECACHE = []; },
    caches: { open: async () => cache },
    fetch: async request => {
      fetched.push(request);
      return new Response('完整的語音', { status: request.headers.has('Range') ? 206 : 200 });
    }
  });
  let playback;
  handlers.fetch({
    request: new Request('https://example.test/audio/hsiaochen/voice.mp3', { headers: { Range: 'bytes=0-' } }),
    respondWith(promise) { playback = promise; }
  });
  const result = await playback;
  assert.equal(result.status, 200);
  assert.equal(fetched[0].headers.has('Range'), false);
  assert.equal(stored.length, 1);
  assert.equal(await stored[0].response.text(), '完整的語音');
});

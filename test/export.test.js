import test from 'node:test';
import assert from 'node:assert/strict';
import { buildZip } from '../zip.js';

test('打包檔含文字紀錄與錄音，為可讀取的 ZIP 格式', async () => {
  const zip = await buildZip([
    { name: '紀錄.json', data: new Blob(['{"heard":"火箭"}']) },
    { name: 'recordings/一句.webm', data: new Blob(['聲音']) }
  ]);
  const bytes = new Uint8Array(await zip.arrayBuffer());
  const text = new TextDecoder().decode(bytes);
  assert.deepEqual([...bytes.slice(0, 4)], [80, 75, 3, 4]);
  assert.ok(text.includes('紀錄.json'));
  assert.ok(text.includes('recordings/一句.webm'));
  assert.deepEqual([...bytes.slice(-22, -18)], [80, 75, 5, 6]);
});

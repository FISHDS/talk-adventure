import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeIndexedDB } from './fake-idb.js';
import { openStore } from '../storage.js';

test('一輪錄音進入 IndexedDB，家長能讀回，刪除後錄音消失', async () => {
  const store = await openStore(fakeIndexedDB());
  const record = await store.saveAttempt({ t: 100, game: 'repeat', theme: 'space', target: '火箭', heard: '火箭', fixed: null,
    chars: 2, hit: 1, try: 1 }, new Blob(['voice'], { type: 'audio/webm' }));
  assert.equal(record.audioId != null, true);
  assert.equal(record.try, 1);
  assert.equal((await store.listRecords()).length, 1);
  assert.equal(await (await store.getAudio(record.audioId)).text(), 'voice');
  await store.deleteRecording(record.id);
  assert.equal(await store.getAudio(record.audioId), undefined);
  assert.equal((await store.listRecords())[0].audioId, null);
});

test('家長示範聲音可替換，文字與不清楚的音可修正', async () => {
  const store = await openStore(fakeIndexedDB());
  await store.saveDemo('space', '火箭', new Blob(['家長']));
  assert.equal(await (await store.getDemo('space', '火箭')).text(), '家長');
  const record = await store.saveAttempt({ t: 1, game: 'repeat', theme: 'space', target: '火箭', heard: '', fixed: null,
    chars: 0, hit: null, try: 1 }, new Blob(['voice']));
  await store.updateRecord(record.id, { fixed: '火箭', unclear: { from: 'ㄍ', to: 'ㄉ' } });
  const changed = (await store.listRecords())[0];
  assert.equal(changed.fixed, '火箭');
  assert.deepEqual(changed.unclear, { from: 'ㄍ', to: 'ㄉ' });
});

test('輸入刪除後可清空全部錄音，文字紀錄保留', async () => {
  const store = await openStore(fakeIndexedDB());
  await store.saveDemo('space', '火箭', new Blob(['家長']));
  await store.saveAttempt({ t: 1, game: 'repeat', theme: 'space', target: '火箭', heard: '火箭', try: 1 }, new Blob(['voice']));
  await store.deleteAllAudio();
  assert.equal(await store.getDemo('space', '火箭'), undefined);
  assert.equal((await store.listRecords())[0].audioId, null);
});

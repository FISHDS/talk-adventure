function requestPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('儲存資料失敗'));
  });
}

export async function openStore(indexedDB = window.indexedDB) {
  if (!indexedDB) throw new Error('這台裝置無法儲存錄音。');
  const open = indexedDB.open('talk-adventure-v3', 1);
  open.onupgradeneeded = () => {
    const db = open.result;
    if (!db.objectStoreNames.contains('records')) db.createObjectStore('records', { keyPath: 'id' });
    if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio', { keyPath: 'id' });
  };
  const db = await requestPromise(open);
  const read = (name, method, key) => requestPromise(db.transaction(name, 'readonly').objectStore(name)[method](key));
  const write = (name, method, value) => requestPromise(db.transaction(name, 'readwrite').objectStore(name)[method](value));
  return {
    async saveAttempt(fields, blob) {
      const audioId = `a:${crypto.randomUUID()}`;
      const record = { ...fields, id: crypto.randomUUID(), audioId };
      const tx = db.transaction(['records', 'audio'], 'readwrite');
      const audioPut = requestPromise(tx.objectStore('audio').put({ id: audioId, blob }));
      const recordPut = requestPromise(tx.objectStore('records').put(record));
      await Promise.all([audioPut, recordPut]);
      return record;
    },
    async listRecords() {
      return (await read('records', 'getAll')).sort((a, b) => b.t - a.t);
    },
    async getAudio(id) { return id ? (await read('audio', 'get', id))?.blob : undefined; },
    async listAudio() { return read('audio', 'getAll'); },
    async saveDemo(theme, word, blob) { return write('audio', 'put', { id: `d:${theme}:${word}`, blob }); },
    async getDemo(theme, word) { return (await read('audio', 'get', `d:${theme}:${word}`))?.blob; },
    async updateRecord(id, changes) {
      const current = await read('records', 'get', id);
      if (!current) throw new Error('找不到這筆紀錄');
      const updated = { ...current, ...changes };
      await write('records', 'put', updated);
      return updated;
    },
    async deleteRecording(id) {
      const current = await read('records', 'get', id);
      if (!current) return;
      const tx = db.transaction(['records', 'audio'], 'readwrite');
      const jobs = [requestPromise(tx.objectStore('records').put({ ...current, audioId: null }))];
      if (current.audioId) jobs.push(requestPromise(tx.objectStore('audio').delete(current.audioId)));
      await Promise.all(jobs);
    },
    async deleteAllAudio() {
      const records = await read('records', 'getAll');
      const tx = db.transaction(['records', 'audio'], 'readwrite');
      const jobs = [requestPromise(tx.objectStore('audio').clear())];
      for (const record of records) {
        if (record.audioId) jobs.push(requestPromise(tx.objectStore('records').put({ ...record, audioId: null })));
      }
      await Promise.all(jobs);
    }
  };
}

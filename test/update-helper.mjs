// update.test.js 用：模擬在首頁時收到新版通知，印出重新整理次數
import { fakeIndexedDB } from './fake-idb.js';
const swListeners = {};
let reloads = 0;
const app = { innerHTML: '', addEventListener() {} };
globalThis.document = { querySelector(selector) { return selector === '#app' ? app : selector === '#message' ? { textContent: '' } : null; } };
globalThis.window = globalThis;
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
globalThis.indexedDB = fakeIndexedDB();
globalThis.location = { reload() { reloads++; } };
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
  serviceWorker: { controller: process.argv[2] === '1' ? {} : null, addEventListener(name, cb) { swListeners[name] = cb; }, register: async () => {} } } });
await import('../data/talk_data.js');
await import('../app.js');
for (let i = 0; i < 100 && !app.innerHTML.includes('家長區（長按'); i++) await new Promise(r => setTimeout(r, 20));
swListeners.controllerchange?.();
console.log(`reloads=${reloads}`);
process.exit(0);

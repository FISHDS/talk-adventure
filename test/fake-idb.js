export function fakeIndexedDB() {
  const stores = new Map();
  return {
    open() {
      const request = { result: null };
      queueMicrotask(() => {
        request.result = {
          objectStoreNames: { contains: name => stores.has(name) },
          createObjectStore(name, options = {}) { stores.set(name, { data: new Map(), keyPath: options.keyPath }); },
          transaction(names) {
            return { objectStore(name) {
              const store = stores.get(name);
              const requestFor = fn => {
                const req = {};
                queueMicrotask(() => { req.result = fn(); req.onsuccess?.(); });
                return req;
              };
              return {
                put(value) { return requestFor(() => { store.data.set(value[store.keyPath], value); return value[store.keyPath]; }); },
                get(key) { return requestFor(() => store.data.get(key)); },
                getAll() { return requestFor(() => [...store.data.values()]); },
                delete(key) { return requestFor(() => store.data.delete(key)); },
                clear() { return requestFor(() => store.data.clear()); }
              };
            } };
          }
        };
        request.onupgradeneeded?.();
        request.onsuccess?.();
      });
      return request;
    }
  };
}

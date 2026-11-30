// 持久化适配器：浏览器环境用 localStorage；测试/无 localStorage 环境回退到内存。
// 将来接后端数据库时，只需另写一个实现相同 load/save/clear 接口的适配器。

export function createPersistAdapter(storageKey) {
  const hasLocalStorage = typeof localStorage !== "undefined";
  const memoryStore = {};

  return {
    load() {
      try {
        const raw = hasLocalStorage ? localStorage.getItem(storageKey) : memoryStore[storageKey];
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null; // 数据损坏时回退到种子数据
      }
    },
    save(state) {
      const serialized = JSON.stringify(state);
      if (hasLocalStorage) localStorage.setItem(storageKey, serialized);
      else memoryStore[storageKey] = serialized;
    },
    clear() {
      if (hasLocalStorage) localStorage.removeItem(storageKey);
      else delete memoryStore[storageKey];
    }
  };
}

const parse = (raw) => {
  try {
    const list = JSON.parse(raw || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

/** A localStorage list that every component on the page (and other tabs) stays in step with. */
export const createStoredList = (key, clean = (list) => list) => {
  const listeners = new Set();
  let raw;
  let list = [];

  const readRaw = () => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const get = () => {
    const next = readRaw();
    if (next !== raw) {
      raw = next;
      list = clean(parse(next));
    }
    return list;
  };

  const set = (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the in-memory change even if storage is unavailable.
      raw = readRaw();
      list = next;
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  };

  return { get, set, subscribe };
};

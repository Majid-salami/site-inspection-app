// Lightweight storage layer using the browser's localStorage.
// This replaces the special "window.storage" system available only inside
// Claude.ai artifacts, so the app works as a real standalone website.
// Data is stored per-browser/device. See README for upgrading to a real
// multi-device database (Supabase) later.

const PREFIX = "site-inspection:";

function keyWithPrefix(key) {
  return `${PREFIX}${key}`;
}

export const storage = {
  async get(key) {
    const raw = localStorage.getItem(keyWithPrefix(key));
    if (raw === null) throw new Error("Key not found");
    return { key, value: raw, shared: false };
  },

  async set(key, value) {
    localStorage.setItem(keyWithPrefix(key), value);
    return { key, value, shared: false };
  },

  async delete(key) {
    localStorage.removeItem(keyWithPrefix(key));
    return { key, deleted: true, shared: false };
  },

  async list(prefix = "") {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const fullKey = localStorage.key(i);
      if (fullKey && fullKey.startsWith(PREFIX)) {
        const shortKey = fullKey.slice(PREFIX.length);
        if (shortKey.startsWith(prefix)) keys.push(shortKey);
      }
    }
    return { keys, prefix, shared: false };
  },
};

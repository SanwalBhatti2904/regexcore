const RegexCoreStorage = (() => {
  'use strict';

  const KEYS = {
    HISTORY: 'regexcore.history.v1',
    SETTINGS: 'regexcore.settings.v1',
  };
  const MAX_HISTORY = 50;

  function safeParse(json, fallback) {
    try { return JSON.parse(json); } catch { return fallback; }
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : safeParse(raw, fallback);
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('[RegexCore] storage write failed:', err);
      return false;
    }
  }

  function getHistory() {
    return read(KEYS.HISTORY, []);
  }

  function pushHistory(pattern, flags) {
    if (!pattern) return;
    const history = getHistory();
    const entry = { pattern, flags, at: Date.now() };

    const filtered = history.filter(
      (h) => !(h.pattern === pattern && h.flags === flags)
    );
    filtered.unshift(entry);
    if (filtered.length > MAX_HISTORY) filtered.length = MAX_HISTORY;

    write(KEYS.HISTORY, filtered);
    return entry;
  }

  function clearHistory() {
    write(KEYS.HISTORY, []);
  }

  function exportHistory() {
    return JSON.stringify(getHistory(), null, 2);
  }

  function importHistory(jsonString) {
    const parsed = safeParse(jsonString, null);
    if (!Array.isArray(parsed)) throw new Error('Invalid history file.');
    const cleaned = parsed
      .filter((h) => h && typeof h.pattern === 'string')
      .map((h) => ({
        pattern: h.pattern,
        flags: typeof h.flags === 'string' ? h.flags : '',
        at: typeof h.at === 'number' ? h.at : Date.now(),
      }))
      .slice(0, MAX_HISTORY);
    write(KEYS.HISTORY, cleaned);
    return cleaned.length;
  }

  function getSettings() {
    return read(KEYS.SETTINGS, { lastMode: 'highlight' });
  }

  function saveSettings(patch) {
    const current = getSettings();
    write(KEYS.SETTINGS, { ...current, ...patch });
  }

  return {
    getHistory,
    pushHistory,
    clearHistory,
    exportHistory,
    importHistory,
    getSettings,
    saveSettings,
  };
})();
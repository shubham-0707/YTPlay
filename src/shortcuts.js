// Shared by the settings page and the isolated content script.
(() => {
  'use strict';
  const defaults = Object.freeze({ seekSeconds: 10, doubleTapTracks: true });
  function normalize(value = {}) {
    return {
      seekSeconds: Number.isInteger(value.seekSeconds) && value.seekSeconds >= 1 && value.seekSeconds <= 60
        ? value.seekSeconds : defaults.seekSeconds,
      doubleTapTracks: typeof value.doubleTapTracks === 'boolean' ? value.doubleTapTracks : defaults.doubleTapTracks,
    };
  }
  function createHandler(seek, changeTrack, schedule = setTimeout, cancel = clearTimeout) {
    let settings = defaults;
    const pending = new Map();
    function configure(value) {
      const next = normalize(value);
      if (next.seekSeconds === settings.seekSeconds && next.doubleTapTracks === settings.doubleTapTracks) return;
      for (const timer of pending.values()) cancel(timer);
      pending.clear();
      settings = next;
    }
    function press(direction) {
      if (!settings.doubleTapTracks) return seek(direction * settings.seekSeconds);
      if (pending.has(direction)) {
        cancel(pending.get(direction));
        pending.delete(direction);
        return changeTrack(direction);
      }
      pending.set(direction, schedule(() => {
        pending.delete(direction);
        seek(direction * settings.seekSeconds);
      }, 300));
    }
    return { configure, press };
  }
  const api = { defaults, normalize, createHandler };
  globalThis.YTPlayShortcuts = api;
  if (typeof module !== 'undefined') module.exports = api;
})();

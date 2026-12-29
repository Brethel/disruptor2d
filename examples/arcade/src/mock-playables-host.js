// Local-only stand-in. This module intentionally does not load or emulate the YouTube SDK.
export function createMockPlayablesHost() {
  const listeners = { pause: new Set(), resume: new Set(), audio: new Set() };
  let paused = false;
  let audioEnabled = true;
  let savedData = null;
  const calls = [];

  return {
    firstFrameReady() { calls.push('firstFrameReady'); },
    gameReady() { calls.push('gameReady'); },
    isAudioEnabled() { return audioEnabled; },
    onPause(callback) { listeners.pause.add(callback); return () => listeners.pause.delete(callback); },
    onResume(callback) { listeners.resume.add(callback); return () => listeners.resume.delete(callback); },
    onAudioEnabledChange(callback) { listeners.audio.add(callback); return () => listeners.audio.delete(callback); },
    async loadData() {
      calls.push('loadData');
      return savedData ? { ...savedData } : null;
    },
    async saveData(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new TypeError('Mock saveData expects an object.');
      savedData = { ...data };
      calls.push('saveData');
    },
    mockPause() {
      if (paused) return;
      paused = true;
      calls.push('mockPause');
      for (const callback of listeners.pause) callback();
    },
    mockResume() {
      if (!paused) return;
      paused = false;
      calls.push('mockResume');
      for (const callback of listeners.resume) callback();
    },
    mockSetAudioEnabled(enabled) {
      const next = Boolean(enabled);
      if (audioEnabled === next) return;
      audioEnabled = next;
      calls.push(next ? 'mockAudioEnabled' : 'mockAudioMuted');
      for (const callback of listeners.audio) callback(next);
    },
    get calls() { return calls.slice(); },
    get isPaused() { return paused; },
  };
}

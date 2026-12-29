import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockPlayablesHost } from '../src/mock-playables-host.js';

test('mock host reports lifecycle, pause/resume, audio and in-memory save calls', async () => {
  const host = createMockPlayablesHost();
  const events = [];
  host.onPause(() => events.push('pause'));
  host.onResume(() => events.push('resume'));
  host.onAudioEnabledChange((enabled) => events.push(enabled ? 'audio-on' : 'audio-off'));
  host.firstFrameReady();
  host.gameReady();
  host.mockPause();
  host.mockResume();
  host.mockSetAudioEnabled(false);
  await host.saveData({ bestScore: 8 });

  assert.deepEqual(await host.loadData(), { bestScore: 8 });
  assert.deepEqual(events, ['pause', 'resume', 'audio-off']);
  assert.deepEqual(host.calls, ['firstFrameReady', 'gameReady', 'mockPause', 'mockResume', 'mockAudioMuted', 'saveData', 'loadData']);
});

test('mock save rejects non-object payloads', async () => {
  const host = createMockPlayablesHost();
  await assert.rejects(host.saveData('not data'), TypeError);
});

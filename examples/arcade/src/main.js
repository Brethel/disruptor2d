import './style.css';
import { createCourierGame } from './game.js';
import { createMockPlayablesHost } from './mock-playables-host.js';
import { createWasmWorld } from './simulation-wasm.js';

const status = document.querySelector('#host-status');
const pauseButton = document.querySelector('#mock-pause');
const resumeButton = document.querySelector('#mock-resume');
const audioButton = document.querySelector('#mock-audio');
const host = createMockPlayablesHost();
const backend = new URLSearchParams(location.search).get('backend') === 'wasm' ? 'blood-wasm' : 'js-baseline';

pauseButton.addEventListener('click', () => {
  host.mockPause();
  status.textContent = 'Host: mock pause signal sent';
});
resumeButton.addEventListener('click', () => {
  host.mockResume();
  status.textContent = 'Host: mock resume signal sent';
});
audioButton.addEventListener('click', () => {
  const enabled = !host.isAudioEnabled();
  host.mockSetAudioEnabled(enabled);
  audioButton.textContent = enabled ? 'Mock mute' : 'Mock unmute';
  status.textContent = `Host: mock audio ${enabled ? 'enabled' : 'muted'} (game has no audio)`;
});

createCourierGame({
  host,
  createSimulationWorld: backend === 'blood-wasm' ? createWasmWorld : undefined,
  onHostReady() {
    status.textContent = `Host: lifecycle ready (local mock only) · backend: ${backend}`;
  },
});
status.textContent = `Host: loading (${backend})`;

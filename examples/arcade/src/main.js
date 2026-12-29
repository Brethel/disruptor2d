import './style.css';
import { createMockPlayablesHost } from './mock-playables-host.js';
import { createWasmWorld } from './simulation-wasm.js';
import { createWorld as createJsWorld } from './simulation.js';
import { SurvivorSession } from './survivor-session.js';
import { createSurvivorRenderer } from './platform/render-survivor.js';
import { createInput } from './platform/input.js';
import { createRuntime } from './platform/runtime.js';

const status = document.querySelector('#host-status');
const pauseButton = document.querySelector('#mock-pause');
const resumeButton = document.querySelector('#mock-resume');
const audioButton = document.querySelector('#mock-audio');
const canvas = document.querySelector('#game');
const host = createMockPlayablesHost();
const backend = new URLSearchParams(location.search).get('backend') === 'js' ? 'js-baseline' : 'blood-wasm';
const createSimulationWorld = backend === 'blood-wasm' ? createWasmWorld : createJsWorld;

pauseButton.addEventListener('click', () => { host.mockPause(); status.textContent = 'Host: mock pause signal sent'; });
resumeButton.addEventListener('click', () => { host.mockResume(); status.textContent = 'Host: mock resume signal sent'; });
audioButton.addEventListener('click', () => {
  const enabled = !host.isAudioEnabled();
  host.mockSetAudioEnabled(enabled);
  audioButton.textContent = enabled ? 'Mock mute' : 'Mock unmute';
  status.textContent = `Host: mock audio ${enabled ? 'enabled' : 'muted'} (game has no audio)`;
});

const renderer = createSurvivorRenderer(canvas);
const input = createInput(canvas);
const runtime = createRuntime({
  host,
  renderer,
  input,
  createSession: () => new SurvivorSession({ host, createSimulationWorld }).start(),
  onMetrics: (m) => {
    status.textContent = `Host: running · backend: ${backend} · shell: canvas · avg sim ${m.avgSimMs.toFixed(3)}ms/frame · bodies ${m.bodies}`;
  },
});

status.textContent = `Host: loading (${backend})`;
runtime.start().then(() => {
  status.textContent = `Host: lifecycle ready (local mock only) · backend: ${backend}`;
}).catch((error) => {
  status.textContent = `Host: failed to start (${error?.message ?? error})`;
});

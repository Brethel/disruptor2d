import './style.css';
import Phaser from 'phaser';
import { createMockPlayablesHost } from './mock-playables-host.js';
import { createWasmWorld } from './simulation-wasm.js';
import { createWorld as createJsWorld } from './simulation.js';
import { GameSession, WIDTH, HEIGHT, PARCELS } from './game-session.js';

const status = document.querySelector('#host-status');
const pauseButton = document.querySelector('#mock-pause');
const resumeButton = document.querySelector('#mock-resume');
const audioButton = document.querySelector('#mock-audio');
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

class PhaserShellScene extends Phaser.Scene {
  constructor() { super('phaser-shell'); }
  create() {
    this.ready = false;
    this.frameCount = 0;
    this.simMsTotal = 0;
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH - 18, HEIGHT - 18, 0x151d27).setStrokeStyle(3, 0x5b7386);
    this.hud = this.add.text(WIDTH - 22, 18, '', { fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: '#f5f7fa' }).setOrigin(1, 0);
    this.msg = this.add.text(WIDTH / 2, HEIGHT - 28, 'Loading simulation...', { fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#d8e2e9', backgroundColor: '#11151bcc', padding: { x: 10, y: 6 } }).setOrigin(0.5);
    this.overlay = this.add.text(WIDTH / 2, HEIGHT / 2, '', { fontFamily: 'system-ui, sans-serif', fontSize: '30px', color: '#ffffff', align: 'center', backgroundColor: '#11151be8', padding: { x: 20, y: 14 } }).setOrigin(0.5).setVisible(false);
    void new GameSession({ host, createSimulationWorld }).start().then((session) => {
      this.session = session;
      const snap = session.snapshot();
      this.player = this.add.rectangle(snap.player.x, snap.player.y, 26, 26, 0x71e2bd).setStrokeStyle(2, 0xe5fff7);
      this.parcels = new Map(snap.parcels.map(p => [p.handle, this.add.rectangle(p.x, p.y, 16, 16, 0xffcb66).setStrokeStyle(2, 0xffefbd)]));
      this.bots = new Map(snap.bots.map(b => [b.handle, this.add.rectangle(b.x, b.y, 30, 30, b.color).setStrokeStyle(2, 0xffe5df)]));
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
      host.onPause(() => this.scene.pause());
      host.onResume(() => this.scene.resume());
      host.onAudioEnabledChange(() => this.sync());
      const signalReady = () => { host.firstFrameReady(); host.gameReady(); status.textContent = `Host: lifecycle ready (local mock only) · backend: ${backend} · shell: phaser`; };
      if (this.game.canvas) signalReady();
      else this.game.events.once(Phaser.Core.Events.POST_RENDER, signalReady);
      this.ready = true;
      this.sync();
    }).catch((error) => { this.msg.setText(`Simulation failed to load: ${error?.message ?? error}`); });
  }
  readInput() {
    let moveX = Number(this.cursors.right.isDown || this.keys.D.isDown) - Number(this.cursors.left.isDown || this.keys.A.isDown);
    let moveY = Number(this.cursors.down.isDown || this.keys.S.isDown) - Number(this.cursors.up.isDown || this.keys.W.isDown);
    const p = this.input.activePointer;
    if (p.isDown) {
      const t = this.cameras.main.getWorldPoint(p.x, p.y);
      const s = this.session.snapshot();
      moveX = t.x - s.player.x; moveY = t.y - s.player.y;
      if (Math.hypot(moveX, moveY) <= 8) { moveX = 0; moveY = 0; }
    }
    return { moveX, moveY, restart: Phaser.Input.Keyboard.JustDown(this.keys.R) };
  }
  sync() {
    const s = this.session.snapshot();
    this.player.setPosition(s.player.x, s.player.y);
    for (const [handle, sprite] of this.parcels) {
      const p = s.parcels.find(x => x.handle === handle);
      if (p) sprite.setPosition(p.x, p.y); else { sprite.destroy(); this.parcels.delete(handle); }
    }
    for (const b of s.bots) { const sprite = this.bots.get(b.handle); if (sprite) sprite.setPosition(b.x, b.y); }
    this.msg.setText(s.message);
    this.overlay.setText(s.overlay).setVisible(Boolean(s.overlay));
    this.hud.setText(`PARCELS ${s.score}/${PARCELS.length}   LIVES ${s.lives}   ${s.remaining}s   BEST ${s.bestScore}   ${s.audioEnabled ? 'audio on' : 'muted'}`);
  }
  update(_time, delta) {
    if (!this.ready || !this.session) return;
    const input = this.readInput();
    if (input.restart) { this.scene.restart(); return; }
    const t0 = performance.now();
    this.session.update(delta / 1000, input);
    this.simMsTotal += performance.now() - t0;
    this.frameCount++;
    this.sync();
    if (this.frameCount % 60 === 0) {
      status.textContent = `Host: running · backend: ${backend} · shell: phaser · avg sim ${(this.simMsTotal / this.frameCount).toFixed(3)}ms/frame · bodies ${this.session.snapshot().parcels.length + this.session.snapshot().bots.length + 1}`;
    }
  }
}

status.textContent = `Host: loading (${backend})`;
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: WIDTH, height: HEIGHT, backgroundColor: '#151d27',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [PhaserShellScene], render: { antialias: true, pixelArt: false },
});

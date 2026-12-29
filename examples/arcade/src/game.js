import Phaser from 'phaser';
import { createWasmWorld } from './simulation-wasm.js';
import { GameSession, WIDTH, HEIGHT, PARCELS } from './game-session.js';

class CourierScene extends Phaser.Scene {
  constructor(host, onHostReady, createSimulationWorld = createWasmWorld) {
    super('courier-chaos');
    this.host = host;
    this.onHostReady = onHostReady;
    this.createSimulationWorld = createSimulationWorld;
    this.readySignaled = false;
  }

  create() {
    this.ready = false;
    this.drawArena();
    this.createHud();
    this.message.setText('Loading simulation...');

    void new GameSession({ host: this.host, createSimulationWorld: this.createSimulationWorld }).start().then((session) => {
      this.session = session;
      this.player = this.add.rectangle(420, 260, 26, 26, 0x71e2bd).setStrokeStyle(2, 0xe5fff7);
      this.parcelSprites = new Map();
      this.botSprites = new Map();
      for (const parcel of session.snapshot().parcels) {
        this.parcelSprites.set(parcel.handle, this.add.rectangle(parcel.x, parcel.y, 16, 16, 0xffcb66).setStrokeStyle(2, 0xffefbd));
      }
      for (const bot of session.snapshot().bots) {
        this.botSprites.set(bot.handle, this.add.rectangle(bot.x, bot.y, 30, 30, bot.color).setStrokeStyle(2, 0xffe5df));
      }
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
      this.unsubscribers = [
        this.host.onPause(() => this.scene.pause()),
        this.host.onResume(() => this.scene.resume()),
        this.host.onAudioEnabledChange(() => this.refreshHud()),
      ];
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        for (const unsubscribe of this.unsubscribers || []) unsubscribe();
      });
      const signalReady = () => {
        if (this.readySignaled) return;
        this.host.firstFrameReady();
        this.host.gameReady();
        this.readySignaled = true;
        this.onHostReady();
      };
      if (this.game.canvas) signalReady();
      else this.game.events.once(Phaser.Core.Events.POST_RENDER, signalReady);
      this.ready = true;
      this.syncSprites();
      this.refreshHud();
    }).catch((error) => {
      this.message.setText(`Simulation failed to load: ${error?.message ?? error}`);
    });
  }

  drawArena() {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH - 18, HEIGHT - 18, 0x151d27).setStrokeStyle(3, 0x5b7386);
    this.add.text(22, 18, 'YARD / SECTOR 04', {
      fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: '#8ba4b6', letterSpacing: 2,
    }).setDepth(2);
  }

  createHud() {
    this.hud = this.add.text(WIDTH - 22, 18, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: '#f5f7fa', align: 'right',
    }).setOrigin(1, 0).setDepth(3);
    this.message = this.add.text(WIDTH / 2, HEIGHT - 28, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#d8e2e9', align: 'center',
      backgroundColor: '#11151bcc', padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(3);
    this.overlay = this.add.text(WIDTH / 2, HEIGHT / 2, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '30px', color: '#ffffff', align: 'center',
      backgroundColor: '#11151be8', padding: { x: 20, y: 14 },
    }).setOrigin(0.5).setDepth(4).setVisible(false);
  }

  readInput() {
    let moveX = Number(this.cursors.right.isDown || this.keys.D.isDown) - Number(this.cursors.left.isDown || this.keys.A.isDown);
    let moveY = Number(this.cursors.down.isDown || this.keys.S.isDown) - Number(this.cursors.up.isDown || this.keys.W.isDown);
    const pointer = this.input.activePointer;
    if (pointer.isDown) {
      const target = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const snap = this.session.snapshot();
      moveX = target.x - snap.player.x;
      moveY = target.y - snap.player.y;
      const length = Math.hypot(moveX, moveY);
      if (length <= 8) { moveX = 0; moveY = 0; }
    }
    return { moveX, moveY, restart: Phaser.Input.Keyboard.JustDown(this.keys.R) };
  }

  syncSprites() {
    const snap = this.session.snapshot();
    this.player.setPosition(snap.player.x, snap.player.y);
    for (const [handle, sprite] of this.parcelSprites) {
      const parcel = snap.parcels.find((p) => p.handle === handle);
      if (parcel) sprite.setPosition(parcel.x, parcel.y);
      else { sprite.destroy(); this.parcelSprites.delete(handle); }
    }
    for (const bot of snap.bots) {
      const sprite = this.botSprites.get(bot.handle);
      if (sprite) sprite.setPosition(bot.x, bot.y);
    }
    this.message.setText(snap.message);
    this.overlay.setText(snap.overlay).setVisible(Boolean(snap.overlay));
    this.hud.setText(`PARCELS ${snap.score}/${PARCELS.length}   LIVES ${snap.lives}   ${snap.remaining}s   BEST ${snap.bestScore}   ${snap.audioEnabled ? 'audio on' : 'muted'}`);
  }

  refreshHud() {
    if (this.session) this.syncSprites();
  }

  update(_time, delta) {
    if (!this.ready || !this.session) return;
    const input = this.readInput();
    if (input.restart) {
      this.scene.restart();
      return;
    }
    this.session.update(delta / 1000, input);
    this.syncSprites();
  }
}

export function createCourierGame({ host, onHostReady = () => {}, createSimulationWorld } = {}) {
  const scene = new CourierScene(host, onHostReady, createSimulationWorld ?? createWasmWorld);
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: WIDTH,
    height: HEIGHT,
    backgroundColor: '#151d27',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [scene],
    render: { antialias: true, pixelArt: false },
  });
}

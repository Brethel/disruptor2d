import Phaser from 'phaser';
import { createWorld as createJsWorld } from './simulation.js';

const WIDTH = 840;
const HEIGHT = 520;
const FIXED_DT = 1 / 60;
const PLAYER_SPEED = 230;
const PARCELS = [
  [105, 100], [220, 195], [365, 90], [520, 170],
  [730, 115], [685, 370], [450, 420], [165, 385],
];
const BOT_STARTS = [
  { x: 380, y: 255, vx: 105, vy: 70 },
  { x: 590, y: 305, vx: -80, vy: 120 },
  { x: 280, y: 330, vx: 130, vy: -85 },
];

class CourierScene extends Phaser.Scene {
  constructor(host, onHostReady, createSimulationWorld = createJsWorld) {
    super('courier-chaos');
    this.host = host;
    this.onHostReady = onHostReady;
    this.createSimulationWorld = createSimulationWorld;
    this.readySignaled = false;
  }

  create() {
    this.ready = false;
    this.accumulator = 0;
    this.remaining = 45;
    this.score = 0;
    this.lives = 3;
    this.bestScore = 0;
    this.hitCooldown = 0;
    this.finished = false;
    this.drawArena();
    this.createHud();
    this.message.setText('Loading simulation...');

    void Promise.resolve(this.createSimulationWorld({ capacity: 32, fixedDt: FIXED_DT })).then((world) => {
      this.world = world;
      this.playerHandle = this.world.addBody({ x: 420, y: 260, width: 26, height: 26 });
      this.player = this.add.rectangle(420, 260, 26, 26, 0x71e2bd).setStrokeStyle(2, 0xe5fff7);
      this.parcelSprites = new Map();
      this.botSprites = new Map();
      this.botHandles = new Set();

      for (const [px, py] of PARCELS) {
        const handle = this.world.addBody({ x: px, y: py, width: 20, height: 20, type: 'static' });
        const sprite = this.add.rectangle(px, py, 16, 16, 0xffcb66).setStrokeStyle(2, 0xffefbd);
        this.parcelSprites.set(handle, sprite);
      }

      const botColors = [0xff786f, 0xff8a55, 0xf56b9d];
      BOT_STARTS.forEach((bot, index) => {
        const handle = this.world.addBody({ ...bot, width: 30, height: 30 });
        const sprite = this.add.rectangle(bot.x, bot.y, 30, 30, botColors[index])
          .setStrokeStyle(2, 0xffe5df)
          .setData('vx', bot.vx)
          .setData('vy', bot.vy);
        this.botHandles.add(handle);
        this.botSprites.set(handle, sprite);
      });

      this.world.onOverlap((first, second) => this.handleOverlap(first, second));
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D,R');
      this.playerPosition = { x: 0, y: 0 };
      this.botPosition = { x: 0, y: 0 };

      this.unsubscribers = [
        this.host.onPause(() => this.scene.pause()),
        this.host.onResume(() => this.scene.resume()),
        this.host.onAudioEnabledChange(() => this.refreshHud()),
      ];
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        for (const unsubscribe of this.unsubscribers || []) unsubscribe();
      });

      this.host.loadData().then((data) => {
        if (data && Number.isFinite(data.bestScore)) {
          this.bestScore = Math.max(0, data.bestScore);
          this.refreshHud();
        }
      }).catch(() => {
        this.message.setText('Save data unavailable — starting a fresh run.');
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

      this.message.setText('Move • collect 8 parcels • dodge the bots');
      this.ready = true;
      this.refreshHud();
    }).catch((error) => {
      this.message.setText(`Simulation failed to load: ${error?.message ?? error}`);
    });
  }

  drawArena() {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH - 18, HEIGHT - 18, 0x151d27)
      .setStrokeStyle(3, 0x5b7386);
    this.add.text(22, 18, 'YARD / SECTOR 04', {
      fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: '#8ba4b6', letterSpacing: 2,
    }).setDepth(2);
  }

  createHud() {
    this.hud = this.add.text(WIDTH - 22, 18, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '15px', color: '#f5f7fa', align: 'right',
    }).setOrigin(1, 0).setDepth(3);
    this.message = this.add.text(WIDTH / 2, HEIGHT - 28, 'Move • collect 8 parcels • dodge the bots', {
      fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#d8e2e9', align: 'center',
      backgroundColor: '#11151bcc', padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(3);
    this.overlay = this.add.text(WIDTH / 2, HEIGHT / 2, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '30px', color: '#ffffff', align: 'center',
      backgroundColor: '#11151be8', padding: { x: 20, y: 14 },
    }).setOrigin(0.5).setDepth(4).setVisible(false);
  }

  refreshHud() {
    if (!this.hud) return;
    const audio = this.host.isAudioEnabled() ? 'audio on' : 'muted';
    this.hud.setText(`PARCELS ${this.score}/8   LIVES ${this.lives}   ${Math.max(0, Math.ceil(this.remaining))}s   BEST ${this.bestScore}   ${audio}`);
  }

  handleOverlap(first, second) {
    const other = first === this.playerHandle ? second : second === this.playerHandle ? first : 0;
    if (!other) return;

    const parcel = this.parcelSprites.get(other);
    if (parcel) {
      this.parcelSprites.delete(other);
      parcel.destroy();
      this.world.removeBody(other);
      this.score++;
      this.refreshHud();
      if (this.score === PARCELS.length) this.finish(true);
      return;
    }

    if (this.botHandles.has(other) && this.hitCooldown <= 0 && !this.finished) {
      this.lives--;
      this.hitCooldown = 0.9;
      this.message.setText('Bot contact! Keep moving.');
      this.refreshHud();
      if (this.lives <= 0) this.finish(false);
    }
  }

  movePlayer() {
    let horizontal = Number(this.cursors.right.isDown || this.keys.D.isDown) - Number(this.cursors.left.isDown || this.keys.A.isDown);
    let vertical = Number(this.cursors.down.isDown || this.keys.S.isDown) - Number(this.cursors.up.isDown || this.keys.W.isDown);
    const pointer = this.input.activePointer;
    if (pointer.isDown) {
      const target = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.world.readPosition(this.playerHandle, this.playerPosition);
      horizontal = target.x - this.playerPosition.x;
      vertical = target.y - this.playerPosition.y;
      const length = Math.hypot(horizontal, vertical);
      if (length > 8) {
        horizontal /= length;
        vertical /= length;
      } else {
        horizontal = 0;
        vertical = 0;
      }
    } else {
      const length = Math.hypot(horizontal, vertical);
      if (length > 0) {
        horizontal /= length;
        vertical /= length;
      }
    }
    this.world.setVelocity(this.playerHandle, horizontal * PLAYER_SPEED, vertical * PLAYER_SPEED);
  }

  keepBodiesInArena() {
    this.world.readPosition(this.playerHandle, this.playerPosition);
    const px = Phaser.Math.Clamp(this.playerPosition.x, 32, WIDTH - 32);
    const py = Phaser.Math.Clamp(this.playerPosition.y, 48, HEIGHT - 42);
    if (px !== this.playerPosition.x || py !== this.playerPosition.y) {
      this.world.setPosition(this.playerHandle, px, py);
    }

    for (const handle of this.botHandles) {
      const sprite = this.botSprites.get(handle);
      this.world.readPosition(handle, this.botPosition);
      let { x, y } = this.botPosition;
      let vx = sprite.getData('vx');
      let vy = sprite.getData('vy');
      if (x < 34 || x > WIDTH - 34) vx *= -1;
      if (y < 50 || y > HEIGHT - 44) vy *= -1;
      x = Phaser.Math.Clamp(x, 34, WIDTH - 34);
      y = Phaser.Math.Clamp(y, 50, HEIGHT - 44);
      this.world.setPosition(handle, x, y);
      this.world.setVelocity(handle, vx, vy);
      sprite.setData('vx', vx).setData('vy', vy);
    }
  }

  syncSprites() {
    this.world.readPosition(this.playerHandle, this.playerPosition);
    this.player.setPosition(this.playerPosition.x, this.playerPosition.y);
    for (const [handle, sprite] of this.parcelSprites) {
      this.world.readPosition(handle, this.playerPosition);
      sprite.setPosition(this.playerPosition.x, this.playerPosition.y);
    }
    for (const [handle, sprite] of this.botSprites) {
      this.world.readPosition(handle, this.playerPosition);
      sprite.setPosition(this.playerPosition.x, this.playerPosition.y);
    }
  }

  finish(won) {
    if (this.finished) return;
    this.finished = true;
    this.world.setVelocity(this.playerHandle, 0, 0);
    this.overlay.setText(won ? 'SHIFT COMPLETE\nAll parcels delivered\nPress R to run it again' : 'SHIFT OVER\nThe yard bots got you\nPress R to try again');
    this.overlay.setVisible(true);
    this.message.setText('Demo run complete. Mock host save is in-memory only.');
    this.bestScore = Math.max(this.bestScore, this.score);
    this.host.saveData({ bestScore: this.bestScore }).catch(() => {
      this.message.setText('Run ended. Mock save failed; nothing was sent anywhere.');
    });
    this.refreshHud();
  }

  update(_time, delta) {
    if (!this.ready) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    if (this.finished) return;

    const frameSeconds = Math.min(delta / 1000, 0.1);
    this.remaining -= frameSeconds;
    this.hitCooldown = Math.max(0, this.hitCooldown - frameSeconds);
    this.accumulator += frameSeconds;
    this.movePlayer();

    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < 6) {
      this.keepBodiesInArena();
      this.world.step();
      this.accumulator -= FIXED_DT;
      steps++;
    }

    this.keepBodiesInArena();
    this.syncSprites();
    if (this.remaining <= 0) this.finish(this.score === PARCELS.length);
    this.refreshHud();
  }
}

export function createCourierGame({ host, onHostReady = () => {}, createSimulationWorld } = {}) {
  const scene = new CourierScene(host, onHostReady, createSimulationWorld);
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

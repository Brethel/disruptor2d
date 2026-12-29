import { FIXED_DT, MAX_FRAME_DT, clamp, normalizeMovement } from './platform/contract.js';

export const WIDTH = 840;
export const HEIGHT = 520;
export const PLAYER_SPEED = 230;
export const PARCELS = [
  [105, 100], [220, 195], [365, 90], [520, 170],
  [730, 115], [685, 370], [450, 420], [165, 385],
];
export const BOT_STARTS = [
  { x: 380, y: 255, vx: 105, vy: 70, color: 0xff786f },
  { x: 590, y: 305, vx: -80, vy: 120, color: 0xff8a55 },
  { x: 280, y: 330, vx: 130, vy: -85, color: 0xf56b9d },
];

export class GameSession {
  constructor({ host, createSimulationWorld }) {
    this.host = host;
    this.createSimulationWorld = createSimulationWorld;
    this.playerPos = { x: 0, y: 0 };
    this.tmpPos = { x: 0, y: 0 };
  }

  async start() {
    this.world = await this.createSimulationWorld({ capacity: 32, fixedDt: FIXED_DT });
    this.accumulator = 0;
    this.remaining = 45;
    this.score = 0;
    this.lives = 3;
    this.bestScore = this.bestScore ?? 0;
    this.hitCooldown = 0;
    this.finished = false;
    this.message = 'Move • collect 8 parcels • dodge the bots';
    this.overlay = '';

    this.playerHandle = this.world.addBody({ x: 420, y: 260, width: 26, height: 26 });
    this.parcels = new Map();
    for (const [px, py] of PARCELS) {
      const handle = this.world.addBody({ x: px, y: py, width: 20, height: 20, type: 'static' });
      this.parcels.set(handle, { handle, x: px, y: py });
    }
    this.bots = new Map();
    for (const bot of BOT_STARTS) {
      const handle = this.world.addBody({ x: bot.x, y: bot.y, vx: bot.vx, vy: bot.vy, width: 30, height: 30 });
      this.bots.set(handle, { handle, x: bot.x, y: bot.y, vx: bot.vx, vy: bot.vy, color: bot.color });
    }

    this.world.onOverlap((first, second) => this.#handleOverlap(first, second));

    try {
      const data = await this.host.loadData();
      if (data && Number.isFinite(data.bestScore)) this.bestScore = Math.max(this.bestScore, data.bestScore);
    } catch {
      this.message = 'Save data unavailable — starting a fresh run.';
    }
    return this;
  }

  async restart() {
    const bestScore = this.bestScore;
    const session = new GameSession({ host: this.host, createSimulationWorld: this.createSimulationWorld });
    session.bestScore = bestScore;
    return session.start();
  }

  update(dtSeconds, input = {}) {
    if (this.finished) {
      if (input.restart) return { restartRequested: true };
      return { restartRequested: false };
    }

    const frameSeconds = clamp(dtSeconds, 0, MAX_FRAME_DT);
    this.remaining -= frameSeconds;
    this.hitCooldown = Math.max(0, this.hitCooldown - frameSeconds);
    this.accumulator += frameSeconds;

    const move = normalizeMovement(Number(input.moveX) || 0, Number(input.moveY) || 0);
    this.world.setVelocity(this.playerHandle, move.x * PLAYER_SPEED, move.y * PLAYER_SPEED);

    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < 6) {
      this.#keepBodiesInArena();
      this.world.step();
      this.accumulator -= FIXED_DT;
      steps++;
    }
    this.#keepBodiesInArena();
    if (this.remaining <= 0) this.#finish(this.score === PARCELS.length);
    return { restartRequested: Boolean(input.restart) };
  }

  #handleOverlap(first, second) {
    const other = first === this.playerHandle ? second : second === this.playerHandle ? first : 0;
    if (!other) return;
    const parcel = this.parcels.get(other);
    if (parcel) {
      this.parcels.delete(other);
      this.world.removeBody(other);
      this.score++;
      if (this.score === PARCELS.length) this.#finish(true);
      return;
    }
    const bot = this.bots.get(other);
    if (bot && this.hitCooldown <= 0 && !this.finished) {
      this.lives--;
      this.hitCooldown = 0.9;
      this.message = 'Bot contact! Keep moving.';
      if (this.lives <= 0) this.#finish(false);
    }
  }

  #keepBodiesInArena() {
    this.world.readPosition(this.playerHandle, this.playerPos);
    const px = clamp(this.playerPos.x, 32, WIDTH - 32);
    const py = clamp(this.playerPos.y, 48, HEIGHT - 42);
    if (px !== this.playerPos.x || py !== this.playerPos.y) this.world.setPosition(this.playerHandle, px, py);

    for (const bot of this.bots.values()) {
      this.world.readPosition(bot.handle, this.tmpPos);
      let { x, y } = this.tmpPos;
      let { vx, vy } = bot;
      if (x < 34 || x > WIDTH - 34) vx *= -1;
      if (y < 50 || y > HEIGHT - 44) vy *= -1;
      x = clamp(x, 34, WIDTH - 34);
      y = clamp(y, 50, HEIGHT - 44);
      bot.x = x; bot.y = y; bot.vx = vx; bot.vy = vy;
      this.world.setPosition(bot.handle, x, y);
      this.world.setVelocity(bot.handle, vx, vy);
    }
  }

  #finish(won) {
    if (this.finished) return;
    this.finished = true;
    this.world.setVelocity(this.playerHandle, 0, 0);
    this.overlay = won ? 'SHIFT COMPLETE\nAll parcels delivered\nPress R to run it again' : 'SHIFT OVER\nThe yard bots got you\nPress R to try again';
    this.message = 'Demo run complete. Mock host save is in-memory only.';
    this.bestScore = Math.max(this.bestScore, this.score);
    this.host.saveData({ bestScore: this.bestScore }).catch(() => {
      this.message = 'Run ended. Mock save failed; nothing was sent anywhere.';
    });
  }

  snapshot() {
    this.world.readPosition(this.playerHandle, this.playerPos);
    const bots = [];
    for (const bot of this.bots.values()) {
      this.world.readPosition(bot.handle, this.tmpPos);
      bots.push({ handle: bot.handle, x: this.tmpPos.x, y: this.tmpPos.y, color: bot.color });
    }
    const parcels = [];
    for (const parcel of this.parcels.values()) {
      this.world.readPosition(parcel.handle, this.tmpPos);
      parcels.push({ handle: parcel.handle, x: this.tmpPos.x, y: this.tmpPos.y });
    }
    return {
      width: WIDTH, height: HEIGHT,
      player: { x: this.playerPos.x, y: this.playerPos.y },
      parcels, bots,
      score: this.score, lives: this.lives, remaining: Math.max(0, Math.ceil(this.remaining)),
      bestScore: this.bestScore, finished: this.finished,
      message: this.message, overlay: this.overlay,
      audioEnabled: this.host.isAudioEnabled(),
    };
  }
}

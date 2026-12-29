import { FIXED_DT, MAX_FRAME_DT, clamp, normalizeMovement } from './platform/contract.js';

export const WIDTH = 960;
export const HEIGHT = 540;
const PLAYER_SPEED = 220;
const BULLET_SPEED = 520;
const ENEMY_SPEED = 70;
const FIRE_INTERVAL = 0.18;
const SPAWN_INTERVAL = 0.45;
const MAX_ENEMIES = 220;
const MAX_BULLETS = 120;

function rnd(rng) { return rng(); }
function makeRng(seed = 7) { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 0x100000000; }; }

export class SurvivorSession {
  constructor({ host, createSimulationWorld }) {
    this.host = host;
    this.createSimulationWorld = createSimulationWorld;
    this.playerPos = { x: 0, y: 0 };
    this.tmp = { x: 0, y: 0 };
  }

  async start() {
    this.world = await this.createSimulationWorld({ capacity: 512, fixedDt: FIXED_DT });
    this.rng = makeRng(7);
    this.accumulator = 0;
    this.time = 0;
    this.score = 0;
    this.kills = 0;
    this.hp = 5;
    this.fireCd = 0;
    this.spawnCd = 0;
    this.finished = false;
    this.message = 'Survive. Move with WASD/arrows/drag. Auto-fire.';
    this.overlay = '';
    this.bestScore = this.bestScore ?? 0;

    this.player = this.world.addBody({ x: WIDTH / 2, y: HEIGHT / 2, width: 24, height: 24, type: 'dynamic' });
    this.enemies = new Map(); // handle -> {hp}
    this.bullets = new Map(); // handle -> {ttl}
    this.pendingRemove = [];

    this.world.onOverlap((a, b) => this.#overlap(a, b));

    try {
      const data = await this.host.loadData();
      if (data && Number.isFinite(data.bestScore)) this.bestScore = Math.max(this.bestScore, data.bestScore);
    } catch { this.message = 'Save data unavailable — fresh run.'; }
    return this;
  }

  async restart() {
    const best = this.bestScore;
    const s = new SurvivorSession({ host: this.host, createSimulationWorld: this.createSimulationWorld });
    s.bestScore = best;
    return s.start();
  }

  #spawnEnemy() {
    if (this.enemies.size >= MAX_ENEMIES) return;
    const edge = Math.floor(rnd(this.rng) * 4);
    const pad = 20;
    const x = edge === 0 ? -pad : edge === 1 ? WIDTH + pad : rnd(this.rng) * WIDTH;
    const y = edge === 2 ? -pad : edge === 3 ? HEIGHT + pad : rnd(this.rng) * HEIGHT;
    const h = this.world.addBody({ x, y, width: 22, height: 22, type: 'dynamic' });
    this.enemies.set(h, { hp: 2 });
  }

  #spawnBullet() {
    if (this.bullets.size >= MAX_BULLETS || this.enemies.size === 0) return;
    this.world.readPosition(this.player, this.playerPos);
    // aim at nearest enemy
    let best = null; let bestD = Infinity;
    for (const h of this.enemies.keys()) {
      this.world.readPosition(h, this.tmp);
      const dx = this.tmp.x - this.playerPos.x; const dy = this.tmp.y - this.playerPos.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = { dx, dy, d }; }
    }
    if (!best) return;
    const len = Math.sqrt(best.d) || 1;
    const vx = (best.dx / len) * BULLET_SPEED;
    const vy = (best.dy / len) * BULLET_SPEED;
    const b = this.world.addBody({ x: this.playerPos.x, y: this.playerPos.y, vx, vy, width: 8, height: 8, type: 'dynamic' });
    this.bullets.set(b, { ttl: 1.6 });
  }

  #queueRemove(handle, map) {
    if (map.has(handle)) this.pendingRemove.push({ handle, map });
  }

  #flushRemovals() {
    if (this.pendingRemove.length === 0) return;
    const seen = new Set();
    for (const { handle, map } of this.pendingRemove) {
      if (seen.has(handle)) continue;
      seen.add(handle);
      if (map.has(handle)) { map.delete(handle); try { this.world.removeBody(handle); } catch {} }
    }
    this.pendingRemove.length = 0;
  }

  #overlap(a, b) {
    const aEnemy = this.enemies.has(a), bEnemy = this.enemies.has(b);
    const aBullet = this.bullets.has(a), bBullet = this.bullets.has(b);
    const aPlayer = a === this.player, bPlayer = b === this.player;

    if ((aBullet && bEnemy) || (bBullet && aEnemy)) {
      const bullet = aBullet ? a : b;
      const enemy = aEnemy ? a : b;
      this.#queueRemove(bullet, this.bullets);
      const e = this.enemies.get(enemy);
      if (e) {
        e.hp -= 1;
        if (e.hp <= 0) { this.#queueRemove(enemy, this.enemies); this.kills++; this.score += 10; }
      }
      return;
    }
    if ((aPlayer && bEnemy) || (bPlayer && aEnemy)) {
      const enemy = aEnemy ? a : b;
      this.#queueRemove(enemy, this.enemies);
      this.hp -= 1;
      this.message = `Hit! HP ${this.hp}`;
      if (this.hp <= 0) this.#finish();
    }
  }

  #finish() {
    if (this.finished) return;
    this.finished = true;
    this.overlay = `OVERRUN\nKills ${this.kills}  Score ${this.score}\nPress R to restart`;
    this.message = 'Demo run complete. Mock host save is in-memory only.';
    this.bestScore = Math.max(this.bestScore, this.score);
    this.host.saveData({ bestScore: this.bestScore }).catch(() => { this.message = 'Run ended. Mock save failed.'; });
  }

  update(dtSeconds, input = {}) {
    if (this.finished) return { restartRequested: Boolean(input.restart) };
    const frameSeconds = clamp(dtSeconds, 0, MAX_FRAME_DT);
    this.time += frameSeconds;
    this.accumulator += frameSeconds;

    const move = normalizeMovement(Number(input.moveX) || 0, Number(input.moveY) || 0);
    this.world.setVelocity(this.player, move.x * PLAYER_SPEED, move.y * PLAYER_SPEED);

    this.fireCd -= frameSeconds;
    while (this.fireCd <= 0) { this.#spawnBullet(); this.fireCd += FIRE_INTERVAL; }
    this.spawnCd -= frameSeconds;
    while (this.spawnCd <= 0) { this.#spawnEnemy(); this.spawnCd += Math.max(0.12, SPAWN_INTERVAL - this.time * 0.002); }

    let steps = 0;
    while (this.accumulator >= FIXED_DT && steps < 6) {
      // update enemy velocities toward player
      this.world.readPosition(this.player, this.playerPos);
      for (const h of this.enemies.keys()) {
        this.world.readPosition(h, this.tmp);
        const dx = this.playerPos.x - this.tmp.x; const dy = this.playerPos.y - this.tmp.y;
        const len = Math.hypot(dx, dy) || 1;
        this.world.setVelocity(h, (dx / len) * ENEMY_SPEED, (dy / len) * ENEMY_SPEED);
      }
      // bullet ttl
      for (const [h, b] of this.bullets) {
        b.ttl -= FIXED_DT;
        if (b.ttl <= 0) this.#queueRemove(h, this.bullets);
      }
      this.#flushRemovals();
      this.world.step();
      this.#flushRemovals();
      // clamp player
      this.world.readPosition(this.player, this.playerPos);
      const px = clamp(this.playerPos.x, 16, WIDTH - 16);
      const py = clamp(this.playerPos.y, 16, HEIGHT - 16);
      if (px !== this.playerPos.x || py !== this.playerPos.y) this.world.setPosition(this.player, px, py);
      // cull out-of-bounds bullets
      for (const h of this.bullets.keys()) {
        this.world.readPosition(h, this.tmp);
        if (this.tmp.x < -40 || this.tmp.x > WIDTH + 40 || this.tmp.y < -40 || this.tmp.y > HEIGHT + 40) this.#queueRemove(h, this.bullets);
      }
      this.accumulator -= FIXED_DT;
      steps++;
    }
    this.#flushRemovals();
    return { restartRequested: Boolean(input.restart) };
  }

  snapshot() {
    this.world.readPosition(this.player, this.playerPos);
    const enemies = [];
    for (const h of this.enemies.keys()) { this.world.readPosition(h, this.tmp); enemies.push({ handle: h, x: this.tmp.x, y: this.tmp.y }); }
    const bullets = [];
    for (const h of this.bullets.keys()) { this.world.readPosition(h, this.tmp); bullets.push({ handle: h, x: this.tmp.x, y: this.tmp.y }); }
    return {
      width: WIDTH, height: HEIGHT,
      player: { x: this.playerPos.x, y: this.playerPos.y },
      enemies, bullets,
      score: this.score, kills: this.kills, hp: this.hp,
      remaining: 0, bestScore: this.bestScore,
      finished: this.finished, message: this.message, overlay: this.overlay,
      audioEnabled: this.host.isAudioEnabled(),
    };
  }
}

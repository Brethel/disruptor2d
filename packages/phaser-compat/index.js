import { createWasmWorld } from '../wasm/index.js';

class ArcadeBody {
  constructor(world, handle) {
    this.world = world;
    this.handle = handle;
    this.velocity = { x: 0, y: 0 };
  }
  setVelocity(x, y = x) {
    this.velocity.x = x; this.velocity.y = y;
    this.world.setVelocity(this.handle, x, y);
    return this;
  }
  setCollideWorldBounds() { this._collideWorldBounds = true; return this; }
}

class ArcadePhysics {
  constructor(world, width, height) {
    this.world = world;
    this.width = width;
    this.height = height;
  }
  add = {
    existing: (obj, isStatic = false) => {
      const handle = this.world.addBody({ x: obj.x, y: obj.y, width: obj.width ?? 32, height: obj.height ?? 32, type: isStatic ? 'static' : 'dynamic' });
      obj.body = new ArcadeBody(this.world, handle);
      return obj;
    },
    overlap: (a, b, cb) => {
      this.world.onOverlap((h1, h2) => {
        const ha = a.body?.handle, hb = b.body?.handle;
        if ((h1===ha&&h2===hb)||(h1===hb&&h2===ha)) cb?.(a,b);
      });
    },
    collider: (a, b, cb) => this.add.overlap(a, b, cb),
  };
}

class GameObjectFactory {
  constructor(scene) { this.scene = scene; this.objects = []; }
  rectangle(x, y, width, height, color = 0xffffff) {
    const obj = { type:'rectangle', x, y, width, height, color, visible:true };
    this.objects.push(obj); return obj;
  }
  text(x, y, text, style = {}) {
    const obj = { type:'text', x, y, text, style, visible:true, setText(t){ this.text=t; return this; } };
    this.objects.push(obj); return obj;
  }
}

class InputPlugin {
  constructor() { this.keys = new Set(); this.pointer = { x:0,y:0,isDown:false }; }
  keyboard = { createCursorKeys: () => ({ left:{isDown:false},right:{isDown:false},up:{isDown:false},down:{isDown:false}, _input:this }) };
}

export class Scene {
  constructor(key) { this.key = key; }
}

export class DisruptorGame {
  constructor(config) {
    this.config = config;
    this.canvas = null;
    this.ctx = null;
    this.scene = typeof config.scene === 'function' ? new config.scene() : config.scene;
    this.scene.add = new GameObjectFactory(this.scene);
    this.scene.input = new InputPlugin();
    this._running = false;
    this._ready = this._init();
  }
  async _init() {
    const world = await createWasmWorld({ capacity: 512, fixedDt: 1/60 });
    this.scene.physics = new ArcadePhysics(world, this.config.width ?? 800, this.config.height ?? 600);
    this.world = world;
    await this.scene.create?.();
    this._running = true;
  }
  async step(dt = 1/60) {
    await this._ready;
    if (!this._running) return;
    await this.scene.update?.(0, dt*1000);
    this.world.step(1);
    // sync positions
    const pos={x:0,y:0};
    for (const obj of this.scene.add.objects) {
      if (obj.body) { this.world.readPosition(obj.body.handle, pos); obj.x=pos.x; obj.y=pos.y; }
    }
  }
}

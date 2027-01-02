import { createWasmWorld } from '../wasm/index.js';

class ArcadeBody {
  constructor(world, handle) {
    this.world = world;
    this.handle = handle;
    const self=this;
    this.velocity = { _x:0,_y:0,
      get x(){return this._x;}, set x(v){this._x=v; self.world.setVelocity(self.handle,this._x,this._y);},
      get y(){return this._y;}, set y(v){this._y=v; self.world.setVelocity(self.handle,this._x,this._y);},
    };
    this.blocked = { down:false, up:false, left:false, right:false };
    this.touching = { down:false, up:false, left:false, right:false };
    this.allowGravity = true;
    this.enable = true;
  }
  setVelocity(x, y = x) {
    this.velocity.x = x; this.velocity.y = y;
    this.world.setVelocity(this.handle, x, y);
    return this;
  }
  setVelocityX(x){ return this.setVelocity(x, this.velocity.y); }
  setVelocityY(y){ return this.setVelocity(this.velocity.x, y); }
  setCollideWorldBounds() { this._collideWorldBounds = true; return this; }
  setImmovable(v=true) { this._immovable = v; return this; }
  setBounce() { return this; } // TODO: bounce physics
  setCircle() { return this; } // TODO: circle bodies
  setSize(w,h){ this.width=w; this.height=h; return this; }
  refreshBody(){ return this; }
  setDrag(){ return this; }
  setDragX(){ return this; }
  setDragY(){ return this; }
  setMaxVelocity(){ return this; }
  setAngularVelocity(){ return this; }
  setGravityY(){ return this; }
  reset(x,y){ this.world.setPosition(this.handle,x,y); this.velocity.x=0; this.velocity.y=0; this.world.setVelocity(this.handle,0,0); return this; }
}

class ArcadePhysics {
  constructor(world, width, height, gravity={x:0,y:0}, scene=null) {
    this.world = world;
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.gravity = gravity;
    this.bounds = { x:0,y:0,width,height };
  }
  setBounds(x,y,width,height){ this.bounds={x,y,width,height}; this.width=width; this.height=height; }
  enable(){}
  enableBody(){}
  pause(){ this._paused=true; }
  resume(){ this._paused=false; }
  add = {
    staticGroup: () => this.scene.add.staticGroup(),
    group: (config) => this.scene.add.group(),
    sprite: (x,y,key) => { const o=this.scene.add.sprite(x,y,key); return this.add.existing(o,false); },
    image: (x,y,key) => { const o=this.scene.add.image(x,y,key); return this.add.existing(o,false); },
    staticImage: (x,y,key) => { const o=this.scene.add.image(x,y,key); return this.add.existing(o,true); },
    staticSprite: (x,y,key) => { const o=this.scene.add.sprite(x,y,key); return this.add.existing(o,true); },
    existing: (obj, isStatic = false) => {
      const handle = this.world.addBody({ x: obj.x, y: obj.y, width: obj.width ?? 32, height: obj.height ?? 32, type: isStatic ? 'static' : 'dynamic', solid: !!obj._solid || isStatic });
      obj.body = new ArcadeBody(this.world, handle);
      if (isStatic) obj.body.setImmovable();
      return obj;
    },
    overlap: (a, b, cb, processCb, context) => {
      const as = a.getChildren ? a.getChildren() : (Array.isArray(a)?a:[a]);
      const bs = b.getChildren ? b.getChildren() : (Array.isArray(b)?b:[b]);
      this.world.onOverlap((h1, h2) => {
        for (const oa of as) for (const ob of bs) {
          const ha = oa.body?.handle, hb = ob.body?.handle;
          if ((h1===ha&&h2===hb)||(h1===hb&&h2===ha)) {
            if (oa.body && ob.body) {
              if (oa.y < ob.y) { oa.body.touching.down=true; ob.body.touching.up=true; }
              if (oa.y > ob.y) { oa.body.touching.up=true; ob.body.touching.down=true; }
              if (oa._solid && ob._solid) { oa.body.blocked = {...oa.body.blocked, ...oa.body.touching}; ob.body.blocked = {...ob.body.blocked, ...ob.body.touching}; }
            }
            if (processCb && !processCb.call(context, oa, ob)) return;
            cb?.call(context, oa, ob);
          }
        }
      });
    },
    collider: (a, b, cb, processCb, context) => {
      const as = a.getChildren ? a.getChildren() : (Array.isArray(a)?a:[a]);
      const bs = b.getChildren ? b.getChildren() : (Array.isArray(b)?b:[b]);
      for (const o of [...as,...bs]) { o._solid = true; if (o.body) this.world.setSolid(o.body.handle, true); }
      this.add.overlap(a, b, cb, processCb, context);
    },
  };
}

class Group {
  constructor(scene=null, isStatic=false) { this.scene=scene; this.children=[]; this.isStatic=isStatic; }
  add(obj) { this.children.push(obj); return obj; }
  create(x,y,w,h,color=0xffffff){ const o=this.scene.add.rectangle(x,y,w,h,color); this.scene.physics.add.existing(o, this.isStatic); this.add(o); return o; }
  getChildren() { return this.children; }
}
function withCommon(obj, scene){
  obj.setOrigin=function(){return obj;}; obj.setDepth=function(){return obj;}; obj.setScrollFactor=function(){return obj;}; obj.setScale=function(){return obj;};
  obj.setActive=function(v){obj.active=v; return obj;}; obj.setVisible=function(v){obj.visible=v; return obj;};
  obj.disableBody=function(hide=true,disable=true){ if(hide) obj.visible=false; if(disable && obj.body){ obj.body.enable=false; try{ scene.physics.world.world.removeBody(obj.body.handle);}catch{} } obj.dead=true; return obj; };
  obj.destroy=function(){ obj.visible=false; obj.dead=true; if(obj.body?.handle!=null && scene?.physics?.world?.world) { try{ scene.physics.world.world.removeBody(obj.body.handle);}catch{} } return obj; };
  obj.active=true;
  return obj;
}
class GameObjectFactory {
  constructor(scene) { this.scene = scene; this.objects = []; }
  rectangle(x, y, width, height, color = 0xffffff) {
    const obj = withCommon({ type:'rectangle', x, y, width, height, color, visible:true }, this.scene);
    this.objects.push(obj); return obj;
  }
  text(x, y, text, style = {}) {
    const obj = withCommon({ type:'text', x, y, text, style, visible:true, setText(t){ this.text=t; return this; } }, this.scene);
    this.objects.push(obj); return obj;
  }
  group() { return new Group(this.scene); }
  staticGroup() { return new Group(this.scene, true); }
  sprite(x,y,key) { return this.rectangle(x,y,32,32,0xffffff); }
  image(x,y,key) { return this.sprite(x,y,key); }
  layer() { return { add:()=>{} }; }
}

class InputPlugin {
  constructor(target = globalThis) {
    this.keys = new Set(); this.pointer = { x:0,y:0,isDown:false, worldX:0, worldY:0 };
    this._events = new EventEmitter();
    this._down = (e) => this.keys.add(e.key?.toLowerCase());
    this._up = (e) => this.keys.delete(e.key?.toLowerCase());
    this._pdown = (e) => { this.pointer.isDown=true; this.pointer.x=e.clientX??0; this.pointer.y=e.clientY??0; this.pointer.worldX=this.pointer.x; this.pointer.worldY=this.pointer.y; this._events.emit('pointerdown', this.pointer); };
    this._pup = () => { this.pointer.isDown=false; this._events.emit('pointerup', this.pointer); };
    target.addEventListener?.('keydown', this._down);
    target.addEventListener?.('keyup', this._up);
    target.addEventListener?.('pointerdown', this._pdown);
    target.addEventListener?.('pointerup', this._pup);
  }
  on(k,cb){ this._events.on(k,cb); }
  keyboard = {
    createCursorKeys: () => {
      const self=this; return {
        get left(){ return { isDown: self.keys.has('arrowleft') }; },
        get right(){ return { isDown: self.keys.has('arrowright') }; },
        get up(){ return { isDown: self.keys.has('arrowup') }; },
        get down(){ return { isDown: self.keys.has('arrowdown') }; },
      };
    },
    addKey: (key) => { const self=this; return { get isDown(){ return self.keys.has(String(key).toLowerCase()); } }; },
    addKeys: (keys) => {
      const self=this; const out={};
      for (const [name,key] of Object.entries(keys)) out[name]={ get isDown(){ return self.keys.has(String(key).toLowerCase()); } };
      return out;
    }
  };
}

class CameraStub { constructor(){ this.scrollX=0; this.scrollY=0; this.zoom=1; } startFollow(){} setBounds(){} }
class TimePlugin { constructor(){ this.now=0; this._events=[]; } delayedCall(ms, cb){ this._events.push({at:this.now+ms,cb}); return {remove:()=>{}}; } _tick(dtMs){ this.now+=dtMs; const due=this._events.filter(e=>e.at<=this.now); this._events=this._events.filter(e=>e.at>this.now); for(const e of due) e.cb(); } }
class EventEmitter { constructor(){ this._m=new Map(); } on(k,cb){ (this._m.get(k)||this._m.set(k,[]).get(k)).push(cb); } emit(k,...a){ for(const cb of (this._m.get(k)||[])) cb(...a); } }
class DataStore { constructor(){ this._=new Map(); } set(k,v){this._.set(k,v);} get(k){return this._.get(k);} inc(k,by=1){this.set(k,(this.get(k)||0)+by);} }
class LoaderPlugin { image(){} spritesheet(){} audio(){} on(){} start(){} }
export class Scene {
  constructor(key) { this.key = key; this.cameras = { main: new CameraStub() }; this.time = new TimePlugin(); this.events = new EventEmitter(); this.load = new LoaderPlugin(); this.data=new DataStore(); this.registry=new DataStore(); this.anims={create:()=>{},generateFrameNumbers:()=>[]}; this.textures={exists:()=>false}; this.make={graphics:()=>({fillStyle:()=>{},fillCircle:()=>{},generateTexture:()=>{},destroy:()=>{}})}; this.scale={width:0,height:0}; this.children={list:()=>this.add.objects}; this.sys={game:null,settings:{key}}; }
  scene = { restart: () => { this.sys?.game?._restart?.(); } };
}

export class DisruptorGame {
  constructor(config) {
    this.config = config;
    this.canvas = null;
    this.ctx = null;
    const SceneClass = Array.isArray(config.scene) ? config.scene[0] : config.scene;
    this.scene = typeof SceneClass === 'function' ? new SceneClass() : Object.assign(new Scene(), SceneClass);
    this.scene.add = new GameObjectFactory(this.scene);
    this.scene.input = new InputPlugin();
    this._running = false;
    this.game=this; this._ready = this._init();
  }
  async _init() {
    const world = await createWasmWorld({ capacity: 512, fixedDt: 1/60 });
    const gg = this.config.physics?.arcade?.gravity ?? {}; const g = { x: gg.x ?? 0, y: gg.y ?? 0 };
    this.scene.physics = new ArcadePhysics(world, this.config.width ?? 800, this.config.height ?? 600, g, this.scene);

    this.world = world;
    this.scene.scale.width=this.config.width ?? 800; this.scene.scale.height=this.config.height ?? 600;
    this.scene.sys.game=this;
    await this.scene.preload?.();
    await this.scene.create?.();
    this._running = true;
  }
  async step(dt = 1/60) {
    await this._ready;
    if (!this._running || this.scene.physics._paused) return;
    this.scene.time?._tick(dt*1000);
    await this.scene.update?.(this.scene.time?.now ?? 0, dt*1000);
    // apply gravity
    const g=this.scene.physics.gravity;
    if (g.x || g.y) {
      for (const obj of this.scene.add.objects) {
        if (obj.body && !obj.body._immovable && obj.body.allowGravity !== false) {
          const info=this.world.inspectBody(obj.body.handle);
          if (info.type==='dynamic') this.world.setVelocity(obj.body.handle, info.vx + g.x*dt, info.vy + g.y*dt);
        }
      }
    }
    this.world.step(1);
    // sync positions + world bounds
    const pos={x:0,y:0};
    for (const obj of this.scene.add.objects) {
      if (obj.body && obj.body.enable !== false) {
        const info = this.world.inspectBody ? this.world.inspectBody(obj.body.handle) : null;
        const b = info?.blocked || {down:false,up:false,left:false,right:false};
        obj.body.blocked = { ...b };
        obj.body.touching = { ...obj.body.touching, ...b };
        this.world.readPosition(obj.body.handle, pos);
        if (obj.body._collideWorldBounds) {
          const hw=(obj.width??32)/2, hh=(obj.height??32)/2;
          const nx=Math.max(hw, Math.min((this.config.width??800)-hw, pos.x));
          const ny=Math.max(hh, Math.min((this.config.height??600)-hh, pos.y));
          if (nx<pos.x) obj.body.blocked.left=true; if (nx>pos.x) obj.body.blocked.right=true;
          if (ny<pos.y) obj.body.blocked.up=true; if (ny>pos.y) obj.body.blocked.down=true;
          if (nx!==pos.x || ny!==pos.y) { this.world.setPosition(obj.body.handle,nx,ny); pos.x=nx; pos.y=ny; if(obj.body.blocked.down||obj.body.blocked.up) obj.body.velocity.y=0; }
        }
        obj.x=pos.x; obj.y=pos.y;
      }
    }
  }
  async _restart(){
    this.world.reset();
    this.scene.add.objects.length=0;
    await this.scene.create?.();
  }
  destroy(){ this._running=false; this.world.destroy?.(); }
}

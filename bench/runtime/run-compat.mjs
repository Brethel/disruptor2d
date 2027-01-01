import { performance } from 'node:perf_hooks';
import { DisruptorGame, Scene } from '../../packages/phaser-compat/index.js';

class S extends Scene {
  create() {
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(100, 100, 200, 20, 0x228822);
    this.player = this.add.rectangle(100, 60, 20, 20, 0x0f0);
    this.physics.add.existing(this.player); this.player._solid=true; this.physics.world.setSolid(this.player.body.handle,true);
    this.physics.add.collider(this.player, this.platforms);
  }
  update() { this.player.body.setVelocityX(120); }
}

const g = new DisruptorGame({ width: 200, height: 200, scene: S, physics:{arcade:{gravity:{x:0,y:300}}} });
await g._ready;
const samples=[];
for (let i=0;i<1000;i++){ const t0=performance.now(); await g.step(1/60); samples.push(performance.now()-t0); }
samples.sort((a,b)=>a-b);
console.log(JSON.stringify({ frames:samples.length, medianMs:Number(samples[Math.floor(samples.length/2)].toFixed(6)), p95Ms:Number(samples[Math.floor(samples.length*0.95)].toFixed(6)) }));

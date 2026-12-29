import Phaser from 'phaser';
import { createWorld } from '../../examples/arcade/src/simulation.js';
import { createWasmWorld } from '../../packages/wasm/simulation-wasm.js';

function makeRng(seed = 42) { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 0x100000000; }; }
function stats(values) {
  const sorted = [...values].sort((a,b)=>a-b); const sum = sorted.reduce((a,b)=>a+b,0);
  return { mean: sum/sorted.length, median: sorted[Math.floor(sorted.length/2)], p95: sorted[Math.floor(sorted.length*0.95)], min: sorted[0], max: sorted[sorted.length-1] };
}
const round = (o) => Object.fromEntries(Object.entries(o).map(([k,v]) => [k, Number(v.toFixed(6))]));

async function runDisruptor(name, factory, config) {
  const rng = makeRng(config.seed);
  const world = await factory({ capacity: config.bodies + config.staticBodies + 8, fixedDt: config.dt });
  for (let i=0;i<config.bodies;i++) world.addBody({ x:rng()*800+20,y:rng()*480+20,vx:(rng()-0.5)*220,vy:(rng()-0.5)*220,width:10+rng()*18,height:10+rng()*18 });
  for (let i=0;i<config.staticBodies;i++) world.addBody({ x:rng()*800+20,y:rng()*480+20,width:16,height:16,type:'static' });
  let overlaps=0; world.onOverlap(()=>{overlaps++;});
  for (let i=0;i<100;i++) world.step(1);
  const batch = 200;
  const samples=[];
  for (let i=0;i<config.steps;i+=batch){
    const t0=performance.now();
    for (let j=0;j<batch;j++) world.step(1);
    samples.push((performance.now()-t0)/batch);
  }
  let checksum=0; const pos={x:0,y:0};
  const total=config.bodies+config.staticBodies;
  for (let h=1; h<=Math.min(total,64); h++) { try { world.readPosition(h,pos); checksum += Math.abs(pos.x)+Math.abs(pos.y); } catch {} }
  return { name, backend: world.capabilities().backend, overlaps, checksum: Number(checksum.toFixed(6)), stepMs: round(stats(samples)) };
}

async function runPhaser(config) {
  const rng = makeRng(config.seed);
  return new Promise((resolve) => {
    const scene = {
      create() {
        this.physics.world.setBounds(0,0,840,520);
        const dyn = [];
        for (let i=0;i<config.bodies;i++) {
          const r = this.add.rectangle(rng()*800+20,rng()*480+20,10+rng()*18,10+rng()*18);
          this.physics.add.existing(r);
          r.body.setVelocity((rng()-0.5)*220,(rng()-0.5)*220);
          r.body.setCollideWorldBounds(true);
          dyn.push(r);
        }
        const statics = this.physics.add.staticGroup();
        for (let i=0;i<config.staticBodies;i++) {
          const r = this.add.rectangle(rng()*800+20,rng()*480+20,16,16);
          statics.add(r);
        }
        let overlaps = 0;
        this.physics.add.overlap(dyn, statics, () => { overlaps++; });
        this.physics.add.overlap(dyn, dyn, () => { overlaps++; });
        // warmup
        for (let i=0;i<100;i++) this.physics.world.step(config.dt*1000);
        const batch=200;
        const samples=[];
        for (let i=0;i<config.steps;i+=batch){ const t0=performance.now(); for(let j=0;j<batch;j++) this.physics.world.step(config.dt*1000); samples.push((performance.now()-t0)/batch); }
        let checksum=0;
        for (const r of dyn.slice(0,64)) checksum += Math.abs(r.x)+Math.abs(r.y);
        this.game.destroy(true);
        resolve({ name:'phaser-arcade', backend:'phaser-arcade', overlaps, checksum: Number(checksum.toFixed(6)), stepMs: round(stats(samples)) });
      }
    };
    new Phaser.Game({ type: Phaser.HEADLESS, width: 840, height: 520, physics: { default: 'arcade', arcade: { gravity: { y: 0 } } }, scene });
  });
}

const config = { bodies: 90, staticBodies: 30, steps: 3000, dt: 1/60, seed: 42 };
const js = await runDisruptor('js-baseline', createWorld, config);
const wasm = await runDisruptor('blood-wasm', createWasmWorld, config);
const phaser = await runPhaser(config);
const result = { config, results: [js, wasm, phaser], note: 'Sim-step microbenchmark only (no rendering). Phaser uses Arcade world.step(); overlap semantics/counts differ by engine. Checksums comparable only within same engine.' };
document.getElementById('out').textContent = JSON.stringify(result, null, 2);
console.log('BENCH_RESULT=' + JSON.stringify(result));
window.__BENCH_RESULT__ = result;

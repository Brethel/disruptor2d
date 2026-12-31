import './style.css';
import { DisruptorGame, Scene } from '../../../packages/phaser-compat/index.js';

class S extends Scene {
  create() {
    this.score = 0; this.hp = 5; this.spawnCd = 0; this.fireCd = 0;
    this.scoreText = this.add.text(10, 20, 'hp 5 score 0', { color: '#ffffff', font: '16px system-ui' });
    this.player = this.add.rectangle(240, 160, 24, 24, 0x7cf2c8);
    this.physics.add.existing(this.player);
    this.player._solid = true; this.physics.world.setSolid(this.player.body.handle, true);
    this.player.body.setCollideWorldBounds();
    this.enemies = [];
    this.bullets = [];
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({ W:'w',A:'a',S:'s',D:'d' });
  }
  spawnEnemy() {
    const x = Math.random()<0.5 ? -10 : 490; const y = Math.random()*320;
    const e = this.add.rectangle(x,y,18,18,0xff6b6b); this.physics.add.existing(e); this.enemies.push(e);
  }
  fire() {
    const e = this.enemies[0]; if (!e) return;
    const dx=e.x-this.player.x, dy=e.y-this.player.y, len=Math.hypot(dx,dy)||1;
    const b = this.add.rectangle(this.player.x,this.player.y,6,6,0xffe08a); this.physics.add.existing(b);
    b.body.setVelocity(dx/len*320, dy/len*320); b.ttl=1.2; this.bullets.push(b);
  }
  update(t, dtMs) {
    const dt=dtMs/1000;
    const speed=170;
    const vx=((this.cursors.right.isDown||this.keys.D.isDown)?speed:0)-((this.cursors.left.isDown||this.keys.A.isDown)?speed:0);
    const vy=((this.cursors.down.isDown||this.keys.S.isDown)?speed:0)-((this.cursors.up.isDown||this.keys.W.isDown)?speed:0);
    this.player.body.setVelocity(vx,vy);
    this.spawnCd-=dt; if(this.spawnCd<=0){ this.spawnEnemy(); this.spawnCd=0.6; }
    this.fireCd-=dt; if(this.fireCd<=0){ this.fire(); this.fireCd=0.2; }
    for (const e of this.enemies) { const dx=this.player.x-e.x, dy=this.player.y-e.y, l=Math.hypot(dx,dy)||1; e.body.setVelocity(dx/l*70,dy/l*70); }
    for (const b of this.bullets) { b.ttl-=dt; }
    this.bullets = this.bullets.filter(b=>b.ttl>0);
    // simple overlap checks
    for (const b of [...this.bullets]) for (const e of [...this.enemies]) {
      if (Math.abs(b.x-e.x)<12 && Math.abs(b.y-e.y)<12) { b.ttl=0; e.dead=true; this.score+=10; this.physics.world.removeBody(e.body.handle); this.physics.world.removeBody(b.body.handle); e.visible=false; b.visible=false; }
    }
    this.enemies = this.enemies.filter(e=>!e.dead);
    for (const e of this.enemies) if (Math.abs(e.x-this.player.x)<18 && Math.abs(e.y-this.player.y)<18) { e.dead=true; this.hp--; this.physics.world.removeBody(e.body.handle); e.visible=false; }
    this.enemies = this.enemies.filter(e=>!e.dead);
    this.scoreText.setText(`hp ${this.hp} score ${this.score}`);
  }
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scene = new S();
const game = new DisruptorGame({ width: 480, height: 320, scene });
await game._ready;
function draw() {
  ctx.clearRect(0,0,480,320); ctx.fillStyle='#11161d'; ctx.fillRect(0,0,480,320);
  for (const o of scene.add.objects) {
    if (!o.visible) continue;
    if (o.type==='rectangle'){ ctx.fillStyle = '#'+o.color.toString(16).padStart(6,'0'); ctx.fillRect(o.x-o.width/2,o.y-o.height/2,o.width,o.height); }
    if (o.type==='text'){ ctx.fillStyle=o.style?.color||'#fff'; ctx.font=o.style?.font||'16px system-ui'; ctx.fillText(o.text, o.x, o.y); }
  }
  requestAnimationFrame(async ()=>{ await game.step(1/60); draw(); });
}
draw();

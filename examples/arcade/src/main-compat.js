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
    this.enemies = this.add.group();
    this.bullets = this.add.group();
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({ W:'w',A:'a',S:'s',D:'d' });
    this.physics.add.overlap(this.bullets, this.enemies, (b,e) => {
      if (b.dead || e.dead) return;
      b.dead=true; e.dead=true; this.score+=10;
      b.visible=false; e.visible=false;
      this.physics.world.removeBody(b.body.handle); this.physics.world.removeBody(e.body.handle);
      this.scoreText.setText(`hp ${this.hp} score ${this.score}`);
    });
    this.physics.add.overlap(this.player, this.enemies, (_p,e) => {
      if (e.dead) return;
      e.dead=true; this.hp--; e.visible=false; this.physics.world.removeBody(e.body.handle);
      this.scoreText.setText(`hp ${this.hp} score ${this.score}`);
    });
  }
  spawnEnemy() {
    const x = Math.random()<0.5 ? -10 : 490; const y = Math.random()*320;
    const e = this.add.rectangle(x,y,18,18,0xff6b6b); this.physics.add.existing(e); this.enemies.add(e);
  }
  fire() {
    const target = this.enemies.getChildren().find(e=>!e.dead); if (!target) return;
    const dx=target.x-this.player.x, dy=target.y-this.player.y, len=Math.hypot(dx,dy)||1;
    const b = this.add.rectangle(this.player.x,this.player.y,6,6,0xffe08a); this.physics.add.existing(b);
    b.body.setVelocity(dx/len*320, dy/len*320); b.ttl=1.2; this.bullets.add(b);
  }
  update(t, dtMs) {
    const dt=dtMs/1000;
    const speed=170;
    const vx=((this.cursors.right.isDown||this.keys.D.isDown)?speed:0)-((this.cursors.left.isDown||this.keys.A.isDown)?speed:0);
    const vy=((this.cursors.down.isDown||this.keys.S.isDown)?speed:0)-((this.cursors.up.isDown||this.keys.W.isDown)?speed:0);
    this.player.body.setVelocity(vx,vy);
    this.spawnCd-=dt; if(this.spawnCd<=0){ this.spawnEnemy(); this.spawnCd=0.6; }
    this.fireCd-=dt; if(this.fireCd<=0){ this.fire(); this.fireCd=0.2; }
    for (const e of this.enemies.getChildren()) { if(e.dead) continue; const dx=this.player.x-e.x, dy=this.player.y-e.y, l=Math.hypot(dx,dy)||1; e.body.setVelocity(dx/l*70,dy/l*70); }
    for (const b of this.bullets.getChildren()) { b.ttl-=dt; if(b.ttl<=0 && !b.dead){ b.dead=true; b.visible=false; try{ this.physics.world.removeBody(b.body.handle);}catch{} } }
    this.bullets.children = this.bullets.children.filter(b=>!b.dead);
    this.enemies.children = this.enemies.children.filter(e=>!e.dead);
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

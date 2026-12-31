import './style.css';
import { DisruptorGame, Scene } from '../../../packages/phaser-compat/index.js';

class S extends Scene {
  create() {
    this.score = 0;
    this.scoreText = this.add.text(10, 20, 'score 0', { color: '#ffffff', font: '16px system-ui' });
    this.player = this.add.rectangle(60, 160, 24, 24, 0x7cf2c8);
    this.wall = this.add.rectangle(240, 160, 20, 200, 0x888888);
    this.coin = this.add.rectangle(360, 160, 12, 12, 0xffcc00);
    this.physics.add.existing(this.player);
    this.physics.add.existing(this.wall, true);
    this.physics.add.existing(this.coin, true);
    this.player._solid = true; this.wall._solid = true;
    this.physics.world.setSolid(this.player.body.handle, true);
    this.physics.world.setSolid(this.wall.body.handle, true);
    this.player.body.setCollideWorldBounds();
    this.physics.add.overlap(this.player, this.coin, () => {
      this.score++;
      this.scoreText.setText(`score ${this.score}`);
      this.coin.x = 60 + (this.score * 53) % 360;
      this.physics.world.setPosition(this.coin.body.handle, this.coin.x, this.coin.y);
    });
    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.input.keys.has('r')) { this.score=0; this.scoreText.setText('score 0'); this.physics.world.setPosition(this.player.body.handle,60,160); this.physics.world.setPosition(this.coin.body.handle,360,160); this.coin.x=360; this.coin.y=160; this.player.body.setVelocity(0,0); this.input.keys.delete('r'); }
    const s = 160;
    const vx = (this.cursors.right.isDown ? s : 0) - (this.cursors.left.isDown ? s : 0);
    const vy = (this.cursors.down.isDown ? s : 0) - (this.cursors.up.isDown ? s : 0);
    this.player.body.setVelocity(vx, vy);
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

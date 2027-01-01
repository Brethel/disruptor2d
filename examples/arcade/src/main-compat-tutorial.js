import './style.css';
import { DisruptorGame, Scene } from '../../../packages/phaser-compat/index.js';

class MainScene extends Scene {
  create() {
    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'Score: 0', { color: '#ffffff', font: '20px system-ui' });
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 430, 800, 40, 0x2d8a4e);
    this.platforms.create(600, 320, 220, 20, 0x2d8a4e);
    this.platforms.create(120, 260, 220, 20, 0x2d8a4e);
    this.platforms.create(500, 180, 180, 20, 0x2d8a4e);

    this.player = this.physics.add.sprite(100, 350, '');
    this.player.width=28; this.player.height=36;
    this.player.body.setCollideWorldBounds(true);
    this.player._solid=true; this.physics.world.setSolid(this.player.body.handle,true);

    this.stars = this.add.group();
    for (let i=0;i<12;i++){ const s=this.add.rectangle(60+i*60,20,12,12,0xffdd44); this.physics.add.existing(s); this.stars.add(s); }

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.stars, (_p, star) => { if(star.dead) return; star.disableBody(true,true); this.score += 10; this.scoreText.setText('Score: '+this.score); });

    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-180);
    else if (this.cursors.right.isDown) this.player.body.setVelocityX(180);
    else this.player.body.setVelocityX(0);
    if (this.cursors.up.isDown && (this.player.body.blocked.down || this.player.body.touching.down)) this.player.body.setVelocityY(-330);
  }
}

const canvas=document.getElementById('game'); const ctx=canvas.getContext('2d');
const scene=new MainScene(); const game=new DisruptorGame({width:800,height:450,scene,physics:{arcade:{gravity:{x:0,y:500}}}});
await game._ready;
function draw(){ ctx.clearRect(0,0,800,450); ctx.fillStyle='#1b2230'; ctx.fillRect(0,0,800,450); for(const o of scene.add.objects){ if(!o.visible) continue; if(o.type==='rectangle'){ ctx.fillStyle='#'+o.color.toString(16).padStart(6,'0'); ctx.fillRect(o.x-o.width/2,o.y-o.height/2,o.width,o.height);} if(o.type==='text'){ ctx.fillStyle=o.style?.color||'#fff'; ctx.font=o.style?.font||'16px system-ui'; ctx.fillText(o.text,o.x,o.y);} } requestAnimationFrame(async()=>{ await game.step(1/60); draw(); }); }
draw();

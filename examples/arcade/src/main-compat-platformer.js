import './style.css';
import { DisruptorGame, Scene } from '../../../packages/phaser-compat/index.js';

class MainScene extends Scene {
  create() {
    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'score: 0', { color: '#ffffff', font: '16px system-ui' });
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(240, 310, 480, 20, 0x228822);
    this.platforms.create(400, 220, 160, 16, 0x228822);
    this.platforms.create(100, 180, 160, 16, 0x228822);
    this.player = this.add.rectangle(80, 250, 24, 32, 0x7cf2c8);
    this.physics.add.existing(this.player);
    this.player._solid = true; this.physics.world.setSolid(this.player.body.handle, true);
    this.player.body.setCollideWorldBounds();
    this.stars = this.add.group();
    for (let i = 0; i < 8; i++) { const s=this.add.rectangle(60+i*50,40,12,12,0xffdd44); this.physics.add.existing(s); this.stars.add(s); }
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.stars, (_p, star) => { star.visible=false; star.dead=true; this.score+=10; this.scoreText.setText('score: '+this.score); try{this.physics.world.removeBody(star.body.handle);}catch{} this.stars.children=this.stars.children.filter(x=>!x.dead); });
    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.input.keys.has('r')) { this.scene.restart(); return; }
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-160);
    else if (this.cursors.right.isDown) this.player.body.setVelocityX(160);
    else this.player.body.setVelocityX(0);
    if (this.cursors.up.isDown && (this.player.body.blocked.down || this.player.body.touching.down)) this.player.body.setVelocityY(-260);
  }
}
const canvas=document.getElementById('game'); const ctx=canvas.getContext('2d');
const scene=new MainScene(); const game=new DisruptorGame({width:480,height:320,scene,physics:{arcade:{gravity:{x:0,y:300}}}});
await game._ready;
function draw(){ ctx.clearRect(0,0,480,320); ctx.fillStyle='#11161d'; ctx.fillRect(0,0,480,320); for(const o of scene.add.objects){ if(!o.visible) continue; if(o.type==='rectangle'){ ctx.fillStyle='#'+o.color.toString(16).padStart(6,'0'); ctx.fillRect(o.x-o.width/2,o.y-o.height/2,o.width,o.height);} if(o.type==='text'){ ctx.fillStyle=o.style?.color||'#fff'; ctx.font=o.style?.font||'16px system-ui'; ctx.fillText(o.text,o.x,o.y);} } requestAnimationFrame(async()=>{ await game.step(1/60); draw(); }); }
draw();

import { DisruptorGame, Scene } from '../../packages/phaser-compat/index.js';

class MainScene extends Scene {
  create() {
    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'score: 0', { color: '#fff', font: '16px system-ui' });

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(240, 310, 480, 20, 0x228822);
    this.platforms.create(400, 220, 160, 16, 0x228822);
    this.platforms.create(100, 180, 160, 16, 0x228822);

    this.player = this.add.rectangle(80, 250, 24, 32, 0x7cf2c8);
    this.physics.add.existing(this.player);
    this.player._solid = true; this.physics.world.setSolid(this.player.body.handle, true);
    this.player.body.setCollideWorldBounds();

    this.stars = this.add.group();
    for (let i = 0; i < 8; i++) {
      const s = this.add.rectangle(60 + i * 50, 40, 12, 12, 0xffdd44);
      this.physics.add.existing(s);
      this.stars.add(s);
    }

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.stars, (_p, star) => {
      star.visible = false; star.dead = true; this.score += 10; this.scoreText.setText('score: ' + this.score);
      try { this.physics.world.removeBody(star.body.handle); } catch {}
    });

    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-160);
    else if (this.cursors.right.isDown) this.player.body.setVelocityX(160);
    else this.player.body.setVelocityX(0);
    if (this.cursors.up.isDown) this.player.body.setVelocityY(-220);
    // no gravity in core; demo uses manual jump impulse
  }
}

const game = new DisruptorGame({ width: 480, height: 320, scene: MainScene, physics: { arcade: { gravity: { x:0,y:300 } } } });
await game._ready;
for (let i=0;i<120;i++) await game.step(1/60);
console.log(JSON.stringify({ score: game.scene.score, x: Number(game.scene.player.x.toFixed(2)), y: Number(game.scene.player.y.toFixed(2)) }));

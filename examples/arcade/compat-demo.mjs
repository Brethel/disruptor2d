import { DisruptorGame, Scene } from '../../packages/phaser-compat/index.js';

class CollectScene extends Scene {
  create() {
    this.score = 0;
    this.player = this.add.rectangle(50, 50, 20, 20, 0x00ffcc);
    this.coin = this.add.rectangle(90, 50, 10, 10, 0xffcc00);
    this.physics.add.existing(this.player);
    this.physics.add.existing(this.coin, true);
    this.player.body.setCollideWorldBounds();
    this.physics.add.overlap(this.player, this.coin, () => {
      this.score += 1;
      this.coin.x = 20 + (this.score * 17) % 120;
      this.physics.world.setPosition(this.coin.body.handle, this.coin.x, this.coin.y);
    });
    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    const speed = 120;
    const vx = (this.cursors.right.isDown ? speed : 0) - (this.cursors.left.isDown ? speed : 0);
    const vy = (this.cursors.down.isDown ? speed : 0) - (this.cursors.up.isDown ? speed : 0);
    this.player.body.setVelocity(vx, vy);
  }
}

const game = new DisruptorGame({ width: 160, height: 120, scene: CollectScene });
for (let i = 0; i < 120; i++) await game.step(1 / 60);
console.log(JSON.stringify({ score: game.scene.score, x: Number(game.scene.player.x.toFixed(2)), y: Number(game.scene.player.y.toFixed(2)) }));

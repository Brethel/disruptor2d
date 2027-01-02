import { DisruptorGame, Scene } from '../../packages/phaser-compat/index.js';

// Phaser-tutorial-style port (adapted: no image assets yet)
class MainScene extends Scene {
  preload() {
    // GAP: asset loading not implemented (image/spritesheet). Using shapes.
    this.load.image('sky', '');
    this.load.image('ground', '');
    this.load.image('star', '');
    this.load.spritesheet('dude', '', { frameWidth: 32, frameHeight: 48 });
  }
  create() {
    this.add.rectangle(400, 225, 800, 450, 0x87ceeb); // sky
    this.platforms = this.physics.add.staticGroup();
    const ground = this.add.rectangle(400, 430, 800, 40, 0x2d8a4e); this.platforms.add(ground); this.physics.add.existing(ground, true);
    const p1 = this.add.rectangle(600, 320, 220, 20, 0x2d8a4e); this.platforms.add(p1); this.physics.add.existing(p1, true);
    const p2 = this.add.rectangle(120, 260, 220, 20, 0x2d8a4e); this.platforms.add(p2); this.physics.add.existing(p2, true);
    const p3 = this.add.rectangle(500, 180, 180, 20, 0x2d8a4e); this.platforms.add(p3); this.physics.add.existing(p3, true);

    this.player = this.physics.add.sprite(100, 350, 'dude');
    this.player.width = 28; this.player.height = 36;
    this.player.body.setCollideWorldBounds(true);

    this.stars = this.add.group();
    for (let i=0;i<12;i++) {
      const star = this.add.rectangle(60+i*60, 0, 12, 12, 0xffdd44);
      this.physics.add.existing(star);
      star.body.allowGravity = true;
      this.stars.add(star);
    }

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.stars, this.platforms);
    this.physics.add.overlap(this.player, this.stars, (player, star) => {
      star.disableBody(true, true);
      this.score = (this.score || 0) + 10;
      if (this.scoreText) this.scoreText.setText('Score: ' + this.score);
    });

    this.score = 0;
    this.scoreText = this.add.text(16, 16, 'Score: 0', { font: '24px system-ui', color: '#fff' });
    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-160);
    else if (this.cursors.right.isDown) this.player.body.setVelocityX(160);
    else this.player.body.setVelocityX(0);
    if (this.cursors.up.isDown && (this.player.body.blocked.down || this.player.body.touching.down)) this.player.body.setVelocityY(-330);
  }
}

const config = { type: 0, width: 800, height: 450, physics: { default: 'arcade', arcade: { gravity: { y: 300 }, debug: false } }, scene: MainScene };
const game = new DisruptorGame(config);
await game._ready;
for (let i=0;i<600;i++) await game.step(1/60);
console.log(JSON.stringify({ score: game.scene.score, playerY: Number(game.scene.player.y.toFixed(2)) }));

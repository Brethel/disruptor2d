# Porting Phaser code (draft)

Goal: make Phaser-style game logic run on Disruptor2D compat with minimal changes.

## Supported pattern

```js
import { DisruptorGame, Scene } from 'disruptor2d/phaser-compat';

class MainScene extends Scene {
  create() {
    this.player = this.add.rectangle(80, 250, 24, 32, 0x7cf2c8);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds();

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(240, 310, 480, 20, 0x228822);
    this.physics.add.collider(this.player, this.platforms);

    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-160);
    else if (this.cursors.right.isDown) this.player.body.setVelocityX(160);
    else this.player.body.setVelocityX(0);
  }
}

new DisruptorGame({ width: 480, height: 320, scene: MainScene, physics: { arcade: { gravity: { x:0, y:300 } } } });
```

## Current gaps

- No real asset loader/images/animations (rectangle fallback).
- No full Arcade body API (`bounce`, `drag`, full `blocked/touching` accuracy).
- No Matter, camera follow, tilemap, sound, plugins.
- Collision callbacks fire, but separation semantics are minimal AABB.

## Proof demos

- `/compat-platformer.html` — platformer/collider/gravity
- `/compat-collect-stars.html` — collect flow
- `/compat-tutorial.html` — Phaser-tutorial-style scene

## Migration strategy

1. Start with Arcade AABB gameplay (platformer/collect/survivor).
2. Replace unsupported APIs with stubs/fallbacks.
3. Use headless replay + benchmarks to validate behavior/perf.
# Arcade Micro-Compat v0 (draft)

Status: experimental. Goal: Phaser-shaped API over Disruptor2D Blood/WASM sim.

## Supported (current)

- `new DisruptorGame({ width, height, scene, physics.arcade.gravity })`
- `Scene` lifecycle: `create()`, `update(time, delta)`
- `this.add.rectangle(x,y,w,h,color)`, `this.add.text(x,y,text,style)`, `this.add.group()`, `this.add.staticGroup()`
- `this.physics.add.existing(obj, isStatic)`, `overlap(a,b,cb)`, `collider(a,b,cb)`
- `body.setVelocity(x,y)`, `setCollideWorldBounds()`, `setImmovable()`
- `this.input.keyboard.createCursorKeys()`, pointer state
- `this.time.delayedCall()`, `this.events`

## Example

```js
class S extends Scene {
  create() {
    this.player = this.add.rectangle(60,160,24,24,0x7cf2c8);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds();
    this.cursors = this.input.keyboard.createCursorKeys();
  }
  update() {
    const s=160;
    const vx = (this.cursors.right.isDown?s:0) - (this.cursors.left.isDown?s:0);
    this.player.body.setVelocity(vx, 0);
  }
}
```

## Demo

- `examples/arcade/compat.html` (browser, Phaser-shaped scene over Blood/WASM)

## Not yet

Assets/sprites/animations, camera follow, full Arcade body API, Matter, scene manager, sound loader, plugins.
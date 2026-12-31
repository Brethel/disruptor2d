import test from 'node:test';
import assert from 'node:assert/strict';
import { DisruptorGame, Scene } from './index.js';

test('compat micro-slice: scene create + arcade body step', async () => {
  class S extends Scene {
    create() {
      this.r = this.add.rectangle(10, 10, 10, 10);
      this.physics.add.existing(this.r);
      this.r.body.setVelocity(60, 0);
    }
  }
  const g = new DisruptorGame({ width: 100, height: 100, scene: S });
  await g.step(1 / 60);
  assert.equal(Number(g.scene.r.x.toFixed(3)), 11);
});

test('compat: world bounds clamp', async () => {
  class S extends Scene {
    create() {
      this.r = this.add.rectangle(1, 10, 10, 10);
      this.physics.add.existing(this.r);
      this.r.body.setVelocity(-200, 0).setCollideWorldBounds();
    }
  }
  const g = new DisruptorGame({ width: 100, height: 100, scene: S });
  for (let i=0;i<10;i++) await g.step(1/60);
  assert.ok(g.scene.r.x >= 5);
});

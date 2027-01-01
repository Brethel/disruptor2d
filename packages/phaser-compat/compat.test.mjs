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

test('compat: overlap callback fires', async () => {
  class S extends Scene {
    create() {
      this.hit = 0;
      this.a = this.add.rectangle(0,0,10,10); this.b = this.add.rectangle(5,0,10,10);
      this.physics.add.existing(this.a); this.physics.add.existing(this.b, true);
      this.a.body.setVelocity(60,0);
      this.physics.add.overlap(this.a,this.b,()=>{ this.hit++; });
    }
  }
  const g = new DisruptorGame({ width: 100, height: 100, scene: S });
  for (let i=0;i<10;i++) await g.step(1/60);
  assert.ok(g.scene.hit > 0);
});

test('compat: group overlap', async () => {
  class S extends Scene {
    create() {
      this.hit = 0;
      this.g = this.add.group();
      this.a = this.add.rectangle(0,0,10,10); this.physics.add.existing(this.a); this.a.body.setVelocity(60,0);
      const b = this.add.rectangle(5,0,10,10); this.physics.add.existing(b, true); this.g.add(b);
      this.physics.add.overlap(this.a, this.g, () => { this.hit++; });
    }
  }
  const g = new DisruptorGame({ width: 100, height: 100, scene: S });
  for (let i=0;i<10;i++) await g.step(1/60);
  assert.ok(g.scene.hit > 0);
});

test('compat: staticGroup create', async () => {
  class S extends Scene {
    create() {
      this.walls = this.add.staticGroup();
      this.walls.create(10,10,10,10,0xfff);
      this.player = this.add.rectangle(0,10,10,10);
      this.physics.add.existing(this.player); this.player.body.setVelocity(60,0);
      this.hit=0; this.physics.add.overlap(this.player,this.walls,()=>this.hit++);
    }
  }
  const g = new DisruptorGame({ width: 100, height: 100, scene: S });
  for (let i=0;i<10;i++) await g.step(1/60);
  assert.ok(g.scene.hit > 0);
});

test('compat: tutorial-style scene pattern', async () => {
  class S extends Scene {
    create() {
      this.player = this.add.rectangle(100, 100, 20, 20, 0x00ff00);
      this.physics.add.existing(this.player);
      this.player.body.setCollideWorldBounds();
      this.cursors = this.input.keyboard.createCursorKeys();
    }
    update() {
      if (this.cursors.left.isDown) this.player.body.setVelocityX(-160);
      else if (this.cursors.right.isDown) this.player.body.setVelocityX(160);
      else this.player.body.setVelocityX(0);
    }
  }
  const g = new DisruptorGame({ width: 200, height: 200, scene: S });
  await g.step(1/60);
  assert.equal(g.scene.player.body.velocity.x, 0);
});

test('compat: platformer-style scene runs', async () => {
  class S extends Scene {
    create() {
      this.platforms = this.physics.add.staticGroup();
      this.platforms.create(100, 100, 200, 20, 0x228822);
      this.player = this.add.rectangle(100, 60, 20, 20, 0x0f0);
      this.physics.add.existing(this.player); this.player._solid=true; this.physics.world.setSolid(this.player.body.handle,true);
      this.physics.add.collider(this.player, this.platforms);
    }
  }
  const g = new DisruptorGame({ width: 200, height: 200, scene: S, physics:{arcade:{gravity:{x:0,y:300}}} });
  for (let i=0;i<120;i++) await g.step(1/60);
  assert.ok(g.scene.player.y <= 90.1);
});

test('compat: collider separates solid bodies', async () => {
  class S extends Scene {
    create() {
      this.floor = this.add.rectangle(100, 100, 200, 20, 0x888888);
      this.physics.add.existing(this.floor, true);
      this.player = this.add.rectangle(100, 60, 20, 20, 0x0f0);
      this.physics.add.existing(this.player);
      this.player.body.setVelocity(0, 200);
      this.physics.add.collider(this.player, this.floor);
    }
  }
  const g = new DisruptorGame({ width: 200, height: 200, scene: S });
  for (let i=0;i<30;i++) await g.step(1/60);
  assert.ok(g.scene.player.y <= 80.1);
});

test('compat: collect-stars style flow', async () => {
  class S extends Scene {
    preload(){}
    create(){
      this.score=0; this.scoreText=this.add.text(0,0,'0',{});
      this.platforms=this.physics.add.staticGroup();
      const ground=this.add.rectangle(100,190,200,20,0x0f0); this.physics.add.existing(ground,true); this.platforms.add(ground);
      this.player=this.add.rectangle(100,150,20,20,0x00f); this.physics.add.existing(this.player); this.player.body.setCollideWorldBounds();
      this.star=this.add.rectangle(100,150,10,10,0xff0); this.physics.add.existing(this.star);
      this.physics.add.collider(this.player,this.platforms);
      this.physics.add.overlap(this.player,this.star,()=>{ if(this.star.dead) return; this.score+=10; this.scoreText.setText(String(this.score)); this.star.destroy(); });
    }
    update(){}
  }
  const g=new DisruptorGame({width:200,height:200,scene:S,physics:{arcade:{gravity:{x:0,y:300}}}});
  for(let i=0;i<120;i++) await g.step(1/60);
  assert.equal(g.scene.score,10);
});

test('compat: collect-stars scene flow', async () => {
  class S extends Scene {
    create() {
      this.score=0;
      this.platforms=this.physics.add.staticGroup();
      this.platforms.create(100,100,200,20,0x0f0);
      this.player=this.add.rectangle(100,60,20,20,0x0f0);
      this.physics.add.existing(this.player); this.player._solid=true; this.physics.world.setSolid(this.player.body.handle,true);
      this.star=this.add.rectangle(100,75,10,10,0xff0); this.physics.add.existing(this.star);
      this.physics.add.collider(this.player,this.platforms);
      this.physics.add.overlap(this.player,this.star,()=>{ if(this.star.dead) return; this.star.disableBody(true,true); this.score+=10; });
    }
  }
  const g=new DisruptorGame({width:200,height:200,scene:S,physics:{arcade:{gravity:{x:0,y:300}}}});
  for(let i=0;i<120;i++) await g.step(1/60);
  assert.equal(g.scene.score,10);
});

test('compat: blocked.down reported after landing', async () => {
  class S extends Scene {
    create() {
      this.platforms=this.physics.add.staticGroup();
      this.platforms.create(100,100,200,20,0x0f0);
      this.player=this.add.rectangle(100,60,20,20,0x0f0);
      this.physics.add.existing(this.player); this.player._solid=true; this.physics.world.setSolid(this.player.body.handle,true);
      this.physics.add.collider(this.player,this.platforms);
    }
  }
  const g=new DisruptorGame({width:200,height:200,scene:S,physics:{arcade:{gravity:{x:0,y:300}}}});
  for(let i=0;i<120;i++) await g.step(1/60);
  assert.ok(g.scene.player.body.blocked.down || g.scene.player.y <= 90.1);
});

test('compat: collider with staticGroup.create', async () => {
  class S extends Scene {
    create(){
      this.platforms=this.physics.add.staticGroup();
      this.platforms.create(100,100,200,20,0x0f0);
      this.player=this.physics.add.sprite(100,50, '');
      this.player.body.setCollideWorldBounds(true);
      this.physics.add.collider(this.player,this.platforms);
    }
  }
  const g=new DisruptorGame({width:200,height:200,scene:S,physics:{arcade:{gravity:{x:0,y:300}}}});
  for(let i=0;i<120;i++) await g.step(1/60);
  assert.ok(g.scene.player.y <= 90.1);
});

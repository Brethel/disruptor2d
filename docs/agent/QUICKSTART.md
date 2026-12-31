# Agent Quickstart (consumer)

> **Status: draft (working spike).** For the current real API, see `API-REFERENCE.md`.

## Install (local dev)

```sh
npm ci
npm test
```

## Minimal sim

```js
import { createWasmWorld } from 'disruptor2d';

const world = await createWasmWorld({ capacity: 512, fixedDt: 1 / 60 });
const player = world.addBody({ x: 100, y: 100, width: 24, height: 24, type: 'dynamic' });
const wall = world.addBody({ x: 160, y: 100, width: 20, height: 100, type: 'static', solid: true });

world.setVelocity(player, 120, 0);
world.step(1);
console.log(world.readPosition(player));
```

## Verify

```sh
npm test
npm run bench:sim
```

## Next (replacement path)

Primary target is a Phaser-shaped compat API over this core (ADR-0001). Use `API-REFERENCE.md` for the current low-level sim contract.
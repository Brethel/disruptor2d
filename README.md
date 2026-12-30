<p align="center">
  <img src="docs/logo.svg" alt="Disruptor2D logo" width="320" />
</p>

<h1 align="center">The agent-native 2D game engine.</h1>

<p align="center"><strong>Spend your tokens building games, not game engines.</strong></p>

> **Project status: early feasibility spike.** There is now a playable survivor demo (`Swarm Protocol`) with a Blood/WASM simulation core and a plain Canvas 2D/DOM shell. It is not an installable engine and does not establish a production performance or YouTube Playables compatibility claim.

Disruptor2D is exploring a small, measurable 2D physics subsystem for web games: a Blood/WASM simulation core behind a stable JavaScript API, with a plain web shell handling rendering and input. The broader bet is that a clear API and agent-friendly docs can help developers spend more time on game ideas and less on engine plumbing. Both the runtime-performance and agent-productivity hypotheses still need evidence.

**Written in Blood. Built for YouTube Playables.** That is the direction—not a claim of Playables approval, certification, affiliation, or current compatibility.

## What exists today

- **Blood/WASM sim core:** `core/` Blood module compiled to WASM; JS adapter owns no sim math. Same T02 slice API for JS baseline and Blood/WASM backends.
- **Playable demo:** `Swarm Protocol` runs in `examples/arcade/` (Canvas/DOM). The game session is framework-agnostic; the default backend is Blood/WASM.
- **Mocked platform seam:** pause/resume, readiness, audio and in-memory save/load are local stubs. No YouTube SDK or network calls.
- **Preliminary sim benchmarks:** `npm run bench:sim` compares JS vs Blood/WASM (same workload, matching checksums/overlaps). `npm run bench:session` compares scripted game outcomes. `npm run bench:browser` runs the same JS vs Blood/WASM comparison in-browser.
- **Not done:** no installable consumer package, no frozen production API/ABI, no platform certification evidence.

## Preliminary benchmark (local, sim-only)

`npm run bench:sim` (Node, same seed/workload, identical checksum/overlaps):

| Bodies | Steps | JS median | Blood/WASM median | Ratio |
|---:|---:|---:|---:|---:|
| 120 | 3000 | 0.01125 ms/step | 0.00829 ms/step | 1.36x |
| 1,200 | 500 | 1.2765 ms/step | 0.8700 ms/step | 1.47x |
| 12,000 | 20 | 146.32 ms/step | 100.65 ms/step | 1.46x |

Caveats: one machine/run, sim-only (no rendering), O(n²) AABB overlap, JS↔WASM call overhead included, small-N workloads can favor JS, and Phaser browser numbers are a separate non-apples-to-apples timing reference. Not a production performance claim.

## Quickstart (current spike API)

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```sh
npm ci
npm test
npm run demo
```

Open the URL printed by Vite. Default demo: `Swarm Protocol` (Canvas/DOM, Blood/WASM). Add `?backend=js` for the JS baseline. Mock host controls are local only (no YouTube SDK/network).

Use the Blood/WASM backend (default) or JS baseline (`?backend=js`) behind the same API:

```js
import { createWasmWorld } from 'disruptor2d';
// local dev: import { createWasmWorld } from './packages/wasm/index.js';

const world = await createWasmWorld({ capacity: 512, fixedDt: 1 / 60 });

const player = world.addBody({ x: 100, y: 100, width: 24, height: 24, type: 'dynamic' });
const coin   = world.addBody({ x: 180, y: 100, width: 16, height: 16, type: 'static' });

world.onOverlap((a, b) => {
  if ((a === player && b === coin) || (b === player && a === coin)) {
    world.removeBody(coin); // collect
  }
});

world.setVelocity(player, 120, 0); // px/sec
world.step(1);                     // one fixed 1/60 step
const pos = world.readPosition(player); // { x, y }
```

**Current limits (important):** AABB overlap only (no collision response/solids), no rotation, no gravity engine, no queries/raycast. Overlap callback fires for active pairs where at least one body is dynamic; removed slots are reused. `maxOverlapPairs` is exposed in `world.capabilities()`.

## Recipes (what works with current API)

### 1) Top-down collect / dodge
- Player = dynamic body; coins/hazards = static or dynamic bodies.
- Move by `setVelocity()` from input each frame; call `step()` in a fixed-step accumulator.
- On overlap: remove coin, increment score, or reduce HP and remove hazard.
- Used by: `examples/arcade/src/game-session.js` (Courier Chaos logic).

### 2) Auto-shooter / survivor
- Player dynamic body + enemy dynamic bodies + bullet dynamic bodies.
- Each step: steer enemies toward player (`readPosition` + `setVelocity`), spawn bullets toward nearest enemy, decrement bullet TTL.
- On overlap: bullet+enemy => damage/remove enemy; enemy+player => damage player.
- Reuse bodies by removing bullets/enemies; keep counts under capacity.
- Used by: `examples/arcade/src/survivor-session.js` (`Swarm Protocol`).

### 3) Simple arena mover / bumper (no physics response)
- Dynamic player + dynamic/static obstacles.
- Use overlap as trigger only (damage zone, pickup, goal, boundary sensor) — not as solid collision.
- For “solid” feel today: clamp position after `step()` or avoid overlap by game logic. True collision response/slide is **not supported yet**.

Useful commands:

```sh
npm test          # unit + parity + session + replay fixtures
npm run test:replay # golden replay fixtures only
npm run build     # dist/arcade
npm run bench:sim # JS vs Blood/WASM sim benchmark
npm run bench:session # scripted game-session parity/timing
npm run bench:survivor # scripted survivor parity/timing
npm run bench:browser # browser JS vs Blood/WASM bench (open shown URL)
```

## G0 WASM smoke probe

To rebuild the current minimal probe, install Blood `v0.0.26` and a WebAssembly linker (`wasm-ld`), then run:

```sh
cd docs/engineering/probes/g0-wasm
blood build probe.main.probe_root \
  --target wasm32-unknown-unknown \
  --emit cdylib \
  -o probe.wasm
```

The resulting module exports small integer and floating-point functions plus linear memory. The same artifact has been executed in Node and headless Chrome. See [`docs/engineering/g0-toolchain.md`](docs/engineering/g0-toolchain.md) and the [probe files](docs/engineering/probes/g0-wasm/) for exact versions, commands, and evidence.

This is only a toolchain viability check; it is not a physics benchmark or a meaningful measure of game performance.

## Direction

The intended split is:

```text
Game (Canvas 2D / DOM shell)
       |
       v
Thin adapter -> stable JavaScript API
                       |
                       v
                 Blood / WASM core
```

The core owns deterministic numeric simulation. JavaScript/TypeScript owns rendering, input, audio, DOM, asset loading, and platform SDK integration. The API, ABI, compatibility scope, and supported behavior are still draft.

## Roadmap and evidence

The project is following explicit gates rather than treating the roadmap as shipped functionality:

1. **G0 — toolchain viability:** minimal Blood-to-WASM probe passed (not full physics behavior).
2. **G0-YT — platform feasibility:** conditional; official portal/Test Suite/device/SDK/CSP evidence not run.
3. **G0-AX — agent contract:** draft schemas/API exist; parity tests pass for the slice, but production contract/freeze still pending.
4. **T02 onward:** slice contract frozen provisionally; core/adapter continue behind the same API.
5. **Runtime/TTP:** preliminary sim benchmarks exist (JS vs Blood/WASM; Phaser timing reference is not apples-to-apples). TTP remains dry-run only.

See [`docs/status.md`](docs/status.md) for the current gate ledger and [`docs/AGENTS.md`](docs/AGENTS.md) for the full engineering plan and non-negotiable rules.

## Documentation

- [Project status and gates](docs/status.md)
- [Engineering plan](docs/AGENTS.md)
- [Architecture direction](docs/architecture.md)
- [WASM toolchain evidence](docs/engineering/g0-toolchain.md)
- [Proposed agent consumer contract](docs/agent/consumer-contract.md)
- [Phaser integration scout (historical)](docs/engineering/phaser-integration-scout.md)
- [YouTube Playables evidence](docs/engineering/g0-yt.md)
- [Benchmark plan](docs/benchmarks.md)
- [Token-to-Playable preregistration](bench/token-to-playable/README.md)

## License

MIT. See [`LICENSE`](LICENSE).

[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20the%20project-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/brethel)

### Why Disruptor?

Because we built it in Blood.

**Qapla'!**

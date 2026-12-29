<p align="center">
  <img src="docs/logo.svg" alt="Disruptor2D logo" width="320" />
</p>

<h1 align="center">The agent-native 2D game engine.</h1>

<p align="center"><strong>Spend your tokens building games, not game engines.</strong></p>

> **Project status: early feasibility spike.** There is now a playable Phaser 4 guinea-pig demo using a temporary typed-array JavaScript simulation baseline and local Playables-host stubs. It is not an installable engine, the Blood/WASM probe is not connected to the game, and the demo does not establish a performance win or YouTube Playables compatibility.

Disruptor2D is exploring a small, measurable physics subsystem for Phaser 4 games: a Blood/WASM simulation core behind a stable JavaScript API, with Phaser handling rendering and input. The broader bet is that a clear API and agent-friendly docs can help developers spend more time on game ideas and less on engine plumbing. Both the runtime-performance and agent-productivity hypotheses still need evidence.

**Written in Blood. Built for YouTube Playables.** That is the direction—not a claim of Playables approval, certification, affiliation, or current compatibility.

## What exists today

- **G0 toolchain evidence:** pinned Blood `v0.0.26` and an actual WASM smoke probe, built with `wasm-ld 23.1.8` and run in Node and headless Chrome.
- **Draft contracts:** the guinea-pig demo exercises a small JS-baseline API, diagnostic and capability shape. These are not frozen as a production API.
- **Mocked platform seam:** pause/resume, readiness, audio-toggle and in-memory save/load are local stubs; no YouTube SDK is loaded and no network calls are made.
- **No production Blood/WASM core or consumer package:** the G0 WASM probe remains separate from the game. There are no benchmark results or platform certification evidence.

## Run the guinea-pig demo

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```sh
npm ci
npm test
npm run demo
```

Open the local URL printed by Vite. Use arrow keys/WASD or drag in the arena. The mock host controls intentionally simulate lifecycle/audio signals only; they are not the YouTube SDK.

The demo defaults to the Blood/WASM backend (simulation state in WASM linear memory, Blood step/overlap math). Add `?backend=js` to use the JS baseline reference. Both paths share the same T02 slice API and are parity-tested in Node.

Create a production build with `npm run build` (output: `dist/arcade/`). Phaser currently makes the JS bundle larger than Vite's default warning threshold; this demo build has not been checked against Playables package limits.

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
Game / Phaser 4
       |
       v
Thin adapter -> stable JavaScript API
                       |
                       v
                 Blood / WASM core
```

The planned core owns deterministic numeric simulation. JavaScript/TypeScript owns rendering, input, audio, DOM, asset loading, and platform SDK integration. The initial target is an experimental Phaser-compatible acceleration adapter, not a full Phaser replacement. The public API, ABI, compatibility scope, and supported behavior have not been frozen yet.

## Roadmap and evidence

The project is following explicit gates rather than treating the roadmap as shipped functionality:

1. **G0 — toolchain viability:** minimal Blood-to-WASM probe passed. Full physics behavior is not tested.
2. **G0-YT — platform feasibility:** policy/access review is conditional; official portal/Test Suite, device, SDK, and CSP evidence remain unavailable or not run.
3. **G0-AX — agent contract:** draft schemas and API exist; executable contract probe is still outstanding.
4. **T02 onward:** freeze the ABI and consumer contract before implementing the core, bindings, and adapter.
5. **Runtime and token-to-playable evaluation:** no results yet. TTP is dry-run only; no live model calls or paid inference are authorized.

See [`docs/status.md`](docs/status.md) for the current gate ledger and [`docs/AGENTS.md`](docs/AGENTS.md) for the full engineering plan and non-negotiable rules.

## Documentation

- [Project status and gates](docs/status.md)
- [Engineering plan](docs/AGENTS.md)
- [Architecture direction](docs/architecture.md)
- [WASM toolchain evidence](docs/engineering/g0-toolchain.md)
- [Proposed agent consumer contract](docs/agent/consumer-contract.md)
- [Phaser integration scout](docs/engineering/phaser-integration-scout.md)
- [YouTube Playables evidence](docs/engineering/g0-yt.md)
- [Benchmark plan](docs/benchmarks.md)
- [Token-to-Playable preregistration](bench/token-to-playable/README.md)

## License

MIT. See [`LICENSE`](LICENSE).

[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20the%20project-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/brethel)

### Why Disruptor?

Because we mix Phaser with Blood.

**Qapla'!**

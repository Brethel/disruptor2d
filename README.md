<p align="center">
  <img src="docs/logo.svg" alt="Disruptor2D logo" width="320" />
</p>

<h1 align="center">The agent-native 2D game engine.</h1>

<p align="center"><strong>Spend your tokens building games, not game engines.</strong></p>

> **Project status: early feasibility spike.** Today this is a strategy, evidence, and WASM-probe repository—not an installable engine or Phaser adapter yet. The G0 smoke probe shows that Blood can compile a small WASM module that runs in Node and Chrome. It does not demonstrate game-physics behavior, a performance win, or YouTube Playables compatibility.

Disruptor2D is exploring a small, measurable physics subsystem for Phaser 4 games: a Blood/WASM simulation core behind a stable JavaScript API, with Phaser handling rendering and input. The broader bet is that a clear API and agent-friendly docs can help developers spend more time on game ideas and less on engine plumbing. Both the runtime-performance and agent-productivity hypotheses still need evidence.

**Written in Blood. Built for YouTube Playables.** That is the direction—not a claim of Playables approval, certification, affiliation, or current compatibility.

## What exists today

- **G0 toolchain evidence:** pinned Blood `v0.0.26` and an actual WASM smoke probe, built with `wasm-ld 23.1.8` and run in Node and headless Chrome.
- **Draft contracts:** proposed agent-facing API, diagnostic and capability schemas. These are not frozen or implemented.
- **Feasibility notes:** Phaser 4 integration, Playables requirements/access, runtime benchmark design, and a dry-run-only Token-to-Playable pilot plan.
- **No production core or package:** no installable npm package, working adapter, playable demo, benchmark results, or platform certification evidence yet.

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

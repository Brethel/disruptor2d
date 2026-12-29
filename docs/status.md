# Status

Project: **Disruptor2D** (experimental Phaser + Blood 2D physics spike / agent-native evaluation)
Plan source: `docs/AGENTS.md` (v0.3 strategy, preserved)
Last updated: 2026-05-15 (conditional demo spike)

## Current state

- Repository initialized with minimal directory layout per `docs/AGENTS.md` §4.
- Maintainer approved proceeding on a **conditional standalone Phaser path**: YouTube integration points may be mocked/stubbed; no YouTube-ready claim, live SDK, portal/Test Suite/device evidence, or external network calls.
- Guinea-pig game `Courier Chaos` runs in `examples/arcade/` with a plain Canvas 2D/DOM shell and Blood/WASM simulation by default (`?backend=js` keeps JS baseline reference). Local Playables-host stubs remain; no official SDK.
- T03 minimal Blood core exists in `core/` (`main.blood`, compiled `disruptor2d_core.wasm`) and passes movement/overlap/determinism fixture tests in Node (`core/test-core.mjs`).
- T04 WASM adapter is demo default (`?backend=js` keeps JS baseline). Simulation state lives in WASM linear memory; Blood exports handle step, overlap detection, body write/remove/set/read/flags. JS is a thin validation/dispatch wrapper. Node parity tests pass and built demo smoke-loads in headless Chrome with `blood-wasm`.
- Initial sim benchmark added (`bench/runtime/run.mjs`, `npm run bench:sim`): JS baseline vs Blood/WASM, same workload (120 bodies, 3000 steps, seed 42), identical checksum/overlap counts; Blood/WASM ~1.42–1.5x faster median step locally (preliminary, sim-only, one machine). Browser three-way bench (`bench/runtime/browser-bench.html`) also includes Phaser Arcade step timing, but Phaser overlap semantics/counts differ so it is not an apples-to-apples correctness comparison.
- G0 toolchain probe passed (minimal): Blood `v0.0.26` + `wasm-ld 23.1.8` installed; tiny WASM probe compiled and executed in Node + headless Chrome (`docs/engineering/probes/g0-wasm/`). G0-YT is deferred/conditional; G0-AX is still conditional pending contract validation.
- No external platform access, SDK, or certification evidence collected. G0-YT policy draft exists (`docs/engineering/g0-yt.md`); actual Test Suite/portal/SDK/device/CSP-WASM evidence is NOT RUN / deferred.
- G0-AX schema validation and a WASM-backed contract probe remain outstanding. The current game exercises only a temporary JS baseline.

## Gate ledger

| Gate | Owner | Status | Evidence | Decision / blocker |
|---|---|---|---|---|
| G0 Toolchain viability (end Day 1) | Toolchain scout / orchestrator | **PASS (minimal probe)** | `docs/engineering/g0-toolchain.md`, `docs/engineering/probes/g0-wasm/` | Blood `v0.0.26` + wasm-ld 23.1.8 verified. Tiny Blood WASM (`probe.wasm`, sha256 `85b5e06...`) compiles, exposes JS-callable exports + linear memory, and runs in Node and headless Chrome (same artifact). Caveats: pre-alpha compiler, ABI not frozen, probe is smoke-only (not full core). |
| G0-YT Platform feasibility (end Day 2) | Platform engineer | DRAFT EVIDENCE / CONDITIONAL (policy only) | `docs/engineering/g0-yt.md` (completed) | Official English Playables docs reviewed; requirements matrix drafted. Blockers: no Developer Portal/Test Suite access (deferred), no production SDK runtime verification, actual WASM-under-official-CSP check blocked on portal/Test Suite access, no candidate bundle/asset/device measurements. No YouTube-ready/certification claim. |
| G0-AX Agent-consumable contract feasibility (end Day 2) | AX engineer / orchestrator | **CONDITIONAL / IN PROGRESS** | `docs/engineering/g0-ax.md`, `docs/agent/contracts/*`, `examples/arcade/test/` | API/schema drafts exist. JS baseline and local tests are being added; schema-validator check, actual Blood/WASM binding probe, and headless replay remain outstanding. The game is not evidence of a production package/API yet. |
| G1 Correctness (end Day 6) | Orchestrator / Core+Bindings | BLOCKED | — | Depends on G0 + interface freeze (T02) + T03-T06. |
| G2 Performance (end Day 8) | Bench engineer | BLOCKED | — | Depends on G1 + T07. Primary target: >=2x median simulation time vs Phaser supported equivalent on predeclared workload (optimized JS also reported). |
| G2-TTP Token-to-Playable (Day 9 report) | TTP evaluator | BLOCKED | — | Depends on G1, frozen consumer package, TTP01 preregistration, maintainer-approved inference budget. |
| G3 Release readiness (Day 10) | Maintainer decision | BLOCKED | — | Depends on T09 + TTP02 report. No external release without maintainer approval. |

## Task dependency ledger

| ID | Budget | Depends on | Owner (proposed) | Status | Notes |
|---|---|---|---|---|---|
| T01 | Day 1 | none | Orchestrator (manual fallback) | DONE / G0 PASS (minimal) | `docs/engineering/g0-toolchain.md` + `docs/engineering/probes/g0-wasm/`. Blood `v0.0.26` installed, `wasm-ld 23.1.8` used. Same `probe.wasm` runs in Node + headless Chrome with JS-callable exports and memory exchange. |
| YT01 | Days 1–2 | T01 WASM probe (policy review parallel from Day 1) | Platform engineer (`hc` yt01-scout) | DRAFT COMPLETE (policy review) | G0-YT policy matrix drafted in `docs/engineering/g0-yt.md` (CONDITIONAL; blockers remain). SDK/Test Suite access, CSP WASM probe, device evidence still NOT RUN/BLOCKED. |
| AX01 | Days 1–2 | none; genuine probe after T01 | Orchestrator (manual fallback) | DRAFT COMPLETE (probe blocked) | `docs/engineering/g0-ax.md` (AX01 section), `docs/agent/contracts/capabilities.schema.json`, `docs/agent/contracts/diagnostic.schema.json`, `docs/agent/consumer-contract.md`. Executable probe blocked by G0. |
| TTP01 | Days 1–2 | none; freeze at T02 | TTP evaluator (`hc` ttp01-draft) | DRAFT COMPLETE (dry-run prereg only) | Deliverables: `bench/token-to-playable/README.md`, `protocol.md`, `plan.json` (`dryRunOnly:true`, `liveRunsAuthorized:false`), `rubric.md`, `acceptance.template.json`; TTP01 section in `docs/engineering/g0-ax.md`. No live model runs, no fabricated results. Maintainer spend approval recorded as dry-run only. |
| T02 | Days 1–2 | T01; gate decisions recorded | Orchestrator | DONE (provisional, slice-scoped) | `docs/engineering/t02-contract-freeze.md` freezes Courier Chaos API/units/handles/overlaps/diagnostics/backend rule/mock-host seam. JS baseline is reference; WASM parity unproven; official YT SDK deferred. |
| T03 | Days 2–4 | T02 | Core engineer | IN PROGRESS (minimal) | `core/main.blood` + `core/disruptor2d_core.wasm` export slice-based step/overlap functions; `core/test-core.mjs` passes movement, overlap, determinism fixtures. Still missing: full body-store/error contract in core ABI, adapter integration, browser harness parity. |
| T04 | Days 2–4 | T02 | Bindings engineer | IN PROGRESS (slice) | `packages/wasm/simulation-wasm.js` wraps Blood core behind T02 API; `packages/wasm/parity.test.mjs` passes. Demo can select `?backend=wasm`. Remaining: memory/leak stress checks, fuller ABI error mapping, browser parity automation. |
| T05 | Days 2–5 | T02 | Demo/bench engineer | IN PROGRESS | `Courier Chaos` plain Canvas/DOM shell + Blood/WASM default + JS baseline reference + local host stub; build/tests pass. Benchmark runner remains separate/not implemented. |
| YT02 | Days 2–5 | T02 | Platform engineer | CONDITIONAL / MOCK ONLY | Local lifecycle/audio/save stub only. No official SDK adapter, portal, CSP, privacy, or compliance pass claim. |
| AX02 | Days 2–5 | T02 | AX engineer | BLOCKED | Compact docs, contract checks, structured tooling, starter, replay/headless interface. |
| T06 | Days 5–6 | T03,T04,T05,YT02,AX02 | Orchestrator + owners | BLOCKED | Integrate adapter+real core; verify lifecycle/collision in both builds; exercise consumer/headless/replay contracts. |
| T07 | Days 6–7 | T06 | Bench engineer | BLOCKED | Run benchmark suite, profile hot paths, fix correctness defects. |
| YT03 | Days 6–8 | T06 | Platform engineer | BLOCKED | Validate reference game in Test Suite/browser/device matrix; size/startup/memory/lifecycle/network compliance. |
| T08 | Day 8 | T07,YT03 | Independent reviewer | BLOCKED | Independent review, browser matrix, repeatability, platform evidence, license audit. |
| TTP02 | Days 7–9 | G1; frozen consumer package; TTP01 | TTP evaluator | BLOCKED | Run independent sessions; report G2-TTP, missing evidence, cost. |
| T09 | Day 9 | T08 | Release engineer | BLOCKED | Package dry run, clean-checkout reproduction, docs/demo polish, reproducible YouTube ZIP, submission checklist; verify consumer docs/contracts in packed install. |
| T10 | Day 10 | T09,TTP02 report | Maintainer | BLOCKED | Publish-ready evidence, two-axis go/no-go recommendation, recorded conditional gates; maintainer approves external release. |

## Known blockers / decisions needed

- **Maintainer decision (RESOLVED 2026-05-15):** working name confirmed as `Disruptor2D`. npm package-name availability + trademark risk remain a pre-public-release check (not cleared).
- **Maintainer decision (RESOLVED 2026-05-15):** TTP inference spend = **dry-run only for now** (no live model calls / no paid inference). Reevaluate at v2.
- **Access (DEFERRED 2026-05-15):** No YouTube Playables portal / official Test Suite / SDK / real-device access now; maintainer may provide later. Until then, G0-YT/YT evidence remains CONDITIONAL/NOT RUN where access is required; no YouTube-ready/certification claim.
- **Toolchain (GUIDANCE/RESOLVED 2026-05-15):** maintainer guidance = prefer latest most stable. Blood `v0.0.26` is pinned/installed; G0 used `wasm-ld 23.1.8`. Minimal WASM probe passed. `wasmtime`/`wasm-tools` are absent but not required for the Node + Chrome probe.
- **License (RESOLVED 2026-05-15):** MIT confirmed by maintainer for all planned source/distribution artifacts (source, docs, generated bindings, WASM bundles, templates, benchmark tooling).

## Next actions (conditional standalone scope approved)

1. **T03 (next):** implement the scoped Blood AABB core for the T02 fixture set (`docs/engineering/t02-contract-freeze.md`): fixed-step movement, overlap detection, deterministic outputs. Keep scope minimal.
2. **T04:** build JS/WASM loader + adapter behind the same API; run parity tests against the JS baseline in Node and browser. Keep JS baseline selectable.
3. **T05:** add a small headless smoke/parity command for `Courier Chaos` (no browser-only assumptions for core logic) and keep the demo playable.
4. **G1:** run deterministic/collision/lifecycle tests on both backends and fix differences before performance measurement.
5. **G2:** freeze workload/hardware and report plain-JS baseline, Blood/WASM, and any other declared baseline separately. No win claim before results.
6. **Platform/TTP:** keep YT official checks NOT RUN and TTP dry-run only.

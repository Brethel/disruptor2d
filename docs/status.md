# Status

Project: **Disruptor2D** (experimental Phaser + Blood 2D physics spike / agent-native evaluation)
Plan source: `docs/AGENTS.md` (v0.3 strategy, preserved)
Last updated: 2026-05-15 (initial bootstrap)

## Current state

- Repository initialized with minimal directory layout per `docs/AGENTS.md` §4.
- No production core, bindings, adapter, demo, or benchmark implementation exists yet.
- G0 toolchain probe passed (minimal): Blood `v0.0.26` + `wasm-ld 23.1.8` installed; tiny WASM probe compiled and executed in Node + headless Chrome (`docs/engineering/probes/g0-wasm/`). G0-YT and G0-AX remain conditional (no production core until required gate decisions recorded).
- No external platform access, SDK, or certification evidence collected. G0-YT policy draft exists (`docs/engineering/g0-yt.md`); actual Test Suite/portal/SDK/device/CSP-WASM evidence is NOT RUN / deferred.
- Agent-contract executable probe not run (G0-AX remains conditional; contract/schema drafts exist, but no implementation/probe).
- **Scout collection (2026-05-15):** All initial `hc` scout agents (`t01/phaser/ax01/ttp01/yt01`) were launched with `opencode-go/iceman-contributor-free`. `yt01-scout` and `ttp01-draft` completed. The other 3 stalled (no output) and were killed/relaunched; relaunched agents also stalled. **Fallback:** orchestrator completed T01, Phaser scout, and AX01 manually with evidence files. All Day-1/2 scout deliverables now exist as drafts/evidence (see gate/task rows). No production core implementation started.

## Gate ledger

| Gate | Owner | Status | Evidence | Decision / blocker |
|---|---|---|---|---|
| G0 Toolchain viability (end Day 1) | Toolchain scout / orchestrator | **PASS (minimal probe)** | `docs/engineering/g0-toolchain.md`, `docs/engineering/probes/g0-wasm/` | Blood `v0.0.26` + wasm-ld 23.1.8 verified. Tiny Blood WASM (`probe.wasm`, sha256 `85b5e06...`) compiles, exposes JS-callable exports + linear memory, and runs in Node and headless Chrome (same artifact). Caveats: pre-alpha compiler, ABI not frozen, probe is smoke-only (not full core). |
| G0-YT Platform feasibility (end Day 2) | Platform engineer | DRAFT EVIDENCE / CONDITIONAL (policy only) | `docs/engineering/g0-yt.md` (completed) | Official English Playables docs reviewed; requirements matrix drafted. Blockers: no Developer Portal/Test Suite access (deferred), no production SDK runtime verification, WASM-under-official-CSP probe blocked on T01, no real bundle/asset/device measurements. No YouTube-ready/certification claim. |
| G0-AX Agent-consumable contract feasibility (end Day 2) | AX engineer / orchestrator | **DRAFT-READY / CONDITIONAL (not passed)** | `docs/engineering/g0-ax.md` (AX01+TTP01), `docs/agent/contracts/capabilities.schema.json`, `docs/agent/contracts/diagnostic.schema.json`, `docs/agent/consumer-contract.md` | Draft contract/schemas exist. Executable probe + schema validation + headless replay NOT RUN; blocked by G0 (no toolchain/core). Pass requires executable probe on frozen contract. |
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
| T02 | Days 1–2 | T01; freeze after G0-YT & G0-AX decisions | Orchestrator + owners | BLOCKED | Freeze minimal ABI, platform/backend/consumer contracts, device/workload/compatibility contract; fixtures; optimized typed-array JS baseline. |
| T03 | Days 2–4 | T02 | Core engineer | BLOCKED | Body storage, fixed-step integration, collision, events; core fixture tests. |
| T04 | Days 2–4 | T02 | Bindings engineer | BLOCKED | TS bindings, loader, memory safety tests, browser harness (mock ABI until core ready). |
| T05 | Days 2–5 | T02 | Demo/bench engineer | BLOCKED | Phaser baseline, benchmark runner, demo shell (mock adapter until T03/T04). |
| YT02 | Days 2–5 | T02 | Platform engineer | BLOCKED | Web/YouTube adapters, SDK mock, compliance checks, lifecycle/save/audio tests. |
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
- **Toolchain (GUIDANCE 2026-05-15):** maintainer guidance = prefer latest most stable. Pinned candidate: Blood `v0.0.26` (repo `anomalyco/blood`, tag commit `5e39bf1d...`, installed binary `blood 0.0.26 #26b18274`). Compiler installed locally; WASM linker/runtime still missing.
- **License (RESOLVED 2026-05-15):** MIT confirmed by maintainer for all planned source/distribution artifacts (source, docs, generated bindings, WASM bundles, templates, benchmark tooling).

## Next actions (per §11)

1. Assign **T01** to a toolchain scout: verify compiler provenance, licenses, WASM target/exports/memory/numeric behavior, and browser/Node tiny-sim probe. Record exact pinned versions.
2. In parallel, inspect Phaser 4 integration options without committing to an unverified API.
3. Start **YT01** policy/access investigation in parallel (G0-YT probe runs after T01 WASM probe is ready).
4. Dispatch **AX01** and **TTP01** with scoped ownership; freeze acceptance spec/schema/budgets and seek approval for paid inference.
5. Do **not** begin production core implementation until G0 passes, G0-AX passes or has explicitly approved conditional path, and G0-YT passes or maintainer explicitly approves conditional standalone work.
6. On G0 pass/conditional decisions, freeze T02 interfaces and dispatch independent workstreams.

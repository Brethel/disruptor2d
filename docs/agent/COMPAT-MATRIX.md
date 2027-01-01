# Phaser replacement compatibility matrix (ADR-0001)

Status legend: **implemented** (usable now), **partial** (usable slice), **stub** (API present, not real), **not started**.

| Priority | Subset | Value | Effort | Status | Notes (factual) |
|---:|---|---:|---:|---|---|
| 1 | Core game loop + scene lifecycle shell | Very high | S | partial | `DisruptorGame/Scene`, `preload/create/update/step`, restart stub. No full Phaser scene manager. |
| 2 | Arcade-style physics subset (AABB) | Very high | S/M | partial | Bodies, velocity, overlap/collider, gravity, world bounds, solid separation, layer/mask, blocked/touching heuristics, immovable. No bounce/full Arcade semantics. |
| 3 | GameObject essentials | Very high | M | partial | rectangle/text/image/sprite (rect fallback), group/staticGroup, common stubs, destroy. No real assets/render pipeline. |
| 4 | Input (keyboard + pointer/touch) | High | S | partial | Cursor keys, `addKey/addKeys`, basic pointer down capture. No full pointer system. |
| 5 | Asset/loading subset | High | M | stub | `load`/preload hook stubs only. |
| 6 | Camera basics | High | S/M | stub | `cameras.main` stub. |
| 7 | Text/HUD + basic UI primitives | High | S | partial | `add.text()` + DOM/canvas rendering in demos. |
| 8 | Time/tween/timer utilities | Med/High | S | stub/partial | `time.delayedCall` basic, restart stub. No tweens. |
| 9 | Sound minimal | Med | S/M | stub | Mock host audio state only. |
| 10 | Animation (spritesheet/frame) | Med/High | M | stub | `anims/textures` stubs. |
| 11 | Tilemap basic rendering/collision | High | M/L | not started | — |
| 12 | Particles simple | Med | M | not started | — |
| 13 | Math/random/geom helpers | Med | S | not started | — |
| 14 | Events/signals compatibility layer | Med | S/M | stub | Basic `events.on/emit`. |
| 15 | Physics expansion | High | M | partial | queryPoint/AABB/raycast, solid/layer/mask. No circle/sensor/full body API. |
| 16 | Scene management extras | Med | M | stub | restart stub only. |
| 17 | Data/persistence abstraction | Med | S | partial | mock host save/load in demos. |
| 18 | Plugin/extension surface | Med | M | not started | — |
| 19 | Advanced render FX/shaders/pipelines | Low/Med | L | not started | — |
| 20 | Skeletal/3D/WebGL-heavy features | Low | XL | not started | — |
| 21 | Full editor/tooling ecosystem parity | Med/long-term | XL | not started | — |

Evidence: `packages/phaser-compat/index.js`, `packages/phaser-compat/compat.test.mjs`, `examples/arcade/compat*.html`.

# Phaser port gaps (collect-stars tutorial)

Date: 2026-12-31
Port: `examples/arcade/phaser-port-collect-stars.mjs` (headless run)

## Result
- Runs on Disruptor2D compat after 1 fix.
- Output: `{"score":0,"playerY":394}` (player fell to ground under gravity).

## Gaps hit

| Gap | Severity | Status |
|---|---|---|
| `physics.arcade.gravity.y` without `x` => NaN velocity | high | fixed (`71aeccf`) |
| Asset loading (`load.image/spritesheet`) not implemented | high | stub/no-op |
| Real sprites/animations (`anims`, frames) | high | not started |
| `body.bounce` / star bounce | med | not started |
| `physics.add.group({key,repeat,setXY})` config form | med | not started |
| `this.add.image` as visual asset (not rect) | med | rect fallback |
| Accurate blocked/touching from core in WASM path | med | JS heuristic / partial |
| Full Phaser config (`type`, `scene` array forms) partial | low | partial |

## What worked
- `preload/create/update` lifecycle
- `staticGroup` + platform colliders
- `physics.add.sprite` + body
- gravity + world bounds
- collider/overlap callbacks
- cursor keys
- score text update

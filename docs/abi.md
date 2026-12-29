# ABI (WASM boundary)

Canonical ABI reference. **No ABI is frozen yet** (pre-T02).

## Status

- G0 must first prove a pinned Blood toolchain can produce working WASM with JS-callable exports and memory exchange.
- T02 freezes the minimal ABI, platform/backend/consumer contracts, and compatibility fixtures.
- This document becomes the source of truth for exported symbols, memory layout, ownership, and error conventions once frozen.

## Planned constraints (from AGENTS.md)

- Prefer numeric/handle exports and linear-memory buffers over string/object-heavy boundaries.
- Any JS fallback must use the same exported interface and memory contract.
- Document ownership, alignment, and lifecycle for every buffer passed across the boundary.
- Unsupported behavior must be explicit (structured diagnostics), not silent.

## Exports (TBD)

| Export | Signature | Notes |
|---|---|---|
| _TBD_ | _TBD_ | Defined at T02 / G0 probe |

## Memory layout (TBD)

To be defined with alignment/ownership rules at T02.
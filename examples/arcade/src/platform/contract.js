/**
 * Platform shell contract (framework-agnostic).
 * Step 1 boundary: Blood/WASM owns simulation; shell owns loop/input/render/lifecycle.
 */

/** @typedef {{x:number,y:number,restart:boolean,pauseToggle?:boolean}} InputIntent */
/** @typedef {{width:number,height:number,dpr:number}} Viewport */
/** @typedef {{start():void, stop():void, resize(viewport:Viewport):void, render(snapshot:object):void, readInput():InputIntent}} PlatformShell */

export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.1;

export function createInputIntent() {
  return { x: 0, y: 0, restart: false };
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeMovement(x, y) {
  const length = Math.hypot(x, y);
  if (length === 0) return { x: 0, y: 0 };
  if (length <= 1) return { x, y };
  return { x: x / length, y: y / length };
}

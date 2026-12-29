import { createInputIntent, normalizeMovement } from './contract.js';

export function createInput(target = globalThis.window) {
  const keys = new Set();
  const pointer = { down: false, x: 0, y: 0 };
  let restart = false;

  function onKeyDown(e) {
    keys.add(e.key.toLowerCase());
    if (e.key.toLowerCase() === 'r') restart = true;
  }
  function onKeyUp(e) { keys.delete(e.key.toLowerCase()); }
  function onPointerDown(e) { pointer.down = true; onPointerMove(e); }
  function onPointerMove(e) {
    const rect = target.getBoundingClientRect ? target.getBoundingClientRect() : { left: 0, top: 0, width: 840, height: 520 };
    const scaleX = (target.width || rect.width || 840) / (rect.width || 840);
    const scaleY = (target.height || rect.height || 520) / (rect.height || 520);
    pointer.x = (e.clientX - rect.left) * scaleX;
    pointer.y = (e.clientY - rect.top) * scaleY;
  }
  function onPointerUp() { pointer.down = false; }

  function attach() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    target.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    target.addEventListener('pointercancel', onPointerUp);
  }
  function detach() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    target.removeEventListener('pointercancel', onPointerUp);
  }

  function readInput(player = null) {
    let x = Number(keys.has('arrowright') || keys.has('d')) - Number(keys.has('arrowleft') || keys.has('a'));
    let y = Number(keys.has('arrowdown') || keys.has('s')) - Number(keys.has('arrowup') || keys.has('w'));
    if (pointer.down && player) {
      const dx = pointer.x - player.x;
      const dy = pointer.y - player.y;
      if (Math.hypot(dx, dy) > 8) { x = dx; y = dy; }
      else { x = 0; y = 0; }
    }
    const move = normalizeMovement(x, y);
    const intent = { moveX: move.x, moveY: move.y, restart };
    restart = false;
    return intent;
  }

  return { attach, detach, readInput, _state: { keys, pointer } };
}

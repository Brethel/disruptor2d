export function dumpWorld(world, maxHandles = 256) {
  const bodies = [];
  const pos = { x: 0, y: 0 };
  for (let h = 1; h <= maxHandles; h++) {
    try {
      world.readPosition(h, pos);
      bodies.push({ handle: h, x: pos.x, y: pos.y });
    } catch {
      // invalid/unused handle; skip
    }
  }
  return {
    activeBodyCount: world.activeBodyCount,
    fixedDt: world.fixedDt,
    capabilities: world.capabilities(),
    bodies,
  };
}

export function formatOverlap(event) {
  return `overlap step=${event.step} a=${event.a} b=${event.b}`;
}

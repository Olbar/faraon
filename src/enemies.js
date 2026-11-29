export const ENEMY_KINDS = Object.freeze(["bat", "scarab"]);

export const ENEMY_SIZES = Object.freeze({
  bat: { w: 52, h: 34 },
  scarab: { w: 46, h: 30 },
});

export function getEnemyState(enemy, time = 0) {
  const speed = enemy.speed ?? 1;
  const phase = enemy.phase ?? 0;

  if (enemy.kind === "bat") {
    const angle = time * speed + phase;
    const x = enemy.x + Math.sin(angle) * enemy.amplitudeX;
    const y =
      enemy.y +
      Math.sin(angle * 1.55 + 0.9) * enemy.amplitudeY;
    return {
      kind: "bat",
      active: true,
      x,
      y,
      wing: Math.sin(time * 11 * speed + phase),
      bob: Math.sin(time * 2.7 * speed + phase),
      facing: Math.cos(angle + Math.PI / 2) >= 0 ? 1 : -1,
      bounds: {
        x: x - enemy.w / 2,
        y: y - enemy.h / 2,
        w: enemy.w,
        h: enemy.h,
      },
    };
  }

  if (enemy.kind === "scarab") {
    const angle = time * speed + phase;
    const x = enemy.x + Math.sin(angle) * enemy.range;
    const y = enemy.y + Math.sin(angle * 2.1) * 1.6;
    return {
      kind: "scarab",
      active: true,
      x,
      y,
      facing: Math.cos(angle) >= 0 ? 1 : -1,
      legPhase: Math.sin(time * 14 * speed + phase),
      shellPhase: Math.sin(time * 3.2 * speed + phase),
      bounds: {
        x: x - enemy.w / 2,
        y: y - enemy.h / 2,
        w: enemy.w,
        h: enemy.h,
      },
    };
  }

  return {
    kind: enemy.kind,
    active: false,
    x: enemy.x,
    y: enemy.y,
    facing: 1,
    bounds: null,
  };
}

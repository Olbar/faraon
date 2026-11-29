import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ENEMY_KINDS, getEnemyState } from "../src/enemies.js";
import { ROOMS, WORLD } from "../src/content.js";

describe("летучие мыши и гигантские скарабеи", () => {
  it("поддерживает оба вида врагов", () => {
    assert.deepEqual([...ENEMY_KINDS].sort(), ["bat", "scarab"]);
  });

  it("добавляет мышей и скарабеев во все комнаты", () => {
    for (const room of ROOMS) {
      const bats = room.enemies.filter((enemy) => enemy.kind === "bat");
      const scarabs = room.enemies.filter((enemy) => enemy.kind === "scarab");
      assert.ok(bats.length >= 2, `В комнате ${room.id} меньше двух мышей`);
      assert.ok(scarabs.length >= 1, `В комнате ${room.id} нет скарабея`);
      assert.equal(new Set(room.enemies.map((enemy) => enemy.id)).size, room.enemies.length);
    }
  });

  it("заставляет мышь летать по плавной траектории", () => {
    const room = ROOMS[0];
    const bat = room.enemies.find((enemy) => enemy.kind === "bat");
    const first = getEnemyState(bat, 0.2);
    const second = getEnemyState(bat, 1.1);

    assert.equal(first.active, true);
    assert.notEqual(first.bounds.x, second.bounds.x);
    assert.notEqual(first.bounds.y, second.bounds.y);
    assert.ok(Number.isFinite(first.bounds.x));
    assert.ok(Number.isFinite(first.bounds.y));
    assert.ok(Math.abs(first.bounds.x - bat.x) <= bat.amplitudeX + 2);
  });

  it("заставляет скарабея патрулировать твёрдую поверхность", () => {
    const room = ROOMS[0];
    const scarab = room.enemies.find((enemy) => enemy.kind === "scarab");
    const first = getEnemyState(scarab, 0);
    const second = getEnemyState(scarab, 1.4);

    assert.equal(first.active, true);
    assert.notEqual(first.bounds.x, second.bounds.x);
    assert.ok(Math.abs(first.bounds.x - scarab.x) <= scarab.range + 2);
    assert.ok(Math.abs(second.bounds.x - scarab.x) <= scarab.range + 2);
    assert.ok(first.bounds.y > 0 && first.bounds.y < WORLD.floorY);
  });

  it("не ставит врагов вплотную к старту игрока", () => {
    for (const room of ROOMS) {
      for (const enemy of room.enemies) {
        const distance = Math.hypot(enemy.x - room.start.x, enemy.y - room.start.y);
        assert.ok(distance > 180, `Враг ${enemy.id} слишком близко к старту`);
      }
    }
  });

  it("держит врагов внутри игрового мира", () => {
    for (const room of ROOMS) {
      for (const enemy of room.enemies) {
        const state = getEnemyState(enemy, 0.7);
        assert.ok(state.bounds.x > 0 && state.bounds.x + state.bounds.w < WORLD.width);
        assert.ok(state.bounds.y > 0 && state.bounds.y + state.bounds.h < WORLD.height);
      }
    }
  });
});

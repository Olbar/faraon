import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
const renderer = readFileSync(new URL("../src/renderer.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../css/styles.css", import.meta.url), "utf8");

describe("производительность интерфейса и рендера", () => {
  it("не использует дорогие canvas-тени в игровом цикле", () => {
    assert.doesNotMatch(renderer, /shadowBlur/);
  });

  it("просит у canvas режим с малой задержкой", () => {
    assert.match(renderer, /desynchronized:\s*true/);
  });

  it("не накладывает backdrop-filter на кнопку поверх анимированной сцены", () => {
    const stageAd = styles.match(/\.stage-ad\s*\{([\s\S]*?)\n\}/);
    assert.ok(stageAd);
    assert.doesNotMatch(stageAd[1], /backdrop-filter/);
  });

  it("кэширует состояние подсказки взаимодействия", () => {
    assert.match(app, /promptText/);
    assert.match(app, /state\.promptText !== text/);
  });
});

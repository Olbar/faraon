const CDP_HTTP = "http://127.0.0.1:9222";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getTarget() {
  const targets = await (await fetch(`${CDP_HTTP}/json`)).json();
  return targets.find((target) => target.type === "page");
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (pending) {
          this.pending.delete(message.id);
          if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
          else pending.resolve(message.result);
        }
      } else this.events.push(message);
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
const cdp = new Cdp(ws);
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Log.enable");
await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
  source: `
    window.__adCalls = { init: 0, started: 0, canShow: 0, show: 0 };
    window.PkbSDK = {
      init: async () => {
        window.__adCalls.init += 1;
        return {
          gameStarted() { window.__adCalls.started += 1; },
          ads: {
            rewarded: {
              isSupported: true,
              canShow: async () => {
                window.__adCalls.canShow += 1;
                return true;
              },
              show: async () => {
                window.__adCalls.show += 1;
                await new Promise((resolve) => setTimeout(resolve, 120));
                return { rendered: true, reward: true };
              },
            },
          },
        };
      },
    };
  `,
});

async function evaluate(expression) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.text +
        "\n" +
        (result.exceptionDetails.exception?.description ?? ""),
    );
  }
  return result.result.value;
}

async function key(type, code, keyValue, vk) {
  await cdp.send("Input.dispatchKeyEvent", {
    type,
    code,
    key: keyValue,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk,
  });
}

async function tapKey(code, keyValue, vk, hold = 60) {
  await key("keyDown", code, keyValue, vk);
  await sleep(hold);
  await key("keyUp", code, keyValue, vk);
}

async function startFreshGame() {
  await cdp.send("Page.navigate", { url: "http://127.0.0.1:4173/?debug=1" });
  await sleep(1400);
  await evaluate("localStorage.clear()");
  await cdp.send("Page.reload", { ignoreCache: true });
  await sleep(1800);
  await evaluate("document.querySelector('#menu-new').click()");
  await sleep(250);
  await evaluate(
    "document.querySelector('[data-difficulty=\"seeker\"]').click(); document.querySelector('#start-new-game').click();",
  );
  await sleep(450);
  await evaluate("document.querySelector('[data-close=\"tutorial-screen\"]')?.click();");
  await sleep(350);
}

await cdp.send("Emulation.setDeviceMetricsOverride", {
  width: 1280,
  height: 800,
  deviceScaleFactor: 1,
  mobile: false,
});
await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
await startFreshGame();

const start = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { x: p.x, y: p.y, room: window.__pyramid.state.game.currentRoom };
})()`);
console.log("start", start);

const adBefore = await evaluate(`(() => {
  const app = window.__pyramid;
  app.state.game.health = 1;
  app.state.player.health = 1;
  app.state.hudSignature = "";
  app.refreshHud();
  const button = document.querySelector("#ad-reward");
  return { health: app.state.game.health, disabled: button.disabled, state: button.dataset.state };
})()`);
await evaluate("document.querySelector('#ad-reward').click()");
await sleep(600);
const adAfter = await evaluate(`(() => {
  const app = window.__pyramid;
  return {
    health: app.state.game.health,
    showing: app.state.ads.showing,
    calls: window.__adCalls,
  };
})()`);
console.log("rewarded ad", adBefore, adAfter);
if (adBefore.disabled || adBefore.state !== "ready") {
  throw new Error("Кнопка рекламы не активировалась");
}
if (adAfter.health !== 2 || adAfter.calls.show !== 1 || adAfter.showing) {
  throw new Error("Реклама не начислила жизнь");
}
await evaluate(`(() => {
  const app = window.__pyramid;
  app.state.game.health = app.state.game.maxHealth;
  app.state.player.health = app.state.game.health;
  app.state.hudSignature = "";
  app.refreshHud();
})()`);
await sleep(120);

await key("keyDown", "ArrowRight", "ArrowRight", 39);
await sleep(500);
await key("keyUp", "ArrowRight", "ArrowRight", 39);
await sleep(80);
const moved = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { x: p.x, y: p.y, moving: p.isMovingRight() };
})()`);
console.log("moved", moved);
if (moved.x <= start.x + 40) throw new Error("Клавиатурное движение не сработало");

await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  p.x = 300;
  p.y = 596;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  p.fallen = false;
})()`);
await sleep(120);

await tapKey("Space", " ", 32, 90);
await sleep(260);
const jump = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { y: p.y, jumpsUsed: p.jumpsUsed, jumping: p.isJumping() };
})()`);
console.log("jump", jump);
if (jump.jumpsUsed < 1) throw new Error("Прыжок не сработал");

await sleep(180);
await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  p.x = 300;
  p.y = 596;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  p.jumpsUsed = 0;
})()`);
await sleep(120);
await tapKey("Space", " ", 32, 90);
await sleep(110);
await tapKey("Space", " ", 32, 90);
await sleep(320);
const doubleJump = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { y: p.y, jumpsUsed: p.jumpsUsed, jumping: p.isJumping() };
})()`);
console.log("double jump", doubleJump);
if (doubleJump.jumpsUsed < 2) throw new Error("Двойной прыжок не сработал");

const ladder = await evaluate(`(() => {
  const app = window.__pyramid;
  const p = app.state.player;
  const ladder = app.state.game.room.ladders[0];
  p.x = ladder.x + ladder.w / 2 - p.width / 2;
  p.y = 596;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  return { startY: p.y, topY: ladder.y };
})()`);
await sleep(100);
await key("keyDown", "ArrowUp", "ArrowUp", 38);
await sleep(1200);
await key("keyUp", "ArrowUp", "ArrowUp", 38);
await sleep(100);
const climbed = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { y: p.y, climbing: p.isClimbing(), onLadder: p.onLadder };
})()`);
console.log("climbed", ladder, climbed);
if (climbed.y >= ladder.startY - 30 || !climbed.onLadder) {
  throw new Error("Лазание по лестнице не сработало");
}

await evaluate(`(() => {
  const app = window.__pyramid;
  const p = app.state.player;
  app.state.game.health = 2;
  p.health = 2;
  app.state.hudSignature = "";
  app.refreshHud();
  p.x = 1130;
  p.y = 596;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  return { x: p.x, room: app.state.game.currentRoom };
})()`);
await sleep(60);
await tapKey("KeyE", "e", 69, 80);
await sleep(300);
const afterDoor = await evaluate(`(() => {
  const app = window.__pyramid;
  return {
    room: app.state.game.currentRoom,
    hud: document.querySelector('#hud-room-number').textContent,
    playerX: app.state.player.x,
    visited: app.state.game.visitedCount(),
    health: app.state.game.health,
    playerHealth: app.state.player.health,
  };
})()`);
console.log("after door", afterDoor);
if (afterDoor.room !== 2) throw new Error("Переход в следующую комнату не сработал");
if (afterDoor.health !== 2 || afterDoor.playerHealth !== 2) {
  throw new Error("Здоровье восстановилось при переходе в новую комнату");
}

await tapKey("KeyM", "m", 77, 60);
await sleep(250);
const mapOpen = await evaluate(
  "document.querySelector('#map-screen').classList.contains('is-open')",
);
console.log("map open", mapOpen);
if (!mapOpen) throw new Error("Карта не открылась");
await evaluate(
  "document.querySelector('[data-room-id=\"1\"]').click(); document.querySelector('.map-travel').click();",
);
await sleep(350);
const afterTravel = await evaluate(`(() => {
  const app = window.__pyramid;
  return {
    room: app.state.game.currentRoom,
    mapOpen: document.querySelector('#map-screen').classList.contains('is-open'),
    hud: document.querySelector('#hud-room-number').textContent,
  };
})()`);
console.log("after travel", afterTravel);
if (afterTravel.room !== 1 || afterTravel.mapOpen) {
  throw new Error("Возврат по карте не сработал");
}

const beforeReload = await evaluate(`(() => {
  const app = window.__pyramid;
  const g = app.state.game;
  const item = g.room.items.find((entry) => entry.type !== 'key');
  g.collectItem(item.id);
  g.save();
  return { room: g.currentRoom, secrets: g.collectedCount(), item: item.id };
})()`);
console.log("before reload", beforeReload);
await cdp.send("Page.reload", { ignoreCache: true });
await sleep(1800);
const menuMeta = await evaluate(`(() => ({
  continueDisabled: document.querySelector('#menu-continue').disabled,
  meta: document.querySelector('#menu-continue-meta').textContent,
}))()`);
console.log("menu after reload", menuMeta);
if (menuMeta.continueDisabled) throw new Error("Сохранение не найдено после перезагрузки");
await evaluate("document.querySelector('#menu-continue').click()");
await sleep(500);
const afterReload = await evaluate(`(() => {
  const app = window.__pyramid;
  return {
    room: app.state.game.currentRoom,
    secrets: app.state.game.collectedCount(),
    hasItem: app.state.game.inventoryHas(${JSON.stringify(beforeReload.item)}),
    health: app.state.game.health,
    tutorialOpen: document.querySelector('#tutorial-screen').classList.contains('is-open'),
  };
})()`);
console.log("after reload", afterReload);
if (afterReload.secrets !== beforeReload.secrets || !afterReload.hasItem) {
  throw new Error("Инвентарь не восстановился");
}
if (afterReload.health !== 2) {
  throw new Error("Здоровье не восстановилось из сохранения");
}

await cdp.send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
});
await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await sleep(300);
await cdp.send("Page.reload", { ignoreCache: true });
await sleep(1600);
await evaluate("localStorage.clear(); location.reload();");
await sleep(1700);
await evaluate("document.querySelector('#menu-new').click()");
await sleep(250);
await evaluate(
  "document.querySelector('[data-difficulty=\"seeker\"]').click(); document.querySelector('#start-new-game').click();",
);
await sleep(450);
await evaluate("document.querySelector('[data-close=\"tutorial-screen\"]')?.click();");
await sleep(350);

const rects = await evaluate(`(() => {
  const get = (selector) => {
    const r = document.querySelector(selector).getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
  };
  const p = window.__pyramid.state.player;
  return {
    right: get('[data-control="right"]'),
    jump: get('[data-control="jump"]'),
    up: get('[data-control="up"]'),
    playerX: p.x,
    playerY: p.y,
    display: getComputedStyle(document.querySelector('#touch-controls')).display,
  };
})()`);
console.log("touch rects", rects);

await cdp.send("Input.dispatchTouchEvent", {
  type: "touchStart",
  touchPoints: [
    { x: rects.right.x, y: rects.right.y, id: 1, radiusX: 4, radiusY: 4, force: 1 },
    { x: rects.jump.x, y: rects.jump.y, id: 2, radiusX: 4, radiusY: 4, force: 1 },
  ],
});
await sleep(380);
const touchMove = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { x: p.x, y: p.y, jumpsUsed: p.jumpsUsed, right: p.isMovingRight() };
})()`);
console.log("touch simultaneous", touchMove);
if (touchMove.x <= rects.playerX + 20) throw new Error("Сенсорное движение не сработало");
if (touchMove.jumpsUsed < 1) throw new Error("Сенсорный прыжок не сработал");
await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
await sleep(200);
const touchReleased = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { x: p.x, vx: p.vx, moving: p.isMovingRight() };
})()`);
console.log("touch released", touchReleased);
if (touchReleased.moving) throw new Error("Движение не остановилось");

const touchLadder = await evaluate(`(() => {
  const app = window.__pyramid;
  const p = app.state.player;
  const ladder = app.state.game.room.ladders[0];
  p.x = ladder.x + ladder.w / 2 - p.width / 2;
  p.y = 596;
  p.vx = 0;
  p.vy = 0;
  p.onGround = true;
  p.fallen = false;
  return { startY: p.y };
})()`);
await sleep(120);
await cdp.send("Input.dispatchTouchEvent", {
  type: "touchStart",
  touchPoints: [
    { x: rects.up.x, y: rects.up.y, id: 7, radiusX: 4, radiusY: 4, force: 1 },
  ],
});
await sleep(1200);
const touchClimb = await evaluate(`(() => {
  const p = window.__pyramid.state.player;
  return { y: p.y, climbing: p.isClimbing(), onLadder: p.onLadder };
})()`);
await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
console.log("touch climb", touchLadder, touchClimb);
if (touchClimb.y >= touchLadder.startY - 25 || !touchClimb.onLadder) {
  throw new Error("Сенсорное лазание не сработало");
}

const pageChecks = await evaluate(`(() => {
  const touch = document.querySelector('#touch-controls').getBoundingClientRect();
  const stage = document.querySelector('.stage-frame').getBoundingClientRect();
  return {
    scroll: [document.body.scrollWidth, document.body.scrollHeight],
    viewport: [innerWidth, innerHeight],
    touchTop: Math.round(touch.top),
    stageBottom: Math.round(stage.bottom),
    overlaps: touch.top < stage.bottom,
  };
})()`);
console.log("touch layout", pageChecks);
if (pageChecks.overlaps) throw new Error("Сенсорные кнопки перекрывают сцену в портрете");

const mobileAdBefore = await evaluate(`(() => {
  const app = window.__pyramid;
  app.state.game.health = 1;
  app.state.player.health = 1;
  app.state.hudSignature = "";
  app.refreshHud();
  const button = document.querySelector('#ad-reward');
  const rect = button.getBoundingClientRect();
  return {
    health: app.state.game.health,
    disabled: button.disabled,
    state: button.dataset.state,
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
})()`);
await evaluate("document.querySelector('#ad-reward').click()");
await sleep(600);
const mobileAdAfter = await evaluate(`(() => ({
  health: window.__pyramid.state.game.health,
  showing: window.__pyramid.state.ads.showing,
}))()`);
console.log("mobile rewarded ad", mobileAdBefore, mobileAdAfter);
if (mobileAdBefore.disabled || mobileAdBefore.width !== 42) {
  throw new Error("Мобильная кнопка рекламы имеет неверный размер или состояние");
}
if (mobileAdAfter.health !== 2 || mobileAdAfter.showing) {
  throw new Error("Мобильная реклама не начислила жизнь");
}

const exceptions = cdp.events.filter((event) => event.method === "Runtime.exceptionThrown");
const errors = cdp.events.filter(
  (event) =>
    event.method === "Log.entryAdded" &&
    ["error", "warning"].includes(event.params.entry.level),
);
console.log("exceptions", JSON.stringify(exceptions.map((event) => event.params.exceptionDetails.text)));
console.log("errors", JSON.stringify(errors.map((event) => event.params.entry.text)));
if (exceptions.length > 0) throw new Error("В браузере были исключения");
ws.close();
console.log("E2E OK");

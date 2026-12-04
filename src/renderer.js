import { WORLD } from "./content.js";
import { getHazardState } from "./hazards.js";
import { getEnemyState } from "./enemies.js";

const TAU = Math.PI * 2;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function seeded(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawAnkh(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -9, 5, 7, 0, 0, TAU);
  ctx.moveTo(0, -2);
  ctx.lineTo(0, 17);
  ctx.moveTo(-8, 4);
  ctx.lineTo(8, 4);
  ctx.stroke();
  ctx.restore();
}

function drawEye(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(0, -10, 14, 0);
  ctx.quadraticCurveTo(0, 10, -14, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, 8);
  ctx.quadraticCurveTo(-4, 12, 4, 7);
  ctx.stroke();
  ctx.restore();
}

function drawBird(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(-4, -8);
  ctx.lineTo(2, 3);
  ctx.lineTo(9, -6);
  ctx.lineTo(13, 7);
  ctx.stroke();
  ctx.restore();
}

function drawScarab(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = `${color}28`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 15, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 14);
  ctx.moveTo(-11, -4);
  ctx.lineTo(11, -4);
  ctx.stroke();
  for (let side = -1; side <= 1; side += 2) {
    for (let leg = 0; leg < 3; leg += 1) {
      ctx.beginPath();
      ctx.moveTo(side * 8, -6 + leg * 7);
      ctx.lineTo(side * (17 + leg * 2), -10 + leg * 8);
      ctx.lineTo(side * (22 + leg * 2), -5 + leg * 8);
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(0, -18, 6, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawSerpent(ctx, x, y, scale, color, alpha = 1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let index = 0; index <= 32; index += 1) {
    const t = index / 32;
    const px = -70 + t * 140;
    const py = Math.sin(t * Math.PI * 4 + time * 0.6) * 17;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(72, Math.sin(Math.PI * 4 + time * 0.6) * 17, 7, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawLotus(ctx, x, y, scale, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  for (let petal = -2; petal <= 2; petal += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(petal * 13, 0, petal * 5, -19);
    ctx.quadraticCurveTo(petal * 4, 0, 0, 14);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 28);
  ctx.stroke();
  ctx.restore();
}

function drawMoon(ctx, x, y, radius, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `${color}22`;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.76, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = alpha * 0.5;
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * TAU;
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * radius * 1.35,
      y + Math.sin(angle) * radius * 1.35,
      1.2,
      0,
      TAU,
    );
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function drawTorch(ctx, x, y, time, color) {
  const flicker = 0.78 + Math.sin(time * 12 + x) * 0.16;
  const sway = Math.sin(time * 7.3 + x * 0.7) * 2.2;
  ctx.save();

  const glow = ctx.createRadialGradient(x, y - 18, 2, x, y - 18, 78);
  glow.addColorStop(0, "rgba(255, 224, 139, 0.42)");
  glow.addColorStop(0.28, "rgba(255, 154, 63, 0.2)");
  glow.addColorStop(0.68, "rgba(255, 105, 43, 0.08)");
  glow.addColorStop(1, "rgba(255, 96, 35, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 84, y - 108, 168, 170);

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#d8c2a1";
  ctx.lineWidth = 1.2;
  for (let wisp = 0; wisp < 3; wisp += 1) {
    const drift = Math.sin(time * 1.3 + wisp * 1.8 + x) * 8;
    ctx.beginPath();
    ctx.moveTo(x + (wisp - 1) * 3, y - 36);
    ctx.bezierCurveTo(
      x + drift,
      y - 56,
      x - drift * 0.7,
      y - 74,
      x + drift * 0.5,
      y - 94,
    );
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = "#060308";
  ctx.beginPath();
  ctx.ellipse(x, y + 17, 15, 19, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  const plate = ctx.createLinearGradient(x - 10, y + 4, x + 10, y + 26);
  plate.addColorStop(0, "#2a1b17");
  plate.addColorStop(0.38, "#765438");
  plate.addColorStop(0.68, "#3b281e");
  plate.addColorStop(1, "#1c1213");
  ctx.fillStyle = plate;
  ctx.strokeStyle = `${color}cc`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x + 10, y + 11);
  ctx.lineTo(x + 8, y + 23);
  ctx.lineTo(x - 8, y + 25);
  ctx.lineTo(x - 11, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 226, 164, 0.42)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y + 15, 5.2, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = `${color}dd`;
  ctx.beginPath();
  ctx.arc(x, y + 15, 2.1, 0, TAU);
  ctx.fill();

  ctx.fillStyle = `${color}cc`;
  for (let rivet = 0; rivet < 3; rivet += 1) {
    ctx.beginPath();
    ctx.arc(x - 6 + rivet * 6, y + 21, 1, 0, TAU);
    ctx.fill();
  }

  ctx.strokeStyle = "#4b3324";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 16);
  ctx.quadraticCurveTo(x - 11, y + 2, x, y - 13);
  ctx.stroke();
  ctx.strokeStyle = "#b9884e";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 1, y + 14);
  ctx.quadraticCurveTo(x - 10, y + 2, x - 1, y - 12);
  ctx.stroke();

  ctx.strokeStyle = "#2a1b17";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x, y - 22);
  ctx.stroke();
  ctx.strokeStyle = "#8c5a35";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x, y - 22);
  ctx.stroke();
  ctx.strokeStyle = "#d7ad68";
  ctx.lineWidth = 1.2;
  for (let wrap = 0; wrap < 3; wrap += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 3.5, y - 12 - wrap * 3);
    ctx.lineTo(x + 3.5, y - 14 - wrap * 3);
    ctx.stroke();
  }

  const cup = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
  cup.addColorStop(0, "#3b2a1f");
  cup.addColorStop(0.45, "#b78c51");
  cup.addColorStop(1, "#3f2c20");
  ctx.fillStyle = cup;
  ctx.strokeStyle = "#1a1114";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 22);
  ctx.lineTo(x + 9, y - 22);
  ctx.lineTo(x + 6, y - 15);
  ctx.lineTo(x - 6, y - 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const flameHeight = 28 * flicker;
  ctx.save();
  ctx.translate(sway, 0);
  const outerFlame = ctx.createLinearGradient(0, y - 24 - flameHeight, 0, y - 18);
  outerFlame.addColorStop(0, "rgba(255, 249, 198, 0.98)");
  outerFlame.addColorStop(0.34, "rgba(255, 205, 91, 0.96)");
  outerFlame.addColorStop(0.72, "rgba(246, 115, 42, 0.9)");
  outerFlame.addColorStop(1, "rgba(183, 55, 32, 0.45)");
  ctx.fillStyle = outerFlame;
  ctx.shadowColor = "rgba(255, 148, 52, 0.8)";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 20);
  ctx.quadraticCurveTo(x - 15, y - 35, x - 2, y - 23 - flameHeight);
  ctx.quadraticCurveTo(x + 2, y - 34, x + 3, y - 21 - flameHeight * 0.7);
  ctx.quadraticCurveTo(x + 13, y - 34, x + 8, y - 19);
  ctx.quadraticCurveTo(x, y - 13, x - 8, y - 20);
  ctx.closePath();
  ctx.fill();

  const inner = ctx.createLinearGradient(0, y - 18 - flameHeight * 0.7, 0, y - 18);
  inner.addColorStop(0, "#fffef0");
  inner.addColorStop(0.55, "#fff3a9");
  inner.addColorStop(1, "rgba(255, 201, 79, 0.5)");
  ctx.fillStyle = inner;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 19);
  ctx.quadraticCurveTo(x - 7, y - 28, x - 1, y - 19 - flameHeight * 0.55);
  ctx.quadraticCurveTo(x + 4, y - 27, x + 4, y - 18);
  ctx.quadraticCurveTo(x, y - 14, x - 4, y - 19);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#ffd77f";
  for (let ember = 0; ember < 4; ember += 1) {
    const drift = Math.sin(time * 1.6 + ember * 2.1 + x) * 6;
    const rise = (time * 13 + ember * 9) % 32;
    ctx.globalAlpha = 0.75 - ember * 0.13;
    ctx.beginPath();
    ctx.arc(x + drift, y - 26 - rise, 1.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawRoomMotif(ctx, room, accent, light, time = 0) {
  const motif = room.themeIndex % 7;
  const x = 640;
  const y = 250;
  const alpha = 0.11;
  ctx.save();

  if (motif === 0) {
    drawAnkh(ctx, x, y, 6.5, light, alpha);
    drawEye(ctx, x, y - 92, 3.2, accent, alpha * 0.62);
  } else if (motif === 1) {
    drawScarab(ctx, x, y, 4.4, light, alpha);
  } else if (motif === 2) {
    drawSerpent(ctx, x, y, 2.8, accent, alpha, time / 7000);
  } else if (motif === 3) {
    drawEye(ctx, x, y, 4.3, light, alpha);
    drawEye(ctx, x - 155, y + 60, 2.2, accent, alpha * 0.55);
    drawEye(ctx, x + 155, y + 60, 2.2, accent, alpha * 0.55);
  } else if (motif === 4) {
    drawMoon(ctx, x, y, 96, light, alpha);
    drawBird(ctx, x - 150, y + 30, 2.1, accent, alpha * 0.6);
    drawBird(ctx, x + 150, y + 30, 2.1, accent, alpha * 0.6);
  } else if (motif === 5) {
    drawLotus(ctx, x, y, 4.3, accent, alpha);
    drawLotus(ctx, x - 110, y + 80, 2.1, light, alpha * 0.55);
    drawLotus(ctx, x + 110, y + 80, 2.1, light, alpha * 0.55);
  } else {
    drawAnkh(ctx, x - 100, y, 4.2, light, alpha);
    drawScarab(ctx, x + 100, y, 2.5, accent, alpha * 0.8);
  }

  ctx.restore();
}

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    if (!this.ctx) throw new Error("Браузер не поддерживает холст.");
    this.canvas.width = WORLD.width;
    this.canvas.height = WORLD.height;
    this.particles = [];
    this.ambientDust = this.createDust();
    this.shake = 0;
    this.flash = 0;
    this.flashColor = "255,255,255";
    this.time = 0;
  }

  createDust() {
    const random = seeded(991);
    return Array.from({ length: 46 }, () => ({
      x: random() * WORLD.width,
      y: 90 + random() * 500,
      r: 0.5 + random() * 1.7,
      speed: 2 + random() * 8,
      drift: -4 + random() * 8,
      alpha: 0.08 + random() * 0.3,
      phase: random() * TAU,
    }));
  }

  spawnParticles(x, y, options = {}) {
    const count = options.count ?? 18;
    const colors = options.colors ?? ["#f9e2a4", "#e4bd6b", "#fff6d8"];
    const spread = options.spread ?? 150;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * TAU;
      const speed = 30 + Math.random() * spread;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        life: 0.45 + Math.random() * 0.7,
        maxLife: 0.9,
        size: 1.2 + Math.random() * 3.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity: options.gravity ?? 120,
        shape: options.shape ?? "spark",
      });
    }
  }

  spawnDustBurst(x, y, count = 10) {
    for (let index = 0; index < count; index += 1) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 80,
        vy: -20 - Math.random() * 45,
        life: 0.35 + Math.random() * 0.4,
        maxLife: 0.8,
        size: 1.5 + Math.random() * 3,
        color: "rgba(205, 184, 145, 0.55)",
        gravity: 90,
        shape: "dust",
      });
    }
  }

  setShake(amount = 8) {
    this.shake = Math.max(this.shake, amount);
  }

  setFlash(amount = 0.4, color = "255,255,255") {
    this.flash = Math.max(this.flash, amount);
    this.flashColor = color;
  }

  update(dt) {
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 34);
    this.flash = Math.max(0, this.flash - dt * 1.6);

    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(index, 1);
        continue;
      }
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.985;
    }

    for (const mote of this.ambientDust) {
      mote.y -= mote.speed * dt;
      mote.x += mote.drift * dt;
      if (mote.y < 40) {
        mote.y = 620;
        mote.x = Math.random() * WORLD.width;
      }
      if (mote.x < 0) mote.x = WORLD.width;
      if (mote.x > WORLD.width) mote.x = 0;
    }
  }

  render(game, player, options = {}) {
    const ctx = this.ctx;
    const room = game?.room;
    if (!room) return;

    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    this.drawBackground(ctx, room, options);
    this.drawArchitecture(ctx, room, options);
    this.drawChasms(ctx, room, options);
    this.drawFloor(ctx, room);
    this.drawPlatforms(ctx, room);
    this.drawClimbables(ctx, room, options);
    this.drawHazards(ctx, room, options);
    this.drawPuzzle(ctx, game, room);
    this.drawDoors(ctx, game, room, options);
    this.drawEnemies(ctx, room, options);
    this.drawSecretClues(ctx, game, room, player, options);
    this.drawItems(ctx, game, room, player, options);
    if (player) this.drawPlayer(ctx, player, room, options);
    this.drawAmbientDust(ctx, room);
    this.drawParticles(ctx);
    this.drawForeground(ctx, room);
    ctx.restore();

    if (this.flash > 0.001) {
      ctx.save();
      ctx.globalAlpha = this.flash;
      ctx.fillStyle = `rgba(${this.flashColor}, 1)`;
      ctx.fillRect(0, 0, WORLD.width, WORLD.height);
      ctx.restore();
    }
  }

  drawBackground(ctx, room, options) {
    const [bg1, bg2, stone, accent, light] = room.palette;
    const time = this.time;

    const gradient = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    gradient.addColorStop(0, bg1);
    gradient.addColorStop(0.55, bg2);
    gradient.addColorStop(1, bg1);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = `${stone}99`;
    ctx.lineWidth = 1;
    for (let row = 0; row < 10; row += 1) {
      const rowY = 74 + row * 48;
      ctx.beginPath();
      ctx.moveTo(34, rowY);
      ctx.lineTo(WORLD.width - 34, rowY);
      ctx.stroke();
      const offset = row % 2 === 0 ? 0 : 76;
      for (let column = 0; column < 9; column += 1) {
        const columnX = 90 + offset + column * 152;
        ctx.beginPath();
        ctx.moveTo(columnX, rowY);
        ctx.lineTo(columnX, rowY + 48);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.16;
    const randomCracks = seeded(room.id * 311 + 7);
    for (let index = 0; index < 13; index += 1) {
      let crackX = 140 + randomCracks() * 1000;
      let crackY = 100 + randomCracks() * 460;
      ctx.strokeStyle = randomCracks() > 0.5 ? `${light}88` : `${stone}aa`;
      ctx.lineWidth = 0.8 + randomCracks() * 0.9;
      ctx.beginPath();
      ctx.moveTo(crackX, crackY);
      for (let segment = 0; segment < 3; segment += 1) {
        crackX += -8 + randomCracks() * 16;
        crackY += 5 + randomCracks() * 16;
        ctx.lineTo(crackX, crackY);
      }
      ctx.stroke();
    }
    ctx.restore();

    const radial = ctx.createRadialGradient(940, 150, 30, 940, 190, 580);
    radial.addColorStop(0, `${accent}46`);
    radial.addColorStop(0.42, `${stone}18`);
    radial.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const random = seeded(room.id * 173 + 19);
    ctx.save();
    for (let index = 0; index < 54; index += 1) {
      const x = random() * WORLD.width;
      const y = 30 + random() * 480;
      const radius = 0.4 + random() * 1.45;
      const alpha = 0.08 + random() * 0.24;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    const sunX = 950;
    const sunY = 190;
    const sunRadius = 118;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, sunRadius * 2.5);
    sunGlow.addColorStop(0, `${accent}88`);
    sunGlow.addColorStop(0.32, `${accent}2e`);
    sunGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = `${accent}24`;
    ctx.strokeStyle = `${light}55`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 0.24;
    for (let ring = 1; ring <= 3; ring += 1) {
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius + ring * 16, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 0.7, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    const beams = 5;
    for (let index = 0; index < beams; index += 1) {
      const x = 140 + index * 260;
      const beam = ctx.createLinearGradient(x, 0, x + 70, 640);
      beam.addColorStop(0, `${light}12`);
      beam.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 80, 0);
      ctx.lineTo(x + 230, 650);
      ctx.lineTo(x + 110, 650);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const horizon = ctx.createLinearGradient(0, 400, 0, 650);
    horizon.addColorStop(0, "rgba(0,0,0,0)");
    horizon.addColorStop(1, `${bg1}cc`);
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 360, WORLD.width, 290);

    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = `${stone}44`;
    ctx.beginPath();
    ctx.moveTo(0, 610);
    ctx.lineTo(150, 470);
    ctx.lineTo(300, 610);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(860, 610);
    ctx.lineTo(1060, 430);
    ctx.lineTo(1280, 610);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawRoomMotif(ctx, room, accent, light, this.time);

    ctx.save();
    const mist = ctx.createLinearGradient(0, 470, 0, 650);
    mist.addColorStop(0, "rgba(0,0,0,0)");
    mist.addColorStop(0.65, `${stone}18`);
    mist.addColorStop(1, `${bg1}dd`);
    ctx.fillStyle = mist;
    ctx.fillRect(0, 460, WORLD.width, 200);
    ctx.restore();

    const pulse = 0.5 + Math.sin(time * 0.7) * 0.12;
    ctx.save();
    ctx.globalAlpha = pulse * 0.45;
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * (0.94 + Math.sin(time * 0.45) * 0.02), 0, TAU);
    ctx.stroke();
    ctx.restore();

    if (options.preview) {
      const veil = ctx.createLinearGradient(0, 0, 0, WORLD.height);
      veil.addColorStop(0, "rgba(8, 5, 12, 0.12)");
      veil.addColorStop(1, "rgba(8, 5, 12, 0.34)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    }
  }

  drawArchitecture(ctx, room, options) {
    const [, , stone, accent, light] = room.palette;
    const random = seeded(room.id * 97 + 5);

    ctx.save();
    for (let side = 0; side < 2; side += 1) {
      const baseX = side === 0 ? 38 : WORLD.width - 38;
      for (let index = 0; index < 3; index += 1) {
        const x = baseX + (side === 0 ? 1 : -1) * index * 92;
        const y = 80 + index * 12;
        const width = 54 - index * 8;
        const height = 560;
        const columnGradient = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
        columnGradient.addColorStop(0, `${stone}20`);
        columnGradient.addColorStop(0.42, `${stone}55`);
        columnGradient.addColorStop(0.7, `${stone}2c`);
        columnGradient.addColorStop(1, `${stone}10`);
        ctx.fillStyle = columnGradient;
        ctx.fillRect(x - width / 2, y, width, height);
        ctx.strokeStyle = `${accent}18`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - width / 2 + 3, y + 10, width - 6, height - 30);

        ctx.strokeStyle = `${light}2e`;
        for (let band = 0; band < 9; band += 1) {
          const bandY = y + 32 + band * 54;
          ctx.beginPath();
          ctx.moveTo(x - width / 2 + 6, bandY);
          ctx.lineTo(x + width / 2 - 6, bandY);
          ctx.stroke();
        }

        ctx.fillStyle = `${stone}80`;
        ctx.fillRect(x - width / 2 - 7, y - 10, width + 14, 12);
        ctx.fillRect(x - width / 2 - 7, y + height - 8, width + 14, 12);
        ctx.fillStyle = `${accent}44`;
        ctx.fillRect(x - width / 2 - 5, y - 6, width + 10, 1);
      }
    }

    drawTorch(ctx, 150, 292, this.time, accent);
    drawTorch(ctx, WORLD.width - 150, 292, this.time + 1.7, accent);
    drawTorch(ctx, 515, 212, this.time + 0.8, accent);

    ctx.strokeStyle = `${accent}22`;
    ctx.lineWidth = 1;
    for (let index = 0; index < 6; index += 1) {
      const x = 120 + index * 180;
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x + 56, 42);
      ctx.lineTo(x + 56, 96);
      ctx.stroke();
      drawAnkh(ctx, x + 28, 62, 0.72, `${light}3d`, 0.7);
    }

    const bandY = 590;
    ctx.globalAlpha = 0.12;
    for (let index = 0; index < 9; index += 1) {
      const x = 115 + index * 125;
      if (index % 3 === 0) drawEye(ctx, x, bandY, 0.8, light, 0.3);
      else if (index % 3 === 1) drawBird(ctx, x, bandY, 0.8, light, 0.3);
      else drawAnkh(ctx, x, bandY, 0.85, light, 0.3);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = `${bgFor(room)}cc`;
    ctx.fillRect(0, 0, WORLD.width, 30);
    ctx.strokeStyle = `${accent}22`;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(WORLD.width, 30);
    ctx.stroke();

    ctx.restore();
  }

  drawChasms(ctx, room, options) {
    const [, , stone, accent, light] = room.palette;
    const time = options.hazardTime ?? this.time;
    for (const chasm of room.chasms) {
      const x = chasm.x;
      const w = chasm.w;
      const top = WORLD.floorY - 8;

      const depth = ctx.createLinearGradient(0, top, 0, WORLD.height);
      depth.addColorStop(0, "rgba(0, 0, 0, 0.96)");
      depth.addColorStop(0.18, "#020104");
      depth.addColorStop(0.72, "#050208");
      depth.addColorStop(1, "#0d0712");
      ctx.fillStyle = depth;
      ctx.fillRect(x - 2, top, w + 4, WORLD.height - top);

      const abyss = ctx.createRadialGradient(
        x + w / 2,
        WORLD.height - 2,
        2,
        x + w / 2,
        WORLD.height - 2,
        w * 0.75,
      );
      abyss.addColorStop(0, `${accent}44`);
      abyss.addColorStop(0.4, `${stone}18`);
      abyss.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = abyss;
      ctx.fillRect(x - 16, top, w + 32, WORLD.height - top);

      ctx.save();
      const leftWall = ctx.createLinearGradient(x, 0, x + 22, 0);
      leftWall.addColorStop(0, "rgba(4, 2, 6, 0.98)");
      leftWall.addColorStop(0.6, `${stone}33`);
      leftWall.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = leftWall;
      ctx.fillRect(x, top, 22, WORLD.height - top);

      const rightWall = ctx.createLinearGradient(x + w, 0, x + w - 22, 0);
      rightWall.addColorStop(0, "rgba(4, 2, 6, 0.98)");
      rightWall.addColorStop(0.6, `${stone}33`);
      rightWall.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rightWall;
      ctx.fillRect(x + w - 22, top, 22, WORLD.height - top);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = `${accent}88`;
      ctx.lineWidth = 1;
      for (let ledge = 0; ledge < 4; ledge += 1) {
        const ledgeY = top + 18 + ledge * 17;
        const inset = 5 + ledge * 3;
        ctx.beginPath();
        ctx.moveTo(x + inset, ledgeY);
        ctx.lineTo(x + w * 0.42, ledgeY + 2);
        ctx.moveTo(x + w - inset, ledgeY + 4);
        ctx.lineTo(x + w * 0.6, ledgeY + 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "rgba(12, 8, 15, 0.98)";
      ctx.strokeStyle = `${light}bb`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - 8, WORLD.floorY + 1);
      ctx.lineTo(x + 2, top + 2);
      ctx.lineTo(x + 10, top + 7);
      ctx.lineTo(x + 18, WORLD.floorY - 5);
      ctx.lineTo(x + 26, WORLD.floorY + 3);
      ctx.lineTo(x + 12, WORLD.floorY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + w + 8, WORLD.floorY + 1);
      ctx.lineTo(x + w - 2, top + 2);
      ctx.lineTo(x + w - 10, top + 7);
      ctx.lineTo(x + w - 18, WORLD.floorY - 5);
      ctx.lineTo(x + w - 26, WORLD.floorY + 3);
      ctx.lineTo(x + w - 12, WORLD.floorY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = "rgba(255, 238, 184, 0.92)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 10, WORLD.floorY);
      ctx.lineTo(x + 4, WORLD.floorY - 2);
      ctx.moveTo(x + w + 10, WORLD.floorY);
      ctx.lineTo(x + w - 4, WORLD.floorY - 2);
      ctx.stroke();

      ctx.strokeStyle = `${accent}aa`;
      ctx.lineWidth = 1;
      for (let crack = 0; crack < 3; crack += 1) {
        ctx.beginPath();
        ctx.moveTo(x - 5, WORLD.floorY + 2 + crack * 3);
        ctx.lineTo(x - 24 - crack * 8, WORLD.floorY + 8 + crack * 4);
        ctx.moveTo(x + w + 5, WORLD.floorY + 2 + crack * 3);
        ctx.lineTo(x + w + 24 + crack * 8, WORLD.floorY + 8 + crack * 4);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = `${light}99`;
      ctx.lineWidth = 1;
      for (let mote = 0; mote < 7; mote += 1) {
        const px = x + 10 + ((mote * 29 + 11) % Math.max(22, w - 20));
        const py = top + 22 + ((mote * 41 + Math.floor(time * 14)) % 64);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 2, py + 9);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.18 + Math.sin(time * 1.5 + x) * 0.03;
      ctx.strokeStyle = "#cf626c";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + w / 2, WORLD.floorY + 36, Math.max(8, w * 0.2), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawFloor(ctx, room) {
    const [, , stone, accent, light] = room.palette;
    const y = WORLD.floorY;
    const sections = room.floors ?? [
      { x: 0, y, w: WORLD.width, h: WORLD.floorHeight },
    ];

    for (const section of sections) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(section.x, y, section.w, WORLD.floorHeight);
      ctx.clip();

      const floorGradient = ctx.createLinearGradient(0, y, 0, WORLD.height);
      floorGradient.addColorStop(0, "#332a30");
      floorGradient.addColorStop(0.18, "#221b22");
      floorGradient.addColorStop(1, "#0d090f");
      ctx.fillStyle = floorGradient;
      ctx.fillRect(section.x, y, section.w, WORLD.floorHeight);

      ctx.fillStyle = `${stone}88`;
      ctx.fillRect(section.x, y, section.w, 4);
      ctx.fillStyle = `${light}55`;
      ctx.fillRect(section.x, y, section.w, 1);

      ctx.strokeStyle = `${accent}2e`;
      ctx.lineWidth = 1;
      for (let x = section.x; x <= section.x + section.w; x += 82) {
        ctx.beginPath();
        ctx.moveTo(x, y + 5);
        ctx.lineTo(x - 12, WORLD.height);
        ctx.stroke();
      }
      ctx.strokeStyle = `${stone}55`;
      for (let x = section.x; x < section.x + section.w; x += 164) {
        const h = 30 + ((x / 82) % 3) * 15;
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x + 58, y + h + 2);
        ctx.lineTo(x + 72, WORLD.height);
        ctx.stroke();
      }

      ctx.globalAlpha = 0.3;
      for (let x = section.x + 24; x < section.x + section.w - 30; x += 150) {
        ctx.fillStyle = `${stone}77`;
        ctx.fillRect(x, y + 9, 52, 3);
        ctx.fillStyle = `${accent}3d`;
        ctx.fillRect(x + 10, y + 17, 26, 1);
      }
      ctx.restore();

      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.fillRect(section.x, y - 5, section.w, 5);
      ctx.fillStyle = `${stone}99`;
      ctx.fillRect(section.x, y - 2, 8, 4);
      ctx.fillRect(section.x + section.w - 8, y - 2, 8, 4);
    }
  }

  drawClimbables(ctx, room, options) {
    const [bg1, , stone, accent, light] = room.palette;
    const time = options.hazardTime ?? this.time;

    for (const ladder of room.ladders) {
      const x = ladder.x;
      const y = ladder.y;
      const h = ladder.h;
      const width = ladder.w;

      ctx.save();
      const shadow = ctx.createLinearGradient(x - 8, 0, x + width + 8, 0);
      shadow.addColorStop(0, "rgba(0,0,0,0)");
      shadow.addColorStop(0.5, "rgba(0,0,0,0.24)");
      shadow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = shadow;
      ctx.fillRect(x - 10, y, width + 20, h);

      ctx.strokeStyle = "#6f4d2e";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const railX of [x + 5, x + width - 5]) {
        ctx.beginPath();
        ctx.moveTo(railX, y);
        ctx.lineTo(railX, y + h);
        ctx.stroke();
      }

      ctx.strokeStyle = "#a77a46";
      ctx.lineWidth = 2.2;
      for (let rungY = y + 14; rungY < y + h - 8; rungY += 19) {
        ctx.beginPath();
        ctx.moveTo(x + 4, rungY);
        ctx.lineTo(x + width - 4, rungY);
        ctx.stroke();
        ctx.strokeStyle = `${light}35`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x + 5, rungY - 1);
        ctx.lineTo(x + width - 5, rungY - 1);
        ctx.stroke();
        ctx.strokeStyle = "#a77a46";
        ctx.lineWidth = 2.2;
      }

      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + 2, 8, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    for (const rope of room.ropes) {
      const centerX = rope.x + rope.w / 2;
      const y = rope.y;
      const h = rope.h;
      const sway = Math.sin(time * 1.1 + rope.x * 0.01) * 2.4;

      ctx.save();
      ctx.strokeStyle = "#8c653c";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(centerX, y);
      ctx.bezierCurveTo(
        centerX + sway,
        y + h * 0.28,
        centerX - sway,
        y + h * 0.68,
        centerX,
        y + h,
      );
      ctx.stroke();

      ctx.strokeStyle = "#c49a61";
      ctx.lineWidth = 1.5;
      for (let knot = 18; knot < h; knot += 22) {
        const t = knot / h;
        const knotX = centerX + sway * Math.sin(t * Math.PI);
        ctx.beginPath();
        ctx.arc(knotX, y + knot, 3.2, 0, TAU);
        ctx.stroke();
      }

      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(centerX, y + 2, 9, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawSecretClues(ctx, game, room, player, options) {
    const [, , stone, accent, light] = room.palette;
    const time = options.hazardTime ?? this.time;
    const playerX = player ? player.x + player.width / 2 : null;
    const playerY = player ? player.y + player.height / 2 : null;

    for (const item of room.items) {
      if (item.conceal !== "wall" || !item.revealZone) continue;
      if (game.isSecretRevealed(room.id, item.id) || game.isCollected(item.id)) continue;
      const zone = item.revealZone;
      const cx = zone.x + zone.w / 2;
      const cy = zone.y + zone.h / 2;
      const near =
        playerX === null
          ? 0.35
          : Math.max(
              0,
              Math.min(1, 1 - Math.hypot(playerX - cx, playerY - cy) / 230),
            );
      const alpha = 0.06 + near * 0.56;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = `${light}aa`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 28);
      ctx.lineTo(cx - 7, cy - 11);
      ctx.lineTo(cx - 13, cy + 4);
      ctx.lineTo(cx + 2, cy + 17);
      ctx.lineTo(cx - 2, cy + 35);
      ctx.moveTo(cx - 7, cy - 11);
      ctx.lineTo(cx + 17, cy - 15);
      ctx.lineTo(cx + 25, cy + 2);
      ctx.moveTo(cx + 2, cy + 17);
      ctx.lineTo(cx + 22, cy + 20);
      ctx.stroke();

      const runeGlow = 0.35 + Math.sin(time * 2 + item.x) * 0.18 + near * 0.3;
      ctx.globalAlpha = Math.min(0.9, runeGlow);
      ctx.strokeStyle = `${accent}dd`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, TAU);
      ctx.stroke();
      drawEye(ctx, cx, cy, 0.46, accent, 0.9);

      if (near > 0.25) {
        ctx.globalAlpha = near * 0.8;
        ctx.fillStyle = light;
        for (let index = 0; index < 3; index += 1) {
          const angle = time * 0.8 + (index / 3) * TAU;
          const radius = 24 + Math.sin(time * 2 + index) * 3;
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(angle) * radius,
            cy + Math.sin(angle) * radius * 0.7,
            1.5,
            0,
            TAU,
          );
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawPlatforms(ctx, room) {
    const [, , stone, accent, light] = room.palette;
    for (const platform of room.platforms) {
      if (platform.kind === "floor") continue;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 7;
      const gradient = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.h);
      gradient.addColorStop(0, "#6a5b4c");
      gradient.addColorStop(0.18, "#493f3c");
      gradient.addColorStop(1, "#211c22");
      ctx.fillStyle = gradient;
      roundedRect(ctx, platform.x, platform.y, platform.w, platform.h, 4);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = `${light}88`;
      ctx.fillRect(platform.x + 4, platform.y, platform.w - 8, 1.5);
      ctx.fillStyle = `${accent}4d`;
      ctx.fillRect(platform.x + 6, platform.y + platform.h - 3, platform.w - 12, 1);

      ctx.strokeStyle = `${stone}55`;
      ctx.lineWidth = 1;
      ctx.strokeRect(platform.x + 2, platform.y + 4, platform.w - 4, platform.h - 8);

      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = `${accent}3a`;
      for (let x = platform.x + 20; x < platform.x + platform.w - 14; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, platform.y + 5);
        ctx.lineTo(x + 7, platform.y + 11);
        ctx.lineTo(x + 3, platform.y + platform.h - 5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = `${accent}40`;
      ctx.beginPath();
      ctx.moveTo(platform.x + 12, platform.y + platform.h + 1);
      ctx.lineTo(platform.x + 24, platform.y + platform.h + 1);
      ctx.lineTo(platform.x + 17, platform.y + platform.h + 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawHazards(ctx, room, options) {
    const time = options.hazardTime ?? this.time * (options.hazardSpeed ?? 1);
    for (const hazard of room.hazards) {
      const state = getHazardState(hazard, time);
      if (hazard.kind === "lava") this.drawLavaHazard(ctx, hazard, time);
      else if (hazard.kind === "spikes") this.drawSpikeHazard(ctx, hazard);
      else if (hazard.kind === "flame") this.drawFlameHazard(ctx, hazard, state, time);
      else if (hazard.kind === "blade") this.drawMaceHazard(ctx, hazard, state);
      else if (hazard.kind === "sandstorm") {
        this.drawSandstormHazard(ctx, hazard, state, time);
      } else if (hazard.kind === "fallingStone") {
        this.drawFallingStoneHazard(ctx, hazard, state, time);
      }
    }
  }

  drawLavaHazard(ctx, hazard, time) {
    const width = hazard.w;
    const surface = hazard.y - 4;
    const depth = hazard.h + 16;
    const left = hazard.x;
    const right = hazard.x + width;

    ctx.save();
    const glow = ctx.createRadialGradient(
      hazard.x + width / 2,
      surface + 4,
      6,
      hazard.x + width / 2,
      surface + 4,
      width * 0.72,
    );
    glow.addColorStop(0, "rgba(255, 214, 108, 0.5)");
    glow.addColorStop(0.35, "rgba(255, 116, 42, 0.24)");
    glow.addColorStop(1, "rgba(255, 85, 30, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(left - width * 0.3, surface - 55, width * 1.6, 110);

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = "#e46b2c";
    ctx.lineWidth = 1.3;
    for (let crack = 0; crack < 5; crack += 1) {
      const startX = left + 18 + crack * ((width - 36) / 4);
      ctx.beginPath();
      ctx.moveTo(startX, surface + 2);
      ctx.lineTo(startX - 8 + crack * 3, surface + 10);
      ctx.lineTo(startX + 2, surface + 15);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(left + 8, surface);
    for (let step = 1; step <= 8; step += 1) {
      const x = left + 8 + ((width - 16) * step) / 8;
      const y = surface + Math.sin(step * 1.35 + time * 3.2) * 2.8;
      ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(right + 3, surface + depth * 0.28, right - 7, surface + depth);
    for (let step = 5; step >= 0; step -= 1) {
      const x = left + 8 + ((width - 16) * step) / 5;
      const y = surface + depth + Math.sin(step * 1.7 + time * 2) * 2;
      ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(left - 3, surface + depth * 0.42, left + 8, surface);
    ctx.closePath();
    ctx.fillStyle = "rgba(53, 14, 12, 0.9)";
    ctx.strokeStyle = "rgba(28, 12, 12, 0.98)";
    ctx.lineWidth = 8;
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 172, 73, 0.44)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.save();
    ctx.clip();

    const lava = ctx.createLinearGradient(0, surface, 0, surface + depth);
    lava.addColorStop(0, "#ffe88d");
    lava.addColorStop(0.22, "#ffc34e");
    lava.addColorStop(0.52, "#f4772d");
    lava.addColorStop(0.8, "#b72f20");
    lava.addColorStop(1, "#5e1118");
    ctx.fillStyle = lava;
    ctx.fillRect(left, surface - 3, width, depth + 6);

    ctx.globalAlpha = 0.35;
    for (let band = 0; band < 4; band += 1) {
      ctx.strokeStyle = band % 2 === 0 ? "#fff0a6" : "#ff9b3e";
      ctx.lineWidth = 2 + band * 0.4;
      ctx.beginPath();
      for (let step = 0; step <= 14; step += 1) {
        const x = left + (width * step) / 14;
        const y =
          surface +
          2 +
          band * 4 +
          Math.sin(step * 0.9 + time * (1.8 + band * 0.2) + band) * 2;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.strokeStyle = "#fff8c8";
    ctx.lineWidth = 2.6;
    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let step = 0; step <= 16; step += 1) {
      const x = left + 12 + ((width - 24) * step) / 16;
      const y =
        surface +
        2.5 +
        Math.sin(step * 1.05 + time * 2.4) * 2.2 +
        Math.sin(step * 0.4 + time * 1.1) * 1.2;
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    const crusts = [
      [0.08, 0.18, 0.24, 0.12],
      [0.42, 0.1, 0.32, 0.1],
      [0.68, 0.26, 0.24, 0.12],
      [0.2, 0.5, 0.3, 0.1],
    ];
    for (const [u, v, cw, ch] of crusts) {
      const cx = left + width * u;
      const cy = surface + depth * v;
      ctx.fillStyle = "rgba(69, 25, 20, 0.8)";
      ctx.strokeStyle = "rgba(245, 139, 54, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + cw * width * 0.4, cy - ch * depth * 0.4);
      ctx.lineTo(cx + cw * width, cy);
      ctx.lineTo(cx + cw * width * 0.7, cy + ch * depth);
      ctx.lineTo(cx + cw * width * 0.1, cy + ch * depth * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    for (let index = 0; index < 9; index += 1) {
      const phase = time * 2.2 + index * 1.9;
      const bubbleX = left + 12 + ((index * 37 + Math.sin(phase) * 12) % Math.max(20, width - 24));
      const bubbleY = surface + 4 + ((index * 7 + Math.cos(phase) * 4) % 12);
      const radius = 1.4 + (index % 3) * 0.8 + Math.sin(phase * 2) * 0.4;
      ctx.strokeStyle = "rgba(255, 238, 159, 0.85)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bubbleX, bubbleY, radius, 0, TAU);
      ctx.stroke();
      if (index % 3 === 0) {
        ctx.fillStyle = "rgba(255, 250, 193, 0.8)";
        ctx.beginPath();
        ctx.arc(bubbleX - 0.5, bubbleY - 1, radius * 0.35, 0, TAU);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 0.5;
    for (let splash = 0; splash < 3; splash += 1) {
      const phase = time * 1.7 + splash * 2.4;
      const sx = left + width * (0.28 + splash * 0.22);
      const sy = surface + 2;
      const radius = 4 + ((Math.sin(phase) + 1) / 2) * 9;
      ctx.strokeStyle = "#ffe79b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sx, sy, radius, radius * 0.32, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "#2a1714";
    ctx.strokeStyle = "rgba(122, 62, 40, 0.8)";
    ctx.lineWidth = 1.2;
    for (const [u, rw, rh] of [
      [0.04, 0.15, 8],
      [0.3, 0.11, 7],
      [0.58, 0.14, 9],
      [0.85, 0.13, 7],
    ]) {
      const rx = left + width * u;
      ctx.beginPath();
      ctx.moveTo(rx, surface + 1);
      ctx.lineTo(rx + width * rw * 0.35, surface - rh);
      ctx.lineTo(rx + width * rw, surface + 1);
      ctx.lineTo(rx + width * rw * 0.6, surface + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    for (let flame = 0; flame < 3; flame += 1) {
      const fx = left + width * (0.2 + flame * 0.3);
      const height = 7 + Math.sin(time * 4 + flame * 2.1) * 3;
      const fire = ctx.createLinearGradient(0, surface - height, 0, surface);
      fire.addColorStop(0, "rgba(255, 244, 176, 0.9)");
      fire.addColorStop(0.55, "rgba(255, 154, 48, 0.8)");
      fire.addColorStop(1, "rgba(191, 43, 25, 0.2)");
      ctx.fillStyle = fire;
      ctx.beginPath();
      ctx.moveTo(fx - 3, surface);
      ctx.quadraticCurveTo(fx - 5, surface - height * 0.6, fx, surface - height);
      ctx.quadraticCurveTo(fx + 5, surface - height * 0.5, fx + 3, surface);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#d3c1ab";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (let plume = 0; plume < 4; plume += 1) {
      const baseX = left + 20 + plume * ((width - 40) / 3);
      const drift = Math.sin(time * 0.7 + plume * 1.4) * 14;
      ctx.beginPath();
      ctx.moveTo(baseX, surface - 6);
      ctx.bezierCurveTo(
        baseX + drift,
        surface - 28,
        baseX - drift * 0.7,
        surface - 52,
        baseX + drift * 0.6,
        surface - 76,
      );
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = "#ffbc5c";
    ctx.lineWidth = 1.4;
    for (let wisp = 0; wisp < 7; wisp += 1) {
      const baseX = left + 14 + wisp * ((width - 28) / 6);
      const drift = Math.sin(time * 1.2 + wisp) * 12;
      ctx.beginPath();
      ctx.moveTo(baseX, surface - 4);
      ctx.bezierCurveTo(
        baseX + drift,
        surface - 24,
        baseX - drift * 0.6,
        surface - 42,
        baseX + drift * 0.4,
        surface - 62,
      );
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#ffd36b";
    for (let ember = 0; ember < 7; ember += 1) {
      const x = left + 14 + ember * (width / 8);
      const y = surface - 8 - ((time * 18 + ember * 11) % 34);
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  drawSpikeHazard(ctx, hazard) {
    const spikeCount = Math.max(3, Math.floor(hazard.w / 19));
    const baseY = hazard.y + hazard.h;
    ctx.save();

    ctx.fillStyle = "rgba(18, 13, 18, 0.85)";
    roundedRect(ctx, hazard.x - 2, baseY - 5, hazard.w + 4, 7, 2);
    ctx.fill();

    for (let index = 0; index < spikeCount; index += 1) {
      const x = hazard.x + index * (hazard.w / spikeCount);
      const width = hazard.w / spikeCount;
      const tipY = hazard.y - 20 - (index % 2) * 2;
      const centerX = x + width / 2;
      const gradient = ctx.createLinearGradient(centerX, tipY, centerX, baseY);
      gradient.addColorStop(0, "#fffef9");
      gradient.addColorStop(0.38, "#f4f1e7");
      gradient.addColorStop(0.72, "#c7c3b9");
      gradient.addColorStop(1, "#79756f");

      ctx.save();
      ctx.shadowColor = "rgba(255, 255, 250, 0.5)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = gradient;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(centerX, tipY);
      ctx.lineTo(x + width, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(centerX - width * 0.08, tipY + 4);
      ctx.lineTo(centerX - width * 0.23, baseY - 7);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(centerX, tipY + 2.5, 1.1, 0, TAU);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 247, 224, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hazard.x, baseY + 2);
    ctx.lineTo(hazard.x + hazard.w, baseY + 2);
    ctx.stroke();
    ctx.restore();
  }

  drawFlameHazard(ctx, hazard, state, time) {
    const cx = hazard.x + hazard.w / 2;
    const baseY = hazard.y + hazard.h;

    ctx.save();
    ctx.fillStyle = "#3d3029";
    ctx.strokeStyle = "rgba(228, 189, 107, 0.36)";
    ctx.lineWidth = 1.3;
    roundedRect(ctx, cx - 18, baseY - 18, 36, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1a1214";
    ctx.fillRect(cx - 8, baseY - 20, 16, 4);

    ctx.save();
    ctx.globalAlpha = state.active ? 0.55 : 0.28;
    ctx.strokeStyle = "rgba(207, 98, 108, 0.8)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, baseY + 3, 26, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY + 3);
    ctx.lineTo(cx + 18, baseY + 3);
    ctx.moveTo(cx, baseY - 16);
    ctx.lineTo(cx, baseY + 18);
    ctx.stroke();
    ctx.restore();

    if (state.active) {
      const glow = ctx.createRadialGradient(cx, baseY - 36, 3, cx, baseY - 36, 74);
      glow.addColorStop(0, "rgba(255, 209, 104, 0.46)");
      glow.addColorStop(1, "rgba(255, 100, 35, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 80, baseY - 120, 160, 160);

      const flameHeight = hazard.h * (0.82 + Math.sin(time * 8) * 0.06);
      const flame = ctx.createLinearGradient(0, baseY, 0, baseY - flameHeight);
      flame.addColorStop(0, "#fff2b0");
      flame.addColorStop(0.3, "#ffc34f");
      flame.addColorStop(0.7, "#f2722d");
      flame.addColorStop(1, "rgba(192, 50, 26, 0)");
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(cx - hazard.w * 0.5, baseY);
      ctx.bezierCurveTo(
        cx - hazard.w * 0.6,
        baseY - flameHeight * 0.45,
        cx - 5,
        baseY - flameHeight * 0.66,
        cx + Math.sin(time * 9) * 5,
        baseY - flameHeight,
      );
      ctx.bezierCurveTo(
        cx + 13,
        baseY - flameHeight * 0.6,
        cx + hazard.w * 0.55,
        baseY - flameHeight * 0.4,
        cx + hazard.w * 0.5,
        baseY,
      );
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255, 250, 207, 0.86)";
      ctx.beginPath();
      ctx.ellipse(cx, baseY - flameHeight * 0.24, 4, 12, 0, 0, TAU);
      ctx.fill();
    } else {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "rgba(255, 141, 65, 0.5)";
      for (let index = 0; index < 3; index += 1) {
        const emberX = cx - 6 + index * 6 + Math.sin(time * 5 + index) * 3;
        ctx.beginPath();
        ctx.arc(emberX, baseY - 22 - index * 5, 1.2, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = "#ffcf79";
      ctx.beginPath();
      ctx.arc(cx, baseY - 18, 22, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMaceHazard(ctx, hazard, state) {
    const chainAngle = Math.atan2(
      state.bladeY - state.pivotY,
      state.bladeX - state.pivotX,
    );
    ctx.save();

    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = "#d9bd7a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const trailAngle = state.angle;
    for (let step = 0; step <= 12; step += 1) {
      const offset = -0.16 + (step / 12) * 0.32;
      const x = state.pivotX + Math.sin(trailAngle + offset) * hazard.length;
      const y = state.pivotY + Math.cos(trailAngle + offset) * hazard.length;
      if (step === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(118, 102, 81, 0.95)";
    ctx.lineWidth = 1.4;
    for (let link = 0; link < 16; link += 1) {
      const t = (link + 0.5) / 16;
      const x = state.pivotX + (state.bladeX - state.pivotX) * t;
      const y = state.pivotY + (state.bladeY - state.pivotY) * t;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(chainAngle + (link % 2 === 0 ? 0 : Math.PI / 2));
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.4, 2.2, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(218, 191, 130, 0.6)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, -0.5, 3.8, 1.5, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "rgba(118, 102, 81, 0.95)";
      ctx.lineWidth = 1.4;
    }

    ctx.fillStyle = "#40382f";
    ctx.strokeStyle = "#e4c782";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.pivotX, state.pivotY, 12, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#171216";
    ctx.beginPath();
    ctx.arc(state.pivotX, state.pivotY, 5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 228, 160, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(state.pivotX, state.pivotY, 8, -2.4, -0.9);
    ctx.stroke();

    ctx.translate(state.bladeX, state.bladeY);
    ctx.rotate(state.angle * 0.65 + Math.PI / 8);

    const radius = Math.min(hazard.w, hazard.h) * 0.34;
    ctx.strokeStyle = "rgba(230, 199, 132, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -radius - 7, 4, 0, TAU);
    ctx.stroke();

    ctx.fillStyle = "#5d6068";
    ctx.strokeStyle = "#15141a";
    ctx.lineWidth = 2;
    const spikes = 10;
    for (let spike = 0; spike < spikes; spike += 1) {
      const angle = (spike / spikes) * TAU;
      const inner = radius - 1;
      const outer = radius + 11;
      const left = angle - 0.18;
      const right = angle + 0.18;
      const spikeGradient = ctx.createLinearGradient(
        Math.cos(angle) * inner,
        Math.sin(angle) * inner,
        Math.cos(angle) * outer,
        Math.sin(angle) * outer,
      );
      spikeGradient.addColorStop(0, "#3a3b42");
      spikeGradient.addColorStop(0.55, "#b8b9bd");
      spikeGradient.addColorStop(1, "#f2e8cf");
      ctx.fillStyle = spikeGradient;
      ctx.beginPath();
      ctx.moveTo(Math.cos(left) * inner, Math.sin(left) * inner);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      ctx.lineTo(Math.cos(right) * inner, Math.sin(right) * inner);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    const ball = ctx.createRadialGradient(-5, -6, 2, 0, 0, radius + 4);
    ball.addColorStop(0, "#aeb0b5");
    ball.addColorStop(0.3, "#65676e");
    ball.addColorStop(0.7, "#32333a");
    ball.addColorStop(1, "#121216");
    ctx.fillStyle = ball;
    ctx.strokeStyle = "#0d0c10";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 2, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(231, 223, 198, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-1, -1, radius - 3, Math.PI * 0.9, Math.PI * 1.65);
    ctx.stroke();

    ctx.strokeStyle = "#1c1b20";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-radius + 4, 0);
    ctx.lineTo(radius - 4, 0);
    ctx.stroke();

    ctx.fillStyle = "#d8c38a";
    for (let rivet = 0; rivet < 5; rivet += 1) {
      const angle = -0.8 + rivet * 0.4;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * (radius - 1), Math.sin(angle) * (radius - 1), 1.4, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  drawSandstormHazard(ctx, hazard, state, time) {
    const width = state.bounds.w;
    const height = state.bounds.h;
    const cx = state.bounds.x + width / 2;
    const cy = state.bounds.y + height / 2;
    const spin = time * 3.5;

    ctx.save();
    const cloud = ctx.createRadialGradient(cx, cy, 4, cx, cy, height * 0.72);
    cloud.addColorStop(0, "rgba(235, 205, 142, 0.32)");
    cloud.addColorStop(0.4, "rgba(181, 151, 98, 0.2)");
    cloud.addColorStop(1, "rgba(120, 94, 57, 0)");
    ctx.fillStyle = cloud;
    ctx.fillRect(cx - width, cy - height, width * 2, height * 2);

    for (let ring = 0; ring < 8; ring += 1) {
      const radiusX = 16 + ring * 8;
      const radiusY = 34 + ring * 11;
      ctx.globalAlpha = 0.32 - ring * 0.022;
      ctx.strokeStyle = ring % 2 === 0 ? "#e7ca8e" : "#8fd0c4";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radiusX, radiusY, spin + ring * 0.45, 0.05, Math.PI * 1.62);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.82;
    for (let index = 0; index < 26; index += 1) {
      const angle = spin * (0.7 + index * 0.015) + index * 1.7;
      const radiusX = 14 + (index % 6) * 8;
      const radiusY = 30 + (index % 7) * 11;
      const px = cx + Math.cos(angle) * radiusX;
      const py = cy + Math.sin(angle * 1.2) * radiusY;
      ctx.fillStyle = index % 3 === 0 ? "#ffe6b0" : index % 3 === 1 ? "#c3a66f" : "#9dd3c6";
      ctx.beginPath();
      ctx.arc(px, py, 1 + (index % 3) * 0.6, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#f3d99d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + height * 0.38);
    ctx.quadraticCurveTo(cx - 50, cy + 5, cx - 5, cy - 20);
    ctx.quadraticCurveTo(cx + 60, cy - 40, cx + 18, cy + height * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  drawFallingStoneHazard(ctx, hazard, state, time) {
    const bounds = state.bounds;
    const cx = bounds.x + bounds.w / 2;
    const floorY = hazard.floorY ?? 650;

    ctx.save();
    const trail = ctx.createLinearGradient(0, 84, 0, bounds.y);
    trail.addColorStop(0, "rgba(207, 98, 108, 0)");
    trail.addColorStop(0.6, "rgba(207, 98, 108, 0.12)");
    trail.addColorStop(1, "rgba(207, 98, 108, 0.3)");
    ctx.fillStyle = trail;
    ctx.fillRect(cx - 8, 84, 16, Math.max(0, bounds.y - 84));

    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#c9b28a";
    for (let index = 0; index < 7; index += 1) {
      const py = 100 + ((index * 53 + Math.floor(time * 34)) % Math.max(60, bounds.y - 80));
      ctx.beginPath();
      ctx.arc(cx - 16 + (index % 3) * 16, py, 1.5 + (index % 2), 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#050307";
    ctx.beginPath();
    ctx.ellipse(cx, floorY + 2, 30, 6, 0, 0, TAU);
    ctx.fill();

    ctx.globalAlpha = 0.48;
    ctx.strokeStyle = "#e5ad6d";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, floorY - 3, 25 + Math.sin(time * 2) * 2, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 18, floorY - 3);
    ctx.lineTo(cx + 18, floorY - 3);
    ctx.moveTo(cx, floorY - 22);
    ctx.lineTo(cx, floorY + 15);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, bounds.y + bounds.h / 2);
    ctx.rotate(Math.sin(time * 1.4) * 0.08);
    const stone = ctx.createLinearGradient(-28, -28, 28, 28);
    stone.addColorStop(0, "#8c7d6b");
    stone.addColorStop(0.5, "#5e5148");
    stone.addColorStop(1, "#2e2828");
    ctx.fillStyle = stone;
    ctx.strokeStyle = "#b9a17b";
    ctx.lineWidth = 1.3;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-27, -18);
    ctx.lineTo(-9, -29);
    ctx.lineTo(21, -22);
    ctx.lineTo(29, 3);
    ctx.lineTo(15, 27);
    ctx.lineTo(-18, 25);
    ctx.lineTo(-29, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(32, 25, 24, 0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-12, -19);
    ctx.lineTo(-2, -8);
    ctx.lineTo(-7, 5);
    ctx.lineTo(5, 14);
    ctx.moveTo(14, -17);
    ctx.lineTo(7, -3);
    ctx.lineTo(17, 6);
    ctx.stroke();
    ctx.restore();

    if (state.impact) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#c9b28a";
      for (let index = 0; index < 5; index += 1) {
        ctx.beginPath();
        ctx.arc(cx - 22 + index * 11, floorY - 4, 3 + (index % 2), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawPuzzle(ctx, game, room) {
    const state = game.getRoomState(room.id);
    for (const plate of room.puzzle.plates) {
      const active = state?.puzzlePlates.has(plate.index);
      const solved = state?.puzzleSolved;
      const glowColor = solved ? "#f9e2a4" : active ? "#79c9b8" : "#7d6a4b";

      ctx.save();
      if (active || solved) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = solved ? 24 : 14;
      }
      ctx.fillStyle = active ? "rgba(121, 201, 184, 0.28)" : "rgba(44, 35, 27, 0.92)";
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.3;
      roundedRect(ctx, plate.x, plate.y, plate.w, plate.h, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = active || solved ? 0.9 : 0.45;
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.1;
      const cx = plate.x + plate.w / 2;
      const cy = plate.y + plate.h / 2;
      if (plate.index === 0) drawAnkh(ctx, cx, cy + 2, 0.48, glowColor, 0.9);
      else if (plate.index === 1) drawEye(ctx, cx, cy - 1, 0.53, glowColor, 0.9);
      else drawBird(ctx, cx, cy, 0.54, glowColor, 0.9);
      ctx.restore();

      if (!active) {
        ctx.save();
        ctx.globalAlpha = 0.25 + Math.sin(this.time * 2 + plate.index) * 0.12;
        ctx.strokeStyle = "#e4bd6b";
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  drawDoors(ctx, game, room, options) {
    this.drawDoor(ctx, room.entrance, false, room.id > 1, room, options);
    this.drawDoor(ctx, room.exit, true, true, room, options);

    if (room.finalGate) {
      const unlocked = game.canFinish();
      const x = 1125;
      const y = 510;
      ctx.save();
      const glow = ctx.createRadialGradient(x + 38, y + 58, 5, x + 38, y + 58, 130);
      glow.addColorStop(0, unlocked ? "rgba(249, 226, 164, 0.35)" : "rgba(207, 98, 108, 0.15)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 80, y - 90, 260, 260);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = unlocked ? "#f9e2a4" : "#cf626c";
      ctx.fillStyle = unlocked ? "rgba(80, 61, 28, 0.7)" : "rgba(49, 20, 27, 0.72)";
      ctx.lineWidth = 2;
      roundedRect(ctx, x, y, 76, 132, 38);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 1;
      roundedRect(ctx, x + 7, y + 7, 62, 118, 31);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(x + 38, y + 66);
      ctx.rotate(unlocked ? Math.sin(this.time) * 0.04 : 0);
      ctx.strokeStyle = unlocked ? "#f9e2a4" : "#d97a83";
      ctx.fillStyle = unlocked ? "rgba(249, 226, 164, 0.18)" : "rgba(207, 98, 108, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * TAU - Math.PI / 2;
        const radius = index % 2 === 0 ? 25 : 14;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (index === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, TAU);
      ctx.stroke();
      ctx.restore();

      if (!unlocked) {
        ctx.save();
        ctx.translate(x + 38, y + 68);
        ctx.strokeStyle = "#cf626c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -2, 7, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = "#cf626c";
        roundedRect(ctx, -9, -2, 18, 14, 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawDoor(ctx, door, isExit, active, room, options) {
    const [, , stone, accent, light] = room.palette;
    const x = door.x;
    const y = door.y;
    const w = door.w;
    const h = door.h;
    const time = options.hazardTime ?? this.time;

    ctx.save();
    ctx.fillStyle = "rgba(3, 2, 6, 0.65)";
    ctx.beginPath();
    ctx.ellipse(x + w / 2, WORLD.floorY + 2, 48, 9, 0, 0, TAU);
    ctx.fill();

    ctx.fillStyle = "#2b2026";
    ctx.strokeStyle = "rgba(12, 7, 11, 0.98)";
    ctx.lineWidth = 2;
    roundedRect(ctx, x - 16, y - 24, w + 32, h + 38, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = stone;
    ctx.strokeStyle = `${light}88`;
    ctx.lineWidth = 1.2;
    roundedRect(ctx, x - 12, y - 20, w + 24, h + 30, 24);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(19, 12, 14, 0.7)";
    ctx.lineWidth = 1;
    for (let seam = 0; seam < 4; seam += 1) {
      const sy = y - 4 + seam * 24;
      ctx.beginPath();
      ctx.moveTo(x - 8, sy);
      ctx.lineTo(x - 2, sy + 3);
      ctx.moveTo(x + w + 8, sy + 7);
      ctx.lineTo(x + w + 2, sy + 11);
      ctx.stroke();
    }

    ctx.fillStyle = "#171019";
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h + 8);
    ctx.lineTo(x - 4, y + 25);
    ctx.quadraticCurveTo(x + w / 2, y - 44, x + w + 4, y + 25);
    ctx.lineTo(x + w + 4, y + h + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(8, 4, 8, 0.96)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h + 4);
    ctx.lineTo(x + 1, y + 29);
    ctx.quadraticCurveTo(x + w / 2, y - 35, x + w - 1, y + 29);
    ctx.lineTo(x + w - 1, y + h + 4);
    ctx.closePath();
    ctx.clip();

    const inside = ctx.createLinearGradient(x, y, x + w, y + h);
    inside.addColorStop(0, isExit ? `${accent}55` : "rgba(8, 5, 10, 1)");
    inside.addColorStop(0.42, isExit ? `${accent}22` : "rgba(5, 3, 7, 1)");
    inside.addColorStop(1, "rgba(2, 1, 4, 1)");
    ctx.fillStyle = inside;
    ctx.fillRect(x - 2, y - 22, w + 4, h + 26);

    ctx.globalAlpha = isExit ? 0.35 : 0.18;
    const beam = ctx.createLinearGradient(x, y + 12, x, y + h);
    beam.addColorStop(0, `${light}77`);
    beam.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 8, y + 10);
    ctx.lineTo(x + w / 2 + 8, y + 10);
    ctx.lineTo(x + w / 2 + 22, y + h);
    ctx.lineTo(x + w / 2 - 22, y + h);
    ctx.closePath();
    ctx.fill();

    if (isExit) {
      ctx.globalAlpha = 0.26;
      for (let ray = 0; ray < 4; ray += 1) {
        const offset = -16 + ray * 10;
        const rayGradient = ctx.createLinearGradient(x, y, x + w, y + h + 30);
        rayGradient.addColorStop(0, `${light}88`);
        rayGradient.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rayGradient;
        ctx.beginPath();
        ctx.moveTo(x + w / 2 + offset, y + 20);
        ctx.lineTo(x + w / 2 + offset + 6, y + 20);
        ctx.lineTo(x + w / 2 + offset + 18, y + h + 20);
        ctx.lineTo(x + w / 2 + offset - 6, y + h + 20);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(228, 189, 107, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h + 3);
    ctx.lineTo(x + 1, y + 28);
    ctx.quadraticCurveTo(x + w / 2, y - 34, x + w - 1, y + 28);
    ctx.lineTo(x + w - 1, y + h + 3);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 231, 164, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 2, 24, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    drawAnkh(ctx, x + w / 2, y - 3, 0.72, light, 0.9);
    drawEye(ctx, x + w / 2, y + 30, 0.42, accent, 0.8);
    drawSerpent(
      ctx,
      x + w / 2,
      y + h * 0.55,
      0.65,
      accent,
      0.55,
      time * 0.45,
    );

    ctx.save();
    ctx.fillStyle = "#1c1318";
    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 1.2;
    for (const side of [-1, 1]) {
      const columnX = x + w / 2 + side * (w / 2 + 15);
      ctx.fillRect(columnX - 5, y + 16, 10, h - 2);
      ctx.strokeRect(columnX - 5, y + 16, 10, h - 2);
      ctx.fillStyle = `${stone}cc`;
      ctx.fillRect(columnX - 8, y + 10, 16, 7);
      ctx.fillRect(columnX - 8, y + h + 13, 16, 7);
      ctx.fillStyle = "#1c1318";
    }
    ctx.restore();

    if (isExit) {
      ctx.save();
      ctx.translate(x + w / 2, y + h * 0.65);
      ctx.fillStyle = `${light}dd`;
      ctx.shadowColor = light;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-9, -11);
      ctx.lineTo(8, 0);
      ctx.lineTo(-9, 11);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (!active) {
      ctx.save();
      ctx.strokeStyle = `${stone}dd`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 13, y + 26);
      ctx.lineTo(x + w - 13, y + h - 16);
      ctx.moveTo(x + w - 13, y + 26);
      ctx.lineTo(x + 13, y + h - 16);
      ctx.stroke();
      ctx.strokeStyle = "#cf626c";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 17, y + 37, w - 34, 32);
      ctx.restore();
    }

    ctx.fillStyle = "#2a2022";
    ctx.strokeStyle = `${light}88`;
    ctx.lineWidth = 1;
    for (let step = 0; step < 3; step += 1) {
      ctx.fillRect(x - 9 - step * 5, y + h + 6 + step * 4, w + 18 + step * 10, 4);
      ctx.strokeRect(x - 9 - step * 5, y + h + 6 + step * 4, w + 18 + step * 10, 4);
    }

    drawTorch(ctx, x - 19, y + 24, time, accent);
    drawTorch(ctx, x + w + 19, y + 24, time + 0.8, accent);
    ctx.restore();
  }

  drawEnemies(ctx, room, options) {
    const time = options.hazardTime ?? this.time * (options.hazardSpeed ?? 1);
    for (const enemy of room.enemies) {
      const state = getEnemyState(enemy, time);
      if (!state.active) continue;
      if (enemy.kind === "bat") this.drawBat(ctx, enemy, state, room, time);
      else if (enemy.kind === "scarab") {
        this.drawScarab(ctx, enemy, state, room, time);
      }
    }
  }

  drawBat(ctx, enemy, state, room, time) {
    const [, , , accent, light] = room.palette;
    const flap = state.wing;

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#030205";
    ctx.beginPath();
    ctx.ellipse(state.x, WORLD.floorY + 2, 20, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(state.x, state.y + state.bob * 1.4);
    ctx.scale(state.facing, 1);

    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
    aura.addColorStop(0, "rgba(190, 116, 210, 0.2)");
    aura.addColorStop(1, "rgba(125, 67, 150, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(-52, -50, 104, 100);

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(12, 7, 16, 0.95)";
    ctx.lineWidth = 2;

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      const lift = flap * 11;
      const wingGradient = ctx.createLinearGradient(2, -8, 36, 14);
      wingGradient.addColorStop(0, "rgba(56, 32, 70, 0.98)");
      wingGradient.addColorStop(0.55, "rgba(88, 46, 103, 0.94)");
      wingGradient.addColorStop(1, "rgba(38, 24, 54, 0.9)");
      ctx.fillStyle = wingGradient;
      ctx.beginPath();
      ctx.moveTo(2, -2);
      ctx.bezierCurveTo(12, -14 - lift, 28, -20 - lift, 38, -8 - lift * 0.8);
      ctx.quadraticCurveTo(34, 2, 26, 3);
      ctx.quadraticCurveTo(22, 10, 16, 7);
      ctx.quadraticCurveTo(11, 13, 6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = `${light}66`;
      ctx.lineWidth = 1;
      for (let bone = 0; bone < 3; bone += 1) {
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.quadraticCurveTo(
          17 + bone * 5,
          -5 - lift * 0.5 - bone * 2,
          27 + bone * 4,
          3 + bone * 2,
        );
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(12, 7, 16, 0.95)";
      ctx.lineWidth = 2;
      ctx.restore();
    }

    const bodyGradient = ctx.createRadialGradient(-4, -8, 2, 0, 0, 17);
    bodyGradient.addColorStop(0, "#5d3c68");
    bodyGradient.addColorStop(0.55, "#35243f");
    bodyGradient.addColorStop(1, "#1b1222");
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 14, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#c8a2d1";
    for (let tuft = 0; tuft < 5; tuft += 1) {
      ctx.beginPath();
      ctx.moveTo(-4 + tuft * 2, -12);
      ctx.lineTo(-6 + tuft * 3, -18 - (tuft % 2) * 2);
      ctx.lineTo(-2 + tuft * 2, -13);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "#2a1b30";
    ctx.beginPath();
    ctx.arc(0, -11, 8, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-7, -15);
    ctx.lineTo(-4, -25);
    ctx.lineTo(-1, -16);
    ctx.moveTo(7, -15);
    ctx.lineTo(4, -25);
    ctx.lineTo(1, -16);
    ctx.fillStyle = "#3a2440";
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffce73";
    ctx.shadowColor = "#ff9c5b";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(3, -12, 2.6, 1.8, -0.15, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#f6e7c4";
    ctx.beginPath();
    ctx.moveTo(-2, -5);
    ctx.lineTo(0, 0);
    ctx.lineTo(2, -5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `${accent}99`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.quadraticCurveTo(0, 13 + Math.sin(time * 5) * 2, 6, 8);
    ctx.stroke();
    ctx.restore();
  }

  drawScarab(ctx, enemy, state, room, time) {
    const [, , , accent] = room.palette;
    const surfaceY = enemy.supportY ?? state.bounds.y + state.bounds.h;

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = "#020104";
    ctx.beginPath();
    ctx.ellipse(state.x, surfaceY + 2, 28, 5.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.scale(state.facing * 1.12, 1.12);
    ctx.rotate(Math.sin(time * 1.8 + state.shellPhase) * 0.025);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const legPairs = [
      {
        side: -1,
        points: [
          [-14, -1],
          [-25, 2],
          [-32, -3],
          [-36, 4],
        ],
      },
      {
        side: -1,
        points: [
          [-10, 3],
          [-21, 9],
          [-27, 14],
          [-31, 21],
        ],
      },
      {
        side: -1,
        points: [
          [-4, 6],
          [-12, 15],
          [-17, 22],
          [-19, 28],
        ],
      },
      {
        side: 1,
        points: [
          [14, -1],
          [25, 2],
          [32, -3],
          [36, 4],
        ],
      },
      {
        side: 1,
        points: [
          [10, 3],
          [21, 9],
          [27, 14],
          [31, 21],
        ],
      },
      {
        side: 1,
        points: [
          [4, 6],
          [12, 15],
          [17, 22],
          [19, 28],
        ],
      },
    ];

    for (let index = 0; index < legPairs.length; index += 1) {
      const { points } = legPairs[index];
      const wave =
        Math.sin(state.legPhase + (index % 3) * 1.15 + (index > 2 ? Math.PI : 0)) *
        2.1;
      const animated = points.map(([x, y], pointIndex) => [
        x,
        y + (pointIndex > 1 ? wave * (pointIndex === 3 ? 1 : 0.6) : 0),
      ]);

      ctx.strokeStyle = "#0b0809";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      animated.forEach(([x, y], pointIndex) => {
        if (pointIndex === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.strokeStyle = "#7b5f3f";
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      animated.forEach(([x, y], pointIndex) => {
        if (pointIndex === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.fillStyle = "#c4a166";
      for (const jointIndex of [1, 2]) {
        const [jx, jy] = animated[jointIndex];
        ctx.beginPath();
        ctx.arc(jx, jy, 1.25, 0, TAU);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(213, 184, 123, 0.8)";
      ctx.lineWidth = 0.8;
      const [kx, ky] = animated[1];
      const [tx, ty] = animated[2];
      const spineAngle = Math.atan2(ty - ky, tx - kx);
      ctx.beginPath();
      ctx.moveTo(kx + Math.cos(spineAngle), ky + Math.sin(spineAngle));
      ctx.lineTo(
        kx + Math.cos(spineAngle - 0.9) * 4,
        ky + Math.sin(spineAngle - 0.9) * 4,
      );
      ctx.stroke();
    }

    const shell = ctx.createLinearGradient(-21, -13, 23, 14);
    shell.addColorStop(0, "#173b31");
    shell.addColorStop(0.18, "#3f7e58");
    shell.addColorStop(0.42, "#8cc272");
    shell.addColorStop(0.62, "#d2b864");
    shell.addColorStop(0.8, "#5c8c58");
    shell.addColorStop(1, "#142a27");
    ctx.fillStyle = shell;
    ctx.strokeStyle = "rgba(7, 6, 8, 0.98)";
    ctx.lineWidth = 1.8;
    ctx.shadowColor = "rgba(151, 227, 190, 0.24)";
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.ellipse(-1, 1, 21.5, 13.5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(-1, 1, 20.2, 12.4, 0, 0, TAU);
    ctx.clip();
    const iridescence = ctx.createLinearGradient(-16, -11, 10, 12);
    iridescence.addColorStop(0, "rgba(150, 226, 205, 0.34)");
    iridescence.addColorStop(0.35, "rgba(232, 214, 137, 0.16)");
    iridescence.addColorStop(0.62, "rgba(105, 147, 209, 0.2)");
    iridescence.addColorStop(1, "rgba(255, 221, 134, 0.12)");
    ctx.fillStyle = iridescence;
    ctx.fillRect(-23, -14, 46, 30);

    ctx.strokeStyle = "rgba(16, 38, 30, 0.72)";
    ctx.lineWidth = 0.9;
    for (let ridge = 0; ridge < 4; ridge += 1) {
      ctx.beginPath();
      ctx.arc(-5, 0, 8 + ridge * 3.6, -1.25, 1.3);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(19, 41, 31, 0.62)";
    for (let pore = 0; pore < 12; pore += 1) {
      const px = -14 + ((pore * 5.7) % 30);
      const py = -9 + ((pore * 7.3) % 19);
      ctx.beginPath();
      ctx.arc(px, py, 0.55, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(17, 32, 26, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.quadraticCurveTo(2, 0, 4, 13);
    ctx.stroke();

    const pronotum = ctx.createLinearGradient(6, -10, 19, 9);
    pronotum.addColorStop(0, "#204f3d");
    pronotum.addColorStop(0.55, "#60965f");
    pronotum.addColorStop(1, "#c0a65c");
    ctx.fillStyle = pronotum;
    ctx.strokeStyle = "#0b0909";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(12, -1, 9.5, 8.6, -0.12, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(230, 213, 154, 0.45)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(11, -2, 6.2, -1.3, 1.2);
    ctx.stroke();

    ctx.save();
    ctx.translate(-2, 1);
    ctx.strokeStyle = "#e4c879";
    ctx.fillStyle = "rgba(228, 200, 121, 0.75)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -7, 2.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.5, -2);
    ctx.quadraticCurveTo(-11, -7, -13, 1);
    ctx.quadraticCurveTo(-8, 3, -3, 2);
    ctx.moveTo(2.5, -2);
    ctx.quadraticCurveTo(11, -7, 13, 1);
    ctx.quadraticCurveTo(8, 3, 3, 2);
    ctx.stroke();
    ctx.restore();

    const headGradient = ctx.createLinearGradient(18, -8, 28, 8);
    headGradient.addColorStop(0, "#284936");
    headGradient.addColorStop(0.65, "#18251c");
    headGradient.addColorStop(1, "#0a0c0b");
    ctx.fillStyle = headGradient;
    ctx.strokeStyle = "#070607";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(22, 0, 8, 7.8, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5b7f53";
    ctx.beginPath();
    ctx.ellipse(26, -1, 3.4, 5.2, 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#090708";
    ctx.stroke();

    ctx.strokeStyle = "#b28a52";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(26, -5);
    ctx.quadraticCurveTo(35, -10, 33, -1);
    ctx.moveTo(26, 5);
    ctx.quadraticCurveTo(35, 10, 33, 1);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 221, 151, 0.62)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.strokeStyle = "#76603f";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(18, -7);
    ctx.quadraticCurveTo(12, -15, 7, -16);
    ctx.moveTo(18, 7);
    ctx.quadraticCurveTo(12, 15, 7, 16);
    ctx.stroke();

    ctx.fillStyle = "#ffcf78";
    ctx.shadowColor = "#f08a43";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(24.5, -2.5, 1.45, 0, TAU);
    ctx.arc(24.5, 2.5, 1.45, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.quadraticCurveTo(24, -10, 30, -5);
    ctx.stroke();
    ctx.restore();
  }

  drawItems(ctx, game, room, player, options) {
    const playerX = player ? player.x + player.width / 2 : null;
    const playerY = player ? player.y + player.height / 2 : null;

    for (const item of room.items) {
      if (!game.roomHasItem(item.id)) continue;
      const faint = item.conceal === "faint";
      const distanceToPlayer =
        playerX === null
          ? 999
          : Math.hypot(playerX - item.x, playerY - item.y);
      const near = Math.max(0, Math.min(1, 1 - distanceToPlayer / 210));
      const time = this.time + item.x * 0.013 + item.y * 0.01;
      const bob = Math.sin(time * (faint ? 1.25 : 1.9)) * (faint ? 2 : 4);
      const cx = item.x;
      const cy = item.y + bob;
      const color =
        item.type === "key"
          ? "#ffdc92"
          : item.type === "relic"
            ? "#e8c06d"
            : "#7cd8c8";
      const highlight = "#fff6ce";
      const itemAlpha = faint ? 0.13 + near * 0.82 : 0.98;
      const glowRadius = faint ? 16 + near * 22 : 40;

      ctx.save();
      ctx.globalAlpha = itemAlpha * (faint ? 0.45 + near * 0.5 : 0.75);
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRadius);
      glow.addColorStop(0, `${color}${faint ? "50" : "aa"}`);
      glow.addColorStop(0.38, `${color}${faint ? "16" : "38"}`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(
        cx - glowRadius - 4,
        cy - glowRadius - 4,
        glowRadius * 2 + 8,
        glowRadius * 2 + 8,
      );

      if (!faint) {
        const beam = ctx.createLinearGradient(0, cy - 84, 0, cy + 24);
        beam.addColorStop(0, "rgba(255,241,191,0)");
        beam.addColorStop(0.48, `${color}18`);
        beam.addColorStop(1, "rgba(255,241,191,0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 84);
        ctx.lineTo(cx + 4, cy - 84);
        ctx.lineTo(cx + 17, cy + 24);
        ctx.lineTo(cx - 17, cy + 24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = itemAlpha * (faint ? 0.28 + near * 0.35 : 0.52);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, faint ? 14 : 22, faint ? 3 : 5, 0, 0, TAU);
      ctx.stroke();
      if (!faint) {
        ctx.globalAlpha *= 0.45;
        ctx.beginPath();
        ctx.arc(cx, cy + 20, 7, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = itemAlpha;
      ctx.translate(cx, cy);
      const spin = Math.sin(time * 1.15) * 0.13;
      ctx.rotate(spin);
      const itemScale = faint ? 0.72 : 1.16;
      ctx.scale(itemScale, itemScale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.shadowColor = color;
      ctx.shadowBlur = faint ? 4 + near * 8 : 18;
      ctx.strokeStyle = "#17100f";
      ctx.lineWidth = 2.2;

      ctx.save();
      ctx.globalAlpha *= faint ? 0.5 + near * 0.4 : 0.6;
      ctx.strokeStyle = `${color}cc`;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 2; ring += 1) {
        const radius = 22 + ring * 5;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(time * 0.8 + ring) * 2,
          0,
          radius,
          radius * 0.38,
          spin + ring * 0.4,
          0,
          TAU,
        );
        ctx.stroke();
      }
      ctx.restore();

      if (item.type === "key") {
        const gold = ctx.createLinearGradient(-18, -14, 22, 16);
        gold.addColorStop(0, "#fff5c8");
        gold.addColorStop(0.22, "#f6d27c");
        gold.addColorStop(0.48, "#d79a3d");
        gold.addColorStop(0.72, "#a86621");
        gold.addColorStop(1, "#ffe6a2");
        ctx.fillStyle = gold;
        ctx.strokeStyle = "#2a170d";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(-11, 0, 11.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2a1a12";
        ctx.beginPath();
        ctx.arc(-11, 0, 6.8, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 239, 181, 0.9)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(-11, 0, 7.2, 0, TAU);
        ctx.stroke();

        const gem = ctx.createRadialGradient(-13, -2, 1, -11, 0, 5);
        gem.addColorStop(0, "#e9fff9");
        gem.addColorStop(0.4, "#79d8c6");
        gem.addColorStop(1, "#25665f");
        ctx.fillStyle = gem;
        ctx.beginPath();
        ctx.arc(-11, 0, 3.8, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#fff8d4";
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath();
        ctx.arc(-12.2, -1.2, 1.1, 0, TAU);
        ctx.fill();

        ctx.fillStyle = gold;
        ctx.strokeStyle = "#2a170d";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -4.8);
        ctx.lineTo(16.5, -4.2);
        ctx.lineTo(20, 0);
        ctx.lineTo(16.5, 4.2);
        ctx.lineTo(-2, 4.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 244, 191, 0.9)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-1, -3.4);
        ctx.lineTo(16, -3);
        ctx.stroke();

        ctx.fillStyle = "#c38a32";
        ctx.strokeStyle = "#2a170d";
        ctx.lineWidth = 1;
        for (const [tx, ty, tw, th] of [
          [6.5, 3.8, 4.2, 9.5],
          [13, 3.8, 4.2, 6.4],
          [18, 3.8, 3, 4.2],
        ]) {
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + tw, ty);
          ctx.lineTo(tx + tw, ty + th - 1.5);
          ctx.lineTo(tx + tw * 0.6, ty + th);
          ctx.lineTo(tx, ty + th);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.fillStyle = "#f7d98c";
        ctx.beginPath();
        ctx.arc(0.5, 0, 2.2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#6d421d";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (item.type === "relic") {
        const crystal = ctx.createLinearGradient(-13, -20, 14, 20);
        crystal.addColorStop(0, "#fff7c4");
        crystal.addColorStop(0.18, "#e7c15f");
        crystal.addColorStop(0.42, "#8ad8c3");
        crystal.addColorStop(0.64, "#3d8d80");
        crystal.addColorStop(0.84, "#d6ad55");
        crystal.addColorStop(1, "#f9e7a0");
        ctx.fillStyle = crystal;
        ctx.strokeStyle = "#17100f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(12.5, -9);
        ctx.lineTo(9.5, 12);
        ctx.lineTo(0, 20);
        ctx.lineTo(-9.5, 12);
        ctx.lineTo(-12.5, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const facets = [
          {
            points: [[0, -20], [-12.5, -9], [0, -1]],
            fill: "rgba(255, 245, 183, 0.62)",
          },
          {
            points: [[0, -20], [12.5, -9], [0, -1]],
            fill: "rgba(245, 204, 104, 0.48)",
          },
          {
            points: [[-12.5, -9], [-9.5, 12], [0, -1]],
            fill: "rgba(84, 169, 151, 0.4)",
          },
          {
            points: [[12.5, -9], [9.5, 12], [0, -1]],
            fill: "rgba(229, 193, 91, 0.34)",
          },
          {
            points: [[0, -1], [-9.5, 12], [0, 20], [9.5, 12]],
            fill: "rgba(109, 211, 188, 0.45)",
          },
        ];
        for (const facet of facets) {
          ctx.fillStyle = facet.fill;
          ctx.beginPath();
          facet.points.forEach(([x, y], index) => {
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.closePath();
          ctx.fill();
        }

        ctx.strokeStyle = "rgba(255, 250, 221, 0.86)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(0, 20);
        ctx.moveTo(-12.5, -9);
        ctx.lineTo(9.5, 12);
        ctx.moveTo(12.5, -9);
        ctx.lineTo(-9.5, 12);
        ctx.moveTo(-12.5, -9);
        ctx.lineTo(12.5, -9);
        ctx.stroke();

        const core = ctx.createRadialGradient(0, 1, 1, 0, 1, 10);
        core.addColorStop(0, "rgba(255, 255, 229, 0.96)");
        core.addColorStop(0.35, "rgba(152, 255, 224, 0.62)");
        core.addColorStop(1, "rgba(72, 167, 151, 0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 1, 10, 0, TAU);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,239,0.9)";
        ctx.beginPath();
        ctx.moveTo(-3, -14);
        ctx.lineTo(4, -4);
        ctx.lineTo(-1.5, 3);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(34, 73, 68, 0.55)";
        ctx.beginPath();
        ctx.moveTo(5, 5);
        ctx.lineTo(8, 10);
        ctx.lineTo(2, 15);
        ctx.closePath();
        ctx.fill();
      } else {
        const orb = ctx.createRadialGradient(-4, -4, 1, 0, 0, 18);
        orb.addColorStop(0, "#e7fffa");
        orb.addColorStop(0.28, "#7cd8c8");
        orb.addColorStop(0.75, "#2d6d69");
        orb.addColorStop(1, "#112e31");
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, TAU);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(199, 255, 243, 0.65)";
        ctx.lineWidth = 1;
        for (let lash = 0; lash < 7; lash += 1) {
          const angle = (lash / 7) * TAU;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 14, Math.sin(angle) * 14);
          ctx.lineTo(Math.cos(angle) * 20, Math.sin(angle) * 20);
          ctx.stroke();
        }
        drawEye(ctx, 0, 0, 0.74, "#eafff9", 0.95);
        ctx.fillStyle = "#f8ffe8";
        ctx.beginPath();
        ctx.arc(-4, -6, 2.2, 0, TAU);
        ctx.fill();
      }

      ctx.restore();

      if (!faint || near > 0.18) {
        ctx.save();
        ctx.globalAlpha = faint ? near * 0.85 : 0.65;
        ctx.fillStyle = highlight;
        for (let spark = 0; spark < 5; spark += 1) {
          const angle = time * 0.9 + (spark / 5) * TAU;
          const radius = (faint ? 18 : 25) + Math.sin(time * 2 + spark) * 4;
          ctx.beginPath();
          ctx.arc(
            cx + Math.cos(angle) * radius,
            cy + Math.sin(angle) * radius * 0.72,
            spark % 2 === 0 ? 1.5 : 1,
            0,
            TAU,
          );
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  drawPlayer(ctx, player, room, options) {
    const time = player.animationTime;
    const speedRatio = Math.min(1, Math.abs(player.vx) / 315);
    const climbing = Boolean(player.isClimbing?.());
    const moving = speedRatio > 0.05 && player.onGround;
    const step = moving ? Math.sin(time * 11.5) : 0;
    const air = !player.onGround && !climbing;
    const facing = player.facing >= 0 ? 1 : -1;
    const blink = player.invulnerable > 0 && Math.floor(time * 18) % 2 === 0;
    const outline = "#0a070c";
    const scale = 1.3;

    ctx.save();
    if (blink) ctx.globalAlpha = 0.55;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.save();
    ctx.globalAlpha *= 0.38;
    ctx.fillStyle = "#020104";
    ctx.beginPath();
    ctx.ellipse(
      player.x + player.width / 2,
      player.y + player.height + 3,
      19,
      4.5,
      0,
      0,
      TAU,
    );
    ctx.fill();
    ctx.restore();

    if (moving && player.onGround && Math.random() < 0.055) {
      this.spawnDustBurst(
        player.x + player.width / 2 - player.facing * 8,
        player.y + player.height - 1,
        2,
      );
    }

    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height);
    ctx.scale(facing * scale, scale);

    const breathe = Math.sin(time * 2.4) * 0.45;
    ctx.translate(0, breathe);

    const torchFlame = 0.72 + Math.sin(time * 12) * 0.2;
    const torchGlow = ctx.createRadialGradient(20, -42, 2, 20, -42, 88);
    torchGlow.addColorStop(0, `rgba(255, 218, 135, ${0.34 * torchFlame})`);
    torchGlow.addColorStop(0.45, `rgba(255, 160, 74, ${0.14 * torchFlame})`);
    torchGlow.addColorStop(1, "rgba(255, 160, 74, 0)");
    ctx.fillStyle = torchGlow;
    ctx.fillRect(-76, -128, 200, 200);

    const limb = (points, width, color) => {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width + 3.4;
      ctx.beginPath();
      points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    const boot = (x, y, angle = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = "#2a1a15";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.quadraticCurveTo(-6, 4, 1, 5);
      ctx.lineTo(8, 5);
      ctx.quadraticCurveTo(11, 3, 9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c39a58";
      ctx.fillRect(-4, 3, 12, 1.2);
      ctx.fillStyle = "#7b4b2c";
      ctx.fillRect(-3, 0.5, 10, 1.4);
      ctx.restore();
    };

    const leg = (hipX, kneeX, kneeY, footX, footY, color, footAngle = 0) => {
      limb([[hipX, -20], [kneeX, kneeY], [footX, footY]], 7.2, color);
      ctx.fillStyle = "#6b4a2e";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(kneeX, kneeY, 3.1, 2.2, 0.1, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#d8b56f";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(kneeX - 2.4, kneeY - 0.6);
      ctx.lineTo(kneeX + 2.4, kneeY - 0.9);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 225, 174, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hipX + 1, -18);
      ctx.quadraticCurveTo(kneeX + 1.5, kneeY + 3, footX + 1, footY - 4);
      ctx.stroke();
      boot(footX, footY, footAngle);
    };

    if (climbing) {
      const climbStep = Math.sin(time * 7.5);
      leg(-5, -8 - climbStep * 2, -9 + climbStep * 2, -6.5, -2, "#4b352b", -0.1);
      leg(5, 7 + climbStep * 2, -9 - climbStep * 2, 6.5, -1.5, "#583e30", 0.08);
      limb([[-9, -40], [-15, -54], [-12, -66]], 5.6, "#d0a26b");
      limb([[9, -40], [14, -54], [11, -66]], 5.6, "#d0a26b");
      ctx.fillStyle = "#e0b278";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-12, -67, 2.8, 0, TAU);
      ctx.arc(11, -67, 2.8, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (air) {
      leg(-5.5, -10, -13, -11.5, -4.5, "#4b352b", -0.22);
      leg(5.5, 3, -8, 7, 1.5, "#5b4032", 0.18);
    } else {
      const stride = moving ? step : 0;
      const liftLeft = Math.max(0, stride) * 4.2;
      const liftRight = Math.max(0, -stride) * 4.2;
      const leftKnee = [-5.5 - stride * 4.8, -9 - liftLeft * 0.35];
      const leftFoot = [-7.5 - stride * 9.5, -liftLeft];
      const rightKnee = [5.5 + stride * 4.8, -9 - liftRight * 0.35];
      const rightFoot = [7.5 + stride * 9.5, -liftRight];
      leg(
        -5.5,
        leftKnee[0],
        leftKnee[1],
        leftFoot[0],
        leftFoot[1],
        "#3f2a20",
        -stride * 0.12,
      );
      leg(
        5.5,
        rightKnee[0],
        rightKnee[1],
        rightFoot[0],
        rightFoot[1],
        "#5b4032",
        stride * 0.12,
      );
    }

    const cape = ctx.createLinearGradient(-20, -43, -9, -9);
    cape.addColorStop(0, "#255e5b");
    cape.addColorStop(0.55, "#173f40");
    cape.addColorStop(1, "#102a2d");
    ctx.fillStyle = cape;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -43);
    ctx.quadraticCurveTo(-22, -31, -19 - Math.sin(time * 5) * 2, -12);
    ctx.lineTo(-8, -18);
    ctx.lineTo(-1, -10);
    ctx.lineTo(5, -19);
    ctx.quadraticCurveTo(1, -31, 9, -43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(228, 189, 107, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.quadraticCurveTo(-12, -21, -7, -17);
    ctx.stroke();

    ctx.fillStyle = "#3b2b23";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-11, -33, 6.5, 10, -0.18, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#b98b50";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-14, -38);
    ctx.lineTo(-9, -30);
    ctx.stroke();

    const torso = ctx.createLinearGradient(-13, -45, 14, -17);
    torso.addColorStop(0, "#5aa89b");
    torso.addColorStop(0.42, "#347d74");
    torso.addColorStop(0.72, "#24645f");
    torso.addColorStop(1, "#1b4d4c");
    ctx.fillStyle = torso;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -43);
    ctx.quadraticCurveTo(-14, -32, -10, -20);
    ctx.lineTo(-5, -16);
    ctx.lineTo(5, -16);
    ctx.lineTo(10, -20);
    ctx.quadraticCurveTo(14, -32, 10, -43);
    ctx.quadraticCurveTo(0, -47, -10, -43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? "#51392a" : "#5f4230";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(side * 10, -42);
      ctx.quadraticCurveTo(side * 4, -39, side * 3, -35);
      ctx.lineTo(side * 2.4, -22);
      ctx.lineTo(side * 7.6, -19);
      ctx.quadraticCurveTo(side * 10, -29, side * 10, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(241, 203, 133, 0.5)";
      ctx.lineWidth = 0.7;
      ctx.setLineDash([1.2, 1.4]);
      ctx.beginPath();
      ctx.moveTo(side * 7.8, -39);
      ctx.lineTo(side * 4.4, -23);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "#d7b26b";
    for (let button = 0; button < 3; button += 1) {
      ctx.beginPath();
      ctx.arc(0.2, -36.5 + button * 5.2, 0.85, 0, TAU);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, -39);
    ctx.quadraticCurveTo(-7, -31, -4.5, -25);
    ctx.moveTo(5.5, -38);
    ctx.quadraticCurveTo(7, -30, 5, -24);
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.fillStyle = "#6b4c31";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(side * 9, -41, 4.8, 3.7, side * 0.25, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#d8b56f";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(side * 9, -41, 3.2, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }

    ctx.strokeStyle = "#e4bd6b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9, -38);
    ctx.lineTo(9, -32);
    ctx.stroke();

    ctx.fillStyle = "#b4473f";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, -43);
    ctx.quadraticCurveTo(-1, -45, 11, -41);
    ctx.lineTo(10, -36);
    ctx.quadraticCurveTo(-1, -39, -10, -37);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2b1c17";
    ctx.fillRect(-9, -22, 19, 5);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-9, -22, 19, 5);
    ctx.fillStyle = "#e4bd6b";
    ctx.fillRect(0, -22, 4, 5);

    if (!climbing) {
      const armSwing = air ? -0.45 : -step * 0.55;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-9, -40);
      ctx.lineTo(-13.5, -36.5);
      ctx.moveTo(9, -40);
      ctx.lineTo(13.5, -36.5);
      ctx.stroke();
      ctx.strokeStyle = "#2e716a";
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(-9, -40);
      ctx.lineTo(-13.5, -36.5);
      ctx.moveTo(9, -40);
      ctx.lineTo(13.5, -36.5);
      ctx.stroke();
      ctx.strokeStyle = "#e0bf7a";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-13, -36.7);
      ctx.lineTo(-11, -39);
      ctx.moveTo(13, -36.7);
      ctx.lineTo(11, -39);
      ctx.stroke();

      limb(
        [[-9, -40], [-16, -31 - armSwing * 3], [-13 + armSwing * 2, -21]],
        4.8,
        "#d0a26b",
      );
      limb(
        [[9, -40], [16, -34 + armSwing * 2], [19, -40]],
        5,
        "#d7aa71",
      );
      ctx.fillStyle = "#d7aa71";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(19, -40, 3, 0, TAU);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#7b4b2c";
      ctx.strokeStyle = "#e0bf7a";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(17.5, -36.8, 2.6, 1.5, -0.45, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-13.3 + armSwing * 2, -22.5, 2.4, 1.4, 0.25, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#6b4a2e";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(10, -19, 4.2, 5, 0.18, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#d8b56f";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(7, -19);
    ctx.lineTo(13, -18);
    ctx.stroke();

    ctx.fillStyle = "#c99762";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.5;
    ctx.fillRect(-3, -49, 6, 7);
    ctx.strokeRect(-3, -49, 6, 7);

    const headGradient = ctx.createRadialGradient(-2, -59, 2, 0, -55, 13);
    headGradient.addColorStop(0, "#f0c38b");
    headGradient.addColorStop(0.62, "#d3a06a");
    headGradient.addColorStop(1, "#ad7547");
    ctx.fillStyle = headGradient;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -55.2, 9.3, 9.8, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#b98254";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-8.7, -54.5, 1.8, 2.6, -0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2a1b19";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9.1, -57.5);
    ctx.quadraticCurveTo(-8.4, -66.2, 0.4, -66);
    ctx.quadraticCurveTo(8.6, -65.4, 9.3, -57.8);
    ctx.quadraticCurveTo(6.2, -60.2, 2.1, -58.6);
    ctx.quadraticCurveTo(-2.8, -60.4, -6.4, -58.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2a1b19";
    ctx.beginPath();
    ctx.moveTo(-8.4, -57.2);
    ctx.quadraticCurveTo(-10, -52, -8.2, -49.2);
    ctx.lineTo(-6.9, -52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff4dc";
    ctx.strokeStyle = "#5f3b2b";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(4.8, -54.9, 1.95, 1.35, -0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#231517";
    ctx.beginPath();
    ctx.arc(5.3, -54.8, 0.95, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff7e4";
    ctx.beginPath();
    ctx.arc(5.65, -55.2, 0.34, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "#4a2b21";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2.2, -58.2);
    ctx.quadraticCurveTo(5.1, -59.3, 7.6, -58.1);
    ctx.stroke();
    ctx.strokeStyle = "#9b6c48";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(8.1, -54);
    ctx.quadraticCurveTo(9.7, -52.2, 8.1, -51.1);
    ctx.stroke();
    ctx.strokeStyle = "#6a3a34";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(3.4, -49.6);
    ctx.quadraticCurveTo(6.1, -48.2, 8.2, -49.7);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 226, 176, 0.3)";
    ctx.beginPath();
    ctx.ellipse(-2, -53.5, 3.2, 5.2, -0.2, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#2a1712";
    ctx.beginPath();
    ctx.ellipse(0, -60, 10.5, 2.4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    const brim = ctx.createLinearGradient(-18, -66, 18, -57);
    brim.addColorStop(0, "#3a2418");
    brim.addColorStop(0.28, "#8a5b32");
    brim.addColorStop(0.55, "#b37a42");
    brim.addColorStop(0.8, "#6b4327");
    brim.addColorStop(1, "#2f1d15");
    ctx.fillStyle = brim;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-19, -61.5);
    ctx.quadraticCurveTo(-12, -67.2, -2, -66.1);
    ctx.quadraticCurveTo(9, -67.3, 19, -61.3);
    ctx.quadraticCurveTo(14, -56.8, 4, -57.7);
    ctx.quadraticCurveTo(-9, -57.1, -19, -61.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 223, 155, 0.5)";
    ctx.lineWidth = 0.8;
    ctx.setLineDash([1.4, 1.6]);
    ctx.beginPath();
    ctx.moveTo(-16.5, -61.4);
    ctx.quadraticCurveTo(-9, -65.3, -1, -64.7);
    ctx.quadraticCurveTo(9, -65.8, 16.5, -61.2);
    ctx.stroke();
    ctx.setLineDash([]);

    const crown = ctx.createLinearGradient(-8, -65, 9, -78);
    crown.addColorStop(0, "#4a2d1c");
    crown.addColorStop(0.32, "#9b6638");
    crown.addColorStop(0.62, "#c4884c");
    crown.addColorStop(0.86, "#7b4b2a");
    crown.addColorStop(1, "#352116");
    ctx.fillStyle = crown;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9.2, -63.2);
    ctx.lineTo(-8.4, -73.8);
    ctx.quadraticCurveTo(-6.8, -78.2, -2.2, -77.4);
    ctx.quadraticCurveTo(0.4, -75.7, 2.4, -77.6);
    ctx.quadraticCurveTo(7.2, -78.4, 8.4, -73.6);
    ctx.lineTo(9.2, -63.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(34, 18, 14, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5.2, -74.3);
    ctx.quadraticCurveTo(-2.2, -70.8, 0.2, -73.4);
    ctx.quadraticCurveTo(2.9, -70.7, 5.1, -74.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 219, 151, 0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(5.8, -74.7);
    ctx.lineTo(6.5, -65.8);
    ctx.stroke();

    ctx.fillStyle = "#5b2622";
    ctx.strokeStyle = "#2a1511";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, -66.7);
    ctx.lineTo(9, -66.7);
    ctx.lineTo(9, -63.8);
    ctx.lineTo(-9, -63.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e2ba67";
    ctx.strokeStyle = "#3a2416";
    ctx.lineWidth = 0.7;
    ctx.fillRect(-2.5, -67, 5, 3.4);
    ctx.strokeRect(-2.5, -67, 5, 3.4);
    ctx.fillStyle = "#7ce0cf";
    ctx.beginPath();
    ctx.arc(0, -65.3, 0.9, 0, TAU);
    ctx.fill();

    ctx.fillStyle = "#b4473f";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -45);
    ctx.quadraticCurveTo(-1, -41, 8, -45);
    ctx.lineTo(6, -48);
    ctx.quadraticCurveTo(-1, -44.5, -8, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#cf5d50";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-8, -44);
    ctx.quadraticCurveTo(
      -22,
      -41 + Math.sin(time * 8) * 2,
      -31 - Math.abs(player.vx) * 0.018,
      -35 + Math.sin(time * 9) * 3,
    );
    ctx.stroke();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.strokeStyle = "#3b2a21";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-2, -46);
    ctx.lineTo(0, -43);
    ctx.lineTo(3, -46);
    ctx.stroke();

    if (!climbing) {
      ctx.save();
      ctx.translate(20, -42);
      ctx.rotate(-0.12 + Math.sin(time * 7) * 0.025);

      const handGlow = ctx.createRadialGradient(0, -28, 2, 0, -28, 30);
      handGlow.addColorStop(0, "rgba(255, 225, 132, 0.42)");
      handGlow.addColorStop(0.5, "rgba(255, 139, 48, 0.16)");
      handGlow.addColorStop(1, "rgba(255, 100, 30, 0)");
      ctx.fillStyle = handGlow;
      ctx.fillRect(-30, -64, 60, 64);

      ctx.strokeStyle = outline;
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.lineTo(0, -20);
      ctx.stroke();
      ctx.strokeStyle = "#8b5a33";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.lineTo(0, -20);
      ctx.stroke();
      ctx.strokeStyle = "#d7ad68";
      ctx.lineWidth = 0.9;
      for (let wrap = 0; wrap < 3; wrap += 1) {
        ctx.beginPath();
        ctx.moveTo(-2.6, 2 - wrap * 3.2);
        ctx.lineTo(2.6, 0.5 - wrap * 3.2);
        ctx.stroke();
      }

      ctx.fillStyle = "#4d3423";
      ctx.strokeStyle = "#e4bd6b";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-4.4, -20);
      ctx.lineTo(4.4, -20);
      ctx.lineTo(5.6, -14.5);
      ctx.lineTo(-5.6, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const flicker = 1 + Math.sin(time * 13) * 0.08;
      ctx.save();
      ctx.shadowColor = "rgba(255, 143, 44, 0.85)";
      ctx.shadowBlur = 15;
      const outer = ctx.createLinearGradient(0, -52, 0, -18);
      outer.addColorStop(0, "rgba(255, 249, 190, 0.98)");
      outer.addColorStop(0.28, "rgba(255, 203, 82, 0.97)");
      outer.addColorStop(0.68, "rgba(246, 104, 35, 0.92)");
      outer.addColorStop(1, "rgba(158, 39, 24, 0.32)");
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.moveTo(-6.8, -19);
      ctx.bezierCurveTo(-11.5, -29, -9.5, -37, -3.4 * flicker, -49);
      ctx.bezierCurveTo(-2, -41, 1.2, -45, 2.4, -52 * flicker);
      ctx.bezierCurveTo(7.4, -42, 9.5, -31, 6.8, -19);
      ctx.quadraticCurveTo(0, -14.5, -6.8, -19);
      ctx.closePath();
      ctx.fill();

      const inner = ctx.createLinearGradient(0, -42, 0, -18);
      inner.addColorStop(0, "#fffef1");
      inner.addColorStop(0.48, "#fff2a8");
      inner.addColorStop(1, "rgba(255, 196, 69, 0.42)");
      ctx.fillStyle = inner;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(-3.2, -20);
      ctx.bezierCurveTo(-5.2, -28, -4, -35, -1.4, -41);
      ctx.bezierCurveTo(0.6, -34, 4, -31, 3.4, -20.5);
      ctx.quadraticCurveTo(0, -17.2, -3.2, -20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#ffd67e";
      for (let ember = 0; ember < 3; ember += 1) {
        const rise = (time * 18 + ember * 13) % 30;
        const drift = Math.sin(time * 2.2 + ember * 2) * 4;
        ctx.globalAlpha = 0.7 - ember * 0.16;
        ctx.beginPath();
        ctx.arc(drift, -47 - rise, 1.05, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.strokeStyle = "rgba(236, 212, 178, 0.24)";
      ctx.lineWidth = 1;
      for (let wisp = 0; wisp < 2; wisp += 1) {
        const drift = Math.sin(time * 1.4 + wisp * 2) * 4;
        ctx.beginPath();
        ctx.moveTo((wisp - 0.5) * 3, -47);
        ctx.bezierCurveTo(
          drift,
          -54,
          -drift,
          -59,
          drift * 0.7,
          -65,
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.strokeStyle = "rgba(255, 226, 161, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(9, -43);
    ctx.quadraticCurveTo(12, -33, 9, -21);
    ctx.stroke();

    ctx.restore();

    if (player.invulnerable > 0.75) {
      ctx.save();
      ctx.globalAlpha = 0.14 + Math.sin(time * 20) * 0.06;
      ctx.fillStyle = "#cf626c";
      ctx.beginPath();
      ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 34, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawAmbientDust(ctx, room) {
    ctx.save();
    for (const mote of this.ambientDust) {
      ctx.globalAlpha = mote.alpha * (0.72 + Math.sin(this.time * 0.8 + mote.phase) * 0.28);
      ctx.fillStyle = room.palette[4];
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    for (const particle of this.particles) {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      if (particle.shape === "dust") {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 1.8, 0, TAU);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(alpha * 3);
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawForeground(ctx, room) {
    ctx.save();
    const vignette = ctx.createRadialGradient(
      WORLD.width / 2,
      WORLD.height / 2,
      260,
      WORLD.width / 2,
      WORLD.height / 2,
      760,
    );
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(4,2,7,0.38)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.globalAlpha = 0.18;
    ctx.fillStyle = room.palette[4];
    ctx.fillRect(0, 0, 3, WORLD.height);
    ctx.fillRect(WORLD.width - 3, 0, 3, WORLD.height);
    ctx.restore();
  }
}

function bgFor(room) {
  return room.palette[0];
}

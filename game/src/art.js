// art.js — every painted pixel of The Last Lighthouse.
// Draws the lamp room, the storm outside, the great lamp, Elara and Brine
// with plain canvas shapes. No image files, no network: the art is code.

export function makeRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The three arched windows of the lamp room, as clip paths.
export const WINDOWS = [
  { x: 90, y: 96, w: 250, h: 330 },
  { x: 480, y: 80, w: 320, h: 346 },
  { x: 950, y: 96, w: 250, h: 330 },
];

function archPath(ctx, win) {
  const { x, y, w, h } = win;
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawSkyAndSea(ctx, time) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, "#141a38");
  sky.addColorStop(0.45, "#3a2f56");
  sky.addColorStop(0.75, "#8a4a3c");
  sky.addColorStop(1, "#d98a4a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 430);

  // Low sun, half drowned in cloud.
  const sun = ctx.createRadialGradient(640, 330, 8, 640, 330, 130);
  sun.addColorStop(0, "rgba(255, 214, 140, 0.95)");
  sun.addColorStop(0.35, "rgba(255, 170, 90, 0.55)");
  sun.addColorStop(1, "rgba(255, 170, 90, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(480, 180, 320, 300);
  ctx.fillStyle = "#ffd68c";
  ellipse(ctx, 640, 332, 34, 30);

  // Storm clouds drifting.
  ctx.fillStyle = "rgba(24, 26, 52, 0.85)";
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 211 + time * (6 + i * 2)) % 1500) - 110;
    const cy = 52 + i * 26;
    ellipse(ctx, cx, cy, 150, 26);
    ellipse(ctx, cx + 70, cy + 12, 110, 20);
  }

  // The sea.
  const sea = ctx.createLinearGradient(0, 330, 0, 430);
  sea.addColorStop(0, "#5a3a3a");
  sea.addColorStop(0.25, "#2c3348");
  sea.addColorStop(1, "#141c30");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 1280, 100);

  // Rolling waves, lit by the dying sun.
  for (let row = 0; row < 4; row++) {
    const y = 348 + row * 20;
    ctx.strokeStyle = row === 0 ? "rgba(255, 200, 120, 0.5)" : "rgba(180, 200, 230, 0.28)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 1.4 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // A little ship, far out, fighting the storm.
  const shipX = 1000 + Math.sin(time * 0.5) * 14;
  const shipY = 386 + Math.sin(time * 1.1) * 3;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(Math.sin(time * 0.9) * 0.06);
  ctx.fillStyle = "#1a120c";
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(24, 12);
  ctx.lineTo(-24, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1a120c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.fillStyle = "rgba(240, 220, 180, 0.9)";
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.lineTo(0, -6);
  ctx.lineTo(20, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRain(ctx, time) {
  ctx.strokeStyle = "rgba(200, 215, 240, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 97 + time * 260) % 1400 - 60;
    const y = (i * 53 + time * 420) % 460;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 22);
  }
  ctx.stroke();
}

function drawWallAndFloor(ctx) {
  // Back wall: old plaster, brass and wood.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, "#2a2118");
  wall.addColorStop(1, "#3a2c1c");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);

  // Wainscot line.
  ctx.fillStyle = "#241a10";
  ctx.fillRect(0, 440, 1280, 10);

  // Floor: worn wooden planks.
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, "#4a341f");
  floor.addColorStop(1, "#2c1e10");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = 566 + i * 20;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = i * 96 + (i % 2) * 48;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // A braided rug under the lamp.
  ctx.fillStyle = "#5e2f26";
  ellipse(ctx, 640, 640, 210, 34);
  ctx.fillStyle = "#7a4030";
  ellipse(ctx, 640, 640, 165, 26);
  ctx.fillStyle = "#a86a4a";
  ellipse(ctx, 640, 640, 118, 18);
}

// The lamp room interior, painted fresh every frame.
export function drawScene(ctx, state, time) {
  ctx.clearRect(0, 0, 1280, 720);
  drawWallAndFloor(ctx);

  // Windows: sky, sea and rain clipped to each arch.
  for (const win of WINDOWS) {
    ctx.save();
    archPath(ctx, win);
    ctx.clip();
    drawSkyAndSea(ctx, time);
    drawRain(ctx, time);
    ctx.restore();
    // Brass frame and mullions.
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 10;
    archPath(ctx, win);
    ctx.stroke();
    ctx.strokeStyle = "rgba(138, 109, 59, 0.9)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(win.x + win.w / 2, win.y + 14);
    ctx.lineTo(win.x + win.w / 2, win.y + win.h);
    ctx.moveTo(win.x, win.y + win.h * 0.55);
    ctx.lineTo(win.x + win.w, win.y + win.h * 0.55);
    ctx.stroke();
    // Stone sill.
    ctx.fillStyle = "#6b5a44";
    ctx.fillRect(win.x - 14, win.y + win.h, win.w + 28, 14);
  }

  drawTelescope(ctx, time);
  drawLogbookDesk(ctx);
  drawSeaChest(ctx, state);
  drawGreatLamp(ctx, state, time);
  drawBrine(ctx, state, time);
  drawElara(ctx, state, time);
  if (state.lampLit) drawBeam(ctx, time);
}

function drawTelescope(ctx, time) {
  // Brass telescope on a tripod, aimed at the storm.
  ctx.save();
  ctx.translate(215, 0);
  ctx.strokeStyle = "#5e4a22";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 556); ctx.lineTo(-34, 470);
  ctx.moveTo(0, 556); ctx.lineTo(34, 470);
  ctx.moveTo(0, 556); ctx.lineTo(0, 468);
  ctx.stroke();
  ctx.save();
  ctx.translate(0, 442);
  ctx.rotate(-0.5 + Math.sin(time * 0.2) * 0.01);
  const brass = ctx.createLinearGradient(0, -16, 0, 16);
  brass.addColorStop(0, "#e8c268");
  brass.addColorStop(0.5, "#a8823c");
  brass.addColorStop(1, "#6b5322");
  ctx.fillStyle = brass;
  rr(ctx, -95, -15, 150, 30, 14);
  ctx.fill();
  ctx.fillStyle = "#2a2118";
  ellipse(ctx, -98, 0, 8, 15);
  ctx.fillStyle = "rgba(180, 220, 255, 0.75)";
  ellipse(ctx, 56, 0, 7, 12);
  ctx.restore();
  ctx.restore();
}

function drawLogbookDesk(ctx) {
  // A small oak desk with the keeper's logbook, open.
  ctx.fillStyle = "#4a2e18";
  ctx.fillRect(392, 492, 150, 12);
  ctx.fillStyle = "#3a2412";
  ctx.fillRect(400, 504, 10, 56);
  ctx.fillRect(524, 504, 10, 56);
  // Open logbook.
  ctx.fillStyle = "#e8dcc0";
  ctx.save();
  ctx.translate(467, 486);
  ctx.rotate(-0.04);
  rr(ctx, -52, -14, 52, 28, 3);
  ctx.fill();
  rr(ctx, 0, -14, 52, 28, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(60, 50, 30, 0.6)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-46, -7 + i * 6); ctx.lineTo(-6, -7 + i * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -7 + i * 6); ctx.lineTo(46, -7 + i * 6); ctx.stroke();
  }
  ctx.restore();
  // Inkwell and quill.
  ctx.fillStyle = "#1a1a22";
  ellipse(ctx, 528, 490, 8, 6);
  ctx.strokeStyle = "#e8e0cc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(528, 488);
  ctx.quadraticCurveTo(540, 470, 552, 462);
  ctx.stroke();
  // A brass key glints beneath the logbook once Brine has told you.
  // (Drawn by scene.js marker logic; the key itself lives in inventory.)
}

function drawSeaChest(ctx, state) {
  ctx.save();
  ctx.translate(1085, 0);
  ctx.fillStyle = "#4a2c14";
  rr(ctx, -78, 452, 156, 104, 10);
  ctx.fill();
  ctx.fillStyle = "#5e3a1c";
  rr(ctx, -78, 452, 156, 26, 10);
  ctx.fill();
  ctx.fillStyle = "#a8823c";
  ctx.fillRect(-78, 476, 156, 6);
  ctx.fillRect(-14, 452, 28, 104);
  ctx.fillRect(-78, 452, 156, 4);
  // Padlock.
  if (!state.chestOpen) {
    ctx.fillStyle = "#c9a44a";
    rr(ctx, -16, 500, 32, 28, 5);
    ctx.fill();
    ctx.strokeStyle = "#c9a44a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 500, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#241a10";
    ellipse(ctx, 0, 512, 4, 5);
  } else {
    // Lid swung open, oil flask gone / taken.
    ctx.fillStyle = "#5e3a1c";
    ctx.save();
    ctx.translate(0, 452);
    ctx.rotate(-0.9);
    rr(ctx, -78, -24, 156, 26, 10);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#241408";
    ctx.fillRect(-70, 470, 140, 14);
  }
  ctx.restore();
}

function drawGreatLamp(ctx, state, time) {
  const cx = 640;
  // Pedestal.
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(cx - 58, 470, 116, 90);
  ctx.fillStyle = "#8a6d3b";
  ctx.fillRect(cx - 66, 462, 132, 10);
  ctx.fillRect(cx - 52, 556, 104, 8);
  // Brass base ring.
  ctx.fillStyle = "#a8823c";
  ellipse(ctx, cx, 466, 74, 12);

  // Fresnel lens: stacked glass rings.
  const lit = state.lampLit;
  const filled = state.lampFilled;
  const glow = ctx.createRadialGradient(cx, 330, 10, cx, 330, 190);
  if (lit) {
    glow.addColorStop(0, "rgba(255, 220, 130, 0.85)");
    glow.addColorStop(0.5, "rgba(255, 180, 80, 0.28)");
    glow.addColorStop(1, "rgba(255, 180, 80, 0)");
  } else if (filled) {
    glow.addColorStop(0, "rgba(120, 160, 200, 0.25)");
    glow.addColorStop(1, "rgba(120, 160, 200, 0)");
  } else {
    glow.addColorStop(0, "rgba(90, 110, 150, 0.14)");
    glow.addColorStop(1, "rgba(90, 110, 150, 0)");
  }
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 200, 130, 400, 400);

  ctx.save();
  ctx.translate(cx, 330);
  const glass = lit
    ? "rgba(255, 214, 120, 0.92)"
    : filled ? "rgba(150, 180, 210, 0.55)" : "rgba(120, 140, 175, 0.4)";
  ctx.fillStyle = glass;
  rr(ctx, -62, -118, 124, 200, 26);
  ctx.fill();
  // Lens rings.
  ctx.strokeStyle = lit ? "rgba(120, 70, 10, 0.55)" : "rgba(40, 50, 70, 0.6)";
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-58, i * 28);
    ctx.quadraticCurveTo(0, i * 28 + 10, 58, i * 28);
    ctx.stroke();
  }
  // Flame.
  if (lit) {
    const flick = Math.sin(time * 9) * 3;
    const flame = ctx.createRadialGradient(0, -10 + flick, 2, 0, -10, 42);
    flame.addColorStop(0, "rgba(255, 250, 210, 1)");
    flame.addColorStop(0.5, "rgba(255, 190, 80, 0.9)");
    flame.addColorStop(1, "rgba(255, 120, 30, 0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(0, -58 + flick);
    ctx.quadraticCurveTo(26, -20, 14, 8);
    ctx.quadraticCurveTo(0, 22, -14, 8);
    ctx.quadraticCurveTo(-26, -20, 0, -58 + flick);
    ctx.fill();
  }
  // Brass ribs and cap.
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-62, -118); ctx.lineTo(-62, 82);
  ctx.moveTo(62, -118); ctx.lineTo(62, 82);
  ctx.moveTo(-62, -118); ctx.lineTo(62, -118);
  ctx.moveTo(-62, 82); ctx.lineTo(62, 82);
  ctx.stroke();
  ctx.fillStyle = "#a8823c";
  ctx.beginPath();
  ctx.moveTo(-52, -118);
  ctx.lineTo(52, -118);
  ctx.lineTo(30, -148);
  ctx.lineTo(-30, -148);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBeam(ctx, time) {
  // The lamp's beam sweeps the storm, left and right.
  const angle = Math.sin(time * 0.35) * 0.9;
  const cx = 640, cy = 330;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 560, 0);
  beam.addColorStop(0, "rgba(255, 230, 150, 0.55)");
  beam.addColorStop(1, "rgba(255, 230, 150, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(560, -90);
  ctx.lineTo(560, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.rotate(Math.PI);
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(560, -90);
  ctx.lineTo(560, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBrine(ctx, state, time) {
  // Brine, the old gull — white, grey-winged, orange-beaked, perched on the
  // centre window's sill, head bobbing as he watches the storm.
  const x = 768, y = 428;
  const bob = Math.sin(time * 2.2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = "#e8e4da";
  ellipse(ctx, 0, -16, 26, 20); // body
  ctx.fillStyle = "#9aa0a8";
  ellipse(ctx, -8, -26, 22, 12); // wing
  ctx.fillStyle = "#e8e4da";
  ellipse(ctx, 18, -34, 12, 11); // head
  ctx.fillStyle = "#e8892a";
  ctx.beginPath();
  ctx.moveTo(28, -36);
  ctx.lineTo(42, -32);
  ctx.lineTo(28, -29);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#14141c";
  ellipse(ctx, 21, -36, 2.4, 2.4);
  // Tail.
  ctx.fillStyle = "#9aa0a8";
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(-40, -2);
  ctx.lineTo(-24, -6);
  ctx.closePath();
  ctx.fill();
  // Thin legs on the sill.
  ctx.strokeStyle = "#e8892a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, 2); ctx.lineTo(-6, 8);
  ctx.moveTo(6, 2); ctx.lineTo(6, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawElara(ctx, state, time) {
  // Elara, the keeper: teal coat, red scarf, dark hair in a bun.
  // Readable by silhouette — the scarf is her signature.
  const x = state.elara.x;
  const y = 560; // floor line
  const walking = state.elara.walking;
  const phase = state.elara.phase;
  const dir = state.elara.facing; // 1 right, -1 left
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(time * 1.6) * 1.5;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);

  // Legs.
  ctx.strokeStyle = "#1c2430";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const swing = walking ? Math.sin(phase) * 12 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -58); ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(0, -58); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = "#241a10";
  ellipse(ctx, -6 + swing, -2, 9, 5);
  ellipse(ctx, 6 - swing, -2, 9, 5);

  // Coat: deep teal, flared.
  ctx.fillStyle = "#1e4a52";
  ctx.beginPath();
  ctx.moveTo(-8, -128);
  ctx.lineTo(8, -128);
  ctx.lineTo(20, -56);
  ctx.lineTo(-20, -56);
  ctx.closePath();
  ctx.fill();
  // Coat shading + belt.
  ctx.fillStyle = "#17383e";
  ctx.fillRect(-20, -72, 40, 5);
  ctx.fillStyle = "#c9a44a";
  ctx.fillRect(-4, -72, 8, 5);

  // Arm reaching slightly forward.
  ctx.strokeStyle = "#1e4a52";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(6, -118);
  ctx.lineTo(18 + (walking ? Math.sin(phase) * 4 : 0), -88);
  ctx.stroke();

  // Head.
  ctx.fillStyle = "#e8c39a";
  ellipse(ctx, 0, -142, 13, 14);
  // Hair: dark bun.
  ctx.fillStyle = "#2a1a12";
  ctx.beginPath();
  ctx.arc(0, -146, 13, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, -2, -158, 7, 6);
  // Red scarf — her signature, fluttering.
  ctx.fillStyle = "#a83226";
  ctx.fillRect(-13, -130, 26, 8);
  const flutter = Math.sin(time * 3 + phase) * 5;
  ctx.beginPath();
  ctx.moveTo(10, -128);
  ctx.lineTo(30 + flutter, -122);
  ctx.lineTo(28 + flutter, -112);
  ctx.lineTo(8, -120);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

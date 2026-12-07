// The Clockmaker's Attic: everything the player sees, painted on one canvas.
// One job: drawing. The scene, the character, the hotspots, the inventory
// strip, the dialogue bar, the title and the win — all canvas, all original.

import { CLOCK, DIALOGUE, FLOOR_Y, HOTSPOTS, STRIP_H, STRIP_Y, VIEW_H, VIEW_W } from './config.js';
import { makeRng, range } from './random.js';
import { slotItem, slotRect } from './inventory.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Trebuchet MS", Verdana, sans-serif';

// Dust motes, fixed by seed so every screenshot run paints the same attic.
const MOTES = (() => {
  const rng = makeRng(7);
  const list = [];
  for (let i = 0; i < 46; i += 1) {
    list.push({ x: range(rng, 40, 1240), y: range(rng, 30, 590), r: range(rng, 1, 2.6), s: range(rng, 0.2, 0.7), p: range(rng, 0, 6.28) });
  }
  return list;
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------- scene

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, STRIP_Y);
  g.addColorStop(0, '#141d33');
  g.addColorStop(0.55, '#1d2b47');
  g.addColorStop(1, '#2a2118');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, STRIP_Y);
  // Attic beams.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 0, VIEW_W, 26);
  ctx.save();
  ctx.translate(300, 0);
  ctx.rotate(0.5);
  ctx.fillRect(-14, -40, 28, 240);
  ctx.restore();
  ctx.save();
  ctx.translate(980, 0);
  ctx.rotate(-0.5);
  ctx.fillRect(-14, -40, 28, 240);
  ctx.restore();
  // Warm lamplight wash over everything.
  const flicker = 0.9 + 0.1 * Math.sin(state.time * 2.3) * Math.sin(state.time * 5.1);
  const glow = ctx.createRadialGradient(380, 120, 20, 380, 120, 620);
  glow.addColorStop(0, `rgba(255, 196, 110, ${0.34 * flicker})`);
  glow.addColorStop(0.6, `rgba(255, 170, 80, ${0.12 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_W, STRIP_Y);
}

function drawLamp(ctx, state) {
  const flicker = 0.9 + 0.1 * Math.sin(state.time * 2.3);
  ctx.strokeStyle = '#0e0a06';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(380, 0);
  ctx.lineTo(380, 96);
  ctx.stroke();
  const glow = ctx.createRadialGradient(380, 132, 4, 380, 132, 90);
  glow.addColorStop(0, `rgba(255, 220, 140, ${0.85 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(380, 132, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.moveTo(352, 128);
  ctx.lineTo(408, 128);
  ctx.lineTo(396, 96);
  ctx.lineTo(364, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255, 226, 150, ${0.95 * flicker})`;
  ctx.beginPath();
  ctx.ellipse(380, 132, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx) {
  // Frame.
  ctx.fillStyle = '#3a2a16';
  rr(ctx, 668, 52, 170, 210, 8);
  ctx.fill();
  // Night sky and moon.
  const sky = ctx.createLinearGradient(668, 52, 838, 262);
  sky.addColorStop(0, '#0d1b3d');
  sky.addColorStop(1, '#274b7a');
  ctx.fillStyle = sky;
  ctx.fillRect(678, 62, 150, 190);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(790, 104, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath();
  ctx.arc(782, 98, 6, 0, Math.PI * 2);
  ctx.arc(796, 112, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8ecff';
  const stars = [[700, 84], [724, 130], [742, 76], [700, 170], [812, 160], [760, 200], [694, 220], [818, 210]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftops below.
  ctx.fillStyle = '#101c33';
  ctx.beginPath();
  ctx.moveTo(678, 252);
  ctx.lineTo(720, 214);
  ctx.lineTo(762, 252);
  ctx.lineTo(800, 220);
  ctx.lineTo(828, 252);
  ctx.closePath();
  ctx.fill();
  // Mullions.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(748, 62, 8, 190);
  ctx.fillRect(678, 152, 150, 8);
  // Moonlight shaft across the floor.
  const shaft = ctx.createLinearGradient(700, 260, 900, 560);
  shaft.addColorStop(0, 'rgba(150, 180, 235, 0.16)');
  shaft.addColorStop(1, 'rgba(150, 180, 235, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(700, 262);
  ctx.lineTo(820, 262);
  ctx.lineTo(980, 560);
  ctx.lineTo(760, 560);
  ctx.closePath();
  ctx.fill();
}

function drawShelfAndOwl(ctx, state) {
  // Shelf board and jars.
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(420, 306, 210, 14);
  ctx.fillStyle = '#2c1f0e';
  ctx.fillRect(420, 320, 210, 6);
  ctx.fillStyle = '#5d7a52';
  ctx.beginPath();
  ctx.ellipse(452, 292, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.ellipse(596, 294, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // The brass owl automaton.
  const ox = 523;
  const oy = 252;
  const blink = (state.time % 4.2) < 0.14 ? 0.15 : 1;
  // Body: brass, barrel-shaped, with rivets.
  const body = ctx.createLinearGradient(ox - 34, oy - 46, ox + 34, oy + 40);
  body.addColorStop(0, '#d9a441');
  body.addColorStop(0.5, '#a87c22');
  body.addColorStop(1, '#7c5a16');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(ox, oy, 38, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly plate.
  ctx.fillStyle = '#e8c268';
  ctx.beginPath();
  ctx.ellipse(ox, oy + 12, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ear tufts and beak.
  ctx.fillStyle = '#8a651c';
  ctx.beginPath();
  ctx.moveTo(ox - 30, oy - 38);
  ctx.lineTo(ox - 44, oy - 66);
  ctx.lineTo(ox - 12, oy - 48);
  ctx.closePath();
  ctx.moveTo(ox + 30, oy - 38);
  ctx.lineTo(ox + 44, oy - 66);
  ctx.lineTo(ox + 12, oy - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.moveTo(ox - 8, oy - 22);
  ctx.lineTo(ox + 8, oy - 22);
  ctx.lineTo(ox, oy - 8);
  ctx.closePath();
  ctx.fill();
  // Glowing amber eyes.
  for (const ex of [-16, 16]) {
    ctx.fillStyle = 'rgba(255, 207, 94, 0.3)';
    ctx.beginPath();
    ctx.arc(ox + ex, oy - 30, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a10';
    ctx.beginPath();
    ctx.arc(ox + ex, oy - 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(ox + ex, oy - 30, 9 * blink + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.beginPath();
    ctx.arc(ox + ex, oy - 30, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wings folded at its sides.
  ctx.fillStyle = '#8a651c';
  ctx.beginPath();
  ctx.ellipse(ox - 36, oy + 6, 10, 26, 0.25, 0, Math.PI * 2);
  ctx.ellipse(ox + 36, oy + 6, 10, 26, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Little keyhole on its chest: it winds by key.
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath();
  ctx.arc(ox, oy + 26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ox - 1.5, oy + 26, 3, 8);
  // Perch feet.
  ctx.strokeStyle = '#5e430f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ox - 14, oy + 46);
  ctx.lineTo(ox - 14, oy + 54);
  ctx.moveTo(ox + 14, oy + 46);
  ctx.lineTo(ox + 14, oy + 54);
  ctx.stroke();
  // A tiny brass gear turning beside it when wound.
  if (state.flags.owlWound) {
    drawGear(ctx, 596, 236, 16, state.time * 1.4, '#c98f2e');
  }
}

function drawGear(ctx, x, y, r, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3, -r - 6, 6, 10);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1f0e';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWorkbench(ctx, state) {
  // Legs and top.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(66, 470, 18, 90);
  ctx.fillRect(312, 470, 18, 90);
  const top = ctx.createLinearGradient(48, 440, 48, 470);
  top.addColorStop(0, '#7a5a2e');
  top.addColorStop(1, '#5d4423');
  ctx.fillStyle = top;
  ctx.fillRect(48, 440, 300, 30);
  // The little drawer: closed, or open with the key gone.
  ctx.fillStyle = '#6b4e26';
  if (state.flags.keyFound) {
    ctx.fillRect(120, 470, 90, 16);
    ctx.fillStyle = '#241a10';
    ctx.fillRect(120, 470, 90, 6);
  } else {
    ctx.fillRect(120, 470, 90, 26);
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.arc(165, 483, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hammer, spare springs, a half-finished cuckoo.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(240, 446);
  ctx.lineTo(268, 418);
  ctx.stroke();
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(258, 404, 26, 16);
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(300 + i * 4, 428 - i * 2, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.ellipse(96, 428, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // A candle on the bench, lit.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(330, 408, 10, 32);
  const flame = 0.85 + 0.15 * Math.sin(state.time * 9);
  ctx.fillStyle = `rgba(255, 190, 80, ${flame})`;
  ctx.beginPath();
  ctx.ellipse(335, 400, 5, 9 * flame, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawClock(ctx, state) {
  // Tall wooden case.
  const caseGrad = ctx.createLinearGradient(898, 96, 1198, 96);
  caseGrad.addColorStop(0, '#4a3419');
  caseGrad.addColorStop(0.5, '#6b4e26');
  caseGrad.addColorStop(1, '#3a2a16');
  ctx.fillStyle = caseGrad;
  rr(ctx, 898, 96, 300, 464, 10);
  ctx.fill();
  ctx.fillStyle = '#2c1f0e';
  ctx.fillRect(898, 96, 300, 12);
  // Brass face ring and face.
  const face = ctx.createRadialGradient(CLOCK.faceX - 30, CLOCK.faceY - 40, 20, CLOCK.faceX, CLOCK.faceY, CLOCK.faceR);
  face.addColorStop(0, '#f4e3b0');
  face.addColorStop(0.7, '#e3c887');
  face.addColorStop(1, '#c9a45c');
  ctx.fillStyle = '#8a651c';
  ctx.beginPath();
  ctx.arc(CLOCK.faceX, CLOCK.faceY, CLOCK.faceR + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(CLOCK.faceX, CLOCK.faceY, CLOCK.faceR, 0, Math.PI * 2);
  ctx.fill();
  // Roman numerals.
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#3a2a10';
  ctx.font = `bold 22px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], CLOCK.faceX + Math.cos(a) * 100, CLOCK.faceY + Math.sin(a) * 100);
  }
  // Tick marks.
  ctx.strokeStyle = '#3a2a10';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r1 = i % 5 === 0 ? 116 : 121;
    ctx.beginPath();
    ctx.moveTo(CLOCK.faceX + Math.cos(a) * r1, CLOCK.faceY + Math.sin(a) * r1);
    ctx.lineTo(CLOCK.faceX + Math.cos(a) * 126, CLOCK.faceY + Math.sin(a) * 126);
    ctx.stroke();
  }
  // Hands: hour hand shows the set hour, minute hand rests at twelve.
  const hourAngle = ((state.clockHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(CLOCK.faceX, CLOCK.faceY);
  ctx.lineTo(CLOCK.faceX + Math.cos(hourAngle) * 62, CLOCK.faceY + Math.sin(hourAngle) * 62);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(CLOCK.faceX, CLOCK.faceY);
  ctx.lineTo(CLOCK.faceX, CLOCK.faceY - 96);
  ctx.stroke();
  ctx.fillStyle = '#8a651c';
  ctx.beginPath();
  ctx.arc(CLOCK.faceX, CLOCK.faceY, 9, 0, Math.PI * 2);
  ctx.fill();
  // Gearworks window in the case, below the face.
  ctx.fillStyle = '#1a1206';
  rr(ctx, 938, 398, 214, 130, 8);
  ctx.fill();
  const turning = state.flags.wound ? state.time * 1.8 : 0;
  const oiled = state.flags.gearsOiled;
  drawGear(ctx, 990, 462, 26, turning, oiled ? '#d9a441' : '#8a7a52');
  drawGear(ctx, 1062, 462, 20, -turning * 1.3, oiled ? '#c98f2e' : '#7a6a45');
  drawGear(ctx, 1108, 500, 14, turning * 1.9, oiled ? '#b8892e' : '#6a5a3a');
  // Pendulum, swinging once wound.
  const swing = state.flags.wound ? Math.sin(state.time * 2.1) * 0.28 : 0;
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(CLOCK.gearsX, 398);
  ctx.lineTo(CLOCK.gearsX + Math.sin(swing) * 52, 398 + Math.cos(swing) * 52 + 62);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(CLOCK.gearsX + Math.sin(swing) * 52, 398 + Math.cos(swing) * 52 + 62, 14, 0, Math.PI * 2);
  ctx.fill();
  // A small plaque under the gearworks window.
  ctx.fillStyle = '#2c1f0e';
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillText('TOBIN & SON · 1897', CLOCK.faceX, 548);
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, STRIP_Y);
  g.addColorStop(0, '#6b4e26');
  g.addColorStop(1, '#4a3419');
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, STRIP_Y - FLOOR_Y);
  ctx.strokeStyle = 'rgba(30, 20, 8, 0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x, STRIP_Y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 22);
  ctx.lineTo(VIEW_W, FLOOR_Y + 22);
  ctx.stroke();
}

function drawMotes(ctx, state) {
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (const m of MOTES) {
    const y = m.y + Math.sin(state.time * m.s + m.p) * 8;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(state.time * m.s + m.p);
    ctx.beginPath();
    ctx.arc(m.x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- Wren

function drawWren(ctx, state) {
  const w = state.wren;
  const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 5 : Math.sin(state.time * 1.6) * 1.5;
  const x = w.x;
  const feetY = FLOOR_Y + 34;
  const topY = feetY - 118 + bob;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(w.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 8, 4, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, feetY + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(-12, feetY - 12, 11, 12);
  ctx.fillRect(2, feetY - 12, 11, 12);
  // Green apprentice coat, flared.
  const coat = ctx.createLinearGradient(0, topY + 30, 0, feetY);
  coat.addColorStop(0, '#3f6b3a');
  coat.addColorStop(1, '#2c4d28');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-14, topY + 34);
  ctx.lineTo(14, topY + 34);
  ctx.lineTo(24, feetY - 12);
  ctx.lineTo(-24, feetY - 12);
  ctx.closePath();
  ctx.fill();
  // Belt and brass buckle.
  ctx.fillStyle = '#5d4423';
  ctx.fillRect(-16, topY + 62, 32, 7);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-4, topY + 61, 8, 9);
  // Arms: one reaching forward when walking.
  ctx.strokeStyle = '#2c4d28';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = w.walking ? Math.sin(w.bob) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-10, topY + 40);
  ctx.lineTo(-18, topY + 62 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, topY + 40);
  ctx.lineTo(18, topY + 62 - swing);
  ctx.stroke();
  // Head: warm skin, brown hair under a green hood edge.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(2, topY + 18, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.arc(0, topY + 12, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c4d28';
  ctx.beginPath();
  ctx.moveTo(-14, topY + 8);
  ctx.quadraticCurveTo(0, topY - 12, 16, topY + 10);
  ctx.quadraticCurveTo(8, topY - 2, 0, topY + 2);
  ctx.quadraticCurveTo(-8, topY - 2, -14, topY + 8);
  ctx.fill();
  // Eye, looking toward where she faces.
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(8, topY + 18, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#a83a2e';
  ctx.fillRect(-12, topY + 30, 26, 7);
  ctx.beginPath();
  ctx.moveTo(-12, topY + 32);
  ctx.lineTo(-26 - Math.sin(state.time * 3) * 3, topY + 44);
  ctx.lineTo(-12, topY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- overlays

function drawHotspotMarkers(ctx, state) {
  const hoveredId = state.hovered ? state.hovered.id : null;
  for (const h of HOTSPOTS) {
    const active = state.showAllLabels || hoveredId === h.id;
    if (!active) continue;
    // Golden sparkle over the hotspot.
    const pulse = 1 + 0.18 * Math.sin(state.time * 3 + h.labelAt.x);
    ctx.save();
    ctx.translate(h.labelAt.x, h.labelAt.y - 14);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(2, -2, 9, 0);
    ctx.quadraticCurveTo(2, 2, 0, 9);
    ctx.quadraticCurveTo(-2, 2, -9, 0);
    ctx.quadraticCurveTo(-2, -2, 0, -9);
    ctx.fill();
    ctx.restore();
    // Pill label: verb + name.
    const label = `${h.verb} ${h.name}`;
    ctx.font = `bold 17px ${SANS}`;
    const w = ctx.measureText(label).width + 24;
    const x = Math.max(8, Math.min(VIEW_W - w - 8, h.labelAt.x - w / 2));
    const y = h.labelAt.y - 34;
    ctx.fillStyle = 'rgba(20, 14, 6, 0.88)';
    rr(ctx, x, y, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    rr(ctx, x, y, w, 26, 13);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 14);
  }
  // The hovered hotspot also gets a soft outline around its area.
  if (state.hovered) {
    const r = state.hovered.rect;
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawItemIcon(ctx, itemId, cx, cy, size) {
  if (itemId === 'key') {
    // Brass winding key: ring bow, shaft, teeth.
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#d9a441';
    ctx.lineWidth = size * 0.09;
    ctx.beginPath();
    ctx.arc(cx - size * 0.26, cy, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.06, cy);
    ctx.lineTo(cx + size * 0.42, cy);
    ctx.stroke();
    ctx.fillRect(cx + size * 0.3, cy, size * 0.09, size * 0.16);
    ctx.fillRect(cx + size * 0.16, cy, size * 0.09, size * 0.12);
  } else {
    // Oil can: body, spout, handle.
    ctx.fillStyle = '#b8892e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.12, size * 0.26, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(cx - size * 0.3, cy - size * 0.28, size * 0.12, size * 0.1);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = size * 0.07;
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.2, cy - size * 0.1);
    ctx.lineTo(cx + size * 0.44, cy - size * 0.34);
    ctx.stroke();
    ctx.strokeStyle = '#8a651c';
    ctx.lineWidth = size * 0.06;
    ctx.beginPath();
    ctx.arc(cx - size * 0.1, cy - size * 0.3, size * 0.16, Math.PI, 0);
    ctx.stroke();
  }
}

function drawInventory(ctx, state) {
  // Wooden strip.
  const g = ctx.createLinearGradient(0, STRIP_Y, 0, VIEW_H);
  g.addColorStop(0, '#3a2a16');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, STRIP_Y, VIEW_W, 3);
  // Title at the left.
  ctx.fillStyle = '#e8c268';
  ctx.font = `bold 20px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Wren\'s satchel', 36, STRIP_Y + 30);
  ctx.fillStyle = '#b8a67e';
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillText(state.selectedItem ? 'Click a hotspot to use it' : 'Click an object, then a hotspot', 36, STRIP_Y + 58);
  // Clock status at the right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8c268';
  ctx.font = `bold 18px ${SERIF}`;
  const status = state.flags.clockSet
    ? 'The clock ticks again'
    : state.flags.wound
      ? `Hands at ${state.clockHour === 0 ? 12 : state.clockHour} — the owl said three`
      : state.flags.gearsOiled
        ? 'Gears oiled — wind the clock'
        : 'The clock is stopped';
  ctx.fillText(status, VIEW_W - 36, STRIP_Y + 30);
  ctx.fillStyle = '#b8a67e';
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillText(state.flags.owlWound ? 'The owl remembers your kindness' : state.flags.promisedOwl ? 'You promised the owl' : 'The owl knows the hour', VIEW_W - 36, STRIP_Y + 58);
  // Two slots.
  for (let i = 0; i < 2; i += 1) {
    const r = slotRect(i);
    const item = slotItem(state, i);
    const selected = item && state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.25)' : 'rgba(0, 0, 0, 0.35)';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : '#7a5a2e';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item.id, r.x + r.w / 2, r.y + r.h / 2 - 8, 52);
      ctx.fillStyle = selected ? '#ffe9b0' : '#d9c8a0';
      ctx.font = `bold 13px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 12);
    } else {
      ctx.fillStyle = '#6a5a3a';
      ctx.font = `italic 13px ${SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2 + 4);
    }
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const { x, y, w, h } = DIALOGUE;
  // Parchment panel.
  ctx.fillStyle = 'rgba(18, 12, 6, 0.92)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  // Speaker name.
  ctx.fillStyle = '#ffd76a';
  ctx.font = `bold 19px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, x + 24, y + 32);
  // Body text.
  ctx.fillStyle = '#f4e8cc';
  ctx.font = `19px ${SERIF}`;
  const lines = wrapText(ctx, d.text, w - 48);
  lines.forEach((ln, i) => ctx.fillText(ln, x + 24, y + 62 + i * 26));
  if (d.options) {
    // Clickable options, laid out under the text.
    const oy = y + 56 + lines.length * 26;
    let ox = x + 24;
    ctx.font = `bold 15px ${SANS}`;
    for (const opt of d.options) {
      const ow = ctx.measureText(opt.label).width + 28;
      ctx.fillStyle = 'rgba(217, 164, 65, 0.2)';
      rr(ctx, ox, oy, ow, 28, 14);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.5;
      rr(ctx, ox, oy, ow, 28, 14);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opt.label, ox + ow / 2, oy + 15);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      opt._rect = { x: ox, y: oy, w: ow, h: 28 };
      ox += ow + 12;
    }
  } else {
    ctx.fillStyle = '#b8a67e';
    ctx.font = `italic 14px ${SERIF}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▼', x + w - 20, y + h - 14);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 12, 24, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A small clock face behind the title.
  ctx.fillStyle = '#e3c887';
  ctx.beginPath();
  ctx.arc(640, 190, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a651c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 190, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 190);
  ctx.lineTo(640, 140);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 190);
  ctx.lineTo(640, 190);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = `bold 64px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('The Clockmaker\'s Attic', 640, 340);
  ctx.fillStyle = '#e8c268';
  ctx.font = `italic 24px ${SERIF}`;
  ctx.fillText('A point-and-click tale in one lamplit room', 640, 384);
  ctx.fillStyle = '#f4e8cc';
  ctx.font = `19px ${SERIF}`;
  ctx.fillText('The town clock stopped at midnight. Wren, the apprentice, must wind it', 640, 440);
  ctx.fillText('before dawn — if the brass owl will tell her the hour.', 640, 468);
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.fillStyle = `rgba(255, 215, 106, ${pulse})`;
  ctx.font = `bold 22px ${SANS}`;
  ctx.fillText('— Click to begin —', 640, 540);
  ctx.fillStyle = '#b8a67e';
  ctx.font = `15px ${SANS}`;
  ctx.fillText('Click a hotspot to walk there · Hover to see what it does · Click an object, then a hotspot, to use it', 640, 596);
  ctx.fillText('M mute · R restart', 640, 624);
}

function drawWin(ctx, state) {
  // Dawn breaking over the attic.
  const dawnT = Math.min(1, (state.time - state.winAt) / 3);
  const dawn = ctx.createLinearGradient(0, 0, VIEW_W, 0);
  dawn.addColorStop(0, `rgba(20, 16, 40, ${0.55 * (1 - dawnT * 0.5)})`);
  dawn.addColorStop(1, `rgba(255, 190, 110, ${0.35 + 0.45 * dawnT})`);
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, VIEW_W, STRIP_Y);
  ctx.fillStyle = 'rgba(12, 10, 22, 0.72)';
  rr(ctx, 290, 180, 700, 260, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  rr(ctx, 290, 180, 700, 260, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = `bold 52px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('The town wakes', 640, 268);
  ctx.fillStyle = '#f4e8cc';
  ctx.font = `italic 22px ${SERIF}`;
  ctx.fillText('DONG... DONG... DONG... Three o\'clock, struck true.', 640, 316);
  ctx.font = `19px ${SERIF}`;
  ctx.fillText('The baker rises, the windows open, and the clock ticks on —', 640, 352);
  ctx.fillText('because Wren remembered, and the owl kept its word.', 640, 380);
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.fillStyle = `rgba(255, 215, 106, ${pulse})`;
  ctx.font = `bold 20px ${SANS}`;
  ctx.fillText('— Click to play again —', 640, 420);
}

// ---------------------------------------------------------------- root

export function render(state, ctx) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawWall(ctx, state);
    drawWindow(ctx);
    drawShelfAndOwl(ctx, state);
    drawWorkbench(ctx, state);
    drawClock(ctx, state);
    drawFloor(ctx);
    drawMotes(ctx, state);
    drawWren(ctx, state);
    drawInventory(ctx, state);
    drawTitle(ctx, state);
    return;
  }
  drawWall(ctx, state);
  drawWindow(ctx);
  drawShelfAndOwl(ctx, state);
  drawWorkbench(ctx, state);
  drawClock(ctx, state);
  drawFloor(ctx);
  drawMotes(ctx, state);
  drawWren(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawInventory(ctx, state);
  // On the win screen the panel carries the words; no dialogue bar below it.
  if (state.screen !== 'win') drawDialogue(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
}

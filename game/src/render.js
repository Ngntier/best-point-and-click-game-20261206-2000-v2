// render.js — paints the whole bakery in code: walls, moon window, pantry,
// oven, cat, Mira, dialogue panel, inventory strip, and the win overlay.
// No images, no network — every shape below is drawn with canvas calls.

import { HOTSPOTS, VIEW } from './world.js';
import { ITEMS, STRIP, drawIcon, slotRect } from './inventory.js';

const GOLD = '#e8b64c';
const CREAM = '#f6ead2';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function draw(ctx, world, hover) {
  const t = world.time;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawWall(ctx, t);
  drawWindow(ctx, t);
  drawShelves(ctx);
  drawPantry(ctx, world);
  drawCounter(ctx);
  drawOven(ctx, world, t);
  drawCat(ctx, world, t);
  drawMira(ctx, world, t);
  drawDust(ctx, t);
  drawHotspotHints(ctx, world, hover, t);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawHoverLabel(ctx, hover);
  if (world.won) drawWin(ctx, world, t);
}

function drawWall(ctx, t) {
  // Plum-blue night wall, warm near the floor; wooden floorboards below.
  const wall = ctx.createLinearGradient(0, 0, 0, 480);
  wall.addColorStop(0, '#241d3d');
  wall.addColorStop(0.7, '#3a2b4d');
  wall.addColorStop(1, '#54382e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, 480);
  // Wainscot line.
  ctx.fillStyle = '#241a30';
  ctx.fillRect(0, 448, VIEW.w, 6);
  // Floorboards.
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(0, 480, VIEW.w, 94);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 500; y < 574; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.w, y);
    ctx.stroke();
  }
  for (let x = 120; x < VIEW.w; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x - 14, 574);
    ctx.stroke();
  }
  // Faint bunting flags for the festival, strung across the top.
  ctx.strokeStyle = '#6b5578';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, 26);
  ctx.quadraticCurveTo(480, 66, 930, 22);
  ctx.stroke();
  const flagColors = ['#d96a5f', '#e8b64c', '#7fb069', '#6a9fd8', '#c77fb0'];
  for (let i = 0; i < 15; i++) {
    const fx = 60 + i * 58;
    const fy = 30 + Math.sin((fx / 930) * Math.PI) * 26;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(fx - 11, fy);
    ctx.lineTo(fx + 11, fy + 2);
    ctx.lineTo(fx, fy + 20);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWindow(ctx, t) {
  // The round moon window — the room's focal point — with a sleepy moon.
  const cx = 480;
  const cy = 128;
  const r = 66;
  ctx.save();
  ctx.fillStyle = '#1a1430';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#0e1030');
  sky.addColorStop(1, '#3c2a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars, twinkling.
  for (let i = 0; i < 14; i++) {
    const sx = cx - r + ((i * 37) % (r * 2));
    const sy = cy - r + ((i * 53) % (r * 2));
    const tw = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.1);
    ctx.fillStyle = `rgba(255,244,200,${0.35 + 0.55 * tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The moon, big and low, with craters.
  ctx.fillStyle = '#f5e6b8';
  ctx.beginPath();
  ctx.arc(cx + 12, cy - 8, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,140,0.55)';
  ctx.beginPath();
  ctx.arc(cx + 2, cy - 16, 6, 0, Math.PI * 2);
  ctx.arc(cx + 24, cy + 4, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy - 2, 3, 0, Math.PI * 2);
  ctx.fill();
  // Crossbars.
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();
  // Moonlight spill on the floor.
  ctx.fillStyle = 'rgba(245,230,184,0.07)';
  ctx.beginPath();
  ctx.ellipse(480, 520, 180, 34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawShelves(ctx) {
  // Two shelves of jars and bowls between pantry and window.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(252, 176, 150, 10);
  ctx.fillRect(252, 256, 150, 10);
  const jars = [
    { x: 268, y: 176, w: 26, h: 34, c: '#b0713c' },
    { x: 302, y: 176, w: 22, h: 28, c: '#7fb069' },
    { x: 332, y: 176, w: 28, h: 38, c: '#c77fb0' },
    { x: 368, y: 176, w: 20, h: 26, c: '#6a9fd8' },
    { x: 264, y: 256, w: 30, h: 30, c: '#d96a5f' },
    { x: 302, y: 256, w: 24, h: 36, c: '#e8b64c' },
    { x: 334, y: 256, w: 26, h: 28, c: '#8a6a3e' },
    { x: 368, y: 256, w: 22, h: 32, c: '#b0713c' },
  ];
  for (const j of jars) {
    ctx.fillStyle = j.c;
    roundRect(ctx, j.x, j.y - j.h, j.w, j.h, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(j.x + 4, j.y - j.h + 4, 4, j.h - 10);
  }
}

function drawPantry(ctx, world) {
  const { x, y, w, h } = HOTSPOTS[0];
  // Door frame and arched door.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(x - 10, y - 8, w + 20, h + 8);
  ctx.fillStyle = world.pantryOpen ? '#1d1420' : '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w, y + 40);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  if (world.pantryOpen) {
    // Inside: shelves of moon flour sacks, glowing faintly.
    ctx.fillStyle = 'rgba(245,230,184,0.16)';
    ctx.fillRect(x + 14, y + 120, w - 28, 90);
    ctx.fillStyle = '#f4efe2';
    for (let i = 0; i < 3; i++) {
      const sx = x + 24 + i * 48;
      ctx.beginPath();
      ctx.ellipse(sx + 16, y + 190, 18, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8b64c';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOON FLOUR', x + w / 2, y + 240);
  } else {
    // Planks, brass lock, and the high hook where the key hangs.
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let px = x + 40; px < x + w; px += 40) {
      ctx.beginPath();
      ctx.moveTo(px, y + 20);
      ctx.lineTo(px, y + h);
      ctx.stroke();
    }
    // Brass lock.
    ctx.fillStyle = '#e8b64c';
    ctx.strokeStyle = '#8a6a1e';
    ctx.lineWidth = 2;
    roundRect(ctx, x + w / 2 - 14, y + 210, 28, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 210, 9, Math.PI, 0);
    ctx.stroke();
    // High hook, empty — the key is gone once Pip knocks it down.
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 58);
    ctx.lineTo(x + w / 2, y + 74);
    ctx.stroke();
    if (!world.fedCat) {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 82, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // A painted sign above the door.
  ctx.fillStyle = '#2c1e14';
  roundRect(ctx, x + 8, y - 34, w - 16, 24, 6);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANTRY', x + w / 2, y - 17);
}

function drawCounter(ctx) {
  // The long wooden counter with a mixing bowl and a honey pot.
  ctx.fillStyle = '#7a4f2c';
  ctx.fillRect(240, 420, 660, 16);
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(240, 436, 660, 34);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(240, 436, 660, 4);
  // Mixing bowl.
  ctx.fillStyle = '#6a9fd8';
  ctx.beginPath();
  ctx.ellipse(600, 414, 34, 14, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#8ab4e0';
  ctx.beginPath();
  ctx.ellipse(600, 412, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Honey pot.
  ctx.fillStyle = '#c98a3e';
  ctx.beginPath();
  ctx.arc(660, 404, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(660, 398, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawOven(ctx, world, t) {
  const { x, y, w, h } = HOTSPOTS[2];
  // Stone body.
  ctx.fillStyle = '#8a7f74';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.fillStyle = '#7a6f64';
  roundRect(ctx, x, y, w, 26, 12);
  ctx.fill();
  // Stone seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let sy = y + 60; sy < y + h - 30; sy += 46) {
    ctx.beginPath();
    ctx.moveTo(x + 8, sy);
    ctx.lineTo(x + w - 8, sy);
    ctx.stroke();
  }
  // Arched mouth.
  const mx = x + 46;
  const my = y + 96;
  const mw = w - 92;
  const mh = 150;
  ctx.fillStyle = '#241a20';
  ctx.beginPath();
  ctx.moveTo(mx, my + mh);
  ctx.lineTo(mx, my + 44);
  ctx.quadraticCurveTo(mx + mw / 2, my - 34, mx + mw, my + 44);
  ctx.lineTo(mx + mw, my + mh);
  ctx.closePath();
  ctx.fill();
  if (world.ovenLit) {
    // Fire glow inside the mouth, flickering.
    const flick = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1);
    const glow = ctx.createRadialGradient(mx + mw / 2, my + mh - 20, 8, mx + mw / 2, my + mh - 20, 120);
    glow.addColorStop(0, `rgba(255,170,60,${0.85 * flick})`);
    glow.addColorStop(0.5, `rgba(230,110,30,${0.45 * flick})`);
    glow.addColorStop(1, 'rgba(230,110,30,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx + mw / 2, my + mh - 20, 120, 0, Math.PI * 2);
    ctx.fill();
    // Flames.
    for (let i = 0; i < 3; i++) {
      const fx = mx + mw / 2 + (i - 1) * 34;
      const fh = 34 + 12 * Math.sin(t * 9 + i * 2.4);
      ctx.fillStyle = i === 1 ? '#ffd76a' : '#ff8a2a';
      ctx.beginPath();
      ctx.moveTo(fx - 16, my + mh);
      ctx.quadraticCurveTo(fx - 10, my + mh - fh, fx, my + mh - fh - 12);
      ctx.quadraticCurveTo(fx + 10, my + mh - fh, fx + 16, my + mh);
      ctx.closePath();
      ctx.fill();
    }
    // The baking loaf, glowing gold once it is in.
    if (world.baked) {
      ctx.fillStyle = '#e8a83e';
      ctx.strokeStyle = '#9a6214';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(mx + mw / 2, my + mh - 8, 52, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Cold kindling, waiting for a spark.
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const kx = mx + 30 + i * 34;
      ctx.beginPath();
      ctx.moveTo(kx, my + mh);
      ctx.lineTo(kx + 22, my + mh - 26);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(200,200,200,0.5)';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('kindling', mx + mw / 2, my + mh + 18);
  }
  // Chimney pipe and a painted sign.
  ctx.fillStyle = '#6f6459';
  ctx.fillRect(x + w / 2 - 22, y - 34, 44, 36);
  ctx.fillStyle = '#2c1e14';
  roundRect(ctx, x + 18, y + 8, w - 36, 26, 6);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STONE OVEN', x + w / 2, y + 26);
}

function drawCat(ctx, world, t) {
  const { x, y, w, h } = HOTSPOTS[1];
  const cx = x + w / 2;
  const ground = y + h - 6;
  // Tail, swaying slowly — Pip is patient, and he knows it.
  const sway = Math.sin(t * 1.2) * 8;
  ctx.strokeStyle = '#c96f2a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 34, ground - 8);
  ctx.quadraticCurveTo(cx - 62, ground - 26, cx - 52 + sway, ground - 52);
  ctx.stroke();
  // Body, sitting.
  ctx.fillStyle = '#d97b2f';
  ctx.beginPath();
  ctx.ellipse(cx, ground - 26, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes on the back.
  ctx.strokeStyle = '#a85a1c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 18 + i * 14, ground - 52);
    ctx.lineTo(cx - 14 + i * 14, ground - 38);
    ctx.stroke();
  }
  // Head.
  ctx.fillStyle = '#d97b2f';
  ctx.beginPath();
  ctx.arc(cx + 8, ground - 62, 22, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(cx - 8, ground - 76);
  ctx.lineTo(cx - 2, ground - 94);
  ctx.lineTo(cx + 6, ground - 78);
  ctx.closePath();
  ctx.moveTo(cx + 16, ground - 78);
  ctx.lineTo(cx + 24, ground - 94);
  ctx.lineTo(cx + 30, ground - 74);
  ctx.closePath();
  ctx.fill();
  // Inner ears.
  ctx.fillStyle = '#f2b08a';
  ctx.beginPath();
  ctx.moveTo(cx - 4, ground - 78);
  ctx.lineTo(cx - 1, ground - 88);
  ctx.lineTo(cx + 3, ground - 79);
  ctx.closePath();
  ctx.fill();
  // Face: closed happy eyes when fed, watchful eyes before.
  ctx.fillStyle = '#241a20';
  if (world.fedCat) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#241a20';
    ctx.beginPath();
    ctx.arc(cx + 1, ground - 64, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(cx + 16, ground - 64, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx + 1, ground - 64, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 16, ground - 64, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nose and whiskers.
  ctx.fillStyle = '#e88aa0';
  ctx.beginPath();
  ctx.moveTo(cx + 6, ground - 56);
  ctx.lineTo(cx + 12, ground - 56);
  ctx.lineTo(cx + 9, ground - 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + 9 + side * 8, ground - 56);
    ctx.lineTo(cx + 9 + side * 26, ground - 60);
    ctx.moveTo(cx + 9 + side * 8, ground - 53);
    ctx.lineTo(cx + 9 + side * 26, ground - 50);
    ctx.stroke();
  }
  // Name tag.
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIP', cx + 8, ground + 14);
}

function drawMira(ctx, world, t) {
  // Mira, the baker: readable by silhouette — tall bun, red scarf, cream
  // apron over a teal dress. She bobs gently as she walks.
  const x = world.miraX;
  const walking = Math.abs(world.miraTarget - world.miraX) > 2;
  const bob = walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 1.4) * 1.5;
  const feet = 470 - bob;
  const f = world.miraFacing;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dress (teal), flaring to the floor.
  ctx.fillStyle = '#2f7f7a';
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.lineTo(8, -96);
  ctx.lineTo(20, -6);
  ctx.lineTo(-20, -6);
  ctx.closePath();
  ctx.fill();
  // Apron (cream) over the dress.
  ctx.fillStyle = '#f6ead2';
  ctx.beginPath();
  ctx.moveTo(-7, -94);
  ctx.lineTo(7, -94);
  ctx.lineTo(12, -34);
  ctx.lineTo(-12, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-12, -38, 24, 4);
  // Arms.
  ctx.strokeStyle = '#2f7f7a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -88);
  ctx.lineTo(-16, -58);
  ctx.moveTo(7, -88);
  ctx.lineTo(16, -58);
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -112, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(0, -116, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -130, 7, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.moveTo(-10, -98);
  ctx.lineTo(10, -98);
  ctx.lineTo(8, -90);
  ctx.lineTo(-8, -90);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -94);
  ctx.quadraticCurveTo(18 + Math.sin(t * 3) * 3, -88, 22, -96 + Math.sin(t * 3) * 2);
  ctx.lineTo(16, -100);
  ctx.quadraticCurveTo(10, -96, 6, -98);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Name tag above her head, clear of the dialogue panel below.
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIRA', x, feet - 148);
}

function drawDust(ctx, t) {
  // Drifting flour dust in the moonlight.
  ctx.fillStyle = 'rgba(245,230,184,0.35)';
  for (let i = 0; i < 10; i++) {
    const dx = 380 + ((i * 97) % 260) + Math.sin(t * 0.4 + i) * 8;
    const dy = 120 + ((i * 61) % 300) + Math.cos(t * 0.3 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHotspotHints(ctx, world, hover, t) {
  // A soft golden shimmer on each usable hotspot, so the room reads as
  // clickable at a glance; the hovered one glows harder.
  const pulse = 0.10 + 0.06 * Math.sin(t * 2);
  for (const spot of HOTSPOTS) {
    const isHover = hover && hover.id === spot.id;
    ctx.save();
    ctx.strokeStyle = `rgba(232,182,76,${isHover ? 0.95 : pulse})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 12;
    roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
    ctx.stroke();
    ctx.restore();
    // A tiny sparkle above each hotspot.
    const sx = spot.x + spot.w / 2;
    const sy = spot.y - 14 + Math.sin(t * 2 + spot.x) * 2;
    ctx.fillStyle = `rgba(255,215,106,${isHover ? 1 : 0.55 + 0.3 * Math.sin(t * 3)})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 6, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 6);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 6, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawDialogue(ctx, world) {
  // The dialogue panel: who is speaking, and what they say.
  ctx.fillStyle = 'rgba(20,14,28,0.92)';
  roundRect(ctx, 20, 482, 920, 84, 10);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundRect(ctx, 20, 482, 920, 84, 10);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.dialogue.speaker, 38, 508);
  ctx.fillStyle = '#f6ead2';
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, 880);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 38, 532 + i * 21);
  });
  // What Mira is holding, on the right of the panel.
  if (world.selected) {
    ctx.fillStyle = GOLD;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Holding: ${ITEMS[world.selected].name} — click something to use it`, 922, 508);
  } else {
    ctx.fillStyle = 'rgba(246,234,210,0.55)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click the pantry, Pip, or the oven — or an object below to pick it up', 922, 508);
  }
}

function drawInventory(ctx, world) {
  // The inventory strip: two objects at the start, more as the story earns them.
  ctx.fillStyle = '#2c1e14';
  roundRect(ctx, STRIP.x, STRIP.y, STRIP.w, STRIP.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, STRIP.x, STRIP.y, STRIP.w, STRIP.h, 10);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const r = slotRect(i);
    const isSelected = world.selected && world.inventory[i] === world.selected;
    ctx.fillStyle = isSelected ? 'rgba(232,182,76,0.35)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = isSelected ? GOLD : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = isSelected ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.stroke();
    const id = world.inventory[i];
    if (id) {
      drawIcon(ctx, id, r.x + 24, r.y + r.h / 2, 30);
      ctx.fillStyle = CREAM;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(ITEMS[id].name, r.x + 46, r.y + 19);
      ctx.fillStyle = 'rgba(246,234,210,0.6)';
      ctx.font = 'italic 11px Georgia, serif';
      ctx.fillText(ITEMS[id].blurb, r.x + 46, r.y + 35);
    }
  }
}

function drawHoverLabel(ctx, hover) {
  if (!hover || !hover.label) return;
  const text = hover.label;
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  let lx = Math.min(Math.max(hover.x + 14, 8), VIEW.w - w - 8);
  let ly = Math.max(hover.y - 34, 8);
  ctx.fillStyle = 'rgba(20,14,28,0.95)';
  roundRect(ctx, lx, ly, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  roundRect(ctx, lx, ly, w, 24, 6);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.fillText(text, lx + 10, ly + 17);
}

function drawWin(ctx, world, t) {
  // Dawn breaks: golden light washes the room, and the win panel appears.
  const dawn = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  dawn.addColorStop(0, 'rgba(255,190,90,0.10)');
  dawn.addColorStop(1, 'rgba(255,190,90,0.28)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(20,14,28,0.88)';
  roundRect(ctx, 180, 150, 600, 220, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundRect(ctx, 180, 150, 600, 220, 16);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE MOON LOAF IS BAKED!', 480, 210);
  ctx.fillStyle = '#f6ead2';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Golden, warm, and smelling of honey —', 480, 250);
  ctx.fillText('the festival is saved before dawn.', 480, 276);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(246,234,210,0.8)';
  ctx.fillText('Pip purrs. Somewhere outside, the town wakes up hungry.', 480, 308);
  // Play-again button.
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(232,182,76,${pulse})`;
  roundRect(ctx, 380, 326, 200, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#241a20';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Bake again', 480, 346);
}

// inventory.js — the strip at the bottom of the screen and the objects in it.
//
// The player starts with exactly two objects: a flint striker and a warm bun.
// The pantry key and the moon flour join later; the Moon Loaf joins at the win.
// Every object is drawn in code — no images, no network.

export const ITEMS = {
  flint: { name: 'Flint striker', blurb: 'Sparks on demand.' },
  bun: { name: 'Warm bun', blurb: 'Still warm from yesterday’s batch.' },
  key: { name: 'Brass pantry key', blurb: 'Pip knocked it off the shelf.' },
  flour: { name: 'Moon flour', blurb: 'Pale as moonlight, fine as dust.' },
  loaf: { name: 'Moon Loaf', blurb: 'Golden, warm, smelling of honey.' },
};

// The five slots of the strip, in logical canvas coordinates.
export const STRIP = { x: 20, y: 574, w: 920, h: 52 };
export const SLOT = { w: 150, h: 44, gap: 10 };

export function slotRect(index) {
  return {
    x: STRIP.x + 8 + index * (SLOT.w + SLOT.gap),
    y: STRIP.y + 4,
    w: SLOT.w,
    h: SLOT.h,
  };
}

export function itemAt(world, x, y) {
  for (let i = 0; i < world.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return world.inventory[i];
  }
  return null;
}

// Draw one object's little icon, centred at (cx, cy), about `s` pixels wide.
export function drawIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  if (id === 'flint') {
    // A grey flint stone struck by a steel striker, with a spark.
    ctx.fillStyle = '#8d99a8';
    ctx.strokeStyle = '#5a6675';
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.18);
    ctx.lineTo(-s * 0.1, -s * 0.3);
    ctx.lineTo(s * 0.38, -s * 0.12);
    ctx.lineTo(s * 0.3, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d7dee8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, s * 0.32);
    ctx.lineTo(s * 0.42, -s * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(s * 0.48, -s * 0.34, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'bun') {
    // A round golden bun with a swirl.
    ctx.fillStyle = '#c98a3e';
    ctx.strokeStyle = '#8a5a1e';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f2d09a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0.4, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#f2d09a';
    ctx.beginPath();
    ctx.arc(-s * 0.14, -s * 0.12, s * 0.05, 0, Math.PI * 2);
    ctx.arc(s * 0.16, s * 0.1, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    // A brass key: ring, shaft, two teeth.
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = Math.max(2, s * 0.09);
    ctx.beginPath();
    ctx.arc(-s * 0.3, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.stroke();
    ctx.fillRect(s * 0.2, 0, s * 0.07, s * 0.22);
    ctx.fillRect(s * 0.34, 0, s * 0.07, s * 0.16);
  } else if (id === 'flour') {
    // A tied sack of pale flour, dusted.
    ctx.fillStyle = '#f4efe2';
    ctx.strokeStyle = '#b8ad94';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.28);
    ctx.quadraticCurveTo(0, -s * 0.42, s * 0.3, -s * 0.28);
    ctx.quadraticCurveTo(s * 0.4, s * 0.1, s * 0.26, s * 0.32);
    ctx.quadraticCurveTo(0, s * 0.42, -s * 0.26, s * 0.32);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.1, -s * 0.3, -s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8a7a5c';
    ctx.beginPath();
    ctx.moveTo(-s * 0.18, -s * 0.26);
    ctx.lineTo(s * 0.18, -s * 0.26);
    ctx.stroke();
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.arc(-s * 0.12, s * 0.08, s * 0.06, 0, Math.PI * 2);
    ctx.arc(s * 0.1, -s * 0.02, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'loaf') {
    // A golden loaf, scored on top, glowing faintly.
    ctx.fillStyle = '#e8a83e';
    ctx.strokeStyle = '#9a6214';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.06, s * 0.42, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f7dd9a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.06);
    ctx.lineTo(-s * 0.06, -s * 0.14);
    ctx.moveTo(-s * 0.02, -s * 0.1);
    ctx.lineTo(s * 0.14, -s * 0.18);
    ctx.moveTo(s * 0.2, -s * 0.08);
    ctx.lineTo(s * 0.32, -s * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}

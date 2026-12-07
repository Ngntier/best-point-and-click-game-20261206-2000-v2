// input.js — pointer handling: hover, cursor, and clicks.
//
// Clicks answer at once: a hotspot acts immediately, an inventory object is
// picked up in one click, and Mira walks toward wherever else you click.
// The cursor always says what a click will do.

import { HOTSPOTS, MIRA_HOME } from './world.js';
import { actOn, miraHint } from './dialogue.js';
import { itemAt } from './inventory.js';

// Mira's own clickable area, for hints.
function miraRect(world) {
  return { x: world.miraX - 26, y: 330, w: 52, h: 140 };
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(x, y) {
  return HOTSPOTS.find((spot) => inRect(x, y, spot)) ?? null;
}

export function attachInput(canvas, world, toLogical, chime, onWinClick) {
  const hover = { id: null, label: null, x: 0, y: 0 };

  function cursorFor(spot, item) {
    if (item) return 'copy';
    if (spot) return 'pointer';
    return 'default';
  }

  function updateHover(clientX, clientY) {
    const p = toLogical(clientX, clientY);
    hover.x = p.x;
    hover.y = p.y;
    const item = itemAt(world, p.x, p.y);
    const spot = hotspotAt(p.x, p.y);
    const mira = inRect(p.x, p.y, miraRect(world));
    if (item) {
      hover.id = `item:${item}`;
      hover.label = world.selected === item
        ? 'Put it away'
        : `Pick up: ${item === 'flint' ? 'Flint striker' : item === 'bun' ? 'Warm bun' : item === 'key' ? 'Brass pantry key' : item === 'flour' ? 'Moon flour' : 'Moon Loaf'}`;
    } else if (spot) {
      hover.id = spot.id;
      hover.label = world.selected
        ? `Use ${world.selected === 'flint' ? 'flint striker' : world.selected === 'bun' ? 'warm bun' : world.selected === 'key' ? 'pantry key' : world.selected === 'flour' ? 'moon flour' : 'Moon Loaf'} on ${spot.label.toLowerCase()}`
        : spot.id === 'pip' ? 'Talk to Pip' : spot.id === 'pantry' ? 'Open the pantry' : 'Look at the oven';
    } else if (mira) {
      hover.id = 'mira';
      hover.label = 'Talk to Mira';
    } else {
      hover.id = null;
      hover.label = null;
    }
    canvas.style.cursor = cursorFor(spot ?? (mira ? {} : null), item);
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(event.clientX, event.clientY);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    chime();
    if (world.won) {
      // Any click after the win starts a fresh loaf.
      onWinClick();
      return;
    }
    const item = itemAt(world, p.x, p.y);
    if (item) {
      world.selected = world.selected === item ? null : item;
      return;
    }
    const spot = hotspotAt(p.x, p.y);
    if (spot) {
      world.miraTarget = Math.max(90, Math.min(880, spot.x + spot.w / 2 - 60));
      world.miraFacing = world.miraTarget >= world.miraX ? 1 : -1;
      actOn(world, spot.id, world.selected);
      return;
    }
    if (inRect(p.x, p.y, miraRect(world))) {
      miraHint(world);
      return;
    }
    // Walk: Mira heads for the floor spot you clicked, right away.
    if (p.y > 470) {
      world.miraTarget = Math.max(90, Math.min(880, p.x));
      world.miraFacing = world.miraTarget >= world.miraX ? 1 : -1;
      world.selected = null;
    }
  });

  return hover;
}

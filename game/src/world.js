// world.js — the bakery, its hotspots, and the puzzle chain.
//
// The scene is one room: Mira's moonlit bakery kitchen, the night before the
// town festival. Three hotspots look usable: the pantry door, Pip the cat,
// and the stone oven. The puzzle chain is story-driven:
//   1. the pantry is locked; its key hangs too high for Mira — but not for a cat
//   2. Pip the cat will trade the key for the warm bun Mira is carrying
//   3. the pantry holds the moon flour
//   4. the oven is cold; the flint striker lights its kindling
//   5. moon flour into a lit oven bakes the Moon Loaf — the win state
// Nothing is solved by combining everything with everything: each step follows
// from what the room and its cat tell you.

export const VIEW = { w: 960, h: 640 };

// The three usable hotspots, in logical canvas coordinates.
export const HOTSPOTS = [
  { id: 'pantry', label: 'Pantry door', x: 64, y: 118, w: 160, h: 352 },
  { id: 'pip', label: 'Pip the cat', x: 418, y: 322, w: 132, h: 118 },
  { id: 'oven', label: 'Stone oven', x: 590, y: 158, w: 300, h: 312 },
];

// Mira's own spot on the floor (she walks toward whatever you click).
export const MIRA_HOME = { x: 305, y: 468 };

export function createWorld() {
  return {
    miraX: MIRA_HOME.x,
    miraTarget: MIRA_HOME.x,
    miraFacing: 1,
    miraBob: 0,
    selected: null, // inventory id currently held in hand, or null
    inventory: ['flint', 'bun'],
    fedCat: false,
    pantryOpen: false,
    ovenLit: false,
    baked: false,
    won: false,
    time: 0,
    dialogue: {
      speaker: 'Mira',
      text: 'The Moon Loaf has to be in the oven before dawn — and the festival starts at sunrise!',
    },
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

export function takeItem(world, id) {
  world.inventory = world.inventory.filter((item) => item !== id);
}

export function resetWorld(world) {
  const fresh = createWorld();
  // Keep the same object so render/input keep their reference.
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
  world.dialogue = {
    speaker: 'Mira',
    text: 'One more loaf, Pip — the festival crowd will want seconds!',
  };
}

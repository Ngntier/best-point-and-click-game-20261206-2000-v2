// dialogue.js — every spoken line, and Pip's memory.
//
// Pip remembers what you did: before he is fed he only talks about the bun;
// after he is fed he talks about the key he gave you, and he never forgets
// it again — even after the loaf is baked. Mira's hint lines also follow the
// puzzle's progress, so the scene is worth re-reading at every step.

import { giveItem, hasItem, takeItem } from './world.js';

export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

// What happens when the player clicks a hotspot, optionally while holding an
// inventory item. Returns nothing; it mutates the world and sets the dialogue.
export function actOn(world, hotspotId, itemId) {
  if (world.won) return;
  if (hotspotId === 'pantry') return actPantry(world, itemId);
  if (hotspotId === 'pip') return actPip(world, itemId);
  if (hotspotId === 'oven') return actOven(world, itemId);
}

function actPantry(world, itemId) {
  if (itemId === 'flint') {
    say(world, 'Mira', 'Sparks will not pick a lock. The key is the way in — and it hangs too high for me.');
    return;
  }
  if (itemId === 'flour') {
    say(world, 'Mira', 'The flour belongs in the oven, not back on the shelf.');
    return;
  }
  if (itemId === 'key') {
    return openPantry(world);
  }
  if (!world.pantryOpen) {
    if (!world.fedCat) {
      say(world, 'Mira', 'Locked tight. The key hangs on the high hook — too high for me, just right for a cat’s mischief.');
    } else {
      say(world, 'Mira', 'The key! Pip knocked it down for me. Now — the pantry.');
    }
    return;
  }
  say(world, 'Mira', 'Moon flour, star sugar, honey — everything a Moon Loaf needs. I take the moon flour.');
}

function openPantry(world) {
  world.pantryOpen = true;
  takeItem(world, 'key');
  world.selected = null;
  giveItem(world, 'flour');
  say(world, 'Mira', 'Click! The pantry swings open — and there it is, pale as moonlight: the moon flour!');
}

function actPip(world, itemId) {
  if (itemId === 'bun') {
    world.fedCat = true;
    takeItem(world, 'bun');
    world.selected = null;
    giveItem(world, 'key');
    say(world, 'Pip', 'Mrrp! … *crunch crunch* … Oh, very well. — Pip bats the brass key off the high shelf. It lands at your feet.');
    return;
  }
  if (itemId === 'flint') {
    say(world, 'Pip', 'Pip eyes the striker, unimpressed. “I am not a candle, Mira.”');
    return;
  }
  if (itemId === 'key') {
    say(world, 'Pip', '“You found it, then. I only knocked it down — the unlocking is yours.”');
    return;
  }
  if (itemId === 'flour') {
    say(world, 'Pip', '“Save me a crumb of that loaf, and I will remember that too.”');
    return;
  }
  if (world.won) {
    say(world, 'Pip', '“The whole bakery smells of honey. I knew you could do it.”');
    return;
  }
  if (world.fedCat) {
    say(world, 'Pip', '“You fed me once — I remember. The pantry key was mine to give, and I gave it. Now bake, Mira. Dawn won’t wait.”');
    return;
  }
  say(world, 'Pip', 'Mrrp. …That bun you’re holding smells warm. Cats remember kindness, you know.');
}

function actOven(world, itemId) {
  if (itemId === 'flint' && !world.ovenLit) {
    world.ovenLit = true;
    world.selected = null;
    say(world, 'Mira', 'Sparks catch! The kindling crackles, the stones warm, and the oven hums like a sleepy bear.');
    return;
  }
  if (itemId === 'flour') {
    if (!world.ovenLit) {
      say(world, 'Mira', 'The oven is stone cold — the dough would just sit there and sulk.');
      return;
    }
    world.baked = true;
    world.won = true;
    takeItem(world, 'flour');
    world.selected = null;
    giveItem(world, 'loaf');
    say(world, 'Mira', 'In goes the moon flour… the dough rises like the moon itself. THE MOON LOAF IS BAKING!');
    return;
  }
  if (itemId === 'bun') {
    say(world, 'Mira', 'The bun would burn to a crisp in there. Pip would never forgive me.');
    return;
  }
  if (itemId === 'key') {
    say(world, 'Mira', 'The oven has no keyhole. The pantry does.');
    return;
  }
  if (world.baked) {
    say(world, 'Mira', 'Golden and perfect. The Moon Loaf!');
    return;
  }
  if (world.ovenLit) {
    say(world, 'Mira', 'The oven glows, ready and waiting. It wants moon flour.');
    return;
  }
  say(world, 'Mira', 'Cold as the cellar. No loaf bakes in a cold oven — I need a spark for the kindling.');
}

// Mira's hint when you click her: it follows the puzzle's progress.
export function miraHint(world) {
  if (world.won) {
    say(world, 'Mira', 'We did it, Pip. The Moon Loaf is real — and it smells like sunrise.');
    return;
  }
  if (world.ovenLit) {
    say(world, 'Mira', 'The oven is ready. The moon flour goes in now — gently, like tucking in the moon.');
    return;
  }
  if (world.pantryOpen) {
    say(world, 'Mira', 'Flour in hand. Now the oven needs fire — my flint striker and the kindling beneath it.');
    return;
  }
  if (world.fedCat) {
    say(world, 'Mira', 'The key! Now the pantry — the moon flour is in there, I can feel it.');
    return;
  }
  if (hasItem(world, 'bun')) {
    say(world, 'Mira', 'Pip guards that pantry like it’s his own kitchen. He keeps eyeing my bun…');
    return;
  }
  say(world, 'Mira', 'One loaf, one dawn, one very hungry cat. Let’s get to it.');
}

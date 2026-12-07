// main.js — bootstrap and game loop for Mira and the Moonlight Bakery.
//
// One canvas, one animation loop, no waiting: clicks act on the frame they
// land, Mira walks at once, and the oven fire flickers every frame.

import { VIEW, createWorld, resetWorld } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const world = createWorld();
let lastTime = 0;

// The canvas is 960x640 logical; it fills the window, letterboxed, and the
// pointer math below maps client pixels back to logical ones.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.width = Math.round(VIEW.w * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.h * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.h * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.w, 0, 0, canvas.height / VIEW.h, 0, 0);
}

function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.w,
    y: ((clientY - rect.top) / rect.height) * VIEW.h,
  };
}

// Tiny synthesized chimes (WebAudio, no files): a soft tick on every click,
// a warm two-note chime when a puzzle step lands.
let audio = null;
function chime() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 660;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.05, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.13);
  } catch {
    // Sound is garnish; a game with no audio context still plays.
  }
}

function successChime() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    [523, 784].forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      osc.type = 'triangle';
      const start = audio.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // As above: silence is fine.
  }
}

const hover = attachInput(canvas, world, toLogical, chime, () => resetWorld(world));

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  world.time += dt;
  // Mira walks toward her target at once, 320 logical pixels a second.
  const dx = world.miraTarget - world.miraX;
  if (Math.abs(dx) > 2) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 320 * dt);
    world.miraX += step;
    world.miraFacing = Math.sign(dx);
  }
  // A chime when the win lands.
  if (world.won && !frame.chimed) {
    frame.chimed = true;
    successChime();
  }
  if (!world.won) frame.chimed = false;
  draw(ctx, world, hover);
  const d = world.dialogue;
  status.textContent = `${d.speaker}: ${d.text}`;
  requestAnimationFrame(frame);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
requestAnimationFrame(frame);

// Hooks for the playtest harness (and for anyone poking at the game):
// the world itself, plus a way to jump the story to a given step.
window.__moonloaf = {
  world,
  reset: () => resetWorld(world),
  clickAt: (x, y) => {
    const rect = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new PointerEvent('pointerdown', {
      clientX: rect.left + (x / VIEW.w) * rect.width,
      clientY: rect.top + (y / VIEW.h) * rect.height,
      bubbles: true,
    }));
  },
};
window.__shotReady = true;

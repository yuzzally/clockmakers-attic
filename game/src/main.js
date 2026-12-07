// The Clockmaker's Attic: boot and the frame loop.
// One job: wire the canvas, the state, the input and the renderer together,
// and keep the game ticking. All play lives in the other modules.

import { SoundBox } from './audio.js';
import { VIEW_H, VIEW_W } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { markShotReady, stageShot } from './shots.js';
import { freshState, update } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const sounds = new SoundBox();
const state = freshState(sounds);
attachInput(canvas, state);

// Deterministic staging for screenshots (?shot=...&seed=7); live play otherwise.
const params = new URLSearchParams(window.location.search);
const staged = stageShot(state, params);

// What the playtest reads: screen, flags, Wren, inventory and dialogue.
window.__cg = {
  get screen() { return state.screen; },
  get flags() { return { ...state.flags }; },
  get clockHour() { return state.clockHour; },
  get inventory() { return state.inventory.slice(); },
  get selectedItem() { return state.selectedItem; },
  get dialogue() {
    return state.dialogue
      ? {
        speaker: state.dialogue.speaker,
        text: state.dialogue.text,
        options: (state.dialogue.options || []).map((o) => o.label),
        optionRects: (state.dialogue.options || []).map((o) => o._rect || null),
      }
      : null;
  },
  get wren() { return { x: state.wren.x, walking: state.wren.walking }; },
  get hovered() { return state.hovered ? state.hovered.id : null; },
};

let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // In a staged shot the world holds still: one frozen, deterministic frame.
  if (!state.frozen) update(state, dt);
  render(state, ctx);
  frames += 1;
  if (staged && frames >= 3) markShotReady();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// The canvas keeps its game size; CSS scales it to the window.
function fit() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

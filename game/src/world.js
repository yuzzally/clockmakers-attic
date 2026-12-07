// The Clockmaker's Attic: the game state and what happens when Wren acts.
// One job: the world model — flags, walking, hotspot actions, the puzzle
// chain, and the win. Rendering lives in render.js, input in input.js.

import { CLOCK, FLOOR_Y, HOTSPOTS, TARGET_HOUR, WREN_START_X } from './config.js';
import {
  clockLines,
  oiledLines,
  owlGreeting,
  windowLines,
  workbenchLines,
  woundLines,
  wrongUseLines,
} from './dialogue.js';
import { addItem, toggleSelect } from './inventory.js';

// A fresh game: the clock stopped at midnight, the oil can in hand.
export function freshState(sounds) {
  return {
    sounds,
    screen: 'title',
    time: 0,
    wren: {
      x: WREN_START_X,
      targetX: WREN_START_X,
      facing: -1,
      walking: false,
      bob: 0,
    },
    // What the owl remembers, and what the puzzles have done.
    flags: {
      keyFound: false,
      gearsOiled: false,
      wound: false,
      clockSet: false,
      owlWound: false,
      promisedOwl: false,
      askedHour: false,
      winShown: false,
    },
    clockHour: 0,
    inventory: ['oil'],
    selectedItem: null,
    // The dialogue queue: lines shown one at a time in the dialogue bar.
    dialogueQueue: [],
    dialogue: null,
    pendingAction: null,
    hovered: null,
    showAllLabels: false,
    winAt: 0,
  };
}

// Show a line (or a queue of lines) in the dialogue bar.
export function say(state, lines) {
  const list = Array.isArray(lines) ? lines : [lines];
  state.dialogueQueue = list.slice(1);
  state.dialogue = list[0] || null;
}

// Advance the dialogue: next queued line, or close the bar.
export function advanceDialogue(state) {
  if (!state.dialogue) return;
  if (state.dialogue.options) return; // options must be picked, not clicked past
  if (state.dialogueQueue.length > 0) {
    state.dialogue = state.dialogueQueue.shift();
  } else {
    state.dialogue = null;
  }
}

// Pick a dialogue option: run its effect, show what it returns.
export function pickOption(state, option) {
  const next = option.apply(state);
  state.dialogueQueue = [];
  state.dialogue = next;
  state.sounds.click();
}

// Find the hotspot under a point, or null.
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) {
      return h;
    }
  }
  return null;
}

// Wren walks to a point, then runs the action waiting for her arrival.
export function walkTo(state, x, then) {
  state.wren.targetX = Math.max(60, Math.min(1220, x));
  state.pendingAction = then || null;
}

// One frame of walking: ease toward the target, bob while moving.
export function stepWalking(state, dt) {
  const w = state.wren;
  const dx = w.targetX - w.x;
  const speed = 250;
  if (Math.abs(dx) > 3) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    w.x += step;
    w.facing = Math.sign(dx);
    w.walking = true;
    w.bob += dt * 11;
  } else {
    w.x = w.targetX;
    w.walking = false;
    if (state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      action();
    }
  }
}

// What happens when Wren arrives at a hotspot, with or without an item.
export function arriveAtHotspot(state, hotspot) {
  const item = state.selectedItem;
  if (item) {
    useItemOn(state, item, hotspot);
    return;
  }
  examineHotspot(state, hotspot);
}

// Using an item on a hotspot: the two real puzzle moves, plus refusals.
export function useItemOn(state, itemId, hotspot) {
  state.selectedItem = null;
  if (itemId === 'oil' && hotspot.id === 'clock') {
    if (state.flags.gearsOiled) {
      say(state, { speaker: 'Wren', text: 'The gears already gleam with oil. No more is needed.' });
      return;
    }
    state.flags.gearsOiled = true;
    state.sounds.oilPour();
    say(state, oiledLines());
    return;
  }
  if (itemId === 'key' && hotspot.id === 'clock') {
    if (!state.flags.gearsOiled) {
      say(state, { speaker: 'Wren', text: 'The gears are bone dry — winding them now would grind them to dust. Oil them first.' });
      return;
    }
    if (state.flags.wound) {
      say(state, { speaker: 'Wren', text: 'The clock is already wound. Now the hands — set them to three, the hour the owl hoots.' });
      return;
    }
    state.flags.wound = true;
    state.sounds.wind();
    say(state, woundLines());
    return;
  }
  say(state, wrongUseLines(itemId, hotspot.id));
}

// Looking at, or talking to, a hotspot with empty hands.
export function examineHotspot(state, hotspot) {
  if (hotspot.id === 'workbench') {
    if (!state.flags.keyFound) {
      state.flags.keyFound = true;
      addItem(state, 'key');
      state.sounds.drawer();
    }
    say(state, workbenchLines(state));
    return;
  }
  if (hotspot.id === 'owl') {
    state.sounds.hoot();
    say(state, owlGreeting(state));
    return;
  }
  if (hotspot.id === 'window') {
    say(state, windowLines(state));
    return;
  }
  if (hotspot.id === 'clock') {
    say(state, clockLines(state));
    return;
  }
}

// Clicking the clock face while the clock is wound moves its hands.
// One click, one hour forward; reaching three strikes the win.
export function clickClockFace(state, x, y) {
  if (!state.flags.wound || state.flags.clockSet) return false;
  const dx = x - CLOCK.faceX;
  const dy = y - CLOCK.faceY;
  if (dx * dx + dy * dy > CLOCK.faceR * CLOCK.faceR) return false;
  state.clockHour = (state.clockHour + 1) % 12;
  state.sounds.tick();
  if (state.clockHour === TARGET_HOUR) {
    state.flags.clockSet = true;
    state.screen = 'win';
    state.winAt = state.time;
    state.sounds.strike();
    setTimeout(() => state.sounds.dawn(), 1900);
    // No dialogue line: the win panel carries the strike.
  } else {
    const shown = state.clockHour === 0 ? 12 : state.clockHour;
    say(state, { speaker: 'Wren', text: `The hands move to ${shown} o'clock. Not yet — the owl said three.` });
  }
  return true;
}

// Start a fresh game from the title or the win screen.
export function startGame(state) {
  const fresh = freshState(state.sounds);
  fresh.screen = 'play';
  Object.assign(state, fresh);
  say(state, {
    speaker: 'Wren',
    text: 'The great clock stopped at midnight, and dawn is coming. Tobin is away — the town is counting on me. First, find the winding key.',
  });
}

// Per-frame update: walk, and let the clock tick once wound.
export function update(state, dt) {
  state.time += dt;
  if (state.screen === 'play' || state.screen === 'win') {
    stepWalking(state, dt);
  }
}

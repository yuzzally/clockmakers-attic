// The Clockmaker's Attic: deterministic screenshot staging.
// One job: read ?shot=cover|talk|puzzle|win&seed=7 and put the game into the
// exact frame each screenshot needs, then raise window.__shotReady. The game
// itself never depends on this file for play; it only stages states.

import { TARGET_HOUR } from './config.js';
import { say, startGame } from './world.js';

// Stage the game for one named shot. Called once at boot, before the loop.
export function stageShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  // Freeze the clock: lamp flicker, dust and gears hold still for the shot.
  state.time = 1.234;
  state.frozen = true;
  startGame(state);
  state.showAllLabels = true;
  if (shot === 'cover') {
    // The cover must show everything at once: the scene, Wren at the clock,
    // three labelled hotspots, a dialogue line, and both objects in the strip.
    state.inventory = ['oil', 'key'];
    state.flags.keyFound = true;
    // Wren stands left of the dialogue bar, fully visible, facing the room.
    state.wren.x = 95;
    state.wren.targetX = 95;
    state.wren.facing = 1;
    say(state, {
      speaker: 'Wren',
      text: 'The great clock stopped at midnight, and dawn is coming. First, the winding key — then oil for the gears, then the hour the owl hoots.',
    });
  } else if (shot === 'talk') {
    // Wren talks to the brass owl; the owl is about to tell her the hour.
    state.inventory = ['oil', 'key'];
    state.flags.keyFound = true;
    state.flags.promisedOwl = true;
    state.wren.x = 95;
    state.wren.targetX = 95;
    state.wren.facing = 1;
    say(state, {
      speaker: 'Brass Owl',
      text: 'Three. I promised to tell, and I do: three hoots, three o\'clock. The baker rises at three, and so must the clock.',
    });
  } else if (shot === 'puzzle') {
    // Mid-puzzle: the gears are oiled, the key is in hand, Wren winds the clock.
    state.inventory = ['oil', 'key'];
    state.flags.keyFound = true;
    state.flags.gearsOiled = true;
    state.flags.owlWound = true;
    state.flags.promisedOwl = true;
    state.clockHour = 0;
    state.wren.x = 95;
    state.wren.targetX = 95;
    state.wren.facing = 1;
    state.selectedItem = 'key';
    say(state, {
      speaker: 'Wren',
      text: 'Click... click... click. The key turns, the spring tightens, and deep inside the clock something wakes. Now the hands — set them to three.',
    });
  } else if (shot === 'win') {
    // The win: the clock struck three and dawn breaks over the attic.
    state.inventory = ['oil', 'key'];
    state.flags.keyFound = true;
    state.flags.gearsOiled = true;
    state.flags.wound = true;
    state.flags.owlWound = true;
    state.flags.clockSet = true;
    state.clockHour = TARGET_HOUR;
    state.screen = 'win';
    state.winAt = 0.4;
    // No hotspot labels on the win: the panel carries the moment.
    state.showAllLabels = false;
    state.wren.x = 95;
    state.wren.targetX = 95;
    state.wren.facing = 1;
    say(state, { speaker: 'The Great Clock', text: 'DONG... DONG... DONG...' });
  }
  return true;
}

// Raise the ready flag after the staged frame has painted.
export function markShotReady() {
  window.__shotReady = true;
}

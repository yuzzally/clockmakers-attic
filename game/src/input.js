// The Clockmaker's Attic: mouse and keyboard, and the cursor that answers.
// One job: turn pointer and key events into game actions, and keep the
// hover label and cursor honest about what a click will do.

import { DIALOGUE, HOTSPOTS, STRIP_Y } from './config.js';
import { slotItem, slotRect, toggleSelect } from './inventory.js';
import {
  advanceDialogue,
  clickClockFace,
  examineHotspot,
  hotspotAt,
  pickOption,
  startGame,
  walkTo,
  arriveAtHotspot,
} from './world.js';

// The cursor says what answers back: talk, look, use, or walk.
function cursorFor(state, x, y) {
  if (state.screen !== 'play') return 'pointer';
  if (y >= STRIP_Y) {
    for (let i = 0; i < 2; i += 1) {
      const r = slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && slotItem(state, i)) return 'pointer';
    }
    return 'default';
  }
  if (state.dialogue) {
    const d = state.dialogue;
    if (d.options) {
      for (const opt of d.options) {
        const r = opt._rect;
        if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return 'pointer';
      }
      return 'default';
    }
    if (x >= DIALOGUE.x && x <= DIALOGUE.x + DIALOGUE.w && y >= DIALOGUE.y && y <= DIALOGUE.y + DIALOGUE.h) return 'pointer';
  }
  const h = hotspotAt(x, y);
  if (h) {
    if (state.selectedItem) return 'crosshair';
    if (h.verb === 'Talk to') return 'pointer';
    if (h.verb === 'Look at' || h.verb === 'Examine') return 'zoom-in';
    return 'pointer';
  }
  return 'default';
}

// Convert a mouse event's client point into game coordinates (1280x720).
function toGame(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

export function attachInput(canvas, state) {
  const hover = (event) => {
    const p = toGame(canvas, event);
    state.hovered = state.screen === 'play' ? hotspotAt(p.x, p.y) : null;
    canvas.style.cursor = cursorFor(state, p.x, p.y);
  };
  canvas.addEventListener('mousemove', hover);

  canvas.addEventListener('click', (event) => {
    const p = toGame(canvas, event);
    state.sounds.ensure();
    if (state.screen === 'title') {
      state.sounds.click();
      startGame(state);
      return;
    }
    if (state.screen === 'win') {
      // Let the win dialogue finish first; then any click restarts.
      if (state.dialogue) {
        advanceDialogue(state);
        return;
      }
      state.sounds.click();
      startGame(state);
      return;
    }
    // Dialogue options take the click first.
    if (state.dialogue && state.dialogue.options) {
      for (const opt of state.dialogue.options) {
        const r = opt._rect;
        if (r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          pickOption(state, opt);
          return;
        }
      }
      return;
    }
    // A plain dialogue line advances on click anywhere in its bar.
    if (state.dialogue && p.x >= DIALOGUE.x && p.x <= DIALOGUE.x + DIALOGUE.w
      && p.y >= DIALOGUE.y && p.y <= DIALOGUE.y + DIALOGUE.h) {
      state.sounds.click();
      advanceDialogue(state);
      return;
    }
    // Inventory slots: pick an object up or put it down.
    if (p.y >= STRIP_Y) {
      for (let i = 0; i < 2; i += 1) {
        const r = slotRect(i);
        const item = slotItem(state, i);
        if (item && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          state.sounds.click();
          toggleSelect(state, item.id);
          return;
        }
      }
      return;
    }
    // The clock face, once wound, sets the hands by direct click.
    if (clickClockFace(state, p.x, p.y)) return;
    // A hotspot: walk there, then act on it.
    const h = hotspotAt(p.x, p.y);
    if (h) {
      state.sounds.click();
      walkTo(state, h.walkTo.x, () => arriveAtHotspot(state, h));
      return;
    }
    // Bare floor: just walk there.
    if (p.y > 420 && p.y < STRIP_Y) {
      walkTo(state, p.x, null);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      state.sounds.setMuted(!state.sounds.muted);
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.screen === 'play' || state.screen === 'win') startGame(state);
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (state.screen === 'title') {
        state.sounds.ensure();
        startGame(state);
      } else if (state.dialogue && !state.dialogue.options) {
        advanceDialogue(state);
      }
    }
    if (event.key === 'Escape') {
      state.selectedItem = null;
    }
  });
}

// Exposed for the playtest: which hotspot ids are on screen.
export function hotspotIds() {
  return HOTSPOTS.map((h) => h.id);
}

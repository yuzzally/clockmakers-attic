// The Clockmaker's Attic: the inventory strip's model.
// One job: what Wren carries, what is selected, and where each slot sits.
// Drawing lives in render.js; the strip's geometry lives here so both agree.

import { ITEMS, STRIP_Y, VIEW_W } from './config.js';

// Two slots, centred, with room for a name under each object.
export const SLOT_SIZE = 76;
export const SLOT_GAP = 18;

export function slotRect(index) {
  const total = 2 * SLOT_SIZE + SLOT_GAP;
  const x0 = (VIEW_W - total) / 2;
  return {
    x: x0 + index * (SLOT_SIZE + SLOT_GAP),
    y: STRIP_Y + 14,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

// The strip always shows exactly two slots: the oil can, then the key.
// A slot the player has not found yet draws as an empty outline.
export function slotItem(state, index) {
  const order = ['oil', 'key'];
  const id = order[index];
  if (!state.inventory.includes(id)) return null;
  return ITEMS[id];
}

// Pick an item up (click its slot) or put it back down (click again).
export function toggleSelect(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}

// Add an item Wren did not have; returns true when it was new.
export function addItem(state, itemId) {
  if (state.inventory.includes(itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

// Is the item in Wren's hands right now, ready to use on a hotspot?
export function isSelected(state, itemId) {
  return state.selectedItem === itemId;
}

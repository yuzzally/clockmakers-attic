// The Clockmaker's Attic: every fixed number the game runs on.
// One job: constants. No drawing, no state, no logic lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 560;
export const STRIP_Y = 608;
export const STRIP_H = VIEW_H - STRIP_Y;

// The hour the owl hoots, and the hour the clock must show to wake the town.
export const TARGET_HOUR = 3;

// Clock face geometry: the scene's focal point, right of centre.
export const CLOCK = {
  faceX: 1045,
  faceY: 250,
  faceR: 128,
  gearsX: 1045,
  gearsY: 452,
};

// Where Wren stands when the game opens, and how fast she walks.
export const WREN_START_X = 640;
export const WREN_WALK_SPEED = 250;
export const WREN_HEIGHT = 118;

// Hotspots: what the player can click, in draw order (later = on top).
// rect is the clickable area, walkTo is where Wren stops to act on it,
// label is the pill that floats above it when hovered (or staged).
export const HOTSPOTS = [
  {
    id: 'workbench',
    name: "Tobin's Workbench",
    verb: 'Examine',
    rect: { x: 48, y: 372, w: 300, h: 188 },
    walkTo: { x: 300 },
    labelAt: { x: 198, y: 352 },
  },
  {
    id: 'owl',
    name: 'Brass Owl',
    verb: 'Talk to',
    rect: { x: 448, y: 138, w: 150, h: 190 },
    walkTo: { x: 520 },
    labelAt: { x: 523, y: 118 },
  },
  {
    id: 'window',
    name: 'Moonlit Window',
    verb: 'Look at',
    rect: { x: 668, y: 52, w: 170, h: 210 },
    walkTo: { x: 750 },
    labelAt: { x: 753, y: 34 },
  },
  {
    id: 'clock',
    name: 'The Great Clock',
    verb: 'Examine',
    rect: { x: 898, y: 96, w: 300, h: 464 },
    walkTo: { x: 940 },
    labelAt: { x: 1048, y: 76 },
  },
];

// The two objects the inventory strip can hold.
export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Oil Can',
    blurb: 'A brass oil can, half full. The gears are thirsty.',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'The winding key, warm from Tobin\'s drawer.',
  },
};

// Dialogue bar geometry (it floats over the scene, above the inventory strip).
export const DIALOGUE = {
  x: 140,
  y: 452,
  w: 1000,
  h: 140,
};

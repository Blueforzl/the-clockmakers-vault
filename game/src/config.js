// config.js — constants for The Clockmaker's Vault: palette, room layout,
// clickable hotspots and the items the player can carry. No logic lives here;
// puzzles.js owns the answers, room.js owns the drawing.

export const ROOM_W = 1280;
export const ROOM_H = 648;

export const PALETTE = {
  wallTop: '#2e3b33',
  wallBottom: '#1d2922',
  wainscot: '#3a2a1c',
  wainscotDark: '#2a1e13',
  floorA: '#4a3421',
  floorB: '#3c2a19',
  wood: '#5a3d24',
  woodDark: '#3d2817',
  woodLight: '#7a5636',
  brass: '#c9a24b',
  brassBright: '#ecd28a',
  brassDark: '#8a6d2c',
  iron: '#4c5158',
  ironDark: '#2e3238',
  silver: '#c7ccd4',
  wine: '#6e2434',
  wineBright: '#93334a',
  green: '#2f5d43',
  gold: '#b98a2e',
  paper: '#e8dcc0',
  ink: '#2b2118',
  lampGlow: 'rgba(255,196,96,0.55)',
  moonGlow: 'rgba(150,180,230,0.35)',
  shadow: 'rgba(0,0,0,0.45)',
};

// The three door locks, top to bottom, and the item each one wants.
export const LOCKS = [
  { id: 'brass', name: 'Brass Padlock', item: 'brassKey', numeral: 'I' },
  { id: 'gear', name: 'Gear Lock', item: 'silverGear', numeral: 'II' },
  { id: 'iron', name: 'Iron Lock', item: 'ironKey', numeral: 'III' },
];

export const ITEMS = {
  note: {
    name: 'Folded Note',
    blurb: '“The shelf keeps the safe’s secret: count wine, then green, then gold.”',
  },
  brassKey: {
    name: 'Brass Key',
    blurb: 'Warm from the safe. Its bow is stamped with a tiny “I”.',
  },
  silverGear: {
    name: 'Silver Gear',
    blurb: 'Twelve teeth, perfectly cut. Something in the door is missing it.',
  },
  ironKey: {
    name: 'Iron Key',
    blurb: 'Heavy and cold. The bow is stamped with a tiny “III”.',
  },
};

export const INVENTORY_SLOTS = 6;

// Clickable regions in room coordinates (1280 x 648). room.js draws the
// furniture inside these boxes; input.js hit-tests against them.
export const HOTSPOTS = [
  { id: 'bookshelf', label: 'Bookshelf', x: 36, y: 84, w: 196, h: 392 },
  { id: 'painting', label: 'Painting', x: 268, y: 66, w: 196, h: 168 },
  { id: 'clock', label: 'Long-case Clock', x: 500, y: 58, w: 128, h: 452 },
  { id: 'window', label: 'Window', x: 668, y: 62, w: 150, h: 216 },
  { id: 'desk', label: 'Desk Drawer', x: 652, y: 356, w: 252, h: 158 },
  { id: 'safe', label: 'Safe', x: 918, y: 368, w: 132, h: 146 },
  { id: 'rug', label: 'Rug', x: 330, y: 522, w: 430, h: 104 },
  { id: 'door', label: 'Vault Door — 3 Locks', x: 1078, y: 84, w: 168, h: 432 },
];

// Books on the shelf, row by row. The wine / green / gold counts are the
// safe combination, so these arrays are the clue, not decoration:
// wine = 4, green = 7, gold = 2.
export const BOOK_ROWS = [
  ['wine', 'brown', 'green', 'blue', 'green', 'wine', 'brown', 'green', 'tan', 'blue'],
  ['green', 'blue', 'brown', 'gold', 'green', 'tan', 'wine', 'brown', 'green', 'blue'],
  ['brown', 'tan', 'green', 'blue', 'wine', 'brown', 'gold', 'tan', 'blue', 'brown'],
];

export const BOOK_COLORS = {
  wine: '#7c2a3d',
  green: '#2f6b4a',
  gold: '#c19a35',
  blue: '#33486e',
  brown: '#5d4230',
  tan: '#9a7c55',
};

export const TITLE = "THE CLOCKMAKER'S VAULT";
export const TAGLINE = 'One room. Three locks. Every answer is already in plain sight.';

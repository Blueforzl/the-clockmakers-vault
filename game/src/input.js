// input.js — mouse over the room canvas (hover + click hotspots) and the
// keyboard shortcuts. It reports intent; main.js decides what it means.

import { HOTSPOTS, ROOM_H, ROOM_W } from './config.js';

export function hotspotAt(x, y) {
  // Later hotspots win ties: the door and safe sit in front of the wall.
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const s = HOTSPOTS[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function toRoomCoords(canvas, event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * ROOM_W,
    y: ((event.clientY - bounds.top) / bounds.height) * ROOM_H,
  };
}

// callbacks: onHover(spotOrNull), onPick(spot)
export function attachRoomInput(canvas, callbacks) {
  let lastHoverId = null;
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toRoomCoords(canvas, event);
    const spot = hotspotAt(x, y);
    canvas.style.cursor = spot ? 'pointer' : 'default';
    const id = spot ? spot.id : null;
    if (id !== lastHoverId) {
      lastHoverId = id;
      callbacks.onHover(spot);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    lastHoverId = null;
    callbacks.onHover(null);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toRoomCoords(canvas, event);
    const spot = hotspotAt(x, y);
    if (spot) callbacks.onPick(spot);
  });
}

// callbacks: onKey(key, event) — return true when the key was consumed.
export function attachKeyboard(callbacks) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (callbacks.onKey(event.key, event)) event.preventDefault();
  });
}

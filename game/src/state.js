// state.js — the whole game state in one plain object, plus the small
// mutations the rest of the game is allowed to make. No DOM in here, so the
// puzzle chain can be exercised headlessly from Node.

import { LOCKS } from './config.js';

export function createState() {
  return {
    phase: 'title', // 'title' | 'playing' | 'escaped'
    startedAt: 0,
    finishedAt: 0,
    clicks: 0,
    hintsUsed: 0,
    inventory: [], // item ids, in the order found
    selectedItem: null,
    flags: {
      noteFound: false, // folded note taken from under the rug
      shelfSeen: false, // bookshelf inspected (spines countable)
      safeOpen: false, // dial solved, brass key taken
      paintingSeen: false, // plaque read: the clock's time
      clockSet: false, // hands set correctly, gear compartment open
      drawerOpen: false, // keypad solved, iron key taken
    },
    locksOpen: { brass: false, gear: false, iron: false },
    dial: [0, 0, 0], // safe dial wheels, each 0-9
    clock: { hour: 11, minute: 40 }, // where the stopped hands rest
    keypadEntry: '',
    message: '',
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
  return state;
}

export function selectItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}

export function openLockCount(state) {
  return LOCKS.filter((lock) => state.locksOpen[lock.id]).length;
}

export function allLocksOpen(state) {
  return openLockCount(state) === LOCKS.length;
}

export function elapsedSeconds(state, now) {
  if (!state.startedAt) return 0;
  const end = state.phase === 'escaped' ? state.finishedAt : now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// A gentle grade for the escape screen: fast and hint-free earns the
// clockmaker's respect; everyone who gets out still gets out.
export function gradeFor(seconds, hintsUsed) {
  const score = seconds + hintsUsed * 90;
  if (score <= 240) return 'S — Master Clockmaker';
  if (score <= 420) return 'A — Journeyman';
  if (score <= 720) return 'B — Apprentice';
  return 'C — Out, and that is what counts';
}

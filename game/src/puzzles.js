// puzzles.js — the deduction chain, as pure functions over the state.
// Every answer is earned from a clue inside the room:
//
//   1. Note under the rug  -> "count wine, then green, then gold"
//   2. Bookshelf spines    -> wine 4, green 7, gold 2  = safe dial 4-7-2
//   3. Safe                -> Brass Key (Lock I); door engraved EST. 1893
//   4. Painting plaque     -> "He set the clock to 7:25 and walked out"
//   5. Long-case clock     -> set 7:25, compartment opens: Silver Gear (II)
//   6. Gear note + safe    -> drawer code is 1893 read backwards: 3981
//   7. Desk keypad 3981    -> Iron Key (Lock III)
//   8. Door                -> three locks, then out

import { BOOK_ROWS, LOCKS } from './config.js';
import { allLocksOpen, giveItem, hasItem } from './state.js';

export const ANSWERS = {
  dial: [4, 7, 2],
  clock: { hour: 7, minute: 25 },
  keypad: '3981',
  safeYear: '1893',
};

// Count the coloured spines exactly as the shelf draws them, so the clue
// and the answer can never drift apart.
export function countSpines(color) {
  return BOOK_ROWS.flat().filter((c) => c === color).length;
}

export function dialFromShelf() {
  return [countSpines('wine'), countSpines('green'), countSpines('gold')];
}

export function checkDial(wheels) {
  return ANSWERS.dial.every((digit, i) => wheels[i] === digit);
}

export function checkClock(hour, minute) {
  return hour === ANSWERS.clock.hour && minute === ANSWERS.clock.minute;
}

export function checkKeypad(entry) {
  return entry === ANSWERS.keypad;
}

// --- solving steps: each returns { ok, message } and mutates only on success

export function takeNote(state) {
  if (state.flags.noteFound) {
    return { ok: false, message: 'Only dust under the rug now.' };
  }
  state.flags.noteFound = true;
  giveItem(state, 'note');
  return { ok: true, message: 'A folded note was hidden under the rug.' };
}

export function trySafe(state) {
  if (state.flags.safeOpen) return { ok: false, message: 'The safe stands open and empty.' };
  if (!checkDial(state.dial)) {
    return { ok: false, message: 'The bolt refuses. The wheels are not right yet.' };
  }
  state.flags.safeOpen = true;
  giveItem(state, 'brassKey');
  return { ok: true, message: 'Clunk. Inside: a Brass Key, stamped “I”.' };
}

export function tryClock(state) {
  if (state.flags.clockSet) {
    return { ok: false, message: 'The pendulum sways gently. The compartment is empty.' };
  }
  if (!checkClock(state.clock.hour, state.clock.minute)) {
    return { ok: false, message: 'The hands settle… and nothing answers. Wrong time.' };
  }
  state.flags.clockSet = true;
  giveItem(state, 'silverGear');
  return {
    ok: true,
    message: 'A chime, a click — the base opens: a Silver Gear, and a scrap: “My drawer opens to the safe’s year, read backwards.”',
  };
}

export function tryDrawer(state) {
  if (state.flags.drawerOpen) return { ok: false, message: 'The drawer is open and empty.' };
  if (!checkKeypad(state.keypadEntry)) {
    state.keypadEntry = '';
    return { ok: false, message: 'Red light. The keypad clears itself.' };
  }
  state.flags.drawerOpen = true;
  state.keypadEntry = '';
  giveItem(state, 'ironKey');
  return { ok: true, message: 'Green light. Inside the drawer: an Iron Key, stamped “III”.' };
}

// Using an item on a door lock. With nothing selected, the right item is
// used automatically if carried (and the game says so); with the wrong item
// selected, the lock complains by name, so the mapping is never a guess.
export function tryLock(state, lockId) {
  const lock = LOCKS.find((l) => l.id === lockId);
  if (!lock) return { ok: false, message: 'No such lock.' };
  if (state.locksOpen[lockId]) return { ok: false, message: `The ${lock.name} is already open.` };

  const chosen = state.selectedItem;
  if (chosen && chosen !== lock.item) {
    return { ok: false, message: `That does not fit the ${lock.name}.` };
  }
  if (!hasItem(state, lock.item)) {
    return {
      ok: false,
      message: `The ${lock.name} (lock ${lock.numeral}) needs something you have not found yet.`,
    };
  }
  state.locksOpen[lockId] = true;
  state.selectedItem = null;
  if (allLocksOpen(state)) {
    return { ok: true, escaped: true, message: 'The last lock falls. The vault door swings wide.' };
  }
  return { ok: true, message: `The ${lock.name} opens with a deep, satisfied clunk.` };
}

// --- hints: one step ahead of wherever the player actually is -------------

export function nextHint(state) {
  const f = state.flags;
  if (!f.noteFound) return 'Something is hidden in plain sight. Try the rug — corners lift.';
  if (!f.shelfSeen) return 'The note names three colours. The bookshelf is where they live.';
  if (!f.safeOpen) return 'Count the wine, green and gold spines on the shelf. Those three counts are the safe dial.';
  if (!f.paintingSeen) return 'The painting’s plaque is worth reading. He left a time behind.';
  if (!f.clockSet) return 'Set the long-case clock to the time on the painting’s plaque: 7:25.';
  if (!f.drawerOpen) return 'The drawer code is the year engraved on the safe, read backwards.';
  const shut = LOCKS.find((l) => !state.locksOpen[l.id]);
  if (shut) return `You carry what the ${shut.name} wants. Click the door and use it on lock ${shut.numeral}.`;
  return 'The door is open. Walk out.';
}

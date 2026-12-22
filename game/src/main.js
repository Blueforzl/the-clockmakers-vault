// main.js — orchestration: game phases (title / playing / escaped), HUD,
// message line, hints, and the deterministic ?shot= poses used for the
// screenshots. The room, panels and puzzle rules live in their own files.

import { isMuted, setMuted, sfx } from './audio.js';
import { attachKeyboard, attachRoomInput } from './input.js';
import { createInspector } from './inspect.js';
import { renderInventory, selectedBlurb } from './inventory.js';
import { nextHint } from './puzzles.js';
import { drawRoom } from './room.js';
import {
  createState, elapsedSeconds, formatTime, giveItem, gradeFor,
  openLockCount, selectItem,
} from './state.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const messageEl = document.getElementById('message');
const locksEl = document.getElementById('hud-locks');
const timeEl = document.getElementById('hud-time');
const inventoryEl = document.getElementById('inventory');
const blurbEl = document.getElementById('inventory-blurb');
const titleScreen = document.getElementById('title-screen');
const winScreen = document.getElementById('win-screen');
const winStats = document.getElementById('win-stats');
const soundBtn = document.getElementById('btn-sound');

let state = createState();
let hoverId = null;
let messageTimer = 0;
const shot = new URLSearchParams(window.location.search).get('shot');

const inspector = createInspector(document.body, {
  onSound: (name) => sfx[name] && sfx[name](),
  onResult: (result) => {
    showMessage(result.message, result.ok ? 5200 : 3600);
    if (result.escaped) escape();
  },
  onChange: () => refresh(),
});

function showMessage(text, ms = 4200) {
  messageEl.textContent = text;
  messageEl.classList.add('show');
  window.clearTimeout(messageTimer);
  if (!shot) {
    messageTimer = window.setTimeout(() => messageEl.classList.remove('show'), ms);
  }
}

function refresh() {
  locksEl.textContent = `Locks ${openLockCount(state)} / 3`;
  timeEl.textContent = formatTime(elapsedSeconds(state, Date.now()));
  renderInventory(inventoryEl, state, pickItem);
  blurbEl.textContent = selectedBlurb(state);
}

function pickItem(itemId) {
  if (state.phase !== 'playing') return;
  if (itemId === 'note') {
    sfx.paper();
    inspector.open('note', state);
    return;
  }
  selectItem(state, itemId);
  sfx.click();
  refresh();
}

function startGame() {
  state = createState();
  state.phase = 'playing';
  state.startedAt = Date.now();
  titleScreen.classList.add('hidden');
  winScreen.classList.add('hidden');
  inspector.close();
  sfx.doorCreak();
  showMessage('The door locks behind you. Three locks. Everything you need is in this room.');
  refresh();
}

function escape() {
  state.phase = 'escaped';
  state.finishedAt = Date.now();
  inspector.close();
  sfx.doorCreak();
  window.setTimeout(() => sfx.fanfare(), 350);
  const seconds = elapsedSeconds(state, Date.now());
  winStats.innerHTML = '';
  const rows = [
    [formatTime(seconds), 'TIME'],
    [String(state.clicks), 'CLICKS'],
    [String(state.hintsUsed), 'HINTS'],
    [gradeFor(seconds, state.hintsUsed), 'GRADE'],
  ];
  for (const [value, name] of rows) {
    const cell = document.createElement('div');
    cell.className = 'win-stat';
    cell.innerHTML = `<span class="value"></span><span class="name"></span>`;
    cell.querySelector('.value').textContent = value;
    cell.querySelector('.name').textContent = name;
    winStats.append(cell);
  }
  window.setTimeout(() => winScreen.classList.remove('hidden'), shot ? 0 : 900);
  refresh();
}

function useHint() {
  if (state.phase !== 'playing') return;
  state.hintsUsed += 1;
  sfx.paper();
  showMessage(`Hint: ${nextHint(state)}`, 7000);
  refresh();
}

function toggleSound() {
  const muted = setMuted(!isMuted());
  soundBtn.textContent = muted ? 'Sound Off' : 'Sound On';
  soundBtn.setAttribute('aria-pressed', String(!muted));
  if (!muted) sfx.click();
}

const PICK_SOUNDS = {
  rug: 'paper', bookshelf: 'paper', painting: 'click', clock: 'clockTick',
  safe: 'dialTick', desk: 'keypadBeep', door: 'click', window: 'click',
};

attachRoomInput(canvas, {
  onHover: (spot) => {
    hoverId = spot ? spot.id : null;
    if (spot && state.phase === 'playing') sfx.hover();
  },
  onPick: (spot) => {
    if (state.phase !== 'playing' || inspector.isOpen()) return;
    state.clicks += 1;
    if (spot.id === 'bookshelf') state.flags.shelfSeen = true;
    if (spot.id === 'painting') state.flags.paintingSeen = true;
    sfx[PICK_SOUNDS[spot.id] || 'click']();
    inspector.open(spot.id, state);
    refresh();
  },
});

attachKeyboard({
  onKey: (key) => {
    if (key === 'Escape' && inspector.isOpen()) {
      inspector.close();
      return true;
    }
    if (inspector.kind() === 'desk' && /^[0-9]$/.test(key)) {
      inspector.keypadPress(key);
      return true;
    }
    if (inspector.kind() === 'desk' && (key === 'Backspace' || key === 'Enter')) {
      inspector.keypadPress(key);
      return true;
    }
    if (key === 'Enter' || key === ' ') {
      if (state.phase === 'title') { startGame(); return true; }
      if (state.phase === 'escaped') { startGame(); return true; }
    }
    if (state.phase !== 'playing') return false;
    if (key === 'h' || key === 'H') { useHint(); return true; }
    if (key === 'm' || key === 'M') { toggleSound(); return true; }
    if (/^[1-6]$/.test(key)) {
      const itemId = state.inventory[Number(key) - 1];
      if (itemId) pickItem(itemId);
      return true;
    }
    return false;
  },
});

document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', startGame);
document.getElementById('btn-hint').addEventListener('click', useHint);
document.getElementById('btn-sound').addEventListener('click', toggleSound);
document.getElementById('btn-restart').addEventListener('click', () => {
  if (state.phase === 'playing') startGame();
});

// ------------------------------------------------------- screenshot poses
// ?shot=cover|dial|keypad|escaped puts the game in a fixed, honest state
// (items really found, locks really open) so screenshots are reproducible.

function applyShotPose(name) {
  state = createState();
  state.phase = 'playing';
  state.startedAt = Date.now() - 222000; // 03:42 on the HUD
  titleScreen.classList.add('hidden');
  state.flags.noteFound = true;
  state.flags.shelfSeen = true;
  giveItem(state, 'note');

  if (name === 'cover') {
    state.flags.safeOpen = true;
    state.flags.paintingSeen = true;
    state.flags.clockSet = true;
    state.clock = { hour: 7, minute: 25 };
    giveItem(state, 'brassKey');
    giveItem(state, 'silverGear');
    state.locksOpen.brass = true;
    hoverId = 'door';
    showMessage('Three locks — one open, a gear in hand, the desk still shut.');
  } else if (name === 'dial') {
    state.dial = [4, 7, 0];
    inspector.open('safe', state);
    showMessage('Wine, green, gold — count the spines, turn the wheels.');
  } else if (name === 'keypad') {
    state.flags.safeOpen = true;
    state.flags.paintingSeen = true;
    state.flags.clockSet = true;
    state.clock = { hour: 7, minute: 25 };
    giveItem(state, 'brassKey');
    giveItem(state, 'silverGear');
    state.locksOpen.brass = true;
    state.locksOpen.gear = true;
    state.keypadEntry = '398';
    inspector.open('desk', state);
    showMessage('The safe’s year, read backwards — one digit to go.');
  } else if (name === 'escaped') {
    state.flags.safeOpen = true;
    state.flags.paintingSeen = true;
    state.flags.clockSet = true;
    state.flags.drawerOpen = true;
    state.clock = { hour: 7, minute: 25 };
    giveItem(state, 'brassKey');
    giveItem(state, 'silverGear');
    giveItem(state, 'ironKey');
    state.locksOpen = { brass: true, gear: true, iron: true };
    state.clicks = 47;
    state.hintsUsed = 1;
    escape();
  }
  refresh();
}

if (shot) applyShotPose(shot);
refresh();

// The room redraws every frame (pendulum, lamp flicker, dust); the HUD
// clock ticks four times a second. In shot mode the clock stays frozen.
function frame(tMs) {
  drawRoom(ctx, state, hoverId, shot ? 1600 : tMs);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
window.setInterval(() => {
  if (!shot && state.phase === 'playing') {
    timeEl.textContent = formatTime(elapsedSeconds(state, Date.now()));
  }
}, 250);

// inspect.js — the close-up panels: note, painting, bookshelf, safe dial,
// clock face, desk keypad and the three door locks. Everything here is big
// and readable; the room canvas stays the one-frame overview behind it.

import { BOOK_COLORS, BOOK_ROWS, ITEMS, LOCKS } from './config.js';
import { takeNote, tryClock, tryDrawer, tryLock, trySafe } from './puzzles.js';
import { hasItem } from './state.js';
import { itemIcon } from './inventory.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, onClick) {
  const b = el('button', className, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

// callbacks: onResult(result) for every puzzle attempt, onSound(name),
// onChange() after any state tweak that the room/HUD should reflect.
export function createInspector(root, callbacks) {
  let currentKind = null;
  let currentState = null;

  const overlay = el('div', 'inspect-overlay hidden');
  const panel = el('section', 'inspect-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  const head = el('div', 'inspect-head');
  const title = el('h2', 'inspect-title');
  const closeBtn = button('inspect-close', '✕ Close', () => close());
  head.append(title, closeBtn);
  const body = el('div', 'inspect-body');
  const foot = el('p', 'inspect-message');
  panel.append(head, body, foot);
  overlay.append(panel);
  overlay.addEventListener('pointerdown', (event) => {
    if (event.target === overlay) close();
  });
  root.append(overlay);

  function close() {
    currentKind = null;
    overlay.classList.add('hidden');
    callbacks.onChange();
  }

  function isOpen() {
    return currentKind !== null;
  }

  function shake() {
    panel.classList.remove('shake');
    void panel.offsetWidth; // restart the animation
    panel.classList.add('shake');
  }

  function report(result) {
    foot.textContent = result.message;
    foot.classList.toggle('bad', !result.ok);
    foot.classList.toggle('good', result.ok);
    if (!result.ok) shake();
    callbacks.onResult(result);
    callbacks.onChange();
  }

  function open(kind, state) {
    currentKind = kind;
    currentState = state;
    foot.textContent = '';
    foot.className = 'inspect-message';
    overlay.classList.remove('hidden');
    render();
    closeBtn.focus();
  }

  function render() {
    if (!currentKind) return;
    body.innerHTML = '';
    const builders = {
      note: buildNote,
      painting: buildPainting,
      bookshelf: buildBookshelf,
      safe: buildSafe,
      clock: buildClock,
      desk: buildKeypad,
      door: buildDoor,
      window: buildWindow,
      rug: buildRug,
    };
    (builders[currentKind] || buildWindow)();
  }

  // ------------------------------------------------------------ the panels

  function buildNote() {
    title.textContent = 'Folded Note';
    const paper = el('div', 'paper-note');
    paper.append(
      el('p', 'paper-line big', '“The shelf keeps the safe’s secret:'),
      el('p', 'paper-line big', 'count wine, then green, then gold.”'),
      el('p', 'paper-line small', '— in a careful, slanted hand'),
    );
    body.append(paper);
  }

  function buildPainting() {
    title.textContent = 'The Clockmaker';
    const frame = el('div', 'painting-frame');
    frame.innerHTML = `
      <svg viewBox="0 0 220 190" aria-hidden="true">
        <rect width="220" height="190" fill="#241722"/>
        <circle cx="176" cy="46" r="30" fill="#e8dcc0" opacity="0.85"/>
        <path d="M176 46V26M176 46l-13 9" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="92" cy="205" rx="66" ry="62" fill="#17120f"/>
        <ellipse cx="92" cy="84" rx="33" ry="39" fill="#cfc4ae"/>
        <ellipse cx="92" cy="74" rx="23" ry="27" fill="#e9d6b8"/>
        <path d="M69 88q4 44 23 58q19-14 23-58q-23 16-46 0" fill="#d8cbb2"/>
        <circle cx="83" cy="72" r="3" fill="#241a12"/>
        <circle cx="101" cy="72" r="3" fill="#241a12"/>
        <path d="M82 88q10 6 20 0" stroke="#8a6d4f" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`;
    const plaque = el('div', 'plaque', 'HE SET THE CLOCK TO 7:25 — AND WALKED OUT');
    body.append(frame, plaque, el('p', 'inspect-text',
      'The old clockmaker watches you from the canvas. Someone polished the plaque recently.'));
  }

  function buildBookshelf() {
    title.textContent = 'Bookshelf — Count the Spines';
    const shelf = el('div', 'shelf');
    BOOK_ROWS.forEach((row) => {
      const rowEl = el('div', 'shelf-row');
      row.forEach((color, i) => {
        const book = el('div', 'book');
        book.style.background = BOOK_COLORS[color];
        book.style.height = `${86 + ((i * 37) % 22)}px`;
        book.title = color;
        rowEl.append(book);
      });
      shelf.append(rowEl);
    });
    const legend = el('div', 'legend');
    for (const [color, word] of [['wine', 'Wine'], ['green', 'Green'], ['gold', 'Gold']]) {
      const chip = el('span', 'legend-chip');
      const swatch = el('span', 'swatch');
      swatch.style.background = BOOK_COLORS[color];
      chip.append(swatch, document.createTextNode(word));
      legend.append(chip);
    }
    body.append(shelf, legend, el('p', 'inspect-text',
      'Three colours matter. Count every spine of each, top shelf to bottom.'));
  }

  function buildSafe() {
    const state = currentState;
    title.textContent = 'Safe — Three-Wheel Dial';
    body.append(el('div', 'engraving', 'HOROLOGIUM · EST. 1893'));
    if (state.flags.safeOpen) {
      body.append(el('p', 'inspect-text big-text', 'The safe stands open. The brass key is yours already.'));
      return;
    }
    const wheels = el('div', 'dial-wheels');
    const labels = ['Wine', 'Green', 'Gold'];
    state.dial.forEach((digit, i) => {
      const wheel = el('div', 'dial-wheel');
      const up = button('dial-btn', '+', () => {
        state.dial[i] = (state.dial[i] + 1) % 10;
        callbacks.onSound('dialTick');
        render();
        callbacks.onChange();
      });
      const face = el('div', 'dial-face', String(digit));
      face.setAttribute('aria-label', `${labels[i]} wheel shows ${digit}`);
      const down = button('dial-btn', '−', () => {
        state.dial[i] = (state.dial[i] + 9) % 10;
        callbacks.onSound('dialTick');
        render();
        callbacks.onChange();
      });
      wheel.append(el('span', 'dial-label', labels[i]), up, face, down);
      wheels.append(wheel);
    });
    const openBtn = button('primary-btn', 'Turn the Handle', () => {
      const result = trySafe(state);
      callbacks.onSound(result.ok ? 'unlock' : 'error');
      report(result);
      if (result.ok) render();
    });
    body.append(wheels, openBtn, el('p', 'inspect-text',
      state.flags.noteFound
        ? 'Wine, green, gold — the counts from the bookshelf, in that order.'
        : 'Three wheels, no numbers written anywhere. A clue must exist.'));
  }

  function clockFaceSvg(hour, minute) {
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minAngle = minute * 6;
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const x1 = 110 + Math.sin(a) * 88;
      const y1 = 110 - Math.cos(a) * 88;
      const x2 = 110 + Math.sin(a) * 98;
      const y2 = 110 - Math.cos(a) * 98;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b2118" stroke-width="4"/>`;
    }).join('');
    return `<svg viewBox="0 0 220 220" class="clock-face" aria-hidden="true">
      <circle cx="110" cy="110" r="104" fill="#e8dcc0" stroke="#c9a24b" stroke-width="8"/>
      ${ticks}
      <text x="110" y="42" text-anchor="middle" font-size="24" font-weight="700" fill="#2b2118">XII</text>
      <text x="182" y="118" text-anchor="middle" font-size="24" font-weight="700" fill="#2b2118">III</text>
      <text x="110" y="196" text-anchor="middle" font-size="24" font-weight="700" fill="#2b2118">VI</text>
      <text x="38" y="118" text-anchor="middle" font-size="24" font-weight="700" fill="#2b2118">IX</text>
      <line x1="110" y1="110" x2="110" y2="58" stroke="#1c1410" stroke-width="10" stroke-linecap="round"
        transform="rotate(${hourAngle} 110 110)"/>
      <line x1="110" y1="110" x2="110" y2="34" stroke="#1c1410" stroke-width="6" stroke-linecap="round"
        transform="rotate(${minAngle} 110 110)"/>
      <circle cx="110" cy="110" r="9" fill="#8a6d2c"/>
    </svg>`;
  }

  function buildClock() {
    const state = currentState;
    title.textContent = 'Long-case Clock';
    if (state.flags.clockSet) {
      body.append(el('p', 'inspect-text big-text',
        'Tick… tock… The pendulum sways and the base compartment hangs open, empty.'));
      return;
    }
    const face = el('div', 'clock-wrap');
    face.innerHTML = clockFaceSvg(state.clock.hour, state.clock.minute);
    const readout = el('div', 'clock-readout',
      `${state.clock.hour}:${String(state.clock.minute).padStart(2, '0')}`);
    const controls = el('div', 'clock-controls');
    const adjust = (dh, dm) => {
      state.clock.hour = ((state.clock.hour + dh + 11) % 12) + 1;
      state.clock.minute = (state.clock.minute + dm + 60) % 60;
      callbacks.onSound('clockTick');
      render();
      callbacks.onChange();
    };
    controls.append(
      button('step-btn', 'Hour −', () => adjust(-1, 0)),
      button('step-btn', 'Hour +', () => adjust(1, 0)),
      button('step-btn', 'Min −5', () => adjust(0, -5)),
      button('step-btn', 'Min +5', () => adjust(0, 5)),
      button('step-btn', 'Min −1', () => adjust(0, -1)),
      button('step-btn', 'Min +1', () => adjust(0, 1)),
    );
    const go = button('primary-btn', 'Let the Pendulum Go', () => {
      const result = tryClock(state);
      callbacks.onSound(result.ok ? 'chime' : 'error');
      report(result);
      if (result.ok) render();
    });
    body.append(face, readout, controls, go, el('p', 'inspect-text',
      'The hands stopped long ago. Set them to the time he left, then let it swing.'));
  }

  function buildKeypad() {
    const state = currentState;
    title.textContent = 'Desk Drawer — Keypad';
    if (state.flags.drawerOpen) {
      body.append(el('p', 'inspect-text big-text', 'The drawer is open. The iron key is yours already.'));
      return;
    }
    const display = el('div', 'keypad-display');
    for (let i = 0; i < 4; i += 1) {
      display.append(el('span', 'keypad-digit', state.keypadEntry[i] || '·'));
    }
    const grid = el('div', 'keypad-grid');
    for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
      grid.append(button('keypad-key', key, () => keypadPress(key)));
    }
    const enter = button('primary-btn', 'Enter Code', () => keypadPress('Enter'));
    body.append(display, grid, enter, el('p', 'inspect-text',
      'Four digits. The clockmaker loved years — and reading them backwards.'));
  }

  function keypadPress(key) {
    const state = currentState;
    if (currentKind !== 'desk' || state.flags.drawerOpen) return;
    if (/^[0-9]$/.test(key)) {
      if (state.keypadEntry.length < 4) state.keypadEntry += key;
      callbacks.onSound('keypadBeep');
    } else if (key === 'C') {
      state.keypadEntry = '';
      callbacks.onSound('click');
    } else if (key === '⌫' || key === 'Backspace') {
      state.keypadEntry = state.keypadEntry.slice(0, -1);
      callbacks.onSound('click');
    } else if (key === 'Enter') {
      if (state.keypadEntry.length < 4) {
        report({ ok: false, message: 'Four digits first.' });
        return;
      }
      const result = tryDrawer(state);
      callbacks.onSound(result.ok ? 'unlock' : 'error');
      report(result);
      render();
      return;
    } else {
      return;
    }
    render();
    callbacks.onChange();
  }

  function buildDoor() {
    const state = currentState;
    title.textContent = 'Vault Door — Three Locks';
    const list = el('div', 'lock-list');
    for (const lock of LOCKS) {
      const open = state.locksOpen[lock.id];
      const row = el('div', `lock-row${open ? ' open' : ''}`);
      const badge = el('div', 'lock-badge', open ? '✓' : lock.numeral);
      const info = el('div', 'lock-info');
      info.append(
        el('strong', '', lock.name),
        el('span', '', open
          ? 'Open.'
          : hasItem(state, lock.item)
            ? `You carry the ${ITEMS[lock.item].name}.`
            : `Wants: something stamped “${lock.numeral}”, not yet found.`),
      );
      const use = button('primary-btn small', open ? 'Open' : `Use on Lock ${lock.numeral}`, () => {
        const result = tryLock(state, lock.id);
        callbacks.onSound(result.ok ? 'unlock' : 'error');
        report(result);
        render();
        if (result.escaped) close();
      });
      use.disabled = open;
      const icon = el('span', 'lock-item-icon');
      if (hasItem(state, lock.item)) icon.innerHTML = itemIcon(lock.item);
      row.append(badge, info, icon, use);
      list.append(row);
    }
    body.append(list, el('p', 'inspect-text',
      state.selectedItem
        ? `Holding the ${ITEMS[state.selectedItem].name}. Choose its lock.`
        : 'Select an item below first, or just press Use — the right piece fits itself.'));
  }

  function buildWindow() {
    title.textContent = 'Window';
    body.append(el('p', 'inspect-text big-text',
      'Moonlight, rooftops, and a three-storey drop. The bars are decorative; the fall is not. The way out is the door.'));
  }

  function buildRug() {
    const state = currentState;
    title.textContent = 'Rug';
    if (state.flags.noteFound) {
      body.append(el('p', 'inspect-text big-text', 'Dust, floorboards, and nothing else under the rug.'));
      return;
    }
    body.append(el('p', 'inspect-text big-text',
      'One corner of the rug does not lie flat. Something flat is folded beneath it.'));
    body.append(button('primary-btn', 'Lift the Corner', () => {
      const result = takeNote(state);
      callbacks.onSound(result.ok ? 'paper' : 'error');
      report(result);
      if (result.ok) open('note', state);
    }));
  }

  return { open, close, isOpen, render, keypadPress, kind: () => currentKind };
}

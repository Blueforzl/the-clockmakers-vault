// inventory.js — the bottom bar: six slots, found items drawn as small
// inline SVGs (keys, gear, note), click or number keys to select.

import { INVENTORY_SLOTS, ITEMS } from './config.js';

const ICONS = {
  note: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M12 6h18l8 8v28H12z" fill="#e8dcc0" stroke="#8a6d2c" stroke-width="2"/>
    <path d="M30 6v8h8" fill="#cbbd97" stroke="#8a6d2c" stroke-width="2"/>
    <path d="M17 22h16M17 28h16M17 34h10" stroke="#6b5636" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  brassKey: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="15" cy="15" r="9" fill="none" stroke="#d9b45e" stroke-width="5"/>
    <path d="M21 21 40 40" stroke="#d9b45e" stroke-width="5" stroke-linecap="round"/>
    <path d="M33 33l6-2M38 38l5-4" stroke="#d9b45e" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  silverGear: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <g fill="#c7ccd4">
      ${Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        const x = 24 + Math.cos(a) * 16;
        const y = 24 + Math.sin(a) * 16;
        return `<rect x="${x - 3.4}" y="${y - 3.4}" width="6.8" height="6.8" rx="1.6" transform="rotate(${(a * 180) / Math.PI} ${x} ${y})"/>`;
      }).join('')}
      <circle cx="24" cy="24" r="14"/>
    </g>
    <circle cx="24" cy="24" r="6" fill="#232a26" stroke="#7d848f" stroke-width="2"/>
  </svg>`,
  ironKey: `<svg viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="15" cy="15" r="9" fill="none" stroke="#9aa1ab" stroke-width="5"/>
    <path d="M21 21 40 40" stroke="#9aa1ab" stroke-width="5" stroke-linecap="round"/>
    <path d="M33 33l6-2M38 38l5-4" stroke="#9aa1ab" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
};

export function itemIcon(itemId) {
  return ICONS[itemId] || '';
}

// Rebuild the slot row from state. onSelect(itemId) fires on click; the
// selected slot is ringed in brass and its name shown beside the bar.
export function renderInventory(container, state, onSelect) {
  container.innerHTML = '';
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const itemId = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (itemId ? ' filled' : ' empty');
    if (itemId && state.selectedItem === itemId) slot.classList.add('selected');
    slot.setAttribute('aria-label', itemId ? ITEMS[itemId].name : `Empty slot ${i + 1}`);
    if (itemId) {
      slot.innerHTML = `${itemIcon(itemId)}<span class="slot-name">${ITEMS[itemId].name}</span>`;
      slot.title = `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}`;
      slot.addEventListener('click', () => onSelect(itemId));
    } else {
      slot.innerHTML = `<span class="slot-ghost">${i + 1}</span>`;
      slot.disabled = true;
    }
    container.appendChild(slot);
  }
}

export function selectedBlurb(state) {
  if (!state.selectedItem) return 'Click a found item to hold it, then click where it belongs.';
  const item = ITEMS[state.selectedItem];
  return `Holding: ${item.name}. ${item.blurb}`;
}

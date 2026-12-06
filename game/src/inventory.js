// inventory.js — Elara's pockets: the inventory strip, its items, and
// selecting an item to use on the world. Items are small inline SVG icons
// drawn by code, so the game needs no image files at all.

export const ITEM_DEFS = {
  letter: {
    id: "letter",
    name: "Folded Letter",
    svg: '<svg viewBox="0 0 40 40" fill="none"><rect x="4" y="10" width="32" height="22" rx="2" fill="#e8dcc0" stroke="#8a6d3b" stroke-width="2"/><path d="M5 12 L20 24 L35 12" stroke="#8a6d3b" stroke-width="2" fill="none"/><circle cx="20" cy="24" r="4" fill="#a83226"/></svg>',
  },
  matches: {
    id: "matches",
    name: "Box of Matches",
    svg: '<svg viewBox="0 0 40 40" fill="none"><rect x="8" y="12" width="24" height="20" rx="2" fill="#a83226" stroke="#5e1a12" stroke-width="2"/><rect x="8" y="12" width="24" height="7" fill="#5e1a12"/><line x1="14" y1="34" x2="20" y2="24" stroke="#e8c268" stroke-width="2.5"/><circle cx="20" cy="23" r="3" fill="#ff9a3c"/><line x1="24" y1="34" x2="28" y2="26" stroke="#e8c268" stroke-width="2.5"/><circle cx="28" cy="25" r="3" fill="#ff9a3c"/></svg>',
  },
  key: {
    id: "key",
    name: "Brass Key",
    svg: '<svg viewBox="0 0 40 40" fill="none"><circle cx="14" cy="14" r="7" stroke="#e8c268" stroke-width="3.5"/><line x1="19" y1="19" x2="33" y2="33" stroke="#e8c268" stroke-width="3.5"/><line x1="28" y1="28" x2="33" y2="23" stroke="#e8c268" stroke-width="3"/><line x1="31" y1="31" x2="36" y2="26" stroke="#e8c268" stroke-width="3"/></svg>',
  },
  oil: {
    id: "oil",
    name: "Flask of Lamp Oil",
    svg: '<svg viewBox="0 0 40 40" fill="none"><path d="M20 6 L26 14 L26 18 L30 24 L30 34 Q30 37 27 37 L13 37 Q10 37 10 34 L10 24 L14 18 L14 14 Z" fill="#2c4a5a" stroke="#e8c268" stroke-width="2"/><rect x="17" y="4" width="6" height="5" fill="#a8823c"/><path d="M14 26 Q20 22 26 26 L26 34 L14 34 Z" fill="#d98a2a"/></svg>',
  },
};

export function createInventory() {
  return {
    items: ["letter", "matches"],
    selected: null,
    slots: 4,
  };
}

export function addItem(inventory, itemId) {
  if (!inventory.items.includes(itemId)) {
    inventory.items.push(itemId);
  }
}

export function removeItem(inventory, itemId) {
  inventory.items = inventory.items.filter((id) => id !== itemId);
  if (inventory.selected === itemId) inventory.selected = null;
}

export function hasItem(inventory, itemId) {
  return inventory.items.includes(itemId);
}

// Render the strip into the DOM. Called after every change.
export function renderInventory(inventory, onSelect) {
  const slotsEl = document.getElementById("slots");
  slotsEl.innerHTML = "";
  for (let i = 0; i < inventory.slots; i++) {
    const itemId = inventory.items[i];
    const slot = document.createElement("div");
    slot.className = "slot" + (itemId ? "" : " empty");
    if (itemId) {
      const def = ITEM_DEFS[itemId];
      slot.innerHTML = def.svg + '<div class="itemName">' + def.name + "</div>";
      if (inventory.selected === itemId) slot.classList.add("selected");
      slot.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onSelect(itemId);
      });
    }
    slotsEl.appendChild(slot);
  }
}

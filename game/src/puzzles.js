// puzzles.js — the story's puzzle chain. Nothing here is
// combine-everything-with-everything: each step follows from the story,
// and Brine's memory gates the key. The chain:
//   telescope (see the ship) -> Brine (learns the key's hiding place)
//   -> logbook (find the brass key) -> sea-chest (unlock, take the oil)
//   -> lamp + oil (fill) -> lamp + matches (light) -> the ship comes home.

import { LOOK_LINES, PUZZLE_LINES, brineLines, BRINE_QUIPS } from "./dialogue.js";
import { addItem, removeItem, hasItem } from "./inventory.js";

export function createPuzzleState() {
  return {
    sawShip: false,
    metBrine: false,
    brineToldKey: false,
    hasKey: false,
    chestOpen: false,
    lampFilled: false,
    lampLit: false,
    won: false,
    brineQuipIndex: 0,
  };
}

function linesFor(speaker, text) {
  return [{ speaker, text }];
}

// What happens when Elara arrives at a hotspot and uses it bare-handed.
export function interact(state, inventory, spotId, say) {
  switch (spotId) {
    case "telescope": {
      if (!state.sawShip) {
        state.sawShip = true;
        say([
          {
            speaker: "Elara",
            text: "Through the glass — a little ship, alone in the storm, her sail torn. She is looking for a light, and we are the only light for fifty miles.",
          },
          {
            speaker: "Elara",
            text: "If the lamp stays dark tonight, she is lost. I have to light it. But the wick is dry — I need oil.",
          },
        ]);
      } else {
        say(LOOK_LINES.telescope);
      }
      return;
    }
    case "logbook": {
      if (state.hasKey) {
        say(linesFor("Elara", "The logbook lies open. Under it now: only the dust where the key used to be."));
      } else if (state.brineToldKey) {
        state.hasKey = true;
        addItem(inventory, "key");
        say(PUZZLE_LINES.keyFound);
      } else {
        say(PUZZLE_LINES.noKeyYet);
      }
      return;
    }
    case "lamp": {
      if (state.lampLit) say(PUZZLE_LINES.lampAlreadyLit);
      else if (state.lampFilled) {
        say(linesFor("Elara", "The lamp is full of oil and waiting. One struck match, and she burns."));
      } else say(LOOK_LINES.lamp);
      return;
    }
    case "chest": {
      if (state.chestOpen) {
        say(linesFor("Elara", "The sea-chest stands open and empty now — its oil did its duty. Grandfather would be proud."));
      } else if (hasItem(inventory, "key")) {
        state.chestOpen = true;
        removeItem(inventory, "key");
        addItem(inventory, "oil");
        say(PUZZLE_LINES.chestUnlocked);
      } else {
        say(PUZZLE_LINES.chestLocked);
      }
      return;
    }
    case "brine": {
      const lines = brineLines(state);
      // Talking to Brine for the first time, or after seeing the ship,
      // is how he passes on the key's hiding place.
      if (!state.metBrine) state.metBrine = true;
      if (state.sawShip && !state.brineToldKey) state.brineToldKey = true;
      say(lines);
      return;
    }
    default:
      return;
  }
}

// What happens when the player uses a selected inventory item on a hotspot.
export function useItemOn(state, inventory, itemId, spotId, say) {
  if (itemId === "key" && spotId === "chest") {
    interact(state, inventory, "chest", say);
    return;
  }
  if (itemId === "oil" && spotId === "lamp") {
    if (state.lampLit) {
      say(PUZZLE_LINES.lampAlreadyLit);
    } else if (state.lampFilled) {
      say(linesFor("Elara", "She is already full. A match is all she needs now."));
    } else {
      state.lampFilled = true;
      removeItem(inventory, "oil");
      say(PUZZLE_LINES.lampFilled);
    }
    return;
  }
  if (itemId === "matches" && spotId === "lamp") {
    if (state.lampLit) {
      say(PUZZLE_LINES.lampAlreadyLit);
    } else if (state.lampFilled) {
      state.lampLit = true;
      state.won = true;
      say(PUZZLE_LINES.lampLit, () => {});
      // The win overlay appears after the line is read.
      setTimeout(() => {
        document.getElementById("ending").classList.remove("hidden");
      }, 2600);
    } else {
      say(PUZZLE_LINES.lampDry);
    }
    return;
  }
  if (itemId === "letter" && spotId === "brine") {
    say(PUZZLE_LINES.letterToBrine);
    return;
  }
  if (itemId === "matches" && spotId === "brine") {
    say(linesFor("Brine", "Kraa! Put that away — I am feathers and old gossip, keeper, and both burn very well."));
    return;
  }
  if (itemId === "letter" && spotId === "lamp") {
    say(linesFor("Elara", "The Board's letter, in the lamp's flame? Tempting. But tonight the lamp burns for the ship, not for my temper."));
    return;
  }
  say(PUZZLE_LINES.wrongUse);
}

// Brine's idle quips, for repeated clicks once his story is told.
export function brineQuip(state) {
  const quip = BRINE_QUIPS[state.brineQuipIndex % BRINE_QUIPS.length];
  state.brineQuipIndex += 1;
  return [quip];
}

// The objective line in the inventory strip, tracking the story.
export function currentObjective(state) {
  if (state.lampLit) return "The lamp burns — the ship is coming home.";
  if (state.lampFilled) return "The lamp is full. Strike a match and light her.";
  if (state.chestOpen) return "Oil in hand — fill the great lamp.";
  if (state.hasKey) return "Key found — unlock Grandfather's sea-chest.";
  if (state.brineToldKey) return "The key hides under the logbook.";
  if (state.sawShip) return "A ship is in trouble out there. Ask Brine — he knows this tower.";
  return "Light the lamp before the storm takes the ship.";
}

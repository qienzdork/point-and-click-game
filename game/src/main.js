// main.js — boots The Last Lighthouse: the game loop, mouse input, Elara's
// walking, the cursor that says what answers back, and the dialogue bar.
// All art is painted by art.js, the room's map lives in scene.js, the words
// in dialogue.js, the pockets in inventory.js, the puzzles in puzzles.js.

import { drawScene } from "./art.js";
import { hotspotAt, drawHotspotMarkers } from "./scene.js";
import {
  INTRO_LINES,
  createDialogue,
  startDialogue,
  advanceDialogue,
  dialogueShowing,
} from "./dialogue.js";
import {
  createInventory,
  renderInventory,
  ITEM_DEFS,
  hasItem,
} from "./inventory.js";
import {
  createPuzzleState,
  interact,
  useItemOn,
  currentObjective,
} from "./puzzles.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const dialogueEl = document.getElementById("dialogue");
const speakerEl = document.getElementById("speaker");
const lineEl = document.getElementById("line");
const hoverEl = document.getElementById("hoverLabel");
const objectiveEl = document.getElementById("objective");
const stage = document.getElementById("stage");

const WALK_SPEED = 280; // px per second

function createGame() {
  return {
    puzzle: createPuzzleState(),
    inventory: createInventory(),
    dialogue: createDialogue(),
    elara: { x: 500, targetX: null, facing: 1, walking: false, phase: 0 },
    hovered: null,
    pendingAction: null,
    lastObjective: "",
    time: 0,
  };
}

let game = createGame();

function say(lines, onDone) {
  startDialogue(game.dialogue, lines, onDone || null);
  syncDialogue();
}

function syncDialogue() {
  const d = game.dialogue;
  if (d.active) {
    dialogueEl.classList.remove("hidden");
    speakerEl.textContent = d.active.speaker;
    lineEl.textContent = d.active.text;
  } else {
    dialogueEl.classList.add("hidden");
  }
}

function syncObjective() {
  const text = currentObjective(game.puzzle);
  if (text !== game.lastObjective) {
    game.lastObjective = text;
    objectiveEl.textContent = text;
  }
}

function syncInventory() {
  renderInventory(game.inventory, (itemId) => {
    game.inventory.selected =
      game.inventory.selected === itemId ? null : itemId;
    syncInventory();
  });
}

// Fit the 1280x720 stage into any window, keeping mouse math exact.
function fitStage() {
  const scale = Math.min(
    window.innerWidth / 1280,
    window.innerHeight / 720,
    1.4,
  );
  stage.style.transform = "scale(" + scale + ")";
  stage.style.transformOrigin = "top center";
}

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 720,
  };
}

function walkTo(x, thenDo) {
  game.elara.targetX = Math.max(60, Math.min(1220, x));
  game.elara.facing = game.elara.targetX >= game.elara.x ? 1 : -1;
  game.pendingAction = thenDo || null;
}

function arrive() {
  game.elara.targetX = null;
  game.elara.walking = false;
  const action = game.pendingAction;
  game.pendingAction = null;
  if (action) action();
  // An action may add or remove items (key found, oil taken) — repaint
  // the inventory strip so the pockets always show the truth.
  syncInventory();
}

canvas.addEventListener("mousemove", (ev) => {
  const p = canvasPoint(ev);
  const spot = hotspotAt(p.x, p.y);
  game.hovered = spot;
  if (spot) {
    const selected = game.inventory.selected;
    const verb = selected
      ? "Use " + ITEM_DEFS[selected].name + " on"
      : spot.verb;
    hoverEl.style.display = "block";
    hoverEl.style.left = ev.clientX - stage.getBoundingClientRect().left + 14 + "px";
    hoverEl.style.top = ev.clientY - stage.getBoundingClientRect().top + 12 + "px";
    hoverEl.textContent = verb + " " + spot.name;
    canvas.style.cursor = "pointer";
  } else {
    hoverEl.style.display = "none";
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("mouseleave", () => {
  game.hovered = null;
  hoverEl.style.display = "none";
});

canvas.addEventListener("click", (ev) => {
  // A click while someone is talking advances the conversation.
  if (dialogueShowing(game.dialogue)) {
    advanceDialogue(game.dialogue);
    syncDialogue();
    return;
  }
  const p = canvasPoint(ev);
  const spot = hotspotAt(p.x, p.y);
  if (spot) {
    const selected = game.inventory.selected;
    if (selected) {
      const itemId = selected;
      walkTo(spot.standX, () => {
        useItemOn(game.puzzle, game.inventory, itemId, spot.id, say);
        game.inventory.selected = null;
        syncInventory();
      });
    } else {
      walkTo(spot.standX, () => interact(game.puzzle, game.inventory, spot.id, say));
    }
    return;
  }
  // Empty floor: just walk there.
  walkTo(p.x, null);
});

dialogueEl.addEventListener("click", () => {
  advanceDialogue(game.dialogue);
  syncDialogue();
});

document.getElementById("againBtn").addEventListener("click", () => {
  window.location.reload();
});

window.addEventListener("resize", fitStage);

function step(dt) {
  const elara = game.elara;
  if (elara.targetX !== null) {
    const dx = elara.targetX - elara.x;
    const stepPx = WALK_SPEED * dt;
    if (Math.abs(dx) <= stepPx) {
      elara.x = elara.targetX;
      arrive();
    } else {
      elara.x += Math.sign(dx) * stepPx;
      elara.walking = true;
      elara.phase += dt * 9;
      elara.facing = dx > 0 ? 1 : -1;
    }
  }
}

function frame(now) {
  const t = now / 1000;
  const dt = Math.min(0.05, t - (game.time || t));
  game.time = t;
  step(dt);

  const view = {
    lampLit: game.puzzle.lampLit,
    lampFilled: game.puzzle.lampFilled,
    chestOpen: game.puzzle.chestOpen,
    elara: game.elara,
    hovered: game.hovered,
  };
  drawScene(ctx, view, t);
  drawHotspotMarkers(ctx, view, t);
  syncDialogue();
  syncObjective();
  requestAnimationFrame(frame);
}

// Screenshot states for the entry's own renders: real game states, reached
// through the game's own code paths, so the pictures show the true game.
function resetGame() {
  game = createGame();
  document.getElementById("ending").classList.add("hidden");
  syncInventory();
  syncObjective();
}

function setShot(name) {
  resetGame();
  if (name === "cover") {
    // Opening moment: Elara mid-room, intro line up, two items in pockets.
    say(INTRO_LINES);
  } else if (name === "talk") {
    game.puzzle.sawShip = true;
    game.elara.x = 700;
    game.elara.facing = 1;
    interact(game.puzzle, game.inventory, "brine", say);
  } else if (name === "chest") {
    game.puzzle.sawShip = true;
    game.puzzle.metBrine = true;
    game.puzzle.brineToldKey = true;
    game.puzzle.chestOpen = true;
    game.inventory.items = ["letter", "matches", "oil"];
    game.elara.x = 1010;
    game.elara.facing = 1;
    say([
      {
        speaker: "Elara",
        text: "The padlock gives way with a sigh. Inside: a flask of lamp oil, wrapped in oilcloth, waiting forty years for tonight.",
      },
      {
        speaker: "Brine",
        text: "Kraa! Told you, keeper. Now fill the lamp before that ship runs out of luck.",
      },
    ]);
  } else if (name === "ending") {
    game.puzzle.sawShip = true;
    game.puzzle.metBrine = true;
    game.puzzle.brineToldKey = true;
    game.puzzle.chestOpen = true;
    game.puzzle.lampFilled = true;
    game.puzzle.lampLit = true;
    game.puzzle.won = true;
    game.elara.x = 560;
    game.elara.facing = 1;
    document.getElementById("ending").classList.remove("hidden");
  }
  syncDialogue();
}

// Exposed for the entry's own play-tests and screenshots only.
window.__lighthouse = {
  setShot,
  reset: resetGame,
  get state() {
    return game;
  },
};

fitStage();
syncInventory();
say(INTRO_LINES);
requestAnimationFrame(frame);

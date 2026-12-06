// dialogue.js — every spoken line in The Last Lighthouse, and Brine's
// memory: the old gull remembers what Elara has done and changes what he
// says because of it. A line is { speaker, text }.

// Elara's opening line: shown the moment the game loads, so the cover
// screenshot carries a dialogue line.
export const INTRO_LINES = [
  {
    speaker: "Elara",
    text: "One last night. Light the lamp, guide her home — then the lighthouse goes dark forever.",
  },
];

export const LOOK_LINES = {
  telescope: [
    {
      speaker: "Elara",
      text: "The old brass telescope — my father's. Through it, the storm, the sea... and a little ship, fighting for her life out there.",
    },
  ],
  logbook: [
    {
      speaker: "Elara",
      text: "Forty years of keepers in this logbook. Storms, wrecks, rescues — every page smells of salt and lamp oil.",
    },
  ],
  lamp: [
    {
      speaker: "Elara",
      text: "The great lamp. Her wick is dry as bone. Without oil she is just pretty glass — and pretty glass saves no one.",
    },
  ],
  chest: [
    {
      speaker: "Elara",
      text: "Grandfather's sea-chest. Locked since the year he stopped sailing. Something sloshes inside when I shake it.",
    },
  ],
  brine: [
    {
      speaker: "Elara",
      text: "Brine, the gull who has lived on this sill longer than I have lived in this tower. He knows every secret of this lighthouse.",
    },
  ],
};

// Brine's memory: his reply depends on what the player has already done.
// He is the game's memory — talk to him again after each step and he knows.
export function brineLines(state) {
  if (state.lampLit) {
    return [
      { speaker: "Brine", text: "There she burns! Oh, keeper, you did it — the whole sea can see us now." },
      { speaker: "Brine", text: "The ship is turning. She is coming home, and it is your light that brings her." },
      { speaker: "Elara", text: "Then my last night was a good one. Thank you, old friend." },
      { speaker: "Brine", text: "Lighthouses never really go dark, keeper. They just move into the keepers." },
    ];
  }
  if (state.chestOpen) {
    return [
      { speaker: "Brine", text: "Ha! You opened the old chest. Your grandfather hid that oil for a night exactly like this one." },
      { speaker: "Brine", text: "Fill the lamp, strike a match, and let her shine. The ship will not wait for dawn." },
    ];
  }
  if (state.sawShip && state.brineToldKey) {
    return [
      { speaker: "Brine", text: "Still here? The key is under the logbook, keeper — I watched your grandfather hide it there myself." },
      { speaker: "Brine", text: "The chest holds the spare oil. Hurry. That ship is running out of sea." },
    ];
  }
  if (state.sawShip) {
    return [
      { speaker: "Brine", text: "You saw her too, then. A little ship, alone in a big storm — she needs our light, keeper." },
      { speaker: "Brine", text: "Your grandfather kept spare lamp oil in the sea-chest. The key? Under the logbook, where he always hid it." },
      { speaker: "Elara", text: "Under the logbook. Of course. Thank you, Brine." },
    ];
  }
  if (state.metBrine) {
    return [
      { speaker: "Brine", text: "Back again? Look through the telescope first, keeper. The sea is doing something tonight." },
      { speaker: "Brine", text: "I have watched this tower for thirty winters. When the glass shows a ship, you listen." },
    ];
  }
  return [
    { speaker: "Brine", text: "Kraa! Evening, keeper. Last night of the lighthouse, is it? The gulls are already gossiping." },
    { speaker: "Brine", text: "You have the look of a woman with a job to do. Look through the telescope — the sea is doing something tonight." },
    { speaker: "Elara", text: "You always know, don't you, Brine?" },
    { speaker: "Brine", text: "Thirty winters on this sill, keeper. I know everything. Almost." },
  ];
}

// Brine's idle quips when clicked with nothing new to say.
export const BRINE_QUIPS = [
  { speaker: "Brine", text: "Kraa. The wind smells of rain and old rope tonight." },
  { speaker: "Brine", text: "I once stole a whole herring from a fisherman. He never saw it coming. Neither did the herring." },
  { speaker: "Brine", text: "Your scarf is crooked, keeper. There. Now it is heroic again." },
];

// Lines for the puzzle beats, in puzzles.js's voice.
export const PUZZLE_LINES = {
  keyFound: [
    { speaker: "Elara", text: "Under the logbook — just as Brine said. A small brass key, green with age. It fits the sea-chest, surely." },
  ],
  chestUnlocked: [
    { speaker: "Elara", text: "The padlock gives way with a sigh. Inside: a flask of lamp oil, wrapped in oilcloth, waiting forty years for tonight." },
    { speaker: "Brine", text: "Kraa! Told you, keeper. Now fill the lamp before that ship runs out of luck." },
  ],
  chestLocked: [
    { speaker: "Elara", text: "Locked tight. The padlock is older than I am, and it is not impressed by me." },
  ],
  lampFilled: [
    { speaker: "Elara", text: "The oil glugs into the reservoir, dark and gold. The wick drinks it up. She is ready — she only needs a flame." },
  ],
  lampLit: [
    { speaker: "Elara", text: "The match catches — and the great lamp wakes. Light pours out over the storm like sunrise arriving early." },
  ],
  lampDry: [
    { speaker: "Elara", text: "The match flares and dies. The wick is dry — she needs oil first, or the flame has nothing to hold." },
  ],
  lampAlreadyLit: [
    { speaker: "Elara", text: "She is burning bright, sweeping the storm. My work tonight is done — now I watch, and I hope." },
  ],
  noKeyYet: [
    { speaker: "Elara", text: "Something glints beneath the logbook... but I don't know what I'm looking for yet. Brine might." },
  ],
  wrongUse: [
    { speaker: "Elara", text: "No — that won't help here. The lighthouse wants the right thing, in the right place, at the right time." },
  ],
  letterToBrine: [
    { speaker: "Brine", text: "A letter? From the Lighthouse Board? Kraa — 'decommissioned', it says. Bureaucrats. They never stood a watch in a storm." },
    { speaker: "Elara", text: "One last night, Brine. Then they take the lamp. Tonight, she burns." },
  ],
};

// A tiny dialogue queue: show lines one at a time, advance on click.
export function createDialogue() {
  return { queue: [], active: null, onDone: null };
}

export function startDialogue(dialogue, lines, onDone) {
  dialogue.queue = lines.slice();
  dialogue.onDone = onDone || null;
  advanceDialogue(dialogue);
}

export function advanceDialogue(dialogue) {
  if (dialogue.queue.length > 0) {
    dialogue.active = dialogue.queue.shift();
    return true;
  }
  dialogue.active = null;
  const done = dialogue.onDone;
  dialogue.onDone = null;
  if (done) done();
  return false;
}

export function dialogueShowing(dialogue) {
  return dialogue.active !== null;
}

// scene.js — the lamp room's hotspots: where they are, what they are called,
// and how they answer the cursor. The painted scene lives in art.js; this
// file is the room's interactive map.

// Hotspot hit areas are in canvas coordinates (1280 x 720).
export const HOTSPOTS = [
  {
    id: "telescope",
    name: "Brass Telescope",
    verb: "Look through",
    x: 120, y: 380, w: 190, h: 130,
    standX: 300,
    label: "Telescope",
  },
  {
    id: "logbook",
    name: "Keeper's Logbook",
    verb: "Read",
    x: 380, y: 440, w: 180, h: 80,
    standX: 470,
    label: "Logbook",
  },
  {
    id: "lamp",
    name: "The Great Lamp",
    verb: "Tend the lamp",
    x: 560, y: 170, w: 160, h: 300,
    standX: 560,
    label: "Great Lamp",
  },
  {
    id: "chest",
    name: "Locked Sea-Chest",
    verb: "Open",
    x: 1000, y: 440, w: 175, h: 120,
    standX: 1010,
    label: "Sea-Chest",
  },
  {
    id: "brine",
    name: "Brine the Gull",
    verb: "Talk to",
    x: 720, y: 360, w: 100, h: 80,
    standX: 700,
    label: "Brine",
  },
];

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) || null;
}

// Small brass nameplates under each hotspot, so the room reads as usable
// even before the player hovers anything.
export function drawHotspotMarkers(ctx, state, time) {
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const pulse = 0.55 + Math.sin(time * 2 + spot.x) * 0.2;
    // Glinting marker dot.
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "#ffd97a";
    ctx.beginPath();
    ctx.arc(cx, spot.y - 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = pulse * 0.4;
    ctx.beginPath();
    ctx.arc(cx, spot.y - 14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Engraved nameplate.
    const labelY = spot.y + spot.h + 18;
    ctx.font = "italic 13px Georgia, serif";
    const tw = ctx.measureText(spot.label).width;
    ctx.fillStyle = "rgba(10, 12, 26, 0.72)";
    ctx.fillRect(cx - tw / 2 - 8, labelY - 11, tw + 16, 18);
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - tw / 2 - 8, labelY - 11, tw + 16, 18);
    ctx.fillStyle = "#f4d98c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(spot.label, cx, labelY - 1);
  }

  // Hovered hotspot gets a bright outline.
  if (state.hovered) {
    const spot = state.hovered;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 217, 122, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
    ctx.restore();
  }
}

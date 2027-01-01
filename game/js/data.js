// Auction halls, rival bidders and drills: the breadth the footer counts.
export const HALLS = [
  { name: "GAVELHALL", city: "TRONDHEIM", wood: "#5a3a22", felt: "#173a5e" },
  { name: "LEDGERLODGE", city: "TROMSØ", wood: "#4c3220", felt: "#123c34" },
  { name: "HAMMERHOUSE", city: "BERGEN", wood: "#63452a", felt: "#3d1f3f" },
  { name: "PADDLE & PINE", city: "ÅLESUND", wood: "#553a24", felt: "#173a5e" },
  { name: "THE LONG ROOM", city: "OSLO", wood: "#4a2f1c", felt: "#40231a" },
  { name: "BIDDER'S BARN", city: "HAMAR", wood: "#5f4026", felt: "#14383c" },
  { name: "CARVED ICE CLUB", city: "RØROS", wood: "#513521", felt: "#1c2f52" },
  { name: "LAST LOT LODGE", city: "LILLEHAMMER", wood: "#5a3a22", felt: "#33241a" },
];
export const BIDDERS = [
  { name: "VOSS", style: "pays for blood", nerve: 0.86, colour: "#c8a02c" },
  { name: "BRANDT", style: "never overpays", nerve: 0.45, colour: "#7a4a9e" },
  { name: "HOLT", style: "steal artist", nerve: 0.58, colour: "#2c7a5e" },
  { name: "MARIN", style: "lane lover", nerve: 0.74, colour: "#b04a6e" },
  { name: "KOVAC", style: "bluffs early", nerve: 0.66, colour: "#3a6ea5" },
  { name: "SABLE", style: "endgame shark", nerve: 0.92, colour: "#8c2f39" },
  { name: "TUNN", style: "guard wall", nerve: 0.52, colour: "#5e7a2c" },
  { name: "ORE", style: "hammer or bust", nerve: 0.8, colour: "#a55a2c" },
];
export const DRILLS = [
  "Lane carry ladder", "Raise-or-pass reads", "Steal the lot", "Guard the gold",
  "Freeze on the ledger", "Takeout through traffic", "Sweep delta timing",
  "Hammer price table", "Bluff bid defence", "Last-stone arithmetic",
  "Lane edge curl", "Profit-point draws",
];
export const SHOT_CALLS = [
  { name: "DRAW", pct: 77 }, { name: "GUARD", pct: 82 },
  { name: "TAKEOUT", pct: 81 }, { name: "FREEZE", pct: 69 },
];
export const ENDS = 10, STONES_PER_END = 16;
export const breadthLine = () =>
  `${ENDS} ENDS · ${STONES_PER_END} STONES · ${HALLS.length} HALLS · ${BIDDERS.length} BIDDERS · ${DRILLS.length} DRILLS`;

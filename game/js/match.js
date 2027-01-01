// Match flow: auction each end, throw with weight, sweep to bend the line,
// the paid price stays carved in the ice as the golden ledger lane.
import { HALLS, ENDS } from "./data.js";
import { SHEET, makeStone, stepStone, collide, ringScore } from "./ice-physics.js";
import { openLot, raise, passLot, dilemmaBranches, settleEnd } from "./auction-house.js";
import { rivalForEnd, rivalBidDecision, rivalShotCall } from "./rival-bidders.js";
import { paintHall, paintIce, paintStone, paintTrail, paintSweeper } from "./crowd-hall.js";
import { paintTitleBar, paintLotCard, paintShotCalls, paintMeters, paintLedgerGrid, text } from "./broadcast-render.js";

const W = 1280, H = 480;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function baseState(end, scoreYou, scoreRival, ledger) {
  const rival = rivalForEnd(end);
  return { end, scoreYou, scoreRival, ledger, rival, hall: HALLS[(end - 1) % HALLS.length],
           lot: openLot(end, scoreYou, scoreRival, rival), stones: [], weight: 0.78,
           sweepMeter: 0.86, sweepDelta: "", laneDelta: "", activeCall: "TAKEOUT",
           phase: "auction", thrown: 0 };
}
const LEDGER_8 = [
  { score: "2·0", price: 1 }, { score: "0·2", price: 2 }, { score: "1·0", price: 1 },
  { score: "0·1", price: 1 }, { score: "2·0", price: 2 }, { score: "0·2", price: 3 },
  { score: "1·0", price: 1 }, { score: "0·1", price: 2 }, null, null,
];
function houseStones(list) {
  return list.map(([team, dx, dy]) => makeStone(team, SHEET.houseX + dx, SHEET.houseY + dy));
}
function sceneCover() {
  const s = baseState(9, 6, 3, LEDGER_8);
  raise(s.lot, "you", 2); raise(s.lot, "rival", 3);
  s.stones = houseStones([
    ["rival", -6, -4], ["you", 34, 26], ["rival", -52, 44], ["you", 78, -58],
    ["rival", 96, 62], ["you", -104, -70], ["rival", 122, -18], ["you", -128, 30],
    ["rival", 58, 104], ["you", -66, 108], ["rival", -142, -104],
  ]);
  s.stones.push(makeStone("you", 300, 118), makeStone("rival", 392, 330),
                makeStone("you", 520, 96), makeStone("rival", 610, 356));
  const live = makeStone("you", 648, 248); live.moving = false; live.vx = 2.4; // frozen mid-flight for the broadcast frame
  for (let i = 0; i < 46; i++) live.trail.push({ x: 300 + i * 7.6, y: 282 - i * 0.75 + Math.sin(i / 6) * 4, lane: i > 18 });
  s.stones.push(live); s.live = live;
  s.sweepDelta = "SWEEP +0.2m CARRY · 23cm STRAIGHTER";
  s.laneDelta = "LEDGER LANE +1.2m AT PRICE 3";
  s.banner = "HURRY HARD!";
  return s;
}
function sceneSweep() {
  const s = sceneCover();
  s.end = 7; s.scoreYou = 5; s.scoreRival = 5; s.activeCall = "DRAW";
  s.lot = openLot(7, 5, 5, s.rival); raise(s.lot, "you", 3); raise(s.lot, "rival", 2);
  passLot(s.lot, "rival");
  s.banner = "RIDE THE LANE!";
  s.sweepDelta = "SWEEP +0.2m CARRY · −58% CURL";
  s.laneDelta = "YOU PAID 3 · LANE CARRY +1.2m";
  return s;
}
function sceneAuction() {
  const s = baseState(10, 6, 6, [...LEDGER_8.slice(0, 8), { score: "1·0", price: 3 }, null]);
  raise(s.lot, "you", 3); raise(s.lot, "rival", 4);
  s.stones = houseStones([
    ["you", -20, 10], ["rival", 44, -34], ["you", -84, -52], ["rival", 92, 48],
    ["you", 118, -84], ["rival", -120, 66], ["you", 60, 108], ["rival", -58, 116],
  ]);
  s.stones.push(makeStone("you", 330, 150), makeStone("rival", 470, 322), makeStone("you", 580, 120));
  s.banner = "FINAL LOT — RAISE OR BLEED";
  s.activeCall = "DRAW"; s.sweepDelta = "PRICE 4 CARVES LANE +1.6m";
  s.laneDelta = "EVERY POINT PAID RIDES THE ICE";
  return s;
}
function sceneFinal() {
  const s = sceneAuction();
  s.scoreYou = 7; s.scoreRival = 6; s.banner = "SOLD — LAST STONE RIDES GOLD";
  s.sweepDelta = "SWEEP +0.2m · LANE +1.6m CARRY";
  s.laneDelta = "PROFIT POINT: SCORE 5 OR BLEED 4";
  s.activeCall = "TAKEOUT";
  return s;
}
const SCENES = { cover: sceneCover, sweep: sceneSweep, auction: sceneAuction, final: sceneFinal };
let state = (SCENES[new URLSearchParams(location.search).get("scene")] || sceneCover)();
let sweeping = false, aiming = true;

function draw() {
  paintHall(ctx, state.hall, W, H);
  paintIce(ctx, state.lot.bidRival || state.lot.bidYou,
           `LEDGER LANE +${((state.lot.bidRival || state.lot.bidYou) * 0.4).toFixed(1)}m CARRY`);
  for (const st of state.stones) paintTrail(ctx, st);
  // stones still to throw, racked along the top boards
  text(ctx, "YOU", 92, 114, 17, "#b3273a");
  for (let i = 0; i < 6; i++) paintStone(ctx, { team: "you", x: 176 + i * 34, y: 108, r: 13, trail: [] });
  text(ctx, state.rival.name, 92, 144, 15, "#8c6a10");
  for (let i = 0; i < 6; i++) paintStone(ctx, { team: "rival", x: 176 + i * 34, y: 138, r: 13, trail: [] });
  for (const st of state.stones) paintStone(ctx, st);
  if (state.live) {
    // pair flanking the live stone's line, brushes on the ice ahead of it,
    // clear of banner, delta pill and meters
    paintSweeper(ctx, state.live.x - 118, state.live.y - 44, "#b3273a", 40);
    paintSweeper(ctx, state.live.x - 84, state.live.y + 48, "#1d4e89", -34);
  }
  if (state.banner) {
    // banner rides the empty ice ABOVE the lane, left-aligned, auto-fit —
    // it never crosses the carved lane or the sweepers, so the law stays
    // readable in every frame; a soft cream halo lifts it off the ice
    let size = 34;
    ctx.textAlign = "left";
    do { ctx.font = `900 ${size}px Georgia,serif`; size -= 1; }
    while (ctx.measureText(state.banner).width > 452 && size > 20);
    ctx.save();
    ctx.shadowColor = "rgba(247,239,219,0.95)"; ctx.shadowBlur = 9;
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(247,239,219,0.88)";
    ctx.strokeText(state.banner, 98, 190);
    ctx.shadowBlur = 0; ctx.fillStyle = "#a31f31";
    ctx.fillText(state.banner, 98, 190);
    ctx.restore();
    ctx.fillStyle = "#c8a02c"; ctx.fillRect(100, 198, 120, 3.4);
  }
  paintMeters(ctx, state);
  paintTitleBar(ctx, state, W);
  paintLotCard(ctx, state, dilemmaBranches(state.lot));
  paintShotCalls(ctx, state.activeCall);
  paintLedgerGrid(ctx, state, W, H);
}
function tick() {
  let anyMoving = false;
  for (const st of state.stones) {
    if (st.moving) { anyMoving = true; stepStone(st, 1 / 60, sweeping, state.lot.sold ? state.lot.sold.price : state.lot.bidRival); }
  }
  for (let i = 0; i < state.stones.length; i++)
    for (let j = i + 1; j < state.stones.length; j++) collide(state.stones[i], state.stones[j]);
  draw();
  requestAnimationFrame(tick);
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "2" || k === "3" || k === "4") {
    raise(state.lot, "you", Number(k));
    const d = rivalBidDecision(state.lot);
    if (d.action === "raise") raise(state.lot, "rival", d.amount); else passLot(state.lot, "rival");
  }
  if (k === "p") passLot(state.lot, "you");
  if (k === "s" || k === "d") sweeping = true;
  if (k === " " && aiming) {
    const st = makeStone("you", 190, SHEET.houseY);
    st.vx = 2 + state.weight * 2.6; st.vy = -0.12; st.moving = true;
    state.stones.push(st); state.live = st; state.thrown++;
  }
  if (k === "n" && state.end < ENDS) {
    const r = ringScore(state.stones);
    const net = settleEnd(state.lot, r.points, r.team);
    state.ledger[state.end - 1] = { score: `${r.team === "you" ? r.points : 0}·${r.team === "rival" ? r.points : 0}`,
                                    price: state.lot.sold ? state.lot.sold.price : 0 };
    state = baseState(state.end + 1, state.scoreYou + net.you, state.scoreRival + net.rival, state.ledger);
  }
});
addEventListener("keyup", (e) => { if ("sd".includes(e.key.toLowerCase())) sweeping = false; });
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  state.weight = Math.min(1, Math.max(0.1, (e.clientX - r.left) / r.width));
});
draw(); requestAnimationFrame(tick);

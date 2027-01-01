// Broadcast HUD: title bar, auction lot card with two priced branches,
// shot calls, meters, per-end ledger grid and breadth footer.
import { SHOT_CALLS, breadthLine } from "./data.js";

const DISPLAY = "900 %spx Georgia,'Times New Roman',serif";
const SANS = "800 %spx 'Segoe UI',Arial,sans-serif";
function text(ctx, s, x, y, size, colour, align = "left", font = DISPLAY) {
  ctx.font = font.replace("%s", size); ctx.fillStyle = colour; ctx.textAlign = align;
  ctx.fillText(s, x, y);
}
export function paintTitleBar(ctx, state, W) {
  const g = ctx.createLinearGradient(0, 0, 0, 52);
  g.addColorStop(0, "#1d3a5c"); g.addColorStop(1, "#0d2038");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 52);
  for (let i = 0; i < 260; i++) { // brushed navy grain
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.10)";
    ctx.fillRect((i * 173) % W, (i * 29) % 50, 34 + (i % 5) * 16, 1.6);
  }
  ctx.fillStyle = "#c8a02c"; ctx.fillRect(0, 50, W, 3);
  ctx.fillStyle = "rgba(255,226,150,0.85)"; ctx.fillRect(0, 49, W, 1);
  text(ctx, "SOLD TO THE HAMMER", 16, 38, 33, "#f6ecd4");
  text(ctx, `${state.hall.name} · ${state.hall.city}`, 560, 36, 22, "#e8c860", "center");
  text(ctx, `END ${state.end}/10  YOU ${state.scoreYou} — ${state.scoreRival} ${state.rival.name}`,
       W - 16, 38, 29, "#ffffff", "right");
}
export function paintLotCard(ctx, state, branches) {
  const x = 972, y = 58, w = 296, h = 356;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, "#fbf4e0"); paper.addColorStop(0.55, "#f4ead2"); paper.addColorStop(1, "#e9dcbc");
  ctx.fillStyle = paper; roundRect(ctx, x, y, w, h, 12); ctx.fill(); ctx.restore();
  ctx.save(); roundRect(ctx, x, y, w, h, 12); ctx.clip();
  for (let i = 0; i < 700; i++) { // paper fibre
    ctx.fillStyle = i % 3 ? "rgba(160,130,80,0.10)" : "rgba(255,255,255,0.35)";
    ctx.fillRect(x + ((i * 131) % w), y + ((i * 197) % h), 5, 1.3);
  }
  ctx.restore();
  ctx.strokeStyle = "#10263e"; ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.strokeStyle = "rgba(200,160,44,0.9)"; ctx.lineWidth = 1.6;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 9); ctx.stroke();
  ctx.fillStyle = "#10263e"; roundRect(ctx, x, y, w, 40, 12); ctx.fill();
  ctx.fillRect(x, y + 28, w, 12);
  text(ctx, `HAMMER LOT · END ${state.end}`, x + w / 2, y + 29, 23, "#e8c860", "center");
  text(ctx, `YOU BID ${state.lot.bidYou}`, x + 16, y + 82, 40, "#b3273a");
  text(ctx, `${state.rival.name} BID ${state.lot.bidRival}`, x + 16, y + 124, 40, "#8c6a10");
  text(ctx, "LAST STONE", x + 16, y + 162, 30, "#10263e");
  text(ctx, `= −${state.lot.bidRival} PTS`, x + 16, y + 202, 44, "#10263e");
  // two priced branches
  branch(ctx, x + 12, y + 214, w - 24, branches.raise, "#b3273a");
  branch(ctx, x + 12, y + 272, w - 24, branches.pass, "#1d5e46");
}
function branch(ctx, x, y, w, b, colour) {
  ctx.save(); ctx.shadowColor = "rgba(60,40,10,0.30)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  const bg = ctx.createLinearGradient(x, y, x, y + 52);
  bg.addColorStop(0, "#fffef8"); bg.addColorStop(1, "#f3e9d2");
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, 52, 8); ctx.fill(); ctx.restore();
  ctx.strokeStyle = colour; ctx.lineWidth = 2.5; roundRect(ctx, x, y, w, 52, 8); ctx.stroke();
  ctx.fillStyle = colour; ctx.fillRect(x, y + 8, 5, 36);
  text(ctx, b.label, x + 14, y + 24, 19, colour);
  text(ctx, `${b.pct}%`, x + w - 10, y + 24, 19, colour, "right");
  text(ctx, b.detail, x + 14, y + 45, 14.5, "#26384c", "left", SANS);
}
export function paintShotCalls(ctx, active) {
  SHOT_CALLS.forEach((c, i) => {
    const x = 250 + i * 176, y = 404, w = 168;
    const on = c.name === active;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 7; ctx.shadowOffsetY = 3;
    const cg = ctx.createLinearGradient(x, y, x, y + 30);
    if (on) { cg.addColorStop(0, "#f0d070"); cg.addColorStop(0.55, "#c8a02c"); cg.addColorStop(1, "#96760f"); }
    else { cg.addColorStop(0, "#fffaf0"); cg.addColorStop(1, "#e6d9ba"); }
    ctx.fillStyle = cg; roundRect(ctx, x, y, w, 30, 8); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "#10263e"; ctx.lineWidth = 2; roundRect(ctx, x, y, w, 30, 8); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)"; roundRect(ctx, x + 3, y + 2.5, w - 6, 9, 5); ctx.fill();
    text(ctx, `${c.name} ${c.pct}%`, x + w / 2, y + 22, 19, on ? "#10263e" : "#26384c", "center", SANS);
  });
}
export function paintMeters(ctx, state) {
  const x = 92, y = 326;
  text(ctx, "WEIGHT", x, y + 16, 19, "#10263e");
  meter(ctx, x + 96, y, 170, state.weight, "#b3273a");
  text(ctx, "SWEEP", x, y + 46, 19, "#10263e");
  meter(ctx, x + 96, y + 30, 170, state.sweepMeter, "#1d4e89");
  if (state.sweepDelta) {
    // delta pill stacked under the rack, clear of sweepers and lane label
    ctx.fillStyle = "rgba(13,32,54,0.86)"; roundRect(ctx, 92, 262, 352, 56, 9); ctx.fill();
    ctx.strokeStyle = "#c8a02c"; ctx.lineWidth = 2; roundRect(ctx, 92, 262, 352, 56, 9); ctx.stroke();
    ctx.fillStyle = "rgba(255,217,104,0.9)"; ctx.fillRect(104, 262, 328, 2.4);
    let ps = 20;
    do { ctx.font = `900 ${ps}px Georgia,serif`; ps -= 0.5; }
    while (ctx.measureText(state.sweepDelta).width > 322 && ps > 14);
    text(ctx, state.sweepDelta, 106, 288, ps + 0.5, "#ffd968");
    text(ctx, state.laneDelta || "", 106, 311, 18, "#ffffff", "left", SANS);
  }
}
function meter(ctx, x, y, w, frac, colour) {
  ctx.fillStyle = "rgba(16,38,62,0.28)"; roundRect(ctx, x, y, w, 18, 9); ctx.fill();
  ctx.save(); roundRect(ctx, x, y, w, 18, 9); ctx.clip();
  const mg = ctx.createLinearGradient(x, y, x, y + 18);
  mg.addColorStop(0, colour); mg.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = colour; ctx.fillRect(x, y, w * Math.max(0.04, frac), 18);
  ctx.fillStyle = mg; ctx.fillRect(x, y, w * Math.max(0.04, frac), 18);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(x, y + 2, w * Math.max(0.04, frac), 5);
  ctx.fillStyle = "rgba(247,239,219,0.45)";
  for (let i = 1; i < 10; i++) ctx.fillRect(x + (w / 10) * i - 1, y + 2, 2, 14);
  ctx.restore();
  ctx.strokeStyle = "rgba(16,38,62,0.55)"; ctx.lineWidth = 1.6; roundRect(ctx, x, y, w, 18, 9); ctx.stroke();
}
export function paintLedgerGrid(ctx, state, W, H) {
  const y = H - 44;
  ctx.fillStyle = "#0d2038"; ctx.fillRect(0, y, W, 44);
  ctx.fillStyle = "#c8a02c"; ctx.fillRect(0, y, W, 3);
  text(ctx, "ENDS", 12, y + 30, 20, "#ff9a8a");
  state.ledger.forEach((e, i) => {
    const x = 84 + i * 62;
    const live = i + 1 === state.end;
    ctx.fillStyle = live ? "#c8a02c" : "#1d3a5c";
    roundRect(ctx, x, y + 5, 56, 34, 6); ctx.fill();
    if (e) {
      text(ctx, e.score, x + 28, y + 24, 18, "#ffffff", "center", SANS);
      text(ctx, `−${e.price}`, x + 28, y + 38, 14, "#ffd968", "center", SANS);
    } else text(ctx, `${i + 1}`, x + 28, y + 30, 19, live ? "#10263e" : "#9db8d2", "center");
  });
  text(ctx, breadthLine(), W - 14, y + 30, 20, "#e8c860", "right");
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { text, roundRect };

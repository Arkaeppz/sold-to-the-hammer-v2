// Painted club hall, second pass: layered brush-stroke shading everywhere —
// crowd with depth rows and varied faces, sweepers with folded shaded kit,
// house rings painted into pebbled ice, granite stones with real handles.
// Every surface gets grain, a light side and a shadow side; nothing flat.
import { SHEET, laneHalfWidth } from "./ice-physics.js";

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// short painterly dabs inside the current clip: light dabs high, dark low
function brushDabs(ctx, r, x, y, w, h, light, dark, n = 26) {
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const dx = x + r() * w, dy = y + r() * h, len = 5 + r() * 13;
    ctx.strokeStyle = dy < y + h * 0.45 ? light : dark;
    ctx.lineWidth = 1.6 + r() * 2.6;
    ctx.beginPath(); ctx.moveTo(dx, dy);
    ctx.lineTo(dx + len, dy + (r() - 0.5) * 4); ctx.stroke();
  }
}
function shade(hex, f) { // f<1 darker, f>1 lighter
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paintHall(ctx, hall, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#2a1a10"); g.addColorStop(0.5, hall.wood); g.addColorStop(1, "#1c0f04");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(42);
  for (let y = 0; y < H; y += 26) {
    ctx.fillStyle = `rgba(${40 + r() * 50},${22 + r() * 30},10,0.35)`;
    ctx.fillRect(0, y, W, 24);
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0, y + 24, W, 2);
    ctx.fillStyle = "rgba(255,210,150,0.10)"; ctx.fillRect(0, y, W, 2);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(20,10,4,${0.12 + r() * 0.2})`; ctx.lineWidth = 1;
      const gy = y + 3 + r() * 18; ctx.beginPath();
      ctx.moveTo(r() * W, gy); ctx.lineTo(r() * W, gy + (r() - 0.5) * 3); ctx.stroke();
    }
  }
  // crowd banks own their margins; back rows darker and smaller (depth)
  paintCrowdBank(ctx, 4, 56, 958, 0);
  paintSideCrowd(ctx);
  paintCrowdBank(ctx, 4, 384, 958, 1);
  const bunt = ["#b3273a", "#e8c860", "#1d4e89", "#f4ecd8"];
  for (let i = 0; i < 34; i++) {
    const bx = 16 + i * 28, by = 54 + Math.sin(i / 5.2) * 3;
    ctx.fillStyle = shade(bunt[i % 4], 0.82);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 18, by); ctx.lineTo(bx + 9, by + 13);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 9, by); ctx.lineTo(bx + 9, by + 13);
    ctx.closePath(); ctx.fill();
  }
  for (const lx of [250, 520, 790]) {
    const glow = ctx.createRadialGradient(lx, 92, 4, lx, 92, 130);
    glow.addColorStop(0, "rgba(255,214,140,0.40)"); glow.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, 92, 130, 0, 7); ctx.fill();
    ctx.strokeStyle = "#1a0f06"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 52); ctx.lineTo(lx, 74); ctx.stroke();
    const shadeG = ctx.createLinearGradient(lx - 24, 74, lx + 24, 90);
    shadeG.addColorStop(0, "#2a5a8c"); shadeG.addColorStop(0.5, "#173a5e"); shadeG.addColorStop(1, "#0c223c");
    ctx.fillStyle = shadeG; ctx.beginPath();
    ctx.moveTo(lx - 24, 90); ctx.lineTo(lx + 24, 90); ctx.lineTo(lx + 11, 74); ctx.lineTo(lx - 11, 74);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe2a0"; ctx.beginPath(); ctx.ellipse(lx, 91, 22, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.ellipse(lx - 6, 90, 8, 2.4, 0, 0, 7); ctx.fill();
  }
}
const COATS = ["#7a2e35", "#274b73", "#2c5e46", "#8c6a2c", "#4a3566", "#93502c", "#33555e", "#6e2c4a", "#a03c28", "#20504a", "#5e4632", "#31456e"];
const SKINS = ["#e8b98d", "#c98d5e", "#8a5a3c", "#f2cfa8", "#d9a06b", "#6e4630"];
const HAIR = ["#2a1a10", "#4a2e16", "#7a5a30", "#b8b0a4", "#181008", "#8c4a20"];
// One spectator, painted: gradient coat with brush dabs and fold shadow,
// shaded face (cheek light, jaw shadow), varied hair/beard/glasses/scarf.
// dim<1 pushes the figure into a back row.
function spectator(ctx, r, x, y, s, dim = 1) {
  const coat = shade(COATS[(r() * COATS.length) | 0], dim);
  const skin = shade(SKINS[(r() * SKINS.length) | 0], 0.72 + dim * 0.28);
  // contact shadow on the bench
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(x, y + 17 * s, 13 * s, 4 * s, 0, 0, 7); ctx.fill();
  // coat: shoulders lit from above-left, brush dabs, centre fold
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y + 10 * s, 12.5 * s, 9.5 * s, 0, 0, 7); ctx.clip();
  const cg = ctx.createLinearGradient(x - 12 * s, y, x + 12 * s, y + 20 * s);
  cg.addColorStop(0, shade(coat, 1.35)); cg.addColorStop(0.55, coat); cg.addColorStop(1, shade(coat, 0.55));
  ctx.fillStyle = cg; ctx.fillRect(x - 14 * s, y - 2 * s, 28 * s, 24 * s);
  brushDabs(ctx, r, x - 12 * s, y + 2 * s, 24 * s, 16 * s,
            "rgba(255,255,255,0.16)", "rgba(0,0,0,0.22)", 14);
  ctx.fillStyle = "rgba(0,0,0,0.30)"; ctx.fillRect(x - 0.8 * s, y + 6 * s, 1.6 * s, 13 * s);
  ctx.restore();
  if (r() > 0.5) { // striped scarf with hanging tail
    const sc = shade(COATS[(r() * COATS.length) | 0], dim);
    ctx.fillStyle = sc; ctx.fillRect(x - 6.5 * s, y + 4.2 * s, 13 * s, 3.6 * s);
    ctx.fillStyle = "rgba(246,236,212,0.85)";
    ctx.fillRect(x - 6.5 * s, y + 5.6 * s, 13 * s, 1.3 * s);
    ctx.fillStyle = sc; ctx.fillRect(x + 2.5 * s, y + 7.5 * s, 3.6 * s, 8 * s);
  }
  // face: base, cheek light, jaw shadow, nose hint
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y, 6.8 * s, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,240,220,0.35)";
  ctx.beginPath(); ctx.ellipse(x - 2.4 * s, y - 1.6 * s, 3.2 * s, 4 * s, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(90,50,25,0.30)";
  ctx.beginPath(); ctx.arc(x + 1 * s, y + 3.4 * s, 5.4 * s, 0.25, Math.PI - 0.25); ctx.fill();
  if (dim > 0.8) { // front rows get eyes; back rows stay painterly masses
    ctx.fillStyle = "rgba(30,18,10,0.85)";
    ctx.beginPath(); ctx.arc(x - 2.3 * s, y - 0.4 * s, 0.85 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 2.3 * s, y - 0.4 * s, 0.85 * s, 0, 7); ctx.fill();
  }
  const style = r();
  if (style > 0.66) { // flat cap / bobble hat, shaded with peak shadow
    const hc = shade(COATS[(r() * COATS.length) | 0], dim);
    ctx.fillStyle = hc;
    ctx.beginPath(); ctx.arc(x, y - 2.6 * s, 7 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath(); ctx.arc(x - 2 * s, y - 4.4 * s, 4.4 * s, Math.PI, Math.PI * 1.7); ctx.fill();
    ctx.fillStyle = shade(hc, 0.7); ctx.fillRect(x - 8.5 * s, y - 3.4 * s, 17 * s, 2.6 * s);
    if (style > 0.88) { ctx.fillStyle = "#f4ecd8"; ctx.beginPath(); ctx.arc(x, y - 9.8 * s, 2.7 * s, 0, 7); ctx.fill(); }
  } else { // hair mass with a lit sweep, sometimes a beard
    const hc = shade(HAIR[(r() * HAIR.length) | 0], 0.7 + dim * 0.3);
    ctx.fillStyle = hc;
    ctx.beginPath(); ctx.arc(x, y - 2.2 * s, 6.9 * s, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
    ctx.strokeStyle = "rgba(255,230,200,0.35)"; ctx.lineWidth = 1.6 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y - 2.6 * s, 5.6 * s, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
    if (r() > 0.62) {
      ctx.fillStyle = hc;
      ctx.beginPath(); ctx.arc(x, y + 3.6 * s, 5.2 * s, 0.15, Math.PI - 0.15); ctx.fill();
    }
  }
  if (r() > 0.86) { // glasses glint
    ctx.strokeStyle = "rgba(20,14,8,0.8)"; ctx.lineWidth = 1.1 * s;
    ctx.beginPath(); ctx.arc(x - 2.4 * s, y - 0.3 * s, 2.2 * s, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 2.4 * s, y - 0.3 * s, 2.2 * s, 0, 7); ctx.stroke();
  }
  const act = r();
  if (act > 0.8) { // raised arm, shaded sleeve + hand
    ctx.strokeStyle = shade(coat, 0.85); ctx.lineWidth = 4.6 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 9 * s, y + 8 * s); ctx.lineTo(x + 15 * s, y - 7 * s); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.moveTo(x + 8 * s, y + 7 * s); ctx.lineTo(x + 14 * s, y - 7 * s); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x + 15.5 * s, y - 8.5 * s, 3 * s, 0, 7); ctx.fill();
  } else if (act > 0.62) { // programme with printed lines
    ctx.save(); ctx.translate(x + 11 * s, y + 2 * s); ctx.rotate(-0.25);
    ctx.fillStyle = "#f4ecd8"; ctx.fillRect(-1, -8 * s, 7.5 * s, 11 * s);
    ctx.fillStyle = "rgba(16,38,62,0.55)";
    for (let i = 0; i < 3; i++) ctx.fillRect(0.4, (-5.4 + i * 3) * s, 5.4 * s, 1.1 * s);
    ctx.restore();
  }
}
function paintCrowdBank(ctx, x, y, w, flip) {
  const r = rng(flip ? 777 : 333);
  // tiered stands: dark backboard, bench shadow, wooden rail with highlight
  const bg = ctx.createLinearGradient(0, y - 4, 0, y + 36);
  bg.addColorStop(0, "rgba(10,5,2,0.78)"); bg.addColorStop(1, "rgba(46,26,12,0.78)");
  ctx.fillStyle = bg; ctx.fillRect(x - 4, y - 3, w + 8, flip ? 22 : 36);
  if (!flip) { // back row first: smaller, darker, higher — real depth
    for (let cx = x + 10; cx < x + w - 6; cx += 21)
      spectator(ctx, r, cx + (r() - 0.5) * 5, y + 6.5 + (r() - 0.5) * 2, 0.78, 0.58);
    ctx.fillStyle = "rgba(0,0,0,0.30)"; ctx.fillRect(x - 4, y + 15, w + 8, 5);
  }
  for (let cx = x + 13; cx < x + w - 8; cx += 26)
    spectator(ctx, r, cx + (r() - 0.5) * 6, y + (flip ? 9 : 21) + (r() - 0.5) * 3, flip ? 0.92 : 1.02, 1);
  ctx.fillStyle = "#8a5a2c"; ctx.fillRect(x - 4, y + (flip ? 17 : 32), w + 8, 4);
  ctx.fillStyle = "#e8c860"; ctx.fillRect(x - 4, y + (flip ? 17 : 32), w + 8, 1.6);
}
function paintSideCrowd(ctx) {
  const r = rng(5150);
  const bg = ctx.createLinearGradient(0, 88, 76, 88);
  bg.addColorStop(0, "rgba(10,5,2,0.80)"); bg.addColorStop(1, "rgba(46,26,12,0.80)");
  ctx.fillStyle = bg; ctx.fillRect(0, 88, 74, 296);
  for (let row = 0; row < 12; row++) // far column smaller + darker
    spectator(ctx, r, 18 + (r() - 0.5) * 4, 100 + row * 24.5, 0.82, 0.6);
  for (let row = 0; row < 11; row++)
    spectator(ctx, r, 52 + (r() - 0.5) * 5, 112 + row * 26.5, 1.0, 1);
  ctx.fillStyle = "#8a5a2c"; ctx.fillRect(71, 88, 4, 296);
  ctx.fillStyle = "#e8c860"; ctx.fillRect(71, 88, 1.6, 296);
}
export function paintIce(ctx, bid, laneLabel) {
  const { x, y, w, h, houseX, houseY, houseR } = SHEET;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#f2f8fb"); g.addColorStop(0.45, "#d9eaf3"); g.addColorStop(1, "#bcd6e8");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const r = rng(99);
  // large tonal patches so the sheet is painted, not a flat wash
  for (let i = 0; i < 26; i++) {
    const px = x + r() * w, py = y + r() * h, pr = 60 + r() * 170;
    const pg = ctx.createRadialGradient(px, py, 4, px, py, pr);
    const tone = r() > 0.5 ? "255,255,255" : "120,165,200";
    pg.addColorStop(0, `rgba(${tone},${0.10 + r() * 0.14})`); pg.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
  }
  // lamp reflections stretched down the sheet
  for (const lx of [250, 520, 790]) {
    const rg = ctx.createLinearGradient(lx, y, lx, y + h);
    rg.addColorStop(0, "rgba(255,226,160,0.20)"); rg.addColorStop(1, "rgba(255,226,160,0)");
    ctx.fillStyle = rg; ctx.fillRect(lx - 26, y, 52, h);
  }
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.5)" : "rgba(140,175,200,0.35)";
    ctx.fillRect(x + r() * w, y + r() * h, 2, 2);
  }
  for (let i = 0; i < 90; i++) { // skate scratches, some bright with dark twin
    const sx = x + r() * w, sy = y + r() * h, ex = sx + 30 + r() * 110, ey = sy + (r() - 0.5) * 16;
    ctx.strokeStyle = `rgba(255,255,255,${0.18 + r() * 0.3})`; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    if (r() > 0.6) {
      ctx.strokeStyle = "rgba(90,130,165,0.25)";
      ctx.beginPath(); ctx.moveTo(sx, sy + 1.6); ctx.lineTo(ex, ey + 1.6); ctx.stroke();
    }
  }
  // hairline cracks
  ctx.strokeStyle = "rgba(110,150,185,0.35)"; ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    let cx = x + r() * w * 0.7, cy = y + r() * h;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    for (let k = 0; k < 6; k++) { cx += 14 + r() * 26; cy += (r() - 0.5) * 22; ctx.lineTo(cx, cy); }
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
  sheen.addColorStop(0, "rgba(255,255,255,0.30)"); sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
  ctx.restore();
  // Golden ledger lane CARVED into the ice: a curving channel with molten
  // vertical falloff (bright spine, deep edges), groove + frost lip, grain
  // running with the flow, chevrons and price notches.
  if (bid > 0) {
    const hw = laneHalfWidth(bid);
    const x0 = x + 40, x1 = houseX + 10;
    const centre = (t) => houseY - Math.sin(t * Math.PI) * 16 - t * 4;
    const half = (t) => hw * (0.34 + 0.66 * Math.pow(t, 0.85)) + Math.sin(t * 34) * 3.4 + Math.sin(t * 9 + 1.3) * 3;
    const lanePath = (inset) => {
      ctx.beginPath();
      for (let t = 0; t <= 1.001; t += 0.02) {
        const lx = x0 + t * (x1 - x0), wdt = Math.max(3, half(t) - inset);
        t === 0 ? ctx.moveTo(lx, centre(t) - wdt) : ctx.lineTo(lx, centre(t) - wdt);
      }
      for (let t = 1; t >= -0.001; t -= 0.02) {
        const lx = x0 + t * (x1 - x0), wdt = Math.max(3, half(t) - inset);
        ctx.lineTo(lx, centre(t) + wdt);
      }
      ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = "rgba(232,170,40,0.8)"; ctx.shadowBlur = 28;
    lanePath(0); ctx.fillStyle = "rgba(232,170,40,0.38)"; ctx.fill(); ctx.restore();
    // body: vertical molten gradient per segment so edges sink, spine glows
    ctx.save(); lanePath(0); ctx.clip();
    for (let t = 0; t < 1; t += 0.04) {
      const lx = x0 + t * (x1 - x0), cy = centre(t), wdt = half(t);
      const vg = ctx.createLinearGradient(0, cy - wdt, 0, cy + wdt);
      const heat = 0.55 + t * 0.45;
      vg.addColorStop(0, `rgba(146,96,12,${0.72 * heat})`);
      vg.addColorStop(0.32, `rgba(232,170,40,${0.78 * heat})`);
      vg.addColorStop(0.5, `rgba(255,226,120,${0.92 * heat})`);
      vg.addColorStop(0.68, `rgba(232,170,40,${0.78 * heat})`);
      vg.addColorStop(1, `rgba(122,80,8,${0.74 * heat})`);
      ctx.fillStyle = vg; ctx.fillRect(lx - 2, cy - wdt - 2, (x1 - x0) * 0.045, wdt * 2 + 4);
    }
    const lr = rng(2027);
    for (let i = 0; i < 170; i++) { // flow grain following the curve
      const t = lr(), lx = x0 + t * (x1 - x0);
      const ly = centre(t) + (lr() - 0.5) * 2 * half(t) * 0.9;
      ctx.strokeStyle = lr() > 0.45 ? `rgba(255,240,190,${0.22 + lr() * 0.38})`
                                    : `rgba(130,86,8,${0.18 + lr() * 0.32})`;
      ctx.lineWidth = 1 + lr() * 2;
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + 34, ly + (centre(Math.min(1, t + 0.06)) - centre(t)),
                           lx + 30 + lr() * 66, ly + (lr() - 0.5) * 6);
      ctx.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const t = lr(), lx = x0 + t * (x1 - x0);
      const ly = centre(t) + (lr() - 0.5) * 2 * half(t);
      ctx.fillStyle = lr() > 0.5 ? "rgba(255,246,205,0.65)" : "rgba(122,82,8,0.5)";
      ctx.fillRect(lx, ly, 2.2, 2.2);
    }
    ctx.strokeStyle = "rgba(110,72,4,0.7)"; ctx.lineWidth = 3; ctx.setLineDash([16, 11]);
    ctx.beginPath();
    for (let t = 0.02; t <= 0.99; t += 0.02) {
      const lx = x0 + t * (x1 - x0);
      t <= 0.03 ? ctx.moveTo(lx, centre(t)) : ctx.lineTo(lx, centre(t));
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,250,224,0.62)"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const t = 0.14 + i * 0.145, lx = x0 + t * (x1 - x0), cy = centre(t), s = 8 + t * 7;
      ctx.beginPath();
      ctx.moveTo(lx - s, cy - s); ctx.lineTo(lx + s * 0.7, cy); ctx.lineTo(lx - s, cy + s);
      ctx.stroke();
    }
    ctx.restore();
    lanePath(0); ctx.strokeStyle = "rgba(105,68,4,0.95)"; ctx.lineWidth = 3.5; ctx.stroke();
    lanePath(4); ctx.strokeStyle = "rgba(255,252,238,0.85)"; ctx.lineWidth = 2; ctx.stroke();
    lanePath(8); ctx.strokeStyle = "rgba(146,102,10,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
    const fr = rng(88);
    for (let i = 0; i < 300; i++) {
      const t = fr(), lx = x0 + t * (x1 - x0), side = fr() > 0.5 ? 1 : -1;
      const ly = centre(t) + side * (half(t) + fr() * 10);
      ctx.fillStyle = `rgba(255,255,255,${0.35 + fr() * 0.5})`;
      ctx.fillRect(lx, ly, 2.4, 2.4);
    }
    ctx.font = "900 17px Georgia,serif"; ctx.textAlign = "center";
    for (let i = 1; i <= bid; i++) {
      const t = 0.16 + i * 0.17, lx = x0 + t * (x1 - x0), cy = centre(t), wdt = half(t);
      ctx.fillStyle = "rgba(105,68,4,0.9)";
      ctx.fillRect(lx - 1.5, cy - wdt, 3, 13); ctx.fillRect(lx - 1.5, cy + wdt - 13, 3, 13);
      ctx.fillStyle = "rgba(255,252,238,0.8)";
      ctx.fillRect(lx + 1.5, cy - wdt, 1.6, 13); ctx.fillRect(lx + 1.5, cy + wdt - 13, 1.6, 13);
      ctx.fillStyle = "#7a5606"; ctx.fillText(`−${i}`, lx, cy + wdt + 20);
    }
  }
  // house rings PAINTED into the ice: radial falloff, brush arcs, pebble
  // showing through, frost worn at the edges — never flat discs
  const rings = [[houseR, "#1d4e89"], [houseR * 0.66, "#eef4f8"], [houseR * 0.4, "#b3273a"], [houseR * 0.16, "#eef4f8"]];
  const hr = rng(606);
  for (const [rr, col] of rings) {
    ctx.save();
    ctx.beginPath(); ctx.arc(houseX, houseY, rr, 0, 7); ctx.clip();
    const rg = ctx.createRadialGradient(houseX - rr * 0.35, houseY - rr * 0.4, rr * 0.1,
                                        houseX, houseY, rr);
    rg.addColorStop(0, shade(col, 1.28)); rg.addColorStop(0.7, col); rg.addColorStop(1, shade(col, 0.78));
    ctx.fillStyle = rg; ctx.fillRect(houseX - rr, houseY - rr, rr * 2, rr * 2);
    for (let i = 0; i < 46; i++) { // circular brush strokes
      const a0 = hr() * 6.28, rad = rr * (0.25 + hr() * 0.72);
      ctx.strokeStyle = hr() > 0.5 ? "rgba(255,255,255,0.13)" : "rgba(10,25,45,0.13)";
      ctx.lineWidth = 2 + hr() * 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(houseX, houseY, rad, a0, a0 + 0.5 + hr() * 0.9); ctx.stroke();
    }
    for (let i = 0; i < 260; i++) { // pebble through the paint
      const a = hr() * 6.28, rad = Math.sqrt(hr()) * rr;
      ctx.fillStyle = hr() > 0.5 ? "rgba(255,255,255,0.4)" : "rgba(90,130,165,0.3)";
      ctx.fillRect(houseX + Math.cos(a) * rad, houseY + Math.sin(a) * rad, 2, 2);
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(20,40,60,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(houseX, houseY, rr, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(houseX, houseY, rr - 2.4, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  }
  // button pin + centre lines
  ctx.fillStyle = "#10263e"; ctx.beginPath(); ctx.arc(houseX, houseY, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(179,39,58,0.75)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 210, y); ctx.lineTo(x + 210, y + h); ctx.stroke();
  ctx.fillStyle = "rgba(23,58,94,0.8)"; ctx.font = "900 14px Georgia,serif"; ctx.textAlign = "left";
  ctx.fillText("HOG LINE", x + 292, y + h - 4);
  // boards: bevelled edge, lit top, dark foot — no watermark text on the ice
  ctx.strokeStyle = "#0a1c30"; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
}
export function paintStone(ctx, s) {
  // long soft contact shadow, then granite body with bevelled rim
  ctx.fillStyle = "rgba(10,25,40,0.30)";
  ctx.beginPath(); ctx.ellipse(s.x + 7, s.y + 9, s.r * 1.05, s.r * 0.7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(10,25,40,0.18)";
  ctx.beginPath(); ctx.ellipse(s.x + 13, s.y + 12, s.r * 1.25, s.r * 0.62, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(s.x - 7, s.y - 8, 3, s.x, s.y, s.r);
  g.addColorStop(0, "#b6c7d4"); g.addColorStop(0.5, "#6d8296"); g.addColorStop(0.85, "#3d4f5e"); g.addColorStop(1, "#26343f");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.clip();
  const r = rng(((s.x * 7 + s.y) | 0) + 13);
  for (let i = 0; i < 60; i++) { // granite speckle, denser than before
    ctx.fillStyle = r() > 0.45 ? `rgba(235,244,250,${0.2 + r() * 0.45})` : `rgba(18,30,42,${0.2 + r() * 0.4})`;
    ctx.fillRect(s.x - s.r + r() * s.r * 2, s.y - s.r + r() * s.r * 2, 1.7, 1.7);
  }
  brushDabs(ctx, r, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2,
            "rgba(255,255,255,0.14)", "rgba(8,18,28,0.20)", 12);
  // concave top: darker well where the handle bolts on
  const well = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 0.72);
  well.addColorStop(0, "rgba(16,28,40,0.42)"); well.addColorStop(0.8, "rgba(16,28,40,0.10)");
  well.addColorStop(1, "rgba(16,28,40,0)");
  ctx.fillStyle = well; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.72, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#16242f"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r - 2.2, Math.PI * 1.02, Math.PI * 1.62); ctx.stroke();
  // real curling handle: gooseneck bar across the top in team colour
  const base = s.team === "you" ? ["#ff8a7a", "#c22e42", "#7e1626"] : ["#ffe082", "#d9a92c", "#8c6a10"];
  const hx = s.r * 0.52, hy = s.r * 0.55;
  ctx.strokeStyle = "rgba(8,16,26,0.45)"; ctx.lineWidth = Math.max(4.5, s.r * 0.4); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(s.x - hx, s.y + hy * 0.55); ctx.quadraticCurveTo(s.x, s.y - hy, s.x + hx + 1, s.y + hy * 0.45); ctx.stroke();
  const hg = ctx.createLinearGradient(s.x - 9, s.y - 8, s.x + 9, s.y + 6);
  hg.addColorStop(0, base[0]); hg.addColorStop(0.55, base[1]); hg.addColorStop(1, base[2]);
  ctx.strokeStyle = hg; ctx.lineWidth = Math.max(4, s.r * 0.34);
  ctx.beginPath(); ctx.moveTo(s.x - hx, s.y + hy * 0.35); ctx.quadraticCurveTo(s.x, s.y - hy - 1, s.x + hx + 1, s.y + hy * 0.25); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(s.x - hx + 1, s.y); ctx.quadraticCurveTo(s.x - 1, s.y - hy, s.x + hx * 0.6, s.y - hy * 0.45); ctx.stroke();
  ctx.fillStyle = "#2a3947";
  ctx.beginPath(); ctx.arc(s.x - hx, s.y + hy * 0.45, 2.8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(s.x + hx + 1, s.y + hy * 0.35, 2.8, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.ellipse(s.x - 7, s.y - 11, 5.5, 2.6, -0.6, 0, 7); ctx.fill();
}
export function paintTrail(ctx, s) {
  if (!s.trail || s.trail.length < 2) return;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < s.trail.length; i++) {
      const t = i / s.trail.length, p = s.trail[i];
      if (pass === 0) {
        ctx.strokeStyle = `rgba(23,58,94,${0.45 + t * 0.45})`;
        ctx.lineWidth = 14 + t * 26; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y); ctx.lineTo(p.x, p.y); ctx.stroke();
        continue;
      }
      ctx.strokeStyle = p.lane ? `rgba(255,255,255,${0.35 + t * 0.6})` : `rgba(90,150,200,${0.3 + t * 0.65})`;
      ctx.lineWidth = 6 + t * 20; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
  for (let i = 4; i < s.trail.length; i += 5) {
    const p = s.trail[i];
    ctx.beginPath(); ctx.moveTo(p.x - 7, p.y - 7); ctx.lineTo(p.x + 7, p.y + 7); ctx.stroke();
  }
  // frost spray kicked off the brushed line
  const r = rng(4711);
  for (let i = 2; i < s.trail.length; i += 2) {
    const p = s.trail[i], t = i / s.trail.length;
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + t * 0.55})`;
      ctx.fillRect(p.x + (r() - 0.5) * 34, p.y + (r() - 0.5) * 30, 2.4, 2.4);
    }
  }
}
// Sweeper painted three-quarter, second pass: brush-stroke kit with folds
// and rim light, modelled face under the cap, frost bursting off the brush.
export function paintSweeper(ctx, x, y, colour, brushDy = 34) {
  ctx.save(); ctx.translate(x, y);
  const r = rng(colour === "#b3273a" ? 1201 : 2402);
  ctx.fillStyle = "rgba(10,25,40,0.32)";
  ctx.beginPath(); ctx.ellipse(2, 47, 36, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(10,25,40,0.16)";
  ctx.beginPath(); ctx.ellipse(10, 50, 44, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 18; i++) ctx.fillRect(-28 + i * 3.4, 42 + (i % 3) * 3, 2.4, 2.4);
  // legs: trousers with fold shading + lit outer seam, shoes with toe caps
  ctx.lineCap = "round";
  for (const [hx, fx] of [[-4, -19], [6, 17]]) {
    ctx.strokeStyle = "#1c2632"; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(hx, 14); ctx.lineTo(fx, 40); ctx.stroke();
    ctx.strokeStyle = "#33465c"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(hx - 1, 15); ctx.lineTo(fx - 1, 39); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.30)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(hx - 4, 16); ctx.lineTo(fx - 5, 38); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 3, 20); ctx.lineTo(fx + 3, 38); ctx.stroke();
  }
  for (const fx of [-22, 20]) {
    const sg = ctx.createLinearGradient(fx - 11, 38, fx + 11, 48);
    sg.addColorStop(0, "#2c3947"); sg.addColorStop(1, "#0c1219");
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(fx, fx < 0 ? 44 : 42, 11.5, 5.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(fx - 10, (fx < 0 ? 46 : 44), 19, 2.6);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath(); ctx.ellipse(fx - 4, (fx < 0 ? 41.5 : 39.5), 5, 2, -0.3, 0, 7); ctx.fill();
  }
  // torso: jacket leaning into the work, brush dabs + fold lines + rim light
  const torso = () => {
    ctx.beginPath();
    ctx.moveTo(-17, -26); ctx.quadraticCurveTo(2, -36, 19, -24);
    ctx.quadraticCurveTo(24, 2, 15, 18); ctx.quadraticCurveTo(0, 24, -14, 17);
    ctx.quadraticCurveTo(-21, -2, -17, -26); ctx.closePath();
  };
  const g = ctx.createLinearGradient(-20, -34, 22, 20);
  g.addColorStop(0, shade(colour, 1.45)); g.addColorStop(0.45, colour);
  g.addColorStop(0.8, shade(colour, 0.62)); g.addColorStop(1, "#101c28");
  torso(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); torso(); ctx.clip();
  brushDabs(ctx, r, -20, -34, 44, 56, "rgba(255,255,255,0.20)", "rgba(0,0,0,0.26)", 44);
  ctx.strokeStyle = "rgba(0,0,0,0.32)"; ctx.lineWidth = 2.2;
  for (const fx of [-11, 12]) { // cloth folds pulled by the lean
    ctx.beginPath(); ctx.moveTo(fx, -22);
    ctx.quadraticCurveTo(fx + 4, -2, fx + 1, 17); ctx.stroke();
  }
  ctx.fillStyle = "rgba(246,236,212,0.95)"; ctx.fillRect(-22, -8, 46, 6);
  ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(-22, -3.4, 46, 1.6);
  ctx.fillStyle = "rgba(255,214,140,0.30)"; ctx.fillRect(-20, -34, 9, 58); // lamp rim
  ctx.restore();
  torso(); ctx.strokeStyle = "rgba(8,16,26,0.55)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(8,16,26,0.7)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(4, -28); ctx.lineTo(6, 18); ctx.stroke();
  ctx.fillStyle = "#f6ecd4";
  ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(12, -30); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(12, -30); ctx.lineTo(4, -30); ctx.closePath(); ctx.fill();
  // head: modelled face — cheek light, jaw + nose shadow, ear, hair at nape
  ctx.fillStyle = "#d9a06b"; ctx.fillRect(0, -34, 9, 8); // neck in shadow
  const fg = ctx.createRadialGradient(2, -46, 2, 6, -42, 13);
  fg.addColorStop(0, "#f6d3a4"); fg.addColorStop(0.6, "#e8b98d"); fg.addColorStop(1, "#b57e4e");
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(6, -42, 11, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(160,100,60,0.45)";
  ctx.beginPath(); ctx.arc(11.5, -38.5, 5.6, -0.6, 1.9); ctx.fill();
  ctx.fillStyle = "#c98d5e"; ctx.beginPath(); ctx.arc(0.5, -41, 3, 0, 7); ctx.fill(); // ear
  ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.arc(11, -43.5, 1.9, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(90,55,30,0.85)"; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(8.5, -46.5); ctx.lineTo(13, -46); ctx.stroke(); // brow
  ctx.beginPath(); ctx.moveTo(14.5, -42); ctx.lineTo(16.5, -38.5); ctx.lineTo(13.8, -37.6); ctx.stroke(); // nose
  ctx.strokeStyle = "rgba(120,70,40,0.85)";
  ctx.beginPath(); ctx.arc(11.5, -35.6, 3.4, 0.3, 2.2); ctx.stroke(); // mouth set with effort
  ctx.fillStyle = "#3a2412"; // hair escaping under the cap
  ctx.beginPath(); ctx.arc(-1, -44, 6.4, Math.PI * 0.7, Math.PI * 1.45); ctx.fill();
  // cap: shaded crown, band, peak toward the stone with underside shadow
  const capG = ctx.createLinearGradient(-6, -58, 18, -44);
  capG.addColorStop(0, shade(colour, 1.5)); capG.addColorStop(0.6, colour); capG.addColorStop(1, shade(colour, 0.55));
  ctx.fillStyle = capG;
  ctx.beginPath(); ctx.arc(5, -47, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(5, -47, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.clip();
  brushDabs(ctx, r, -7, -59, 25, 13, "rgba(255,255,255,0.22)", "rgba(0,0,0,0.25)", 12);
  ctx.restore();
  ctx.fillStyle = shade(colour, 0.6);
  ctx.beginPath(); ctx.ellipse(18, -45.6, 10.5, 3.2, 0.14, 0, 7); ctx.fill();
  ctx.fillStyle = shade(colour, 1.15);
  ctx.beginPath(); ctx.ellipse(17.6, -47.2, 10, 3, 0.12, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(246,236,212,0.95)"; ctx.fillRect(-6, -50, 22, 3.4);
  // brush shaft with wood grain, arms shaded driving down it, gloves
  const bx = 66, by = brushDy;
  ctx.strokeStyle = "#5e3c18"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(16, -14); ctx.lineTo(bx - 6, by - 4); ctx.stroke();
  ctx.strokeStyle = "#96682e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -15); ctx.lineTo(bx - 6, by - 5); ctx.stroke();
  ctx.strokeStyle = "rgba(255,224,170,0.6)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(17, -17); ctx.lineTo(bx - 7, by - 7); ctx.stroke();
  for (const [sx, sy, hx, hy] of [[12, -20, 38, by * 0.42 - 8], [-8, -14, 28, by * 0.62 - 2]]) {
    ctx.strokeStyle = shade(colour, 0.62); ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = colour; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(sx - 1, sy - 1.5); ctx.lineTo(hx - 1, hy - 1.5); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(sx - 3, sy - 3.4); ctx.lineTo(hx - 3, hy - 3.4); ctx.stroke();
    const gg = ctx.createRadialGradient(hx - 2, hy - 2, 1, hx, hy, 7);
    gg.addColorStop(0, "#3a4c60"); gg.addColorStop(1, "#0e1824");
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(hx, hy, 6.2, 0, 7); ctx.fill();
  }
  // motion arcs + frost bursting off the brush head
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2.4;
  for (const rr of [20, 29]) {
    ctx.beginPath(); ctx.arc(bx - 4, by, rr, -0.9, 0.55); ctx.stroke();
  }
  ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(by + 14, 52) * 0.55);
  ctx.fillStyle = "rgba(10,25,40,0.3)";
  ctx.beginPath(); ctx.ellipse(3, 10, 21, 6, 0, 0, 7); ctx.fill();
  const bg2 = ctx.createLinearGradient(-5, -17, 6, 17);
  bg2.addColorStop(0, "#c89858"); bg2.addColorStop(0.5, "#8a5a2c"); bg2.addColorStop(1, "#5e3c18");
  ctx.fillStyle = bg2; ctx.fillRect(-5, -17, 11, 34);
  ctx.strokeStyle = "rgba(60,36,10,0.6)"; ctx.lineWidth = 1.2;
  for (let i = -14; i <= 14; i += 5) {
    ctx.beginPath(); ctx.moveTo(-4, i); ctx.lineTo(5, i + 2); ctx.stroke();
  }
  for (let i = -15; i <= 15; i += 3) { // bristles, two tones, fanned
    ctx.strokeStyle = i % 6 === 0 ? "#f2dcA8" : "#d9b96e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(6, i); ctx.lineTo(18, i + (i > 0 ? 3.6 : -3.6)); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (let i = 0; i < 22; i++) ctx.fillRect(12 + (i % 5) * 3.4, -16 + i * 1.6, 2.6, 2.6);
  ctx.restore();
  ctx.restore();
}

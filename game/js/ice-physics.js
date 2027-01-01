// Stone physics: slide, curl that grows as speed dies, elastic collisions,
// sweep bend, and the golden ledger lane's mechanical carry.
// Sheet inset so the club hall crowd banks own the top, left and bottom
// margins outright — title bar and footer never cover them.
export const SHEET = { x: 78, y: 88, w: 882, h: 296, houseX: 806, houseY: 236, houseR: 140 };
export const LANE_CARRY_PER_POINT = 0.4; // metres of extra carry per bid point paid

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, r: 17, spin: 1, moving: false, trail: [] };
}
// The paid bid is carved into the ice: a golden lane from hack to house.
// Inside it friction drops, so the hammer stone carries +0.4m per point.
export function laneHalfWidth(bid) { return 14 + bid * 9; }
export function inLedgerLane(s, bid) {
  if (bid <= 0 || s.x < SHEET.x + 60 || s.x > SHEET.houseX) return false;
  const t = (s.x - (SHEET.x + 60)) / (SHEET.houseX - SHEET.x - 60);
  const centreY = SHEET.houseY + Math.sin(t * Math.PI) * -6;
  return Math.abs(s.y - centreY) < laneHalfWidth(bid) * (0.55 + 0.45 * t);
}
export function stepStone(s, dt, sweep, bid) {
  if (!s.moving) return { carry: 0, straighterCm: 0 };
  const speed = Math.hypot(s.vx, s.vy);
  const inLane = inLedgerLane(s, bid);
  // friction: lane ice is slicker in proportion to the price carved into it
  const mu = inLane ? 0.16 / (1 + bid * LANE_CARRY_PER_POINT) : 0.16;
  const decel = mu * (sweep ? 0.62 : 1);
  const ns = Math.max(0, speed - decel * dt * 60);
  if (speed > 0) { s.vx *= ns / speed; s.vy *= ns / speed; }
  // curl grows as the stone slows; sweeping straightens the line measurably
  const curl = (0.028 / (0.25 + ns)) * s.spin * (sweep ? 0.42 : 1);
  s.vy += curl * dt * 60 * (s.vx > 0 ? 1 : -1);
  if (sweep) s.vx += 0.012 * dt * 60; // brush keeps weight alive
  s.x += s.vx * dt * 60; s.y += s.vy * dt * 60;
  s.trail.push({ x: s.x, y: s.y, lane: inLane });
  if (s.trail.length > 220) s.trail.shift();
  if (ns < 0.02) s.moving = false;
  return {
    carry: inLane ? bid * LANE_CARRY_PER_POINT : (sweep ? 0.2 : 0),
    straighterCm: sweep ? 23 : 0,
  };
}
export function collide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d === 0 || d >= a.r + b.r) return false;
  const nx = dx / d, ny = dy / d, overlap = (a.r + b.r - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
  const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (p <= 0) return false;
  a.vx -= p * nx * 0.94; a.vy -= p * ny * 0.94;
  b.vx += p * nx * 0.94; b.vy += p * ny * 0.94;
  a.moving = b.moving = true;
  return true;
}
export function ringScore(stones) {
  const inHouse = stones.filter(s => Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) < SHEET.houseR + s.r);
  if (!inHouse.length) return { team: null, points: 0 };
  inHouse.sort((a, b) => Math.hypot(a.x - SHEET.houseX, a.y - SHEET.houseY) - Math.hypot(b.x - SHEET.houseX, b.y - SHEET.houseY));
  const winner = inHouse[0].team;
  const rivalBest = inHouse.find(s => s.team !== winner);
  const limit = rivalBest ? Math.hypot(rivalBest.x - SHEET.houseX, rivalBest.y - SHEET.houseY) : 1e9;
  return { team: winner, points: inHouse.filter(s => s.team === winner && Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) < limit).length };
}

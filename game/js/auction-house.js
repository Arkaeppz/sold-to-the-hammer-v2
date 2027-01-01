// The hammer auction: every end the last stone is sold for points.
// The price paid is carved into the ice as the golden ledger lane.
import { LANE_CARRY_PER_POINT } from "./ice-physics.js";

export function openLot(end, scoreYou, scoreRival, rival) {
  return { end, bidYou: 0, bidRival: 0, turn: "you", sold: null, rival,
           scoreYou, scoreRival, history: [] };
}
export function raise(lot, who, amount) {
  const key = who === "you" ? "bidYou" : "bidRival";
  lot[key] = Math.max(lot[key] + 1, amount);
  lot.history.push(`${who === "you" ? "YOU" : lot.rival.name} BID ${lot[key]}`);
  lot.turn = who === "you" ? "rival" : "you";
  return lot;
}
export function passLot(lot, who) {
  const winner = who === "you" ? "rival" : "you";
  const price = winner === "you" ? lot.bidYou : lot.bidRival;
  lot.sold = { winner, price, laneCarry: price * LANE_CARRY_PER_POINT,
               profitPoint: price + 1 };
  lot.history.push(`SOLD TO ${winner === "you" ? "YOU" : lot.rival.name} FOR ${price}`);
  return lot.sold;
}
// Both branches of the cover dilemma, priced with outcomes.
export function dilemmaBranches(lot) {
  const raiseTo = lot.bidRival + 1;
  const lane = (raiseTo * LANE_CARRY_PER_POINT).toFixed(1);
  const stealWin = lot.scoreYou + 1, rivalAfter = lot.scoreRival;
  return {
    raise: { label: `RAISE TO ${raiseTo}`, detail: `LANE +${lane}m · SCORE ${raiseTo + 1} TO PROFIT`,
             pct: 58 },
    pass: { label: `PASS · ${lot.rival.name} PAYS ${lot.bidRival}`,
            detail: `STEAL 1 WINS ${stealWin}-${rivalAfter} · SHE BLEEDS ${lot.bidRival}`,
            pct: 64 },
  };
}
export function settleEnd(lot, endPoints, scoringTeam) {
  // Winner of the lot pays the price from their score, win or lose the end.
  const paid = lot.sold ? lot.sold.price : 0;
  const net = { you: 0, rival: 0 };
  if (scoringTeam) net[scoringTeam] += endPoints;
  if (lot.sold) net[lot.sold.winner] -= paid;
  return net;
}

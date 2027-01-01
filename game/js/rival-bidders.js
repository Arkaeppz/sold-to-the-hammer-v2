// Rival skips bid by nerve and call shots that match the price they paid.
import { BIDDERS } from "./data.js";

export function rivalForEnd(end) { return BIDDERS[(end - 1) % BIDDERS.length]; }
export function rivalBidDecision(lot, rng = Math.random) {
  const r = lot.rival, late = lot.end >= 8 ? 0.18 : 0;
  const ceiling = Math.round(1 + r.nerve * 3 + late * 4);
  if (lot.bidYou >= ceiling && rng() > r.nerve * 0.3) return { action: "pass" };
  return { action: "raise", amount: lot.bidYou + 1 };
}
export function rivalShotCall(lot, stonesInHouse) {
  const paid = lot.sold && lot.sold.winner === "rival" ? lot.sold.price : 0;
  if (paid >= 3) return { call: "DRAW", why: "lane is carved, use the carry" };
  if (stonesInHouse >= 4) return { call: "TAKEOUT", why: "house is crowded" };
  if (paid === 0) return { call: "GUARD", why: "steal setup, protect the point" };
  return { call: "FREEZE", why: "sit on the shot stone" };
}
export function bidderCard(r) { return `${r.name} · ${r.style}`; }

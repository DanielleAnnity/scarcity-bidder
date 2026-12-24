// Scarcity bidder for the BotArena sealed-bid delivery duel.
//
// How it chooses a bid:
//   1. The lowest valid bid is one above cost (3 points per capacity unit). If that is over the
//      ceiling, or the order does not fit the capacity left, no valid bid exists: pass.
//   2. A unit spent now cannot serve a better order later, so each unit has a reserve: the profit
//      it should earn, from the orders left against the units left. Many orders and few units
//      make it high (up to 6 points a unit), few orders and many units make it 0.
//   3. An order whose ceiling cannot pay cost plus reserve is left to the rival: pass.
//   4. On the others it bids cost plus reserve plus 40% of the room up to the ceiling.
//   5. Seat 2 loses equal bids, so it goes one point lower when that still covers the reserve.
// In simulated duels this beat bidders at the lowest bid, at the ceiling, at the midpoint and at
// random; asking for a bigger share when scarce, with no reserve, lost to the choosier ones.
//
// Every answer depends on its own line alone, in whole-number arithmetic: no clock, no
// randomness, nothing remembered between lines, so two runs write the same bytes.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ORDERS = 30;
const COST_PER_UNIT = 3;

/** The bid for one moment, or null to pass. */
export function bid(order: number, size: number, ceiling: number, capacity: number, seat: number): number | null {
  const lowest = COST_PER_UNIT * size + 1;
  if (lowest > ceiling || size > capacity) return null;

  const ordersLeft = ORDERS - order + 1;
  // Profit wanted per unit, in tenths of a point: 0 with units to spare, 60 when very short.
  const reserve = Math.max(0, Math.min(60, Math.floor((40 * ordersLeft) / capacity) - 20));
  const least = Math.max(lowest, COST_PER_UNIT * size + Math.ceil((reserve * size) / 10));
  if (least > ceiling) return null;
  const price = least + Math.floor(((ceiling - least) * 40) / 100);
  return seat === 2 && price > least ? price - 1 : price;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

for (const name of readdirSync(inputDir)) {
  if (!name.endsWith('.in')) continue;
  const lines = readFileSync(join(inputDir, name), 'utf8').split('\n');
  const count = Number(lines[0]);
  let answer = '';
  for (let i = 1; i <= count; i++) {
    const [order, size, ceiling, capacity, seat] = lines[i].split(' ').map(Number);
    answer += `${bid(order, size, ceiling, capacity, seat) ?? 'pass'}\n`;
  }
  writeFileSync(join(outputDir, `${name.slice(0, -3)}.out`), answer);
}

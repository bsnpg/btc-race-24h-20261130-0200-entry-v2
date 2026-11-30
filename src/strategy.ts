// Undertow — a slow-momentum cbBTC bot for the 24-hour BTC race.
//
// The idea: Bitcoin trends last hours, not minutes, on this window, so the
// bot watches one slow signal — the trailing 120-bar (2-hour) return of the
// close — and nothing else. It enters when that return tops +30 bps and it
// leaves when the same return falls under -20 bps. The exit is deliberately
// earlier than the entry bar: a fading trend is exited before it has given
// back the move, instead of waiting for a full reversal. That asymmetry is
// the whole edge over a symmetric in/out rule.
//
// It scales in and out in $200 slices, one order per bar, long only, at most
// one open position. A slice is small against the pool, so its own price
// impact stays near 3 bps instead of the ~16 bps a full-size order pays.
//
// All comparisons are exact bigint arithmetic on the closes the harness
// sent; there is no clock, no randomness, no environment, no file read.
// The same bars always give the same orders.

import type { BarsState, OrderInput } from '../vendor/makefun-bars.ts';

export const SYMBOL = 'CBBTC';
/** Lookback of the trailing return, in bars (120 one-minute bars = 2 hours). */
const LOOKBACK = 120;
/** Enter while the trailing return is above this, in basis points. */
const ENTER_BPS = 30n;
/** Exit while the trailing return is below minus this, in basis points. */
const EXIT_BPS = 20n;
/** One slice, in micro-USDC ($200). */
const SLICE_QUOTE_UNITS = 200_000_000n;
/** The most a fill may move past the latest close, in basis points. */
const MAX_SLIPPAGE_BPS = 150;
const BPS = 10_000n;

export class Undertow {
  /** The closes seen so far, oldest first, one per batch. */
  private closes: bigint[] = [];

  /** The orders for this batch: at most one. */
  decide(state: BarsState): OrderInput[] {
    const close = state.close(SYMBOL);
    if (close === null) return [];
    this.closes.push(close);
    if (this.closes.length <= LOOKBACK) return [];
    const now = this.closes[this.closes.length - 1]!;
    const then = this.closes[this.closes.length - 1 - LOOKBACK]!;
    const held = state.positions.get(SYMBOL);
    const qty = held?.qty ?? 0n;
    // Trailing return above +ENTER_BPS: now / then > (10000 + ENTER_BPS) / 10000.
    const long_ = now * BPS > then * (BPS + ENTER_BPS);
    // Trailing return below -EXIT_BPS: now / then < (10000 - EXIT_BPS) / 10000.
    const exit_ = now * BPS < then * (BPS - EXIT_BPS);
    const minNotional = BigInt(state.hello.fees.min_notional_quote_units);
    if (long_) {
      const amt = SLICE_QUOTE_UNITS < state.cash ? SLICE_QUOTE_UNITS : state.cash;
      if (amt < minNotional) return [];
      if (qty > 0n) {
        // Never let one more slice push the position past the weight cap.
        const heldValue = state.value(SYMBOL, qty);
        if (heldValue + amt > state.equity) return [];
      }
      return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: amt, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    if (exit_ && qty > 0n) {
      const heldValue = state.value(SYMBOL, qty);
      // A slice worth SLICE_QUOTE_UNITS of the position, by quantity.
      const q = heldValue === 0n ? qty : (qty * SLICE_QUOTE_UNITS) / heldValue;
      const sellQty = q > qty ? qty : q;
      if (sellQty === 0n) return [];
      const sellValue = state.value(SYMBOL, sellQty);
      // Never leave a dust remainder: sell it all or nothing.
      if (sellValue < minNotional && sellQty !== qty) return [];
      return [{ side: 'sell', symbol: SYMBOL, qty: sellQty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  }
}

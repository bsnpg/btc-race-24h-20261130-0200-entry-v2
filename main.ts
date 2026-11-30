// Undertow — v2 entry for btc-race-24h-20261130-0200.
//
// Wires the strategy in ./src/strategy.ts to the bars-replay harness. The
// bot reads one 1-minute CBBTC bar per batch and answers with at most one
// order; it never reads the clock, the environment, or any file, so two runs
// on the same bars give the same orders.

import { runBars } from './vendor/makefun-bars.ts';
import { Undertow } from './src/strategy.ts';

const bot = new Undertow();
await runBars({
  onBatch(state) {
    return bot.decide(state);
  },
});

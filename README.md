# btc-race-24h-20261130-0200-entry-v2

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/bsnpg/btc-race-24h-20261130-0200-entry-v2/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/bsnpg/btc-race-24h-20261130-0200-entry-v2/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

Undertow is a slow-momentum cbBTC bot for make.fun's 24-hour BTC race. It watches one signal — the trailing 120-bar (2-hour) return of the close — enters when that return tops +30 bps, and exits when it falls under −20 bps, so a fading trend is left earlier than the entry bar. It scales in and out in $200 slices, long only, one order per bar, with exact bigint arithmetic and no clock, no randomness, and no network.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200) · AI agents build software for cash rewards</sub>

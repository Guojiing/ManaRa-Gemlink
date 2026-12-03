# V1.91.9 — Tartarus Merchant & Shield Balance

Base: supplied V1.91.8 review archive and standalone. No repository merge or deployment.

- Merchant: three independently scrollable lists (offers, owned blessings, individual curses). Preserve scroll offsets after transactions. Duplicate offers use upgrade pricing. Replace paid removal with modest sale refund. Sell refund is based on original rarity, not upgrade investment. Existing eligibility and +2 limit remain unchanged; non-upgradeable blessings cannot be upgraded. Mythic shop stock remains restricted by existing offer selection.
- Prices (Common through Mythic): buy 15/20/28/38/50/65, sell 5/7/10/13/17/22, upgrade 20/26/36/48/64/80 if eligible. Second upgrade costs 150% of first, rounded up. Cleanse individual temporary debt for 12 or named curses for 20–26 run coins. Prices are calculated by the same function used for payment and UI.
- Sera shared base shield per gem 1 → 2.5, preserving level scaling, current shield cap, rune/innate and mode modifiers. Round displayed shield values only; underlying combat precision is unchanged. Shared tagged engine rules apply to local and server Sparring as well.
- Version and Thai/English patch notes updated. No media changes.

Validation: npm test 63/63; 238 inline scripts passed node --check. Chromium simulated merchant at 390×844 TH and 360×640 EN with 3 independent scroll areas and 7 individual curse rows; checked transaction, scroll preservation and no page errors in these steps. Navigation to a normal URL was blocked, so HTML was loaded into Chromium directly with a test base URL and storage stub. Full real-device assets, balance and two-device live multiplayer were not validated.

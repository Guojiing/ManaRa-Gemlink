# v1.94.4 — Hell difficulty

Base: supplied v1.94.3 GitHub and Standalone artifacts, not an older build. No changes to server, online transport or status HUD. No deployment performed.

- Campaign difficulties 0–4: Easy, Normal, Hard, Nightmare, Hell. Unlock Hell by clearing Nightmare in each individual stage. Both Fields and all four Boss Dungeons are included.
- Hell: legacy DF.sc 4.2, stage tier 2.4, modern M170_DF 3.1, reward multiplier 3.0. Preserve existing per-stage and per-level scaling, including Mirror Queen's separate scaling path. Existing difficulty indices are unchanged. Campaign Berserk chance 50% per eligible enemy; rune fragment base drop 55%, boss rune base drop 40%.
- Boss skill counts: poison 11, chains 12, holes 4 with cap 24, mirrors 8 with cancel threshold 7. Durability 3/3/4/3 respectively before wards.
- Five new 256×256 transparent WebP assets encoded Q95. Prepare/Info difficulty selections use images; Prepare boss heading uses its own portrait.
- Validation: npm test 127/127 on the final source after correcting the static version badge. The first run had two version-badge mismatches and one rematch failure; the second run passed. Manual mobile layout and real-network play not verified.

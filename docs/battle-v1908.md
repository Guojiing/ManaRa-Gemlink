# ManaRa 1.90.8 — Battle fixes / review handoff
Base: 1.90.7 Review GitHub package, not a later Codex branch.

- PvE boss layout: wider boss card, aligned HP and card bottoms; ordinary PvE Auto/chat restored independently of stale Story/Arena classes.
- Ignis flame sword: numeric board coordinates, red gem selection, metadata through swaps/gravity/reshuffle, burn artwork, bonus hit and burn on activation, PvE passive 25% chance on 4+ red subject to cooldown. Level 1 coefficient 0.7A chosen for the previously unspecified value; A uses Ignis gem attack stat. PvE coefficients 0.7/0.8/0.9/1.0/1.1. Burn lasts 1 turn at Lv1–2 and 2 at Lv3–5. Sparring uses separate values and ownership.
- Resistance: target-specific poison, burn, physical/trap damage, selected stun/freeze/drain/pierce/roar interactions; bilingual innate descriptions; real resistance feedback and online resistance event. Preserve Grimm targeting rules.

Validation: npm test 44/44; two existing tests changed to match intended Sera/Silas Sparring resistance rather than obsolete full immunity, three new regression tests. Chromium 390×844 simulated PvE boss + two bats and stale mode classes: boss width ~146px, monsters ~108px, equal card bottom and HP bar coordinates, Auto/chat visible. Not a physical phone or full end-to-end transition.

Remaining verification / limitations: not a complete audit of every innate effect for all 21 heroes. Coin theft (Goldric/Jin), externally increased ultimate/beast cooldown (Mira/Nora), Necrova hole/purple trap and Neria blue gem protection still need active event-path integration or verification. No exhaustive level-by-level Ignis combat test or live two-client Sparring test. Existing 1.90.7 review limitations remain. No deployment or merge to GitHub.

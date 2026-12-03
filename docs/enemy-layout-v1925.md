# ManaRa 1.92.5 — PvE enemy frames

Based on the supplied 1.92.4 GitHub archive and matching standalone; no repository or deployment changes.

- Move only attack and skill countdowns under the enemy name, above HP. Existing Sword, Skill and Hourglass art, countdown values, urgency indicators and attack periods are retained. No visible text labels.
- Keep the original absolute top-left stack for Goblin coins, board effect counts and Owl counters; keep the other status overlays in their existing anchors. Goblin uses the existing UI coin image, shows only collected coins, and highlights the number at the existing 12-coin threshold. No combat rule changes.
- Enlarge PvE portraits based on available viewport height, remove the old 28% width cap for two normal monsters, preserve boss sizing priority, existing Story fit and all Sparring styles. No assets or server logic changes.
- Version label and bilingual patch notes updated.

Validation: Node regression tests and targeted layout markup/threshold checks. Full mobile browser gameplay verification remains unconfirmed because Chromium navigation to the local server was blocked by administrator policy.

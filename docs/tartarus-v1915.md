# Tartarus review v1.91.5
Base: supplied v1.91.4 (not merged into latest GitHub main). Separate challenge entry and local PvE tower runtime.
- 30/40/50/60/70 floors, one encounter per floor, boss every fifth floor; scale 0.95 + 0.055*(floor-1) + 0.23*(level-1).
- At floor 4 of each segment offer three unowned blessings, one reroll per run. HP carried forward; heal survivors 15% after boss.
- Checkpoint at floor start, cleared floor and card selection; reloading during combat restarts the current floor. No town exit while active.
- Earned loot through last boss paid at end; lose unbanked loot after defeat. Boss drops guaranteed high-quality rune plus fragments, essence, rainbow crystal and Tartarus coins. Innate shards Lv.3+ are reserved; exchange and upgrade systems are future work. Lv.5 title and frame unlock flag saved; temporary CSS avatar frame with equip/remove toggle; custom artwork not included.
- Card icon placeholders extracted from supplied reference; background 540x960 WebP Q85, original tower encoder setting unknown.
- Card cooldowns team-wide; ward/last bastion per hero per floor. Reflection applies to direct hurtHero damage from an enemy action. Existing board-specific damage and legacy direct effects may bypass hooks.

- Tartarus does not increment recipe research kill counters, to avoid checkpoint replay farming. Auto stops at each floor transition.
- Verification: 53 non-stream tests passed; full suite timed out with two streaming tests not completed. Chromium: one real match move, simulated floor victories through Lv.1 and Lv.5, selection checkpoint restore, defeat, unlocks and rewards. Full combat and every blessing interaction, frame equip and two-device online are not verified.

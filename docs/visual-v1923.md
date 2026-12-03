# ManaRa v1.92.3 — visual fixes

Base: v1.92.2 Review GitHub ZIP recovered from the Library; not a live GitHub checkout. No server, online protocol, or game balance change.

- Skill counters use a fixed 15px background icon and 21px badge to prevent inherited portrait sizing. Blood Trap uses Skill/bat.webp.
- Updated bat/goblin large legacy variants and aliases; other changed item art from v1.92.2 retained.
- Draw renders Flame Sword across exactly four matched gems and Gem Hammer across intersecting T/L runs; persistent special gems display the same centered art. Five-plus gold special rule and original special creation count remain unchanged.
- Gem effects use 60–68% opacity; overlays do not change tile sizing.
- Updated GAME_VERSION and patch notes.

Validation: Node 22.16.0 npm test, 83 passed; inline JS syntax checks, WebP decoding, ZIP integrity, and standalone asset equality. Browser local HTTP was blocked by administrator policy; full mobile gameplay and two-client Online visuals are not verified.

Changed: public/index.html, public/Assets/Images/Item/MonsterDrops/bat_big.webp, public/Assets/Images/Item/MonsterDrops/goblin_big.webp, package.json, test/visual-v1923.test.mjs, docs/visual-v1923.md.

# ManaRa v1.92.4 — battle feedback and artwork

Base: supplied v1.92.3 ZIP, not a live repository checkout. No deployment or merge.

- Imported 12 supplied effect icons and Bonded as transparent 256×256 WebP Q95. CG06 resized to prior CG06 canvas 941×1672 WebP Q95.
- Compact enemy intent/stat icons; high-contrast HP/ATK/Shield; replace corresponding status glyphs.
- Critical Break captures all affected names separately from original counter (which still drives DUO). Mirror cancel thresholds unchanged; canceled cast marks Ultimate Break through next turn. Queen cut-in duration 2950ms. Black-hole durability remains in logic but is not rendered on cells.
- Exact hit events for common attack and DUO paths, shield absorption and target-side replay for online; other HP loss uses snapshot fallback. Legacy competing hit animations suppressed.
- Retain 1.92.3 translucent gem overlays, server authority, room APIs, saved-game schema and existing balance.

## Validation
Node 22.16.0: 87/87 npm tests pass (4 new). Inline JS and adapter syntax checked; new WebP assets decoded. Browser smoke test attempted at local server: Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR; visual/mobile full gameplay and two-browser online replay not verified.

## Changed paths
- `public/index.html`
- `engine-adapter.js`
- `package.json`
- `test/battle-fx-v1924.test.mjs`
- `docs/battle-fx-v1924.md`
- `public/Assets/Images/Skill/critical.webp`
- `public/Assets/Images/Skill/body_guard.webp`
- `public/Assets/Images/Skill/immunity.webp`
- `public/Assets/Images/Skill/phoenix_rebirth.webp`
- `public/Assets/Images/Skill/bullion_roar.webp`
- `public/Assets/Images/Skill/shield.webp`
- `public/Assets/Images/Skill/ultimate_break.webp`
- `public/Assets/Images/Skill/untouchable.webp`
- `public/Assets/Images/Skill/sword.webp`
- `public/Assets/Images/Skill/heart.webp`
- `public/Assets/Images/Skill/hourglass.webp`
- `public/Assets/Images/Skill/skill.webp`
- `public/Assets/Images/UI/bonded.webp`
- `public/Assets/Images/Story/CG/CG06.webp`

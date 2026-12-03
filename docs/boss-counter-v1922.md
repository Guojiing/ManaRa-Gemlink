# ManaRa v1.92.2 review

Based on the supplied v1.92.1 GitHub ZIP. The standalone uses the same public/index.html and the v1.92.1 offline resolver.

| Difficulty | Poison | Chains | Holes per cast | Durability | Hole limit | Mirrors | Cancel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Easy | 4 | 4 | 1 | 1 | 8 | 4 | 3 |
| Normal | 5 | 6 | 2 | 1 | 12 | 5 | 4 |
| Hard | 7 | 8 | 2 | 2 | 16 | 6 | 5 |
| Nightmare | 9 | 10 | 3 | 2 | 20 | 7 | 6 |

A qualifying run affects orthogonally adjacent cells. The first eligible neighbor in board traversal order receives the extra poison or chain clear. The original poison heal and random gauge bonus are retained. Chain refunds go to each living gauge user. Holes yield 5 shield and contribute 2 base ATK each. At the limit the frog multiplies its attack by 1.3. The queen resolves against her current HP. At 40% or lower she uses confusion. Breaking two mirrors weakens the spell in all difficulties.

## Validation

Node 24.22.3. Run `npm test`. 78 tests passed, including 9 new cases. The queen outcome test covers 64 combinations of difficulty, HP phase and break count. Tests include server engine and room regression. Inline script syntax was checked with `node --check`. Updated WebP files were decoded, including their alpha channels. ZIP integrity was checked in Python.

Visual gameplay acceptance remains open for both target mobile viewports, including Story tutorial progression, full boss fights across modes, cut-in timing, audio, legacy save resumption, and two-browser Online play. The runtime browser could not reach the local server. These results are automated checks, not a device playthrough.

## Changed paths

- `docs/boss-counter-v1922.md`
- `package.json`
- `public/Assets/Images/Item/MonsterDrops/bat.webp`
- `public/Assets/Images/Item/MonsterDrops/goblin.webp`
- `public/Assets/Images/Item/MonsterDrops/mirror.webp`
- `public/Assets/Images/Item/MonsterDrops/moth.webp`
- `public/Assets/Images/Item/MonsterDrops/owl.webp`
- `public/Assets/Images/Skill/flame_sword.webp`
- `public/Assets/Images/Skill/gem_hammer.webp`
- `public/Assets/Images/Skill/gold_smash.webp`
- `public/Assets/Images/Skill/mirror_shuffle.webp`
- `public/Assets/Images/Skill/moth_powder.webp`
- `public/Assets/Images/Skill/owl.webp`
- `public/Assets/Images/Skill/rage.webp`
- `public/index.html`
- `test/boss-counter-v1922.test.mjs`

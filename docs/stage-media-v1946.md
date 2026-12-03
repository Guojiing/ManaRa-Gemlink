# v1.94.6 — Dungeon presentation and music

Base: packaged v1.94.5, not a direct repository deployment. No combat or save changes.

- Stage entry icons: 38 px inside 44 px buttons on Field/Dungeon cards and Prepare. Difficulty selectors: 34 px inside 40 px buttons; compact Prepare header badge.
- Dungeon card grid puts boss name and skill timing at the top, with the challenge action directly underneath, and preserves portrait, Info and locked-stage controls.
- New dungeon backgrounds `bgBoss_worm`, `bgBoss_lizard`, `bgBoss_frog`, `bgBoss_mirror` used for stage listing, Prepare, Info and battle. The supplied PNGs are center-fit to the existing 540×960 scene dimensions (WebP Q85, chosen for comparable quality; original quality setting is unknown). Existing story and tower backgrounds remain.
- Music: worm, chameleon/lizard, bullfrog/frog replaced; Mirror Queen uses new `boss3` instead of `boss1`; `sparring` on all arena battle starts including Online's shared start; both tracks selectable via existing Options music list. Tower Boss uses the supplied Definitive track: every fifth floor in Endless Tower and Tartarus, including resume; normal floor music unchanged. Existing Story route to boss themes retained.
- Validation: 135/135 Node tests; 260 non-empty inline JavaScript blocks checked with node --check. Chromium file navigation blocked by administrator; no mobile visual or live Online audio verification.

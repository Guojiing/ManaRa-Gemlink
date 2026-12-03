# v1.93.7 — DUO HUD and crystal assets

Base: provided v1.93.6 package and standalone. No remote merge or deployment.

- DUO buttons and details read the owning team's pair charge directly. The v1.93.2 post-draw override read the active team after the original renderer had restored the active side, causing wrong charge display when Team B played. Removed that override and the later text-derived DUO updater. Used state is grey, no used text; both members must be alive to be ready.
- Removed the DUO-ready cut-in call. Ready notifications use the existing independent floating overlay at both hero frame centers, once per side/pair/battle. Actual DUO cast cut-ins are preserved. Enlarged icons in the 24px button to 22px without increasing height.
- Sera's Sparring red-4+ passive had been applied with the `mountain` status key. Renamed it to `damage_reduction`, assigned explicit source Sera, kept the 5% next-hit HP reduction and defensive expiry. Legacy shield-locks with unknown/non-wall source are displayed as Shield Lock, not Mountain Wall. Corrected related UI labels and description.
- Updated 11 supplied Crystal PNGs to WebP quality 95, original game dimensions: 128x128 (10), Rainbow 120x120 (1). Existing paths retained (Ember -> amber, Mist Mirror -> mistglass). Standalone embedded bytes updated from the same assets.
- Sparring Duo panel uses locale-aware names, description, charge labels, and DUO art. Sparring info hero ultimate descriptions read v1.93.6 tier descriptions instead of legacy ULT_DATA.

Validation: npm test 120/120 (including new pair-state, Sera passive and crystal dimensions tests). Updated old compositor expectation for unknown shield-lock and isolated Phoenix test from random-match defensive buff. Full live two-device Online and mobile testing not completed.

Chromium simulated 390×844, Thai, local assets through request interception and storage stub: initialized Sparring, set team A pair 71% and team B pair 100%, verified identical button charge before/after side switch, both ready notices without cut-in, actual loaded 22×22 DUO icon, Thai Duo info text, no page errors during those steps. Not physical-device or live online testing.

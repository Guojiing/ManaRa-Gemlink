# v1.92.8 — Board overlays and PvE skill routing

- Fix frog hole placement: retry eligible edge/adjacent cells that preserve a legal move. Rejected candidates no longer consume a placement attempt or Innate protection. Keep difficulty count, cap, durability, Ignis/Innate protection and trap handling. Log actual placement counts.
- Route forest skills only for moth/owl/glow/mirror, across PvE modes. Remove redundant older forest and tower triggers so normal boss skills are not intercepted and forest skills do not double-fire.
- All board overlays are full opacity when visible; a 2.8-second discrete visibility cycle reveals the original gem. Black holes remain visible and have no durability label. Explicit Effects Off and reduced-motion settings retain static full-opacity icons. No damage, match creation or turn-balancing changes intended.
- Skill warning UX is proposed separately, not implemented in this release.

Validation: Node regression suite, focused placement/dispatch tests and Chromium CSS computed visibility checks. Full live mobile combat and online two-client play remain unverified.

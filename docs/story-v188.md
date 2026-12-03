# 1.88.0 — Story integration preview

Base: uploaded ManaRa-Gemlink-main (7).zip, 1.87.9. Story data imported from Story Expanded V5.

- Story is entered from Adventure. 6 Prologue + 14 Chapter I episodes, 16 encounter definitions.
- Campaign engine is reused; story battles use an isolated copy of SV and a separate story progress key. No campaign loot, deaths, relationship or hero unlocks are persisted from story. No rewards yet.
- Tutorial generates actual 8×8 boards and validates highlighted swaps; uses normal ultimate and duo gauge gains, scripted Valerius defeat.
- Rebel/Crystal enemies use existing enemy mechanical templates, not distinct new skill definitions. Valerius uses a boss frame and custom cut-in.
- 17 background WebP files kept byte-for-byte; BG01 uses BG02-N. Seven enemies resized with aspect ratio preserved onto 512×512 transparent canvas; BS01 Ultimate retains original transparent resolution.
- Story script/UI is outside the server engine tags; small shared guards for saving, tutorial auto and DUO are inert without an active story.
- Story dialogue is Thai only; selected tutorial/control labels bilingual. Hero/Bond/Side are placeholders.
- Offline standalone includes media; online multiplayer requires the server ZIP deployment.
- npm test: see validation output supplied separately. Browser/mobile end-to-end test blocked by runtime navigation restrictions; prototype integration not production-certified.

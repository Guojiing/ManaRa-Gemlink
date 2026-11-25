# ManaRa architecture

This is a compact source map, not a substitute for reading the affected implementation.

## File map

| Path | Responsibility |
| --- | --- |
| public/index.html | Original browser game, shared combat and local Sparring logic, UI, and references to external media; tagged scripts are also loaded by the server engine. |
| public/online.js | Online entry inside the Sparring mode menu, room UI, draft/Duo selection, HTTP polling, battle snapshots, and input forwarding. Wraps existing game functions while preserving their local behavior. |
| public/online.css | Online lobby and card presentation. |
| server.mjs | Node HTTP entry point, explicit static routes and typed Assets routes, JSON API, origin/rate/request-size checks, room timer and cleanup. |
| rooms.mjs | In-memory rooms, player tokens, draft and Duo validation, turns, revisions, duplicate actions, disconnect grace and expiry. |
| engine.mjs | Loads selected HTML scripts into a separate Node VM context per engine, provides browser stubs and random generator, calls the adapter. |
| engine-adapter.js | Disables presentation/AI in the server copy; starts combat, validates/applies combat actions, serializes snapshots. |
| test/online.test.mjs | Node tests for authorization/turns, stale and duplicate actions, timers/disconnects, invalid inputs, and complete engine matches covering the hero roster. |
| package.json | Node >=22; npm start and npm run dev run server.mjs; npm test runs node --test test/*.test.mjs. |
| Dockerfile | Node 22 Alpine runtime; runs server.mjs as the node user. |
| README.md | Setup and beta operating notes; verify UI instructions against current code. |

## Runtime flow

1. Browser opens / and loads online.js plus online.css.
2. In Sparring, the online entry opens the create/join dialog. The client also accepts a room query parameter for invitation links.
3. JSON POST endpoints /api/create and /api/join establish a room and a private player token. The client stores its session in sessionStorage.
   After joining, both players submit a roll action in the dice phase. The server rolls 1–6 per player; ties reset both dice for another round. The higher roll determines first draft pick and first combat turn. Dice results remain in room snapshots for reconnects.
4. /api/state polls state (normally every 1.2 seconds). /api/action submits an action ID and expected revision with authentication.
   In an online battle `status()` in online.js is the only writer of the turn bar and the opponent labels and runs after every draw, and `fitBoard` is measured once per battle (re-measured only on a large viewport change), so the layout never alternates between the Sparring and online wordings. `/api/stream` (a POST that stays open) pushes the room view to each player whenever its revision or presence changes; the client keeps `/api/state` only as a slow fallback poll and never lets an older revision replace a newer one. After a match ends both players can send `rematch`; when both have, `Rooms.reset` restarts the same room (same players and config) with empty teams. Rooms carry a sanitised rules `config` (mode, level, Ult level, start HP, damage, banned hero, no combo/Ult/Duo, dice every turn, first pick, turn time) chosen in Sparring before the room is created; the server applies it to the engine and the lobby shows it as rule chips. The Divine Beast is gated by a per-hero cooldown (`st.beastCd`, counted down once per own turn in `act()`; the room rule `beast` is normal / limited (4 turns) / off) and its summon and ready-again log lines travel as `blog` events. Ultimate and Duo casts, board redraw frames, swaps, pops, combos, Divine Beast summons and character chat lines (speaker and target picked once by the server) are recorded by engine-adapter.js as a short `battle.fx` timeline (last 6 batches, stamped by rooms.mjs). Both clients replay the same cut-ins and board effects from it (Skip applies to cut-ins) before drawing the new snapshot, then show a centre "turn of <player>" banner; the server adds the animation time to the running turn timer so it is not charged to the player. Per-hit numbers and opponent buff/debuff icons are derived client-side from snapshot differences.
5. rooms.mjs validates the room phase and player, then calls the engine for combat. The client applies the returned snapshot and maps its own side to the bottom.
6. The server ticks room timers every second. /health returns a basic liveness response, not a full gameplay test.

## Fragile boundaries

- engine.mjs selects HTML scripts tagged with data-manara-engine. Their order and the exact combat delay replacement matter. Browser-only effects stay outside the VM.
- The VM runs trusted repository game code, not user-provided scripts.
- The server adapter exports serverStart, serverAction, and serverSnapshot; snapshots encode Sets as __set objects for client reconstruction.
- public/online.js relies on globals including ManaArena, SV, H and existing battle functions. Its menu installer locates the custom-mode button inside #arenaLobby.
- The server serves the existing static routes and media under /Assets/Images/ and /Assets/Audio/. Asset URLs are case-sensitive.
- README's Party > Play with friends shortcut is older than the current client: the current entry is Party > Sparring > Play with friends online.

## Current operating constraints

- One Node process; rooms and rate-limit data are in memory. Deployment/restart clears rooms. No database or shared room store is configured.
- PORT defaults to 3000; MAX_ROOMS defaults to 8.
- Online mode fixes teams at four heroes each, level 10 and ultimate level 3; each team selects two non-overlapping Duos.
- Combat turn timer is 30 seconds. Connection status becomes absent after approximately 10 seconds without contact; disconnect expiry is 90 seconds since last contact.
- HTTP polling, not WebSocket. Snapshot presentation does not replay every intermediate animation.
- Campaign saves remain browser/domain-local. v1.87 migrates legacy hero IDs and retains the first pre-migration save under manara2_pre187. Online play does not award campaign rewards.
- Online rooms load the shared Sparring skill rules and Jin dice implementation in the server VM. Clients replay snapshots and effects. Hero and Ultimate levels come from room configuration. Campaign Mastery bonuses are disabled in Sparring.

## Where to start

| Task | Inspect first |
| --- | --- |
| Party/local Sparring UI or combat rules | Relevant symbols in public/index.html; engine files if shared logic or script structure changes |
| Online menu, lobby, Duo display | public/online.js and public/online.css |
| Room rules, turn ownership, reconnect | rooms.mjs and test/online.test.mjs |
| Combat calculation or snapshot mismatch | engine.mjs, engine-adapter.js, relevant HTML functions and online.js |
| Hosting, API or new asset URLs | server.mjs, Dockerfile and package.json |

Follow AGENTS.md for bounded source inspection, validation and PR handoff.

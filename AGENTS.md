# ManaRa contributor guide

## Working agreement
- Use the latest main as the starting point for a new task; work on a separate branch and deliver a focused PR. Do not overwrite another contributor's work.
- Read this file and docs/architecture.md first, then inspect only code relevant to the task. Treat the current implementation as authoritative; verify documentation when it conflicts.
- Keep changes within the request. Preserve existing game rules, saved progress, Thai/English UI, and offline/local Sparring unless the task explicitly changes them.
- One implementation owner per task. When handing off between assistants, provide the branch/commit, changed paths, remaining work, and test results instead of the entire conversation.
- Do not merge, deploy, or introduce paid services unless requested. Never commit credentials, room tokens, or player data.

## Keep context small
- public/index.html is large. Do not print or ingest the entire file into model context. v1.87 ships media in public/Assets/.
- Search for symbols, IDs, and bounded surrounding code. Use rg -l to locate files and rg -n --max-columns 240 --max-columns-preview for bounded output; a matching line can contain a huge Base64 payload.
- If necessary, create a temporary inspection copy with data URIs redacted. Edit the original source precisely, never replace it with the redacted copy.
- Do not read images/audio or regenerate assets for code-only tasks. Do not output complete files or package a ZIP unless requested.
- Do not split embedded assets or reorganize scripts as incidental cleanup: these require coordinated loader/server changes.

## Engine and online invariants
- engine.mjs extracts inline scripts tagged data-manara-engine from public/index.html and patches a particular delay expression. Changing tagged script order or dependencies can break server initialization.
- Before altering that structure or shared combat functions, inspect engine.mjs and engine-adapter.js and verify engine initialization plus combat tests.
- Online state is server-authoritative. Keep token authorization, turn checks, revision checks, and duplicate-action handling in rooms.mjs; client UI is not an authority.
- Room state is in memory in a single Node process. Restarts lose rooms; multiple instances require a separately designed shared-state solution.
- server.mjs serves explicit static routes and typed media under public/Assets/. Adding a new media format requires updating its route and MIME type.
- Online matches must not grant local campaign progression or rewards unless explicitly designed and requested.

## Validation
- Runtime: Node.js >=22; no external dependencies are currently declared.
- Run npm test after changes to combat, HTML script structure, engine adapters, rooms, API behavior, or online state handling.
- Use node --check on changed JS/MJS files. For UI changes, verify the relevant screen on a mobile viewport, TH/EN text, and return navigation.
- For online flow changes, test two independent browser sessions: create/join, draft, Duo selection, actions, and any affected reconnect/end flow. Automated tests do not prove browser rendering or real-network behavior.
- For documentation-only changes, verify paths, commands, and claims against source; no game test rerun is required.
- Report what actually ran, outcomes, and any unverified behavior. Never claim a manual or automated test passed without running it.

## PR handoff
Briefly state the problem and resulting behavior, changed areas, validation, and material limitations. Link the PR and identify any remaining user step. Keep explanations concise; do not repeat asset data or full source.

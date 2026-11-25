# ManaRa: Gemlink Tactics — v1.87 / Repo asset split

Source: ManaRa_v187_Costumes_Hero_IDs.html. This is a packaging-only variant of v1.87, not a new gameplay release. Embedded image and sound bytes are copied unchanged. Static image references and BGM now use relative URLs; three embedded SFX banks now use fetch + Web Audio decode. Existing dynamic SVGs and procedural audio remain code. Existing remote audio fallback URLs are not downloaded or changed.

## Run locally

From the folder containing index.html:

```sh
python -m http.server 8080
```

Open http://localhost:8080/ in a browser. Do not use file:// for the split version; SFX fetch may be blocked. Keep the capital A in Assets.

## Import into an existing online repo

1. Use latest main and read AGENTS.md and docs/architecture.md. Create a new branch.
2. Compare this index.html against current repo. Do not overwrite existing online client/server code wholesale. Preserve current server contracts, matchmaking, room/session, synchronization, deployment configs, and save migrations.
3. Copy/merge Assets/ into the directory actually served alongside index.html (or adjust paths consistently to the existing public root). Check old/new IDs against the server and existing saves; don't rename the remaining IDs as part of this asset-only migration.
4. Compare game changes and integrate deliberately. Test title/Party/Hero Details/Costumes/Tavern, field/dungeons/tower/Auto, BGM and all SFX banks, Sparring offline and online, old saves, and 404s. Commit and create PR with summary/test results.

## Asset layout

| Folder | Files | Purpose |
|---|---:|---|
| `Assets/Audio/BGM/` | 7 | Background music |
| `Assets/Audio/SFX/Custom/` | 39 | Custom SFX bank (V141) |
| `Assets/Audio/SFX/Elemental/` | 10 | Elemental/utility SFX bank (V140) |
| `Assets/Audio/SFX/Fallback/` | 57 | Legacy SFX bank (V131) |
| `Assets/Images/Background/` | 9 | Scene art |
| `Assets/Images/BoardGems/` | 5 | Current board gems |
| `Assets/Images/BoardGems/Legacy/` | 5 | Original/overridden art retained for compatibility |
| `Assets/Images/Boss/` | 4 | Boss art |
| `Assets/Images/Character/` | 21 | Hero portraits (original) |
| `Assets/Images/Character/NPC/` | 1 | NPC portrait |
| `Assets/Images/Costume/Chibi/Character/` | 10 | Costume Chibi Character |
| `Assets/Images/Costume/Chibi/Ultimate/` | 10 | Costume Chibi Ultimate |
| `Assets/Images/Costume/Swimwear/Character/` | 2 | Costume Swimwear Character |
| `Assets/Images/Costume/Swimwear/Ultimate/` | 2 | Costume Swimwear Ultimate |
| `Assets/Images/FoodDrink/` | 22 | Food/drink art |
| `Assets/Images/FoodDrink/Legacy/` | 6 | Original/overridden art retained for compatibility |
| `Assets/Images/Gift/` | 8 | Relationship gifts |
| `Assets/Images/Item/Crystal/` | 11 | Currency and crystals |
| `Assets/Images/Item/MonsterDrops/` | 16 | Monster/boss drops (including variants) |
| `Assets/Images/Mastery/` | 15 | Mastery icons |
| `Assets/Images/Monster/` | 6 | Regular enemy art |
| `Assets/Images/Skill/` | 10 | Skill/board effects |
| `Assets/Images/UI/` | 17 | Menu, battle controls, victory/defeat |
| `Assets/Images/Ultimate/` | 21 | Ultimate cut-ins |

## Inventory

- docs/asset-manifest.csv: every physical asset, byte size, SHA-256, image dimensions when applicable.
- docs/asset-references.csv: all extracted references (including repeated uses), source bank or original inline index, path, SHA-256.
- Audio filenames in Custom use numeric IDs to preserve the original SFX routing. Some different audio keys deliberately retain identical bytes; do not remove them merely because hashes match.
- Legacy food/gems are retained because the source assigns earlier art before later overrides. No attempt to prune game code or change asset selection order was made.
- Source uses `niamh` for Neev; this package retains that ID. Background names bgT, bgV, bgS, bgF, bgD, bgW, bgS2 retain original source keys.

## Validation

- 314 local files: 201 image files and 113 audio files (7 BGM + 106 SFX).
- All 324 extracted references map to existing files; hashes match decoded original payloads.
- 182 executable inline scripts pass node --check.
- 113 audio files recognized by ffprobe. Raster images verified with Pillow.
- Full browser smoke test could not run: Chromium blocked localhost navigation (ERR_BLOCKED_BY_ADMINISTRATOR). No real gameplay or online synchronization test was completed.
- Existing remote fallback audio and procedural/generated assets remain as in original; not a claim of completely network-independent execution.

# v1.91.2 review build

Base: 1.91.1 standalone code, with embedded asset resolver removed for repository build; assets/server files from 1.91.0 ZIP. Online dice/innate FX event paths updated in adapter and external online.js. No merge/deploy.

- Auto: existing Aurum art and Pause position; integrated settings button; five presets, target/board priorities, role-based ultimate policy and DUO. Settings stored in save. Story/Sparring disabled. Auto loop paused while settings open. Manual queued skills remain player overrides. Shield threat heuristic includes low shield. Healing is based on healer role, not a complete skill-by-skill classifier.
- Hero Details: only selected PvE/Sparring innate mode; prior 1.91.1 colored feedback, dice and compact enemy layout retained.
- Reforge: 200/400/800/1600 coins for 0/1/2/3 locks. Reroll all unlocked stat types and quality, no duplicates, preserve roll counts, compare complete sets; charge on roll. Older affixes retain exact values and are labeled Legacy, not newly rolled Mythic. New sub-options have independent rarity and quality. Special effect affixes are not implemented; design only.
- Compact themed buttons on targeted Shop, Kitchen, Forge, Bag, Challenge, Hero Details actions.

Validation: previous 55 automated tests passed; Chromium with set_content, synthetic storage and base URL tested startup, Auto HUD, applying preset, simulated arena hide, and rune core invariants. Direct browser navigation is blocked in this environment. No full actual device, audio, full gameplay or two-client online test. Previous outstanding 1.91.0 review issues remain.

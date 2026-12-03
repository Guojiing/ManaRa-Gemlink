# ManaRa 1.94.5 — status display and enemy-owned effects

Base: delivered v1.94.4. No asset or Online server protocol changes.

- Board ownership uses a per-battle enemy ID rather than a species name. Poison, skull chains, mucus, blood traps, feather locks, holes and mirrors are removed when the owner dies. Move/swap and normal removal update the ownership map. A hole is restored to an ordinary gem without the normal removal reward. Existing damage is not undone. Player traps are unaffected.
- Stun/confusion applied by the enemy cast retain separate source durations; a living or non-monster source is not removed merely because another source dies. Cleanup runs on damage, drawing, turn and death paths. Unowned scripted effects are preserved rather than assigning an invented caster.
- Party/Enemy panels, Sparring panels, portrait status docks and center overlays read the shared status compositor. The center rotates groups of up to 3 active statuses; the compact dock retains +N for overflow. Existing art is reused, with a fallback when no dedicated image exists. Beast boosts/repeat are team-wide rows, not duplicated per purple hero. Status icons are removed when effects are no longer active. Shield lock is distinct from Mountain Wall; an unverified Mountain Wall source does not receive Bruno/Aurum-specific art.
- `npm test`: 133 passed, 0 failed, including seven hazard types, same-species ownership, movement, overlapping debuffs, Cleanse and status rows. Test harness does not prove real mobile layout, Story-specific scripted hazards or two-device Online rendering.

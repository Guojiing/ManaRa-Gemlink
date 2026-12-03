# v1.92.7 — weapon and entry artwork repair

Base: supplied v1.92.6 GitHub ZIP; no repository deployment or server changes.

- Directly choose the five-color weapon art at board render time; no DOM src inspection (which failed on blob URLs in standalone). Match previews cover every participating cell; existing S=1/2/3 special-gem rules remain unchanged. T/L art takes precedence over intersecting line art.
- Use supplied generic monster/boss icons in Field, Dungeon and Prepare, including forest rerender. Lock icons remain unchanged. Separate new UI assets avoid modifying Tartarus.
- Slow 2.6-second brightness pulse, full opacity on weapons; apply pulse to the actual unified center status renderer. Stun greys the portrait and card background only.
- Repair zero-byte Body Guard image from original PNG. All skill WebP files decoded successfully. Entry art and Body Guard 256x256 Q95.
- Existing 15 weapon assets retained from v1.92.6, 256x256. Standalone embeds matching asset bytes in the original resolver, not a second override.
- Tests: 90 existing tests and four focused tests passed; browser navigation to localhost blocked by environment. No live two-client online or physical phone testing.

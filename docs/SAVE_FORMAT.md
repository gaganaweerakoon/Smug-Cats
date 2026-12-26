# Local profiles

## Keep a copy

Use the same browser profile and game location when returning to play. Private browsing, clearing browser data, changing ports or moving a local HTML file can leave a save inaccessible. Export before changing devices or replacing a build. Keep the JSON file private. Import a backup into another slot to compare runs before replacing a profile. Import replaces that slot, and reset clears the current profile and its local recovery copy. The game UI must request confirmation before calling reset.

## Data model

The runtime uses new Profile(slot) with a positive integer slot number from 1 through 99. The constructor reads a primary key named smug-cats.profile.N and a recovery key with .previous appended. The profile module never communicates with a server. Version 2 is a plain JSON object. Exports use the same representation as local saves.

| Field | Meaning |
| --- | --- |
| version | Integer 2 |
| records | Completed campaign stages indexed by 01-01 through 13-16, plus optional trial-0 through trial-12 and extra-0 through extra-1 |
| mastery | Thirteen nonnegative progress counters in hero ID order |
| cosmetics | Thirteen on/off flags |
| rewards, tutorials | Lists of short textual identifiers |
| daily | Best integer scores indexed by local dates in YYYY-MM-DD format |
| challenges | Best integer scores indexed by challenge ID |
| settings | Music, effects and ambience gains from 0 to 1, aim level 0 through 2, and Boolean mute, low, motion, flash, shake, contrast, slow and haptics flags |

Campaign position, boss records, medal totals and unlocked heroes can be derived from the completion map and content definitions. A record has score, remaining heads, best time in seconds, moons from 1 to 3, and moves. Zero time means unknown in a migrated record. One best-score replay is kept per stage. Remaining ammunition, best positive time and highest medal count are independent personal bests and may come from different runs.

Each move has a zero-based hero ID i, angle a in degrees above horizontal, power p in (0, 1] and an actions array. Each action is [tick, x, y] with both coordinates null for the forward input. Tick zero is the interval immediately after release and before the first physics step. Playback applies actions before advancing the corresponding tick. Schema checks validate ranges, shape, action budgets and order. They do not prove an imported score was earned or that a historical replay will still win on a future engine.

## Writes and recovery

The UI edits profile.data and calls save() at meaningful boundaries. It checks the Boolean result and displays profile.warning when present. A normal save preserves completed records, best scores, remaining ammo, fastest positive time, medal counts, challenge highs, mastery, rewards and tutorial history. Explicit import and reset intentionally replace progress.

A successful save uses a synchronous browser storage write. The 223 reference completion records fit in about 39,000 JSON characters, so storing two compact snapshots avoids a separate asynchronous database dependency. The save size limit is 1,000,000 characters per slot. Only save at meaningful boundaries, never every frame. The browser's own storage quota can be smaller than the total allowed by this schema.

Before replacing a healthy primary, the runtime stages the prior validated contents under the recovery key. It writes the new record in one setItem operation and checks the readback. For a fresh profile it mirrors the first successful write. A malformed primary falls back to the prior valid copy with a warning. A corrupt pair or future-version primary pauses automatic writes. A tab whose observed primary no longer matches storage refuses to write, preserving the newer copy. This optimistic check cannot lock other tabs during a write. Play in one tab per slot.

Storage access or quota failures produce a warning. A failed ordinary save leaves the current run in memory for export. export() returns validated JSON. import(text) throws for malformed data, unsupported versions or unavailable writes and replaces the in-memory profile only after a successful write. reset() returns true on successful primary deletion by replacement with defaults. A backup refresh failure is reported separately.

Version 2 saves from before the haptics option remain valid. The reader supplies false only for the missing field. A present value must be Boolean. The migration reader accepts a compact v1 interchange object with version 1, a records map of numeric scores or partial records containing score, and optional known profile fields. Absent settings receive v2 defaults. Missing moves become empty arrays, unknown times and ammunition become zero, and an absent medal count becomes one. Upgraded data is validated against the same schema before use. Unknown keys and inappropriate types are rejected.

## Verification

Run node tests/profile.cjs from the project root to check profile isolation, round trips, personal bests, migration, strict rejection, recovery, quota failures, stale tab detection and compact replay storage. CHROMIUM_PATH=/path/to/chromium node tests/profile-browser.cjs checks a temporary offline browser context at a local file origin using a real reload, primary corruption, fallback and import. These checks cover the storage module independently from game UI interactions.

## Current interface

The title screen exposes three slots. The active number is remembered using smug.slot when storage permits. A profile exported at the checkpoint remains schema version 2. The active campaign position is the first missing stage in road order. Filling a gap retains later records. Backup restoration is an explicit, confirmed import of the last healthy revision. A failed save leaves the active session exportable. A first mastery clear adds five points once. Star identifiers use star-0 through star-12 in rewards. The challenges object stores rush and endless score and count bests plus pool-YYYY-MM-DD for a day's fixed draw. Daily retains best local scores. The history screen shows the last seven winning dates. A playback is read-only. Authoring uses a volatile store. Custom portrait overrides remain independent of profiles.

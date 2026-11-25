# Companion custom missions (plan, 2026-11-24)

Status: DRAFT plan, to be refined and implemented. Nothing built or published.

## Goal
1. The Companion creates custom missions from its UI. They can be saved locally (train.json style) or loaded directly into the simulator.
2. Later, the Companion replaces the mission's internal random mission generator.
3. In the future: live map of users, click a user to invite them to share the mission.

## Principles (user, 2026-11-24)
- The mission already reads custom-mission dispatch text, in the language chosen in the custom mission or the voice language. A table value can become a local and be used with no keys. The user writes in their own language.
- The address is only a text string. The position is sent as coordinates.
- No size concerns. The Companion sends a mission code defining the mission, optional values of any mission ID, and optionally extra objects (to place by hand).
- The Companion can ask to skip the query (`SKIP_QUERY`), so the mission does not verify the location (see multiplayer logic).
- Needed: a hybrid between the current multiplayer (works, little customization) and custom missions (train.json).

## Wizard (7th main button, "Custom mission wizard") and the script contract

| Step | Content | Script fields |
|---|---|---|
| 1 | Mission type (available list or random) + dispatch text | `CUS_ID_CARD`, `CRASH_VARIABLE`, `SCENE_VARIANT`, text, `CUS_DISPATCH_LANGUAGE` |
| 2 | Location: map, coordinates, random (query compatible with the mission) or dropdown to choose the query (location type); if random, show which | `CUS_ACCIDENT` LAT/LON, address string, `SKIP_QUERY` |
| 3 | Misc: injured, fire, waving man... | `CUS_INJURED`, `VARAMBUAVAIL`, `VARFIREAVAIL`, `VARPOLICEAVAIL`, fire / waving man variables (to verify) |
| 4 | Additional objects, Add button, up to 15 | `OBJECT1..15` with LAT/LON |
| 5 | Save custom script (rendered like train.json) or send to the mission | train.json layout from `tools/train-script-format.js`, `SCRIPT_BUILD` raised; or direct channel |

## Phases
**Phase 1 - make a Companion-sent custom script work.** First step, testable as a standalone mission. Questions:
- Does the simulator reread a rewritten train.json without restart, or must the mission be reloaded?
- Must the update index be regenerated after each write?
- Are the Companion-generated layout and `SCRIPT_BUILD` accepted by the mission (`MIN_BUILD` check)?
- Direct channel without a file: a work-folder table `table_R&E_*.json` read with `open_table` (text cannot travel through LVARs). Hybrid of multiplayer and script: mission code + optional values + extra objects.

**Phase 2 - wizard.** 7th button, 5 steps. Companion checks: object model validation (including uninstalled 30West models), coordinate sanity, maximum of 15 objects.

**Phase 3 - Companion replaces the random generator.** Same channel as phase 1. Open point: random location needs a table "mission type -> compatible queries", exposed by the mission or known by the Companion.

**Phase 4 - live map and invitations.** Depends on identity and network. For now only avoid precluding it (for example an optional recipient field in the mission code).

## Open points / tests, in order
1. Reread of a rewritten train.json; reload requirement.
2. Table path: atomic write (temp file + rename) and a revision counter like `L:HMC_DATA_REV`; verify the mission never reads a half-written table.
3. Exact variables for waving man and fire (check `CUSTOM_SCRIPT_TRAIN.md`; not yet confirmed).
4. Version handshake: the Companion refuses to generate for a mission older than `MIN_BUILD`.

## References
- `docs/architecture/CUSTOM_SCRIPT_TRAIN.md`, `docs/architecture/SHARED_DATA.md`
- Macro `multiplayer` in `mission-src/macros/14-shared-runtime.json`
- Companion: `TrainScriptService.cs`, `CompanionViewModel.TrainScript.cs`, `UpdateIndexService.cs`, folder `train-backups`

## Multiplayer: live map and mission sharing (future, user decisions 2026-11-24)
- Backing service: the Cicers OSM server, which will probably act as the interface between players.
- Privacy: everything will be documented. Every function is activated manually by the user. The user chooses a nickname or the Discord nick; the Discord nick comes from the Cicers OSM server after the user enters the API key.
- Model: this MP works almost like a custom mission or a reload of a saved game, far more advanced than the current MP by VAR. No real-time event sync; each client plays its own copy from the shared mission package.
- Restart: loading a shared mission normally requires restarting the mission. To be tested whether it can be avoided: if the dispatch is not loaded yet, a live load should be harmless. TO TEST.
- Still needed (from the earlier analysis): presence and invite protocol, versioned and validated package (models, coordinates, max 15 objects, sanitized text), `MIN_BUILD` handshake, rate limits, block/report.

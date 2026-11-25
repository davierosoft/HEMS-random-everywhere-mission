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

## First implementation (2026-11-25, Companion sources, not published, simulator test pending)

Method chosen: the Companion generates a train.json-format script from the installed `train.json` (template), replacing only the values of the editable areas. "Send to simulator" writes one fixed file, `companion custom mission.json`, beside `everywhere_all.json` and rebuilds the mission index; no change to the mission was needed. A fixed name keeps one entry in the mission list; whether a rewritten file is reread without restarting the flight is TO TEST. Saved definitions: `<data storage>/custom-missions/<id>.json`.

Wizard (home tile CUSTOM MISSION; LIVE MISSION is a disabled tile): 1 type (incidents / secondary missions / injured only, mission, variants); 2 dispatch (customize = definition 999 copied from the chosen mission, texts, reading language); 3 location (coordinates = SKIP_QUERY 1; random = SKIP_QUERY 0; simulator map and query choice only with customize); 4 scene (injured count, fire, waving, bystanders only with customize; vehicles as the mission allows); 5 injured models; 6 hospital, rescue and mountain rescue points; 7 additional objects (30 max, only with coordinates). The helicopter start empty writes START [0,0], which hides the teleport button of the briefing.

Models offered: the data lists of the installed mission plus the other titles of Community packages that hold one of them; missing ones in red; manual name and fallback allowed. Encrypted or official simulator packages cannot be read and show as missing.

Not covered yet: address text as a separate field, map picker in the Companion, literal create_object titles of the mission outside the data lists.

Simulator tests: send and load; reread without restart; custom 999 copy of a built-in mission (fields not copied by the template loop, for example conditions, are lost); random location; map pick; SAR custom (CUS_SAR_START); START [0,0].

## Owner review round (2026-11-25, Companion sources, not published)

- Categories are the tablet groups (`browse_category1`: RTC, MEB, MEO, JOB, SPORT, SAR, SECONDARY, IO) plus CUSTOM (any mission as starting scene, texts required). Each group also offers a random mission (texts required); random mission and variants are drawn by the Companion at send or export.
- No "customize" switch: any changed value (texts, injured, fire, waving, bystanders, mountain, query, simulator map) makes the script definition 999.
- Fields follow what the installed mission reads: scene variant only where the scene reads `MISSION_SCENE_VARIANT` (1-5, 19, 69, 76) or CUSTOM; rescue point only where the scene reads `rescue_location`; mountain rescuer point only with mountain yes; destination hospital never for secondary missions (the script's `CUS_HOSPITAL` is ignored for `MISSION_NUMBER` 4).
- Injured: the mission draws the number up to `max_injured` (a 999 copy adds one to the value); 0 in the wizard writes 3.
- Map: OpenStreetMap street tiles and Esri World Imagery, cached in `<data storage>/map-tiles`. Esri terms to be confirmed before publication.
- Start point farther than 1 NM from the helicopter: the Companion asks; "No" writes START [0,0].

## Owner review round 2 (2026-11-25)

- The injured of the definition are a set (up to 10): fewer than the injured of the mission are used in order, more are drawn; a valid sex and age of an entry win over the mission. The wizard proposes both from the injured lists of the mission.
- The simulator map location mode is no longer offered; old definitions are moved to coordinates and a random mission is not drawn among those that need it.
- The rescue point field is shown only for missions whose `location_name` is `rescue_location` and describes the arrival on scene (macro `residential`: police and rescuers gather there; with 3 injured they and the ambulance go there, with 1-2 the ambulance goes close to `accident_location`). It is not the midway handover point, which is chosen during the mission.
- "manual" waving person / bystanders is shown only for missions that declare it and cannot be selected.

## Direct send to the running mission (2026-11-25, mission 0.997 170.61 local test, runtime pending)

User requirements: "send to simulator" must not need the mission list; the Companion takes the place of the dispatcher. It works only with a CARLS (5G or area WIFI) link, it proposes the custom dispatch (or replaces the one not yet accepted), and with a mission in progress it waits for the crew to be available. The earlier method (writing `companion custom mission.json` and rebuilding the index, see "First implementation") is removed; export to a script file stays.

1. The mission (`mission-src/macros/28-companion-mission-link.json`, started in `objective1` before the CARLS/wifi wait) publishes `L:HMC_CUSTOM_STATE` and changes `L:HMC_CUSTOM_READY` between 1 and 2: 0 no CARLS/wifi link; 1 no dispatch accepted yet; 2 busy; 3 available again after a mission (same conditions as `ready dispatch`).
2. `--custom-mission-send <seq>` of the runtime waits without time limit for state 1 or 3 (output `WAIT -1` no mission, `WAIT 0` no CARLS, `WAIT 2` busy), writes `L:HMC_CUSTOM_SEQ` (output `SEND <state>`) and waits up to 180 s for `L:HMC_CUSTOM_ACK_SEQ`. `L:HMC_CUSTOM_ACK_RESULT`: 1 dispatch offered, 2 table refused, 3 failed, 4 not available (the Companion waits again). The wait is cancelled from the Companion.
3. The Companion writes `table_R&E_companion_mission.json` in the work folder (data name `Companion_Mission_Table`) before each request: `contract` 1, `seq`, `id_card`, `variant`, `scene`, `skip_query`, `ambulance`, `fire`, `police`, `teleport` (0 never, 1 farther than 10 NM, 2 always), `hospital_name`, `language`, `<point>_lat`/`<point>_lon` for `start`, `accident`, `rescue`, `helirescuer`, `hospital`, `sar` (0 = none), arrays `injured` and `objects` (same records as `train.json`), and `definition` only for ID 999.
4. `companion mission propose` sets the variables of the script and offers the dispatch without reloading the mission; acceptance loads it through the normal flow. The teleport is not made here (see "Start position teleport").

### Start position teleport (user rules, 2026-11-25, mission 0.997 170.62 local test)

The wizard step 3 has "Teleport to the start position": only if farther than 10 NM (default), always, never. The teleport happens only when the dispatch is accepted (`accept_dispatch` calls `companion mission teleport on accept`), never at the proposal. When it is due at the proposal the dispatcher opens a popup (`companion mission teleport ask`); with no answer the teleport is made. The distance is measured again at the acceptance, and only the proposed dispatch is moved. The earlier question of the Companion beyond 1 NM is removed. An exported script with "never" has START [0,0].

Known limits: custom objects and vehicles restart after the reload of a second dispatch (`companion_extras`, VFX position not moved); custom leftovers are cleared by `randomize`, not by a manual mission selection on the tablet; a proposal overlapping the generation of the next dispatch is not excluded.

Simulator tests: messages without CARLS and with a mission in progress; proposal before the first acceptance and replacement of an offered dispatch; acceptance and load; proposal when available after a mission; second send; teleport popup answered yes, no and not answered, for the first and a second dispatch; arrays `injured` and `objects` and the struct `definition` read from the table; teleport; listener alive after a reload.

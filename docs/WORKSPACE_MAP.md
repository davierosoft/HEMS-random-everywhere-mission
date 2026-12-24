# HEMS workspace map

This repository ships an HPG mission for the H145. The simulator consumes `everywhere_all.json`, while coding work should use the smaller owned sources and documents below.

## Root files

| Path | Ownership and contents |
| --- | --- |
| `everywhere_all.json` | Generated HPG deployment artifact. Contains metadata, macros, tables, threads, locations, objectives, briefing, and embedded icons. Do not edit directly. |
| `mission-src/` | Editable modular source for every root section of the artifact: `macros`, `data`, `threads`, `icons` and the remaining root keys (`root`). |
| `train.json` | Custom mission script: sets the `CUS_*` variables and objects, then loads the mission. Incident list kept aligned by `tools/sync-train-accidents.js`; contract and audit in `docs/architecture/CUSTOM_SCRIPT_TRAIN.md`. |
| `DEVELOPMENT_RELEASE_CHECKLIST.md` | Blocking HPG syntax, state, subsystem, and release constraints. |
| `CHANGELOG.en.md` | Canonical technical release history. |
| `CHANGELOG_USER.en.md` | Public-facing changelog; update on request and at every publication with a noteworthy change (AGENTS.md). |
| `ui-texts.json`, `uitexts/` | Screen texts of the mission with their keys and the DE, FR, IT translations (`docs/architecture/UI_TRANSLATION.md`); written by `tools/ui-texts.js`. |
| `basepack assets/` | RANDE object packs published with the release (Git LFS), with manifests and checksums. |
| `starting point/` | Read-only original-behaviour baseline (AGENTS.md). |
| `outputs/`, `.workspace-state/` | Ignored local builds and tool state; keep only recent builds. |
| `voicepacks/` | Text voice packs of the Mission Companion (`EN.xml` base pack with every key of the mission, `DE.xml`, `FR.xml`), canonical from 2026-11-03: the Companion reads them from here in its next releases; until then both repositories are updated. Checked by `tools/voice-texts.js` and the pack tests; `tools/sync-pack-texts.js` writes the mission texts into the base pack. See `voicepacks/README.md`. |
| `basepack/` | Sound content of the mission pack in the pack folder structure (`Simobjects/Airplanes/<model>/Sound` or `Soundai`): all wav files and `sound.xml` / `soundai.xml` of mission 0.997, the newest file wins; names are runtime identifiers. The Mission Companion installs missing wav files and entries from here. See `basepack/README.md`. |
| `docs/` | Durable architecture, testing, and renderer references. |
| `docs/architecture/DEVELOPMENT_WORKFLOW.md` | Development checkpoints, CI, PR delivery, and validated-release boundaries. |
| `docs/testing/VALIDATION_STATUS.md` | Current artifact identity, confirmed evidence, and pending simulator sign-off. |
| `docs/architecture/PERFORMANCE_OPTIONS.md` | Settings PERFORMANCE section: impact monitor sampling and altitude gate, BASIC/ADVANCED log level. |
| `docs/architecture/VOICE_APP_MODE.md` | Voice app mode with the HPG Mission Companion: counters `L:<role>APP<n>` read by the program, the `voice ...` macros, the radio context variables, messages still to wire, defects found. |
| `docs/architecture/SPEECH_ACTIONS.md` | Draft of the mission side of the speech bridge of the Companion: inventory of the 34 user action ids (58 definitions, `speech-actions-inventory.json`), voice classes, draft `MissionSpeechContract` declaration (`L:HMC_SPEECH_*`), the open point on where the availability condition lives, simulator tests T1-T4. Implemented in the mission sources (169.70, see "Implemented"); runtime pending. |
| `docs/architecture/CHECKLIST_CHAIN.md` | Checklists of flight manual section 4 (interior check to engine shut-down): order, hand-over, 49-character rows, variables used, choices and timers. |
| `docs/architecture/KIT_WEIGHTS.md` | Payload stations: crew by sum and difference, kit masses per station, option `KIT_WEIGHTS` on the technical page, the thread that keeps them in line. |
| `docs/architecture/ROAD_APPROACH_ROUTES.md` | Approach points `wpc`, `wprescue`, `wph`, `wpt` taken from route arrays by `road nodes generator`. |
| `docs/architecture/SAR_VISUAL_HINTS_AND_MISSIONS.md` | SAR visual hints around the victim, `sar_objects` static, custom SAR missions 65-68. |
| `docs/architecture/FLIGHT_REPORT_2026-10-20.md` | The defects found in the flight of 2026-10-20 and what changed: the heli rescuer secures first, the pick-up route, the patient on foot with a heli rescuer, the progress bar everywhere, the radio reminder, the heli rescuer place, SAR found, hospital, pick-up and organ calls, the work light, the first-run defaults rule. |
| `docs/architecture/FLIGHT_REPORT_2026-10-21.md` | The answers of 2026-10-21: the time bar of the organ, team and blood missions, the work light after the fire fighters, the pages of the checklists on the fire buttons, the terrain test of the heli rescuer, the incidents 69-74 and the secondary missions 101-102. |
| `docs/architecture/PATIENT_DEMOGRAPHICS.md` | Clinical record of an unvisited patient and the sex and age rules by the wording of the dispatch (`accident demographics`). |
| `docs/architecture/SHARED_DATA.md` | Shared hangar and hospital waypoints and offline database changes: the git folder `shared-data/`, the table the Companion app writes, the loader macro and what the simulator proved about `fetch` and tables. |
| `shared-data/` | Shared hangar/hospital waypoints (`waypoints.json`), changes to the offline databases of the H145 (`db/<type>.json`) and `manifest.json` (revision and hashes); maintained with `tools/shared-data.js`, downloaded by the Companion app. |
| `docs/architecture/OPERATIONS_AUDIT_2026-11-04.md` | Audit of crew and helicopter rescue procedures against the real ones, mixed operations, voice gaps and UI usability, with a prioritised roadmap (no source changed). |
| `docs/architecture/GROUND_RETURN_GATE.md` | Why the crew and the heli rescuers walked to a helicopter that landed far away (report of 2026-11-03), the margin of the landing spot of the ground operations and where it was missing, the gate `ground return gate` with its call sites and the user choice, what is not covered. |
| `docs/architecture/DEBUG_HANDOFF_2026-09-12.md` | User-requested handoff: preserved behavior, ownership and next debug work. Read before changing the P1-P3 integration. |
| `docs/architecture/CICERS_WORKSPACE_OPTIMIZATION.md` | Technical report covering workspace modularization, safeguards, validation, and residual limitations. |
| `tools/` | Dependency-free assemblers, scope guards, validators, and regression tests. |
| `standalone-tests/` | Self-contained HPG missions used for isolated runtime checks (e.g. dynamic-object `VAR` probing). Not part of `mission-src/`, not built by `mission-workspace.js`, not covered by release/scope tooling. |
| `.githooks/` | Local safeguards: pre-commit permits `main`, `dev` and translator branches `pack/*` (own pack only) and runs workspace checks (a targeted subset for doc-only commits); pre-push rejects every branch destination other than `main`, `dev` and `pack/*`. |

## Macro modules

| Module | Contents |
| --- | --- |
| `01-bootstrap-settings.json` | Version/custom settings, CICERS integration, service selection, startup fallbacks. |
| `02-save-load-presets.json` | Save/reload, persistent mission presets, aircraft-profile persistence. |
| `03-aircraft-crew-checklists.json` | Aircraft setup, boarding, engines, fuel, weights, audio, crew configuration. |
| `24-speech-bridge.json` | Speech action bridge for the Mission Companion (generated by `tools/speech-bridge.js`): `speech bridge start` / `speech bridge loop` (mailbox, session, ready), `speech availability` (button exists + its show_condition), `speech action run` (`trigger_user_action` of the requested code), `speech availability clear`. Setting `SPEECH_COMMANDS`, default on. |
| `25-flight-constraints.json` | Flight constraints of the patient on the stretcher (doctor review v2, option `FLIGHT_CONSTRAINTS`): `flight constraints start` / `loop` / `sample` / `limits` / `penalty` / `tablet` / `reset`; design in `docs/architecture/FLIGHT_CONSTRAINTS.md`. |
| `26-vox-glitch.json` | ICS VOX glitch of the crew headsets (random noise bursts, crew asks to check the VOX, operator fix and comm check): `vox glitch start` / `loop` / `ready` / `burst`, `vox pick crew`, `vox say`, `vox comm check`; design in `docs/architecture/VOX_GLITCH.md`. |
| `27-ambulance-additional.json` | Additional ground ambulances 3 and 4: the macro family of ambulance 2 cloned (`Ambulance3/4`, `park_ambulanceN`, `park_ambulanceN_scene`, drive, restart, secondary rescue, scene spacing) plus `ambulance next free` and `call additional ambulance` (HEMS medical page button CALL AMBULANCE). Design in `docs/architecture/AMBULANCE_ADDITIONAL.md`; test `tools/test-ambulance-additional.js`. |
| `28-companion-mission-link.json` | Companion custom mission: publishes `L:HMC_CUSTOM_STATE`/`READY`, reads the work-folder table on a new `L:HMC_CUSTOM_SEQ` and offers it as a dispatch without reload (`docs/architecture/COMPANION_CUSTOM_MISSIONS.md`) |
| `29-companion-helipad.json` | Helipad actors run by the Mission Companion: presence probe, reset, one command sender per slot (`docs/architecture/COMPANION_HELIPAD.md`) |
| `23-payload-weights.json` | Payload station weights: `station weights recompute` (seat LVAR presence, hoist flags, kit masses), `kit weights target`, `set station weight` (hoist flags), `station weights read`. |
| `22-checklists.json` | Tablet checklists of flight manual section 4 (interior check to engine shut-down, IFR procedures), the checklist main page and hand-over macros. |
| `15-debug-and-df-ui.json` | Debug Center plus CARLS Direction Finder controls, renderer, and DF-station database UI. |
| `04-dispatch-tablet-ui.json` | Tablet pages, settings, mission lists, and keypad events. |
| `05-navigation-queries.json` | Nation/accident queries, positional queries, hospital/helipad transfer lists, ambulance/user destination selection. |
| `21-poi-location-generators.json` | Procedural point-of-interest and terrain location generators for scene generation. |
| `06-scene-generation.json` | Incident profiles, random assets, people, vehicles, VFX, SAR scenes. |
| `07-patient-medical.json` | Patient creation, physiology, treatment, CPR, identity, multi-patient state. |
| `08-ground-response.json` | Ambulance, police, fire, travel, parking, handover, secondary rescue. |
| `09-hoist-ground-ops.json` | Hoist, skid/ground operations, heli-rescuer and crew choreography. |
| `30-ground-ops-rear-crew.json` | Ground operations of the 4 and 5 crew helicopters. |
| `10-transfer-special-missions.json` | Patient/organ transfers, ELT, special missions, midway loading. |
| `11-mission-lifecycle.json` | Dispatch objectives, cancellation, reporting, RTB, RescueTrack updates. |
| `12-marshalling.json` | Base/hospital/technical marshaller state and animation. |
| `13-crew-emergency.json` | Crew LifeScore, fatal replacement, emergency recovery and routing. |
| `14-shared-runtime.json` | Shared repeated blocks and uncoupled runtime helpers. |
| `19-location-diagnostics.json` | Automatic location history and rescue fallback diagnostics. |
| `20-runtime-regression-overrides.json` | Hoist ground impact monitors (measured descent rate of the hook). Rules of the cable casualties in `docs/architecture/HOIST_CABLE_CASUALTIES.md`. |
| `17-multipatient-runtime.json` | Generic five-patient registry, single-writer allocation queue, transport tickets, CPR leases, and clinical event history. |
| `18-hems-patient-selection.json` | HEMS patient selection by lowest current LifeScore among patients not already transported by ground. |

## Data modules

| Module | Contents |
| --- | --- |
| `01-persistence-tables.json` | Debug, mission preset, aircraft-profile, and independent saved-profile tables. |
| `02-waypoints-and-categories.json` | Hospital/hangar/accident waypoints and browse categories. |
| `03-people-and-names.json` | Casualties, civilians, responders, and generated names. |
| `04-vehicles-and-scene-assets.json` | Response vehicles, barriers, lights, transport, wrecks, scene pools. |
| `05-health-profiles.json` | Numbered primary medical/pathology profiles health1-health15. |
| `05b-health-profiles-continued.json` | Numbered primary medical/pathology profiles health16-health107 (split to stay below 1 MiB). |
| `06-special-health-and-messages.json` | Secondary/Halloween profiles and status/CARLS messages. |
| `07-speech-commands.json` | Generated voice command phrases in five languages (`speech_commands`). |

## Thread modules

| Module | Contents |
| --- | --- |
| `01-startup-and-dispatch-triggers.json` | Startup, fuel, connection and RescueTrack monitors; dispatch triggers (Acceptdispatch 0, Ready dispatch 5 and 6, Stop dispatch 7, NEW DISPATCH, MFD display and delete). |
| `02-carls.json` | CARLS radio threads: startup, home, connected, popup (Sending request / Request sent), STS, GRP, STP, DF. |
| `03-flight-monitors.json` | PFT, landing classification, VNE, FLI, Vtoss, Vy, attitude, engine pairs. |

## Icon modules

| Module | Contents |
| --- | --- |
| `01-interface-icons.json` | Small interface icons (save, LEDs, wifi, vehicles, bars, options, sliders). |
| `02-tablet-and-carls-backgrounds.json` | Tablet home and CARLS background images. |
| `03-vital-gcs.json`, `04-vital-respiratory-rate.json`, `05-vital-body-temperature.json`, `06-vital-blood-pressure.json` | One vital-sign image each (opaque base64). |

## Root modules

| Module | Contents |
| --- | --- |
| `01-header.json` | title, id, author, start_info, aircraft, applicable, api_version, locations, objects, userActions. |
| `02-objectives.json` | Mission objectives. |
| `03-briefing.json` | Briefing widgets. |

## Change flow

1. Assert the branch (`dev`; `main` only for stable work) and the single worktree, inspect Git status, and declare semantic scope.
2. Locate the owner with `mission-workspace.js locate`; read only that module and its callers.
3. Snapshot mission scope and patch the owning module. Prepare a one-use draft intent before intermediate builds; only an explicitly requested artifact delivery uses a higher release intent. Drafts do not advance delivery history.
4. Inspect the artifact diff, require byte equality and explicit semantic allowlists, then pass the static release gate.
5. Run focused checks, then `npm test`, `git diff --check`, and the affected simulator matrix. Package only after actual runtime sign-off. The consistency gate keeps manifest ownership, module counts, docs, scripts, and AGENTS limits synchronized.
6. If the user asks to sync development code while testing, push `dev` (CI must pass). Report runtime as pending; do not rebuild an unchanged mission, publish a release, or commit generated `outputs/`.

This layout keeps opaque icons and inactive subsystems out of normal model context, gives each macro one owner, and makes accidental cross-subsystem edits machine-detectable.

# HPG dynamic-object state contract

This is the repository reference for every dynamic-object `VAR 1` and `VAR 2` visual state documented by HPG's *H145 Mission System Documentation*, pages 13-15. It is a development rule, not a suggestion: do not infer a title, an animation number, or an undocumented state from an object's appearance.

## General object variables

The HPG mission system maps `VAR 1` and `VAR 2` to object-specific simulation variables. `COUPLED`, `MODE`, `WP INDEX`, `VELOCITY X`, `VELOCITY Y`, and `VELOCITY Z` are control variables, not visual-state aliases. A state not listed below needs evidence from the current HPG object package or its documentation before use.

## H145 Crew

Create every crew, pilot, and stretcher actor with `title: "$TITLE Crew"` and the livery-compatible crew fallback. The visual role is selected by `VAR 1`; there is no `$TITLE Pilot` object title.

| VAR 1 | Visual state |
| --- | --- |
| -1 | Hidden |
| 0 | HEMS standing |
| 1 | HEMS standing with backpack |
| 2 | HEMS walking |
| 3 | HEMS walking with backpack |
| 4 | HEMS crouching on ground |
| 5 | HEMS crouching on ground with backpack |
| 6 | HEMS crouching on ground with backpack on ground |
| 7 | HEMS waiting |
| 8 | Stretcher, no patient |
| 9 | Stretcher, patient |
| 10 | Stretcher walking, no patient |
| 11 | Stretcher walking, patient |
| 12 | Stretcher standing, no patient |
| 13 | Stretcher standing, patient |
| 14 | Pilot standing |
| 15 | Pilot waving |
| 16 | Pilot walking |

`VAR 2` applies to pilot states (HPG documents VAR 1 values 14-17): `0` black pilot with headset, `1` black pilot with helmet, `2` white pilot with headset, `3` white pilot with helmet.

## H145 Injured Human

| VAR 1 | Visual state |
| --- | --- |
| -1 | Hidden |
| 0 | Injured human in pain |
| 1 | Injured human packed into hoistable stretcher |

## H145 Waving Civilian

| VAR 1 | Visual state |
| --- | --- |
| -1 | Hidden |
| 0 | Civilian waving |

Set `L:WAVING_CIVILIAN_STOP` to `1` to stop the waving animation.

## H145 Flare

| VAR 1 | Visual state |
| --- | --- |
| -1 | Hidden |
| 0 | Smoke automatic: on at high-visibility setting, off at realism setting |
| 1 | Smoke on in both settings |

## Required implementation checks

1. Translate an operational instruction to the table before editing. For example, "crew walking with backpack" is H145 Crew `VAR 1: 3`.
2. Preserve an actor's object title while changing visual role. In three-crew destination handling, the copilot remains `$TITLE Crew`, uses `VAR 1: 14` standing and `VAR 1: 16` walking, and may use the documented pilot `VAR 2` skin value.
   In four- and five-crew operations pax3 is a rear crew member: it uses VAR 1: 1 standing with backpack, VAR 1: 3 walking with backpack and VAR 1: 5/6 crouching, exactly like hoist_crew. Pilot states (14-16) on pax3 turn the model into a pilot; branch on CREW. Ambulance medics and stretchers (Airbus H145 Medic, Airbus H145 Medic Stretcher) do not use the H145 Crew table at all: medic VAR 1 0 standing, walking only through drive_object VAR1: 1; stretcher VAR 1 0/1 the same way with VAR 2 0, 1, 3 for the carried load.
3. Add or update a structural regression check whenever a mission path relies on a visual state. The check must reject invented titles and verify the required `VAR 1` transition.
4. Do not use an object state absent from this reference until the current HPG documentation or installed object package proves it.
5. If repeated analysis cannot isolate a failure and a dynamic `drive_object` field is implicated, create or propose an external minimal matrix before changing production choreography.

## Rescue vehicles: VAR 2 = crew on board (user rule of 2026-12-11, runtime PENDING)

68PonyGT values: 0 empty, 1 driver, 2 driver and passenger, 3 passenger only. A vehicle moves with its driver: every `drive <vehicle> safe` macro sets 1 when the value is 0. When the operator is created outside the vehicle sets 0. Vehicles without this variable ignore it.

RANDE medics (list `medic_titles`, mixed with `Airbus H145 Medic`, user approval in the simulator 2026-12-11 reported by the model chat): `VAR 1` 0 standing, 1 walking, as the HPG medic. RANDE stretchers: same VAR values as `Airbus H145 Medic Stretcher`, no conversion (model H145_Human.xml: VAR 1 0 standing, 1 walking; VAR 2 0 empty, 1 bag, 2 lying patient, 3 packed patient). Mobile alternative to it, 50% when installed.

## RANDE objects: install check (2026-12-11, sources, not tested in the simulator)

Each RANDE object is its own Community package. Macro `rande objects check` (called by `addon check`) fetches the `aircraft.cfg` of every title the mission uses, sets `rande_ok_*` (OK/NO) and lists the missing titles in `RANDE_MISSING`. A new RANDE title needs its own fetch there.

Missing object: public -> `stdcivils`; traffic and crashed cars -> the historic cars; medics -> left out of `rande_medic_pool`; horse -> `30West Horse`; casualty -> `Airbus H145 Injured Human`; medical props and ball -> not created. The sports field mission (`injured_football`) is not offered when neither player casualty is installed.

RANDE stretchers, patient: `VAR 3` (0-32) selects the casualty (list in msfs-model-converter `OBJECTS_2026-12-12.md`). The mission sets it from the casualty of the slot (`rande patient var`) and writes `L:HMC_PAD_PATIENT` for the Companion. RANDE medics include `RANDE Medic Doctor` and `RANDE Medic Surgeon 2` (user order of 2026-12-12).

RANDE stretchers, hidden: `VAR 1` -1 (visibility `THROTTLE > -0.5` in the model). `Airbus H145 Medic Stretcher` shows nodes only near 0 and 1, so it hides with 3 or -1; RANDE with 3 stays visible and walks. Keep writing -1 for every RANDE stretcher to be hidden.

Packed casualty (user order 2027-01-01): in `from_any_injured(2/3)_to_ready_for_transport`, a casualty with `variable_compatible` no is replaced under the same object name by the RANDE stretcher (`VAR 3` person, `VAR 2` 2 then 3). `rstr_pack1/2/3` = 1 marks it; no wound, consciousness or injured-state `VAR` may be written to it. Companion link: the Companion sets `L:HMC_PACK_CAP` 1 when it can show empty stretcher plus patient; the mission then creates its stretcher with `VAR 1` -1 and publishes `L:HMC_PACK_MASK` (bits 1, 2, 4 = slots 1 to 3) and `L:HMC_PACK_VAR1/2/3` (person). The Companion removes its pair when the bit clears. `L:HMC_PATIENT_PACKED` does not apply to these slots (it acts only on `VAR 1` 1).

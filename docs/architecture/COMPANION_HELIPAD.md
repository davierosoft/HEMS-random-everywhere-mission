# Helipad operations through the Companion

User request of 2026-12-10 ("tutto insieme"): with the Companion running, every helipad load and unload (medic, stretcher,
crew, medical bag) is created and moved by the Companion, because mission objects fall to the ground under a rooftop pad.
Without the Companion the mission behaves exactly as before. Runtime PENDING.

The choreography (who goes where, in which order, doors, seats, voice) stays in the mission. The Companion only creates,
moves, turns, sets VAR 1 / VAR 2 and removes the objects the mission asks for.

## Presence

The Companion writes `L:HMC_PAD_BEAT`, a counter, every second. The mission uses the Companion for an operation only when
the counter changes (read it twice, 2.5 s apart) and decides once per operation: it never mixes its own actors and
Companion actors. A create without an answer in 5 s, or with a negative one: the mission clears that operation
(`L:HMC_PAD_CLEAR`) and runs it with its own objects.

## Slots (n = 1..12)

One slot is one actor. The mission writes the values and then `SEQ`, a new number greater than 0 for every command.

| LVAR `L:HMC_PADn_` | Writer | Meaning |
|---|---|---|
| `CMD` | mission | 1 create, 2 walk to LAT/LON, 3 turn to HDG and set VAR1/VAR2, 4 remove |
| `KIND` | mission | create only: 1 `Airbus H145 Medic`, 2 `Airbus H145 Medic Stretcher`, 3 crew (`<aircraft title> Crew`, else `Airbus H145 ADAC Crew`), 4 `Airbus H145 Medical Bag`, 5 `RANDE Stretcher Hospital` (porter built in; same VAR1 (0 stands, 1 walks) and VAR2 (1 bag, 2 patient, 3 packed patient) as the HPG stretcher, checked in both model files; refused: the HPG stretcher) |
| `KIND` 6, 7 | mission | Companion proposal of 2026-12-21, mission side NOT implemented, runtime PENDING (V3 titles provisional): 6 firefighter, 7 police. Titles are chosen by the Companion (V3 without country) and never travel in LVARs. KIND 6 `VAR2` = scene (0 no fire = title without mask, 1 fire = title with mask, 2 road accident = first firefighter takes the shears `VAR1` 5 if `VAR1` is 0, 3 apartment = axe `VAR1` 3 at random 50%); `VAR1` 0 stands, 1 walks, 2 kneels, 3/4 axe, 5/6 shears, 7/8/9 jet low/horizontal/high; `VAR1` -2 on create or on CMD 3 = the Companion picks the jet from the distance to `FLAT/FLON` (<=8 m 7, <=25 m 8, <=28 m 9; farther: walks to 26 m, then jet) and turns to the target. `FLAT/FLON` = fire VFX position or fire base, written by the mission. KIND 7 `VAR1` 0..4, `VAR2` 0/1 vest. A refused create (title missing) is answered with `-SEQ` and the mission uses its own objects. |
| `LAT`, `LON` | mission | create: place; walk: target (one straight leg) |
| `REF`, `BRG`, `DIST` | mission | create and walk: `REF` 1..12 places the point `DIST` m from the actor in that slot, `BRG` degrees relative to its heading (as `bearing2`); `LAT`/`LON` are then ignored. `REF` 0: use `LAT`/`LON`. Resolved once, when the command is read; an empty `REF` slot answers -SEQ |
| `FLAT`, `FLON` | mission | point to look at when `HDG` is -2 |
| `HDG` | mission | true heading in degrees (create, turn; walk: heading after arrival, -1 keeps the walking direction); -2 on any of the three: look at `FLAT`/`FLON` |
| `SPD` | mission | walk: speed in the units of `drive_object` (km/h) |
| `VAR1`, `VAR2` | mission | values of the model; during a walk VAR1 is the walking state |
| `END` | mission | walk: VAR1 after arrival |
| `SEQ` | mission | written last |
| `ACK` | Companion | SEQ: command taken; -SEQ: cannot |
| `DONE` | Companion | SEQ: object exists (create), arrived (walk), done (turn, remove) |
| `ALAT`, `ALON`, `AHDG` | Companion | position and true heading of the actor, 0 when the slot is empty (written about once a second and at DONE) |

The mission writes `REF` (and `HDG`) on every command: a value left from an earlier one still counts.

The patient has no `KIND`: LVARs carry no title. A patient on a helipad is shown by the stretcher (`VAR2`), not as a
separate object.

A route with several points is several walk commands, each after the DONE of the one before. A new command on a slot
replaces the one running. Create on a used slot replaces its object.

`L:HMC_PAD_CLEAR`: the mission writes a new number to remove every actor (end of operation, cancel). Loading the mission
again removes them too.

## Walking

- A walk ends 1 m before the point, as `drive_object` does (the mission's coordinates count on it).
- The medic (`KIND` 1) keeps 1 m to the right of the point, so that the stretcher sent to the same point is not walked through.
- 1 s after an arrival with no new command the walking VAR1 becomes the standing one.

## Ways around (2026-12-13, runtime PENDING)

A walk is still one command, but the Companion walks the shortest way around the rotor disc of the helicopter (8 m, as the mission)
and the standing vehicles of known size (0.8 m margin). A point inside the disc (a door) is reached and left straight from
outside. DONE comes when the last point is reached.

## Patient on the stretcher

`L:HMC_PAD_PATIENT` (mission writes it before creating `KIND` 5): VAR3 of the converted stretcher, 0 to 32, the casualty list of
`msfs-model-converter/OBJECTS_2026-12-12.md`.

## Height

The simulator chooses the height (object created "on ground", movement writes only latitude, longitude and heading).
Tested by the user on one pad on 2026-12-10. A second rooftop is not tested. Reserve method, not implemented: freeze
position, altitude and attitude and set altitude to helicopter altitude minus its height above ground.

## Mission side (sources, 2026-12-10)

Module `mission-src/macros/29-companion-helipad.json` (`pad begin`, `pad reset`, `pad send 1..12`). Every actor command
of the hospital delivery, hospital transfer pick-up, organ and crew-casualty-at-hospital macros is wrapped:
`pad_on` 1 sends it to the Companion, otherwise the previous command runs unchanged (`tools/unpad.js` gives that path
to the tests). Meeting points and ground ambulance destinations are not converted.

Simplifications in a Companion operation: a "closest of several points" target uses the rear point; `COUPLED`,
`WP INDEX`, `VELOCITY Z` and map icons are not sent; a distance to an actor counts as 20 m; vehicles stay mission
objects.

## Mission side of 2026-12-21 (sources, runtime PENDING)

- `pad begin` writes `L:HMC_FCREW_NATION` (1 US, 2 UK, 3 FR, 4 DE, 5 NL, 6 IT, 7 PL, 0 generic) from `NATION` before the first create, so the Companion picks the titles of the country.
- Ambulance stretcher on a pad: `rstr_pad` 0 HPG (`KIND` 2), 1 Hospital (`KIND` 5), 2 ambulance of the country (`KIND` 8), 3 Paramedics (`KIND` 9); in the seven countries only 2. The `pad send` macros map `KIND` 2 to 5, 8 or 9 accordingly.
- Mission 101: the team medics (`KIND` 1, slots 1 and 12) carry the bag in hand, `VAR1` 3 standing and 4 walking (the Companion turns it into 0 and 1 for the HPG medic).
- `KIND` 6 and 7 (fire fighters, police) are not written by the mission: the scene crews stay mission objects handed over through the FCREW protocol.

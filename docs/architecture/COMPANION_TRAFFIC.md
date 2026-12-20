# Traffic and medical objects made by the Companion

User request of 2026-12-05. Runtime PENDING.

`TRAFFIC_DISABLED`: 0 traffic made by the mission, 1 no traffic, 2 traffic made by the Companion (default).

Silent migration (2026-12-06): `SETTINGS_MIGRATED` holds the last migration level run (reset-exempt). Level 1 turns a saved 0 or empty into 2 once; 1 stays. A profile without `SETTINGS_MIGRATED` that holds 0 is read as 2. A new changed default adds a level in the `randomize` macro; never a new one-time marker.

| LVAR | Writer | Meaning |
|---|---|---|
| `L:HMC_TRF_STATE` | mission | 1 the scene wants Companion traffic; 0 none (set at every load and on fallback) |
| `L:HMC_TRF_SEQ` | mission | new number for every request, written after the values below |
| `L:HMC_TRF_LAT`, `L:HMC_TRF_LON` | mission | `rescue_location` |
| `L:HMC_TRF_ROADS` | mission | number of branches of the scene (1-3) |
| `L:HMC_CROWD_OFF` | mission | 1 when `CROWD_MODE` is 1 (no public): the Companion makes no people beside queued cars and removes the existing ones; 0 otherwise |
| `L:HMC_TRF_BEAT` | mission | alternates 1/2 while the mission runs |
| `L:HMC_TRF_ACK` | Companion | the number of the request: taken; its negative: cannot |
| `L:HMC_OFF_TRAFFIC` | Companion | written before a positive ACK: 1 its traffic is switched off, the mission makes it (STATE stays 1); 0 the Companion makes it |
| `L:HMC_OFF_PUBLIC` | Companion | written before a positive ACK: 1 its public is switched off, the mission makes its civilians; 0 the Companion makes it |

No answer within 8 s, or a refusal within the next 60 s: the mission sets STATE 0 and makes the traffic itself.

The Companion chooses the roads from OpenStreetMap around the scene: the branches reach the scene from directions at
least 60 degrees apart and their queues never come closer than 7 m. Cars queue before any standing simulator object
on their lane (scene objects, people, rescue vehicles); a car that a vehicle parks on is removed.

The cars are those of the mission list `cars` (half) and the converted ones (half). Countries that drive on the left
(OpenStreetMap `driving_side` or country code) keep the left lane.

## Medical objects

`MEDPROPS_MODE`: 0 made by the mission, 1 none, 2 made by the Companion (default).
Per patient n = 1-3: `L:HMC_MEDn_STATE` (1 visit), `LAT`, `LON` (medic, else patient), `PLAT`, `PLON` (patient),
`LITTER`, `TOOLS` (0 none, 1-3 growing), `BVM`; the Companion answers `ACK` 1. No answer within 10 s: the mission makes
them. Each object takes the first free place beside the medic (0.55 m from standing objects, 0.9 m from the patient),
none within 3 m: it is left out. `L:HMC_TRF_BEAT` is the beat for both.

## Variety (user approval of 2026-12-05)

Fewer cars at night and more at rush hour (Companion and mission). On residential, service and unclassified roads the
heavy vehicles are rare. In a standing queue on a two way road a car now and then turns back (Companion). The used
material stays on the ground until the take-off; `L:HMC_MED_CLEAR` changes at every load of the mission.

## Car variables (converter harmonization, 2026-12-05)

Integers only. VAR 1 lights of every converted car, intact, damaged or wreck: 0 off, 1 hazards, 2 head and tail,
3 both; nothing lights by itself. VAR 2 roll: 0, 33, 66, 100. VAR 3 damage of the rigged cars: 0 intact, 1 frontal,
2 left side, 3 heavy. Traffic writes VAR 1 only (Companion and mission); crash scenes write all three. VAR 3 written
by a mission or SimConnect is not yet verified in the simulator.

## Immobilisation and warming objects (2026-12-05)

The action `immobilise` adds "RANDE Cervical Collar" (`L:HMC_MEDn_SPINE` 1). `thermal_support` drapes "RANDE Rescue Thermal
Blanket" (VAR 1 3) over the patient with the patient heading (`L:HMC_MEDn_WARM` 1): the Companion reads position and
true heading of the patient object from SimConnect; without a patient object within 0.6 m the blanket stays folded
beside the medic. The scoop stretcher is not used for now.

# Crew at the accident site: flow and Companion hand-over (proposal, 2026-12-24)

Status: PROPOSAL. Nothing of the hand-over is implemented. Runtime untested.

## Deboard gates today (mission-src/macros)
| Order | Gate | Where |
|---|---|---|
| 1 | distance to landing_spot < ldg_spot_area_size (no timeout) | 09 `ground ops` (about line 4881 and 4952) |
| 2 | rotor RPM < 90, then < 85 (or MISSION_HOIST not 0) | 09 `ground ops` (about 4909, 4940) |
| 3 | option GNDOPS_ROTOR = 1: rotor RPM < 10 | 09 `ground ops` (about 4964) |
| 4 | `ground ops NR gate` (30 s safety bypass) | 14 about line 2528 |
| 5 | `crew spawn wait`: was unbounded on a failed creation; now one retry with the base crew | 14 about line 2466 |
| 6 | wait_for has_object hoist_crew / pax3 / policeman / patient (no timeout) | 09 `3 crew ground ops`, `4 or 5 crew ground ops` |

A tester report without a log (Daikan) cannot tell which gate stopped. The checkpoints `go_wait`, `go_or_wait`, `nr_gate_wait`, `c3_wait`, `c45_wait`, `spawn_wait_done` in the ground ops log name it.

## Flow from deboarding to boarding (4/5 crew; 3 crew is the same without the crew members that do not exist)
| STEP | Actors | Movement | VAR1 | Step ends when |
|---|---|---|---|---|
| 0 | doors pax_right, payload 3/4/6 emptied; hoist_crew, pax3 created | hoist_crew to bearing 60 dist 5; pax3 to bearing 30 dist 6 | 3 walk | police at the spot (option) |
| 1-2 | hoist_crew, pax3 | to the police car, one after the other | 3 | each arrives (STEP written) |
| 3-4 | hoist_crew, pax3 | to their equipment, visit of HEMS_VISIT_OBJECT, back | 3 | both arrived; `Ground time` |
| 6 | pax3 | beside the patient (bearing2 230/310, 3 m then 0.4 m) | 3, then 5/6 crouch for assessment | assessment done, `select HEMS patient` |
| 9 | hoist_crew | cargo doors open, stretcher fetched and pushed to the patient | 10 | patient loaded |
| end | pax3, hoist_crew | to rpaxdoor, door, objects removed, payload stations set | 3 | L:HOISTED = 1, MISSION_PHASE 8 |

Speeds 4-7 m/s as `crew walk speed` returns them. Movement is synchronous: no distance watchdog decides completion.

## Hand-over proposal
Use the protocol that the hospital scene already uses (`pad send N`, L:HMC_PADn_*, KIND 3 crew, REF = seat): CMD 1 create, 2 walk to a point, 3 end pose, 4 remove; DONE/ACK = SEQ, ACK = -SEQ means refused.

1. Companion publishes L:HMC_CREW_SCENE = 1 only when it can create every crew title it needs (preventive check, as for the stretchers).
2. Mission uses it only with L:HMC_CREW_SCENE = 1 and a live beat; otherwise the current mission flow (fallback).
3. The mission keeps the logic (gates, medical, waits, STEP); only the movements go to the Companion, with the same points and VAR1 values as above.
4. A step ends on DONE or ACK = -SEQ, and always has a timeout, so a silent Companion cannot stop the mission.
5. Open: the Companion needs a slot per crew member at the scene (all 12 are used at pads; scene slots 13-16 would be new), and the 4-5 crew flow has about 140 movement/step statements to branch.

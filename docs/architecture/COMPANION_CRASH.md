# Accident vehicles placed by the Companion

User request of 2026-12-11. Runtime PENDING. The mission creates the vehicles (they stay its objects); where it would
**drive** one into another (`random crashed1`, `random crashed1 park` and the similar drives into `car_crash`), the
Companion puts it there with one teleport, using the measured size of both bodies.

## Protocol

| LVAR | Writer | Meaning |
|---|---|---|
| `L:HMC_CRASH_MLAT`, `_MLON` | mission | present place of the vehicle to move |
| `L:HMC_CRASH_TLAT`, `_TLON` | mission | present place of the vehicle it hits (`car_crash`) |
| `L:HMC_CRASH_SIDE` | mission | true bearing from the hit vehicle toward where the moved one ends; -1 = the side it comes from |
| `L:HMC_CRASH_HDG` | mission | final heading of the moved vehicle; -1 = pointing at the hit one |
| `L:HMC_CRASH_GAP` | mission | metres between the bodies: 0 touching, -0.3 pushed in, 2 to 8 thrown away or overturned beside the road |
| `L:HMC_CRASH_SEQ` | mission | new number for every request, written after the values above |
| `L:HMC_CRASH_STATE` | mission | 1 while a request is open, then 0 |
| `L:HMC_CRASH_PLAT`, `_PLON`, `_PHDG` | Companion | where the vehicle was put, written with the ACK |
| `L:HMC_CRASH_ACK` | Companion | the request number: done; its negative: cannot or switched off |

One request at a time. The Companion finds each vehicle as the nearest one of known size within 15 m of the place given.

## Mission side

1. Do not start the drive. Stop the object (`WP INDEX` 0, `VELOCITY Z` 0), write the request, wait at most 4 s.
2. ACK = number: the vehicle is in place; set `crasharrived` and write its `VAR 1`, `VAR 2`, `VAR 3` again (a
   teleport resets them). No drive.
3. Negative ACK or no answer: drive as before.
4. Overturned or thrown vehicles: the mission chooses the model state, and `SIDE`, `HDG`, `GAP` per scene.

Sizes: `src/Shared/TrafficVehicleSizes.cs` of the Companion (measured on the installed models; the converted RANDE
cars carry far-off parts and are given their real size). A title missing there gets a negative ACK.

## Mission side (sources, 2026-12-11)

`companion crash place` (`06-scene-generation.json`) is called by `random crashed1` (gap -0.3) and by the final ram of
`random crashed1 park` (gap 0). A rolled vehicle (`VAR 2` above 0) asks gap 4 and a random heading. The trailer, bus,
forklift and train drives are unchanged: they do not drive a vehicle into `car_crash`.

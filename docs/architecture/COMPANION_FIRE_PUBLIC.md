# Fire engines and public through the Companion

User request of 2026-12-06. Runtime PENDING. Same pattern as `COMPANION_TRAFFIC.md`: the mission publishes a request
in LVARs, the Companion answers, and with no answer the mission does the work itself.

Tablet section COMPANION INTEGRATION (`tab14`, SETTINGS) holds the four options: traffic (`TRAFFIC_DISABLED`), medical
objects (`MEDPROPS_MODE`), fire engines (`FIREENG_MODE`) and public (`CROWD_MODE`).

| Global | 0 | 1 | 2 | Default |
|---|---|---|---|---|
| `FIREENG_MODE` | mission | - | Companion chooses the parking place | 0 (until the Companion answers) |
| `CROWD_MODE` | mission | no public | Companion makes the public | 0 (until the Companion answers) |

Both defaults are 0 so nothing changes before the Companion implements its half; they become 2 in the same change that
the Companion releases it (profiles, `settings first run defaults`, `resetdefault`).

## Fire engines: the Companion drives the last metres (user decision of 2026-12-06, tested the same day)

Simulator evidence (standalone-tests/fire-truck-control-test, 2026-12-06): on a truck created by the mission, SimConnect writes
of "Initial Position" (teleport), heading and `VELOCITY BODY Z` are honoured when they are written continuously (every 0.1 s);
a single write is undone by the mission drive. A whole OpenStreetMap route (3966 m, 164 points) was driven that way: heading
and speed followed the road, the mission object still owned by the mission. Pitch and bank are secondary (user, 2026-12-06).
`WP INDEX` 0 removes the waypoints but the truck keeps its speed until `VELOCITY Z` is set to 0: the stop of `park_firetruck`
always writes both (`stopped wp=0 vz=0`) before the handoff.

Handoff (`companion fire handoff`): after the stop the mission writes `L:HMC_FIRE_CTRL` = the request number and WAITS FOR THE
COMPANION CONFIRMATION in `L:HMC_FIRE_CTRL_ACK` (= the same number, at most 5 s). Without it the mission keeps the truck
(`fireN_companion_drives` stays `no`, `park_firetruck` makes its own jogs as before). With it the mission writes nothing to the
truck until `L:HMC_FIRE_DONE` = the number (parked and clear, at most 60 s) and then sets CTRL back to 0. `fireN_handoff_result`:
`done`, `timeout`, `noack`. `FIREENGINE_AVAIL` and `L:VARFIREAVAIL` (also used in multiplayer and by the rescuetrack messages)
are not touched by the handoff: `park_firetruck` sets them after it, exactly as for a mission drive, and the Companion must not
write them.

Companion duties while it owns the truck: heading and speed (km/h on `VELOCITY Z`, written continuously), the driving side of
the country, no overlap with any scene object (it moves the truck again, forward or back), at least 5 m from the injured and from
the accident location, then DONE. Teleport (Initial Position) is also meant for a truck spawned at 0,0 (known mission fault,
cause unknown, also when the fire station exists): `TLAT`/`TLON` of the request say where it must start.

Final distance control, both sides (`fire final distance check`, called after the park of engine 1 and 2): the mission measures
the truck to the injured and to the accident location and writes the fire_ops trace `final_distance`. Below 5 m it backs the
truck 7 m once (one correction, no loop, no watchdog) unless the Companion owned the place and confirmed DONE (then trace only).
The Companion measures its own place and overlaps itself.

## Fire engines (mission side done, `companion fire request` in `08-ground-response.json`)

The mission keeps its own fire engine object: it is the marker on the mission map, the crew logic and the voice depend
on it. The Companion only decides the stop place; the mission drives the object there with its own route and stop logic.
The request is made when the truck has been placed at its start (fire station, or its road point when it is already on the scene), not at creation, so `TLAT`/`TLON` tell where it comes from. Both engines ask: `L:HMC_FIRE_N` is 1 or 2 (engine 2 asks when it is created, for its own place; the mission default of engine 2 stays 12 m behind engine 1 on its own `fire_truck2_scene_access`, replaced by the Companion place, which then is final).

| LVAR | Writer | Meaning |
|---|---|---|
| `L:HMC_FIRE_LAT`, `L:HMC_FIRE_LON` | mission | accident location |
| `L:HMC_FIRE_ILAT`, `L:HMC_FIRE_ILON` | mission | injured (accident location when there is none) |
| `L:HMC_FIRE_DIST` | mission | stop distance of the scene in metres (reference only) |
| `L:HMC_FIRE_N` | mission | fire engine number, 1 or 2 |
| `L:HMC_FIRE_TLAT`, `L:HMC_FIRE_TLON` | mission | position of the truck at the request (fire station when it comes from the station, else its road point), where it comes from |
| `L:HMC_FIRE_SEQ` | mission | new number for every request, written after the values above |
| `L:HMC_FIRE_STATE` | mission | 1 the scene wants the Companion; 0 none |
| `L:HMC_FIRE_PLAT`, `L:HMC_FIRE_PLON` | Companion | parking place, written before the ACK |
| `L:HMC_FIRE_PHDG` | Companion | heading of the parking place, written before the ACK; reserved, the mission does not read it yet |
| `L:HMC_FIRE_CTRL` | mission | request number while the Companion is asked to own the truck, 0 otherwise |
| `L:HMC_FIRE_CTRL_ACK` | Companion | the same number: it takes the truck (confirmation, at most 5 s after CTRL) |
| `L:HMC_FIRE_DONE` | Companion | the request number when the truck is parked and clear |
| `L:HMC_FIRE_ACK` | Companion | the number of the request: taken; its negative: cannot |
| `L:HMC_FIRE_TELE` | mission | teleport request number, written only when the truck is at 0,0 (both TLAT and TLON within 1 degree of 0) at the request; `TELE_LAT`/`TELE_LON` (fire station, else the scene) are written before it, `L:HMC_FIRE_N` says which truck |
| `L:HMC_FIRE_TELE_ACK` | Companion | the same number once the truck is teleported (Initial Position), its negative when it cannot; the mission waits at most 8 s, then re-reads TLAT/TLON and traces `zero_position_teleport` in fire_ops. No answer: the request goes on as before |

No ACK within 8 s, or a negative one: the mission sets STATE 0 and keeps its own stop place (accident location and the
scene stop distance). With an ACK the mission replaces `fire_truck_scene_access` by the Companion place and stops 3 m
from it. The Companion reads positions of every standing simulator object (scene objects, people, other rescue
vehicles) and must keep the parking place clear of them and at least 5 m from the injured, on the road side of the
approach; the user rule is that rescue vehicles never overlap the main items of the scene and leave room for the injured.

### Fire interaction

The only interaction of the fire engine with the scene objects is with the fire. It stays in the mission exactly as
today (not changed by this contract); the Companion does not touch the fire object.

### Map

Because the mission object stays the truck, it appears on the mission map as before. Moving the truck to the Companion
place is a normal mission drive. A truck made by the Companion would not be a mission object: it would need a mission
marker object moved every few seconds to `L:HMC_FIRE_*` coordinates. Not done.

## Public (`CROWD_MODE`), user specification of 2026-12-06

Existing today: the mission macro `random people` makes 1-3 civilians (`CIVILS`) at fixed places 4 m from the injured and the
wreck; the Companion traffic already makes people beside the queued cars (`L:HMC_CROWD_OFF` is 1 when `CROWD_MODE` is 1).
Wanted (user): a random public that gathers at the scene over time, more people where the area is populated, fewer where it is not.

- Maximum: selectable, 0 to 40, and the total counts also the people of the vehicles. Option `CROWD_MAX` (mission
  settings, COMPANION INTEGRATION: 10, 20, 30, 40; default 40 in the four factory profiles and at first run, user decision of
  2026-12-06), published as `L:HMC_CROWD_MAX` with the traffic request and at every load; the Companion makes none with
  `CROWD_MODE` 1 (`L:HMC_CROWD_OFF`). Saved in custom profiles, cleared by `resetdefault`. The numbered Companion issue is not opened.
- Density of the scene: the Companion decides it from OpenStreetMap around the scene (buildings, landuse, place); the mission has
  no population variable. The target number is random between 0 and the maximum, scaled by the density.
- Creation over time: one, at most 3 per minute, at random moments; each person is created already in place, no walking in.
- People of the vehicles: always people who have got out, created beside the queued car without animation, with the rules already
  given (cars that do not reverse direction; random from the public list; no repeat before the pool is used up; driver rarer;
  front and/or rear passengers). They count in the maximum.
- Placement: people never overlap each other; at least 1 m from every scene object and 3 m from the rescue vehicles and the
  accident vehicles; a person that ends up closer is moved (Initial Position) to a free place.
- Fallback and onlookers (user decision of 2026-12-06): with `CROWD_MODE` 2 and no Companion answer (traffic request without ACK) the mission keeps making its own civilians.
  The mission civilians (`CIVILS`, macro `random people`, local `civils_eff`) are off when the Companion has answered (`L:HMC_TRF_STATE` 1 and
  `L:HMC_TRF_ACK` = `L:HMC_TRF_SEQ`) and with `CROWD_MODE` 1; the waving man stays with the mission. Runtime PENDING.

## Open points agreed with the Companion (user goal of 2026-12-06)

Goal: the fire engines arrive, the fire fighters appear and move correctly; engines are random or, with fire or smoke,
with a water pump; the Companion or the mission drives engine 1, engine 2 and the fire fighters, with at least today's
performance and a dynamic placement that avoids the scene objects with the Companion.

- Choice of the engine title (random, or with water pump when the scene has fire or smoke) stays in the mission
  (`fireengine_title`): it is data driven and the Companion does not need it. If the Companion wants it, a request
  value `L:HMC_FIRE_WATER` (1 pump truck wanted) can be added; not implemented.
- Fire fighters (user, 2026-12-06: the Companion manages them): the mission still creates them (`deploy_firetruck1_crew`, and
  the engine 2 crew in `Firetruck2`) so that the scene logic, which waits for them and points them once, keeps working. When the
  crew is there the macro `companion fire crew request` (only with `FIREENG_MODE` 2) publishes `L:HMC_FCREW_N` (engine 1 or 2),
  `L:HMC_FCREW_FLAT`/`FLON` (the fire, else the accident), `L:HMC_FCREW_HASFIRE`, `L:HMC_FCREW_NATION` (`NATION` of the mission),
  `L:HMC_FCREW_SEQ` and `L:HMC_FCREW_STATE` 1. The Companion finds the fire fighter objects by title within 40 m of the truck
  and answers `L:HMC_FCREW_ACK` = SEQ (or its negative); with no answer in 6 s STATE goes back to 0 and they stay as left.
  Engine 2 asks right after it arrived, its crew may appear a few seconds later: the Companion keeps looking while STATE is 1.
  Titles (data `FiremanEU` and the US standard): US "Airbus H145 Fireman" is a standard object, no VAR (to be checked in the
  simulator by the Companion); Europe, Batteroulio pack, static models "Airbus H145 FR Pompiers N": 1 runs, 2 two fire fighters
  with hose and lance spraying water, 3 smoke mask and axe, 4 standing with the helmet in the hand, 5 standing with the helmet on,
  6 walking with smoke mask and helmet. The mission picks only 3-6 at random; 1 and 2 are for the Companion (1 to run to the
  fire, 2 to spray water at the fire). Mission one-shot `point_object` calls stay; they are no control.
- Companion tab layout (user): the mission section is split in 3 tabs, status and installation, language, mission
  objects; mission integration options (traffic, medical objects, fire engines, public) belong to the objects tab.

## No double public (2026-12-07)

With `CROWD_MODE` 2 the mission civils (`random people`) wait up to 30 s for the Companion answer to the traffic request (`L:HMC_TRF_STATE` 1 and `L:HMC_TRF_ACK` = `L:HMC_TRF_SEQ`). Answered: the mission makes no civils, and if the Companion closes later the scene stays as it is. No answer: the mission makes its own civils and writes `L:HMC_CROWD_OFF` 1 (local `crowd_reverted`, reset at load, kept by later traffic requests), so a Companion that starts late makes no public.

## Waving man (2026-12-13)

With `CROWD_MODE` 2 (public not reverted) and `WAVINGMAN_OFF` not 1 the mission writes `L:HMC_WAVE_LAT`, `L:HMC_WAVE_LON`, `L:HMC_WAVE_ON` 1 and a new `L:HMC_WAVE_SEQ`. The Companion creates the person, turns it to the helicopter, waves (`VAR1` 9 or 10) while ON is 1, stops with 0 (also sent when the helicopter is on the ground within 150 m of the scene), removes it at mission end and answers `L:HMC_WAVE_ACK` = SEQ, or -SEQ. No answer in 15 s or -SEQ: the mission sets ON 0 and creates its own (random RANDE with `wave.cfg`, else the HPG waving man), watched for 30 s. Runtime PENDING.

## Scene and VFX for the Companion (2026-12-18, ledger B 30 and 31)

Macro `companion scene publish` (28), called at `objective4` right after the dispatch trace `scene_ready`. Runtime PENDING.

- `L:HMC_SCENE_SEQ` (+1 each call), `L:HMC_SCENE_LAT`/`LON` (accident location), `L:HMC_SCENE_LZ_LAT`/`LON` (landing spot), `L:HMC_SCENE_PAT_LAT`/`LON` (first patient), `L:HMC_SCENE_PATIENTS` (0-3). A point that does not exist is 0,0.
- Crew objects the Companion can watch by name: `hoist_crew`, `pax3`, `ambumedic7`, `ambumedic2`, `ambumedic8`, `ambumedic9`, `policeman`, `policeman2`, `fireman`, `fireman2`.
- VFX description: `L:HMC_VFX_KIND` (0 none, 1 smoke, 2 flames, 3 large fire), `L:HMC_VFX_INTENS` (the mission `VFX` code: 1-4 smoke variants, 5-12 fire levels, 100 large fire), `L:HMC_VFX_LAT`/`LON`, `L:HMC_VFX_TESLA` (0, the mission has no Tesla scene yet), `L:HMC_VFX_SEQ` (+1 each call).
- `L:HMC_VFX_EXT`: 0 at scene ready, 1 when the fire engine crew has arrived and extinguishes.
- Not done: the mission still creates its own VFX objects. Other code waits for them (`has_object VFXA` in the weather and ambulance checks and in the custom VFX location), so stopping the creation when the Companion is active needs those checks moved to a local flag first. `L:HMC_VFX_OWNER` (Companion writes 1) is reserved for that and ignored for now.

### VFXA through the Companion (2026-12-19, ledger 31; runtime PENDING)

Every VFXA operation of the mission goes through macros in `14-shared-runtime.json`: `vfxa create` (title and fallback), `vfxa var1`, `vfxa destroy`. They keep `L:HMC_VFX_TYPE` (0 none, 1 `30West smoke`, 2 `Airbus H145 Fire`, 3 `Smoke Effects`), `L:HMC_VFX_VAR1` (the VAR 1 the object would have), `L:HMC_VFX_LAT`/`LON` (accident location), `L:HMC_VFX_SEQ` (+1 at each create, destroy), and `L:HMC_VFXA_EXISTS` (replaces `has_object VFXA` in every check). While `L:HMC_VFX_OWNER` is 1 (written by the Companion) the mission does not create the sim object; without the Companion it creates VFXA exactly as before and reads/writes VAR 1 on it as well as in `L:HMC_VFX_VAR1`. Every read of the VAR 1 of VFXA reads `L:HMC_VFX_VAR1`.

- `VAR 2` and `COUPLED` are written only on a real object (smoke: VAR 2 0, COUPLED 0; fire `Airbus H145 Fire`: VAR 2 0, COUPLED 4).
- Moves of VFXA (custom location, FIRE point) happen only on a real object; the Companion keeps the accident location.
- `VFX2` (campfire, car crash, rescue location) and `vapo` are not covered: the mission still creates them.
- Reset: `companion scene clear` calls `vfxa destroy` (TYPE 0, SEQ +1) at the start of the mission and at a cancelled dispatch.

#### Other effect slots (2026-12-19, proposed to the Companion, runtime PENDING)

Same scheme as VFXA, each with its own position: `VFX2` (campfire, car crash, rescue location) -> `L:HMC_VFX2_TYPE/VAR1/LAT/LON/SEQ/EXISTS`; `vapo` (vapour of the wrecks) -> `L:HMC_VAPO_*`. Macros `vfx2 create` and `vapo create` (the caller creates the location `vfx2_loc` / `vapo_loc` first); `vfx2 create clear` and `vapo create clear` from `companion scene clear`. `L:HMC_VFX_OWNER` 1 stops the creation of every slot. A move of VFXA with the Companion as owner writes the new `L:HMC_VFX_LAT/LON` and raises `L:HMC_VFX_SEQ`. The orange flare (`flare_accident` and its 30West smoke) stays in the mission: the mission uses it as a location (distances, pointing) in about 20 places.

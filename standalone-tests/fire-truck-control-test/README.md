| R | accepted, truck kept driving (no visible effect) | accepted, no visible effect | SimConnect accepts it; no proof it releases anything || 5 | no visible move (truck frozen there) | moved 3 m and stayed | position write is honoured || 4 | accepted ~1 s (heading+30, pitch 5, bank 3), then pitch/bank back to 0 | heading +30 kept; pitch/bank back to 0 after ~0.5 s | heading holds, pitch/bank do not || 3 | no effect | pitch 5 / bank 3 for ~0.5 s, then back to 0 | slope must be written as a position, repeatedly || 2 | 3 ft/s seen for one sample, then 98 ft/s again | 3 ft/s for one sample, then 0 again; moved ~0.2 m | speed write is not a way to move it || 1 | not kept (heading stayed on the mission path) | kept +30 deg, stays | drive ended, heading holds || 0 | teleported 358 m back, mission resumed from there | teleported back and stayed | position write is honoured |# Fire truck control test (SimConnect on a mission truck)

Test tool for one question of the Companion fire engine design (`docs/architecture/COMPANION_FIRE_PUBLIC.md`, "the Companion
drives the last metres"): are SimConnect writes of heading, speed, pitch/bank and position **honoured on a truck created by the
mission** (a mission SimObject), and does the mission drive undo them? It does not touch the mission or the Companion.
Runtime status: tested 2026-12-06 on "IT Fire Truck 1" (see the table).

Needs PowerShell 7, MSFS with a flight loaded and the mission running (any scene with a fire engine), and the Companion's
`SimConnect.dll`. Andrea must be at the controls: the keys work while the console window has the focus.

    pwsh -File standalone-tests\fire-truck-control-test\FireTruckControl.ps1

Without a simulator: add `-SelfTest` (checks the structure and that every SimConnect export exists).

## Steps

1. Start the mission, request a fire engine, run the tool while it is still arriving.
2. `L` lists objects near you, `T` picks the nearest object whose title has "fire" (`F` changes the filter).
3. Press the keys below. Each one prints the state before and then every 0.5 s for 4 s, so a revert is visible.
4. Repeat every key twice: while the mission still drives that truck, and after it has stopped.

| Key | Write | Question |
|---|---|---|
| `R` | `AIReleaseControl` | does the simulator let us take a mission object? |
| `1` | heading +30 deg | is the heading kept, or put back by the mission? |
| `2` | `VELOCITY BODY Z` 3 ft/s | does the truck move? (the mission uses `VELOCITY Z` of the object) |
| `3` | pitch 5, bank 3 | do slopes and bumps hold? |
| `4` | full "Initial Position" (heading +30, pitch 5, bank 3) | the way the Companion moves its own cars |
| `5` | 3 m forward with "Initial Position" | can it be re-positioned |
| `0` | back to the position where it was picked | undo |

A log file is written beside the script (`control-log-*.txt`). Send it back with what was seen on screen (did the truck turn,
slide, jump back, stay level?).

## Result to fill in

| Key | Mission driving | Truck stopped | Notes |
|---|---|---|---|
| R | | | |
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 0 | | | |

## Route test (2026-12-06, second round)

Mission `standalone-tests/fire-truck-route-velocity-test.json` (copy it as a mission to the mission folder like the other
standalone tests). It creates "IT Fire Truck 1" where the Pescara test truck stopped (42.432182, 14.179264) and drives it with
the mission query (`create_route` car, `drive_object` speed 4, multiplier 1.5) to a Pescara airport point (locals
`ft_end_lat`/`ft_end_lon`, set to the mission hangar spawn 42.429604, 14.186402: change them for the real entrance).

- Test A (mission only): button 2 RELEASE sets `WP INDEX` 0; buttons 5/10/20 km/h write `VELOCITY Z` from `L:HMC_FT_VEL` every 0.25 s. The Companion may write that LVAR.
- Test B (SimConnect): button 2 RELEASE, then key `T` and key `6` of this tool (VELOCITY BODY Z 10 ft/s every 0.1 s for 4 s).
- Each result line shows the distance moved; fill the table below.

| Test | Moved in 4 s | Heading kept | Notes |
|---|---|---|---|
| A 5 km/h | | | |
| A 10 km/h | | | |
| A 20 km/h | | | |
| B key 6 | | | |

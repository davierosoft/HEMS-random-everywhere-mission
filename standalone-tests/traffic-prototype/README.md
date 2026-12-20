# Traffic and medical props prototype (SimConnect)

Feasibility test for road traffic and medical props managed by the Companion instead of the mission. It does not
touch the mission or the Companion. Runtime status: **not tested in the simulator**.

Needs PowerShell 7, MSFS running with a flight loaded (helicopter on the ground), the `rande-object-*` packages
and the Companion (its `SimConnect.dll`).

    pwsh -File standalone-tests\traffic-prototype\Traffic.ps1

Without a simulator: add `-SelfTest` (queue of 50 cars computed offline). Keys work while the console window has
the focus. A log file is written beside the script.

## Road

The road is one straight segment. Put the helicopter at the far end of a straight road and press `A`, then move it
(or slew) to where the first car must stop and press `B`. Without `A`/`B` the segment runs from 300 m behind to
30 m ahead of the helicopter. Curved routes are not part of this test.

## Checks

| # | Question | Keys | Result |
|---|----------|------|--------|
| 1 | Are the converted cars created (non ATC aircraft)? | A, B, 5 | |
| 2 | If not, with "simulated object"? | M, 5 | |
| 3 | On the ground, right heading, wheels turning, no engine sound, map or ATC entry? | S, look | |
| 4 | Smooth driving; which movement write is better? | 1, then P | |
| 5 | Do they stop in a queue without touching each other? | wait | |
| 6 | Does VAR1 = 1 give the damaged car with blinking hazards, only on the last car too? | V, L, S | |
| 7 | Does VAR2 move the doors? Does the read back value match? | N, S | |
| 8 | Headlights on by themselves at dusk and night? | set time | |
| 9 | FPS with 0, 10, 30, 50 cars | S, 1 | |
| 10 | Medical objects beside the helicopter, right size; VAR1 levels visible | D, U | |
| 11 | With a mission loaded and its traffic on: do mission objects still appear? | mission | |
| 12 | Do objects disappear with R, and when the tool quits without removing? | R, X | |

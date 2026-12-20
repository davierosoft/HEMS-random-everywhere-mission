# Crowd prototype (SimConnect)

Test tool for the idea of an onlooker crowd created outside the mission. It does not touch the mission or the
Companion. Runtime status: **not tested in the simulator**.

Needs PowerShell 7, MSFS running with a flight loaded (helicopter on the ground, open flat area ahead), the HPG
H145 packages (civilian models) and the Companion (its `SimConnect.dll`).

    pwsh -File standalone-tests\crowd-prototype\Crowd.ps1

Without a simulator: add `-SelfTest`. People appear 30 m ahead (`-Distance`). Other models: `-Titles "A","B"`.
Keys work while the console window has the focus. A log file is written beside the script.

## Checks

| # | Question | Keys | Result |
|---|----------|------|--------|
| 1 | Are people created with the "simulated object" method? | 1 | |
| 2 | If not, with "non ATC aircraft"? | M, 1 | |
| 3 | Which titles work, which give an exception? | T, 5 | |
| 4 | Do they stand upright, animate, wave? | look | |
| 5 | On the ground (not floating or sunk), also on a slope and a rooftop? | S, look | |
| 6 | Do they stay still (no sliding, falling, engine sound, map or ATC entry)? | look | |
| 7 | Walking: smooth, which write is better? | W, then P | |
| 8 | Do they all disappear? | R, then S | |
| 9 | Do they disappear when the tool quits without removing? | X | |
| 10 | FPS with 0, 10, 30, 60 people | S, 1 | |
| 11 | With a mission loaded: do mission objects still appear, are they affected? | mission | |
| 12 | Rotor wash / helicopter landing among them: collision or crash? | fly | |

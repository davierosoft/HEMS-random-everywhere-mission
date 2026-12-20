# MSFS Model Converter objects: handoff to mission and Companion (2026-12-12)

Order from the user (Andrea), 2026-12-12: all converted objects pass to the mission and
Companion work. The converter chat stops. The receiving chat must implement the objects
according to mission type, medical operation and condition, then BUILD and INSTALL
(this sentence is the explicit build/install authorization for that work; the usual
release-ledger and AGENTS.md gates still apply).

## Where the objects are

- Converter project (not a git repo): `C:\Users\Andrew\Documents\Codex\msfs-model-converter`
  (`diag/fleet.mjs` fleet config, `diag/install.ps1 <staging dir>` installs, `src/` converter).
- Installed in Community (`%LOCALAPPDATA%\Packages\Microsoft.Limitless_8wekyb3d8bbwe\LocalCache\Packages\Community`),
  packages named `rande-object-*`, SimObject titles `RANDE ...`. About 150 packages:
  casualties, crowd, medics, stretchers, medical tools, cars (+colour variants), buses,
  wrecks, road props, horse, helmets, parcel.
- Never install/delete in Community while MSFS runs (`tasklist | grep -ci flightsim` must be 0).

## Rules to read first

- `docs/architecture/HPG_DYNAMIC_OBJECT_STATES.md`, `COMPANION_TRAFFIC.md`, `COMPANION_CRASH.md`,
  `COMPANION_HELIPAD.md`, `COMPANION_FIRE_PUBLIC.md`, `UNUSED_OBJECTS_2026-12-11.md`.
- Vehicle VARs: VAR1 = THROTTLE, VAR2 = SPOILERS LEFT, VAR3 = `FOLDING WING RIGHT PERCENT`
  (0 closed, 4 sliding door open, 5 rear doors open, 6 both; damage state when below 3.5).
  Car rollover VAR2: 33 left flank, 66 right flank, 100 roof.
- Players (Player Soccer / Footballer): VAR1 0 stand, 1 hands on knees, 2 run, 3 walk, 4 ready.
- Stretchers: VAR2 5 and 6 are undocumented; check the model before using.
- IV drip stand variant: keep in the model, never use it.

## Approval status (user sim tests 2026-12-08..11)

Approved: Athletic Man, Footballer, Soccer Player, standing players, Old Man, crowd objects, horse,
medical equipment, all 6 medics, all medical tools (IV bags, defibrillator, oxygen, bag),
VW Golf R, Suzuki S-Cross, Iveco Daily white/DHL/Prime/RE (without crash poses; confirm the installed rebuild is the approved look).

NOT approved / known defects (the user will have another AI fix them; the receiver should still wire them with the defects noted):
- VW Transporter T6 (5 colours): rear door/sliding door open tears the interior; steering wheel under the
  windscreen; wrong turn signals; VW logo stays at the closed position when doors are open; lumpy panels,
  wavy roof, flat tail lights, thick third brake light, door handle, wheels/tyres, plate/bumper.
  Today's patch (installed): flat cab wall polygon at z 0.12, lowered cargo floor (intact state only), floor plate
  following wheel arch and bumper, scratched liner texture. Damage states still have the high floor.
- Stretchers: grip on the bar (fingers over the handle), red handle visibility, feet, collar; bar crosses the head cradle.
- Not yet judged: Blue Shirt, Striped Shirt, Green Hair, Elegant, Reporter, Presenter, Floral Dress, Polka Blouse,
  Qashqai, Ducato, hospital stretcher, grannies, skier woman, slalom woman, cyclists, workers.

Priority for scanned casualties (user): poses and faces first; patches on clothes are acceptable.

## What the receiver must do

1. Mission (`mission-src/`, never `everywhere_all.json` before the authorized build) and Companion:
   choose the object per mission type, medical operation and patient condition (casualty clothing/pose,
   medics, stretcher type, tools shown for the treatment given, vehicle type and damage/rollover state,
   crowd and traffic by scene). Follow the crew/radio/voice rules in AGENTS.md.
2. Keep the Companion/EFB parity rule, reset-sync rule and options/presets rule from AGENTS.md.
3. Build, run the gates (`mission-workspace.js check`, `release-workflow.js static`, `npm test`),
   install, and report what is only static-verified.
4. Sim test is pending for everything; the user opens the sim only when everything is installed.

## Open converter work (nobody doing it now)

Items above under "NOT approved", plus: T6 damage-state floors, grip/handles on stretchers, VAR2 5/6 docs.

# Ambulance transfer to the helicopter (3, 4 and 5 crew)

Report of Daikan (2026-11-03): the helicopter landed 288 m from the patient, the ambulance was on the scene, and the crew walked back for the stretcher. In the live patient registry `ambustretcher full` returns before the AMBUFAR block, so the original branch never ran. 170.115 then used three ambulance legs to carry the crew around, and the crew walked away from the patient after the second leg. The original sequence is back: one trip.

## Decision (`ambulance shuttle decide`)
Called once by `3 crew ground ops` and `4 or 5 crew ground ops` at the start of the stretcher branch. `ambu_shuttle` is 1 only when all hold: `patient_live_mode` 1, `AMBU_AVAIL` 1, `ambulance1` exists, reaches the patient and holds no ground transport ticket, the helicopter is on the ground and farther from the patient than `ambulance_return_crew_min_dist`. Otherwise the crew walks as before.

## Transfer (`ambulance patient transfer`)
1. The ambulance stretcher goes to the patient and takes him into `ambulance1`.
2. `hoist_crew` and `pax3` board, the ambulance drives to the helicopter.
3. The ambulance stretcher goes to the cargo door and hands the patient over to the helicopter stretcher; the usual loading follows.
4. The stretcher returns to the ambulance. The ambulance goes back to the scene only if a patient waits for transport or its medic is still there.

If the stretcher cannot reach the patient the crew walks.

## Priority with more patients (`ambulance heli priority hold`)
`ambulance1` does not reserve a patient while the helicopter patient may still need it: the next patient waits. It is free as soon as the ground operations decide to walk, after the transfer, with a hoist, when the helicopter lands close, when the patient goes by ambulance or is already rescued, or after 1800 s. Other ambulances are not held.

## Never stalls
`ambulance1_shuttle_hold` keeps `ambulance1 stand down` waiting; `ambulance shuttle release` clears it and a 1500 s watchdog clears it anyway. Each leg moves the ambulance to the destination if the drive reports no end.

Test: `tools/test-ambulance-shuttle.js`. Static only: not yet verified in the simulator.

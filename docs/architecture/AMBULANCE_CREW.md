# Scene ambulance crews (sources 2026-12-13, simulator runtime pending)

- Macro `ambulance crew titles` (units 7, 2, 8, 9 = ambulance 1-4): livery from the ambulance vehicle title (default US, Italy IT CRI or IT 118 at random), sex and person at random per unit. Medic `RANDE Medic <Livery>[ Crew] <Person>`, stretcher always `RANDE Stretcher <Livery> Crew <Person>`. `fallback_title` is the standard medic / stretcher. Hospital crews are unchanged.
- Global `AMBU_MEDIC`: 0 random (default), 1 present, 2 absent. Rookie Pilot profile 2, others 0. Result in local and `L:AMBU_MEDIC_PRESENT`.
- National medic installed (`ambu_bag<unit>` = OK): walks with bag (VAR1 4), stands with it (3), near a patient puts down `RANDE Medical Bag` and alternates kneeling (2) and bending (8).
- With a paramedic, `multipatient registry live ground suitability` lets the ambulance take patients with LIFESCORE between `LIFESCORE_THR_LO` and `LIFESCORE_THR_HI` without the HEMS treatment. Vitals limits and severe cases are unchanged.
- Light case (LIFESCORE above LIFESCORE_THR_HI) with a paramedic on an arrived ambulance (any of the four): HEMS is cancelled. Hospital more than 30 km from the accident: the medium case stays for the helicopter.

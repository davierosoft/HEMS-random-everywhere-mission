# Companion traffic and medical objects: simulator checks (all PENDING)

Contract: `docs/architecture/COMPANION_TRAFFIC.md`. Draft of Companion issue 182 (not opened).

1. Traffic setting COMPANION: at a road scene the Companion reports the branches; cars queue from different sides.
2. No car stands on a scene object, a person or a standing rescue vehicle; a vehicle parking on a car removes it.
3. Old mission cars and converted cars mixed; at night converted cars lit, hazards on the last standing one.
4. Slider 10-50 on the PC and on the tablet options page changes the number during a scene.
5. Companion closed: the mission makes the traffic after 8 s. MISSION and NO TRAFFIC behave as named.
6. Left hand country: cars keep the left lane.
7. Medical objects COMPANION: during visits of patients 1-3 they appear beside the medic, on free places, grow with
   the treatments and leave with the patient. Companion closed: the mission makes them after 10 s.
8. New load of the mission: no object of the previous scene stays.

## Car variables after the harmonization

- Traffic at night: every converted car has head and tail lamps; the last of a queue also flashes. By day only it flashes.
- Crashed rigged car: damage visible (VAR 3), hazards flashing, lamps too at night. Wrecks the same, without VAR 3.
- No car created intact shows damage.

## Collar and blanket

- After "immobilise": collar beside the medic, nothing overlapping, in mission and Companion mode.
- After "thermal support": blanket draped over the lying patient, head of the blanket at the head (check that it is
  not turned by 180 degrees). It leaves with the patient.

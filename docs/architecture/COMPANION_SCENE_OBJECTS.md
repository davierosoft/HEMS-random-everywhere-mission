# Companion scene objects: cordon, debris, medical treatment, vans and buses (2026-12-12)

Runtime PENDING: nothing here has been seen in the simulator. Model titles come from the converter list
(`msfs-model-converter/OBJECT_LIST_2026-12-11.csv`); a title the simulator refuses is left out.

## Accident cordon (`TrafficLink.Cordon.cs`)

- Part of the "Scena incidente" choice of the Companion (`allowCrash`).
- Made only while a fire brigade or police vehicle stands within 80 m of the scene (title words: firetruck, fire truck, police,
  polizei, carabinieri, gendarmerie, pompiers CCF/FPT/VSAV/VSR/VTU). It is taken away 20 s after the last one has left.
- On every traffic road, beyond the stop point of the first car: Accident Sign (face toward the traffic), Warning Lamps (VAR1 0 blinks),
  three Road Cones in a diagonal, Road Flare (three torches across the lane), Warning Triangle. A place with an object within 2 m is skipped.

## Crash debris

When the Companion puts a vehicle against another one (`TrafficLink.Crash.cs`) a `RANDE Road Debris` (VAR1 2: glass and parts)
is made halfway between them. Also 70% of the wrecked vehicles of the mission (title with "Wreck") within 80 m of an accident scene
get one beside them (VAR1 0, 1 or 2). They stay until the scene ends.

## Medical treatment objects (`TrafficLink.Medical.cs`)

Per patient (n 1-3) the mission writes `L:HMC_MEDn_OXY`, `_IV`, `_DEFIB`, `_SCOOP`, `_BAG`; value 1 shows
Oxygen Cylinder, IV Bags (never the drip stand), Monitor Defibrillator beside the patient (`_SCOOP` and `_BAG` are ignored: no scoop stretcher, and the crew models carry their own bag). Mission side: the
operations write them and reset them at the end of the visit.

## Traffic and public

- Traffic models added: Iveco Daily (4), VW Transporter T6 (5, known defects), MAN Lion City buses (4, no lamps on VAR1). Heavy vehicles
  (7 m and more) are rare on small roads. Sizes in `TrafficVehicleSizes.cs` are the real vehicle sizes, not measured.
- Public added: Crowd Granny (3), Grey Tee, Headscarf, Hoodie, Pink Top, Red Top.
- The next car of a road starts 5 s after the one before it has stopped (as the mission does).

## Pad stretcher

The mission decides (installed check, 50% against the HPG stretcher) and asks for `KIND` 5, so it can leave out the medic who would
push from the porter's side. See [COMPANION_HELIPAD.md](COMPANION_HELIPAD.md). Values from the converter sources; direction not seen in the sim.

## Not wired

- Downwash (`30West debris`): the effect bands depend on VAR1 but the surface of each value is unknown; test in
  `standalone-tests/downwash-test.json`.

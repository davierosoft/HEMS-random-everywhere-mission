# RANDE object packages: required and optional (2026-12-21)

Source: manifests in the 3D chat folder `msfs-model-converter/output/basepack assets` (8 zip).

- REQUIRED: `1-basic` (casualties, tools, scene, wrecks, motorcycle helmets), `2a-pazienti-barelle-vuote`, `2b-barelle-complete` (Hospital, Paramedics and ambulance stretchers). In macro `rande objects check` (module 01) the 62 checks of their titles are removed: the flag `rande_ok_*` is set to OK with no fetch, no title is added to `RANDE_MISSING`, and no historic fallback is chosen for them.
- OPTIONAL: `3-soccorritori` (Fire/Police V3, medic_*), `4-persone` (crowd, player, horse), `5a-auto`, `5b-furgoni`, `5c-ruote`. Per-title check kept (88 checks) with the historic vehicle or character as fallback. A fallback never names an asset of an optional package (see the 2026-12-21 audit).

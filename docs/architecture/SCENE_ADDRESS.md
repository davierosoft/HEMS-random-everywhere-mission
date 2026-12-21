# Scene address (2026-12-21)

Macro `scene address lookup` (module 03) fills `scene_address` for the dispatch row "Scene address", the dispatcher call `DSP.ADDR` and the crew.

Order of sources: `CUS_ADDRESS` (custom script, or `Companion_Mission_Table` key `address`); then the Companion channel; then the `osm_query_data` queries (a: street + number within 120 m, b: named road 120 m, c: milestone 1500 m for the km of a road, d: place within 4000 m, "near <place>").

Companion channel (random missions): when `L:HMC_PAD_BEAT` changes within 1 s the mission writes `L:HMC_ADDR_LAT`, `L:HMC_ADDR_LON`, then `L:HMC_ADDR_REQ` (= previous + 1) and waits at most 4 s for `L:HMC_ADDR_DONE` equal to it. The Companion writes `table_R&E_scene_address.json` (data name `Companion_Address_Table`: `contract` 1, `seq`, `address`). Empty or late: the OSM queries stay the fallback.

Nearest element: an Overpass answer is not sorted by distance. Macro `scene address nearest` measures up to 25 elements from `accident_location` (queries end with `out tags center`) and leaves the nearest in `sa_bi`.

Events for the Companion: `L:HMC_ADDR_SPEAK` 1 dispatcher read the call, 2 crew (35 percent, at the crew briefing and at the readback without dispatcher); `L:HMC_ADDR_SEQ` increases on every event. The two events are independent.

Runtime: `osm_query_data` is synchronous and can take a long time; the lookup runs in its own thread. Test: `standalone-tests/scene-address-query-test.json` (sim check of 2026-12-21: query A, C, D, E and the fixed point answer; B and some answers were null on a slow server).

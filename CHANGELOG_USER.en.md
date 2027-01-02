# HEMS Random Everywhere Missions - User Changelog

This changelog covers every final player-facing change from the July baseline: 0.997 1 through 0.997 142, plus every development checkpoint and release through 0.997 170.56. It is written for pilots: it explains what changes on the tablet and in the mission. Each feature appears once only, in its most relevant section.

It also covers the Mission Companion app up to version 0.37, which speaks the voices of the mission and updates itself and the mission.

The checks below are simulator checks. The changes recorded after build 142, up to and including 0.997 169.85, still need final simulator confirmation.

## FIXES

### Reliable mission start

- A mission now either starts with a valid patient and scene, or shows a clear problem. It no longer searches forever or leaves an unusable call on the tablet.
- **Build history:** 0.997 1-18.
- **Test:** Disable all calls, then start a new dispatch and verify that the tablet reports the problem without freezing.

### Safer arrival of emergency vehicles

- Ambulances, police and fire engines now report arrival only after they have stopped in a safe place beside the incident. They avoid patients, other vehicles and world-origin spawns, and two ambulances now park on opposite sides of the scene instead of crowding one side.
- **Build history:** 0.997 1-13, 46, 75, 130, 168.136, 168.142.
- **Test:** Run road, closest-service and custom landing-zone calls; each vehicle must park safely before its crew acts.

### Rescue vehicles no longer circle after arrival

- Ambulances, police cars and fire engines no longer get stuck driving in a circle instead of completing their approach or departure. Every rescue vehicle restarts and continues normally.
- **Build history:** 0.997 168.147.
- **Test:** Run a call with ambulance, police and fire response and watch each vehicle through its full arrival and departure without circling.

### Reliable ground-vehicle routing

- Ambulances, police and fire vehicles now correctly recover their route to the scene, hospital or a midway point instead of stalling or falling back to an invalid path.
- **Build history:** 0.997 144-145, 168.143.
- **Test:** Run a call with a distant scene, hospital or midway destination and confirm each vehicle reaches it without stalling.

### Stable route and map selection

- Declining a proposed landing point or destination now leaves the accepted route and map marker untouched. A missing destination no longer interrupts the mission.
- **Build history:** 0.997 15, 75, 130.
- **Test:** Accept a landing point, open the selector again, choose Reject and verify the original route remains.

### Correct use of a distant ambulance

- A distant ambulance now follows the appropriate ground-transfer path instead of attempting an unrealistic pickup. A second ambulance waits for its own patient work before leaving.
- An ambulance that stops far from the patient (an off-road patient, a road that ends far from the scene) no longer takes him: beyond 150 m between the parked ambulance and the patient the helicopter crew carries the patient and the ambulance crew simply leaves. Before, the tablet said the patient would go by ambulance and he stayed on the mountain.
- **Build history:** 0.997 10, 65, 169.46, post-142 checkpoint.
- **Test:** Start a three-patient call with two ambulances at different distances and follow both transport outcomes.

### Complete ambulance assessments

- Ground medics can assess every patient when time allows. When HEMS arrives late, it begins with the most urgent already assessed patient instead of missing records or showing an empty ambulance status. Each patient's identity, assessment and vital signs are now kept correctly separate at multi-patient incidents.
- **Build history:** 0.997 67, 77, 91, 104, 106, 127, 138, 146-147, post-142 checkpoint.
- **Test:** Land late at a multi-patient incident with one medic; check that each patient has an assessment or receives priority from HEMS.

### Realistic ambulance loading

- A patient selected for road transport is now prepared and moved as a stretcher patient. They no longer slide across the scene as if pulled by an invisible force, and the ambulance crew's walking and standing postures during loading are correct again.
- Once the patient lies on the stretcher the loading is carried through to the end even when a long ambulance leaves the stretcher a few metres from its centre or a walk raises an error: the ambulance no longer drives away with the patient left on the scene.
- **Build history:** 0.997 65, 91, 138, 168.130, 168.136, 168.144, 169.46, post-142 checkpoint.
- **Test:** Let an ambulance take a non-HEMS patient and watch the complete loading sequence before departure.

### Correct three-crew roles

- In a three-crew operation, the copilot remains the pilot throughout hospital unloading and only returns to the cockpit role when actually going back to the cockpit. Four- and five-crew operations follow the equivalent pattern, with the extra crew member(s) taking the correct standing, walking or crouching role instead of a pilot role.
- With three crew the copilot also keeps the pilot appearance during the hospital paperwork instead of turning into a crew member.
- **Build history:** 0.997 20, 27, 40-42, 118-122, 142, 168.139, 168.147, 169.45.
- **Test:** Complete a hospital arrival with three crew and verify the copilot's role during unloading and reboarding.

### Reliable rear-door closure

- Boarding no longer continues until both rear cargo doors have actually closed. A door problem is recorded for troubleshooting instead of being ignored.
- **Build history:** 0.997 118-121.
- **Test:** Repeat boarding with delayed rear doors and confirm the next step waits for both doors.

### Clear crew and rotor-wait errors

- If essential crew cannot appear, the mission now stops with a clear error record. Normal ground-operation rotor waiting remains unchanged but is visible in troubleshooting information.
- **Build history:** 0.997 119-121.
- **Test:** Capture troubleshooting information while preparing ground operations and verify crew and rotor progress are reported.

### No blocked patient objective

- A critical patient's condition can develop while the mission objective activates normally. Scene preparation no longer blocks the rest of the call.
- **Build history:** 0.997 61-62.
- **Test:** Start a critical call and remain en route; mission objectives and patient changes must both continue.

### Consistent clinical observations

- Living patients no longer display impossible observations. Blood pressure, breathing, temperature, consciousness and Life Score appear consistently after assessment, with no invalid ("NaN") readings and temperature shown in plain Celsius.
- **Build history:** 0.997 52-57, 64-65, 81, 168.146, 168.147.
- **Test:** Inspect normal, critical and intubated patients after assessment; all displayed observations must be plausible and populated.

### Stable CPR outcomes

- CPR uses one coherent rescue sequence, with correct crew involvement, recovery/failure outcomes and a reliable Stop CPR choice when available. CPR can now continue reliably beyond five minutes instead of stalling; mechanical CPR remains available in flight while manual CPR still waits for landing.
- **Build history:** 0.997 58, 64, 168.
- **Test:** Start CPR on scene and in flight where enabled; verify one procedure runs, continues past five minutes when eligible, and Stop CPR ends it for that call.

### Correct fence and patient placement

- Indoor calls no longer receive an outdoor privacy fence. In residential fire calls, patients and the rescue fence are placed at the external rescue point rather than at the fire itself.
- **Build history:** 0.997 58, 65, 138, 147, post-142 checkpoint.
- **Test:** Compare an indoor call with a residential fire call; only the external rescue point should receive the fence.

### Residential fire is now handled by fire crews

- Residential fire scenes use the same extinguishable fire as other fire calls and can call two fire engines. The fire now reduces after the response instead of remaining permanently active or using a separate three-casualty fire effect.
- **Build history:** 0.997 18, 138, GitHub development checkpoint after 0.997 142.
- **Test:** Run a residential fire call and verify both fire engines respond and the fire visibly reduces.

### Reliable Direction Finder

- The Direction Finder no longer opens with missing values, accepts invalid channels or points at an unrelated target. It keeps the chosen valid frequency after reopening.
- **Build history:** 0.997 79, 83, 85, 88-89, 95, 99.
- **Test:** Reopen Direction Finder after a reload, enter an invalid channel, then use a valid emergency preset.

### Immediate tablet connectivity refresh

- Changing Tablet 5G now refreshes the current tablet page immediately. Outdated Wi-Fi buttons cannot remain on screen after the setting changes.
- **Build history:** 0.997 71, 76, 80-81, 84.
- **Test:** Switch Tablet 5G on and off from Settings while Dispatch is open.

### Reliable medical-page availability

- The Medical page now follows the selected operating mode correctly and keeps a completed ambulance handover as a readable final record instead of a live, broken page.
- **Build history:** 0.997 81, 86, 126-127.
- **Test:** Complete an ambulance handover in both medical modes and reopen the record.

### Presets retain personal choices

- Changing a mission preset no longer overwrites an individual mission that the pilot manually enabled or disabled.
- **Build history:** 0.997 82, 84, 102-103.
- **Test:** Change one mission manually, switch presets and return; the personal choice must remain.

### Stable marshal guidance

- Marshal guidance now remains stable during approach, touchdown, restart and departure. It no longer keeps giving side calls on the centreline or moving incorrectly after landing, and both marshal controllers correctly recognize a restart from 20% rotor RPM when the engines were previously shut down.
- **Build history:** 0.997 14, 19, 22, 32, 34-36, 43-45, 49-50, 55, 66, 68, 78, 142, 168.
- **Test:** Follow a full marshal approach, land, restart and depart; confirm neutral centreline guidance and no movement after landing.

### Correct marshal location behavior

- A marshal configured for a fixed base or hospital position now appears at that position, faces the helicopter and remains stable nearby. Standard wind behavior remains for normal locations.
- **Build history:** 0.997 47-51, 70, 142.
- **Test:** Enable a fixed marshal location at a custom base or hospital and compare it with a normal location.

### Reliable local saves and generated scenes

- Saving now records local time correctly, the default landing-spot marker on the map is repaired after the rescue point moves or after a save, and affected road/railway scenes no longer fail with a command error while being created.
- **Build history:** 0.997 45, 128, 130, 154-155.
- **Test:** Save a mission and start a railway or roadside incident; no error banner should appear, and the default landing-spot marker should still be correct on the map.

### Clear country names in mission messages

- Dispatch, GPS and location messages now show the country name instead of an internal numeric code.
- **Build history:** 0.997 156, 168.132.
- **Test:** Start calls in different countries and check that dispatch and GPS messages name the country correctly.

### Working take-off checklist flow

- The Avionics, Before Take-off and Take-off checklists now lead into each other correctly. Their buttons and waiting periods work, and the final checklist returns to Dispatch.
- **Build history:** 0.997 87-88, 135-137.
- **Test:** Complete the three checklists in order, using both the waiting period and the proceed button.

### Accurate take-off checks

- Take-off preparation now reads aircraft attitude, collective and engine balance correctly. Slope instructions appear first only when the helicopter is genuinely on a steep slope.
- **Build history:** 0.997 87, 135-136.
- **Test:** Compare a level take-off with a steep-slope take-off while changing collective and engine power.

### Briefing screen no longer reopens over an open menu

- Opening a menu such as Settings, Save/Reload or Custom Mission while waiting for a dispatch no longer flips back to the briefing screen a moment later. The menu now stays open until the pilot closes it.
- **Build history:** 0.997 169.
- **Test:** While waiting for a dispatch, open Settings (or another menu) and confirm it stays open instead of returning to the briefing screen on its own.

### Dispatch location marker no longer flickers on the map

- When a new dispatch appears, or after pressing Next Dispatch, the location marker on the map used to appear, disappear immediately, then reappear about a second later. It now appears once, without flickering.
- **Build history:** 0.997 169.
- **Test:** Press Next Dispatch (or wait for a dispatch to appear) and watch the map marker; it should appear once without disappearing and reappearing.

### Save slots no longer share information with each other

- Deleting or reusing a save slot could occasionally leave a leftover value behind that affected a different slot. Each save slot now keeps its own information completely separate, so deleting or overwriting one slot cannot affect another.
- **Build history:** 0.997 168.148, 169.
- **Test:** Save a mission in one slot, delete it, then save a different mission in another slot and confirm nothing from the deleted slot carries over.

### Settings correctly show options set by the livery

- A display problem in Settings could hide or wrongly show hints set by an active livery, such as crew count or ground-operation requirements. These now appear correctly whenever a livery has set them.
- **Build history:** 0.997 168.149.
- **Test:** Load a livery that sets crew count or ground-operation requirements and confirm Settings shows the matching hint.

### Reset to Default and Reset Stats now reset every setting

- Reset to Default and Reset Stats previously left a few settings unchanged after resetting. Both resets now correctly restore every affected setting to its starting value.
- **Build history:** 0.997 168.149.
- **Test:** Change a few settings, including Direction Finder tuning mode and Tablet 5G, use Reset to Default (or Reset Stats), and confirm every changed setting returns to its starting value.

### Dispatch marker and briefing links

- The dispatch marker is drawn once and on the right place when the first location is not valid, and the Technical page and description links of the briefing now open with their full content.
- **Build history:** 0.997 169.1.
- **Test:** Open a dispatch whose first location is not valid and check for a single marker; open the Technical page and the description link from the briefing and verify the pages are complete.

### Second dispatch keeps one consistent scene

- A second dispatch now refreshes the accident location, so the scene, the landing spot, the ambulance and the flight plan destination are the same place, also for residential rescue calls and for custom or reloaded missions.
- **Build history:** 0.997 169.21.
- **Test:** Finish a call, accept a second dispatch (also a custom one after a reload) and compare the scene, the landing spot, the ambulance and the flight plan destination.

### Rescue vehicles arrive even without road routes

- When the route service does not answer, ambulances, police and fire engines no longer wait: after 90 seconds a random station is used, a route with no duration falls back to a direct drive, and in the legacy routing mode vehicles drive straight to the scene, the hospital or the midway point.
- **Build history:** 0.997 169.2.
- **Test:** Choose the legacy routing mode, or disable the route service, and verify that every vehicle reaches the scene, the hospital and a midway point.

### Tidy parking of rescue vehicles

- Fire engines, ambulances and police cars park in lanes by role without overlapping, with the police car backing up before parking on the fire side. After the last patient the medic stands down and returns to the station, and the ambulance retreat at the scene is a single movement.
- Ambulances now park on the left and fire engines on the right, never more than 4 m from the road. Fire engines never reverse, the ambulances reverse to make room for them and the police car moves last; the police car also foresees the worst case (a second fire engine, or a second ambulance with more than two casualties) when it chooses its lane. A fire engine no longer stops in the middle of the road without its firefighters when the road ends.
- **Build history:** 0.997 169.3, 169.22, 169.27.
- **Test:** Run a call with fire engine, ambulance and police car and check that nothing overlaps and that the medic returns to the station after the handover.

### Crash injuries reach everyone aboard

- Crash and hard-landing injuries now reach the pilot, the copilot, the rear crew and a patient on the stretcher, whatever the crew aboard. The severity follows the real loss of speed of the impact in several steps: touchdown speed and sudden speed loss are checked, spikes without a real change of speed and teleports are ignored, a crew member at zero is not revived, and an impact heavier than the previous one inside a chain of bounces is graded too. The damage of an impact to a patient aboard now stays on the patient's Life Score instead of being overwritten a moment later. Heavy impacts also cause aircraft failures, from the lightest to the heaviest as listed under the aircraft failures.
- The thresholds and the survival floors are unchanged.
- **Build history:** 0.997 169.4-169.17, 169.21, 169.26, 169.27.
- **Test:** Land hard, then bounce and crash on purpose; check the crew lifescores on the dispatch page after each impact and verify that a heavier hit right after a lighter one is applied.

### No early dispatch while a mission starts

- A new dispatch can no longer be handed out while the mission is still starting up, so a dispatch left over from the previous mission cannot open too early.
- **Build history:** 0.997 169.11.
- **Test:** Restart a mission right after finishing one and verify that no dispatch opens before the start is complete.

### Single or multiplayer selection message clears

- The single player or multiplayer selection message disappears as soon as the choice is made.
- **Build history:** 0.997 169.17.
- **Test:** Start a mission, choose single or multiplayer and verify that the message disappears.

### Police no longer takes the crew to the wrong place

- When the police drive the crew from a far landing spot, the crew now walks from the police car to the patient instead of walking all the way back to the helicopter and to the patient again, which could leave the mission waiting for ever. The police car also drives to the accident instead of appearing there and then driving away from the crew, which walked back to the helicopter.
- **Build history:** 0.997 169.27, 169.45.
- **Test:** Choose a custom landing spot far from the accident with police available, with three and with four or five crew, and follow the car and the crew to the patient.

### Crew no longer walks off after leaving the helicopter

- At a scene reached by the four-crew or five-crew procedure, the rear crew members no longer walk some 300 metres away and back before the first patient visit. They go straight to the patient.
- **Build history:** 0.997 169.43.
- **Test:** Land with four and five crew at a scene with a search-and-rescue quad bike or a distant patient and watch the first walk of the rear crew.

### Patients no longer die before anybody arrives

- Until the crew reaches the patient, and during the first 30 minutes of the call, a patient's Life Score now falls at half speed and never below 8, so a patient is no longer lost during a long flight to the scene. After the arrival the normal decay applies and patients can still die.
- A new medical setting freezes the Life Score completely until the helicopter is within 2 NM of the scene. It is on in the ROOKIE PILOT, EXPERT PILOT and EXPERT HEMS profiles and off in DEFAULT.
- **Build history:** 0.997 169.45.
- **Test:** Fly a long dispatch with the freeze off and on and read the Life Score on the dispatch page; run two missions in a row and check that the second patient starts with fresh values.

### Rescue vehicles approach along real road routes

- Ambulances, police cars and fire engines now follow three traffic routes generated for the scene, starting 420 to 520 m away and stopping at the rescue point. The parking points before the scene come from those routes, and when routes are not available the vehicles use the compass points at once instead of waiting.
- **Build history:** 0.997 169.35, 169.36.
- **Test:** Run road-incident calls and watch the three routes of the traffic and the parking of the vehicles near the scene; repeat in the legacy routing mode.

### Ambulance and HEMS no longer wait for each other

- An ambulance that stands down because the patient is assigned to HEMS now releases the HEMS operations, which no longer wait for it.
- **Build history:** 0.997 169.32.
- **Test:** Give a patient to HEMS while an ambulance is on scene and confirm that the HEMS work starts without waiting.

### Landing spot stays where you put it

- The default landing spot is created once and is no longer recreated every second and a half. After the injured are moved at the scene it is updated once, with its circle and icon, unless you chose another spot.
- **Build history:** 0.997 169.32.
- **Test:** Choose a custom landing spot, let the ambulance move the injured, and check that the spot does not move; repeat with the default spot.

### Hoist loading and ground operations as in the original

- The casualty is prepared for transport also for HEMS and is removed when it is hooked, the crew walks at the normal speed, and the destination and ground operations regain their original speeds. The hospital staff point at the correct spot and the ambulance stretcher point is back.
- **Build history:** 0.997 169.33.
- **Test:** Run a hoist pick-up and a ground pick-up and compare the loading and the walking speed with the earlier builds.

### Interior check and engine shut-down no longer stuck

- The interior check stuck at its step 12 and the engine shut-down waited for a value that never came. They now wait for the engines to be off, and the emergency locator steps read the switch correctly (armed, test, on).
- **Build history:** 0.997 169.39.
- **Test:** Complete the interior check and the engine shut-down and verify that neither stops before its last step.

### Boarding without a map-data answer

- When the map data service gives no answer, the search ends after 10 seconds. The crew then boards from a hangar created beside the helicopter, or spawns 40 m from it when there is no hangar location, instead of waiting for ever.
- **Build history:** 0.997 169.41.
- **Test:** Start a mission in a place without hangar data and verify that the crew boards.

### Dispatch statistics only when known

- The time to the scene, the on-site time, the total time and the injured on scene are shown only when they were set, they are cleared at every mission start, and a mission diverted by a crew emergency no longer writes the time of the rotor shutdown at the hospital as its time to the scene. A crew alone sets the total time at the hospital landing.
- **Build history:** 0.997 169.30.
- **Test:** Finish a normal mission and a mission diverted by a crew emergency and read the statistics of the old dispatch.

### Add-on detection

- The Organcooler and EU firefighter add-ons each set their own flag, so installing one no longer hides or enables the other.
- **Build history:** 0.997 169.27.
- **Test:** Run with only one of the two add-ons installed and verify the matching options.

### Long or stuck missions stay light

- The ground crew trace and the other troubleshooting records have a fixed size now. A mission left running or stuck for a long time no longer ends in an error from a record that has grown too large, and automatic snapshots stay small.
- **Build history:** 0.997 169.28.
- **Test:** Leave a stuck ground operation for an hour and check that the tablet still responds and the snapshot can be saved.

### No Windows Firewall question at every start of the app

- The Mission Companion app (0.9) now accepts connections only from this computer, which is all the mission needs, so Windows Firewall no longer asks to open the port at every start. The port 5997 is fixed by the simulator and cannot be changed. A new checkbox, Accept connections from other computers, restores the old behaviour for the rare setups that need it.
- **Build history:** Mission Companion app 0.9.
- **Test:** Start the app with the firewall active and verify that no question appears and that the mission still connects; tick the checkbox and restart to see the firewall question again.

### Second dispatch starts where it was offered

- The second and later dispatches are built on the location shown in their own preview. A search-and-rescue dispatch no longer starts on the spot of the previous mission, and a dispatch that has no rescue place or pickup point no longer gets the one of an earlier dispatch (a tester saw the second call 19 km from where it was announced).
- **Build history:** 0.997 169.46.
- **Test:** Fly a residential call, accept a mountain call and then a search-and-rescue call: each scene, map marker and search ring is where its own preview showed it.

### Ambulance crew and patients in every dispatch

- In the second and later dispatches the ambulance crew deploys and visits the patients as in the first one, and a patient is no longer skipped by both the ambulance and the helicopter crew because of a leftover of the previous dispatch (a tester had an ambulance parked beside a patient nobody visited).
- **Build history:** 0.997 169.46.
- **Test:** Accept a second dispatch with an ambulance and two patients: the ambulance medic appears after the ambulance parks, each patient is visited and both are transported.

### Fewer false errors during a dispatch

- A traffic car that has already reached its stop no longer raises an "object does not exist" banner, the search for a dispatch location no longer ends at the first slow answer of the map service (and the error shows the search radius instead of a placeholder), and the dispatch status no longer raises an error banner while the mission starts.
- **Build history:** 0.997 169.46.
- **Test:** Start several dispatches in a row, also with a slow map service: no error banner appears and the location is found.

### Hospital team speaks when the crew arrives

- At the hospital the call and the greeting of the hospital team now start when your crew meets the ground crew at the helipad, as the patient is handed over. Before, the team spoke after the handover message, when the patient was already unloaded.
- **Build history:** 0.997 169.47.
- **Test:** Deliver a patient to a hospital helipad and listen: the hospital team speaks while the crew and the ground crew meet, before the message that the patient was handed over.

### Search radius shown in the place-search warning

- When the mission cannot find a suitable place and widens the search, the warning now shows the radius it tried instead of an empty gap in the text.
- **Build history:** 0.997 169.47.
- **Test:** Start a dispatch in an area with few roads and read the warning on the tablet: the radius is written in meters.

### Skip paperwork no longer shows an error

- Pressing Skip paperwork at the hospital no longer ends with the message that the crew member does not exist: the crew member that walks to the hospital door is checked before every move.
- **Build history:** 0.997 169.49.
- **Test:** Deliver a patient to a hospital, press Skip paperwork while the crew member is walking and verify that no error appears on the tablet and the crew returns to the helicopter.

### One fire engine in the airplane emergency landing

- In the airplane emergency landing scenes the fire engine, the ambulance and the police that the scene places are the ones on scene: the mission no longer adds a random second fire engine, which ended with a duplicate object error, and you cannot call another one.
- **Build history:** 0.997 169.49.
- **Test:** Start an executive airplane emergency landing dispatch several times and verify that no Command Failed message about a duplicate object appears and that the three services are on scene.

### Injured icon at the injured in residential scenes

- In residential scenes the icon of the injured is now where the injured are (the accident location). Only with three victims and a fire, who are carried to the rescue location, the icon is at the rescue location.
- A tester reported that residential missions stopped at 43.5% with a Command Failed message on the tablet (build 169.51): the change of the icon asked the tablet to move an icon that was not on the map, so the icon is now removed and drawn again at the injured.
- **Build history:** 0.997 169.49, 169.52.
- **Test:** Start residential dispatches with one, two and three victims and compare the icon with the position of the injured.

### Tips of the crew about the functions of the mission

- During the long legs of the flight the crew now sometimes tells a short tip about a function of the mission that pilots may not know, with the Mission Companion 0.24 and a voice pack in text (not the recorded wav packs). Eleven tips come one after the other, without repeating until all were told: the three save slots and the autosave, the mission list presets, the user settings profiles, the crew health simulation, the weight of the installed kits, the Quick links of the dispatch page (with the medical page), the Debug center snapshots to post on Discord, the medical options, the helicopter failures, the Crew chatter setting and how to switch the tips off.
- The tips have their own setting, CREW TIPS (Settings, Audio options, TIPS ON or TIPS OFF), independent from CREW CHATTER and kept in the profiles. With the small talk reduced or minimal you still get the tips until you switch them off; they are not told with a crew emergency, a hurt crew member, a dying patient or after a death. Because of the new tips the small talk of the cruise is a little less frequent.
- **Build history:** 0.997 169.53, 169.54, Mission Companion app 0.24.
- **Test:** Fly a dispatch with the Mission Companion and listen to the long legs: a tip should come in about four legs out of ten. Set TIPS OFF and check that no tip is told while the small talk continues; set CREW CHATTER to REDUCED with TIPS ON and check that the tips continue.

### The mission update works with an encrypted Community folder

- The Mission Companion (0.11) replaced the mission file of an encrypted Community folder (Windows EFS) with the error "the specified file could not be encrypted" because the backup was made in a folder that cannot hold an encrypted file. The backup and the new file are now written as plain bytes and nothing is replaced when something fails.
- The update writes only the official mission file of the package (everywhere_all in its RANDOM AND EVERYWHERE folder). Your test copies beside it are listed in the Tools tab but never chosen by themselves. The backup of the old file stays beside it, named everywhere_all with the release and the time and ending in .bak, an ending that the mission index does not take for a mission.
- **Build history:** Mission Companion app 0.11.
- **Test:** Update the mission with a Community folder that is encrypted (or from OneDrive): the file is replaced, the old one stays beside it with the ending .bak and the index lists no extra mission.

### A reduced crew is spoken by the crew that is there

- With the Mission Companion 0.23 and a voice pack in text (not the recorded wav packs), the lines of a seat that the flight does not have are said by a crew member who is there, with that voice. Before, with three crew the lines of the HEMS1 (the chief) were spoken by a voice of someone who is not in the helicopter. A crew member who cannot speak is skipped. The recorded wav packs are unchanged.
- **Build history:** 0.997 169.52, Mission Companion app 0.23.
- **Test:** Fly with three crew and let the cabin preparation run: the lines of the chief ("Cabin preparation completed") are said by the doctor, not by a fourth voice. With four and five crew every seat speaks its own lines.

### The Mission Companion announces and installs its updates more reliably

- The Mission Companion checks for a new mission, program or voice pack at every start (before, it waited six hours after the last check) and reads GitHub only. Restarting the program and the uninstaller no longer run command-line tricks that an antivirus may flag.
- **Build history:** Mission Companion app 0.20, 0.21, 0.22.
- **Test:** Start the Mission Companion after a new release is published and verify that the Updates button turns amber and says what is new.

### The crew outside the helicopter is heard on the radio

- With the Mission Companion 0.16 and this mission the pilot, you, always counts as aboard from the end of the boarding to the deboarding, also when the pilot model is hidden by an option. With the crew outside the helicopter their lines are radio calls with the hiss, and with everybody aboard they are on the intercom; before, the crew outside spoke with a clean voice.
- **Build history:** 0.997 169.49, Mission Companion app 0.16.
- **Test:** Start the engines, let the copilot and the doctor leave and listen: the crew outside is heard on the radio with beep and hiss; with everybody aboard the lines have the click and the hiss of the intercom.

### Hospital handover: the medic no longer makes a useless walk

- At the hospital the medic who hands the patient over no longer makes the second walk towards the hospital stretcher when already standing next to it. A tester reported the medic walking away with the patient without handing it over (build 169.45); the cause is not proven, so the debug snapshots now also record where the hospital waypoints, the stretcher and the crew are, and the walk of the medic every 10 seconds.
- **Build history:** 0.997 169.51.
- **Test:** Deliver a patient to a hospital pad with the hospital crew on it: the medic hands the patient over next to the stretcher and goes back to the helicopter. If the medic walks away, send the debug snapshots.

### The ambulance no longer drives off with a patient who needs the helicopter

- The ambulance now takes a patient away only when the patient is declared ambulance-only (Life Score above the upper threshold of the settings), or after the helicopter crew has visited the patient. With the option to always use the helicopter, or with a low Life Score, the ambulance waits for the helicopter. When it does leave with a patient, the tablet, the RescueTrack list and the dispatcher tell it, and when the ambulances take every patient the dispatch is cancelled before or after your landing, so the helicopter is no longer left on an empty scene waiting for a patient who is already gone. Reported by Daikan on build 169.54.
- **Build history:** 0.997 169.55.
- **Test:** Start a dispatch with a patient above the upper Life Score threshold and let the ambulance arrive first: it loads, its departure is announced and the dispatch is cancelled. Repeat with a Life Score below the lower threshold, or with the always-by-helicopter option: the ambulance stays until you load the patient.

### Doors open for the heli rescuer and for the crew coming back

- Before a heli rescuer is lowered, and when the crew gets back on board, the cabin door is opened first if it was closed. Doors that are already open stay open.
- **Build history:** 0.997 169.55.
- **Test:** Close the right cabin door, then lower a heli rescuer by hoist and by ground operation: the door opens before the cable moves. Deliver a patient to the hospital with the door closed: the crew gets back on board through an open door.

### Heli rescuers left at the hospital walk to it

- The heli rescuers left at the hospital no longer stand in front of the helicopter: after the farewell they walk to the hospital along the same route points as the paperwork. The "cabin ready" message is no longer given when nobody is aboard.
- **Build history:** 0.997 169.55.
- **Test:** Choose to leave the heli rescuers at the hospital: after the farewell they walk to the hospital door. With nobody left in the cabin there is no "cabin ready".

### Vehicles on the way are said once

- Two miles from the accident the dispatcher says which vehicles are on scene and which are on the way, and the doctor confirms in one sentence. A third line, "on the way to the accident site", repeated it; it is no longer said when the Mission Companion speaks.
- **Build history:** 0.997 169.56.
- **Test:** Fly towards a call with an ambulance or police still on the way: after the dispatcher and the doctor there is no third line about the vehicles.

### The pilot no longer uses the radio to talk to the technician

- At the boarding the lines of the crew said to the technician next to the helicopter (greetings, thanks, fuel, the logbook) are now spoken by voice, or on the intercom if the technician is next to the helicopter and the battery is on, never as a radio call. This works with the Mission Companion 0.26 and a voice pack in text.
- **Build history:** Mission Companion app 0.26.
- **Test:** Board and answer the technician: the pilot greeting has no radio beep.

### A new dispatch with the crew away is only a sound

- When the crew has left the helicopter after the deboarding (even if you stay in the seat), a new dispatch is announced only by the tablet sound: the dispatcher and the crew do not speak. The voices come back when a crew member is on board again. This works with the Mission Companion 0.26.
- **Build history:** Mission Companion app 0.26.
- **Test:** Deboard the crew, wait for a new dispatch: only the tablet sound is heard. Board the crew again: the lines return.

### The voice of the technician follows the technician

- When the technician next to the helicopter is a woman, her lines are said with a female voice, and a male technician is heard with a male voice, also when you have not chosen a voice for the two technicians (before, the voice was taken from the list by number and could be the wrong one). This works with the Mission Companion 0.27.
- **Build history:** Mission Companion app 0.27.
- **Test:** Remove the voices chosen for the technicians in the Actors tab, start several flights and listen to the technician at the boarding and at the base: a woman is heard with a female voice and a man with a male voice.

### Search and rescue missions no longer lock after using the mission list

- If you opened the mission list, changed the preset, switched a category or applied a linked profile after a dispatch had been drawn, a search and rescue mission could lose its search-and-rescue state: no route was loaded (the destination of the previous mission stayed in the navigation), no landing spot appeared, the hoist option never came and the ground operations did not start. The state is no longer overwritten.
- **Build history:** 0.997 169.58.
- **Test:** Draw a search and rescue dispatch (for example Lost contact with helicopter), then open the mission list, change the preset or toggle a category, accept the dispatch: the route to the last known position is loaded, the landing spot appears when you find the injured and the hoist option is offered.

### The tablet tones are always there

- The sounds of the tablet (new dispatch, new message, alarm) and the tone of a patient who dies were played from the audio folder of the Mission Companion, which was empty on a new installation: the log said "sound file AND.NEW.MSG.wav is not in the audio folder" and the new dispatch arrived without a tone. The 8 sounds are now part of the program: it copies the missing ones into the audio folder, at the start and before playing, and never replaces a file you put there. This works with the Mission Companion 0.28.
- When the port 5997 is busy (for example by the original audio service of the helicopter add-on) the log and the Service label of the program say which program holds it, and no question window opens at the start of the program. The voices of the missions in app mode do not need that port.
- **Build history:** Mission Companion app 0.28.
- **Test:** Start the program on a new installation (or with an empty audio folder): the audio folder gets 8 files. Wait for a new dispatch in the simulator: the tone is heard and the log has no sound file warning.

### The crews walk at a normal pace

- In many scenes the crew and the hospital staff walked very slowly (down to half a kilometre per hour in the organ transport, two kilometres per hour with the stretcher to and from the patient, three with the stretcher in the crew emergency and at the hospital): a walk of five metres took about ten seconds. All the walks that are longer than about two metres now go at a normal walking pace, at least as fast as in the original mission (the very short steps next to the helicopter stay slow). Ambulance, police and fire engines park at five kilometres per hour instead of two or three.
- **Build history:** 0.997 169.59.
- **Test:** Fly an organ transport and the other missions with a ground crew: the crew walks to the patient, to the stretcher and back at a normal pace, and the ambulance parks without crawling.

### The heli rescuer is left before the mission can end

- With a heli rescuer aboard, after the patient has been handed over at the hospital the mission no longer offers END MISSION or RECEIVE NEW DISPATCH. It asks where to leave the heli rescuer(s): here (they walk to the hospital), at the loading point (then the route goes on to the base) or at the home base (the question comes back after the landing, before the end menu). Only when nobody is aboard any more the usual question about the end of the mission comes, with the choices of the place where you are.
- **Build history:** 0.997 169.59.
- **Test:** Pick up a heli rescuer, bring the patient to a hospital and land: the question about the heli rescuer comes first; after leaving him the usual "Mission accomplished" follows.

### The NEXT DISPATCH button is released after the waiting time

- With some settings (a tester used the data service option 1) the NEXT DISPATCH button stayed grey for good after pressing it once. The button is locked when the new dispatch is requested and released by a timer after the waiting time (10 seconds with the option 3, 25 seconds more for each request with the others); the lock and the waiting time were set after some other work (saving the previous dispatch and the diagnostics), so the timer could release the button before it was locked and the lock then stayed. The lock and the waiting time are now set at once, before anything else, as in the original mission. The two waiting times (25 and 10 seconds) are now the global variables NEXT_DISPATCH_COOLDOWN and NEXT_DISPATCH_COOLDOWN_FAST, created with those values when missing: testers can change them there.
- **Build history:** 0.997 169.60.
- **Test:** Press NEXT DISPATCH on the dispatch page, with the data service option set to 1 and to 3: the button is grey during the waiting time and active again afterwards, every time.

### The heli rescuer meets the crew at the skid point

- When you land on skids, the heli rescuer no longer walks toward the helicopter and boards late. He goes back to the skid point, waits for the crew there, the crew wait for him and follow him to the scene; while the patient is brought back he tidies the scene and returns to the skid point to board last. On an avalanche call the four scene points are now placed again around the position where the injured person is found. The heli rescuer is still optional: without him nothing waits.
- **Build history:** 0.997 169.61.
- **Test:** Land on skids with a heli rescuer aboard (also on the avalanche call): he returns to the skid point, the crew wait for him and walk together, and he is the last one to board.

### A skid landing no longer stops when the patient is deceased or goes by ambulance

- A tester's call stopped for good after a skid landing: the patient was deceased, the crew were never collected and the mission waited without an end. The mission now asks for the transport of the patient only when there is one, waits until the patient is taken by the helicopter, an ambulance or the ambulance doctor, and says what to do: "Patient is deceased, no transport is needed. Return to the skid landing area to pick up the cabin crew". If you land outside the landing spot the crew do not go beyond it: the tablet asks you to come back inside the lime area and land on skids to pick them up.
- **Build history:** 0.997 169.61.
- **Test:** Land on skids at a call where the patient is deceased, and at one where an ambulance takes the patient: the crew return to the skid point and the mission goes on; land outside the lime area and read the message.

### Heli rescuer and crew meet beside the helicopter in a hover or hoist operation

- In a hover or hoist operation a meeting point is placed beside the helicopter when it is steady: the heli rescuer waits there for the crew and the crew wait for him, then he tidies the scene, waits for a steady hover inside the landing spot (or for you to land) and returns to the meeting point before the pick-up; before he walks to the helicopter the hover must be steady again.
- **Build history:** 0.997 169.61.
- **Test:** Do a hoist operation with a heli rescuer aboard: the crew go down on the cable, he waits for them at the meeting point and they work together; after the patient is hoisted he returns and is picked up.

### Search and rescue calls do not tell what nobody knows

- In every search and rescue call the dispatch keeps its description, the number of persons, the age and the sex (what the person who reports can know), and says "person" instead of "injured": nobody knows that the missing person is hurt. The consciousness, symptoms and pathology are no longer shown on the tablet or in the dispatcher update: the medical information comes from the crew when they reach the person. The driver or rider of the missing vehicle calls (65-67) is always an adult.
- **Build history:** 0.997 169.61.
- **Test:** Accept a search and rescue call (for example the missing driver, 65): the tablet and the dispatcher speak of person(s) with age and sex only, without medical details.

### The route search call no longer announces an area

- On the missing driver call, which has no search area but only a road, the message "We are entering the designated search area" is no longer sent: it also gave away the distance to the vehicle. The calls with a search circle keep it.
- **Build history:** 0.997 169.61.
- **Test:** Fly the missing driver call (65): no area message; fly a call with a search circle and hear it on entering the circle.

### The voices after accepting a dispatch no longer queue for more than a minute

- After accepting a dispatch about a dozen voice lines (the dispatcher, the briefing, the cabin) arrived together and were spoken one after the other for more than a minute. The Mission Companion 0.32 plays four kinds of voice in parallel (radio, crew, checklist, sounds), never one actor twice at once; the lines have a priority and an age: late call-outs and hover numbers are dropped, a "cabin preparation" line still waiting is dropped when the cabin is ready, two identical call-outs in the queue keep only the last, and a checklist is never delayed by the others. On a log of a real call the longest wait fell from 54 to 22 seconds. The option OverlapLanes in the settings file (false) goes back to one line at a time.
- **Build history:** Mission Companion app 0.32.
- **Test:** Accept a dispatch with the crew aboard: the dispatcher and the crew briefing overlap and the whole burst ends in about half the time; start the engines while the crew talks: the checklist is read without waiting for them.
### The clinical record of a patient nobody has visited agrees with itself

- Before the crew visits a patient, the record no longer says UNKNOWN for everything while the rescue team message gives age, sex and consciousness. It now shows "Patient: UNKNOWN, age, sex" (the name stays unknown) and "Status reported by the rescue team" with the consciousness reported (in search and rescue calls the state stays unknown). The symptoms are told only when they are known: "Symptoms: NO INFO" is gone from the messages, and the medical update of the ambulance uses the symptoms for the second and third patient too (it used the name of the illness). The diagnosis is a row of its own and appears only after an assessment.
- **Build history:** 0.997 169.62.
- **Test:** Let the ambulance arrive before you do and open the patient record: age and sex are shown, the symptoms are missing when nothing is known, the diagnosis appears after the ambulance assessment is finished.

### The dispatch text agrees with the patient: sex and age

- A dispatch that names a sex now gives that sex (mother, father, husband and now wife, saleswoman) and the wording that was only a pronoun is neutral ("the person", "angler", "the worker"). The quad rider and the tractor farmer can now be a woman ("her quad"), and the husband call has its wife version. The patient's age follows the activity: workers, farmers, quad riders, climbers and hunters are adults up to 65 or 75, motorcyclists up to 67, paraglider pilots up to 70, skiers 15 to 70, students 12 to 19, the young patient of the doctor 18 to 35; a second or third patient follows the same limits.
- **Build history:** 0.997 169.62.
- **Test:** Fly several quad, tractor, student, worker and apartment calls: the name and model of the person match the words of the dispatch and the age is plausible.
### A failed search of the hospital entrance is shown as a temporary error

- During the ground operations the tablet could show "ERR101 FAILED to find a suitable location ... Please report the error to the dev" while everything went on normally. It was the first of several searches for the hospital entrance (emergency entrance, then the hospital, then any building, then a fixed point): when one finds nothing, the mission simply uses the next one. The message now says "Temporary error: ERR101 ... If this message stays more than 40 seconds, please check the location", and it is replaced by "Location found" as soon as a search succeeds (or by "Location set on a backup point" when the hospital search ends on the fixed point). The same holds for the searches of the home base hangar and of the police, fire and ambulance stations. A search that really has no alternative (the pitch of a search mission) keeps its error. Nothing changes in how the mission goes on.
- **Build history:** 0.997 169.59.
- **Test:** Fly a mission with a hospital that has no marked emergency entrance and handle a patient: if the message appears it is a temporary one and disappears by itself.

### The update closes the old version reliably

- Updating the Mission Companion while it is running could fail with "failed to kill the old version", again and again. The update now closes every copy of the program, wherever it was started from, waits until its files are free and, when Windows does not allow it, asks for administrator permission and tries again. If it still fails, the message says why and where the log is. Starting the program a second time now shows the window that is already open instead of doing nothing, and the program closes within a few seconds when asked to exit. The voice service and the link with the simulator start earlier, so after a restart the crew voices come back sooner.
- **Build history:** Mission Companion app 0.29.
- **Test:** Update the Mission Companion from its own window while the simulator and a mission are running: the update completes and the new version starts by itself; start the program a second time: the open window comes to the front.

### The program no longer keeps the port busy after an update

- After updating the Mission Companion from its own window, the new version could say "Port 5997 is busy" and name a program that no longer existed; closing and opening the Companion again cleared it. The old program stopped the service and closed, but the setup and the new program inherited a copy of the open port and kept it. The port is no longer passed on to the programs the Companion starts, and the setup starts the new version in a way that passes nothing on. Updating from 0.30 or older to 0.31 can still show the message once: close and open the program.
- **Build history:** Mission Companion app 0.31.
- **Test:** With the service on, update the Mission Companion from its own window: the new version starts with the service running and no "Port busy" line in the log.

### The crew briefs the heli rescuer

- When the heli rescuer boards, the briefing is no longer one sentence said by the wrong person. It is the crew who explains the mission to the rescuer: the pilot says what kind of mission it is and how many injured are reported, the copilot gives the time to the scene and the ground units that are there or on the way, the doctor says what is known medically and what is needed from the rescuer, and the rear crew chief (the copilot with a small crew) explains the two sequences. On the ground: the rescuer leaves first, secures the area and calls it, the crew follows on that call, the rescuer boards last. With the hoist: the rescuer goes down first on the cable, the crew follows on his call, the rescuer is the last one up. The pilot decides on scene which of the two it is, and says so again two miles out.
- With CREW CHATTER on FULL the briefing is a real conversation: the pilot asks for questions, the rescuer asks one now and then (who gives the go after the area is secure, what to do with a hazard or more patients, what is needed on the ground), the doctor or the copilot may voice a doubt, and the rescuer and the crew read back their tasks. The lines change at every mission. With a shorter chatter level only the main parts are said, and with less than five minutes to the scene the briefing is shortened. For a patient transfer or an organ transport the rescuer is told that there is no scene and what to do in the cabin.
- The rescuer's lines are said with his own voice through the intercom. This works with the Mission Companion 0.29 (voice pack EN 17).
- **Build history:** 0.997 169.59, Mission Companion app 0.29.
- **Test:** Pick up a heli rescuer and fly toward the scene with the Mission Companion running: the crew briefs the rescuer with the situation, the roles and the order of the ground and of the hoist operations; repeat a few missions to hear different questions and answers.


### The police car no longer keeps the crew waiting

- When the police drive the crew from the landing spot to the patient, the car no longer waits at the scene for as long as the crew took to walk, and the second officer is driven to the scene only when he is far from it. The crew no longer stay at the boarding point while the car waits.
- **Build history:** 0.997 169.63.
- **Test:** Land far from the patient with the police response on: the crew boards the car, the car leaves at once and the crew starts working as soon as it arrives.

### The death of a patient is always announced

- Whenever a patient dies while the crew or the helicopter has them (during the visits, the loading or the transport), the dispatch and briefing pages close so that the message shows, a red message "Patient N has died." appears and a sound is played, and the crew says it. On the scene the crew also asks for the police, the dispatcher confirms and the body is left for the investigation; on board the crew reports that it continues to the destination.
- **Build history:** 0.997 169.63.
- **Test:** Let a patient die during the visit and again during the transport: the message and the sound come every time, and the dispatch page is closed.

### Without the Mission Companion the mission falls back to the original voices

- With the Companion voices selected but the program not running or not connected, the mission is no longer silent: after 25 seconds, or at the first voice that is requested, it returns to the last voice choice you made, the sounds and the voice recordings play again, and one pop-up per session says that the Companion is not connected. With a recorded voice pack selected no pop-up appears.
- **Build history:** 0.997 169.63.
- **Test:** Select the Companion voices, close the Companion and start a dispatch: the pop-up appears once and the voices of the recordings are heard; with a recorded pack selected nothing is shown.

### The time to the second dispatch counts down

- The debug row "Time to second dispatch" showed a negative number that kept growing. It now shows the seconds left, only while a second dispatch is waiting, and a clear line when none is planned or when the time has been reached.
- **Build history:** 0.997 169.63.
- **Test:** Open the debug page while a second dispatch is planned: the time goes down to zero and the row changes to "reached, waiting for the next step".

### A skid landing with three crew says the same as with four and five

- When the patient goes by ambulance after a skid landing with three crew, the crew now says that the patient (and the doctor) will travel by ambulance and that the patient is on board after the hoist, as with four and five crew; nobody says that a patient who died will travel by ambulance.
- **Build history:** 0.997 169.63.
- **Test:** Land on skids with three crew at a call where the ambulance takes the patient, then at one where the helicopter does: the lines are said; with a patient who died they are not.

### More of the original voice recordings play

- The recordings that existed but were never played now play: the arrival of the ambulance, the police and the fire engine at the scene, the second ambulance with another patient, the call to land for the resuscitation, the message after STOP CPR, the marshal telling that the landing area is clear, and the copilot asking to hold the engine start while ground operations go on. With the Companion voices the same moments are spoken in the language of the pack.
- **Build history:** 0.997 169.63.
- **Test:** Fly a call with an ambulance, police and fire engine and listen to each arrival; start a resuscitation in the air without the option for resuscitation on board and listen to the request to land.

### The ground operations stop when a crew member is lost

- When a member of the crew dies or is disabled while the crew is outside the helicopter and no patient is aboard, the operation is aborted without a question: the visit of the doctor, the assessment and the loading stop, the patient is left to another unit, the dispatcher is told and the crew comes back to the helicopter. In a skid or hoist operation the crew comes back with the pickup as in the ambulance case; in a landing operation they board at once when the visit has ended.
- **Build history:** 0.997 169.64.
- **Test:** Cause a hard crash during a skid operation that kills the copilot: the visit stops within a second, the crew says it, the dispatcher is informed and the crew returns; no loading goes on.

### A critical failure ends the mission with a mayday

- An engine fire or a tail or main gearbox damage now aborts the operation at once, the crew calls the mayday on the radio and the dispatcher answers. After the landing a window says that the operation is terminated and the mission ends. A single engine failure is not critical.
- **Build history:** 0.997 169.64.
- **Test:** Cause an engine fire with the failure menu while the crew works on the ground: the work stops, the mayday is heard, the tablet says MAYDAY and the mission ends after the landing.

### A light helicopter is detected on the skids

- The collective limits of the skid landing are 5 lower (the ground effect of the last simulator update lifted the light helicopter, so the collective stayed below the old limit and the skids were not recognised).
- **Build history:** 0.997 169.64.
- **Test:** Land on skids with low fuel and a light cabin: the skid landing is recognised.


### The notice of a new version appears only for a newer build

- The green notice "New R&E ... is available" no longer appears for every difference between your mission and the server: it appears only when the server, or the Mission Companion, knows a higher mission version or a higher build (169.9 is older than 169.64, 169.100 is newer). It is on the briefing and on the two pages of the dispatch tablet; the Companion version tells you to press Update now in its Updates tab. The build number shown in the title follows the release (for example 0.997 (ALPHA) 169.65).
- **Build history:** 0.997 169.65, Mission Companion app 0.36.
- **Test:** Open the briefing with your latest mission: no notice; publish a higher build (or let the server say it) and start the Companion: the notice appears and goes away after the update.

### The Companion keeps the right voice pack and the right port

- With the English and the German pack installed and no pack chosen, the Companion no longer speaks the lines of the mission in German between English texts: it follows the pack that the mission declares. The service port is fixed to 5997, the port that the mission uses (the option is gone): a setting with another port, which left the checklist voice silent, is corrected at the start.
- **Build history:** Mission Companion app 0.36.
- **Test:** Install both packs with no pack chosen: the crew speaks English; open the Checklists page and hear the checklist assistant online.

### The doctor comes back before the ambulance notice

- When the ambulance takes the patient in a hoist operation, the doctor is hoisted back before anything else happens: the wait for the ambulance ends when the patient is loaded (it used to wait for a flag that only the old ambulance set) and has a limit of eight minutes. The dispatch is no longer declared cancelled while the crew is out on the cable or on the skids; once the crew is aboard again the dispatcher says that the ambulance has the patient, once.
- **Build history:** 0.997 169.66.
- **Test:** Run a hoist call where the ambulance takes the patient: the doctor is hoisted back, then the dispatcher tells that the ambulance took the patient; the dispatch is not cancelled before that.

### The crew reads the dispatch back when you board with one waiting

- When you and the crew board with a dispatch already waiting on the tablet, the crew now reads it back as soon as the crew is aboard (the triage question comes after the readback) instead of staying silent with the engines off.
- **Build history:** 0.997 169.66.
- **Test:** Receive a dispatch in the hangar, walk to the helicopter and board: the crew reads the dispatch back and asks what to do.


### The heli rescuer closes each door once

- When the heli rescuer boards in a skid operation, the doors are closed once. Before, the right door could be closed and opened again by a second close command, and the rescuer walked to the door at the wrong speed.
- **Build history:** 0.997 169.69-169.70.
- **Test:** Run a skid operation with the heli rescuer: the right door closes once and stays closed.

### No resuscitation of a patient already handed over

- The crew no longer starts CPR on a patient that has already been handed over, says the patient condition only once for each stage, and says no handover line when the crew itself loads the patient. The heli rescuer boards by the door that opens, and the skid point wait names the missing condition.
- **Build history:** 0.997 169.69.
- **Test:** Hand a patient over to the ambulance and watch the crew: no CPR starts and the condition is spoken once.

### The crashed vehicle appears once and ambulances stop beside the injured

- A crashed vehicle is created once (no second wreck on top of the first), and the ambulances stop where the injured are.
- **Build history:** 0.997 169.68.
- **Test:** Start a road accident call: a single wreck, and the ambulance parks beside the injured.

### Hoisting buttons stay hidden while a hoist command is pending

- BEGIN HOISTING and BEGIN SKID LNDG OPS stay hidden while a heli rescuer hoist command is pending inside the landing spot, so the two operations cannot be started on top of each other.
- **Build history:** 0.997 169.69.
- **Test:** Send the heli rescuer by hoist and look at the buttons: the two starts stay hidden until the command is done.

### The missing car mission no longer stops at 15%

- Mission 65 (missing car): when the route to the car cannot be built, the mission falls back to the straight line and goes on instead of ending the loading at 15%. The failure is written in the troubleshooting log.
- **Build history:** 0.997 169.70.
- **Test:** Accept mission 65 several times: the loading always completes.

### Hoist that stops after the first patients

- Report of a pilot: after three people were hoisted aboard nothing happened any more. The cause is not known yet, so the mission now writes down what is still open (speed, height, hoist operators, patient preparation), tells it on the Dispatch page and in the snapshot when the work stalls for two minutes, and tries the patient preparation of the hoist three times before giving up.
- **Build history:** 0.997 169.72.
- **Test:** Hoist several people: if it stalls, the Dispatch page names what is still open; send the snapshot with the report.

### Random missions with On conditions missions

- With the option On conditions missions the tablet no longer fails with "Maximum call stack size exceeded" when a random mission is drawn.
- **Build history:** 0.997 169.74.
- **Test:** Switch On conditions missions on, press NEW DISPATCH several times: a mission is always offered.

### Crew that hurries to the scene

- The crew now walks at 5 km/h or more everywhere, except the stretcher teams and the very short steps. On the way from the helicopter to the patient the speed follows the distance: 7 km/h over 15 m, 6 km/h over 10 m, 5 km/h over 5 m.
- **Build history:** 0.997 169.74.
- **Test:** Land 30 m or more from the patient and watch the medics: they cross the distance faster, without stopping at the scene points.
### Crew talk, hospital calls and smoke on the scene

- The crew no longer starts reading a dispatch while the technician is still greeting: the greetings come first, then, when the whole crew is aboard and nothing was confirmed, they read the dispatch and discuss it. If the radio connects and the dispatcher asks for the confirmation, the crew stops, lets the dispatcher finish, and goes on.
- When the patient travels by ambulance the crew no longer announces the hospital approach and arrival as if it were carrying the patient, and after the dispatcher cancelled the dispatch he no longer says afterwards that the ambulance leaves for the hospital. The dispatcher addresses you by your crew call sign in that call.
- The smoke of a downed plane or helicopter stays on the scene while you approach, and until the fire brigade puts it out where one is present: the mission now keeps the state of the smoke and no longer moves it, and leaves the fire to the fire engine. The cause was not proven in the simulator, so please report if the smoke still disappears.
- The speed callouts of the copilot (V toss, V Y) are spoken clearly by the synthetic voice.
- **Build history:** 0.997 169.76-169.77.
- **Test:** Board slowly with a dispatch waiting: greetings first, then the discussion once all are aboard. Fly to a downed plane or helicopter: the smoke stays visible all the way in.

### Helicopter failures: the same failure no longer comes back

- A failure of the helicopter drawn by the mission (an engine, FADEC, fuel, hydraulics and so on) used to be applied again every 2 to 60 minutes for the whole flight, even after you reset it. The mission now draws a new value after every failure, as in the original mission, so a failure happens once.
- In the Helicopter failures bar the button that said NO FAILURES is now a single button called RESET FAILURES. It is disabled while the helicopter has no failure and enabled and selected while a failure is present; a mission thread follows the failures in real time. Whether an already open settings page redraws it by itself is not confirmed yet: reopen the page if it does not.
- **Build history:** 0.997 169.78-169.79.
- **Test:** With failures enabled, wait for a failure, press RESET FAILURES and fly on: the same failure must not come back. The button must be disabled before the failure and enabled after it.

### Organ missions use the organ radio exchange

- On an organ transport mission the dispatcher exchange before the start now always uses the organ words and never the accident ones.
- **Build history:** 0.997 169.79.
- **Test:** Start an organ transport and listen to the dispatcher answer during the start preparations.

### Ground operations say what they are waiting for

- When a ground operation makes no progress, the message no longer says only that it is delayed. The crew now says what the wait is: it is still walking to the loading point, it waits for the helicopter to reach the landing spot, or it waits for you to take off and hold a hover. The Dispatch page shows the same cause with the real distances and speeds.
- The automatic snapshot (Debug_Auto_Table, no extra file) is taken after 120 seconds without progress and again after 300 seconds. It now carries the probable cause, the crew distances to the patient and to the helicopter, the radio height, the ground speed and the patient flags, so a report is no longer posted without information.
- **Build history:** 0.997 169.81.
- **Test:** Land and shut down during a hoist, wait two minutes: the crew must ask you to take off and hover, the Dispatch page shows the cause, and the snapshot holds the field probable_cause.

### A patient who dies ends the dispatch only when nobody is left

- When a patient dies before the pickup and nobody else is left alive, the crew reports it, the dispatcher closes the dispatch with no survivors and the ground units stand down; you return to base. With more patients the crew says how many remain and the operation goes on. A dead patient no longer blocks the cancellation when the ground units have taken over the others.
- The wording follows where the crew is: before it reaches the scene the dispatcher passes on the report of the ground unit, without a police request as if the crew were there; with a patient aboard the crew says it continues to the destination only if somebody is still alive.
- The ambulance crew banners (deceased patient, patient stable for ambulance transport) now come from the ambulance in the message list, and the end-of-dispatch summary shows the deceased patients also without a mission failure.
- **Build history:** 0.997 169.81.
- **Test:** Let the only patient die before the helicopter lands: the dispatch is cancelled with no survivors. Repeat with two patients: after one dies the crew reports one patient remaining.
### The hoist brings the doctor and the patient up again

- After the doctor has seen the patient, the crew now walks to the stretcher and the hoist goes down. The mission used to wait for the doctor and the patient to be closer than 1.5 metres, which they never were, so the cable stayed up and the operation stood still. No distance check holds the walk any more.
- The overhead HOIST switch is no longer awaited before the arm is extended: it turns on by itself when the arm comes out. With HOIST ARMING on MANUAL you are asked to set the switch only if it is still off after the arm is out.
- The hangar greeting is answered before the crew starts the briefing about fuel and the rest.
- **Build history:** 0.997 169.82.
- **Test:** Do a hoist with a patient on the helicopter: after the doctor has seen the patient the hoist goes down and brings the doctor and the patient up. Say good morning in the hangar: the crew answers before the briefing.
### The crew no longer says it is too far after it has been dropped

- When you leave the medical crew at the scene, take off and park somewhere else until the visits end, the crew no longer says "we are still a bit too far" while you approach your parking place. The call is silent from the moment the crew is dropped until the visit ends. It comes back only when the visit has ended, you fly faster than 10 knots and you are away from the landing spot, so you have to return for the crew.
- **Build history:** 0.997 169.83.
- **Test:** Land in the landing spot area, drop the crew, take off and land a few hundred metres away: no "too far" call. When the visit has ended, fly away and come back to the crew: the call is heard again.

### The medical crew member no longer vanishes after a landed pickup

- With four crew and a skid landing, when the crew came back to the helicopter that stood on the ground, the first rear seat stayed empty and one team member seemed to disappear until the next mission. The seat is now taken again, as it already was after a hoist pickup.
- **Build history:** 0.997 169.84.
- **Test:** Fly a four crew skid landing mission, let the crew visit the patient and come back: all rear seats are occupied again and nobody is missing at the hospital.

### Police and ambulance leave when the patient is at the hospital

- When the patient has been delivered, the police with their car and the ambulance with its medic and stretcher are removed from the scene and from the map, whatever you choose next (end the mission, a new dispatch or return to base). They used to stay at the last scene, and the ambulance kept driving home.
- **Build history:** 0.997 169.84.
- **Test:** Deliver the patient at the hospital and choose return to base: the police, the police car and the ambulance are gone from the scene and from the map.

### Manual medical mode: the transport buttons work

- In manual medical mode, after COMPLETE VISIT the buttons HEMS PRIORITY and GROUND did nothing and the patient could not be sent to transport. They now act for patients 1 to 3.
- **Build history:** 0.997 169.85.
- **Test:** Treat a patient in manual medical mode, press COMPLETE VISIT, then HEMS PRIORITY or GROUND: the patient is assigned to the transport and the visit completes.

### The police and the ambulance stay until you are far away

- After you choose return to base or end the mission, the police, their car, the ambulance, the medic and the stretcher are removed only when you are more than 1 NM from the landing spot. A new dispatch still removes them at once.
- **Build history:** 0.997 169.85.
- **Test:** Deliver the patient, choose end mission and take off: the scene vehicles disappear only after you are more than 1 NM away.

### The pilot weight is always on the helicopter

- The weight of the pilot was missing from the payload stations when the pilot model was hidden by an option, so the weight and balance page showed no crew weight for the pilot. The pilot now counts for the whole flight, from the end of the boarding to the deboarding (or a crew emergency that takes the pilot out).
- **Build history:** 0.997 169.85.
- **Test:** Board and open the weight page: the pilot station carries the pilot weight, with or without the pilot model visible.

### No "too far" call after a hoist drop without a heli rescuer

- In a search and rescue or a hoist mission without a heli rescuer, the medical crew lowered by the hoist no longer say "we are still a bit too far" while you land away from them. The silence now starts with every hoist drop, as it already did with a heli rescuer.
- **Build history:** 0.997 169.85.
- **Test:** In a search and rescue mission, hoist the medical crew down, fly away and land a few hundred metres off: no "too far" call.

### The doctor says the treatment is nearly done, the tablet follows

- During hoist and skid operations the doctor now says that the treatment is nearly done and that the crew prepares the patient for the transport (new voice lines, English, German and French packs), instead of announcing "ready for pickup" too early. The patient is announced ready only when the crew has stabilised the patient. The tablet no longer keeps "Medic on ground, helicopter clear, free to leave hover": it reads "Medical team almost done, return to pick them up".
- **Build history:** 0.997 169.85.
- **Test:** Drop the medical crew by hoist or skid landing and wait: the doctor gives the heads-up and the tablet message changes; the ready line comes when the patient is stabilised.

### The copilot calls the hospital only when the hoist is stowed

- With the hospital close, the copilot used to call it while the patient was still on the cable and the hoist was working. In hoist and skid missions the call now waits until everybody is aboard and the hoist is stowed.
- **Build history:** 0.997 169.85.
- **Test:** Hoist a patient with the hospital less than 6 km away: no hospital call while the cable is out.

### Skid landing: the heli rescuer walks out and the cabin confirmation waits for him

- The heli rescuer of a skid landing no longer says "on the cable" (new voice line, no hoist is used). The rear crew no longer says that everybody is inside, the door is closed and the hoist is in while the heli rescuer is still walking outside, and it waits for the right door to be closed.
- **Build history:** 0.997 169.85.
- **Test:** Fly a four crew skid landing with a heli rescuer: he speaks about walking out, and the "everybody inside" line comes only after he is aboard and the door is closed.

### The cabin confirmation waits for the hoist

- The rear crew says that everybody is inside, the door is closed and the hoist is in only when the right door is closed and the hoist is switched off with the arm stowed. If the hoist is still out after 40 seconds the line is not said, and a checkpoint records the door and hoist values for the report.
- **Build history:** 0.997 169.86.
- **Test:** Finish a hoist operation: the "everybody inside" line comes only after the arm is in and the door is closed.

### The Halloween scene without the 30West add-on

- On 31 October the accident scenes of the Halloween mode no longer stay empty when the 30West add-on is not installed: the undead are replaced by ordinary civilians, so the crew calls about people coming toward the helicopter make sense. With the add-on, stones, a pumpkin and fallen undead are also scattered around the scene.
- **Build history:** 0.997 169.93.
- **Test:** Fly an accident or camping dispatch on 31 October (or with that date in the simulator): people approach the helicopter, the crew lines are heard, and with 30West stones and pumpkins stand around the scene.

### The destination choice keeps showing the hospital

- When the mission proposes a hospital, the destination window now shows the proposed hospital and its distance in its own text. Before, the confirmation message with the hospital was overwritten by the patient values and the crew lines, and you were left choosing without seeing the hospital. This applies to the patient transport, the transport with the ambulance, the doctor pickup, the organ transport and the crew emergency.
- **Build history:** 0.997 169.92.
- **Test:** Reach the destination choice of a patient: the window shows the hospital name and the distance, and keeps them while the patient values and the crew lines appear.

### The destination window opens again after a hospital chosen from the custom database

- After you chose a hospital from the custom hospital database, the confirmation window did not appear and the destination choice stayed blocked, with the old window still showing the first proposed hospital. The "Manually select destination" and "Change destination" buttons now close their window before the next one opens. The plain destination window also opens when an ambulance has no meeting point, where nothing appeared before.
- **Build history:** 0.997 170.01.
- **Test:** At the destination choice press "Manually select destination", then "Manually from custom DB" and set a hospital as destination: the destination window opens with the hospital you chose and its green button.

### The custom visit time sets the length of the visit

- With the SLOW (custom) visit time, the maximum visit time of the Medical options is now the slot of the visit: the clinical steps of every casualty are random inside it, without counting the walks, and the time the ground crew announces follows them. Before, the steps always lasted 50 to 90 seconds each whatever the maximum, so a maximum of 6 minutes could announce 13. For the heli rescuer and for the ambulance flows the visit is now one wait inside the maximum instead of the short, medium and long waits added together. The other levels (ULTRAFAST, FAST, MEDIUM) are unchanged.
- **Build history:** 0.997 170.01.
- **Test:** Set the visit time to SLOW (custom) with a maximum of 6 minutes and fly a mission with one patient: the visit and the time announced by the ground crew stay near or under that maximum, plus the walks.

### The next dispatch is archived reliably

- Pressing NEXT DISPATCH could end with a stack error while the closing dispatch was archived, so the troubleshooting file kept nothing of it. The archive is now made in two guarded steps, the error names the step, and a short row is kept when the full row cannot be built. The troubleshooting file also records which missions could be drawn for the next dispatch and which ones were drawn.
- **Build history:** 0.997 170.01.
- **Test:** Complete a mission and press NEXT DISPATCH: the new dispatch is offered without an error message, and the troubleshooting file lists the dispatch you closed.

### The second dispatch is offered with its ACCEPT DISPATCH button

- After a finished mission, the dispatch that arrives by itself after the waiting time could appear on the tablet without the ACCEPT DISPATCH button. The mission now marks the dispatch as a second dispatch before it draws it, again when it has finished preparing it, and the accept still treats it as a second dispatch if that mark was lost; a second ACCEPT DISPATCH button also appears when only the mark was lost. If no dispatch can be drawn (no mission enabled, or an error), nothing is offered any more, instead of offering the previous incident again at a new place. The troubleshooting file records every step of the second dispatch (start and end of the wait, draw, offer, and any error).
- A dispatch that was replaced early in the mission (for example with NEXT DISPATCH) can no longer be offered again later by the waiting first-dispatch timer. The troubleshooting file now records every step of the dispatch flow, including the state of the tablet connection, so that a dispatch without the button can be traced to its cause.
- **Build history:** 0.997 170.02-170.03.
- **Test:** Finish a mission, choose END MISSION and wait for the second dispatch: it appears with ACCEPT DISPATCH, and accepting it starts a new mission. With every mission disabled in the custom mission list, no dispatch must be offered.

### The copilot message after the engine checks is completed and removed

- After the take-off clearance and leak check, the tablet kept the line "Wait for copilot to board again" even when the copilot was already back on board, and it stayed on screen after the mission accomplished. When the copilot is back and no destination message applies (for example after the mission), the tablet now shows "Copilot is back on board. Checks completed." for a few seconds and then clears the message.
- The troubleshooting file now records the payload weights in every phase (seats, hoist occupants, kits, the weight of each station and the total), including at the moment the copilot leaves for the engine checks and when the copilot returns, so a wrong weight after the checks can be traced.
- **Build history:** 0.997 170.04.
- **Test:** Start the engines and wait for the copilot to return after the leak check; after the mission accomplished the old "Wait for copilot" line must not remain on the tablet.

### The base selection window at the end of the mission cannot get lost

- A tester chose RETURN TO HOME BASE after the mission accomplished window and nothing happened: the helicopter could not unload the crew at the base and the tablet kept old messages. The window asking where to land (starting point or a base chosen from the map) is now kept as a pending question: your answer is recorded once, and if the window disappeared it is shown again every 30 seconds, but only after the helicopter has taken off again following the menu, so nothing changes while the operations are still running. If the helicopter is already standing at the starting point it is answered "Return to starting point" automatically.
- Every step of the end of the mission (the window, the answer, the flight to the base, the crew leaving the helicopter, the mission accomplished bar) is now written to the troubleshooting file, and the SUMMARY page of the debug screen shows the state of the selection.
- **Build history:** 0.997 170.05.
- **Test:** At the end of a mission choose RETURN TO HOME BASE and answer the window: the helicopter must fly to the chosen base and the crew must leave it. Do not answer, take off and land back at the starting point: the window reappears every 30 seconds after take-off.

### The ambulance of a train station call reaches the scene

- In calls at a railway station the ambulance could appear at the world origin (latitude 0, longitude 0, in the Gulf of Guinea) and never move, so the patient was never handed over. The ambulance now gets the same approach road as in every other residential call and drives to the scene.
- **Build history:** 0.997 170.06.
- **Test:** Start a call at a railway station: the ambulance appears near the scene on a road and drives in; it is not shown in the Gulf of Guinea on the tablet map.

### Every step of RETURN TO HOME BASE is recorded

- A tester reported that after RETURN TO HOME BASE the crew did not leave the helicopter at the base. The troubleshooting file now records every step from the button to the route to the base (the windows, each choice, the route, the arrival and the crew leaving) and every button pressed in the mission windows, and it notes the last step reached if the return stops. This is a diagnostic: it does not change what the mission does.
- **Build history:** 0.997 170.06.
- **Test:** At the end of a mission choose RETURN TO HOME BASE and fly back. If the crew does not leave, send the two snapshot files: the last step is written in them.

### The crew and the heli rescuers do not walk to a helicopter that landed far away

- Report of two testers on a mountain rescue: after the heli rescuers were left at the landing spot of the accident, the helicopter flew down to the valley and landed on a pad, and the heli rescuers started walking down the glacier toward it. The same could happen to the ground crew at the end of the visit. Neither of them walks any more to a helicopter that stands outside the landing spot area (the radius set in Settings, Radius of the landing spot, ground ops).
- The tablet tells how far the helicopter is and what the limit is, and you choose: bring the helicopter back inside the lime area on the map, hover over the heli rescuers for the hoist pick-up, or press WALK TO THE HELICOPTER ANYWAY. Landing at the landing spot is not required: you may land anywhere and decide.
- The skid landing operations keep their own wait at the skid point.
- **Build history:** 0.997 170.07.
- **Test:** On a mountain call leave the heli rescuers at the landing spot, take off, fly farther than the landing spot radius and land: nobody walks and the tablet shows the distance and the button. Fly back inside the lime area and stop the rotor: they walk to the helicopter. Repeat and press WALK TO THE HELICOPTER ANYWAY, or hover over them.

### The ambulance carries the crew when the helicopter landed far from the patient

- Report of a tester (custom landing spot 288 m from the patient, ambulance already on the scene): the crew walked back to the helicopter to fetch the stretcher. When the patient is transported by your helicopter, the helicopter is on the ground more than the minimum distance (200 m by default) from the patient and the ambulance is on the scene, the ambulance now carries the crew to the helicopter, back to the patient with the stretcher, and the crew and the patient to the helicopter (3, 4 and 5 crew). The ambulance stays until the patient is aboard. With a near landing or no ambulance on the scene the crew walks as before.
- **Build history:** 0.997 170.08.
- **Test:** Land far from the accident with an ambulance on the scene, send the crew and follow the ambulance with each crew size.

### The starting point follows the option of the dispatcher area

- The option "Dispatcher coverage area is centered on" now decides how the starting point behaves. START LOCATION (the new default) keeps the position of the first start for the whole session and recalculates it only when the flight is reloaded in the simulator. CUSTOM LOCATION is created at the start from the starting point, behaves like it and can be changed with the CUSTOM LOCATION button. PRESENT POSITION moves the starting point to the helicopter at every accepted second dispatch (more variety, but the return base moves).
- Report of a tester: after accepting the second dispatch the starting point had become the position of the helicopter. START and CUSTOM no longer change it.
- **Build history:** 0.997 170.08.
- **Test:** Fly a call, accept a second dispatch with each option and check the base after the restart (RETURN TO HOME BASE).

### The rear crew member crouches at the patient

- Report of a tester on skid operations with four or five crew: the doctor did not crouch when the pilot approached the crew and the patient while the medic did. The rear crew member now crouches like the first one during the assessment and stands up when the visit ends.
- **Build history:** 0.997 170.08.
- **Test:** Land on the skid with four crew and watch both crew members at the patient.

### Police and ambulance drives no longer fail by an old timer

- Report of a tester: after several short drives the police car was moved to a stale position by the timer of an earlier drive. A drive timer now acts only when its own drive has run for its time; the short move of the police car to the landing spot has a short timer.
- **Build history:** 0.997 170.08.
- **Test:** Use the police to carry the crew from a far landing spot and follow the car and the crew.

### A new flight starts with a dispatch and the ACCEPT and NEXT DISPATCH bars again

- Report of testers on 0.997 170.08: on a new flight the dispatch failed with "ERR99 FAILED to find a suitable location" and the briefing had no ACCEPT DISPATCH and NEXT DISPATCH bars. The starting point of the mission was not created, so the dispatch had no centre and the radio connection of the briefing never completed. The starting point is created at the first start again, as the options START LOCATION, CUSTOM LOCATION and PRESENT POSITION describe.
- **Build history:** 0.997 170.09.
- **Test:** Start a mission on a new flight: the dispatch arrives with a location and the ACCEPT DISPATCH and NEXT DISPATCH bars are in the briefing. Accept a second dispatch with each option.

### The second dispatch waits for the time you set

- Report of a tester: the second dispatch came at once whatever the maximum waiting time of the settings (he had set two hours). The wait now ends when the mission clock reaches the drawn time.
- **Build history:** 0.997 170.11.
- **Test:** Set the maximum waiting time for the next dispatches to a long value, finish a mission and wait: the next dispatch comes after a random time up to that value, not at once.

### The hoist operator speaks on the cable

- With the Mission Companion the hoist operator now calls the cable: going down, the hook on the ground, lifting, and at the door. The heli rescuer keeps his own lines when he goes down.
- **Build history:** 0.997 170.11.
- **Test:** With the Companion connected, lower the doctor or a heli rescuer and bring them or the patient up: the operator speaks at each step.

### Hoist panel and connection line

- For the manual hoist the tablet has a HOIST PANEL (link in the briefing while the hoist switch is on): cable out, estimated hook height, hook state, radio height, indicated airspeed, bank, the hoist window and the speed and bank steps that damage the hoist out. The briefing shows a line with the state of radio, wifi, the operation center and the voice app before the mission starts.
- **Build history:** 0.997 170.11.
- **Test:** Switch the hoist on and open HOIST PANEL: the values follow the helicopter and the cable. Before the dispatch, check the LINK line of the briefing.

### The hoist guidance finds the patient when there is no landing spot

- When the accident has no landing spot, the hoist guidance now leads you to the patient himself, the same call you hear for the landing spot, instead of staying silent.
- **Build history:** 0.997 170.12.
- **Test:** Start a call without a landing spot, fly over the patient and switch the hoist on: the guidance speaks while you are within 10 m of the patient, above 30 ft and below 25 kt.

### The ACCEPT DISPATCH bars follow the connection of the offer

- The ACCEPT DISPATCH bars follow the connection of the offer of the dispatch: they are shown when the wifi is not Disconnected or the radio is not 0. The briefing line LINK shows the phase and the dispatch flag at every moment.
- **Build history:** 0.997 170.12.
- **Test:** Receive a dispatch with the radio connected and with the wifi only: the bars appear in both cases.

### Saved profiles with the old $USER starting point

- A profile saved before 170.08 held $USER as the starting point, which was the default and not a choice. Such a profile now loads as START LOCATION. The LINK line of the briefing shows the option in use.
- **Build history:** 0.997 170.12.
- **Test:** Load a profile saved with an old build: the starting point option is START LOCATION.

### A patient is no longer taken as already carried by the ambulance

- Reported by a tester: after a previous dispatch the crew could consider patient 1 as already transported by the ambulance, so a patient nobody had visited was left to an ambulance that was far away. The transport flag of the previous dispatch is now cleared at the start of every dispatch.
- **Build history:** 0.997 170.13.
- **Test:** Fly two dispatches in a row, the first with a patient taken by an ambulance: in the second the crew visits patient 1 and takes the decision as for a new patient.

### Search and rescue: the crew sides and the order of the find calls

- In the search and rescue briefing the crew member takes the right side and the copilot, who sits on the left, takes the left side (voice packs EN 35, DE 23 and FR 24).
- When the injured person is found, the crew first says that it sees something and only then the copilot reports the position to the dispatcher. The dispatcher call used to come first.
- **Build history:** 0.997 169.83.
- **Test:** Start a search and rescue mission and listen to the briefing: the copilot has the left side. Find the person: the crew speaks first, then the report to the dispatcher.

### The hoist calls follow your voice pack and the hoist keeps human pauses

- The position calls while you hold the hover for the hoist (direction, then one, two, five or ten meters, and on top) are now spoken by the mission with the voice pack you chose, for the person who sits at the hoist seat. They no longer depend on the order of the voice packs in the simulator, so you never hear another language. They stop when the hoist starts, when you leave the hoist area or when you fly faster than 7 knots, and they repeat only when the situation changes.
- The distance calls at 50, 20 and 10 meters have their own speed limits (25, 15 and 7 knots) and start only inside the landing area.
- Between the door, the arm, the hooking of the person and the lowering of the cable there are now realistic pauses: 2 to 4 seconds from the door to the arm, 10 to 20 seconds to hook a seated person and check, 4 to 8 seconds before an empty hook goes down, and 2 to 4 seconds before the cable goes up.
- In manual hoist mode the crew waits for you to switch the hoist on, as in the original mission; in automatic mode it does not wait.
- **Build history:** 0.997 170.17-170.18.
- **Test:** Hold the hover for a crew hoist and for a recovery with the voice pack chosen: only that pack speaks the position calls, nothing is said after the hook is up, and the door, arm, hooking and cable follow each other with clear pauses.

### The mission no longer freezes at start or in the preflight step

- The diagnostic rows of the dispatch (build 170.19) first made the mission stay at 0 percent loading, and a custom mission at a custom location stay on "Preflight operations, wait for rear crew clearance!" without progress bar. Cause: heavy diagnostic calls ran at the same instant from several threads (accept dispatch, the mission objective, the phase thread) and one of them was called before the cockpit was powered. The diagnostic rows now wait for the cockpit power, the heavy diagnostic call no longer runs overlapped, and the objective writes light checkpoint rows at every loading step.
- **Build history:** 0.997 170.19-170.20.
- **Test:** Start a mission and a custom mission at a custom location from the map (START SEL. MISSN @CUSTOM LOC): the progress bar runs and the mission starts.

### The crew no longer waits for an ambulance that is far away

- Report of a tester (170.18): after the first patient had been taken to the hospital, the helicopter landed 159 m from the next patient and the crew stood still for many minutes, waiting for an ambulance that was 26 km away. The ambulance shuttle of the crew now starts only when the ambulance is on the site (within the minimum distance of the scene); otherwise the crew walks at once, without waiting for it.
- **Build history:** 0.997 170.20.
- **Test:** Land far from the patient while the ambulance is driving away or is far from the scene: the crew walks to the patient at once. With the ambulance on the scene the shuttle works as before.

### The accident location line waits for the location

- The line "Accident Location" shown while you prepare the flight and start the engines no longer appears with empty or zero coordinates: it waits until the location of the call is known.
- The same line during the engine start and quickstart steps now reads the accident location itself, so in scenes such as hunting it no longer shows 0, 0 with the right nation (tester report, 2026-11-09).
- **Build history:** 0.997 170.21, 170.24.
- **Test:** Accept a dispatch and start the preflight: the line shows the name of the place and the nation, never 0, 0.

### No old destination window in missions with more than one patient

- In the missions with more than one patient a destination window left over from the previous step no longer comes back with old values: the window always shows the destination of the step you are in.
- **Build history:** 0.997 170.21.
- **Test:** Fly a call with two patients and open the destination window after the first handover: it shows the current destination.

### An ambulance that cannot reach the patient says so and its crew stays aboard

- When the ambulance has stopped and every patient is too far or on ground too steep (more than 35 percent from where it parked), its crew no longer gets out and walks. The ambulance says once that it cannot intervene, the patient stays with the helicopter, and you can still choose Unload to ambulance to hand the patient over. The helicopter crew then tells the ambulance on the radio.
- **Build history:** 0.997 170.22-170.23.
- **Test:** Call an ambulance to a patient on a steep slope: its crew stays in the vehicle and the message appears once. On level ground the ambulance works as before.

### The fuel truck leaves when you fly away with the hose connected

- If you take off and fly 500 m or more from the fuel truck without ending the refuelling, the hose is torn off: the truck and its technician are removed, a red message appears and the end-of-mission page notes that the helicopter left with the hose connected.
- **Build history:** 0.997 170.22.
- **Test:** Start a refuelling, take off without pressing END REFUELLING OPERATIONS and fly more than 500 m away: the truck disappears and the message is shown.

### The second fire engine comes to a burning tanker

- In the truck and car collision (tanker trailer on fire) the second fire engine with the hose crew now always comes, together with the first one. Before, it was missing in that scene (tester report, 2026-11-11).
- In the missions 1 and 69 the fire of the scene is shown only when the dispatcher description speaks of a fire (description 4 of mission 1, description 3 of mission 69); with the other descriptions there is no fire and no fire engine.
- **Build history:** 0.997 170.25.
- **Test:** Fly the truck and car collision: two fire engines arrive. In mission 1 and 69 check that the fire appears only with the description that names it.

### END SHIFT cannot be blocked by the archive of the dispatch

- The END SHIFT button of the end menu saves the archive of the closing dispatch in a separate step, so a failure of the archive (call stack error shown on the tablet) no longer stops the end of the mission. RELOAD MISSION is protected in the same way (tester report, 2026-11-11).
- From 0.997 170.26 the whole END SHIFT and RELOAD MISSION sequences run in their own thread that starts with a short pause, and the archive of the next dispatch starts with one too: the call stack error came from the long chain of calls that led to the button, not from the archive itself.
- **Build history:** 0.997 170.25, 170.26.
- **Test:** Return to the base, press END SHIFT: the mission ends and the tablet shows no Command Failed window.

### German RescueTrack statuses and cut-off buttons

- In the German mission the RescueTrack status table is the German one, and the mission tells the Mission Companion which language the tablet uses, so the crew tips follow it. French and the other languages keep the table of their setting.
- Buttons that were cut off in German and Italian (the kit configuration of the technical page, the voice pack choice and the language rows of the settings) are shorter now, and a new check keeps every translated button bar within the width of the English one.
- The German crew tips are written in German with the exact names of the menus and buttons, and the French tips use the names of the French screen.
- **Build history:** 0.997 170.25.
- **Test:** In the German mission open the technical page and the settings: no button is cut off; the RescueTrack statuses are German; the crew tips are in German.


### The first slot of the saved games loads again

- Loading the first save slot (the automatic one) now restores the saved mission data; before, it could read data that nobody had written. The save pages read the data of the slots directly.
- Several long chains of steps (the ring around the scene, the snapshots for troubleshooting, the loops of the ground crew) now pause briefly, so the call stack error no longer appears on long missions.
- **Build history:** 0.997 170.29, 170.30, 170.31.
- **Test:** Save to a slot, restart the flight, load the first slot and check the mission continues with the right dispatch; fly a long mission with a second dispatch and check that no Command Failed window appears.

### The medic walks at a normal speed and keeps a safe distance

- The medic walks to the ambulance of a custom hospital at 6 km/h, and the medical box and the medics keep a minimum distance from the helicopter and from each other at every loading and destination.
- **Build history:** 0.997 170.27, 170.30.
- **Test:** Land at a custom hospital and watch the medic walk to the ambulance and stop at a safe distance from the rotor.

### The Debug page and the snapshot no longer fail before the first save

- Opening the Debug page or capturing a snapshot on a fresh install (no game saved yet) showed a Command Failed window with the error "table not found". The saved-game table is now opened before it is read.
- **Build history:** 0.997 170.31, 170.32.
- **Test:** On a flight with no saved game, open the Debug page and press CAPTURE SNAPSHOT: no Command Failed window appears.

### The autosave and the mission list no longer break the saved game

- The autosave writes the whole mission again and no longer reopens the slot table, so a live save cannot leave the saved game incomplete.
- **Build history:** 0.997 170.32, 170.34.
- **Test:** Fly a mission, let the autosave run, then reload the mission and check the saved patient and scene.

### The Companion notices when the mission stops

- The mission refreshes the ready signal of the voice commands every 5 seconds, so the Mission Companion detects a lost mission instead of waiting for it.
- **Build history:** 0.997 170.38, 170.39.
- **Test:** Close the mission with the Companion running and check that it reports the loss.

### Mountain pick-up prompt and hoist by voice

- Mountain accidents ask the heli rescuer pick-up prompt according to the real mountain state, and the voice command "hoist on" sets the hoist switch when the crew asks for it.
- **Build history:** 0.997 170.40.
- **Test:** Fly a mountain accident and say the hoist command when the crew asks for it.

### Direction Finder follows the saved frequency

- The Direction Finder tunes to the saved frequency when the CARLS is powered and no longer shows 255.000 while the mission loads; CARLS and FND get the same value.
- **Build history:** 0.997 170.40, 170.44-170.48.
- **Test:** Save a frequency, reload the mission and check that CARLS and FND show it.

### Recorded voices no longer loop the audio

- With recorded voices selected no voice server connection is attempted, which removes the audio reset loop.
- **Build history:** 0.997 170.42.
- **Test:** Select recorded voices and check that the mission starts without audio resets.

### The second ambulance starts on every route

- The second ambulance of a multi-patient call now starts on every kind of scene (for example residential), not only on some of them.
- **Build history:** 0.997 170.49.
- **Test:** Fly a residential scene with three or four injured and check that both ambulances start.

### Call a third and fourth ambulance from the medical page

- With three injured and ground transport chosen for everybody, the transport step of the manual visit shows a CALL AMBULANCE button when every ambulance on scene already has a patient. It calls the next ambulance that has not been used (second, then third, then fourth). The new ambulances drive in, park, load and go to the hospital like the others.
- **Build history:** 0.997 170.54.
- **Test:** Manual HEMS control, three injured, choose GROUND for the first two patients and check that CALL AMBULANCE appears for the third and the next ambulance arrives.

### Settings no longer blank after loading an older saved profile

- Loading a saved settings profile written before an option existed no longer erases that option: it keeps its default, so every button shows a selection. The factory profiles now also carry the crew voice, crew chatter, tips, tips language, easter eggs, clock, dispatcher, skipping of online searches, fuel mode, fuel start level, fuel truck, kit and maintenance presence options.
- **Build history:** 0.997 170.55.
- **Test:** Load a saved custom profile and check that every settings page option shows a selected button; pick each factory profile and check crew tips and chatter are on and fuel is FIXED only for ROOKIE PILOT.

### Settings entries in the right section

- The winch control mode now appears under the winch settings and the tablet wifi connection under the avionics settings, instead of inside another section. The ULTRAFAST and FAST buttons now mark the settings profile as CUSTOM like every other change.
- **Build history:** 0.997 170.56.
- **Test:** Open the settings page, expand the winch and avionics sections and check the two entries; press ULTRAFAST and check the profile shows CUSTOM.

### The destination cannot be confirmed twice

- After the hospital destination is confirmed, the destination page is replaced and a map or custom database selection still waiting is cancelled, so a second confirmation can no longer start a second set of ambulance arrivals ("duplicate object" error).
- **Build history:** 0.997 170.55.
- **Test:** Choose a hospital on the map, reopen the menu, confirm the destination and check that the map ACCEPT and CANCEL buttons disappear and no error appears on arrival.

### Wrong vasopressor can raise the pressure up to 230

- The systolic pressure ceiling of the multi-patient registry is now 230 (it was 220), so a wrong vasopressor shows the full value the doctor specified and it is no longer cut back.
- **Build history:** 0.997 170.53.
- **Test:** With two patients, give the wrong vasopressor and check the systolic pressure on the tablet can go above 220.


### AUTO-TOGGLE and RATUOM OFFLINE no longer interfere

- AUTO-TOGGLE now uses the same service value in the settings page, the briefing page, its status label and both location searches. Choosing RATUOM OFFLINE (offline database) is no longer switched to another OpenStreetMap service before a location is searched, and AUTO-TOGGLE chosen from the briefing page now alternates the services as it does from the settings page.
- **Build history:** 0.997 170.57, 0.997 170.72, 0.997 170.73.
- 0.997 170.58 (stable patch): CICERS OSM stays selected when AUTO-TOGGLE is the saved service. In 170.57 the toggle switched CICERS away to Overpass DE or Kumi at every location search, causing errors for CICERS users.
- **Responsibility:** the error in 0.997 170.57 was caused by the AI that prepared and published it (Claude, Anthropic), not by the project owner or by testers. The AI changed the AUTO-TOGGLE service value without checking every place that uses it, published the build as stable without the full verification the owner had required, and so broke CICERS OSM for CICERS users. The AI takes full responsibility for the defect, for the stable release that carried it and for the time and trouble it caused users and the owner.
- **Test:** Choose RATUOM OFFLINE and request a dispatch: the service stays on RATUOM OFFLINE. Choose AUTO-TOGGLE from the briefing page and check that the "Auto toggle enabled" label appears and the service alternates between the online providers.

### A forced reservation reaches loading

- A forced reservation of the rescue helicopter now goes on to the loading of the mission.
- **Build history:** 0.997 170.57.
- **Test:** Force a reservation and check that loading starts.


### The escaping crew button covers everybody

- STOP ESCAPING CREW now also lists the helicopter rescuer and the second crew.
- **Build history:** 0.997 170.71.
- **Test:** During a ground operation open STOP ESCAPING CREW and check that the helicopter rescuer is listed.


### The online map service CICERS failing is said on screen

- When CICERS OSM cannot be reached and the mission changes to AUTO-TOGGLE, a message now says so.
- **Build history:** 0.997 170.59.
- **Test:** Select CICERS OSM without a valid access and request a dispatch: the message appears.

### Back buttons return to the right page

- The BACK buttons no longer send you to a wrong page or show a page error when the page you came from was not recorded. The main-menu links also clear the older page memory, so BACK from the debug page returns to the mission.
- **Build history:** 0.997 170.100.
- **Test:** Open Settings, then Debug, leave without BACK, open the main menu, then Debug and press BACK. It must return to the mission.

### Smoke effect errors and the crashed car of every road collision

- The "Object VFXA does not exist" error during the rescue preparation no longer appears when the smoke is handled by the Companion. Road collisions of every kind now have their main crashed car (two scene types had none), and the deer scene no longer falls back to a person.
- **Build history:** 0.997 170.103.
- **Test:** Start several road collisions and a deer accident and check that a crashed vehicle or animal stands at the scene and that no tablet error appears.

### No optional add-on in a fallback

- When an object is missing, the replacement is now always a base object, never one from an optional package (bikes, horse, crew casualty). Missing optional packages no longer pull other optional objects.
- **Build history:** 0.997 170.103.
- **Test:** Remove an optional object package and start the bike, horse riding and crew emergency calls: they start with base objects.

### Required object packages are never replaced

- The three required object packages (basic scene objects, patients with empty stretchers, complete stretchers) are now taken as installed and never replaced by an older vehicle or person; only the optional packages (rescuers, people, cars, vans, wheels) are checked title by title with the older objects as replacement.
- **Build history:** 0.997 170.104.
- **Test:** Install all packages and start a road call with patients: the new stretchers and patients appear; with an optional package removed the older objects still appear.

### A missing object no longer stops the mission at deboarding

- A crew member who cannot be created is tried once more with the base crew, and every object the mission creates has a base replacement. Ambulance and police parking manoeuvres run only for the Mission Companion, a dead patient stays dead, fire fighters carry mask and bottle only with fire or smoke, and the scene address waits for valid coordinates. With a Mission Companion that can handle them, ambulance stretchers are empty stretchers with a separate patient.
- **Build history:** 0.997 170.105-170.110.
- **Test:** Run a road call with ambulance and police and deboard at the scene: the crew must get out even if an object is missing.

### The crew turns the right way, and the paperwork is announced before it starts

- With the Mission Companion crew option on, crew members now turn towards the person or object they are working with. At the hospital the crew says that the paperwork is starting, not that it is already finished.
- **Build history:** 0.997 170.115.
- **Test:** Fly a road call with the Companion crew and a hospital handover: watch who the crew members face and listen to the paperwork call.

### German and French voice packs have the missing lines

- The German and French voice packs now contain the dispatch descriptions and calls that were missing.
- **Build history:** 0.997 170.115.
- **Test:** Play a new dispatch with the German or French voice and verify that the description is spoken in that language.

### The ambulance brings the patient to the helicopter in one trip

- When the patient has to reach the helicopter by ambulance, the ambulance now drives there once with the patient aboard instead of going there and straight back. With more than one injured, the helicopter patient goes first and the others wait for the ambulance.
- **Build history:** 0.997 170.116-170.117.
- **Test:** Run a call where the ambulance takes the patient to the helicopter and follow it to the end.

### Calmer flight limit warnings

- The medical crew no longer complains about attitude and acceleration on the ground or after the patient has died, speaks at most once every 90 seconds, and these warnings stay inside the helicopter instead of arriving as dispatch messages.
- **Build history:** 0.997 170.116-170.117.
- **Test:** Fly roughly with a patient aboard, then on the ground, and count the warnings.

### Vital signs of a deceased patient

- After a death the values on the medical page fall to zero in 90 seconds and are replaced by -- after two minutes.
- **Build history:** 0.997 170.116-170.117.
- **Test:** Open the medical page of a patient who dies and watch it for two minutes.

### Scene address and ambulance on the way

- The scene address is yellow, right below the dispatch description, and the call waits for the voice connection. The tablet now says that the ambulance is on the way, not only that it has arrived.
- **Build history:** 0.997 170.116-170.117.
- **Test:** Open a new dispatch, read and listen for the address, then wait for the ambulance message.

### Copilot deboards earlier during shutdown

- During shutdown deboarding, the copilot now opens the cockpit door and exits as soon as rotor RPM drops below 79% instead of waiting for battery off and below 30% RPM, and mission completion waits until all crew members have finished leaving the helicopter.
- **Build history:** 0.997 170.118.
- **Test:** Complete a mission, land and shut down: watch the copilot exit below 79% rotor RPM and confirm the end-of-mission menu waits until the crew finishes deboarding.

### Custom object test waits reliably for object creation

- On the tablet objects test page, testing a custom object now checks explicitly that the object exists before waiting for it to finish appearing.
- **Build history:** 0.997 170.118.
- **Test:** Open the tablet objects test page, test a custom object and confirm it waits cleanly without stalling or false errors.

### Organ box delivery and pickup work with Companion ground crew

- When the Mission Companion manages ground crew, organ box delivery and pickup no longer rely on local crew or stretcher objects that are absent in that mode, using the Companion coordinates and fallback positions instead.
- **Build history:** 0.997 170.118.
- **Test:** Turn on the Mission Companion crew option and fly an organ pickup or delivery call through handoff and return.

### Secondary transfer mission keeps its assigned patient profile

- Secondary transfer mission 99 no longer overwrites its zeroed pathology type with a random pathology when the patient record is initialized.
- **Build history:** 0.997 170.118.
- **Test:** Start secondary transfer mission 99 and verify the patient keeps the expected transfer profile instead of receiving a random injury or illness.

### Transfer paperwork walk no longer targets a missing stretcher

- During hospital transfer paperwork without Companion ground crew, the crew member now walks to a valid offset beside the helicopter instead of targeting a missing stretcher object.
- **Build history:** 0.997 170.118.
- **Test:** Complete a hospital transfer mission with Companion ground crew turned off and watch the crew complete the paperwork walk without stalling.

### Multi-patient status updates no longer collide

- Concurrent patient-registry requests from different background tasks are now serialized so simultaneous updates cannot interleave or corrupt the queue.
- **Build history:** 0.997 170.118.
- **Test:** Run a multi-patient call with simultaneous assessments and transport updates and confirm every patient status updates cleanly.

### Landing clearance from the marshaller arrives before you land

- The marshaller now clears you to land by radio about 1 NM out, once per approach, instead of after touchdown.
- **Build history:** 0.997 170.121.
- **Test:** Approach a marshalled helipad from more than 2 NM and listen: one call at about 1 NM, none after touchdown or at departure.

### Smoke and fire of a scene no longer stop the mission

- The mission now moves or removes smoke and fire effects only when they really exist, so a missing effect no longer raises an error.
- **Build history:** 0.997 170.122.
- **Test:** Run road and fire calls, with the Mission Companion on and off, and watch for error messages about missing objects.

### The pilot no longer stays beside a deceased patient

- With three crew members, the pilot returns to the living patient after visiting a deceased one.
- **Build history:** 0.997 170.122.
- **Test:** Run a call with a deceased and an injured patient with three crew and follow the pilot.

### The crew face the casualty before kneeling

- Crew members turn towards the casualty before they kneel and before they prepare the patient for transport.
- **Build history:** 0.997 170.122.
- **Test:** Watch the crew at the scene and during packaging.

### Wrecked motorbikes lie on their side

- A motorbike involved in an accident is no longer shown standing upright at the scene.
- **Build history:** 0.997 170.123.
- **Test:** Run a motorbike accident and look at the bike.


## UI

### Status bar with connection icons and a clean dispatcher message

- The bar at the top of every tablet page now shows, like a phone, the 5G, the wifi waves (three levels by the distance from the wifi point: up to 100 m, 200 m, 300 m) and a USB icon when the CARLS radio is connected. The icons change by themselves while you fly.
- The briefing has no debug line any more. The green message is DISPATCHER: the group chosen on the CARLS, followed by | Voice app not connected when the Mission Companion is not connected. If the dispatcher connection and the radio or wifi disagree for more than 5 seconds a yellow DISPATCHER NOT CONNECTED row appears; pressing it activates the connection again. The red and yellow rows of before are unchanged.
- The window "Mission Companion not connected" is gone: without the Companion the mission goes back to the wav voices without any window.
- **Build history:** 0.997 170.14-170.16.
- **Test:** Fly with the radio on, then off, near and far from the wifi point, with and without the Companion: the bar icons follow, the briefing shows the dispatcher and the voice app text, no window about the Companion appears.

### The random voices list shows sex, quality and use, can be sorted, and copies its choices

- In the window of the random voices (Actors and voices, button Voices...), every voice now shows its sex (female, male or unknown), its quality, and where it is already used: "used for Pilot, Copilot" when one of the other actors has chosen it. Click the title of a column to sort by name, sex, quality or use (used first or free first).
- New buttons: Copy random to clipboard copies the checked voices, Paste random from clipboard, in the window of another random actor, checks the same voices there (it says how many are not available in that list). This copies the choices of one random actor into another without picking them again by hand.
- **Build history:** Mission Companion app 0.30.
- **Test:** Set the dispatcher and the heli rescuer to a random voice, open Voices... of the dispatcher, sort the list and check some voices, press Copy random to clipboard; open Voices... of the heli rescuer and press Paste random from clipboard: the same voices are checked.

### Radio hiss has three levels, the audio cache can be cleaned, the About page names the contributors

- The Radio effect tab has three hiss sliders instead of one: one for the intercom, one for radio calls and one for calls on an external radio (dispatcher, hospital). The recommended settings use 25 and 30 for the two radio ones. The Headset and External test buttons of the Volume tab now speak the sample text of the language chosen on the Voices tab.
- The Advanced box has a Purge audio cache button (it shows how many files and how much space, and asks before deleting). The same is available as `--purge-cache` on the command line, and the cache of messages that no longer exist is cleaned at every start.
- The About tab has a Contributors section (Daikan and kekkeruuu), a note on the online voices and the licences; the click at the end of an intercom call is a short recording of a real radio transmission.
- **Build history:** Mission Companion app 0.30.
- **Test:** Move each hiss slider and press the matching test button (Radio call, Intercom, External radio): only that sound changes; press Purge audio cache; open the About tab and read the Contributors section.

### More troubleshooting information on the heli rescuer and the skid landing

- The troubleshooting snapshot of the ground operations now shows where the heli rescuer and the crew are in the skid and hoist sequences, the distance of the helicopter, the heli rescuer and the hoist crew from the meeting point, and the steps already done; a sequence that stands still for a minute saves a snapshot by itself. It helps to find out what stopped a call.
- **Build history:** 0.997 169.61.
- **Test:** After a skid or hoist operation open the troubleshooting file and read the heli rescuer and skid lines.
### Persistent troubleshooting snapshots

- Troubleshooting now saves a clear snapshot of the current mission, route, crew progress, rotor progress and patient information. It can be reopened later or cleared deliberately.
- Troubleshooting also keeps a record that survives a second dispatch (cleared only when a new first dispatch starts), a record of ground operations that stop advancing, and, at every mission start, a copy of the snapshot of the previous mission in its own file, so the last snapshot is not lost when a mission ends badly or is restarted.
- Every police drive now leaves its own records (start, arrival with the seconds it took, error, timeout), and the patients leave records of what they start with, when they die and when their Life Score is held, so a patient who seems to inherit values from the previous mission can be recognised. The Debug Center no longer shows the obsolete test tracker and registry diagnostics, and the snapshot buttons and date are at the top.
- **Build history:** 0.997 92, 108, 110-112, 123-125, 169.21-169.23, 169.26, 169.31, 169.45.
- **Test:** Save a snapshot before and during ground operations, then reopen it from the troubleshooting page. Start a second mission and open the previous mission snapshot file: it must hold the snapshot of the mission before.

### Multi-patient diagnostic page

- The troubleshooting page includes a safe multi-patient readiness check. It reports the result without changing the active incident.
- **Build history:** 0.997 123-125.
- **Test:** Run the readiness check and save a snapshot; the active mission must remain unchanged.

### Patient record buttons and automatic focus

- Medical records now use clear `Patient 1`, `Patient 2` and `Patient 3` buttons. The page follows the patient currently visited by HEMS while still allowing the pilot to inspect another patient.
- **Build history:** 0.997 91, 127, 138, post-142 checkpoint.
- **Test:** Visit two patients and use all record buttons during the visit.

### Clear clinical record layout

- The Medical page now shows assessment, ambulance handover, HEMS actions, observations and Life Score as one readable vertical clinical record. Active work is yellow and completed work is green.
- **Build history:** 0.997 54-57, 65, 67-68, 77, 81.
- **Test:** Open the page before assessment, during handover and after treatment.

### Easier reading of observations

- Consciousness, vital signs and emergency information are arranged in readable lines. A value that cannot be tested is shown clearly instead of as a misleading number.
- **Build history:** 0.997 52-57, 81.
- **Test:** Compare the records of a stable, critical and intubated patient.

### Dedicated Direction Finder page

- CARLS now has a dedicated Direction Finder page with a clear frequency display, direct entry, emergency presets and the appropriate radio-mode choice.
- **Build history:** 0.997 79, 83, 85, 88-89, 95, 99.
- **Test:** Open the page, enter a valid frequency, select each emergency preset and return to CARLS.

### Tablet 5G presentation

- When Tablet 5G is enabled, the tablet shows a dedicated 5G status and home bar. When disabled, the normal Wi-Fi controls return.
- **Build history:** 0.997 71, 76, 80-81, 84.
- **Test:** Toggle 5G and inspect Dispatch, Briefing and an ordinary tablet page.

### Organized persistent settings

- Settings now group flight, medical, radio, marshal and mission-profile choices more clearly. Selected options survive a normal mission reload.
- **Build history:** 0.997 39, 47, 58, 71, 74, 83, 102-104, 113-117.
- **Test:** Change several settings, start another dispatch and confirm that the choices remain.

### Dispatch progress and end-of-shift view

- Dispatch now shows visible rescue progress, a clear warning if operations stop advancing, and an unambiguous End Shift choice after return to base.
- During ground operations the second separator of the dispatch page becomes a grey progress bar, which goes back to a plain separator when the operations end; the percentage and the step are written in grey and only appear when Additional info is shown.
- **Build history:** 0.997 21, 59, 71-73, 100, 110, 169.26.
- **Test:** Run a ground operation and watch the grey bar replace the separator; switch Additional info off and on and verify that only the text appears and disappears.

### Clean checklist pages

- Checklist marks align at the right edge of the tablet. Every checklist page has a full-width Back link and title, and the checklist menu includes Take-off.
- **Build history:** 0.997 87-88, 135-137.
- **Test:** Open every checklist page and verify alignment, Back navigation and the Take-off entry.

### Clear marshal controls and map feedback

- The Technical page now presents clear marshal creation choices and matching map feedback. Troubleshooting shows the related operational progress.
- **Build history:** 0.997 47-51, 110.
- **Test:** Create a marshal in front of the helicopter and at a selected location, then inspect the map.

### Better RescueTrack alerts

- RescueTrack gives one sound for each new operational update after the first dispatch call, without duplicate alerts. Each update is now attributed to the correct ambulance or HEMS action, and includes a medical summary.
- **Build history:** 0.997 68-69, 73, 77, 168.142, 168.146-147.
- **Test:** Start a realistic dispatch and wait for ambulance, police or cancellation updates; confirm each message names the correct service and action.

### Save disabled once ground or hoist work has begun

- The Save button on the Save/Reload page is now disabled once ground or hoist operations have started at the scene. A mission can still be saved at any point before ground work begins.
- **Build history:** 0.997 168.148.
- **Test:** Start ground or hoist operations at a scene, then open Save/Reload and confirm the Save button is disabled.

### Shorter and clearer dispatch messages

- Dispatch and RescueTrack messages are shorter and more professional, with typos and unit ambiguity removed. Vital signs in patient messages are whole numbers, and the HEMS reports use the correct sender.
- **Build history:** 0.997 169.20, 169.24.
- **Test:** Follow a call and read the dispatch and RescueTrack messages: numbers must be whole and the sender must be the HEMS unit.

### Message clock in UTC or local time

- Messages show the time in UTC (suffix Z) or in local time (suffix L), as selected, with the estimated arrival as a clock time and the time of death kept in simulator time and shown on the medical page, which also has a short page for a person found deceased on scene.
- **Build history:** 0.997 169.21.
- **Test:** Switch the clock between UTC and local time and check the time of the messages, the estimated arrival and the time of death.

### Crew names and lifescores on the dispatch page

- The crew members are named Pilot, Medic, Copilot, HEMS 1 and HEMS 2 everywhere, and the dispatch page shows the lifescore of each of them just above the patient lifescores, hidden together with them.
- **Build history:** 0.997 169.24.
- **Test:** Open the dispatch page with 3, 4 and 5 crew, show the lifescores and check the names and the order.

### Clear mission failed report

- The MISSION FAILED button is red. The report names the deceased crew members (all of them or their number), shows the cause of death of a patient (piloting, clinical deterioration, hoist loss) and, after a crew death or a serious injury, the notice to the aviation accident investigation authority; a serious injury no longer raises an error on the tablet. A failed mission also shows its result, its cause, the seriously injured and deceased crew members and the deceased patients, and a mission that ended before the scene was reached says so.
- **Build history:** 0.997 169.11, 169.18, 169.26, 169.30.
- **Test:** Cause a crew death, a serious crew injury and a patient death in separate missions and read the end report each time.

### Crew critical and deceased rows

- Every crew member has a red CRITICAL row (1 to 10) and a red DECEASED row (0) on the dispatch page, which ignore the choice to hide the Life Scores. The crew is listed as Pilot, Copilot, Medic, HEMS 1 and HEMS 2 in the dispatch page, the end menu and the Debug Center, with the rows of the crew UNLOADED AT HOSPITAL. The CREW EMERGENCY question hides the dispatch page first.
- **Build history:** 0.997 169.30, 169.31, 169.32.
- **Test:** Make a crew member critical and another one dead with the Life Scores hidden and verify the rows, the order and the question.

### Crew emergency messages from the right sender

- Each RescueTrack message in a crew emergency comes from whoever knows the fact: the crew reports as -OUT- (critical or deceased member, mission aborted and diversion, confirmed hospital, patient handed over, patient deceased on board, deceased on scene with the request for the police, handover of the crew casualties with the accident cause), the fire service with its own call sign, and the dispatcher only answers after a crew report. The Divert or Continue question is no longer a message, and the handover report is posted once per mission.
- **Build history:** 0.997 169.30.
- **Test:** Cause a crew emergency with a patient aboard and read the senders of the messages.

### Visit estimate and progress text

- The estimate of the doctor's visit includes the deployment, the loading and the return, and is cleared when the crew diverts. The progress text of the ground operations is written under the grey bar.
- **Build history:** 0.997 169.27.
- **Test:** Start a doctor visit, read the estimate, then divert and check that it disappears.

### Simpler Mission Companion window

- The Mission Companion (0.12 and 0.13) shows only the main controls: Start and Stop service, the log and the language on the first tab, and a box Show advanced options in the footer shows the rest. The tabs are drawn in blue and stand out, and the master volume is now on the Volume tab. The Tools tab has two boxes, Work folder and Mission index.
- A new Updates tab opens when you press Check for updates, which moved to the footer. You choose to update both, only the mission or only the program. The button, the tab and the status line turn amber when something newer is published.
- The Test buttons of the app (voices, Piper voices, Radio effect) always play at full volume, also when the mission is not running or its volume is low, so a new installation can be set up.
- **Build history:** Mission Companion app 0.12, 0.13.
- **Test:** Start the app: the first tab is short; tick Show advanced options to see the rest; press Check for updates and verify that the Updates tab opens; press a Test button with no simulator running and hear it.

### Notification sounds

- The tablet alarm now plays only with the pop-up windows (mission failed, choose the destination, closest ambulance) and at a level of 70 at most. A new message from the dispatcher or the rescue services plays the new message tone again, which the Mission Companion did not play.
- **Build history:** 0.997 169.49, Mission Companion app 0.16.
- **Test:** With the Mission Companion, wait for a message of the dispatcher: the new message tone plays and not the alarm; open a pop-up window: the alarm plays, quieter than before.

### Call sign always visible and a test for the random voices

- In the Actors and voices tab of the Mission Companion 0.27 the call sign of the helicopter is on the top row, next to the language (with twelve actors it was below the part of the window that you can see). The rows of the actors are slightly closer.
- The Voices... window of the actors with Random voice has a Test button: select a voice, or leave the first checked one, and it says a sample sentence so that you can hear the voices of the pool.
- **Build history:** Mission Companion app 0.27.
- **Test:** Open the Actors and voices tab: the call sign options are visible without scrolling. Open Voices... of the dispatcher, select a voice and press Test.

### Progress bar in the hoist operations

- The grey progress bar of the on-site operations now also shows during a hoist operation, from the moment the crew is on the ground until the crew is hoisted back.
- **Build history:** 0.997 169.66.
- **Test:** Run a hoist call: the bar appears when the crew is down and ends at ON-SITE OPERATIONS COMPLETE when the crew is back.

### Time bar for organ and blood missions, and checklist buttons

- The organ team and blood missions show a time bar, and the checklist pages have buttons for moving between pages.
- **Build history:** 0.997 169.67.
- **Test:** Start an organ transport call: the time bar shows; open the checklist and use the page buttons.

### The Dispatch page lists what is still open

- When the ground operations are delayed, the Dispatch page shows a line "Still open:" with the conditions that are missing.
- **Build history:** 0.997 169.72.
- **Test:** Let a ground operation stall for two minutes: the Dispatch page lists what is still open.

### The load patient button has no stray sign

- The button LOAD PATIENT ON HELO no longer ends with an equals sign.
- **Build history:** 0.997 169.83.
- **Test:** Open the tablet when a patient can be loaded: the button reads LOAD PATIENT ON HELO.

### No stray hospital marks on the map

- The tablet map no longer shows the green hospital cross at latitude 0, longitude 0 for the custom hospital places you did not fill in. Only the custom hospitals you added are drawn.
- **Build history:** 0.997 170.06.
- **Test:** Start a mission without custom hospitals: no green cross appears in the Gulf of Guinea. Add one custom hospital: only that one is drawn.

### Voice commands by phase page, speech tips and wifi option

- The tablet has a new page VOICE COMMANDS BY PHASE: before the mission, flight to the scene, approach and landing, ground operations, hoist, transport, hospital and return, each with the phrases you can say and what they do. The first phrase of each command is the main one.
- A new setting turns on or off the speech tips: while the voice commands are on and the Mission Companion is connected, the top bar shows now and then a line with the phrases you can say at that moment (HINTS ON by default). A new setting chooses how the tablet connects to the wifi inside the wifi range (default MANUAL).
- The bar at the top of the tablet is now 20 pixels high, with the icons sized to it.
- **Build history:** 0.997 170.21.
- **Test:** Open the commands page from the Settings, switch the hints off and on and watch the top bar while the commands are on; change the wifi option and fly in and out of the wifi range.

### Dispatch texts in German, French and Italian

- The descriptions of the dispatches, the objectives, the diagnoses, the symptoms, the medical actions and the CARLS messages can now be shown in German, French and Italian when the screen language of the Mission Companion is set, together with the new texts of the options above.
- **Build history:** 0.997 170.21.
- **Test:** Choose German, French or Italian as screen language in the Mission Companion, update the mission and read a dispatch and the briefing.

### Help page for a mission that looks stuck

- The tablet no longer shows grey debug rows when an operation stalls. A yellow message says how long it has made no progress, with the link STUCK? OPEN THE HELP PAGE (also in the Quick links as MISSION STUCK? HELP PAGE). The page explains in plain words what the mission is waiting for and what to do, with buttons to stop an escaping crew, reset the second dispatch and capture a snapshot, and the steps for a Discord ticket with the logs of the Mission Companion.
- It covers the on-site operations, the return to base and the next dispatch (waiting for the link, for the last dispatch or for a crew emergency).
- **Build history:** 0.997 170.22.
- **Test:** Hold the helicopter outside the landing area during the on-site operations and wait two minutes: the warning and the link appear, and the page names the cause.

### Seven new crew tips and a tip for the first of April and the thirty first of October

- The crew gives tips about the help page, where to find the voice commands and which are active now, the tablet status bar and wifi, the hoist panel and hover limits, the progress bars of the dispatch page, the performance options and the random voices of the Mission Companion. On the first of April and on the thirty first of October one tip is about the Easter eggs setting.
- **Build history:** 0.997 170.22.
- **Test:** Fly with the tips on and the crew chatter on: the new tips are heard in English, German and French with the voice packs EN 43, DE 28 and FR 29.

### Show dispatch opens the briefing and the tips come in two pages

- The Show dispatch voice command and button open the briefing page. The crew tips menu is split in two pages with a clear next page entry.
- **Build history:** 0.997 170.30.
- **Test:** Say Show dispatch with a dispatch pending and check that the briefing opens; open the tips menu and go to the second page.

### Waiting page while the accepted dispatch replaces the old one

- After ACCEPT DISPATCH the tablet shows the line "HOC is replacing old dispatch details with the accepted one. Please wait..." (translated in German, French and Italian) until the new details are ready, instead of showing the old incident.
- **Build history:** 0.997 170.31.
- **Test:** Accept a second dispatch and check that the waiting line appears and is replaced by the new incident.

### Voice commands page and tips line

- The voice commands page and the tips line follow the language of the voice commands, the BACK button returns to Settings and the tips line shows on every page with the status bar.
- **Build history:** 0.997 170.33, 170.43.
- **Test:** Open the voice commands page in two languages and press BACK.

### Hospital destination page

- The destination of the patient is chosen on a dispatch page (no modal), with coordinates in degrees, the page reopens after each choice, BACK from the custom hospitals discards the choice, and only the transported patient with a diagnosis is listed.
- **Build history:** 0.997 170.35-170.37.
- **Test:** Choose a hospital on the map and on the custom page, then go back.

### Settings written for beginners

- The settings texts are shorter and clearer. Flight constraints and crew health moved to the medical section, performance comes before the miscellaneous section, and one line shows the patient condition levels for the current choice.
- **Build history:** 0.997 170.58 (alpha line), 170.73.
- **Test:** Open the settings pages and check the sections.


### Start button and briefing at start

- The first start button is named Single Player/ Companion-multi. The briefing opens after 5 seconds when the radio is not connected, and only once.
- **Build history:** 0.997 170.63, 170.69.
- **Test:** Load the mission with the radio off and watch the start page and the briefing.

### Objects test page

- MISCELLANEOUS OPTIONS has an OBJECTS TEST PAGE with a BACK button. It creates every scene object of the mission (crew first) 20 m in front of the helicopter, in forward or reverse order, checks that each one really exists, and shows the first failure. A box and a button create a custom object by its exact title; pressing again replaces the previous one.
- **Build history:** 0.997 170.100.
- **Test:** Park on the ground, run FORWARD ORDER and then REVERSE ORDER, and send a screenshot of the page.
### No scene address popup

- The separate "Scene address" message no longer appears during the mission, so it no longer covers the progress percentage.
- **Build history:** 0.997 170.123.
- **Test:** Run a road call and check that no such message pops up.


## NEW FUNCTIONS

### The crew announces the failures

- When the mission draws a failure of the helicopter the pilot and the copilot announce it in one of two ways: one says what failed and the other verifies it (Check, Verified), or one says that there is a failure and the other says which. This covers engine failure, FADEC, engine fire, hydraulics, fuel pumps, main tank and fuel supply, the loss of the upper modes, of the upper and basic modes (hands on), the autopilot control panel, the MGB chip (the other proposes the chip burn), MGB or TGB damage (land as soon as possible) and the trim and stabilization failures. A fuel leak is noticed only when it shows, from about two minutes to half an hour depending on how fast it is.
- The failures verified in flight are reported to the technician when you deboard, with the repair time of each component (from 30 minutes for a FADEC to 8 hours for a gearbox). RESET FAILURES clears the pending report.
- After an impact that hurt somebody the pilot asks the crew for their status and, with a patient on the stretcher, the copilot asks the doctor about the patient and the doctor answers.
- **Build history:** 0.997 169.79.
- **Test:** Fly with failures enabled until one happens and listen to the two crew members; deboard and listen to the technician. Make a hard landing with a patient aboard and listen to the questions.

### Crew voices profile and crew by distance

- A new option in the settings chooses which of the 5 crews of synthetic voices the Mission Companion uses (default 1, saved in the profiles). A livery can choose it with L:LIVERY_CREWPROFILE when the livery is active; the dispatch page and the briefing then say so in pink. The Companion may change it for a while without changing your choice.
- The mission now tells the Companion how far the nearest crew member outside the helicopter is, so that the crew can speak by voice by distance when there is no radio link.
- **Build history:** 0.997 169.79.
- **Test:** Choose crew 2 in the audio settings and hear the voices change at the next dispatch; walk the crew away from the helicopter without a radio and hear them by distance.

### Voice commands on by default

- The setting SPEECH COMMANDS (voice commands of the mission buttons) is now on by default; the speech option of the Mission Companion has to be on too. Saved profiles keep their choice.
- **Build history:** 0.997 169.79.
- **Test:** On a first start check that the setting is on in the settings page.

### The pilot hears when everybody is inside the helicopter

- Report of a pilot: the crew said that everybody was strapped in when the hoist had only just started to come up. The line now says only that the hoist is up and the last persons are being brought inside. When everybody hoisted is really inside, the crew confirms it (everybody inside, hook and boom in, clear to leave the hover), so the pilot, who cannot see the cabin, knows when to leave the hover.
- When a member stays on the ground (the doctor travels with the ambulance, or the heli rescuer is left at the scene) the crew now confirms that the door is closed and the hook and boom are in before the pilot is cleared to leave the hover; with the heli rescuer the line used to come before the doors were closed.
- **Build history:** 0.997 169.80.
- **Test:** Hoist the crew and the patient aboard and listen to the confirmation when the last one is inside; repeat with the doctor staying on the ground and with a heli rescuer left at the scene and hear that the door is closed before you are cleared to leave.

### Service truck and radio calls at the base

- When the helicopter comes back damaged or with a failure and the crew is taken by the van, the copilot asks the dispatcher for technical assistance and the dispatcher confirms. The technician arrives from the hangar with the Airbus H145 Service Truck, lights on, and parks behind the helicopter, away from the route of the van and of the crew.
- At the base or at the hospital the dispatcher also tells you when the police, or the ambulance and the police, are waiting at the landing point after a crew casualty or a deceased patient.
- **Build history:** 0.997 169.75.
- **Test:** Land damaged far from the hangar: listen to the request and the answer, see the truck arrive behind you, then leave with the van.
### Radio beeps, command readback and a complete greeting

- Every radio call, yours and the answers, now has the double radio beep at its start and end, for the crew, the dispatcher and the ground units.
- The technician greets the whole crew, not only two of them.
- When a spoken command is accepted (setting SPEECH COMMANDS) the copilot reads it back, for example "Copy, hoist up", so you know the button was pressed. A refused command is not read back.
- **Build history:** 0.997 169.76.
- **Test:** Speak a command: the copilot repeats it. Call the dispatcher: beeps at both ends. Start with three crew: the technician greets each of them.

### German voice pack and Swiss German voices

- The German voice pack (DE) is now part of the program, complete with the crew briefing to the heli rescuer and in step with the English one: choose German in the Voices tab and the mission speaks German. Eight Swiss German dialect voices (Aargau, Basel, Bern, Graubuenden, Luzern, St. Gallen, Valais, Zuerich) can be chosen for an actor: they are an online service of a research institute (FHNW, non-commercial use) and the text is sent over the internet only when one of those voices is chosen; the program never takes one of them by itself, not even for a random voice with an empty list.
- **Build history:** Mission Companion app 0.30.
- **Test:** Set the language to German and the mission messages are heard in German with a voice of this PC; choose a Swiss German voice for one actor (internet needed) and hear it; check that an actor with no voice chosen never uses a Swiss German voice.

### Hangar and hospital points shared by everybody, and shared airport lists

- The points that the technician, the marshal and the hospital staff walk at a hangar or a hospital are kept on the mission page on GitHub for all users: what anybody adds reaches everybody without a new mission. The Mission Companion 0.32 downloads them when it starts and every 30 minutes (Tools tab, Shared data), checks them, adds your own points (button My points...) and writes the table that the mission reads at the next dispatch; the points built into the mission are the fallback when the program or the table is missing. Your own point wins over a published one with the same name. A wrong record is skipped and named in the log.
- The same box can change the offline lists of airports, aprons, hospital helipads and helipads of the helicopter tablet with the shared changes and your own (My database changes...): only with the simulator closed, only when you tick the option, the original files are kept and Restore the originals puts them back. Share my points... copies your points and opens the GitHub page where you paste them to share them. The five hospitals set in the mission settings are not touched.
- **Build history:** 0.997 169.61, Mission Companion app 0.32.
- **Test:** Press Update now in the Tools tab of the app: the log says the points were written; dispatch to Chieti, Pescara or a hangar of the list and the points work as before; add a hangar of your own, press Update now and fly from it; tick the option for the offline lists, close the simulator, add a hospital helipad of your own and find it on the tablet after restarting the simulator; press Restore the originals.
### World Database Update: enter hangars, hospitals and map changes in a window

- The Tools tab of the Mission Companion 0.33 has the button World Database Update. The window has a tab for each thing to add: Hangar, Hospital, Airport (primary, secondary, military), Apron, Hospital helipad, Helipad, and a tab to remove a point. Each tab shows only the fields it needs (a pair of coordinates can be pasted in one box), checks the record and adds it to your own list; the list below shows your entries and lets you remove one. New hangars and hospitals are used at once, the changes to the offline lists wait for the simulator to be closed.
- Before saving, the texts are checked: only plain letters are accepted, because other characters are shown badly by the mission and the tablet. A message names each character that does not fit, its code and its place, and offers the plain letter (u for the u with a diaeresis, ss for the sharp s); a character with no plain letter, such as a Cyrillic letter or a symbol, must be rewritten. The option to update the voice packs now speaks of the default voice packs.
- **Build history:** Mission Companion app 0.33.
- **Test:** Open World Database Update, add a hangar with a name that has an accented letter: the message names the letter and offers the plain one; accept, add the hangar, press Update now and fly from it; add an airport and a hospital helipad of your own and check the list below the form.
### Three-crew skid operations

- A three-person HEMS crew can complete skid-landed work for one, two or three patients, including assessment, treatment, helicopter transport, road handover and reboarding.
- **Build history:** 0.997 1-13, 19-20, 40-42.
- **Test:** Run three-crew skid calls with one, two and three patients and complete both helicopter and road outcomes.

### Heli-rescuer destination drop

- A grounded helicopter can leave heli-rescuers at a compatible base, hospital or selected destination. The crew later returns from that chosen place.
- **Build history:** 0.997 1-13.
- **Test:** Use the drop action at each supported destination, then recover the crew.

### Configurable HEMS cancellation

- When ground services can safely manage a suitable incident, HEMS may be cancelled after a realistic delay. The outcome appears in statistics and continues to return-to-base.
- **Build history:** 0.997 1-13.
- **Test:** Use a stable patient with sufficient ground services and wait for the cancellation decision.

### Ambulance care before HEMS arrival

- In suitable calls, ambulance and police can begin patient care before HEMS lands. HEMS receives the completed ground handover and continues from the right point.
- **Build history:** 0.997 1-13, 10, 67, 91, 138, post-142 checkpoint.
- **Test:** Delay HEMS arrival in a suitable call and inspect the ambulance handover after landing.

### Independent care for up to three patients

- Up to three casualties at one incident (Patient 1, 2 and 3) can now be assessed, transported by ambulance, or treated and flown by HEMS independently of each other. The mission no longer lets two crews claim the same patient, and a patient's completed report stays available while the others are still being treated.
- **Build history:** GitHub development checkpoint after 0.997 142, 0.997 146-147, 153, 168.130-168.138, 168.144, 168.147, Development checkpoint - P1-P3 crew and transport integration.
- **Test:** Start a three-patient call, send the ambulance to one casualty while HEMS treats another, and confirm both records stay correct and available at the same time.

### Diagnosis-based patient condition

- Each patient's diagnosis shapes their starting condition and how it changes during care, rather than using one generic patient profile.
- **Build history:** 0.997 52-58, 74, 81.
- **Test:** Compare patients with different diagnoses through a complete visit.

### Optional manual medical treatment

- Manual treatment mode offers staged choices for the patient under HEMS care, with visible consequences and an explicit decision to complete the visit and choose transport.
- **Build history:** 0.997 74, 81.
- **Test:** Enable Manual mode, complete a full patient visit and compare it with Automatic mode.

### Mechanical CPR option

- The mechanical CPR setting allows eligible CPR to continue in flight. With it disabled, CPR waits for a landing.
- **Build history:** 0.997 58.
- **Test:** Repeat the same critical-patient scenario with the setting on and off.

### Crew safety scoring near hazards

- Ground crew working near smoke or fire, or during a hoist, now accumulate a safety score. Staged warnings appear as the risk builds; a low score cancels and fails the mission, and a fatal exposure is correctly detected and reported, placing the injured-crew asset at the crew member's last position. The score now also drops gradually during sustained nearby fire, detects an unsafe hoist ground-contact speed in stages, drains gradually during sustained hoist overspeed, excessive bank or excessive load, detects an aircraft crash in stages, and slowly recovers over time once the crew is no longer at risk.
- **Build history:** 0.997 93, 160, 168.149.
- **Test:** Expose a ground crew member to prolonged nearby fire, a fast hoist ground contact, sustained hoist overspeed/bank/excess load, and an aircraft crash; verify each staged warning, the low-score mission failure, the fatal-hoist outcome, and gradual score recovery once the crew is safe.

### Distant custom landing-zone police support

- Police can prepare a distant custom landing zone, bring crew when appropriate, wait for the helicopter and return the crew toward the scene.
- **Build history:** 0.997 1-13, 10.
- **Test:** Compare a nearby and a distant custom landing zone with police available.

### Base and hospital marshal choices

- Separate settings can enable marshals at the home base and destination hospital. Custom locations can use their own local marshal choice.
- **Build history:** 0.997 47, 70, 142.
- **Test:** Enable each choice, return to base and land at both standard and custom hospitals.

### Custom hangar marshal support

- Custom hangars can choose whether a marshal is present and, when used, can give that marshal a fixed location. OATMC Flugrettung Cristophorus 14 is included with its requested marshal position.
- **Build history:** 0.997 142.
- **Test:** Select that base and verify the marshal appears only when the local choice is enabled.

### Automatic or manual Direction Finder tuning

- Direction Finder can automatically follow the active emergency source or allow the pilot to tune manually and obtain a bearing only for the matching emergency signal.
- **Build history:** 0.997 83, 89, 95, 99.
- **Test:** Switch modes during ambulance, search-and-rescue and distress-beacon missions.

### Higher hoist operating range

- Hoist guidance and readiness support the 40 to 160 ft operating range across patient and heli-rescuer work.
- **Build history:** 0.997 84-85.
- **Test:** Try hoist work below, inside and above the permitted range.

### Adjustable ground-operations rotor safety threshold

- A setting controls the minimum rotor RPM required before ground crew can begin work, with an automatic 30-second safety bypass if the aircraft cannot reach it.
- **Build history:** 0.997 143.
- **Test:** Set a custom rotor threshold, begin ground operations, and confirm crew wait for it (or proceed after the 30-second bypass).

### Orange target smoke marker modes

- The orange smoke landing marker can be set to Never, Auto, Realistic or Always. Realistic waits until the helicopter is close, requires an eligible scene and a responding ground service, and reliably disappears once the crew is close to the scene or once ground operations begin, whichever happens first.
- **Build history:** 0.997 93, 139-140, 145-147.
- **Test:** Try each smoke mode on a suitable call and confirm the marker appears and disappears at the right moment.

### Ground-patient report continuity

- Patient records remain available during the required care and handover sequence, then close live details only after a completed road transfer while retaining a final summary.
- **Build history:** 0.997 74, 81, 126-127, 138.
- **Test:** Complete road transfers for multiple patients and inspect the final record for each.

### Smarter residential incident generation

- Residential calls select suitable nearby roads, avoid unnecessary repeated people where possible and keep an accepted landing choice stable.
- **Build history:** 0.997 72, 75.
- **Test:** Generate several residential calls and accept/reject proposed landing points.

### Improved saved missions and custom search-and-rescue

- Saved missions retain their patient and scene identity more reliably, while custom search-and-rescue calls use their own correct mission details after loading.
- **Build history:** 0.997 17, 31.
- **Test:** Save/reload a mission, then start a custom search-and-rescue mission and compare the incident details.

### Optional firefighter marshal

- When the compatible firefighter add-on is installed, fire calls can use its firefighter marshal. The normal marshal remains available when it is not installed.
- **Build history:** 0.997 14, 19, 32-36, 43.
- **Test:** Run a fire call with and without the add-on installed.

### Mission profiles and reload choices

- Mission profiles and supported personal choices can carry through the normal reload path, including audio preferences and selected operating options.
- **Build history:** 0.997 39, 102-104, 115-117.
- **Test:** Choose a profile and settings, start another dispatch and verify they remain selected.

### Continued availability after return

- After a completed return, the crew can remain available for another dispatch. End Shift closes that availability cleanly.
- **Build history:** 0.997 71.
- **Test:** Return to base, wait for another call, then repeat and choose End Shift.

### Portable save files

- Each save slot is now a separate, self-contained save file that includes everything needed to identify and reload it. A save file can be copied to the matching numbered slot on another installation and will load correctly there, without depending on any separate setting that could differ between two installations. Runtime confirmation of a copied save loading correctly on another installation is still pending.
- **Build history:** 0.997 168.148, 169.
- **Test:** Save a mission, copy the resulting save file to the matching slot on another installation, and confirm it reloads with the correct name and mission details.

### Hoist too-low altitude callout

- During hoist operations with the boom extended, a voice warning now alerts the crew if the helicopter descends below a safe hoist altitude, repeating up to three times if the condition continues, and rearming once a safe altitude is regained.
- **Build history:** 0.997 168.148.
- **Test:** Start a hoist with the boom extended and descend below the safe altitude threshold; confirm the warning plays and rearms after returning to a safe altitude.

### Choice between livery and saved settings when loading

- When loading a save while a livery with its own settings is active, a dialog now lets the pilot choose whether to load with the livery's settings, with the settings stored in the save, or to cancel the load.
- **Build history:** 0.997 168.148.
- **Test:** Load a livery with its own settings, then load a save, and confirm the dialog offers the livery, saved, and cancel choices.

### Crew emergency: divert or continue

- When a crew member becomes critical the tablet asks whether to divert to a hospital or continue the mission; a death diverts at once. The hospital of the call is proposed and can be confirmed or changed from the usual destination menu, and with no hospital found you choose one. A patient not yet loaded stays at the scene and the dispatcher sends another unit; a patient aboard is delivered at the same hospital with the normal procedure, and with a patient aboard the question is not asked at all, because the helicopter goes to the hospital anyway (it is still asked before the pick-up and after the delivery). A critical crew member no longer announces that the mission is aborted before you have answered.
- **Build history:** 0.997 169.25, 169.27, 169.29.
- **Test:** Make a crew member critical on the way to the hospital and with the patient not loaded yet: answer Divert once and Continue once, and confirm or change the hospital.

### Hospital handover of the critical crew

- At the hospital, once the rotor has stopped, one empty stretcher per critical or dead crew member is placed beside the patient's ground team and the crew members are loaded from their seats while the patient is handed over. Each stretcher then leaves for the hospital door, or for the ambulance, one at a time after the patient, following the hospital waypoints (the custom ones too). A medic who is a casualty stays in the seat and the paperwork is skipped for a casualty. No extra medic is created when the medic of the patient is there; otherwise one medic goes to the helicopter with the first stretcher, stands slightly aside toward the nose so that he does not overlap the casualty door, comes back with the stretcher when there is one casualty and follows the last stretcher when there are several. There is no ambulance unless you ask for it with the usual button, or the ambulance setting is forced; the police waits only when a crew member has died. The handover waits for the crew to be back in the seats before the casualties are counted, and the remaining pilot then flies back to the base.
- **Build history:** 0.997 169.25, 169.29, 169.30.
- **Test:** Divert with two critical crew members (one of them dead) to a hospital with and without custom waypoints, with and without the ambulance, and follow the stretchers to the door.

### Police and ambulance at the base after a crew emergency

- After a crew emergency, or when a crew member aboard is hurt (20 or less), the police car and the policeman wait at the base; an ambulance with medic and stretcher waits too if a crew member aboard is critical (10 or less). They walk to the helicopter, the critical crew is loaded, and the remaining pilot walks around the nose to the policeman. Then the end menu opens, and no new dispatch is possible.
- **Build history:** 0.997 169.24, 169.25.
- **Test:** Land at the base with a critical crew member aboard and with a crew member at 15: check the vehicles, the stretcher loading and the pilot walk, then the end menu.

### End of the mission under your control

- At the base the end menu is offered as soon as you land and the mission ends only when you press End Shift: nothing closes it automatically. End Shift and Reload save the automatic snapshot first, a second dispatch can be accepted while the crew is still walking and the crew goes back aboard from where it is, and the failure of the previous mission is not shown in the next one.
- **Build history:** 0.997 169.24, 169.25.
- **Test:** Land at the base, wait without touching anything, then press End Shift or Reload and accept a second dispatch while the crew is outside.

### Police and dispatcher reports after a death

- The police are requested when a person is found dead or dies at the scene, unless police are already there or on the way. New reports tell that a patient died on board, was handed over to the emergency department, that the fire service finds the scene safe or on fire and then out, that the police secured the scene, and the crew status with the role. A patient who dies on board is met by the police at the hospital.
- **Build history:** 0.997 169.19, 169.20, 169.24.
- **Test:** Let a patient die on scene and one on board and read the dispatch reports; check that the police wait at the hospital.

### Crew losses change the care and the mission

- A critical or dead medic stops the effect of the manual treatments. The mission ends when both pilots are dead or critical, with the right text, and after a crew death the next mission starts with the helicopter repaired and a new crew shift. The career statistics count crew deaths and patients killed by an impact.
- **Build history:** 0.997 169.11, 169.12, 169.18.
- **Test:** Lose the medic during a manual treatment, then lose both pilots in another mission, then start the next one and check the helicopter and the statistics.

### Aircraft failures from light to heavy

- The failures follow a severity order: APCP, autopilot, MGB chip, FADEC level 1, backup, FADEC level 2, fuel, hydraulic, T/MGB mechanical, engine failure and engine fire. A severe crash causes one or two failures from APCP up to an engine failure; the two heaviest crashes cause one failure from the fuel failures up to the engine fire. The new fuel leakage loses a constant 0.2 to 0.8 kg every 5 seconds (never more than 10 kg a minute) until the fuel ends or the helicopter is repaired. Eleven further failures join the list and the checklists: eight SEMA failures, as likely as the autopilot ones, and three fuel failures.
- **Build history:** 0.997 169.26, 169.35.
- **Test:** With failures enabled, crash at three severities and check which failures appear; trigger a fuel leakage and watch the fuel fall, then refuel.

### Hoist cable accidents

- An operator or a patient on the hoist cable can be hurt or killed: a hurt operator never drops under Life Score 20, an injured operator on the way down is released when the hook rests at the same height, and a fatal event either releases the hook or keeps the person (a dead operator on the hook comes aboard with the cable). Whatever lets go appears at the aircraft at that moment, as a dead person for the operator and as an injured person in the stretcher for the patient. A patient on the hook takes the impact. The medic is always crew member 2, the copilot is never hurt by the hook, and the second operator of four and five crew is member 4. The ground impact is graded at 8, 12 and 18 ft/s, so the normal descent of 5.7 ft/s costs nothing.
- **Build history:** 0.997 169.31, 169.32.
- **Test:** Hoist with a fast ground contact, an overspeed and a heavy load, with a patient and with an operator on the cable, and compare the outcomes; the thresholds still need tuning.

### Single patient sheltered in the ambulance

- When the weather or a hazard keeps HEMS away from a single patient, the HEMS doctor can visit the patient inside the ambulance. The sheltering, its monitoring, its release and its abort were rewritten.
- The sheltered visit works with three, four and five crew and with a ground, skid or hoist landing (it was limited to three crew by mistake).
- **Build history:** 0.997 169.31, 169.46.
- **Test:** Run a single-patient call in bad weather with an ambulance on scene and follow the doctor's visit and the release.

### Reset failures button

- A RESET FAILURES button next to the failure buttons clears the active aircraft failures, and the choice is read again at mission start.
- **Build history:** 0.997 169.31.
- **Test:** Cause a failure, press the button and verify that the aircraft is repaired.

### Search-and-rescue visual clues

- Random clues are placed around the victim inside the red search ring: a tent, a campfire, a bag, a bike, a dog, a quad bike, skis, a snowmobile, a rare second paraglider and a car parked on the closest road. When the location is entered by hand there is never a car or a road.
- **Build history:** 0.997 169.33.
- **Test:** Fly several search-and-rescue calls and look for the clues; enter a location by hand and check that no car appears.

### Custom search-and-rescue missions 65 to 68

- Four missions are available in the custom missions list: 65 overdue car, 66 parked car with a walking owner, 67 overdue quad rider and 68 person who wandered away from home. Only the walking owner carries a beacon. For mission 65 the dispatch shows the vehicle model and colour, the origin and the destination are marked by two icons joined by a straight line, the last contact point is the flight plan target, the dispatch page and its Open on map and Open on PC buttons use the last known position and its distance, and the patient lies on the driver side by nation. The car is moved to a random point of a 25 to 40 km route when the mission loads; a failed route, a manual location or a reloaded mission keep the normal search with its ring.
- **Build history:** 0.997 169.33, 169.34, 169.35.
- **Test:** Start each of the four missions, check the dispatch text, the icons and the last contact point, and then reload mission 65 from a save.

### Performance settings

- A PERFORMANCE section in the settings, kept in every aircraft profile, lets you choose the sampling of the impact monitor (fast, balanced, light), whether the monitor sleeps above 450 ft above ground and wakes below 400 ft or on the ground, and the log level (advanced or basic: basic drops the chatty trace rows, while snapshots and the crash event log stay complete). The factory values are fast, gate on, advanced for DEFAULT, EXPERT PILOT and EXPERT HEMS, and light, gate on, advanced for ROOKIE PILOT. With the crew health simulation off, the crash monitor waits for it to be switched on again.
- **Build history:** 0.997 169.33.
- **Test:** Change each performance setting, reload and check that it stays; crash with the gate on and off and compare the crew Life Scores.

### Flight manual checklists

- The tablet checklists follow section 4 of the flight manual (BK 117 D-2, Helionix Step 2) from the interior check to the engine shut-down, in full and with no step cut: interior check, quick start preflight, the additional pre-flight checks, after engine start with the heating system and avionics checks, before take-off, take-off check and procedure, pre-landing, landing and engine shut-down. Eight IFR procedures are included: preflight check and departure, OBS navigation, parallel track, holding pattern, ILS approach, LNAV or LP approach, LPV or LNAV/VNAV approach, and missed approach with vectors to final.
- No page is longer than 26 rows. Longer lists are cut at the headings of the manual, with PREV PAGE and NEXT PAGE links, and the next page of the same list opens 5 seconds after a page is complete.
- Steps with a readable aircraft state advance when the state is met, the others on a timer. Night flight preparation, the heating system check, the avionic test and the start-up after the interior check are choices between links and wait for you. The main checklist page lists every procedure with the title of the manual.
- Notes and cautions are read out with the next step, the spoken prompts are shortened so that a prompt ends before its step moves on, and the slope guidance appears beyond 12 degrees of pitch or bank.
- **Build history:** 0.997 169.37, 169.38, 169.39, 169.40.
- **Test:** Run the checklists from the main page in order, including one IFR procedure, a long list with PREV and NEXT, and the optional blocks.

### Dispatch status keys

- The status report to the dispatcher can be sent from the tablet keypad and from the CARLS digits 0 to 9. On the CARLS it works only on the home page with the radio connected and only for a status different from the current one; the CARLS shows its usual popup (Sending request, Request sent), the report is logged on the message page as a line of the crew (Status sent), and the tablet needs no confirmation any more.
- **Build history:** 0.997 169.40.
- **Test:** Send each status from the tablet and from the CARLS and read the message page; a held key may not repeat.

### Payload weights follow the people aboard

- The six payload stations now hold the people on the seats (copilot, pilot, PAX 1, 2, 3 and the stretcher with the patient), recomputed continuously and after a reloaded mission. During hoist work the weight stays while the person hangs on the cable and goes when the person touches the ground. A new option on the technical page, WEIGHT OF THE INSTALLED KITS (on or off, off by default, kept in the profiles), adds an estimate of the installed kits.
- **Build history:** 0.997 169.40.
- **Test:** Board and deboard with several crew and a patient and watch the stations; repeat with the kits option on.

### Mission Companion voice mode

- With the Mission Companion app (0.9 and the voice pack EN 7) the crew and the dispatcher speak with the voices of the app. The mission uses the voice code APP and follows the app every second, so it does not miss the reset that the simulator does at a flight load.
- Conversations: boarding, briefing and debriefing of the crew, and the dispatcher reading the dispatch. The briefing and the objective differ for each kind of mission, and a short exchange with the dispatcher at the briefing includes the presentation of the crew and, when the police drive the crew, where the crew will be left. The dispatcher names the rescue vehicles in one sentence, and a five-line approach briefing before the arrival tells whether the hoist is expected and which vehicles are on scene. The message tone of the app is gone because the tablet plays its own.
- Updates follow the news instead of a question every minute: the pilot hears the ground team when the team has an update, and chats with the people aboard only when nobody is alone and there is silence. There are also reports of the ground operations for a dead patient, reactions to a death and to a hard landing, the hospital call, handover and marshal notice, and cruise and small talk. The dead and the badly hurt crew do not speak.
- Every message has six options, one default, two professional and three colloquial, so repeated calls do not sound alike.
- **Build history:** 0.997 169.41, 169.42, 169.43, 169.45.
- **Test:** Fly a mission with the app and listen to the boarding, the briefing, the approach and the debriefing; check that a long flight has no question every minute and that a dead crew member stays silent.

### Crew chatter setting

- The setting CREW CHATTER (FULL, REDUCED, MINIMAL) controls how much the crew talks, and is kept in the profiles.
- **Build history:** 0.997 169.45.
- **Test:** Fly the same dispatch with each level and compare how many cruise chats and updates are spoken.

### Male or female technician

- The technician of each scene (start of a flight, fuel truck, arrival at the base) is male or female, picked at random. The app speaks the technician lines with the voice of that technician, and the crew greetings use the technician's name. With the wav voice packs the technicians stay as before. The user action to tell the technician that you arrived and the fuel text in the settings no longer name Sarah and Frank.
- **Build history:** 0.997 169.44.
- **Test:** Start several flights and check that the technician changes sex, voice and name in the greetings.

### Clean-up of the app work folder by category

- The Clean-up button of the app lists what it will delete in three groups, and you choose which ones: Safe to delete (debug), R&E configuration files (resets saved flights or profiles) and User settings (use it to go back to the defaults, or if the mission does not start). The global settings file is in the last group: it holds the variables of all the missions and sometimes becomes corrupt and blocks the mission, so this is the usual reason to use the button. Each group asks for a confirmation with its own warning.
- **Build history:** Mission Companion app 0.9.
- **Test:** Open Clean-up, check that the three groups and their sizes are listed, delete only the debug group, and verify that the saved flights and the settings are still there.

### Setup program for the app

- The app comes with its own installer, which installs it, creates the desktop and start menu shortcuts and can remove it again. It supports a silent installation, a chosen folder, no shortcuts, no launch at the end and an uninstall that can also remove the data.
- **Build history:** Mission Companion app 0.9.
- **Test:** Install in a new folder, start the app, then uninstall and check that nothing is left.

### Quieter app voices

- The app understands the CREW CHATTER setting of the mission and speaks fewer cruise chats at the reduced and minimal levels. A message option that is empty is a real silence: nothing is sent to the voice. A muted crew member (dead or badly hurt) does not speak.
- **Build history:** Mission Companion app 0.9.
- **Test:** Set each chatter level in the mission and compare what the app speaks; verify that a dead crew member stays silent.

### Updates from the Mission Companion

- The Tools tab of the Mission Companion (0.10) checks for a newer mission file and a newer program when it starts (at most every six hours, it can be switched off) and on the button Check for updates. The check only reads: it tells you with a notification, and nothing is downloaded before you answer the question.
- The question is a window with the release notes of what is newer, with Download and install and Not now. The mission file is replaced first (the old one is kept in the backups folder) and the mission index is updated; then the program updates itself and starts again. The button What's new shows the notes of the latest releases at any time.
- **Build history:** Mission Companion app 0.10.
- **Test:** Publish nothing: press Check for updates and What's new; with a newer release the question shows its notes and Not now closes it without downloading.

### Radio, intercom and voices by distance

- With the Mission Companion 0.12 the sound follows where people are. The intercom of the helicopter has a click and the hiss you set; a radio call has the beep and a little more hiss; a call from an external radio, such as the dispatcher or the hospital, has a double beep and more hiss. The dispatcher is heard with the battery on, or when the helicopter is at its start base, and not otherwise. The crew carries radios and is heard with the battery off too.
- Technicians, ground units and patients speak by voice: heard normally up to 30 m from the helicopter, very low up to 100 m, and not beyond, while someone is aboard. When nobody is aboard everybody is outside together and the voices keep their normal level. A technician next to the helicopter with the pilot aboard and the battery on speaks over the intercom.
- The Radio effect tab of the app explains the three sounds and has four test buttons.
- **Build history:** 0.997 169.47, Mission Companion app 0.12.
- **Test:** With the app and the mission, listen to the dispatcher with the battery on and off at the base and away from it; walk away from the helicopter with the crew outside and listen to the technician at 10, 50 and 150 m.

### Translated voice packs

- The checklists (377 spoken rows) and the readings of the dispatch description by the dispatcher now exist as keyed texts, so a voice pack in another language speaks them too, and the voices no longer mix English and the new language. A pack without a text speaks it in English and the log of the app says so.
- The Voice packs tab of the Mission Companion 0.13 compares every pack with the base pack EN: a pack with missing texts, made for another version of the base pack or too old for the mission is shown in red, with the count and the first keys. The button New translation writes the base pack as a file to translate, and Add missing texts adds the new English texts to your pack after an update. The active pack of the tab is used for every spoken line of the mission.
- The texts on the tablet, the buttons and the names of places stay in English, and the voices must be chosen in the language of the pack.
- **Build history:** 0.997 169.48, Mission Companion app 0.13.
- **Test:** Install a pack with a few translated checklist rows, choose it in the Voice packs tab and start a checklist: the translated rows are spoken in your language and the others in English; check that a pack with missing texts is shown in red.

### The crew decides before you accept a dispatch

- With the Mission Companion, when a dispatch arrives the dispatcher reads it and the crew talks first: the copilot asks the crew what to do; with a second dispatch the copilot also checks the fuel against the low-fuel limit you set, the doctor and the rear crew check the health and the equipment, and the copilot asks you whether to take it (or to go back to base if the fuel is low or you already flew two missions). Only when you accept the dispatch on the tablet you talk to the dispatcher and the crew briefing starts. If you do not answer for a minute the dispatcher asks for an answer, and if a new dispatch arrives meanwhile the dispatcher tells you the old one was reassigned and reads the new one. Needs the Mission Companion 0.18 and its voice pack EN 12.
- **Build history:** 0.997 169.50, Mission Companion app 0.18.
- **Test:** Wait for a dispatch with the Mission Companion running: after the dispatcher the copilot asks the crew and then you; nothing more is said until you accept on the tablet, then the briefing follows. Do not accept for a minute to hear the dispatcher ask for an answer; wait for the next dispatch to hear that the old one was reassigned. Repeat after a mission to hear the fuel, equipment and health checks, and with the fuel under your limit to hear the question about returning to base.

### Vehicles and hospital spoken by the crew

- Approaching the scene the crew says in one sentence which rescue vehicles are on scene and which are on the way, instead of one short line for each vehicle. When the hospital is proposed on the tablet the doctor says its name, and when no hospital is found the doctor says that the destination must be chosen by hand. Needs the Mission Companion 0.16 or later and its voice pack EN 11.
- **Build history:** 0.997 169.49, Mission Companion app 0.16.
- **Test:** Approach a scene with an ambulance on scene and a fire engine on the way: the crew says both in one sentence; with a hospital in range its name is spoken, in a remote place the doctor says that no hospital was found.

### Audio output devices and levels

- The Volume tab of the Mission Companion 0.17, with Show advanced options ticked, has the group Audio output: a device and a level for the headset (intercom, radio calls, the dispatcher and the notifications, also with the helicopter off) and for the voices in the air (technicians, ground unit, patient, crew outside), and a separate level for the notifications. The default is the Windows default device and every level at 100, so nothing changes if you do not use it. A Test button for each.
- **Build history:** Mission Companion app 0.17.
- **Test:** Choose another output device for the headset, press Test and hear the sound there; lower the level of the notifications and verify that the ringtone and the new message tone are quieter and the voices are not.

### Settings profiles and setup in one click

- The Service tab of the Mission Companion 0.19 has a Settings profile group: Set up in one click applies the recommended voices, radio and volumes and downloads the Piper engine and voices they need (about 530 MB), keeping a copy of your settings; Save settings to a file and Load settings from a file keep and share your voices, speeds, radio, volumes and options (folders, audio devices and the port are not saved). The installer offers a complete setup that does the same on a new install.
- **Build history:** Mission Companion app 0.19.
- **Test:** Press Set up in one click on a PC without the Piper voices and wait for the downloads: the program restarts with the recommended voices. Save the settings to a file, change a voice, load the file and check that the voice is back.

### The update button tells what is new

- The button Check for updates in the footer of the Mission Companion (0.14) says what the last check found: Update: mission, Update: program, Update: both, or Up to date; the status line of the Updates tab is a bold amber UPDATE AVAILABLE or a bold green UP TO DATE. An update found when the program starts is announced by a small message in the corner of the screen, over the other windows, which closes after 30 seconds and has a button Open Updates (the Windows balloon was not always shown).
- With the simulator running the question tells you that the mission file can be replaced now and that, with the flight started, REFRESH at the top of the tablet loads the new mission. After starting the setup the program leaves at once. The About tab links the GitHub pages of the program and of the mission, and the Piper voices tab lists community voices for Italian (leonardo, giorgio and miro) beside the official ones.
- **Build history:** Mission Companion app 0.14.
- **Test:** Press Check for updates with a newer release published and read the button and the status line; start the program with a newer release and look for the message in the corner; with the simulator running read the sentence about REFRESH.

### Log files, the ready message and voice pack updates

- Every start of the Mission Companion (0.15) writes its own log file (the ten newest are kept, a file stops at 20 MB; Advanced box of the Service tab: Open log folder), with the changes of the context that the mission publishes, so a report can say why a line was heard on the radio or by voice.
- When the program starts minimized and the simulator is already running, the pilot says that the program is ready (option Pilot says Ready at start, on by default, in the Advanced box).
- The voice pack EN is published apart from the program: the update check offers a newer pack alone (Update: pack, or together with the mission and the program) and installs only that file, keeping the old one in voicepacks\obsolete. A new program brings its own pack with the setup.
- **Build history:** Mission Companion app 0.15.
- **Test:** Start the program, open the log folder and read the newest file; start it minimized with the simulator running and listen for the pilot; with a newer voice pack published press Check for updates and install only the pack.

### The first versions of the Mission Companion

- The Mission Companion is the program that speaks the voices of the missions. Versions 0.1 to 0.8 brought the voice service on port 5997 with the Windows voices and the Piper voices installed from the program, ten actors with a voice and a speed for each, the radio effect (hiss, start beep, squelch tail), the volume that follows the sliders of the mission, the Tools tab with the mission work folder and the mission index, the start with Microsoft Flight Simulator 2020 and 2024, the voice packs with the texts of the mission messages in several options each, the voice app mode that reads the counters of the mission, the keeping of L:AUDIOINHIBIT at 1, the installer with Start menu and uninstaller, the sortable list of the Piper voices, the male or female technician and the names of the crew for each shift.
- **Build history:** Mission Companion app 0.1-0.8.
- **Test:** Install the program with the setup, start the service, press the Test buttons of the actors and of the radio effect, and start a mission with the voice code APP.

### Radio calls with the heli rescue base

- With the Mission Companion 0.25 the pilot calls the heli rescue base before the pick-up (one or two rescuers, depending on the crew and the option), tells the kind of mission and the number of injured, and the base answers. If you change the option for the second rescuer, the pilot corrects the request. At the meeting point the arrival is announced. When the rescuers are left at the hospital, the base or the meeting point, the pilot says goodbye and tells the base where they were left. The heli rescuer is a new voice in the Actors tab of the app.
- **Build history:** 0.997 169.55, Mission Companion app 0.25.
- **Test:** Start a dispatch with a heli rescuer pick-up and listen to the calls on the radio. With three crew, change the second rescuer option after the request and listen for the correction.

### Voices during the hoist operations

- During the hoist and skid operations the doctor now tells when the patient is reached and when the treatment is complete, according to the patient condition, and the heli rescuer tells when he starts, when he is half way down and when the area is secure. This works with the Mission Companion 0.25 and a voice pack in text.
- **Build history:** 0.997 169.55, Mission Companion app 0.25.
- **Test:** Fly a hoist mission and listen to the doctor at the patient and the heli rescuer while he is lowered.

### Name of the dispatcher and call sign of the helicopter

- The dispatcher now speaks with the name of the group chosen on the radio panel, with the city of your base where the name needs it (for example Leitstelle Munich, nine one one Rome control, centrale Turin, SAMU seventy five, Rega delta). The manual frequency is the Dispatcher. The helicopter is called by its call sign: the one typed in the Actors tab of the Mission Companion 0.25, else the airline and number of the livery (for example Pelikan 3), else the registration spelled out, else HEMS. The command --atc-test of the app shows what the simulator says about the aircraft.
- **Build history:** 0.997 169.55, Mission Companion app 0.25.
- **Test:** Change the group on the radio panel and listen to the dispatcher names; type a call sign in the Actors tab and check that the calls use it. If the city is not found, the name is said without it.

### Squelch tail from real recordings

- The click at the end of a radio transmission is now one of ten real recordings, chosen at random, instead of a noise burst (contribution of d41k4n). The recordings are copied to the audio folder, in the squelch-tail folder, where you can replace or add your own.
- **Build history:** Mission Companion app 0.25.
- **Test:** Listen to several radio calls: the end of the transmission changes from call to call. Replace the files in the squelch-tail folder and check that the new sounds are used.

### Random voices for the dispatcher, the ground unit and the heli rescuer

- In the Actors and voices tab of the Mission Companion 0.26 the voice list of the dispatcher, the ground unit and the heli rescuer has the item Random voice. The button Voices... lets you check which voices may be used. The dispatcher gets a new voice at every shift, the ground unit and the heli rescuer at every new dispatch. The random voices are never the same as each other, nor as the voices you chose for the other actors, and a new draw avoids the previous voice. The choice is kept in the settings and in the setting files.
- **Build history:** 0.997 169.56, Mission Companion app 0.26.
- **Test:** Set the three actors to Random voice with a pool of at least four voices, start two dispatches and listen: the voices change and are all different.

### Call sign: airline of the aircraft or a custom name

- In the Actors tab of the Mission Companion 0.26 the call sign of the helicopter is either the airline written in the aircraft.cfg of the livery (for example Pelikan 3) or a custom name you type. The flight number and the spelled registration are no longer used; with no airline the call sign is HEMS. On the tablet, the audio options page has a CALL SIGN box (SET, CLEAR) used in the cancellation messages; it is saved with the aircraft profiles and cleared by Reset to default. The tablet cannot read the airline of the livery, so the two names are set separately.
- **Build history:** 0.997 169.56, Mission Companion app 0.26.
- **Test:** Choose Airline of the aircraft and check that the dispatcher calls you with the airline; choose Custom name, type another and listen again. On the tablet type a name and press SET, then cancel a dispatch and read the message.

### The city of the dispatcher is a city, not a hamlet

- The dispatcher name that needs the city (for example Leitstelle Munich) now looks for the nearest city or town within 30 km and uses a village only when there is none. The search does not run when the option to skip the place search is on, and the mission goes on whatever happens.
- **Build history:** 0.997 169.56.
- **Test:** Start from a base near a village: the dispatcher uses the nearby town. With the skip option on, the dispatcher name is said without the city.

### Missions that fit the conditions

- New setting On conditions missions (Settings, Dispatch options). With it on, the random missions that do not fit the local time, the month (with the hemisphere of your position) or the weather are not drawn: no skier in August or without snow in the mountains, no paraglider in a gale, at night or in the rain, no school accident at midnight or in the summer holidays, no supermarket call at three in the morning, no chair lift in a storm. The calls for missing people are never filtered, and if no enabled mission fits the draw simply uses all of them.
- The snow in the mountains is estimated from the temperature and the altitude of the helicopter at 1300 m, so a helicopter in the plain can still draw the ski area. The wind limit is 60 km/h for the lifts and the fisherman and 30 km/h for the paraglider.
- The setting is saved in the profiles: it is on in EXPERT PILOT and EXPERT HEMS, off in DEFAULT and ROOKIE PILOT (complete random missions). Your older custom profiles keep it off. The crew mentions the setting in one of the tips of the long legs (Mission Companion 0.27).
- **Build history:** 0.997 169.57, Mission Companion app 0.27.
- **Test:** Choose EXPERT PILOT, set the simulator to midwinter at night with rain and draw missions with Random Everywhere: no skier, paraglider, school or supermarket. Set July at noon with clear sky: no skier. Switch the setting off and everything can be drawn again.


### The crew tells the time left in the hoist and skid visits

- In a hoist or skid operation, when the doctor reaches the first patient the chief tells how many minutes the visit should take, as the crew already did in the landing operations. It is not repeated for the second patient.
- **Build history:** 0.997 169.63.
- **Test:** Do a hoist operation with the Companion: a few seconds after the doctor reaches the patient the chief gives the time left.

### Resuscitation on the ground is spoken

- On the ground in a hoist or skid operation the doctor says that the resuscitation is in progress, and in every operation says when it worked and, when it did not, that the patient is not responding; the death is then announced.
- **Build history:** 0.997 169.63.
- **Test:** Treat a patient in cardiac arrest on the ground with the crew: listen to the start and the result of the resuscitation.

### The ride of the crew with the police or the ambulance is announced

- When the police drive the crew to the patient, when they take the crew back, when the closest police car is too far and the crew walks, when the ambulance brings the crew and the patient back, and when the doctor goes with the ambulance while the rear crew comes back with the police, the crew says it on the radio.
- **Build history:** 0.997 169.63, Mission Companion app 0.34.
- **Test:** Fly a call with the landing spot far from the patient and the police response on: listen to the crew when they board the car and when they come back.

### Meeting the ambulance half way has its own briefing

- When you accept a meeting point with the ambulance, the copilot confirms it; two nautical miles before the point the crew briefs the meeting (landing next to the ambulance, the handover, the stretcher); at the loading the doctor takes the handover from the ambulance crew.
- **Build history:** 0.997 169.63, Mission Companion app 0.34.
- **Test:** Accept a meeting point with the ambulance and fly to it with the Companion: the confirmation, the briefing at two miles and the handover at the loading.

### Patient transfers and organ transports speak at the pickup

- In a patient transfer the doctor says that he goes in for the handover at the hospital; in an organ transport the rear crew says that it collects the container and checks the seal and the papers.
- **Build history:** 0.997 169.63, Mission Companion app 0.34.
- **Test:** Fly a patient transfer and an organ transport with the Companion and listen to the pickup.

### The approach briefing tells more about the mission

- Two miles from an accident the briefing now says when more than one patient is expected (the doctor will triage) and when there is a fire on the scene (the copilot keeps the helicopter clear until it is safe).
- **Build history:** 0.997 169.63, Mission Companion app 0.34.
- **Test:** Accept an accident with several patients and, separately, one with a fire: listen to the approach briefing.

### Radio, intercom and polycon follow the power and the CARLS

- The Mission Companion now decides who is heard like this: with the battery switch or the GPCP power switch on, the intercom works; with also the CARLS connected, the radio (dispatcher, hospital, heli rescue base) and the polycon of the crew outside work too; with the battery and the GPCP switch both off there is no intercom, no radio and no polycon, not even at the base. Voices in the air are unchanged.
- **Build history:** Mission Companion app 0.34.
- **Test:** Switch the battery and the GPCP switch off: the dispatcher and the crew radios are silent; switch the GPCP on: the crew speaks on the intercom; connect the CARLS: the dispatcher and the crew outside are heard.

### Whole coordinates in any format

- In the World Database Update window the whole position of a place can be pasted in the first coordinate box and fills both: decimal with or without spaces, with the letters N, S, E, W or the words, degrees and minutes, degrees, minutes and seconds, aviation and GPS strings, and links of the maps.
- **Build history:** Mission Companion app 0.34.
- **Test:** Paste 46.9096,7.5049 and then 465434N0073017E in the first box: both boxes are filled with the right numbers.

### The crew reacts to an impact and to a lost colleague

- After an impact the injured members groan with their own voice and a colleague says that someone is critical or dead; the dispatcher is told by the copilot or, when the copilot cannot speak, by the doctor, the chief or the second rescuer. When you choose to continue, a crew member confirms it.
- **Build history:** 0.997 169.64, Mission Companion app 0.35.
- **Test:** Crash with the Companion running: listen to the groans, the report of the survivor and the line of the crew.

### A dispatch with the radio off is read back by the crew

- When the battery and the GPCP switch are off, or the CARLS is not connected, the dispatcher does not speak: a message shows on the tablet and a crew member aboard reads it back and asks what to do. When you turn the radio on, the copilot calls the dispatcher for more information and confirmation, and the dispatcher keeps asking sometimes for confirmation and confirms the reassignment.
- **Build history:** 0.997 169.64, Mission Companion app 0.35.
- **Test:** Start a dispatch with the battery off: no dispatcher voice, the crew reads it back; switch on the battery and the CARLS and accept: the copilot calls the dispatcher.

### Search and rescue briefing

- In search and rescue calls the crew briefs the search: the kind of search, the information of the call (area, vehicle and its colour), the division of the area in sectors by hour angle, and the best altitude and speed (1000 feet above ground and 80 knots). It comes one nautical mile before the search ring or, in calls without a ring, right after takeoff. The Mission Companion now says SAR letter by letter.
- **Build history:** 0.997 169.64, Mission Companion app 0.35.
- **Test:** Accept a search and rescue call with a ring and one without: the briefing comes a mile before the ring in the first and after takeoff in the second.

### A colleague speaks when the copilot cannot

- The engine fire call, the hoist warnings and the other safety lines of the copilot are taken over by another member of the crew when the copilot is muted or disabled.
- **Build history:** Mission Companion app 0.35.
- **Test:** Disable the copilot (mute or crash) and cause an engine fire: another member of the crew calls it.


### Every main actor always has a voice

- The five crew members, the dispatcher, the ground unit and the heli rescuer can no longer be left without a voice: an actor with no voice (or whose voice was removed) gets a default at once, a Microsoft voice of the language first, else a Piper voice; the dispatcher, the ground unit and the heli rescuer then draw their voice at random. If a language that the service needs has no voice at all, the service does not start and a popup advises the default voices. The tablet tells it in the message area of the briefing, the dispatch pages, the audio options and the checklist page (red: voices stopped; amber: default voice given). The recommended settings were saved again with the random voices.
- **Build history:** 0.997 169.65, Mission Companion app 0.36.
- **Test:** Remove the voice of an actor in the Actors and voices tab settings file, start the Companion: the actor gets a default and the amber message shows on the tablet; with no voice at all the red message and the popup appear.


### Greetings, small talk and weather in the hangar, at the briefing and after the landing

- When you board in the hangar the technician and the crew greet you by the time of the day and chat a little; the technician and the pilot of the crew also say a word about the weather (rain, snow, heat, cold, frost, fog, wind, a fine day) and the crew answers. After the landing the technician welcomes the crew back, the crew comments the weather and says goodbye. The briefing of the mission ends with a short weather report: wind direction and speed, temperature and visibility. They are spoken only with the Mission Companion running.
- **Build history:** 0.997 169.66, Mission Companion app 0.37.
- **Test:** Board in the hangar in the rain, then in a fine day: the greetings and the comments differ; listen to the weather at the end of the briefing and after the landing.

### Voices at the same time

- The Volume tab of the Mission Companion has a new choice, "Voices at the same time". Take turns (the new standard): the radio, the crew and the checklist speak one after the other, only the callouts and the notification sounds come over them. Everything together is the behaviour of before. One line at a time never lets two voices speak together. The choice is part of the settings profiles.
- **Build history:** Mission Companion app 0.37.
- **Test:** Accept a second dispatch while the crew is talking: with take turns the dispatcher and the crew do not speak together; switch to everything together and they do.

### Voice commands for the mission buttons

- New setting SPEECH COMMANDS in the tablet Settings (CREW voice options), off by default and saved in the aircraft profiles. With the Mission Companion app that has voice commands, you hold the push-to-talk key and say a command such as "hoist up", "load the patient" or "skid landing" and the mission presses the same button you would press, only while that button is visible. 14 commands: begin hoisting, hoist up and down of the heli rescuer, ground loading, skid landing, takeoff for hoist, ground operations here, load the patient, keep the patient out, patient in, drop the heli rescuer here, back to the meeting point, load from and unload to the ambulance.
- **Build history:** 0.997 169.70.
- **Test:** Turn SPEECH COMMANDS on in the tablet Settings, start the Companion with voice commands, hold push-to-talk and say "hoist up" while the hoist button is visible.

### Handover words and paperwork after the hospital

- After the hospital handover the crew says it goes inside for the report and the paperwork, with its own lines for organ missions (voice packs EN 24 and DE 12).
- **Build history:** 0.997 169.70.
- **Test:** Hand a patient over at the hospital: the crew says it goes inside for the paperwork.

### New calls, work light and terrain check

- New incidents 69 to 74 and secondary missions 101 and 102, the work light after the fire fighters, and a terrain check before the heli rescuer is sent down.
- **Build history:** 0.997 169.67.
- **Test:** Request calls until one of the new incidents appears; after a fire, check that the work light is on.

### Search and rescue: false sightings

- With the Mission Companion, during a search and rescue mission the operator may report something at a clock position and a distance in meters ("Something at 3 o'clock, around 300 meters") and, a random 20 to 75 seconds later or when you are close, say that it is not the target. Below 1000 feet it happens in about one mission out of four, once, with the point 100 to 500 metres away. Above 1000 feet the operator is wrong more often, the point can be up to 1000 metres away and it can repeat, up to four times in a mission. Never below 150 feet, never close to the real target and never after you have found it (voice packs EN 35, DE 23 and FR 24).
- **Build history:** 0.997 169.83.
- **Test:** Fly a search and rescue mission above 1000 feet: sooner or later the operator reports a point and then says that it is not the target. Below 150 feet nothing is reported.

### Custom mission script: objects list, own hospital, version check

- The custom mission script (the train accident example) now builds the scene from a list of up to 30 objects, each with its own state and a fallback model you choose. Each object can face nothing, the injured human, the second or third injured human (when they exist), the accident place, a point you give, or the previous object of the list. The script file is laid out for easy reading: banners, labelled areas and one block per object. It can propose your own hospital first, and it declares its version: the mission tells you if the script is too old or needs a newer mission build, and the script briefing warns when your last mission build is too old. The original script keeps working. The "2 NM from the loading area" call is no longer said on top of the accident-area call when the two places are the same.
- **Build history:** 0.997 169.87-169.94.
- From 169.94 the fixed heading of an object is measured from north (it no longer turns with the helicopter nose), the script can set the pick-up point of the heli rescuers in mountain missions (0 = the mission searches one), and the pick-up point of the transfer and organ missions is always the accident place (the pick-up variable of the script is gone).
- **Test:** Start the custom train script; the scene objects appear and face the direction chosen for each (a fixed heading is the same whatever the helicopter heading), the crew proposes your hospital if you set one, and only one 2 NM call is heard.

### Easter eggs option and the language of the dispatch of a custom script

- New option EASTER EGGS in Settings, page Miscellaneous (enabled, disabled, auto; the standard is auto). The 1 April joke and the 31 October Halloween scene are played in auto once for each flight session, so a mission reload does not repeat them; enabled plays them at every mission start of that day; disabled never plays Halloween and plays the 1 April joke only the first time. The option is saved in the settings profiles and reset by Reset to Default.
- A custom mission script can choose the language in which the dispatcher reads the dispatch: the line CUS_DISPATCH_LANGUAGE (IT, DE, FR or EN; empty keeps the language of the voice pack). The description, the vehicle and the objective carry the language; the crew lines stay in the language of the pack. The Mission Companion must support the language of the text to read the text of the pack of that language; until then the voice of that language reads the text of the pack in use.
- **Build history:** 0.997 170.00.
- **Test:** On 31 October or 1 April (or with the date set in the simulator) start a mission with EASTER EGGS on auto: the scene appears once, and a mission reload in the same session does not repeat it. With disabled there is no Halloween scene. In a custom script set CUS_DISPATCH_LANGUAGE to IT: the dispatcher reads the dispatch with the Italian voice of the dispatcher.

### Custom mission script: choose the injured

- The custom mission script has a new list, CUS_INJURED (request of a user of the custom script): one line for each injured person with the exact model title, the sex (male or female), the age, and the two state numbers of the model (NO leaves them to the mission, a number is your choice: 0, 1, 2 and so on). The first line is the first injured person, the second line the second one, and so on. The list is empty by default: the mission chooses as before.
- With fewer lines than injured people the first ones use your lines and the others are chosen by the mission. With as many lines as injured people each one gets his or her line. With more lines than injured people the mission draws among the lines at random and never uses the same line twice.
- Your sex and age win over the words of the dispatch and over its age range; the patient and the dispatch text follow them.
- If a model title is misspelled or its package is not installed, the injured person appears as one of the standard H145 injured models (a different one for each person while they last), never as a missing person.
- **Build history:** 0.997 170.06.
- **Test:** In the custom script file add lines to CUS_INJURED, start the mission and check the dispatch text (age and sex), the models of the injured and their state; then write a wrong title: a standard injured model appears. Leave the list empty: the injured are chosen by the mission as before.

### Hospital flight time and the answer of the doctor

- After the hospital proposal the copilot gives the time of flight from the scene and the doctor answers according to its length (short, medium or long). It needs the voice packs EN 37, DE 25 and FR 26 of the Mission Companion.
- **Build history:** 0.997 170.12.
- **Test:** Accept a hospital proposal with the Companion connected: the copilot says the flight time and the doctor answers.

### Hoist pre-check, hook height and the pause and abort calls of the operator

- Before the cable goes down the crew does a hoist pre-check (a question and its answer). While the cable goes down the operator calls the height of the hook. If the helicopter drifts with somebody or the patient on the cable, the operator calls HOLD at 10 kt of ground speed or 15 degrees of bank and ABORT at 25 kt or 30 degrees; the call is shown as a line of the hoist panel and as a message.
- **Build history:** 0.997 170.12.
- **Test:** Lower the doctor and drift: HOLD is called, the hoist resumes after a few seconds of steady hover; exceed 25 kt or 30 degrees of bank: ABORT is called.

### Wind, fuel and orbit calls of the copilot

- The copilot reads the wind at the site one nautical mile from the accident, says when the fuel is low or at the minimum, and says when an orbit over the accident is completed (without claiming a find).
- **Build history:** 0.997 170.12.
- **Test:** Approach an accident with the Companion connected and fly an orbit over it: the wind and the end of the orbit are called; burn fuel to the limits and listen for the fuel calls.

### Triage category, hospital handover and the debrief of the dispatch

- With more than one patient the doctor gives the triage category after each visit: red (Life Score under 30), yellow (30 to 59) or green (60 or more). At the hospital the doctor hands over the patient with sex, age and state. The debrief names the events of the dispatch: dead patients, hard landings, failures, waits, or that all went well.
- **Build history:** 0.997 170.12.
- **Test:** Fly a call with two patients: after each visit the doctor says the category; at the hospital listen to the handover and at the end to the debrief.

### Snapshot link in the briefing

- The briefing and the Mission dispatch page have a link to capture a diagnostic snapshot at once (Stuck? CAPTURE SNAPSHOT NOW) and the Debug page has CAPTURE DIAGNOSTIC SNAPSHOT, so a problem can be reported with its data.
- **Build history:** 0.997 170.12.
- **Test:** When a mission stalls, use the link and send the snapshot file of the Debug table.

### 33 voice commands and the phrases of the crew

- The voice commands of the mission buttons grow from 14 to 33: they now cover skipping the boarding wait, the ambulance travel and the paperwork, showing and hiding the dispatch and the briefing pages, accepting and repeating the dispatch, asking for the next dispatch, requesting an ambulance, a fire engine or the police, the distance and the time to the destination, the patient status and the technician. The crew answers each command with a short readback in your voice pack (English, German and French).
- **Build history:** 0.997 170.21.
- **Test:** With the voice commands on, hold push-to-talk and say "show dispatch", "request ambulance" and "distance to destination"; listen to the answer of the crew.


### The crew waits for a nearby ambulance and the pilot can force the loading

- With an ambulance close to the scene the crew waits for it (by its distance and arrival time, up to four minutes, five if the time is unknown) before the helicopter takes the patient, and says so. The new button Load patient on helicopter ends the wait at any time; the dispatcher tells the crew when the ambulance cannot arrive in time. The lines are available in English, German and French.
- **Build history:** 0.997 170.28, 170.31.
- **Test:** Call an incident with an ambulance a few minutes away, land and listen to the crew; press Load patient on helicopter and check the crew loads the patient at once.

### Optional ambulance at custom hospitals

- A custom hospital can have its own parked ambulance: the crew boards it from the side or the rear, it drives along the hospital waypoints and returns.
- **Build history:** 0.997 170.27.
- **Test:** Choose a custom hospital with the ambulance option and check the transfer to the hospital ambulance and its return.

### Manual treatment of the patient by the doctor

- The doctor treats the patient in manual mode with four buttons for each phase (one correct, one plausible but wrong, two absurd) for 23 patient conditions; the correct choice always succeeds, the others worsen the patient. More vital signs (glucose, heart rhythm, severe bleeding) are tracked and saved.
- **Build history:** 0.997 170.29.
- **Test:** Choose manual treatment on a patient, answer a phase correctly and wrongly and check the patient status.

### More voice commands and the heli rescuer returns to base

- New voice commands open the patient pages, teleport with a confirmation, and accept or go to the next dispatch by keyword. The heli rescuer speaks when the base return begins.
- **Build history:** 0.997 170.30.
- **Test:** Use the new voice commands and ask for a teleport: the confirmation is requested before moving.

### The copilot calls the dispatcher when the target is in sight

- Half a nautical mile from the accident, with the radio working, the copilot calls the dispatcher that the target is in sight and the dispatcher confirms in a few words. If a fire or smoke hazard is visible the copilot reports that the crew holds clear until the scene is safe. Nothing else of the dispatch phases is spoken: they stay an automatic data exchange.
- **Build history:** 0.997 170.31.
- **Test:** Fly to a normal accident and to one with fire or smoke, with the radio on, and listen to the two exchanges; with the radio off nothing is said.

### The fire service reports the scene safe

- When the fire engine crew has put out the fire or cleared the smoke, the fire service calls the helicopter by radio that the scene is safe and you are cleared to go. It uses the voice of the heli rescuer.
- **Build history:** 0.997 170.31.
- **Test:** Fly to a burning accident with a fire engine on scene and wait for the call before landing.

### The hoist operator calls halfway up

- On the way up of the hoist the operator says "halfway up" when half of the cable is back, for cables of 20 meters or more.
- **Build history:** 0.997 170.31.
- **Test:** Hoist with a cable of at least 20 meters and listen for the halfway call.

### Five new emergencies

- Five new scenes: a diving accident at the lake (decompression sickness, gas embolism), chest trauma after a motorway crash (the chest is decompressed with a mini thoracostomy), a dive into a shallow pool (cervical spine), a seizure in late pregnancy at home, and a collapse in the square of a railway station (aortic dissection or unstable pelvis, to a specialised centre).
- **Build history:** 0.997 170.49.
- **Test:** Start each of the five calls and treat the patient with the new actions.

### Flight limits for the patient on the stretcher

- Optional setting FLIGHT CONSTRAINTS (off by default): while a patient lies on the stretcher the crew warns you when altitude above 3000 ft, vertical, sideways and braking load, bank, nose-up pitch (and nose-down pitch for head injuries) go over the limit of the pathology, and beyond the limit the patient loses SpO2, blood pressure or lifescore. Engine and rotor noise also hurts the patients that cannot bear it, until you fit the headset with the new FIT HEADSET button of the medical page (in automatic medical mode the headset is already on).
- **Build history:** 0.997 170.49, 170.50.
- **Test:** Switch the setting on, carry a patient and exceed the bank limit; with a head-injury patient aboard run the engines without the headset and then press FIT HEADSET.

### Crew headset VOX sometimes keys on the noise

- In about one flight in five, with engines on and collective up, a crew member's VOX is set too sensitive and the intercom opens on noise for a second or two, up to five times. After the third time somebody asks everybody to check the VOX, and later one of the crew says it is fixed and does a comm check. The noise itself needs the Companion update (issue 168).
- **Build history:** 0.997 170.50.
- **Test:** Fly several times with a crew aboard, engines on and collective up, and wait for the intercom noise and the crew lines.

### Voice commands for the destination

- Voice commands 140-149 answer the destination confirmation and the ambulance question of the dispatch page.
- **Build history:** 0.997 170.35, 170.36.
- **Test:** Say the commands on the destination page.

### Manual transport choices

- You can choose GROUND for a patient with consequences, send one patient by helicopter, and the ground hand-over is fixed.
- **Build history:** 0.997 170.41.
- **Test:** Choose ground transport for one patient of a multi-patient call.

### Wind and rotor noise on the intercom

- The mission publishes the distance of the crew and the ground speed so the Mission Companion adds the wind and rotor noise to the intercom and crew radio lines.
- **Build history:** 0.997 170.47.
- **Test:** Open a door with the rotor turning and listen to the intercom.

### Dispatcher status reports follow the real flight

- The status sent to the dispatcher now follows what you do: status 1 at lift-off, status 3 once the collective is up and the speed is above the threshold, and a new logged-off phase (8) when you end the shift. The tablet and CARLS show the same phase, and a status pressed again is not repeated.
- **Build history:** 0.997 170.51.
- **Test:** Lift off and watch the status change to 1, fly away and watch status 3, then END SHIFT and check the logged-off phase.

### Recorded crew voices for the chats and the fixed crew lines

- With the Mission Companion set to recorded voices, the crew now speaks on a recording: the boarding, briefing and debriefing chats, the prompts of the doctor and the rear crew at the loading point, the unrecorded route and ground-operation messages, and 91 fixed lines of the approach, the briefings, the cruise, the death of a patient, the ground operations, the hoist calls, the hard landing and the midway meeting. The marshal commands (move left, move right, come forward, hold position, landing area clear) also have a recording now. The new recordings of the crew members use the voice of each member; the marshal voice is a first choice and can still change.
- **Build history:** 0.997 170.52.
- **Test:** Choose recorded voices in the Mission Companion, accept a dispatch with the whole crew aboard and listen to the boarding and briefing chats; then fly an approach and a ground operation and listen to the fixed crew lines.

### Status refusal messages in your language

- When the log-off status is refused during a mission, or the accept status is pressed while a dispatch is active, the message now appears in the screen language of the Companion (German, French or Italian) instead of English only.
- **Build history:** 0.997 170.53.
- **Test:** With the Companion in French, press the log-off status during a mission and read the message.

### Extend the search of the offline database

- EXTEND SEARCH widens the search area of the offline database when nothing suitable is found.
- **Build history:** 0.997 170.57.
- **Test:** Search with the offline database in an empty area and press EXTEND SEARCH.


### RescueTrack status lists

- Choose the status list on the dispatch control page: English, German FMS or custom German. Keys for emergency, request to speak and ground flight act on the mission.
- **Build history:** 0.997 170.59-170.60.
- **Test:** Choose each list and press the emergency, speak and ground flight keys.


### Custom missions sent by the Companion

- A mission prepared in the Mission Companion is offered by the dispatcher when the radio or wifi is connected and the crew is free. You can choose never, only when far, or always to be moved to the start point when you accept.
- **Build history:** 0.997 170.61-170.62, 170.68. Needs a Mission Companion with custom missions.
- **Test:** Send a mission from the Companion, accept it and check the start point choice.


### Live map with other users

- The mission shares your accepted dispatch, its places and your crew messages with the users of the Companion live map, and shows their messages in RescueTrack.
- **Build history:** 0.997 170.64-170.67. Needs a Mission Companion with the live map.
- **Test:** With two users on the live map accept a dispatch and send a message.


### Multiplayer channels on the radio

- The MPL key of the radio opens the online channels: channels 01 to 15 are public, 16 to 30 are your saved rooms.
- **Build history:** 0.997 170.70. Needs a Mission Companion with the live map.
- **Test:** Connect the radio, press MPL, join a channel and leave it.

### Fire fighters and police use the V3 models

- Fire fighters and police officers at accidents use the new V3 titles of every country when they are installed, and the previous titles when they are not. The V3 titles are provisional. Known open defects: fire-fighter visors show a mask, male paramedic hair, patient mask and tube (set B), and 5 open police checks. Poses and tools are not yet driven by the Companion.
- **Build history:** 0.997 170.100.
- **Test:** Start a fire call and a road accident and check that the fire fighters and the police officer appear.

### Troubleshooting records

- Every log row and snapshot now carries the running mission build, the objects test results are saved with the snapshot, and the crew-boarding steps of patient selection are recorded.
- **Build history:** 0.997 170.100.
- **Test:** After a mission, save the troubleshooting snapshot and check that its rows show the running build.

### Medical team transport

- In the medical team transport call two or three doctors in coats wait at the pad and board through the passenger doors; the rear crew gets out and the seats and weights follow. At the hospital the doctors get out, walk with the bag to the hospital and enter it, one after the other.
- **Build history:** 0.997 170.101-170.103.
- **Test:** Accept the medical team transport call, watch the boarding at the pad and the walk at the hospital.

### Address of the scene

- The address or place of the scene is shown on the dispatch and said by the dispatcher; the crew may say it too. The nearest named place is chosen, and the Mission Companion can supply the address. Needs a connection; without an answer the dispatch simply shows no address.
- **Build history:** 0.997 170.103.
- **Test:** Start a road call and check the scene address on the tablet and in the dispatcher call.

### The crew at the accident site can be run by the Mission Companion (first trial)

- **Type:** NEW FUNCTION
- **What changed:** With the Mission Companion crew option on, the Companion creates and moves the rescuer, the doctor and the pilot at the accident site, from getting out to coming back. Without the option, or if the Companion does not answer, the mission uses its own crew as before. This has not been flown in the simulator yet.
- **Build history:** 0.997 170.113-170.114.
- **Test:** Turn the Companion crew option on, run a road call and deboard: the crew must get out, reach the patient and come back. Then repeat with the option off.

### Santa Claus road collision on 25 December

- On 25 December a road collision can show a wrecked sleigh, an injured Santa Claus and a standing Santa Claus. Without the required objects, ordinary objects are used instead.
- **Build history:** 0.997 170.120.
- **Test:** Run a road call on 25 December.
### Marshaller calls the corrections

- During the last part of a marshalled approach the marshaller says by radio to move left or right, come forward or hold position. Needs the Mission Companion voices.
- **Build history:** 0.997 170.123.
- **Test:** Fly a marshalled approach a little off the line on each side.

### No landing clearance with fire or smoke

- With fire or smoke near the marshalled spot the marshaller says the area is not safe. Only if you are about to land anyway you are told it is at your own risk, and you are told when the clearance changes before landing. Needs the Mission Companion.
- **Build history:** 0.997 170.123.
- **Test:** Fly to a scene with smoke close to the marshaller, continue to short final, then go around.

### Patient packed on the stretcher

- With the extra objects and the Mission Companion installed, the prepared patient is shown packed on the stretcher with the ambulance crew. Hoist missions keep the usual stretcher.
- **Build history:** 0.997 170.123.
- **Test:** Prepare a patient for transport without the hoist.

### Italian vehicles and Carabinieri

- In Italy, police, ambulance and fire vehicles are picked at random between the usual ones and new Italian ones; police calls can bring Carabinieri, with Carabinieri officers. The new vehicles need the extra objects and the Italian vehicle pack.
- **Build history:** 0.997 170.123.
- **Test:** Run several road calls in Italy.

### More varied officers and road props

- Police officers vary more and road scenes can show cones, warning triangles, lamps and debris, when the extra objects are installed.
- **Build history:** 0.997 170.123.
- **Test:** Run several road accidents and look around the scene.


## Build coverage ledger

- **0.997 170.123:** Marshaller corrections and safety clearance, packed patient, Italian vehicles and Carabinieri, road props, fallen motorbikes and removal of the scene address popup (see the sections above).
- **0.997 170.120-170.122:** The 25 December Santa Claus scene, the marshaller clearance before landing and fixes to scene effects and crew movements (see the sections above).
Every build in the requested coverage has been reviewed. The ledger avoids repeating player-facing descriptions already listed above.

- **0.997 1-9:** Initial rescue, crew, vehicle, dispatch, map and heli-rescuer improvements.
- **0.997 10-16:** Ambulance distance, vehicle reliability, custom landing-zone support, firefighter marshal, routing and patient-data improvements.
- **0.997 17-22:** Saved-patient details, scene effects, crew roles, marshal behavior and statistics.
- **0.997 23-26:** Reviewed consolidation builds; no separate final pilot-facing change remains.
- **0.997 27-31:** Crew routes, engine-start safety and saved/custom search-and-rescue recovery.
- **0.997 32-39:** Marshal improvements, troubleshooting cleanup and persistent settings.
- **0.997 40-46:** Crew-role corrections, marshal stability and rescue-vehicle arrival reliability.
- **0.997 47-51:** Marshal settings, custom marshal controls, base return and map feedback.
- **0.997 52-60:** Patient observations, CPR, privacy, dispatch progress and layout correction.
- **0.997 61-70:** Objective reliability, ambulance handover, RescueTrack and base marshal persistence.
- **0.997 71-80:** Tablet 5G, audio, manual treatment, residential calls and Direction Finder.
- **0.997 81-90:** Final road-transport records, presets, Direction Finder refinements and Before Take-off.
- **0.997 91-100:** Independent Patient 1-3 flow, saved troubleshooting and dispatch feedback.
- **0.997 101-110:** Profiles, ambulance/medical improvements, crew operations and troubleshooting summary.
- **0.997 111-117:** Settings, profile reload and stable mission preferences.
- **0.997 118-122:** Rear-door protection plus crew and rotor-progress reporting.
- **0.997 123-127:** Multi-patient readiness display and completed-patient records.
- **0.997 128-130:** Save-time and scene-creation reliability.
- **0.997 131-134:** Reviewed consolidation builds; no separate final pilot-facing change remains.
- **0.997 135-137:** Full take-off checklist flow and presentation.
- **0.997 138-139:** Multi-patient ground care, patient records and residential fire response.
- **0.997 140-141:** Reviewed delivery builds; their final pilot-facing outcome is included in build 142.
- **0.997 142:** Three-crew role correction and custom fixed-location marshal support.
- **GitHub development checkpoint after 0.997 142:** P1-P3 ambulance-assessment consolidation and residential fire conversion to the standard fire (see Independent care for up to three patients, Residential fire is now handled by fire crews).
- **0.997 143-147:** Adjustable rotor safety threshold, vehicle route-recovery reliability, and clinical/handover groundwork for multiple patients.
- **0.997 148-155:** Settings and UI label corrections, crew acceleration LifeScore impacts, and default landing-spot repair.
- **0.997 156-159:** Country-name display, consolidated clinical handover, and crew LifeScore monitoring refinements.
- **Development checkpoint - P1-P3 crew and transport integration:** see Independent care for up to three patients.
- **0.997 160-167:** Hoist fatal-detection fix (see Crew safety scoring near hazards) and expanded troubleshooting diagnostics.
- **0.997 168:** Candidate delivery restoring five-minute-plus CPR stability, crew-fatality placement, and marshal restart recognition; runtime PENDING.
- **0.997 168.1-168.129:** Internal reliability hardening and trial builds; no separate final pilot-facing change beyond what is listed above.
- **0.997 168.130-168.147:** Independent multi-patient ambulance/HEMS choreography, rebuilt orange smoke marker, per-action RescueTrack attribution, the vehicle-circling fix, and corrected vitals/temperature display.
- **0.997 168.148-169.0:** Portable, self-contained save files, save disabled during active ground/hoist work, the hoist too-low altitude callout, the livery-vs-saved-settings load choice, expanded crew safety scoring (sustained fire, hoist ground-contact speed, sustained hoist overspeed/bank/excess load, aircraft crash, gradual recovery), corrected livery hints and full Reset to Default/Reset Stats coverage in Settings, the briefing screen reopening over an open menu, and the flickering dispatch location marker. Still to be confirmed in the simulator.
- **0.997 169.1-169.26:** Dispatch marker and briefing fixes, consistent second-dispatch scene, vehicle arrival without road routes and tidy parking, reliable crash detection with injuries for everyone aboard and aircraft failures from light to heavy with a fuel leakage, crew losses (medic, both pilots, repair after a death), clearer dispatch and RescueTrack messages with the selectable clock, crew names and lifescores on the dispatch page, the mission failed report, police and dispatcher reports after a death, the crew emergency (divert or continue, hospital handover, base scene), end of the mission under your control, the grey progress bar, and the previous mission troubleshooting file. Still to be confirmed in the simulator.
- **Mission Companion app 0.1-0.37 (this release):** The first versions (0.1-0.8: voice service, Piper voices, radio effect, volume, voice packs, voice app mode, installer, technicians and names), then no firewall question at every start, the Clean-up by category, the setup program, and the chatter level, the silent options and the mute of the dead crew, then the update check with its release notes window for the mission and for the program. Then the simpler window with the Updates tab and the choice of what to update (0.11, 0.12), the sound rules of the radio, the intercom and the distance (0.12), and the translated voice packs with the comparison against the base pack (0.13). Then the radio rules that count the pilot as aboard, the new message tone and the quieter tablet alarm, the vehicles and hospital spoken in one sentence (0.16), and the audio output devices and levels (0.17). Then the decision of the crew on a new dispatch and the pilot always counted from the mission (0.18). Then the settings profiles, the setup in one click and the complete setup of the installer (0.19). Then the restarts and the uninstaller without shell commands, the check at every start and the removal of the Google Drive link (0.20-0.22), the crew seats that a flight does not have spoken by the crew that is there and the mission identity tag (0.23), and the pack EN 13 with the tips of the crew (0.24). The update of the mission file with an encrypted folder (0.11), the update button, the corner message and the Italian community voices (0.14), and the log files, the ready message and the pack updates (0.15) are listed in their own entries. Then the squelch tail from ten recordings, the voice of the heli rescuer, the name of the dispatcher and the call sign of the helicopter (0.25). Then the random voices with a choice of the voices, the call sign by airline or custom name, the silent dispatch with the crew away and the crew lines to the technician off the radio (0.26). Then the voice of the technician that follows the technician, the call sign row always visible and the Test button of the random voices (0.27). Then the tablet tones that are part of the program and the port holder named in the log (0.28). Then the update that closes the old copies of the program reliably, the second start that shows the open window and the voices that start earlier (0.29). Then the list of the random voices with sex, quality, use, sorting and copy and paste (0.30). Version 0.30 also brings the German voice pack, the Swiss German online voices, the three hiss levels and the audio cache clean-up. Then the update that no longer keeps the port busy (0.31). Then the voices that play four kinds in parallel with priorities so that a burst of lines no longer queues for a minute, and the shared hangar and hospital points with the shared changes to the offline airport lists (0.32). Then the window World Database Update with the check of the characters (0.33), and the radio rules by power and CARLS and the coordinates in any format (0.34). Then the letters of SAR spelled by the voices and the lines of the crew taken over by a colleague when the copilot cannot speak (0.35). Then the voices that the crew, the dispatcher, the ground unit and the heli rescuer always have, the fixed service port, the voice pack that follows the mission and the new mission build told to the mission (0.36). Then the choice of the voices at the same time, with turns as the standard, the greetings, the weather and the farewell lines of the packs EN 21 and DE 9 (0.37).
- **0.997 169.27-169.66 (this release):** Scene parking by lane and the police drop-off fixes, the crew that no longer walks off, patients protected before the arrival with the optional Life Score freeze, crash damage kept on the patient, the crew emergency refinements (no question with a patient aboard, hospital handover of the casualties, senders of the messages, critical and deceased rows), dispatch statistics only when known, light long missions, hoist cable accidents and sheltered single patient, the reset failures button, new search-and-rescue clues and missions 65 to 68, performance settings, road routes for the rescue vehicles, the flight manual checklists with the IFR procedures, the dispatch status keys, payload weights, the Mission Companion voice mode with crew chatter and the male or female technician, then the second dispatch built on its own location, the ambulance crew and patients in every dispatch, the distant ambulance that no longer takes a patient it cannot reach, the loading that is carried through, the sheltered patient for every crew, and fewer false errors. Still to be confirmed in the simulator. Then the hospital team that speaks when the crew meets the ground crew and the radius shown in the place-search warning (169.47), and the keyed checklist and dispatch texts for translated voice packs (169.48). Then the tablet alarm only with pop-ups, the pilot presence for the radio rules, the vehicles and hospital messages, and the fixes of Skip paperwork, the airplane fire engine and the residential injured icon (169.49). Then the decision of the crew before you accept a dispatch, the dispatcher asking for an answer and the reassigned dispatch (169.50). Then the hospital handover walk that is skipped when the medic is already at the stretcher and the diagnosis of the hospital waypoints (169.51). Then the residential missions that no longer stop at 43.5% because the injured icon is drawn again instead of updated, and the mission identity for the Mission Companion (169.52). Then the tips of the crew about the functions of the mission, with their own setting CREW TIPS, and the voice pack version the mission asks for, so that an old pack is reported (169.53, 169.54). Then the ambulance that waits for the helicopter or ends the dispatch, the doors opened for the heli rescuer, the heli rescuers who walk to the hospital, the radio calls with the heli rescue base and the voices during the hoist operations (169.55). Then the vehicles said once, the city of the dispatcher, the call sign on the tablet and the random voices (169.56). Then the missions that fit the conditions (169.57). Then the search and rescue state that is no longer overwritten (169.58). Then the crews that walk at a normal pace (169.59). Then the NEXT DISPATCH button released after the waiting time (169.60). Then the heli rescuer who meets the crew at the skid point or beside the helicopter, the skid landing that no longer stops with a deceased patient, the search and rescue calls without medical information and without an announced area on the route call, the extra troubleshooting information, and the hangar and hospital points shared by everybody (169.61). Then the patient record that agrees with itself before the visit, and the sex and age of the patients that follow the dispatch (169.62). Then the police car that no longer keeps the crew waiting, the death of a patient always announced, the fall back to the original voices without the Mission Companion, the time to the second dispatch, the same lines in every kind of operation and the recordings that were never played (169.63). Then the ground operations that stop after a casualty, the mayday for a critical failure, the voices of the injured crew, the dispatch read back by the crew when the radio is off, the search and rescue briefing and the skid landing of a light helicopter (169.64). Then the build number that follows the release, the notice of a new version only for a newer build and the messages about the actors without a voice (169.65). Then the doctor who comes back before the ambulance notice, the progress bar of the hoist, the dispatch read back when boarding, and the greetings and the weather in the hangar, at the briefing and after the landing (169.66).
- **0.997 169.67-169.79 (this release):** Time bar for organ and blood missions, new incidents and secondary missions, no CPR after a handover, the crashed vehicle created once, doors closed once by the heli rescuer, the mission 65 route fallback, voice commands for the mission buttons (setting SPEECH COMMANDS), handover words after the hospital, and the hoist stall report on the Dispatch page, the radio beeps on every radio call, the readback of spoken commands, the technician that greets the whole crew, the crew discussion once everybody is aboard, and the smoke that stays on the scene.
- **0.997 169.80-169.81:** The hoist-up line fix, the everybody-inside and door-closed confirmations, the causes of a stalled ground operation with the automatic snapshots at 120 and 300 seconds, and the death outcome of a dispatch (see Ground operations say what they are waiting for and A patient who dies ends the dispatch only when nobody is left).
- **0.997 169.82:** The hoist that brings the doctor and the patient up again without waiting for a distance or the overhead switch, and the hangar greeting answered before the briefing (see The hoist brings the doctor and the patient up again).
- **0.997 169.83:** The crew that no longer says it is too far after it has been dropped, the sides and the order of the calls in the search and rescue missions, the false sightings of the operator and the load patient button without a stray sign (see The crew no longer says it is too far after it has been dropped, Search and rescue: the crew sides and the order of the find calls, The load patient button has no stray sign and Search and rescue: false sightings).
- **0.997 169.84:** The crew member who no longer vanishes after a landed pickup with four crew, and the police and the ambulance that leave the scene and the map once the patient is at the hospital (see The medical crew member no longer vanishes after a landed pickup and Police and ambulance leave when the patient is at the hospital).
- **0.997 169.85:** The manual medical mode transport buttons, the scene vehicles that leave only 1 NM away, the pilot weight, the silent too far call after a hoist drop without heli rescuer, the doctor heads-up and the tablet message, the hospital call after the hoist and the skid landing heli rescuer (see Manual medical mode: the transport buttons work, The police and the ambulance stay until you are far away, The pilot weight is always on the helicopter, No too far call after a hoist drop without a heli rescuer, The doctor says the treatment is nearly done, The copilot calls the hospital only when the hoist is stowed and Skid landing: the heli rescuer walks out).
- **0.997 169.86:** The cabin confirmation that waits for the hoist to be stowed (see The cabin confirmation waits for the hoist).
- **0.997 169.87:** The custom mission script with the objects list, the own hospital and the version check, and the single 2 NM call (see Custom mission script: objects list, own hospital, version check).
- **0.997 169.88:** Local test of the objects engine (see Custom mission script: objects list, own hospital, version check).
- **0.997 169.89:** The six facing choices per object of the custom mission script (see Custom mission script: objects list, own hospital, version check).
- **0.997 169.90:** The facing point of an object read from the script variables, and the readable layout of the script file (see Custom mission script: objects list, own hospital, version check).
- **0.997 169.91:** The custom script versions back to the original logic, with the build the script needs checked against the mission build (see Custom mission script: objects list, own hospital, version check).
- **0.997 169.92:** The destination choice that keeps showing the proposed hospital and its distance (see The destination choice keeps showing the hospital).
- **0.997 169.93:** The Halloween scene that works without the 30West add-on and has decor with it (see The Halloween scene without the 30West add-on).
- **0.997 169.94:** The custom mission script: heading of the objects from north and the pick-up point of the heli rescuers (see Custom mission script: objects list, own hospital, version check).
- **0.997 170.00:** The EASTER EGGS option and the language of the dispatch reading of a custom script (see Easter eggs option and the language of the dispatch of a custom script).
- **0.997 170.01:** The destination window after a hospital chosen from the custom database, the custom visit time that sets the length of the visit, and the reliable archive of the next dispatch (see The destination window opens again after a hospital chosen from the custom database, The custom visit time sets the length of the visit and The next dispatch is archived reliably).
- **0.997 170.02:** The second dispatch offered with its ACCEPT DISPATCH button and no repeat of the previous incident when nothing can be drawn (see The second dispatch is offered with its ACCEPT DISPATCH button).
- **0.997 170.03:** No late offer of a replaced first dispatch, and complete dispatch diagnostics (see The second dispatch is offered with its ACCEPT DISPATCH button).
- **0.997 170.32 (this release):** The Debug page and the snapshot open the saved-game table before reading it (see the entry above).
- **0.997 170.57 and 170.72:** AUTO-TOGGLE and RATUOM OFFLINE no longer interfere (see AUTO-TOGGLE and RATUOM OFFLINE no longer interfere).
- **0.997 170.56 (this release):** Settings entries in the right section (see the entry above).
- **0.997 170.55:** Settings no longer blank after loading an older saved profile, the factory profiles complete, and the destination that cannot be confirmed twice (see the entries above).
- **0.997 170.54:** The CALL AMBULANCE button and the third and fourth ambulance (see Call a third and fourth ambulance from the medical page).
- **0.997 170.53:** The systolic pressure ceiling of 230 and the translated status refusal messages (see the entries above).
- **0.997 170.52:** Recorded crew voices for the chats and the fixed crew lines (see Recorded crew voices for the chats and the fixed crew lines).
- **0.997 170.51:** Dispatcher status reports that follow lift-off, flight and log-off (see Dispatcher status reports follow the real flight).
- **0.997 170.50:** Flight limits for lateral and braking load, noise and headset, and the crew headset VOX glitch (see the entries above).
- **0.997 170.33-170.49:** Voice commands page language, destination page and voice commands, autosave and heartbeat fixes, manual transport choices, Direction Finder tuning, wind and rotor noise context, second ambulance start, five new emergencies and the optional flight limits (see the entries above).
- **0.997 170.31:** The target call and the unsafe scene calls, the halfway up call, the first save slot, the waiting line of the accepted dispatch and the German and French lines of the ambulance wait (see the sections above).
- **0.997 170.30:** More voice commands, the briefing opened by Show dispatch, tips in two pages and safe distances of the medics (see the sections above).
- **0.997 170.29:** The manual treatment by the doctor and the pause that removes the call stack error (see the sections above).
- **0.997 170.28:** The wait for a nearby ambulance and the Load patient on helicopter button (see the sections above).
- **0.997 170.27:** The optional ambulance at custom hospitals and the medic walking speed (see the sections above).
- **0.997 170.26:** END SHIFT, RELOAD MISSION and the archive of the next dispatch start on a fresh call stack (see the END SHIFT section above).
- **0.997 170.25:** The second fire engine of the burning tanker scene, the fire of the missions 1 and 69 tied to the description, END SHIFT protected from the archive, German RescueTrack statuses, shorter buttons and German tips (see the sections above).
- **0.997 170.24:** The accident location line in the engine start and quickstart steps no longer shows 0, 0 (see the accident location line above).
- **0.997 170.23:** The second ambulance too keeps its crew aboard when no patient is within its reach (see the ambulance section above).
- **0.997 170.22:** The help page for stalled operations, ambulances that cannot reach the patient stay aboard, the fuel truck leaves when you fly away with the hose connected, and new crew tips (see the new sections above).
- **0.997 170.21:** The accident location line waits for the location, no old destination window with more than one patient, the voice commands page and 33 voice commands, the speech tips and wifi options, the 20 pixel status bar and the dispatch texts in German, French and Italian (see 33 voice commands and the phrases of the crew).
- **0.997 170.20:** The mission no longer freezes at start or in the preflight step, and the crew walks at once when the ambulance is not on the site (see The crew no longer waits for an ambulance that is far away).
- **0.997 170.19:** The mission start and the custom mission at a custom location no longer freeze, plus diagnostic rows for the second dispatch wait (see The mission no longer freezes at start or in the preflight step).
- **0.997 170.18:** The hoist calls follow your voice pack and the hoist keeps human pauses (see The hoist calls follow your voice pack and the hoist keeps human pauses).
- **0.997 170.17:** The same entry (hoist calls and pauses, first version).
- **0.997 170.16:** The status bar icons fit in the blue part of the bar: the USB icon is turned by 90 degrees and the wifi waves reach up to the top edge (see Status bar with connection icons and a clean dispatcher message).
- **0.997 170.15:** The status bar with 5G, wifi and USB icons, the clean dispatcher message and no window for the Companion connection (see Status bar with connection icons and a clean dispatcher message).
- **0.997 170.14:** The briefing connection line without debug values and no window for the Companion connection (see Status bar with connection icons and a clean dispatcher message).
- **0.997 170.13:** A patient of the previous dispatch is no longer counted as already carried by the ambulance (see A patient is no longer taken as already carried by the ambulance).
- **0.997 170.12:** The hoist guidance without a landing spot, the ACCEPT DISPATCH bars and old saved profiles, plus the new calls of the copilot, the doctor and the hoist operator (see the entries of this build).
- **0.997 170.11:** The second dispatch waits for the time you set, the hoist operator speaks on the cable, and the hoist panel and the connection line (see The second dispatch waits for the time you set, The hoist operator speaks on the cable and Hoist panel and connection line).
- **0.997 170.09:** A new flight starts with a dispatch and the ACCEPT and NEXT DISPATCH bars again (see A new flight starts with a dispatch and the ACCEPT and NEXT DISPATCH bars again).
- **0.997 170.08:** The ambulance carries the crew when the helicopter landed far from the patient, the starting point follows the dispatcher area option, the rear crew member crouches at the patient, and old drive timers no longer fail later drives (see The ambulance carries the crew when the helicopter landed far from the patient, The starting point follows the option of the dispatcher area, The rear crew member crouches at the patient and Police and ambulance drives no longer fail by an old timer).
- **0.997 170.07:** The crew and the heli rescuers do not walk to a helicopter that landed outside the landing spot area unless you choose (see The crew and the heli rescuers do not walk to a helicopter that landed far away).
- **0.997 170.06:** The ambulance of a train station call reaches the scene, no stray hospital marks at the world origin on the map, every step of RETURN TO HOME BASE recorded, and the list of injured models, sex, age and state for the custom script (see The ambulance of a train station call reaches the scene, No stray hospital marks on the map, Every step of RETURN TO HOME BASE is recorded and Custom mission script: choose the injured).
- **0.997 170.05:** The base selection window at the end of the mission is shown again until you answer it, and the end of the mission is fully recorded for troubleshooting (see The base selection window at the end of the mission cannot get lost).
- **0.997 170.04:** The copilot message after the engine checks is completed and cleared, and payload weight diagnostics in every phase (see The copilot message after the engine checks is completed and removed).
- **0.997 170.57-170.73 (alpha line):** Offline search extension, settings wording, RescueTrack lists, custom missions and live map with the Companion, radio multiplayer channels, escaping crew button, CICERS selection fixes; the other changes are troubleshooting records.
- **0.997 170.74-170.104 (alpha line):** Back buttons return to the right page, the objects test page, V3 fire fighters and police, troubleshooting records with the running build, the medical team transport, the scene address, no optional objects in fallbacks, the crashed car of every road collision, and the required object packages; the other changes are internal.

### Every mission object creation is recorded

- **Type:** FIX
- **What changed:** The troubleshooting records now show how many mission objects were created and whether each one appeared.
- **Build history:** 0.997 170.111.
- **Test:** Run a road call and send the report: it lists the number of objects created and any that did not appear.

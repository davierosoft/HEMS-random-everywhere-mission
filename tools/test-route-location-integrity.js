const fs = require('fs');

const queries = JSON.parse(fs.readFileSync('mission-src/macros/05-navigation-queries.json', 'utf8'));
const scenes = JSON.parse(fs.readFileSync('mission-src/macros/06-scene-generation.json', 'utf8'));
const ground = JSON.parse(fs.readFileSync('mission-src/macros/08-ground-response.json', 'utf8'));
const data = JSON.parse(fs.readFileSync('mission-src/data/02-waypoints-and-categories.json', 'utf8'));
const residentialData = (Array.isArray(data) ? data : Object.values(data).flat(Infinity))
  .filter((item) => item?.location_macro === 'Query random apartm detatched hotel');
const expectedHotelMissionIds = new Set([24, 26, 27, 28]);
if (residentialData.length !== 16) throw new Error(`unexpected residential query data count: ${residentialData.length}`);
if (residentialData.some((item) => item.location_name !== 'rescue_location')) {
  throw new Error('all residential query scenes must route to rescue_location');
}
const hotelForcedIds = residentialData
  .map((item) => Number(String(item.id).match(/ID:(\d+)/)?.[1]))
  .filter((id) => id < 29);
if (hotelForcedIds.length !== expectedHotelMissionIds.size || hotelForcedIds.some((id) => !expectedHotelMissionIds.has(id))) {
  throw new Error(`unexpected hotel-forcing mission IDs: ${hotelForcedIds.join(',')}`);
}
const injuredCounts = Object.fromEntries(residentialData.map((item) => [String(item.id).match(/ID:(\d+)/)?.[1], item.max_injured]));
const residential = queries['query closest residential rescue team'];
if (!Array.isArray(residential)) throw new Error('residential rescue query macro is missing');

const serialized = JSON.stringify(residential);
for (const token of [
  '"has_location":"accident_location"',
  '"location":"accident_location"',
  '"object":"accident_location"',
  '"location_name"',
  '"distance:km"',
  '"bearing2":0',
  '"dist":25',
  '"radius":150',
  '"minRadius":10'
]) {
  if (!serialized.includes(token)) throw new Error(`residential location watchdog is incomplete: ${token}`);
}
if (serialized.includes('"object":"ambu_station"')) throw new Error('residential rescue query must never use ambu_station as a scene location');
if (serialized.includes('"set_route"')) throw new Error('residential rescue query must not own flight routing');

const distanceGuard = residential.find((item) => item?.if?.location === 'accident_location' && item.if.var === 'distance:km' && item.if.to === 'rescue_location');
if (!distanceGuard || distanceGuard.gt > 0.3 || distanceGuard.gt <= 0) throw new Error('residential rescue distance watchdog must reject distances above 0.3 km');

const residentialScene = scenes.residential;
const sceneLines = [];
function collectSceneLines(value) {
  if (Array.isArray(value)) return value.forEach(collectSceneLines);
  if (!value || typeof value !== 'object') return;
  if (value.set_map?.add?.line) sceneLines.push(value.set_map.add.line);
  for (const child of Object.values(value)) collectSceneLines(child);
}
collectSceneLines(scenes);
if (sceneLines.some((line) => JSON.stringify(line.points) === JSON.stringify(['accident_location', 'rescue_location']))) {
  throw new Error('scene generation must not draw a ciano line from accident_location to rescue_location');
}
const patientMoves = [];
function collectPatientMoves(value, fireBranch = false) {
  if (Array.isArray(value)) return value.forEach((item) => collectPatientMoves(item, fireBranch));
  if (!value || typeof value !== 'object') return;
  if (value.move_object && /^injured_human[2-3]?$/.test(value.move_object)) patientMoves.push({ name: value.move_object, fireBranch, to: value.to });
  const nextFireBranch = fireBranch || (value.if?.local === 'HELOVICTIMS' && value.eq === 3);
  for (const child of Object.values(value)) collectPatientMoves(child, nextFireBranch);
}
collectPatientMoves(residentialScene);
if (patientMoves.length !== 3 || patientMoves.some((move) => !move.fireBranch || move.to?.object !== 'rescue_location')) {
  throw new Error('residential patients must move to rescue_location only inside the three-injured fire branch');
}

const residentialFireLocation = residentialScene.find((item) => item?.create_location === 'FIRE');
if (JSON.stringify(residentialFireLocation) !== JSON.stringify({
  create_location: 'FIRE',
  zones: [{ zone: { location: { bearing: 0, dist: 0, object: 'accident_location' } } }]
})) {
  throw new Error('residential fire geometry must remain authored at 2 m from accident_location');
}
let fireMovedToTarget = false;
function findFireMove(value) {
  if (Array.isArray(value)) return value.some(findFireMove);
  if (!value || typeof value !== 'object') return false;
  if (value.move_object === 'VFXA' && value.to === 'FIRE') fireMovedToTarget = true;
  return Object.values(value).some(findFireMove);
}
findFireMove(residentialScene);
if (!fireMovedToTarget) throw new Error('residential three-patient fire must use the authored FIRE location');

function findRouteTo(value, target, found = []) {
  if (Array.isArray(value)) value.forEach((item) => findRouteTo(item, target, found));
  else if (value && typeof value === 'object') {
    if (value.create_route?.query?.to === target) found.push(value.create_route);
    Object.values(value).forEach((child) => findRouteTo(child, target, found));
  }
  return found;
}
function findCreatedLocation(value, name) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findCreatedLocation(item, name);
      if (found) return found;
    }
  } else if (value && typeof value === 'object') {
    if (value.create_location === name) return value;
    for (const child of Object.values(value)) {
      const found = findCreatedLocation(child, name);
      if (found) return found;
    }
  }
  return null;
}
for (const macroName of ['Firetruck1', 'Firetruck2']) {
  const macro = ground[macroName];
  if (!macro) throw new Error(`missing ${macroName} macro`);
  if (!JSON.stringify(macro).includes('fire_truck_scene_access')) {
    throw new Error(`${macroName} must use the road-access location`);
  }
  if (macroName === 'Firetruck1') {
    const access = findCreatedLocation(macro, 'fire_truck_scene_access');
    if (access?.zones?.[0]?.zone?.location?.object !== 'accident_location') {
      throw new Error(`${macroName} must let the road router resolve the nearest road to accident_location`);
    }
  }
  if (JSON.stringify(macro).includes('"object":"rescue_location"')) {
    throw new Error(`${macroName} must not use rescue_location as the fire-truck route target`);
  }
}
const fireRefresh = findCreatedLocation(ground.Firetruck1, 'FIRE');
if (fireRefresh?.zones?.[0]?.zone?.location?.object !== 'firetruck1') throw new Error('Firetruck1 must refresh FIRE at the parked fire engine before crew fire response');
for (const macroName of ['park_firetruck1', 'park_firetruck2']) {
  const parkingText = JSON.stringify(ground[macroName]);
  if (!(parkingText.includes('fire_truck_scene_access') || parkingText.includes('fire_truck2_scene_access'))) throw new Error(`${macroName} must retain the route access guard`);
  if (parkingText.includes('overlay_watchdog') || parkingText.includes('watchdog_firetruck')) throw new Error(`${macroName} must not reposition a fire engine through an overlay watchdog`);
  if (macroName === 'park_firetruck1' && (!parkingText.includes('"bearing2":90,"dist":4') || !parkingText.includes('"bearing2":270,"dist":6'))) {
    throw new Error('park_firetruck1 must park 4 m on bearing2 90, then realign 6 m on bearing2 270 (user-specified parking lane)');
  }
  if (macroName === 'park_firetruck2' && (!parkingText.includes('"local":"fire1arrived"') || !parkingText.includes('"bearing2":180,"dist":12,"object":"firetruck1"'))) {
    throw new Error('park_firetruck2 must wait only at parking and finish 12m behind firetruck1');
  }
}

const shared = JSON.parse(fs.readFileSync('mission-src/macros/14-shared-runtime.json', 'utf8'));
const generators = JSON.parse(fs.readFileSync('mission-src/macros/21-poi-location-generators.json', 'utf8'));
const preAccidentWrites = [];
(function collectPreAccident(value, conditions = []) {
  if (Array.isArray(value)) return value.forEach((item) => collectPreAccident(item, conditions));
  if (!value || typeof value !== 'object') return;
  if (value.set?.var?.[0] === 'L:PRE_ACCIDENT_LOCATION') preAccidentWrites.push({ value: value.value, conditions });
  const next = value.if ? [...conditions, JSON.stringify(value.if)] : conditions;
  for (const child of Object.values(value)) collectPreAccident(child, next);
})(shared.refresh_unaccepted_dispatch_map);
if (preAccidentWrites.length !== 1) throw new Error('refresh_unaccepted_dispatch_map must write L:PRE_ACCIDENT_LOCATION exactly once');
const [preAccidentWrite] = preAccidentWrites;
if (JSON.stringify(preAccidentWrite.value) !== '{"location":"accident_location"}') {
  throw new Error('L:PRE_ACCIDENT_LOCATION must mirror the real accident_location, never rescue_location: the accident/rescue gap is closed at generation, not masked');
}
if (preAccidentWrite.conditions.some((condition) => condition.includes('location_name'))) {
  throw new Error('L:PRE_ACCIDENT_LOCATION must be refreshed on every dispatch preview, independently of location_name; otherwise a rescue_location preview leaves a stale value that objective1 rebuilds after a second dispatch');
}
for (const name of ['Query random train_station', 'Query random factory', 'Query random nursing home', 'Query random doctor_office', 'Query random supermarket', 'Query random garden']) {
  const macro = generators[name];
  if (!Array.isArray(macro)) throw new Error(`missing generator ${name}`);
  const anchor = findCreatedLocation(macro, 'accident_location');
  if (anchor?.zones?.[0]?.zone?.location?.object !== 'rescue_location') {
    throw new Error(`${name} creates only rescue_location and must anchor accident_location to it`);
  }
}

console.log(JSON.stringify({ result: 'PASS', residentialScenes: residentialData.length, hotelForcedIds: [...expectedHotelMissionIds], injuredCounts, fireBranch: 'HELOVICTIMS=3', patientMoves: patientMoves.length, fire: 'accident_location', fireTruckRoute: 'nearest_road_to_accident_location', hospital: 'ambu_station', maxDistanceKm: distanceGuard.gt }, null, 2));

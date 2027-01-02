#!/usr/bin/env node
'use strict';
// User order of 2027-01-01: before packing, the casualty becomes the RANDE stretcher with the same person.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'mission-src', 'macros');
const macros = {};
for (const file of fs.readdirSync(dir)) {
  const json = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  Object.assign(macros, json.macros || json);
}

for (const n of [1, 2, 3]) {
  const obj = n > 1 ? `injured_human${n}` : 'injured_human';
  const body = macros[`from_any_injured${n > 1 ? n : ''}_to_ready_for_transport`];
  assert.strictEqual(body[0].if.local, `rstr_pack${n}`, `${obj}: a second call must leave the stretcher alone`);
  const swap = JSON.stringify(body[1]);
  assert(swap.includes(`"destroy_object":"${obj}"`) && swap.includes(`"create_object":{"name":"${obj}","title":{"local":"crew_stretcher_title"}`), `${obj}: replaced by the stretcher under the same name`);
  assert(swap.includes(`"object":"${obj}","var":"VAR 3"},"value":{"local":"rpv_last"}`), `${obj}: same person`);
  assert(!swap.includes('Airbus H145 Injured Human'), `${obj}: no HPG manikin on the stretcher path`);
  assert(swap.includes('"text":"RANDE Stretcher {0} Crew {1}"'), `${obj}: full stretcher, never the Empty title`);
  assert(swap.includes('"var":["L:MISSION_HOIST","number"]},"eq":0'), `${obj}: default stretcher at the hoist`);
  assert(swap.indexOf('"var":"VAR 2"},"value":2') < swap.indexOf('"var":"VAR 2"},"value":3'), `${obj}: patient, then packed`);
}

const all = JSON.stringify(macros);
assert(/"set":\{"local":"rpv_last"\},"value":\{"param":"rpv"\}/.test(all), 'the person number is kept');
for (const name of ['ambustretcher close', 'ambustretcher far']) {
  assert(!/"injured_human[23]","var":"VAR 1"\},"value":1/.test(JSON.stringify(macros[name])), `${name}: packing goes through the shared macro`);
}
assert(JSON.stringify(macros['companion room link loop']).includes('L:HMC_PACK_MASK'), 'the Companion is told which slots are stretchers');
console.log('Packed stretcher contract PASS.');

// User order of 2027-01-01: Italian vehicles drawn between originals and repaints, Carabinieri officers with a Carabinieri car.
const pick = JSON.stringify(macros['italian vehicle pick']);
['RANDE IT Polizia Giulia', 'RANDE IT Carabinieri Giulia', 'RANDE IT Carabinieri Clio', 'RANDE IT Ambulanza 118 Sprinter', 'RANDE IT Ambulanza CRI Sprinter', 'RANDE IT Vigili del Fuoco Scania']
  .forEach((title) => assert(pick.includes(`"${title}"`), `${title} can be drawn`));
assert(JSON.stringify(macros['carabinieri officer title']).includes('RANDE Carabinieri Man 7 V3'), 'Carabinieri officers');
assert(all.split('"call_macro":"carabinieri officer title"').length - 1 === all.split('"static":"PoliceTitle"').length - 1, 'every police officer goes through the Carabinieri check');
assert(JSON.stringify(macros['deploy_police_crew']).includes('"call_macro":"road scene props"'), 'road props with the police crew');
console.log('Italian vehicles and Carabinieri contract PASS.');

// Orders of 2027-01-02: no scene address popup; two-wheelers of an incident always lie on a side (VAR 2 33 or 66).
assert(!/"set_message":\{"text":(\{"text":)?"Scene address/.test(all), 'the scene address is not a popup message');
for (const object of ['car_crash', 'randescooter']) {
  assert(all.includes(`"object":"${object}","var":"VAR 2"},"value":{"if":{"param":"lie_side"},"eq":1,"then":66,"else":33}`), `${object}: lying on a side`);
}
console.log('Scene address and fallen two-wheeler contract PASS.');

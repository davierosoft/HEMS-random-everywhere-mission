#!/usr/bin/env node
'use strict';

// Status keys with an action (2026-11-24 rules of Andrew): key 0 emergency, key 5 talk, key 9 ground flight, only in the FMS German list (RESCUETRACK_ID 1).
// Static check of the production sources (the behaviour is HPG runtime, PENDING): the data carries the action field in every entry of the three lists, only list 1 fills it,
// send dispatch phase asks rescuetrack key action first, Update_raw points the key to the emergency entry, the death criterion uses LIFESCORE and DEATH_TIME_N or poordead,
// the ground flight sets DEBOARDING_MAINTENANCE_PRESENCE like the custom hangar, and the mayday key exists in the three packs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const macros = {};
const dir = path.join(root, 'mission-src', 'macros');
for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.json'))) Object.assign(macros, JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')));
const data = JSON.parse(fs.readFileSync(path.join(root, 'mission-src', 'data', '06-special-health-and-messages.json'), 'utf8'));
const text = (name) => { assert.ok(macros[name], `macro ${name} exists`); return JSON.stringify(macros[name]); };

for (const list of [0, 1, 2]) {
  const table = data[`statusMessages${list}translation`];
  assert.equal(table.length, list === 0 ? 10 : 10, `list ${list} has 10 keys`);
  table.forEach((entry) => assert.ok(typeof entry.action === 'string', `list ${list} key ${entry.id} has an action field`));
  const actions = table.filter((entry) => entry.action).map((entry) => `${entry.id}:${entry.action}`);
  assert.deepEqual(actions, list === 1 ? ['0:emergency', '5:talk', '9:ground'] : [], `list ${list} actions`);
}

const send = text('send dispatch phase');
assert.ok(send.indexOf('"call_macro":"rescuetrack key action"') >= 0 && send.indexOf('"call_macro":"rescuetrack key action"') < send.indexOf('"call_macro":"Update_dispatchphase from raw"'), 'send dispatch phase asks the key action before it changes the status');
const action = text('rescuetrack key action');
for (const name of ['rescuetrack talk', 'rescuetrack emergency', 'rescuetrack ground flight']) assert.ok(action.includes(`"call_macro":"${name}"`), `key action calls ${name}`);

const raw = text('Update_raw from dispatchphase');
assert.ok(raw.includes('"path":"action"},"eq":"emergency"') && raw.includes('CRIT_FAIL_ACTIVE') && raw.includes('CREW_MISSION_TERMINATED') && raw.includes('CREW_OPS_ABORT'), 'Update_raw points the key to the emergency entry');

const dead = text('rescuetrack dead check');
for (const n of ['', '2', '3']) assert.ok(dead.includes(`"local":"LIFESCORE${n}"},"lte":0`), `dead check reads LIFESCORE${n}`);
for (const n of [1, 2, 3]) assert.ok(dead.includes(`"local":"DEATH_TIME_${n}"},"ne":null`), `dead check needs DEATH_TIME_${n}`);
assert.ok(dead.includes('"has_object":"poordead"'), 'the random deceased counts as dead');
assert.ok(!/deceased"\}/.test(dead.replace(/"#comment":"[^"]*"/, '')), 'no state compared with the never-assigned manual state deceased');

const talk = text('rescuetrack talk');
assert.ok(talk.includes('"local":"AMBU_AVAIL"},"eq":0') && talk.includes('"call_macro":"Ambulance1"'), 'talk requests the ambulance only when AMBU_AVAIL is 0');
assert.ok(talk.includes('"local":"POLICE_AVAIL"},"eq":0') && talk.includes('"call_macro":"Police1"'), 'talk requests the police only when POLICE_AVAIL is 0');
assert.ok(talk.includes('hospital_name'), 'talk reports the selected destination');

const ground = text('rescuetrack ground flight');
assert.ok(ground.includes('"local":"AMBU_AVAIL"},"eq":0') && ground.includes('"call_macro":"Ambulance1"'), 'ground flight requests the ambulance only when AMBU_AVAIL is 0');
assert.ok(ground.includes('"call_macro":"complete manual patient visit"') && ground.includes('"transport":"ambulance"'), 'ground flight hands the patients to the ground crew');
assert.ok(ground.includes('"call_macro":"board crew after emergency"'), 'the crew outside boards');
assert.ok(ground.includes('"local":"DEBOARDING_MAINTENANCE_PRESENCE"},"value":"yes"'), 'technician presence at the base is forced like the custom hangar value');
assert.ok(ground.indexOf('"var":["L:DISPATCH_PHASE","number"]},"value":7') < ground.indexOf('"call_macro":"return to base menu"'), 'status 7 before the return to base');
assert.ok(!ground.includes('technician pick'), 'the technician is created by return to base, not here');

const emergency = text('rescuetrack emergency');
assert.ok(emergency.includes('"call_macro":"voice mayday declared"') && emergency.includes('"call_macro":"board crew after emergency"'), 'emergency calls the mayday voice and boards the crew');
assert.ok(text('voice mayday declared').includes('<say:MAY.CALL.P>'), 'the declared mayday uses the key MAY.CALL.P');
for (const lang of ['EN', 'DE', 'FR']) {
  const xml = fs.readFileSync(path.join(root, 'voicepacks', `${lang}.xml`), 'utf8');
  const match = /<message key="MAY\.CALL\.P"[^>]*>([\s\S]*?)<\/message>/.exec(xml);
  assert.ok(match && (match[1].match(/<o>/g) || []).length >= 6, `pack ${lang} has MAY.CALL.P with six options`);
}
console.log('RescueTrack key actions PASS (static; simulator behaviour PENDING).');

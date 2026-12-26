#!/usr/bin/env node
'use strict';
// Report of Daikan (2026-11-03) and of 170.115: helicopter landed far from the patient, ambulance on the scene. Static contract of the
// ambulance transfer (3, 4 and 5 crew): one trip with the patient aboard, as in the original mission, the walking path stays for the other
// cases, and with more patients ambulance1 keeps the helicopter patient first.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'mission-src/macros');
const all = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) Object.assign(all, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const NEW = ['ambulance shuttle decide', 'ambulance patient transfer', 'ambulance heli priority hold', 'ambulance shuttle release',
  'ambulance crew shuttle', 'ambulance shuttle board hoist_crew', 'ambulance shuttle board pax3', 'ambulance shuttle unload hoist_crew',
  'ambulance shuttle unload pax3'];
for (const n of NEW) assert.ok(Array.isArray(all[n]), 'macro exists: ' + n);
function nodes(node, out = []) {
  if (Array.isArray(node)) node.forEach((c) => nodes(c, out));
  else if (node && typeof node === 'object') { out.push(node); Object.values(node).forEach((v) => nodes(v, out)); }
  return out;
}
const calls = (n) => nodes(n).filter((x) => typeof x.call_macro === 'string');
for (const n of NEW) for (const c of calls(all[n])) assert.ok(all[c.call_macro], n + ' calls a missing macro: ' + c.call_macro);
const isShuttle = (x) => x.if && x.if.local === 'ambu_shuttle';
for (const n of ['3 crew ground ops', '4 or 5 crew ground ops']) {
  const names = calls(all[n]).map((c) => c.call_macro);
  assert.strictEqual(names.filter((c) => c === 'ambulance shuttle decide').length, 1, n + ': one decision');
  assert.strictEqual(names.filter((c) => c === 'ambulance patient transfer').length, 1, n + ': one transfer');
  assert.ok(!names.includes('ambulance crew shuttle'), n + ': no ambulance leg outside the transfer');
  assert.ok(nodes(all[n]).some((x) => isShuttle(x) && x.eq === 1 && JSON.stringify(x.then).includes('ambulance patient transfer')), n + ': transfer only when decided');
  const walks = nodes(all[n]).filter((x) => isShuttle(x) && x.ne === 1);
  assert.ok(walks.some((x) => JSON.stringify(x).includes('patient_object_removed')), n + ': the walk to the patient is skipped by the transfer');
}
// one trip with the patient; the way back only for another patient or the medic left on the scene
const transfer = all['ambulance patient transfer'];
const legs = calls(transfer).filter((c) => c.call_macro === 'ambulance crew shuttle').map((c) => c.params);
assert.deepStrictEqual(legs.map((p) => p.dir), ['to_heli', 'to_patient']);
assert.deepStrictEqual([legs[1].hc, legs[1].px], [0, 0], 'the crew does not ride back');
const text = JSON.stringify(transfer);
const toHeli = text.indexOf('"dir":"to_heli"');
assert.ok(text.indexOf('multipatient registry live remove hems patient object') < toHeli, 'the patient is aboard before the ambulance leaves');
assert.ok(text.indexOf('"name":"ambustretcher7"') < toHeli && text.lastIndexOf('"name":"ambustretcher7"') > toHeli, 'the ambulance stretcher loads the patient and takes him to the door');
assert.ok(!text.includes('HEMS_STRETCHER_EJECT'), 'the helicopter stretcher is handled by the usual loading');
// decision
const dec = JSON.stringify(all['ambulance shuttle decide']);
for (const need of ['patient_live_mode', 'AMBU_AVAIL', 'ambulance1_transport_ticket', 'ambulance_return_crew_min_dist',
  'multipatient registry ambulance reach', 'ambulance1_shuttle_hold', 'SIM ON GROUND', 'ambu_transfer_decided'])
  assert.ok(dec.includes(need), 'decision uses ' + need);
assert.ok(!dec.includes('ambulance crew shuttle'), 'the decision does not move the ambulance');
// priority: only ambulance1, only with more patients, before the reservation, never for ever
const dispatch = JSON.stringify(all['multipatient registry live ground dispatch']);
assert.ok(dispatch.indexOf('ambulance heli priority hold') > 0 && dispatch.indexOf('ambulance heli priority hold') < dispatch.indexOf('live_reserve'));
const gate = nodes(all['multipatient registry live ground dispatch']).find((x) => x.then && JSON.stringify(x.then).includes('priority hold'));
assert.ok(JSON.stringify(gate.if).includes('"ambulance1"') && JSON.stringify(gate.if).includes('"HELOVICTIMS"'));
const hold = JSON.stringify(all['ambulance heli priority hold']);
for (const need of ['"walk"', '"done"', 'L:MISSION_HOIST', 'L:RESCUED', 'whobringpatient', '1800', 'L:AMBUSTRETCHERFULL'])
  assert.ok(hold.includes(need), 'hold releases or protects: ' + need);
// never stall
assert.ok(dec.includes('"shuttle_deadline"') && dec.includes('1500'), 'watchdog of the hold on the mission clock');
assert.ok(JSON.stringify(all['ambulance crew shuttle']).includes('shuttle_force'), 'forced move on timeout');
assert.ok(JSON.stringify(all['ambulance1 stand down']).includes('"ambulance1_shuttle_hold"'), 'stand down waits for the hold');
console.log('ambulance shuttle contract ok');

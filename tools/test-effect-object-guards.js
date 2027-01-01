'use strict';
// With L:HMC_VFX_OWNER=1 the Companion owns the effects: HMC_*_EXISTS is 1 but the mission has no object. Every command that
// touches an effect object (set, move, destroy, point, track) must sit under a has_object test of that object (bug "Object vapo doesn't exist").
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const dir = path.join(__dirname, '..', 'mission-src', 'macros');
const NAME = /^(vapo|VFX2|VFXA\w*)$/;
const bad = [];
const targetOf = (v) => {
  if (v.set && typeof v.set.object === 'string') return v.set.object;
  for (const key of ['move_object', 'remove_object', 'destroy_object', 'point_object', 'track_object']) {
    const target = v[key];
    if (target !== undefined) return typeof target === 'string' ? target : target.name || target.object;
  }
  return null;
};
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  for (const [macro, body] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')))) {
    (function walk(v, guard) {
      if (Array.isArray(v)) return v.forEach((x) => walk(x, guard));
      if (!v || typeof v !== 'object') return;
      if (v.if) { walk(v.then, guard + JSON.stringify(v.if)); walk(v.else, guard); return; }
      const name = targetOf(v);
      if (typeof name === 'string' && NAME.test(name) && !guard.includes(`"has_object":"${name}"`)) bad.push(`${file} ${macro}: ${name}`);
      Object.values(v).forEach((x) => walk(x, guard));
    })(body, '');
  }
}
assert.deepEqual(bad, [], `effect commands without has_object:\n${bad.join('\n')}`);
console.log('Effect object guards PASS');

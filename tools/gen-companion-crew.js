'use strict';
// Generator (run once per change of the crew flow): every command of the ground operations that touches
// hoist_crew, pax3 or pilot gets a Companion branch (local crew_on 1) before the mission one (crew_on not 1).
// The mission branch is the original command; tools/unpad.js returns it to the tests. A second run changes nothing.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'mission-src');
const SLOT = { hoist_crew: 13, pax3: 14, pilot: 15 };
const RUNTIME = path.join(root, 'macros', '29-companion-helipad.json');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, j) => fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n');
const files = fs.readdirSync(path.join(root, 'macros')).map((f) => path.join(root, 'macros', f));
const all = Object.assign({}, ...files.map(read));

const calls = (x, s) => { if (Array.isArray(x)) x.forEach((y) => calls(y, s)); else if (x && typeof x === 'object') { if (typeof x.call_macro === 'string') s.add(x.call_macro); Object.values(x).forEach((y) => calls(y, s)); } return s; };
const scope = new Set(); const queue = ['ground ops'];
while (queue.length) { const n = queue.pop(); if (scope.has(n) || !all[n]) continue; scope.add(n); calls(all[n], new Set()).forEach((c) => queue.push(c)); }
const SKIP = /^(crew spawn (launch|wait|failure)|crew (scene|create|walk|pose|face|remove) ?.*|object create log|pad .*|ground ops checkpoint|ground crew runtime trace)$/;

const L = (name) => ({ local: name });
const isCrew = (v) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(SLOT, v);
const ON = { local: 'crew_on' };
const both = (companion, mission) => [ ...(companion.length ? [{ if: ON, eq: 1, then: companion }] : []), { if: ON, ne: 1, then: mission }];
const choose = (companion, mission) => ({ if: ON, eq: 1, then: companion, else: mission });
const isGenerated = (c) => Boolean(c && c.if && JSON.stringify(c.if).includes('"local":"crew_on"'));
// location specs: an object reference to a crew member becomes the tracked location of that crew member
const spec = (p) => {
  if (typeof p === 'string') return isCrew(p) ? `crew_at${SLOT[p]}` : p;
  if (p.closest) return spec(p.closest[0]);
  const out = { ...p };
  if (isCrew(out.object)) out.object = `crew_at${SLOT[out.object]}`;
  delete out.heading;
  return out;
};
const at = (slot, p) => ({ create_location: `crew_pt${slot}`, zones: [{ zone: { location: spec(p) } }] });
// {"closest":[candidates],"to":crew or object}: the Companion instruction of 2026-12-24, the nearest candidate as
// drive_object does it (the first candidate would change the door or the side of the patient).
const point = (s, p) => {
  if (!p || typeof p !== 'object' || !p.closest) return [at(s, p)];
  const own = isCrew(p.to) ? SLOT[p.to] : null;
  const to = own ? `crew_at${own}` : p.to;
  const fresh = own ? [{ create_location: `crew_at${own}`, zones: [{ zone: { location: position(own) } }] }] : [];
  const cand = (i) => `crew_c${s}_${i}`;
  const distance = (i) => ({ location: cand(i), var: 'distance:m', to });
  return [
    ...fresh,
    ...p.closest.map((c, i) => ({ create_location: cand(i), zones: [{ zone: { location: spec(c) } }] })),
    { set: L(`crew${s}_pick`), value: 0 },
    { set: L(`crew${s}_best`), value: distance(0) },
    ...p.closest.slice(1).map((c, i) => ({ if: distance(i + 1), lt: L(`crew${s}_best`), then: [{ set: L(`crew${s}_pick`), value: i + 1 }, { set: L(`crew${s}_best`), value: distance(i + 1) }] })),
    ...p.closest.map((c, i) => ({ if: L(`crew${s}_pick`), eq: i, then: [at(s, c)] })),
  ];
};
const position = (s) => ({ resolve_location: { create_array: [{ var: [`L:HMC_PAD${s}_ALAT`, 'number'] }, { var: [`L:HMC_PAD${s}_ALON`, 'number'] }] } });
const call = (name, params) => (params ? { call_macro: name, params } : { call_macro: name });
const refsCrewObject = (x) => x && typeof x === 'object' && (isCrew(x.object) || Object.values(x).some((v) => v && typeof v === 'object' && refsCrewObject(v)));
const relocate = (x) => { if (Array.isArray(x)) return x.map(relocate); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'object' && isCrew(v) ? `crew_at${SLOT[v]}` : relocate(v)])); };

const READ = { 'VAR 1': 'v1', 'VAR 2': 'v2', 'VELOCITY Z': 'moving', CREATED: 'on', COUPLED: null, 'WP INDEX': null };
const readOf = (slot, node) => {
  if (node.var === 'distance' || node.var === 'distance:m') {
    const out = { location: `crew_at${slot}`, var: node.var };
    if (node.to !== undefined) out.to = isCrew(node.to) ? `crew_at${SLOT[node.to]}` : node.to;
    return out;
  }
  if (!(node.var in READ)) throw new Error('unknown crew read ' + node.var);
  return READ[node.var] ? L(`crew${slot}_${READ[node.var]}`) : 0;
};
// expressions: has_object and object reads
function expr(node, key, dynamic) {
  if (Array.isArray(node)) return node.map((n) => expr(n, key, dynamic));
  if (!node || typeof node !== 'object') return node;
  if (isGenerated(node)) return node;
  const keys = Object.keys(node);
  if (keys.length === 1 && keys[0] === 'has_object') {
    const v = node.has_object;
    if (isCrew(v)) return choose(L(`crew${SLOT[v]}_on`), node);
    if (dynamic && v && typeof v === 'object' && ['actor', 'medic', 'resource'].includes(v.param)) {
      return Object.keys(SLOT).reduceRight((other, actor) => ({ if: { and: [{ require: ON, eq: 1 }, { require: v, eq: actor }] }, eq: 1, then: L(`crew${SLOT[actor]}_on`), else: other }), node);
    }
    return node;
  }
  if (isCrew(node.object) && node.var !== undefined && key !== 'set') return choose(readOf(SLOT[node.object], node), node);
  if (node.var !== undefined && isCrew(node.to)) return choose({ ...node, to: `crew_at${SLOT[node.to]}` }, node);
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, expr(v, k, dynamic)]));
}

// commands: returns the list replacing one command
function command(c) {
  const nameOf = (v) => (typeof v === 'string' ? v : v && v.name);
  if (c.create_object && isCrew(nameOf(c.create_object))) {
    const s = SLOT[c.create_object.name];
    return both([at(s, c.create_object.location || { bearing: 0, dist: 0 }), call(`crew create ${s}`)], [c]);
  }
  if (c.call_macro === 'object create log' && isCrew(c.params.name)) return both([], [c]);
  if (/^crew spawn (launch|wait)$/.test(c.call_macro || '') && isCrew(c.params.crew_name)) return both([], [c]);
  if (c.drive_object && isCrew(c.drive_object.name)) {
    const d = c.drive_object; const s = SLOT[d.name];
    const legs = [].concat(d.to).flatMap((p) => [...point(s, p), call(`crew walk ${s}`, { v1: d.VAR1, spd: d.speed })]);
    return both(legs, [c]);
  }
  if (c.destroy_object && isCrew(c.destroy_object)) return both([call(`crew remove ${SLOT[c.destroy_object]}`)], [c]);
  if (c.move_object && isCrew(c.move_object)) {
    const s = SLOT[c.move_object];
    return both([call(`crew remove ${s}`), at(s, c.to), call(`crew create ${s}`)], [c]);
  }
  if (c.point_object && isCrew(c.point_object)) {
    const s = SLOT[c.point_object];
    // a bare bearing/distance is taken from the crew member who turns
    const to = typeof c.to === 'object' && !c.to.object && !c.to.closest ? { ...c.to, object: `crew_at${s}` } : c.to;
    return both([at(s, to), call(`crew face ${s}`)], [c]);
  }
  if (c.set && c.set.object && isCrew(c.set.object)) {
    const s = SLOT[c.set.object];
    const which = { 'VAR 1': 'v1', 'VAR 2': 'v2' }[c.set.var];
    return both(which ? [{ set: L(`crew${s}_${which}`), value: expr(c.value, 'value') }, call(`crew pose ${s}`)] : [], [c]);
  }
  // another object placed or moved next to a crew member, or a command aimed at one
  if ((c.create_object || c.move_object || c.drive_object || c.create_location) && refsCrewObject(c)) return both([relocate(c)], [c]);
  // another object turns to a crew member: under the Companion it turns to the tracked position of that crew member
  if (c.point_object && isCrew(c.to)) {
    const s = SLOT[c.to];
    return both([{ if: L(`crew${s}_on`), eq: 1, then: [{ point_object: c.point_object, to: `crew_at${s}` }] }], [c]);
  }
  if (c.drive_object && isCrew(c.to)) return both([], [c]);
  return [c];
}

function walk(node, dynamic) {
  if (Array.isArray(node)) {
    const isList = node.length && node.every((n) => n && typeof n === 'object' && !Array.isArray(n));
    return node.flatMap((n) => {
      if (isGenerated(n)) return [n];
      const inner = walk(n, dynamic);
      return isList && inner && typeof inner === 'object' && !inner.require && !inner.zone ? command(inner) : [inner];
    });
  }
  if (!node || typeof node !== 'object') return node;
  if (node.drive_object || node.create_object || isGenerated(node)) return node;
  return Object.fromEntries(Object.entries(node).map(([k, v]) => {
    if (k === 'set' || k === 'params' && node.call_macro === 'object create log') return [k, v];
    return [k, walk(v && typeof v === 'object' && !Array.isArray(v) ? expr(v, k, dynamic) : v, dynamic)];
  }));
}
function top(c, dynamic) { return expr(c, '', dynamic); }

let changed = 0;
for (const f of files) {
  if (f === RUNTIME) continue;
  const j = read(f); let touched = false;
  for (const name of Object.keys(j)) {
    if (!scope.has(name) || SKIP.test(name)) continue;
    const before = JSON.stringify(j[name]);
    if (before.includes('"local":"crew_on"')) continue;
    const dynamic = /^multipatient registry/.test(name);
    j[name] = walk(j[name].map((c) => top(c, dynamic)), dynamic);
    if (JSON.stringify(j[name]) !== before) { touched = true; changed++; }
  }
  if (touched) write(f, j);
}

// runtime macros
const rt = read(RUNTIME);
const set = (n, value) => ({ set: L(n), value });
const L0 = (v) => ({ var: [v, 'number'] });
const send = (s, cmd, extra) => call(`pad send ${s}`, { cmd, kind: 3, ref: 0, brg: 0, dist: 0, lat: 0, lon: 0, flat: 0, flon: 0, hdg: -1, spd: 0, v1: L(`crew${s}_v1`), v2: L(`crew${s}_v2`), end: L(`crew${s}_v1`), wait: 5, ...extra });
const done = (s) => ({ if: L0(`L:HMC_PAD${s}_DONE`), eq: L0(`L:HMC_PAD${s}_SEQ`), then: [], else: [] });
for (const [actor, s] of Object.entries(SLOT)) {
  const ok = done(s);
  ok.then = [set(`crew${s}_on`, 1)];
  ok.else = [call('crew scene abort', { why: `create ${actor} not answered` })];
  const guard = { if: ON, ne: 1, then: [{ return: 0 }] };
  // point_object: the pose command with hdg -2 and the point in lat/lon, the Companion turns the crew member to face it
  rt[`crew face ${s}`] = [guard, { if: L(`crew${s}_on`), eq: 1, then: [send(s, 3, { hdg: -2, lat: { location: `crew_pt${s}`, var: 'lat' }, lon: { location: `crew_pt${s}`, var: 'lon' } })] }];
  rt[`crew create ${s}`] = [guard, send(s, 1, { lat: { location: `crew_pt${s}`, var: 'lat' }, lon: { location: `crew_pt${s}`, var: 'lon' } }), ok];
  // the walk waits itself: DONE, a refusal or the end of the Companion crew (beat stopped) end the wait; only a
  // refused or unanswered create and a stopped beat fall back to the mission (Companion instruction of 2026-12-24)
  const param = (n, value) => ({ set: { param: n }, value });
  const finish = [param('walked', 999)];
  rt[`crew walk ${s}`] = [
    guard,
    set(`crew${s}_moving`, 1),
    set(`crew${s}_v1`, { param: 'v1' }),
    send(s, 2, { lat: { location: `crew_pt${s}`, var: 'lat' }, lon: { location: `crew_pt${s}`, var: 'lon' }, spd: { param: 'spd' }, wait: 0 }),
    param('seq', L0(`L:HMC_PAD${s}_SEQ`)),
    param('walked', 0),
    { while: { param: 'walked' }, lt: 180, do: [
      { sleep: 0.25 },
      param('walked', { add: [{ param: 'walked' }, 0.25] }),
      { if: L0(`L:HMC_PAD${s}_DONE`), eq: { param: 'seq' }, then: finish },
      { if: L0(`L:HMC_PAD${s}_ACK`), eq: { subtract: [0, { param: 'seq' }] }, then: finish },
      { if: ON, ne: 1, then: finish },
    ] },
    set(`crew${s}_moving`, 0),
  ];
  rt[`crew pose ${s}`] = [{ if: L(`crew${s}_on`), eq: 1, then: [send(s, 3, { hdg: L0(`L:HMC_PAD${s}_AHDG`), wait: 2 })] }];
  rt[`crew remove ${s}`] = [{ if: L(`crew${s}_on`), eq: 1, then: [set(`crew${s}_on`, 0), send(s, 4, { wait: 2 })] }];
}
const slots = Object.values(SLOT);
const clear = { set: { var: ['L:HMC_PAD_CLEAR', 'number'] }, value: { add: [L0('L:HMC_PAD_CLEAR'), 1] } };
const reset = [set('crew_on', 0), ...slots.flatMap((s) => [set(`crew${s}_on`, 0), set(`crew${s}_v1`, 0), set(`crew${s}_v2`, 0), set(`crew${s}_moving`, 0)])];
const track = (s) => ({ if: L(`crew${s}_on`), eq: 1, then: [{ create_location: `crew_at${s}`, zones: [{ zone: { location: position(s) } }] }] });
rt['crew scene decide'] = [
  { '#comment': 'User order of 2026-12-24, Companion instructions: once per scene the crew at the accident site is run by the Companion (slot 13 hoist_crew, 14 pax3, 15 pilot) only with L:HMC_CREW_SCENE 1 and a moving L:HMC_CREW_BEAT. The thread keeps the locations crew_at13..15 at the positions the Companion reports.' },
  ...reset,
  { if: L0('L:HMC_CREW_SCENE'), eq: 1, then: [
    set('crew_beat0', L0('L:HMC_CREW_BEAT')), { sleep: 2.5 },
    { if: L0('L:HMC_CREW_BEAT'), ne: L('crew_beat0'), then: [
      set('crew_on', 1),
      { create_thread: { commands: [
        set('crew_stale', 0),
        { while: ON, eq: 1, do: [
          ...slots.map(track),
          set('crew_beat0', L0('L:HMC_CREW_BEAT')),
          { sleep: 1 },
          { if: L0('L:HMC_CREW_BEAT'), eq: L('crew_beat0'), then: [set('crew_stale', { add: [L('crew_stale'), 1] })], else: [set('crew_stale', 0)] },
          { if: L('crew_stale'), gte: 5, then: [call('crew scene abort', { why: 'the Companion crew beat stopped' })] },
        ] },
      ] } },
    ] },
  ] },
  call('ground ops checkpoint', { id: 'crew_companion', detail: { text: 'crew at the scene run by the Companion: {0}', params: [ON] } }),
];
rt['crew scene end'] = [{ if: ON, eq: 1, then: [...slots.map((s) => call(`crew remove ${s}`)), set('crew_on', 0)] }];
rt['crew scene abort'] = [
  { '#comment': 'A refused or unanswered create or walk: the mission creates its own crew where the Companion crew stood, clears the pad and goes on with its own objects (every command has both branches).' },
  { if: ON, eq: 1, then: [
    set('crew_on', 0),
    ...Object.entries(SLOT).flatMap(([actor, s]) => [{ if: L(`crew${s}_on`), eq: 1, then: [
      set(`crew${s}_on`, 0),
      { create_location: `crew_at${s}`, zones: [{ zone: { location: position(s) } }] },
      { create_object: { name: actor, title: '$TITLE Crew', fallback_title: 'Airbus H145 ADAC Crew', location: { bearing: 0, dist: 0, heading: 0, object: `crew_at${s}` } } },
      call('object create log', { name: actor }),
    ] }]),
    clear,
    call('ground ops checkpoint', { id: 'crew_companion_abort', detail: { param: 'why' } }),
  ] },
];
write(RUNTIME, rt);

// decide before the scene, end after it
const hoistFile = path.join(root, 'macros', '09-hoist-ground-ops.json');
const h = read(hoistFile);
const dispatchOf = (x) => Array.isArray(x) && x.some((c) => JSON.stringify(c).includes('"call_macro":"3 crew ground ops"') && c.try);
const insert = (x) => {
  if (Array.isArray(x)) {
    if (dispatchOf(x) && !x.some((c) => c.call_macro === 'crew scene decide')) {
      const i = x.findIndex((c) => c.try && JSON.stringify(c).includes('"call_macro":"3 crew ground ops"'));
      x.splice(i + 1, 0, call('crew scene end'));
      x.splice(i, 0, call('crew scene decide'));
      return true;
    }
    return x.some(insert);
  }
  return Boolean(x) && typeof x === 'object' && Object.values(x).some(insert);
};
const found = insert(h['ground ops']);
write(hoistFile, h); // '4 or 5 crew ground ops' lives in 30-ground-ops-rear-crew.json (module size limit)
console.log('macros changed', changed, 'dispatch hooked', found);

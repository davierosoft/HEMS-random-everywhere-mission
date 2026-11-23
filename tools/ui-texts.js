#!/usr/bin/env node
'use strict';

// Keys of the texts that the mission shows on screen, for the screen language files of the Mission Companion (issue 65 of KeKKERUUU/RandomEverywhereInstaller).
//
//   node tools/ui-texts.js check    verify the artifact against tools/ui-text-keys.json and ui-texts.json (the gate of the workspace tests)
//   node tools/ui-texts.js sync     add the keys of new texts to tools/ui-text-keys.json and rewrite ui-texts.json from everywhere_all.json
//   node tools/ui-texts.js stats    counts by kind and the longest texts
//
// ui-texts.json is the manifest published next to everywhere_all.json in every release: version 1, { mission, updates, fields: [ { key, kind, en, max, paths } ] }.
// `updates` (mission tag/size/SHA-256, train.json hash/size/version) lets the Companion check for updates with one read of this file instead of GitHub API calls (issue 81 of KeKKERUUU/RandomEverywhereInstaller).
// paths are RFC 6901 JSON pointers into everywhere_all.json; the app replaces only the string values still equal to `en`.
// A key names one text of one kind and never changes: a changed English text takes a new key and the old key stays in the registry, unused.
// Texts that are spoken (`speak`, the voice packs), the data records (descriptions, medical lines), names, conditions and every value that is
// compared or stored are not fields: see docs/architecture/UI_TRANSLATION.md.
const crypto = require('node:crypto');
const childProcess = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const artifactFile = path.join(root, 'everywhere_all.json');
const registryFile = path.join(__dirname, 'ui-text-keys.json');
const manifestFile = path.join(root, 'ui-texts.json');
const localsFile = path.join(__dirname, 'ui-text-locals.json');

// Kind `local` (issue 65 follow-up, 2026-11-23): a sentence stored with {"set":{"local":NAME},"value":"English"} and shown later through a widget or a message
// ({0} param or {local:NAME}). tools/ui-text-locals.json lists the NAMEs whose literal values are screen text (include) and the ones that are not (exclude, with a reason).
// A literal that the sources compare with the same local (eq/ne/contains...) is a state marker, not a text: it stays English and is not a field.
// The check fails on a local that looks like screen text and is in neither list.
function loadLocals() {
  const data = JSON.parse(fs.readFileSync(localsFile, 'utf8'));
  return { include: new Set(data.include || []), exclude: new Set(Object.keys(data.exclude || {})) };
}
const COMPARISONS = ['eq', 'ne', 'contains', 'not_contains', 'starts_with', 'ends_with', 'in', 'not_in'];
function comparedLiterals(artifact) {
  const compared = new Map();
  (function walkCompare(value) {
    if (Array.isArray(value)) { value.forEach(walkCompare); return; }
    if (!value || typeof value !== 'object') return;
    const owner = (value.require && value.require.local) || (typeof value.local === 'string' && value.local) || (value.if && value.if.local) || (value.while && value.while.local) || null;
    if (owner) for (const op of COMPARISONS) if (typeof value[op] === 'string' || Array.isArray(value[op])) {
      const set = compared.get(owner) || new Set();
      for (const literal of [].concat(value[op])) if (typeof literal === 'string') set.add(literal);
      compared.set(owner, set);
    }
    for (const child of Object.values(value)) walkCompare(child);
  })(artifact);
  return compared;
}
// a literal that reads like a sentence or a label, not a code token
function looksLikeText(text) {
  const plain = text.replace(PLACEHOLDER_RX, 'X');
  return /[A-Za-z]{2,}[ ,.!:;'()/-]+[A-Za-z]{2,}/.test(plain) || /^[A-Z][a-z]{3,}$/.test(plain);
}

const COMMAND_OWNERS = new Set(['set_dispatch', 'briefing', 'set_modal', 'wait_modal']);
// property -> kind, for the rows of a dispatch page / the briefing and for a modal
const ROW_KINDS = { text: 'text', description: 'text', label: 'text', link: 'link', linkText: 'link', title: 'title' };
const MODAL_KINDS = { text: 'modal', title: 'modal' };
// containers that may sit between the owner command and a text of it (arrays of rows, the buttons of a bar, the options of a modal)
const TRANSPARENT = new Set(['buttonbar', 'options']);

function fail(lines) {
  for (const line of lines) console.error(line);
  process.exit(1);
}

function escapePointer(token) {
  return String(token).replace(/~/g, '~0').replace(/\//g, '~1');
}

const PLACEHOLDER_RX = /\{[^{}]*\}/g;
function translatable(text) {
  const letters = text.replace(PLACEHOLDER_RX, '').replace(/[^A-Za-z]/g, '');
  return letters.length >= 2;
}

function maxLength(kind, english) {
  const length = english.length;
  if (kind === 'button' || kind === 'link' || kind === 'title') return Math.ceil(length * 1.35) + 4;
  return Math.ceil(length * 1.5) + 10;
}

// Texts of the data records that the screen shows (second pass of 2026-11-08, kind data): the dispatch descriptions and objectives, the pathology diagnoses,
// the symptoms and the medical actions, the CARLS messages. Names, ids (they are lookup keys), macro names, vehicle models and every other record field stay out.
const DATA_TEXT_RX = /^\/(accidents\/\d+\/(description\d|general_description|objective)|health[a-z0-9]*\/\d+\/(diagnosis|medical_symptoms|medical_action_\d+)|CARLSmessages\/\d+)$/;
function collectData(data, add) {
  (function walkData(value, tokens) {
    if (typeof value === 'string') {
      if (DATA_TEXT_RX.test('/' + tokens.join('/'))) add('data', value, ['data'].concat(tokens));
    } else if (Array.isArray(value)) value.forEach((item, index) => walkData(item, tokens.concat(String(index))));
    else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) walkData(child, tokens.concat(key));
  })(data, []);
}

// Collect every on-screen string with its pointer. `chain` holds the property names (and '#' for an array index) from the root.
function collect(artifact, extra) {
  const found = [];
  const locals = loadLocals();
  const compared = comparedLiterals(artifact);
  const unclassified = extra || [];
  function add(kind, text, pointerTokens) {
    if (typeof text !== 'string' || !translatable(text)) return;
    found.push({ kind, en: text, pointer: '/' + pointerTokens.map(escapePointer).join('/') });
  }
  function walk(value, tokens, owner, between) {
    if (Array.isArray(value)) {
      value.forEach((item, index) => walk(item, tokens.concat(String(index)), owner, between));
      return;
    }
    if (!value || typeof value !== 'object') return;
    // the interface language code of the mission (issue 114): {"set":{"local":"ui_language"},"value":"EN"}; the screen language files give DE, FR, IT
    if (value.set && value.set.local === 'ui_language' && typeof value.value === 'string') add('lang', value.value, tokens.concat('value'));
    if (value.set && typeof value.set.local === 'string' && value.set.local !== 'ui_language') {
      const name = value.set.local;
      // a plain literal, or a formatted text: {"text":"...{0}...","params":[...]}
      const holder = typeof value.value === 'string' ? { text: value.value, tokens: tokens.concat('value') }
        : value.value && typeof value.value === 'object' && typeof value.value.text === 'string' ? { text: value.value.text, tokens: tokens.concat('value', 'text') } : null;
      if (holder) {
        const isCompared = (compared.get(name) || new Set()).has(holder.text);
        if (locals.include.has(name)) { if (!isCompared) add('local', holder.text, holder.tokens); }
        else if (!locals.exclude.has(name) && !isCompared && looksLikeText(holder.text) && /s/.test(holder.text) && !/^[a-z0-9_]+$/.test(holder.text)) unclassified.push(name);
      }
    }
    for (const [key, child] of Object.entries(value)) {
      if (key === '#comment') continue;
      const next = tokens.concat(key);
      if (key === 'set_message') {
        if (typeof child === 'string') add('set_message', child, next);
        else if (child && typeof child === 'object' && typeof child.text === 'string') add('set_message', child.text, next.concat('text'));
        continue;
      }
      if (key === 'set_objective_title') {
        if (typeof child === 'string') add('title', child, next);
        continue;
      }
      if (typeof child === 'string') {
        if (owner && !between.some((b) => !TRANSPARENT.has(b))) {
          const rowKinds = owner === 'set_modal' || owner === 'wait_modal' ? MODAL_KINDS : ROW_KINDS;
          let kind = rowKinds[key];
          if (kind === 'title' && between.includes('buttonbar')) kind = 'button';
          if (kind) add(kind, child, next);
        }
        continue;
      }
      if (child && typeof child === 'object') {
        if (COMMAND_OWNERS.has(key)) walk(child, next, key, []);
        else if (owner && TRANSPARENT.has(key)) walk(child, next, owner, between.concat(key));
        else walk(child, next, null, []);
      }
    }
  }
  // the root briefing is the same kind of row list as a set_dispatch command
  walk(artifact.briefing, ['briefing'], 'briefing', []);
  const { briefing, ...rest } = artifact;
  walk(rest, [], null, []);
  collectData(artifact.data, add);
  found.unclassified = [...new Set(unclassified)];
  return found;
}

function loadRegistry() {
  if (!fs.existsSync(registryFile)) return { version: 1, keys: [] };
  const registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
  const seen = new Set();
  for (const [key, kind, en] of registry.keys) {
    if (seen.has(key)) fail([`Repeated key in ${path.basename(registryFile)}: ${key}`]);
    seen.add(key);
    if (typeof kind !== 'string' || typeof en !== 'string') fail([`Bad registry row for ${key}`]);
  }
  return registry;
}

function keyNumber(key) {
  return Number(key.slice(3));
}

function build(artifact, registry, allowNew) {
  const index = new Map(registry.keys.map(([key, kind, en]) => [`${kind}\u0000${en}`, key]));
  let next = registry.keys.reduce((max, [key]) => Math.max(max, keyNumber(key)), 0) + 1;
  const created = [];
  const byKey = new Map();
  const unkeyed = [];
  const collected = collect(artifact);
  for (const item of collected) {
    const id = `${item.kind}\u0000${item.en}`;
    let key = index.get(id);
    if (!key) {
      if (!allowNew) { unkeyed.push(item); continue; }
      key = 'UI.' + String(next++).padStart(4, '0');
      index.set(id, key);
      created.push([key, item.kind, item.en]);
    }
    const field = byKey.get(key) || { key, kind: item.kind, en: item.en, max: maxLength(item.kind, item.en), paths: [] };
    field.paths.push(item.pointer);
    byKey.set(key, field);
  }
  const fields = [...byKey.values()].sort((a, b) => keyNumber(a.key) - keyNumber(b.key));
  return { fields, created, unkeyed, unclassified: collected.unclassified };
}

function missionBuild(artifact) {
  const match = /0\.997 \d+(?:\.\d+)?/.exec(artifact.title || '');
  return match ? match[0] : '';
}

// What is published, for the Mission Companion: it reads this one file from the repository (raw.githubusercontent.com, not limited like the GitHub API)
// instead of asking the releases and commits API for each part. Everything here is computed from the files of this repository.
//   mission  tag, size and SHA-256 of everywhere_all.json: the release asset of that build is downloaded from the tag and checked against them
//   train    git blob hash, size and SCRIPT_BUILD version of train.json: the Companion offers it when the hash differs and verifies what it downloads
const trainFile = path.join(root, 'train.json');

function gitBlobSha(bytes) {
  return crypto.createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes])).digest('hex');
}

function trainVersion(bytes) {
  const match = /"local"\s*:\s*"SCRIPT_BUILD"\s*\}\s*,\s*"value"\s*:\s*(\d{4,9})/.exec(bytes.toString('utf8'));
  return match ? `${Math.floor(Number(match[1]) / 1000)}.${Number(match[1]) % 1000}` : '';
}

function updatesBlock(artifactBytes, artifact) {
  const build = missionBuild(artifact);
  const updates = { mission: build ? { tag: `v${build.replace(' ', '-')}`, size: artifactBytes.length, sha256: crypto.createHash('sha256').update(artifactBytes).digest('hex') } : null };
  if (fs.existsSync(trainFile)) {
    const bytes = fs.readFileSync(trainFile);
    updates.train = { blobSha: gitBlobSha(bytes), size: bytes.length, version: trainVersion(bytes) };
  }
  updates.languages = languagesBlock(missionBuild(artifact));
  updates.voicepacks = voicepacksBlock();
  updates.basepack = basepackBlock();
  return updates;
}

// Text of a published file as the Companion hashes it: UTF-8 without byte order mark, LF line ends (issues 56 and 95).
function textBytes(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  return Buffer.from(text, 'utf8');
}

function languagesBlock(build) {
  const dir = path.join(root, 'uitexts');
  const block = {};
  if (!fs.existsSync(dir)) return block;
  for (const name of fs.readdirSync(dir).sort()) {
    const code = /^([A-Z]{2})\.json$/.exec(name);
    if (!code) continue;
    const bytes = textBytes(path.join(dir, name));
    const data = JSON.parse(bytes.toString('utf8'));
    block[code[1]] = { file: `uitexts/${name}`, size: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), keys: Object.keys(data.texts || {}).length, version: build };
  }
  return block;
}

function voicepacksBlock() {
  const dir = path.join(root, 'voicepacks');
  const block = {};
  for (const name of fs.readdirSync(dir).sort()) {
    const code = /^([A-Z]{2})\.xml$/.exec(name);
    if (!code) continue;
    const bytes = textBytes(path.join(dir, name));
    const head = /<voicepack\b[^>]*>/.exec(bytes.toString('utf8'))[0];
    const entry = { file: `voicepacks/${name}`, size: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), version: Number((/\bversion="(\d+)"/.exec(head) || [])[1]) };
    const basever = /\bbasever="(\d+)"/.exec(head);
    if (basever) entry.basever = Number(basever[1]);
    block[code[1]] = entry;
  }
  return block;
}

// Git tree hash of basepack/ and its files (without layout.json and hpgmission/), computed from the working files so the block is right before the commit.
function basepackBlock() {
  const base = path.join(root, 'basepack');
  const files = [];
  const treeHash = (dir, rel) => {
    const entries = [];
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      const relPath = rel ? `${rel}/${name}` : name;
      if (fs.statSync(full).isDirectory()) entries.push({ name, sortName: name + '/', mode: '40000', sha: treeHash(full, relPath) });
      else {
        const data = fs.readFileSync(full);
        const sha = childProcess.execFileSync('git', ['hash-object', '--path', `basepack/${relPath}`, '--stdin'], { cwd: root, input: data }).toString().trim();
        entries.push({ name, sortName: name, mode: '100644', sha });
        if (relPath !== 'layout.json' && !relPath.startsWith('hpgmission/')) files.push({ path: relPath, size: data.length, sha });
      }
    }
    entries.sort((a, b) => (a.sortName < b.sortName ? -1 : a.sortName > b.sortName ? 1 : 0));
    const body = Buffer.concat(entries.map((e) => Buffer.concat([Buffer.from(`${e.mode} ${e.name}\0`), Buffer.from(e.sha, 'hex')])));
    return crypto.createHash('sha1').update(Buffer.concat([Buffer.from(`tree ${body.length}\0`), body])).digest('hex');
  };
  const tree = treeHash(base, '');
  files.sort((a, b) => (a.path < b.path ? -1 : 1));
  return { tree, files };
}

function manifestText(artifact, fields, artifactBytes) {
  const lines = fields.map((f) => `    ${JSON.stringify(f)}`);
  const updates = updatesBlock(artifactBytes, artifact);
  return `{\n  "version": 1,\n  "mission": ${JSON.stringify(missionBuild(artifact))},\n  "updates": ${JSON.stringify(updates)},\n  "fields": [\n${lines.join(',\n')}\n  ]\n}\n`;
}

function registryText(registry) {
  const lines = registry.keys.map((row) => `    ${JSON.stringify(row)}`);
  return `{\n  "version": 1,\n  "keys": [\n${lines.join(',\n')}\n  ]\n}\n`;
}

function resolvePointer(artifact, pointer) {
  let value = artifact;
  for (const token of pointer.split('/').slice(1)) {
    const key = token.replace(/~1/g, '/').replace(/~0/g, '~');
    if (value === null || typeof value !== 'object' || !(key in value)) return undefined;
    value = value[key];
  }
  return value;
}

function validate(artifact, fields) {
  const problems = [];
  for (const field of fields) {
    if (!/^[\x20-\x7e]+$/.test(field.en)) problems.push(`${field.key}: the English text is not ASCII`);
    for (const pointer of field.paths) {
      if (resolvePointer(artifact, pointer) !== field.en) problems.push(`${field.key}: ${pointer} does not hold the English text`);
    }
  }
  return problems;
}

function languageProblems(fields) {
  const problems = [];
  const dir = path.join(root, 'uitexts');
  if (!fs.existsSync(dir)) return ['uitexts/ is missing: the screen language files travel with the release (issue 56)'];
  for (const name of fs.readdirSync(dir).sort()) {
    const code = /^([A-Z]{2}).json$/.exec(name);
    if (!code) continue;
    const data = JSON.parse(textBytes(path.join(dir, name)).toString('utf8'));
    if (data.language !== code[1]) problems.push(`${name}: the language field is not ${code[1]}`);
    const texts = data.texts || {};
    const found = { missing: 0, over: 0, wide: 0, holders: 0 };
    for (const f of fields) {
      const t = texts[f.key];
      if (typeof t !== 'string') { found.missing++; continue; }
      if (f.max && t.length > f.max) found.over++;
      if (/[^\x00-\xff]/.test(t)) found.wide++;
      const holders = (x) => (x.match(/\{(?:\d+|local:[^{}]+)(?::[^}]*)?\}/g) || []).sort().join(',');
      if (holders(t) !== holders(f.en)) found.holders++;
    }
    for (const [what, n] of Object.entries(found)) if (n) problems.push(`${name}: ${n} keys ${what === 'missing' ? 'missing' : what === 'over' ? 'over max' : what === 'wide' ? 'with a character above U+00FF' : 'with changed {n} placeholders'}`);
  }
  return problems;
}

function main() {
  const command = process.argv[2] || 'check';
  if (!['check', 'sync', 'stats'].includes(command)) fail(['usage: node tools/ui-texts.js [check|sync|stats]']);
  const artifactBytes = fs.readFileSync(artifactFile);
  const artifact = JSON.parse(artifactBytes.toString('utf8'));
  const registry = loadRegistry();
  if (command === 'stats') {
    const { fields } = build(artifact, registry, true);
    const kinds = {};
    for (const f of fields) kinds[f.kind] = (kinds[f.kind] || 0) + 1;
    console.log(JSON.stringify({ fields: fields.length, occurrences: fields.reduce((n, f) => n + f.paths.length, 0), kinds }, null, 1));
    return;
  }
  if (command === 'sync') {
    const { fields, created } = build(artifact, registry, true);
    const problems = validate(artifact, fields);
    if (problems.length) fail(problems.slice(0, 20));
    registry.keys.push(...created);
    fs.writeFileSync(registryFile, registryText(registry));
    fs.writeFileSync(manifestFile, manifestText(artifact, fields, artifactBytes));
    console.log(`UI texts synced: ${fields.length} texts, ${fields.reduce((n, f) => n + f.paths.length, 0)} places, ${created.length} new keys, mission ${missionBuild(artifact)}.`);
    return;
  }
  const { fields, unkeyed, unclassified } = build(artifact, registry, false);
  const problems = [];
  if (unclassified.length) problems.push(`Locals that look like screen text and are in neither list of tools/ui-text-locals.json: ${unclassified.join(', ')}`);
  for (const item of unkeyed.slice(0, 15)) problems.push(`Screen text without a key (${item.kind}): ${item.en}`);
  if (unkeyed.length > 15) problems.push(`... and ${unkeyed.length - 15} more screen texts without a key`);
  problems.push(...validate(artifact, fields));
  problems.push(...languageProblems(fields));
  const expected = manifestText(artifact, fields, artifactBytes);
  const actual = fs.existsSync(manifestFile) ? fs.readFileSync(manifestFile, 'utf8') : '';
  if (!problems.length && actual !== expected) problems.push('ui-texts.json is out of date: run node tools/ui-texts.js sync');
  if (problems.length) fail(['UI texts FAIL:', ...problems.slice(0, 25)]);
  console.log(`UI texts PASS: ${fields.length} keyed texts, ${fields.reduce((n, f) => n + f.paths.length, 0)} places, manifest current.`);
}

main();

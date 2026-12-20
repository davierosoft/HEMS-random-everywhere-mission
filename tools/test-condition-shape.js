#!/usr/bin/env node
'use strict';
// The comparison of an and/or condition stands beside "if"/"require", not inside it: {"if":{"and":[...]},"eq":1}.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const OPS = ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'];
const found = [];
const walk = (node, where) => {
  if (Array.isArray(node)) node.forEach((child) => walk(child, where));
  else if (node && typeof node === 'object') {
    for (const key of ['if', 'require', 'while', 'wait_for']) {
      const c = node[key];
      if (c && typeof c === 'object' && (c.and || c.or) && OPS.some((op) => op in c)) found.push(`${where} (${key})`);
    }
    Object.values(node).forEach((value) => walk(value, where));
  }
};
for (const dir of ['macros', 'threads', 'data', 'root', 'objectives']) {
  const full = path.join(__dirname, '..', 'mission-src', dir);
  if (!fs.existsSync(full)) continue;
  for (const file of fs.readdirSync(full).filter((f) => f.endsWith('.json'))) {
    const json = JSON.parse(fs.readFileSync(path.join(full, file), 'utf8'));
    for (const [name, body] of Object.entries(json)) walk(body, `${file}:${name}`);
  }
}
assert.deepEqual(found, [], 'comparison inside an and/or condition');
console.log('Condition shape PASS');

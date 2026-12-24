'use strict';
// Removes the Companion helipad branches (docs/architecture/COMPANION_HELIPAD.md) and returns the commands the
// mission runs with its own objects (and without the object creation log rows), so the ground choreography tests keep reading them.
const isOn = (value) => Boolean(value) && typeof value === 'object' && value.local === 'pad_on';

function unpad(node) {
  if (Array.isArray(node)) {
    const out = [];
    for (const item of node) {
      if (item && typeof item === 'object' && (item.call_macro === 'pad begin' || item.call_macro === 'pad reset' || item.call_macro === 'object create log')) continue;
      if (item && isOn(item.if) && item.eq === 1 && Array.isArray(item.then) && Array.isArray(item.else)) out.push(...unpad(item.else));
      else if (item && isOn(item.if) && item.ne === 1 && Array.isArray(item.then) && !item.else) out.push(...unpad(item.then));
      else out.push(unpad(item));
    }
    return out;
  }
  if (!node || typeof node !== 'object') return node;
  if (isOn(node.if) && node.eq === 1 && node.else && !Array.isArray(node.else) && node.then !== undefined) return unpad(node.else);
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, unpad(value)]));
}

module.exports = { unpad };

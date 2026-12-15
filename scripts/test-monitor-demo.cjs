// Run from the repository root: node --test scripts/test-monitor-demo.cjs
const assert = require('node:assert/strict');
const test = require('node:test');
const model = require('../docs/assets/balmy-demo-model');

test('gamma matches Balmy min, middle and max under round trips', () => {
  for (const [position, gamma] of [[-120,.6],[-60,.8],[0,1],[60,1.6],[120,2.2]]) {
    assert.equal(model.gammaFromPosition(position), gamma);
    assert.equal(model.positionFromGamma(gamma), position);
  }
  for (let position = -120; position <= 120; position++) {
    const gamma = model.gammaFromPosition(position);
    assert.equal(model.gammaFromPosition(model.positionFromGamma(gamma)), gamma);
  }
});

test('one display keeps its controls while saturation is shared', () => {
  const profile = model.createStarterProfiles()[0];
  model.update(profile, [1], {gamma:1.55,temp:40,r:-28,bits:3,sat:25});
  assert.deepEqual(model.readDisplay(profile, 1),
    {gamma:1.55,temp:40,r:-28,g:0,b:0,bits:3,sat:25});
  for (const index of [0,2]) {
    assert.deepEqual(model.readDisplay(profile, index), {...model.neutral(), sat:25});
  }
});

test('mixed values collapse when expressly applied to all displays', () => {
  const profile = model.createStarterProfiles()[0];
  model.update(profile, [0], {gamma:1.6,bits:4,sat:19});
  assert.deepEqual([...model.readSelection(profile, model.indices).mixed], ['gamma','bits']);
  assert.equal(model.readSelection(profile, model.indices).values.gamma, 1.2);
  model.update(profile, model.indices, {gamma:1.1,bits:6});
  assert.equal(model.readSelection(profile, model.indices).mixed.size, 0);
  assert.equal(model.readDisplay(profile,1).gamma, 1.1);
  assert.equal(model.readDisplay(profile,1).sat, 19);
});

test('precision is limited to 2–8 bits and applied after color', () => {
  assert.deepEqual(model.precisions, [8,7,6,5,4,3,2]);
  assert.equal(model.precisionTable(8), '');
  const levels = model.precisionTable(2).split(' ');
  assert.equal(levels.length, 256);
  assert.equal(new Set(levels).size, 4);
  assert.equal(Number(levels[0]), 0);
  assert.equal(Number(levels.at(-1)), 1);
  const profile = model.createStarterProfiles()[0];
  model.update(profile, [0], {bits:10});
  assert.equal(model.readDisplay(profile,0).bits, 8);
});

test('starter presets are localized and copies do not share display state', () => {
  const profiles = model.createStarterProfiles();
  assert.equal(profiles.length, 5);
  assert.equal(model.profileName(profiles[0], false), 'Обычный');
  assert.equal(model.profileName(profiles[1], true), 'Warm evening');
  assert.equal(model.readDisplay(profiles[1], 2).temp, 60);
  assert.ok(profiles.every(p=>p.hotkey===null));
  const copy = model.cloneProfile(profiles[0], 'My copy');
  model.update(copy, [0], {gamma:1.6,sat:15});
  assert.equal(model.profileName(copy,true), 'My copy');
  assert.equal(model.readDisplay(profiles[0],0).gamma, 1);
  assert.equal(model.readDisplay(profiles[0],0).sat, 0);
});

test('three display bounds preserve the mixed-resolution native arrangement', () => {
  const [primary, left, right] = model.displayLayout;
  assert.ok(left.left < primary.left && primary.left < right.left);
  assert.ok(primary.w > right.w && right.w > left.w);
  assert.ok(primary.top < right.top && right.top < left.top);
  assert.equal(primary.h, 100);
  assert.equal(left.h, 50);
  assert.ok(Math.abs(left.top + left.h / 2 - 50) < .001);
  assert.ok(Math.abs(right.top + right.h / 2 - 50) < .001);
  assert.equal(Math.round(model.displayAspect * 100), 385);
});

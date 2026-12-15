/* Browser-only model. Display controls never access Windows hardware. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.BalmyDemoModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const displayNames = [['Дисплей 1', 'Display 1'], ['Дисплей 2', 'Display 2'], ['Дисплей 3', 'Display 3']];
  /* Virtual landscape displays at the bounds used by the Balmy topology preview. */
  const displayBounds = [
    {x: 0, y: 0, width: 3840, height: 2160},
    {x: -1920, y: 540, width: 1920, height: 1080},
    {x: 3840, y: 360, width: 2560, height: 1440},
  ];
  const minX = Math.min(...displayBounds.map(p => p.x));
  const minY = Math.min(...displayBounds.map(p => p.y));
  const spanX = Math.max(...displayBounds.map(p => p.x + p.width)) - minX;
  const spanY = Math.max(...displayBounds.map(p => p.y + p.height)) - minY;
  const displayLayout = displayBounds.map(p => ({
    ...p, left: (p.x - minX) / spanX * 100, top: (p.y - minY) / spanY * 100,
    w: p.width / spanX * 100, h: p.height / spanY * 100,
  }));
  const displayAspect = spanX / spanY;
  const precisions = [8, 7, 6, 5, 4, 3, 2];
  const neutral = () => ({gamma: 1, temp: 0, sat: 0, r: 0, g: 0, b: 0, bits: 8});
  const fields = Object.keys(neutral()).filter(key => key !== 'sat');
  const indices = displayNames.map((_, i) => i);
  const localNames = [
    ['Обычный', 'Neutral', 1, 0],
    ['Тёплый вечер', 'Warm evening', .95, 60],
    ['Приглушённый', 'Dimmed', .85, 0],
    ['Игровой', 'Gaming', 1.2, 0],
    ['Яркий', 'Bright', 1.3, -10],
  ];
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const twoDecimals = x => Math.round(x * 100) / 100;
  const gammaFromPosition = position => {
    const p = clamp(position, -120, 120);
    return twoDecimals(1 + p / (p >= 0 ? 100 : 300));
  };
  const positionFromGamma = gamma => Math.round((clamp(gamma, .6, 2.2) - 1) * (gamma >= 1 ? 100 : 300));
  function createProfile(name, initial = {}, localizedNames = null) {
    const {sat, ...values} = {...neutral(), ...initial};
    return {name, localizedNames, hotkey: null, sat, monitors: indices.map(() => ({...values}))};
  }
  function createStarterProfiles() {
    return localNames.map(([ru, en, gamma, temp]) =>
      createProfile('', {gamma, temp}, [ru, en]));
  }
  function profileName(profile, en) {
    return profile.localizedNames?.[Number(en)] ?? profile.name;
  }
  function cloneProfile(profile, name) {
    return {...profile, name, localizedNames: null, hotkey: null, monitors: profile.monitors.map(values => ({...values}))};
  }
  function readDisplay(profile, index) {
    return {...profile.monitors[index], sat: profile.sat};
  }
  function readSelection(profile, selection) {
    const first = profile.monitors[selection[0]];
    const values = {...first, sat: profile.sat};
    const mixed = new Set();
    for (const key of fields) {
      const current = selection.map(index => profile.monitors[index][key]);
      if (current.some(value => value !== first[key])) {
        mixed.add(key);
        if (key !== 'bits') {
          const average = current.reduce((sum, value) => sum + value, 0) / current.length;
          values[key] = key === 'gamma' ? twoDecimals(average) : Math.round(average);
        }
      }
    }
    return {values, mixed};
  }
  function update(profile, selection, changes) {
    if ('sat' in changes) profile.sat = changes.sat;
    for (const key of fields) {
      if (!(key in changes) || (key === 'bits' && !precisions.includes(changes.bits))) continue;
      for (const index of selection) profile.monitors[index][key] = changes[key];
    }
  }
  const lookup = new Map(precisions.slice(1).map(bits => {
    const levels = 2 ** bits - 1;
    return [bits, Array.from({length: 256}, (_, i) =>
      (Math.round(i * levels / 255) / levels).toFixed(5)).join(' ')];
  }));
  function precisionTable(bits) {
    return lookup.get(bits) ?? '';
  }
  return {displayNames, displayLayout, displayAspect, indices, precisions, neutral, gammaFromPosition, positionFromGamma,
    createProfile, createStarterProfiles, profileName, cloneProfile, readDisplay, readSelection, update, precisionTable};
});

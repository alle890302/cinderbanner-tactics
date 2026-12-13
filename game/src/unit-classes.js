// The five banner classes and three enemy kinds: stats, silhouettes, abilities.
// Range is Manhattan distance; Archer cannot counter at range 1, Mage splashes a cross.
(function (CB) {
  'use strict';
  CB.CLASSES = {
    lancer: { name: 'Lancer', side: 'player', hp: 26, atk: 8, move: 4, minR: 1, maxR: 1, speed: 6,
      color: '#2e86ab', icon: 'L', ability: 'Counter +2 damage when struck in melee.' },
    archer: { name: 'Archer', side: 'player', hp: 20, atk: 7, move: 3, minR: 2, maxR: 3, speed: 7,
      color: '#4d9e57', icon: 'A', ability: 'Range 2-3 (4 from a hill). No counter at range 1.' },
    warden: { name: 'Warden', side: 'player', hp: 30, atk: 6, move: 3, minR: 1, maxR: 1, speed: 3,
      color: '#7a6fd0', icon: 'W', ability: 'Shield action: give an adjacent ally +6 shield.' },
    mage: { name: 'Pyre Mage', side: 'player', hp: 18, atk: 9, move: 3, minR: 2, maxR: 2, speed: 5,
      color: '#e07b2a', icon: 'M', ability: 'Range 2. Hit splashes 3 to foes beside the target.' },
    scout: { name: 'Scout', side: 'player', hp: 20, atk: 6, move: 6, minR: 1, maxR: 1, speed: 9,
      color: '#c9a227', icon: 'S', ability: 'Move 6. +15% hit when attacking from forest.' },
    brute: { name: 'Brute', side: 'enemy', hp: 26, atk: 8, move: 3, minR: 1, maxR: 1, speed: 2,
      color: '#a83232', icon: 'B', ability: 'Slow wall of meat. Hits like a gate.' },
    hexer: { name: 'Hexer', side: 'enemy', hp: 17, atk: 7, move: 3, minR: 2, maxR: 2, speed: 4,
      color: '#8e3a6e', icon: 'X', ability: 'Range 2 curse bolts. Fragile up close.' },
    runner: { name: 'Runner', side: 'enemy', hp: 17, atk: 6, move: 5, minR: 1, maxR: 1, speed: 8,
      color: '#c2512f', icon: 'R', ability: 'Move 5. Hunts your weakest unit.' }
  };
  let nextId = 1;
  CB.makeUnit = function (cls, x, y) {
    const c = CB.CLASSES[cls];
    return {
      id: nextId++, cls, side: c.side, name: c.name, x, y,
      hp: c.hp, maxHp: c.hp, shield: 0, charged: false,
      hasMoved: false, hasActed: false, flash: 0, dealt: 0, px: null, py: null
    };
  };
  CB.resetUnitIds = function () { nextId = 1; };
  CB.unitAt = function (G, x, y) {
    return G.units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
  };
  CB.alive = (G, side) => G.units.filter(u => u.hp > 0 && (!side || u.side === side));
})(window.CB);

// Terrain rules and the three campaign maps.
// Legend: . plain   F forest (+2 def, move cost 2)   H hill (+2 dmg, +1 archer range)
//         W water (impassable)   E ember (burn 2 at turn end, next hit +3)
(function (CB) {
  'use strict';
  CB.TERRAIN = {
    '.': { name: 'Plain', moveCost: 1, def: 0, note: 'open ground' },
    F: { name: 'Forest', moveCost: 2, def: 2, note: '+2 DEF, -10% to be hit, costs 2 move' },
    H: { name: 'Hill', moveCost: 1, def: 0, note: '+2 damage, Archer +1 range' },
    W: { name: 'Water', moveCost: Infinity, def: 0, note: 'impassable' },
    E: { name: 'Ember', moveCost: 1, def: 0, note: 'end turn here: burn 2, next hit +3' }
  };
  CB.MAPS = [
    {
      name: 'Ashen Ford', sub: 'Cross the ford. Hold the ember bank.',
      rows: [
        '..F..WW..F',
        '.F...WW.H.',
        '...F.WW...',
        'H....EE.F.',
        '..F..EE...',
        '....WW..F.',
        '.H..WW.F..',
        '..F.WW...H'
      ],
      players: [['lancer', 1, 3], ['archer', 0, 2], ['warden', 1, 4], ['mage', 0, 5], ['scout', 2, 6]],
      enemies: [['brute', 8, 3], ['hexer', 9, 2], ['runner', 7, 5], ['brute', 8, 6], ['runner', 7, 1], ['hexer', 9, 5]]
    },
    {
      name: 'Ember Hollow', sub: 'The hollow burns in the middle. Bait them onto it.',
      rows: [
        '.F..HH..F.',
        '..F....F..',
        'H..FEEF..H',
        '...EEEE...',
        '.F.EEEE.F.',
        '..F....F..',
        '.H..WW..H.',
        '..F.WW.F..'
      ],
      players: [['lancer', 1, 3], ['archer', 0, 1], ['warden', 1, 4], ['mage', 0, 6], ['scout', 2, 2]],
      enemies: [['brute', 8, 3], ['brute', 8, 4], ['hexer', 9, 1], ['hexer', 9, 6], ['runner', 7, 2], ['runner', 7, 5]]
    },
    {
      name: 'The Cinder Throne', sub: 'Two brutes guard the throne steps.',
      rows: [
        'F..HHHH..F',
        '..F....F..',
        '.W..EE..W.',
        '.W.FEEF.W.',
        '...F..F...',
        'H...WW...H',
        '.F..WW..F.',
        '..F....F..'
      ],
      players: [['lancer', 1, 4], ['archer', 0, 6], ['warden', 2, 5], ['mage', 0, 4], ['scout', 1, 7]],
      enemies: [['brute', 5, 1], ['brute', 4, 1], ['hexer', 9, 2], ['hexer', 0, 1], ['runner', 8, 5], ['runner', 7, 6]]
    }
  ];
  CB.terrainAt = function (G, x, y) {
    if (!CB.inBoard(x, y)) return 'W';
    return CB.MAPS[G.mapIdx].rows[y][x];
  };
})(window.CB);

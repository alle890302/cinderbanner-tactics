// Deterministic screenshot scenes (?shot=cover|enemy|codex|victory&seed=1).
// Each scene is a real game state built through the game's own functions:
// units placed mid-battle, selection + range overlays computed, preview open.
(function (CB) {
  'use strict';
  function place(G, cls, side, x, y, hp, extra) {
    const u = G.units.find(v => v.cls === cls && v.side === side && !v._placed);
    u._placed = true;
    u.x = x; u.y = y; if (hp !== undefined) u.hp = hp;
    Object.assign(u, extra || {});
    return u;
  }
  function midBattle(G) {
    CB.startMap(0, true);
    G.phase = 'player'; G.turn = 3; G.frozen = true;
    G.units.forEach(u => { u._placed = false; });
    // Banner: Archer on the west hill (range 4), shielded Lancer, Warden in
    // forest, Pyre Mage ember-charged, Scout forward.
    const archer = place(G, 'archer', 'player', 0, 3, 15);
    place(G, 'lancer', 'player', 2, 3, 19, { shield: 6 });
    place(G, 'warden', 'player', 2, 4, 26);
    place(G, 'mage', 'player', 5, 4, 12, { charged: true });
    place(G, 'scout', 'player', 3, 5, 17);
    // Foe: a wounded Brute in Archer range, Hexer + Runner closing, one fallen.
    const brute = place(G, 'brute', 'enemy', 3, 3, 21);
    place(G, 'hexer', 'enemy', 7, 3, 17);
    place(G, 'runner', 'enemy', 6, 5, 13);
    place(G, 'brute', 'enemy', 8, 5, 26);
    place(G, 'runner', 'enemy', 7, 6, 19);
    place(G, 'hexer', 'enemy', 9, 2, 0);
    G.stats = { dealt: 34, taken: 21 };
    G.units.forEach(u => { u.dealt = u.cls === 'mage' ? 14 : u.cls === 'archer' ? 11 : 5; });
    G.log = [
      'Turn 2: Pyre Mage ends on ember: burn 2, next hit +3.',
      'Warden shields Lancer (+6).',
      'Hexer hits Scout for 6 (17 HP left).',
      'Archer hits Runner for 7 (13 HP left).',
      '\u2014 Turn 3: your move \u2014',
      'Archer on the hill: range 4. Brute in sights\u2026'
    ];
    return { archer, brute };
  }
  CB.applyShot = function (G, name) {
    if (name === 'codex') {
      CB.startMap(0, true);
      G.phase = 'codex'; G.frozen = true;
      return;
    }
    if (name === 'cover') {
      const { archer, brute } = midBattle(G);
      CB.selectUnit(archer);
      G.hover = { x: brute.x, y: brute.y };
      G.cursor = { x: brute.x, y: brute.y };
      G.hoverUnit = brute;
      CB.refreshPreview();
      return;
    }
    if (name === 'enemy') {
      const { brute } = midBattle(G);
      G.phase = 'enemy';
      G.selected = null; G.reach = null;
      const hexer = G.units.find(u => u.cls === 'hexer' && u.hp > 0);
      G.activeEnemy = hexer;
      // The Mage's cross blast from moments ago still hangs over the Brute,
      // a Runner just dodged, and the Hexer is mid-activation.
      G.aoeTiles = [{ x: brute.x, y: brute.y }, ...CB.crossTiles(brute.x, brute.y)];
      const runner = G.units.find(u => u.cls === 'runner' && u.hp > 0);
      const c1 = CB.tileCenter(brute.x, brute.y);
      G.floaters = [
        { x: c1.x, y: c1.y - 44, text: '-9', color: '#ffd166', ttl: 2, big: true },
        { x: c1.x + 64, y: c1.y - 40, text: '-3 splash', color: '#ffb26b', ttl: 2 },
        { x: CB.tileCenter(runner.x, runner.y).x, y: CB.tileCenter(runner.x, runner.y).y - 44,
          text: 'MISS', color: '#ffffff', ttl: 2, big: true }
      ];
      G.log = [
        'Pyre Mage hits Brute for 9 (ember-charged).',
        'Pyre splash scorches the tile beside the Brute.',
        'Archer missed Runner (forest cover, 75% to hit).',
        '\u2014 Enemy phase, turn 3 \u2014',
        'Runner advances onto the east bank.',
        'Hexer is casting at the Scout\u2026'
      ];
      return;
    }
    if (name === 'victory') {
      CB.startMap(2, true);
      G.frozen = true; G.turn = 6;
      G.units.forEach(u => { u._placed = false; });
      place(G, 'lancer', 'player', 4, 2, 14, { shield: 3 });
      place(G, 'archer', 'player', 2, 3, 15);
      place(G, 'warden', 'player', 5, 3, 22);
      place(G, 'mage', 'player', 4, 4, 9, { charged: true });
      place(G, 'scout', 'player', 6, 4, 0);
      G.units.filter(u => u.side === 'enemy').forEach(u => { u.hp = 0; });
      G.stats = { dealt: 118, taken: 63 };
      G.units.forEach(u => { u.dealt = u.cls === 'mage' ? 41 : u.cls === 'lancer' ? 33 : u.cls === 'archer' ? 28 : 16; });
      G.log = ['Pyre Mage hits Brute for 12 \u2014 Brute falls!',
        'Victory on The Cinder Throne in 6 turns!'];
      G.phase = 'over'; G.result = 'victory';
      return;
    }
  };
})(window.CB);

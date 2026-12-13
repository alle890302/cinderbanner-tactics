// Combat maths and resolution: the damage preview the player reads before
// committing, hit rolls with a stated miss reason, counters, splash, ember burn.
(function (CB) {
  'use strict';
  // Pure preview: what will happen if attacker hits defender from current tiles.
  CB.previewAttack = function (G, atk, def) {
    const notes = [];
    let hit = 85;
    if (atk.cls === 'scout' && CB.terrainAt(G, atk.x, atk.y) === 'F') { hit += 15; notes.push('Scout in forest +15% hit'); }
    if (CB.terrainAt(G, def.x, def.y) === 'F') { hit -= 10; notes.push('Forest cover -10% hit, +2 DEF'); }
    hit = CB.clamp(hit, 35, 100);
    let dmg = CB.CLASSES[atk.cls].atk;
    if (CB.terrainAt(G, atk.x, atk.y) === 'H') { dmg += 2; notes.push('Hill +2 damage'); }
    if (atk.charged) { dmg += 3; notes.push('Ember-charged +3 damage'); }
    dmg -= CB.TERRAIN[CB.terrainAt(G, def.x, def.y)].def;
    dmg = Math.max(1, dmg);
    const effDmg = Math.max(0, dmg - def.shield);
    if (def.shield > 0) notes.push('Shield absorbs ' + Math.min(def.shield, dmg));
    // Counter: only if the defender survives and the attacker is inside its range.
    let counter = null;
    const survives = def.hp - effDmg > 0;
    if (survives && CB.inRange(G, def, atk.x, atk.y)) {
      let cd = CB.CLASSES[def.cls].atk;
      if (def.cls === 'lancer') cd += 2;
      if (CB.terrainAt(G, def.x, def.y) === 'H') cd += 2;
      if (def.charged) cd += 3;
      cd -= CB.TERRAIN[CB.terrainAt(G, atk.x, atk.y)].def;
      counter = { dmg: Math.max(1, cd), hit: CB.clamp(85 - (CB.terrainAt(G, atk.x, atk.y) === 'F' ? 10 : 0), 35, 100) };
    } else if (survives) {
      notes.push(def.name + ' cannot counter at this range');
    }
    return { hit, dmg, effDmg, kills: !survives, counter, notes,
      splash: atk.cls === 'mage' ? CB.crossTiles(def.x, def.y)
        .map(t => CB.unitAt(G, t.x, t.y)).filter(u => u && u.side !== atk.side) : [] };
  };
  function applyDamage(G, target, raw, source) {
    const absorbed = Math.min(target.shield, raw);
    target.shield -= absorbed;
    const dealt = Math.max(0, raw - absorbed);
    target.hp = Math.max(0, target.hp - dealt);
    target.flash = 1;
    if (source) {
      source.dealt += dealt;
      if (source.side === 'player') G.stats.dealt += dealt; else G.stats.taken += dealt;
    }
    return dealt;
  }
  CB.applyDamage = applyDamage;
  // Resolve one attack with floaters + log lines; returns a short outcome string.
  CB.resolveAttack = function (G, atk, def) {
    const p = CB.previewAttack(G, atk, def);
    const wasCharged = atk.charged;
    atk.charged = false;
    if (G.rng() * 100 >= p.hit) {
      const why = CB.terrainAt(G, def.x, def.y) === 'F' ? 'forest cover' : 'wide of the mark';
      CB.addFloater(G, def, 'MISS', '#ffffff');
      CB.log(G, atk.name + ' missed ' + def.name + ' (' + why + ', ' + p.hit + '% to hit).');
      CB.sfx('miss');
      return 'miss';
    }
    const dealt = applyDamage(G, def, p.dmg, atk);
    CB.addFloater(G, def, '-' + dealt + (p.kills ? '  KILL' : ''), def.side === 'enemy' ? '#ffd166' : '#ff7a6b');
    CB.log(G, atk.name + ' hits ' + def.name + ' for ' + dealt + (wasCharged ? ' (ember-charged)' : '') +
      (def.hp <= 0 ? ' \u2014 ' + def.name + ' falls!' : ' (' + def.hp + ' HP left).'));
    CB.sfx(def.hp <= 0 ? 'kill' : 'hit');
    for (const s of p.splash) {
      if (s.hp <= 0) continue;
      const sd = applyDamage(G, s, 3, atk);
      CB.addFloater(G, s, '-' + sd + ' splash', '#ffb26b');
      CB.log(G, 'Pyre splash singes ' + s.name + ' for ' + sd + (s.hp <= 0 ? ' \u2014 falls!' : '.'));
    }
    if (def.hp > 0 && p.counter) {
      if (G.rng() * 100 < p.counter.hit) {
        const cd = applyDamage(G, atk, p.counter.dmg, def);
        CB.addFloater(G, atk, '-' + cd + ' counter', '#ffb26b');
        CB.log(G, def.name + ' counters ' + atk.name + ' for ' + cd +
          (atk.hp <= 0 ? ' \u2014 ' + atk.name + ' falls!' : '.'));
      } else {
        CB.addFloater(G, atk, 'counter MISS', '#ffffff');
        CB.log(G, def.name + '\'s counter missed ' + atk.name + '.');
      }
    }
    return def.hp <= 0 ? 'kill' : 'hit';
  };
  // Ember rule, applied to one side at the end of its turn.
  CB.applyEmberBurn = function (G, side) {
    for (const u of CB.alive(G, side)) {
      if (CB.terrainAt(G, u.x, u.y) === 'E') {
        u.hp = Math.max(1, u.hp - 2); // burn never kills: the risk is priced, not fatal
        u.charged = true;
        CB.addFloater(G, u, 'burn 2  +3 next hit', '#ff9a3d');
        CB.log(G, u.name + ' ends on ember: burn 2, next hit +3.');
      }
    }
  };
})(window.CB);

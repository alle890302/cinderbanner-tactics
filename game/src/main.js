// CINDERBANNER main: game state, turn flow (select -> move -> attack/wait ->
// enemy phase), movement animation, win/lose checks and the render loop.
(function (CB) {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get('seed') || '7', 10) || 7;

  const G = {
    mapIdx: 0, turn: 1, phase: 'codex', units: [], selected: null, reach: null,
    hover: null, hoverUnit: null, cursor: { x: 1, y: 3 }, preview: null, previewTarget: null,
    aoeTiles: [], log: [], floaters: [], stats: { dealt: 0, taken: 0 },
    result: null, activeEnemy: null, anim: null, frozen: false,
    rng: CB.makeRng(seed), enemyQueue: [], busy: false
  };
  CB.G = G;
  window.__cinderbanner = G; // handy for automated play-tests

  CB.log = function (g, line) { g.log.push(line); if (g.log.length > 40) g.log.shift(); };
  CB.addFloater = function (g, unit, text, color) {
    const c = CB.tileCenter(unit.x, unit.y);
    g.floaters.push({ x: c.x, y: c.y - 38, text, color, ttl: 1.6, big: /KILL/.test(text) });
  };

  CB.startMap = function (mapIdx, keepPhase) {
    G.mapIdx = CB.clamp(mapIdx, 0, CB.MAPS.length - 1);
    G.turn = 1; G.result = null; G.selected = null; G.reach = null;
    G.preview = null; G.previewTarget = null; G.aoeTiles = [];
    G.floaters = []; G.activeEnemy = null; G.anim = null; G.busy = false;
    G.stats = { dealt: 0, taken: 0 };
    CB.resetUnitIds();
    const map = CB.MAPS[G.mapIdx];
    G.units = [
      ...map.players.map(([cls, x, y]) => CB.makeUnit(cls, x, y)),
      ...map.enemies.map(([cls, x, y]) => CB.makeUnit(cls, x, y))
    ];
    G.log = ['Map ' + (G.mapIdx + 1) + ': ' + map.name + ' \u2014 ' + map.sub,
      'Defeat all 6 enemies. Blue tiles move, red tiles strike.'];
    if (!keepPhase) G.phase = 'player';
    const first = CB.alive(G, 'player')[0];
    if (first) G.cursor = { x: first.x, y: first.y };
  };

  CB.selectUnit = function (unit) {
    G.selected = unit;
    G.preview = null; G.previewTarget = null; G.aoeTiles = [];
    G.reach = unit && unit.side === 'player' && !unit.hasMoved && !unit.hasActed
      ? CB.reachableTiles(G, unit) : null;
    if (unit) { G.cursor = { x: unit.x, y: unit.y }; CB.sfx('select'); }
  };

  // Slide a unit along a tile path, then call done().
  function animatePath(unit, path, done) {
    if (!path || path.length < 2) { done && done(); return; }
    G.busy = true;
    G.anim = { unit, path, i: 1, t: 0, done };
    const c = CB.tileCenter(path[0].x, path[0].y);
    unit.px = c.x; unit.py = c.y;
    CB.sfx('move');
  }
  CB.animatePath = animatePath;

  CB.moveSelectedTo = function (x, y) {
    const sel = G.selected;
    if (!sel || sel.hasMoved || G.busy || !G.reach) return false;
    const path = CB.pathTo(G.reach, x, y);
    if (!path) return false;
    sel.hasMoved = true;
    G.reach = null; G.preview = null; G.previewTarget = null;
    animatePath(sel, path, () => {
      sel.x = x; sel.y = y; sel.px = null; sel.py = null; G.busy = false;
      CB.log(G, sel.name + ' moves to ' + CB.TERRAIN[CB.terrainAt(G, x, y)].name.toLowerCase() + '.');
      CB.refreshPreview();
    });
    // Logical position updates immediately so range maths is right during the slide.
    sel.x = x; sel.y = y;
    return true;
  };

  CB.refreshPreview = function () {
    const sel = G.selected;
    G.preview = null; G.previewTarget = null; G.aoeTiles = [];
    if (!sel || sel.side !== 'player' || sel.hasActed || G.phase !== 'player') return;
    const at = G.hover ? CB.unitAt(G, G.hover.x, G.hover.y) : null;
    if (at && at.side === 'enemy' && CB.inRange(G, sel, at.x, at.y)) {
      G.preview = CB.previewAttack(G, sel, at);
      G.previewTarget = at;
      if (sel.cls === 'mage') G.aoeTiles = [{ x: at.x, y: at.y }, ...CB.crossTiles(at.x, at.y)];
    }
  };

  function afterAction(unit) {
    unit.hasActed = true; unit.hasMoved = true;
    G.preview = null; G.previewTarget = null; G.aoeTiles = []; G.reach = null;
    if (CB.checkBattleEnd()) return;
    const next = CB.alive(G, 'player').find(u => !u.hasActed);
    CB.selectUnit(next || null);
    if (!next) CB.log(G, 'All banner units have acted \u2014 press E / END TURN.');
  }

  CB.attackWithSelected = function (target) {
    const sel = G.selected;
    if (!sel || sel.hasActed || G.busy || !CB.inRange(G, sel, target.x, target.y)) return false;
    if (sel.cls === 'mage') G.aoeTiles = [{ x: target.x, y: target.y }, ...CB.crossTiles(target.x, target.y)];
    CB.resolveAttack(G, sel, target);
    afterAction(sel);
    return true;
  };

  CB.shieldWithSelected = function (ally) {
    const sel = G.selected;
    if (!sel || sel.cls !== 'warden' || sel.hasActed || CB.dist(sel, ally) !== 1) return false;
    ally.shield += 6;
    CB.addFloater(G, ally, '\u26E8+6 shield', '#40e0c4');
    CB.log(G, 'Warden shields ' + ally.name + ' (+6).');
    CB.sfx('shield');
    afterAction(sel);
    return true;
  };

  CB.waitSelected = function () {
    const sel = G.selected;
    if (!sel || sel.side !== 'player' || sel.hasActed || G.phase !== 'player') return;
    CB.log(G, sel.name + ' waits' + (CB.terrainAt(G, sel.x, sel.y) === 'E' ? ' on the ember\u2026' : '.'));
    afterAction(sel);
  };

  CB.checkBattleEnd = function () {
    if (G.phase === 'over') return true;
    if (CB.alive(G, 'enemy').length === 0) {
      G.phase = 'over'; G.result = 'victory'; G.selected = null; G.activeEnemy = null;
      CB.log(G, 'Victory on ' + CB.MAPS[G.mapIdx].name + ' in ' + G.turn + ' turns!');
      CB.sfx('win');
      return true;
    }
    if (CB.alive(G, 'player').length === 0) {
      G.phase = 'over'; G.result = 'defeat'; G.selected = null; G.activeEnemy = null;
      CB.log(G, 'The banner falls on ' + CB.MAPS[G.mapIdx].name + '.');
      CB.sfx('lose');
      return true;
    }
    return false;
  };

  CB.endTurn = function () {
    if (G.phase !== 'player' || G.busy) return;
    CB.applyEmberBurn(G, 'player');
    G.selected = null; G.reach = null; G.preview = null; G.previewTarget = null; G.aoeTiles = [];
    G.phase = 'enemy';
    CB.log(G, '\u2014 Enemy phase, turn ' + G.turn + ' \u2014');
    CB.sfx('turn');
    G.enemyQueue = CB.initiativeOrder(G).filter(u => u.side === 'enemy' && u.hp > 0);
    setTimeout(runNextEnemy, G.frozen ? 0 : 420);
  };

  function runNextEnemy() {
    if (G.phase !== 'enemy') return;
    if (CB.checkBattleEnd()) return;
    const foe = G.enemyQueue.shift();
    if (!foe) { finishEnemyPhase(); return; }
    if (foe.hp <= 0) { runNextEnemy(); return; }
    G.activeEnemy = foe;
    const plan = CB.planEnemyMove(G, foe);
    const dest = plan.path[plan.path.length - 1];
    animatePath(foe, plan.path, () => {
      foe.px = null; foe.py = null; G.busy = false;
      const target = plan.target && plan.target.hp > 0 && CB.inRange(G, foe, plan.target.x, plan.target.y)
        ? plan.target : null;
      if (target) CB.resolveAttack(G, foe, target);
      else CB.log(G, foe.name + ' advances' + (CB.terrainAt(G, foe.x, foe.y) === 'E' ? ' onto ember!' : '.'));
      G.activeEnemy = null;
      if (CB.checkBattleEnd()) return;
      setTimeout(runNextEnemy, G.frozen ? 0 : 480);
    });
    foe.x = dest.x; foe.y = dest.y;
  }

  function finishEnemyPhase() {
    CB.applyEmberBurn(G, 'enemy');
    G.activeEnemy = null;
    if (CB.checkBattleEnd()) return;
    G.turn += 1;
    G.phase = 'player';
    for (const u of G.units) { u.hasMoved = false; u.hasActed = false; }
    CB.log(G, '\u2014 Turn ' + G.turn + ': your move \u2014');
    CB.sfx('turn');
    const first = CB.alive(G, 'player')[0];
    if (first) CB.selectUnit(first);
  }

  CB.nextMap = function () {
    if (G.mapIdx < CB.MAPS.length - 1) CB.startMap(G.mapIdx + 1);
    else CB.startMap(0);
  };
  CB.restart = function () { CB.startMap(G.mapIdx); };

  // ---- render loop -------------------------------------------------------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!G.frozen) {
      for (const f of G.floaters) { f.y -= 34 * dt; f.ttl -= dt; }
      G.floaters = G.floaters.filter(f => f.ttl > 0);
      for (const u of G.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 2.4);
      if (G.anim) {
        const a = G.anim;
        a.t += dt / 0.14; // one tile per 140ms
        while (a.t >= 1 && a.i < a.path.length) { a.t -= 1; a.i += 1; }
        if (a.i >= a.path.length) {
          const done = a.done; G.anim = null; done && done();
        } else {
          const from = CB.tileCenter(a.path[a.i - 1].x, a.path[a.i - 1].y);
          const to = CB.tileCenter(a.path[a.i].x, a.path[a.i].y);
          a.unit.px = from.x + (to.x - from.x) * a.t;
          a.unit.py = from.y + (to.y - from.y) * a.t;
        }
      }
    }
    draw(now);
    requestAnimationFrame(frame);
  }
  function draw(time) {
    ctx.fillStyle = '#17100a'; ctx.fillRect(0, 0, CB.W, CB.H);
    if (G.phase === 'codex') { CB.drawCodex(ctx, G, time); return; }
    CB.drawTopBar(ctx, G);
    CB.drawBoard(ctx, G, G.frozen ? 1200 : time);
    CB.drawUnits(ctx, G, G.frozen ? 1200 : time);
    CB.drawSidePanel(ctx, G);
    if (G.phase === 'over') CB.drawLedger(ctx, G);
    const status = document.getElementById('status');
    if (status) status.textContent = 'Turn ' + G.turn + ', ' + G.phase + ' phase, ' +
      CB.alive(G, 'enemy').length + ' enemies left.';
  }

  CB.startMap(0, true);
  G.phase = 'codex';
  if (params.get('shot') && CB.applyShot) CB.applyShot(G, params.get('shot'));
  CB.bindInput(canvas, G);
  requestAnimationFrame(frame);
})(window.CB);

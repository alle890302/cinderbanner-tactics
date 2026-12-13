// Enemy phase brain: each foe picks the weakest reachable banner unit,
// moves to the best tile it can attack from (hill/forest preferred, ember
// only when it buys a kill), otherwise advances toward its prey.
(function (CB) {
  'use strict';
  function tileScore(G, unit, x, y) {
    const t = CB.terrainAt(G, x, y);
    let s = 0;
    if (t === 'H') s += 3;
    if (t === 'F') s += 3;
    if (t === 'E') s -= 2; // burn is a cost unless the attack ends it
    return s;
  }
  // Plan one enemy activation: {path, target|null}. Pure: does not mutate.
  CB.planEnemyMove = function (G, foe) {
    const reach = CB.reachableTiles(G, foe);
    const prey = CB.alive(G, 'player');
    if (!prey.length) return { path: [{ x: foe.x, y: foe.y }], target: null };
    let best = null;
    for (const node of reach.values()) {
      const ghost = { ...foe, x: node.x, y: node.y };
      for (const target of prey) {
        if (!CB.inRange(G, ghost, target.x, target.y)) continue;
        const p = CB.previewAttack(G, ghost, target);
        // Value: expected damage, big bonus for a kill, prefer weak targets,
        // avoid eating a lethal counter, prefer good ground.
        let score = p.effDmg * p.hit / 100 + tileScore(G, foe, node.x, node.y);
        if (p.kills) score += 40;
        score += (target.maxHp - target.hp) * 0.15;
        if (p.counter) score -= p.counter.dmg * 0.45;
        if (!best || score > best.score) best = { score, node, target };
      }
    }
    if (best) return { path: CB.pathTo(reach, best.node.x, best.node.y), target: best.target };
    // No attack available: close on the weakest prey (runners) or nearest (others).
    const sorted = [...prey].sort((a, b) => foe.cls === 'runner'
      ? a.hp - b.hp
      : CB.dist(foe, a) - CB.dist(foe, b));
    const quarry = sorted[0];
    let bestNode = null, bestScore = -Infinity;
    for (const node of reach.values()) {
      const d = Math.abs(node.x - quarry.x) + Math.abs(node.y - quarry.y);
      const score = -d * 10 + tileScore(G, foe, node.x, node.y) - node.cost * 0.1;
      if (score > bestScore) { bestScore = score; bestNode = node; }
    }
    return { path: CB.pathTo(reach, bestNode.x, bestNode.y), target: null };
  };
  // Initiative order for the turn strip: fastest first, players win ties.
  CB.initiativeOrder = function (G) {
    return [...G.units].sort((a, b) =>
      CB.CLASSES[b.cls].speed - CB.CLASSES[a.cls].speed ||
      (a.side === b.side ? a.id - b.id : a.side === 'player' ? -1 : 1));
  };
})(window.CB);

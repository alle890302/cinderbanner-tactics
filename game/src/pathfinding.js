// Movement and range geometry: Dijkstra over terrain costs, attack-range tiles,
// and the shortest path used for the dotted route preview and enemy movement.
(function (CB) {
  'use strict';
  // Returns Map key -> {x,y,cost,prev} for every tile the unit can end on.
  CB.reachableTiles = function (G, unit) {
    const budget = CB.CLASSES[unit.cls].move;
    const best = new Map();
    const start = { x: unit.x, y: unit.y, cost: 0, prev: null };
    best.set(CB.key(unit.x, unit.y), start);
    const queue = [start];
    while (queue.length) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      if (cur.cost > best.get(CB.key(cur.x, cur.y)).cost) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (!CB.inBoard(nx, ny)) continue;
        const step = CB.TERRAIN[CB.terrainAt(G, nx, ny)].moveCost;
        if (!isFinite(step)) continue;
        const occupant = CB.unitAt(G, nx, ny);
        if (occupant && occupant.side !== unit.side) continue; // cannot pass through foes
        const cost = cur.cost + step;
        if (cost > budget) continue;
        const k = CB.key(nx, ny);
        if (!best.has(k) || cost < best.get(k).cost) {
          const node = { x: nx, y: ny, cost, prev: cur };
          best.set(k, node);
          queue.push(node);
        }
      }
    }
    // Ending on an ally's tile is not allowed; own tile stays (stay-in-place).
    for (const [k, node] of [...best]) {
      const occ = CB.unitAt(G, node.x, node.y);
      if (occ && occ.id !== unit.id) best.delete(k);
    }
    return best;
  };
  CB.pathTo = function (reach, x, y) {
    let node = reach.get(CB.key(x, y));
    if (!node) return null;
    const path = [];
    while (node) { path.unshift({ x: node.x, y: node.y }); node = node.prev; }
    return path;
  };
  // Effective max range: Archer on a hill shoots one tile farther.
  CB.maxRange = function (G, unit) {
    const c = CB.CLASSES[unit.cls];
    let r = c.maxR;
    if (unit.cls === 'archer' && CB.terrainAt(G, unit.x, unit.y) === 'H') r += 1;
    return r;
  };
  CB.inRange = function (G, unit, tx, ty) {
    const d = Math.abs(unit.x - tx) + Math.abs(unit.y - ty);
    return d >= CB.CLASSES[unit.cls].minR && d <= CB.maxRange(G, unit);
  };
  // All tiles the unit could attack from where it stands (for the red overlay).
  CB.attackTiles = function (G, unit) {
    const tiles = [];
    for (let y = 0; y < CB.ROWS; y++) for (let x = 0; x < CB.COLS; x++) {
      if (CB.inRange(G, unit, x, y)) tiles.push({ x, y });
    }
    return tiles;
  };
  // Cross splash tiles around a target (Pyre Mage).
  CB.crossTiles = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    .filter(t => CB.inBoard(t.x, t.y));
})(window.CB);

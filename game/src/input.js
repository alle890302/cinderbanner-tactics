// Input: mouse select/move/attack with hover damage preview, panel buttons,
// and full keyboard play (1-5 select, arrows + Enter cursor, E/Space/Esc/R/C).
(function (CB) {
  'use strict';
  function toLogical(canvas, ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * CB.W / r.width,
      y: (ev.clientY - r.top) * CB.H / r.height
    };
  }
  function tileAtPoint(p) {
    const x = Math.floor((p.x - CB.BOARD_X) / CB.TILE);
    const y = Math.floor((p.y - CB.BOARD_Y) / CB.TILE);
    return CB.inBoard(x, y) ? { x, y } : null;
  }
  function inRect(p, b) { return b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }

  CB.bindInput = function (canvas, G) {
    canvas.addEventListener('mousemove', ev => {
      const p = toLogical(canvas, ev);
      const t = tileAtPoint(p);
      G.hover = t;
      if (t) {
        G.cursor = t;
        G.hoverUnit = CB.unitAt(G, t.x, t.y);
        CB.refreshPreview();
      } else G.hoverUnit = null;
    });
    canvas.addEventListener('click', ev => {
      CB.unlockAudio();
      const p = toLogical(canvas, ev);
      if (G.phase === 'codex') {
        if (inRect(p, CB.BUTTONS.start)) { G.phase = 'player'; const f = CB.alive(G, 'player')[0]; if (f) CB.selectUnit(f); }
        return;
      }
      if (G.phase === 'over') {
        if (G.result === 'victory' && G.mapIdx < CB.MAPS.length - 1 && inRect(p, CB.BUTTONS.nextMap)) CB.nextMap();
        else if (inRect(p, CB.BUTTONS.again) || inRect(p, CB.BUTTONS.againLive)) CB.restart();
        return;
      }
      if (inRect(p, CB.BUTTONS.endTurn)) { CB.endTurn(); return; }
      if (inRect(p, CB.BUTTONS.wait)) { CB.waitSelected(); return; }
      if (inRect(p, CB.BUTTONS.restart)) { CB.restart(); return; }
      const t = tileAtPoint(p);
      if (!t || G.phase !== 'player' || G.busy) return;
      G.hover = t; G.cursor = t;
      activateTile(G, t.x, t.y);
    });

    function activateTile(G, x, y) {
      const clicked = CB.unitAt(G, x, y);
      const sel = G.selected;
      // Attack a foe in range / shield an adjacent ally with the Warden.
      if (sel && sel.side === 'player' && !sel.hasActed && clicked) {
        if (clicked.side === 'enemy' && CB.inRange(G, sel, x, y)) { CB.attackWithSelected(clicked); return; }
        if (clicked.side === 'player' && clicked.id !== sel.id && sel.cls === 'warden' &&
            CB.dist(sel, clicked) === 1) { CB.shieldWithSelected(clicked); return; }
      }
      // Move onto a blue tile (including staying put, which arms the attack).
      if (sel && sel.side === 'player' && !sel.hasMoved && !sel.hasActed &&
          G.reach && G.reach.has(CB.key(x, y)) && !clicked) {
        CB.moveSelectedTo(x, y);
        return;
      }
      if (clicked && clicked.side === 'player' && !clicked.hasActed) { CB.selectUnit(clicked); return; }
      if (clicked) { // inspect any unit in the side panel
        G.selected = clicked; G.reach = null; G.preview = null; G.previewTarget = null;
        return;
      }
      if (sel && !sel.hasMoved) { /* clicked unreachable ground: keep selection */ }
    }
    CB.activateTile = activateTile;

    window.addEventListener('keydown', ev => {
      CB.unlockAudio();
      const k = ev.key;
      if (G.phase === 'codex') {
        if (k === 'Enter' || k === ' ') { G.phase = 'player'; const f = CB.alive(G, 'player')[0]; if (f) CB.selectUnit(f); }
        return;
      }
      if (k === 'r' || k === 'R') { CB.restart(); return; }
      if (k === 'c' || k === 'C') { G.phase = 'codex'; return; }
      if (G.phase === 'over') {
        if (k === 'Enter' && G.result === 'victory') CB.nextMap();
        return;
      }
      if (G.phase !== 'player' || G.busy) return;
      if (k >= '1' && k <= '5') {
        const mine = CB.alive(G, 'player');
        const u = G.units.filter(v => v.side === 'player')[Number(k) - 1];
        if (u && u.hp > 0 && !u.hasActed) CB.selectUnit(u);
        else if (mine.length) CB.log(G, 'Unit ' + k + ' cannot act (fallen or done).');
        return;
      }
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (dirs[k]) {
        ev.preventDefault();
        G.cursor = {
          x: CB.clamp(G.cursor.x + dirs[k][0], 0, CB.COLS - 1),
          y: CB.clamp(G.cursor.y + dirs[k][1], 0, CB.ROWS - 1)
        };
        G.hover = G.cursor;
        G.hoverUnit = CB.unitAt(G, G.cursor.x, G.cursor.y);
        CB.refreshPreview();
        return;
      }
      if (k === 'Enter') { G.hover = G.cursor; activateTile(G, G.cursor.x, G.cursor.y); return; }
      if (k === 'e' || k === 'E') { CB.endTurn(); return; }
      if (k === ' ') { ev.preventDefault(); CB.waitSelected(); return; }
      if (k === 'Escape') {
        G.preview = null; G.previewTarget = null; G.aoeTiles = [];
        const first = CB.alive(G, 'player').find(u => !u.hasActed);
        CB.selectUnit(first || null);
      }
    });
  };
})(window.CB);

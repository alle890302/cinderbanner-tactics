// Board rendering: procedural terrain (trees, hill shading, water waves,
// ember glow), translucent move/attack overlays that never hide the board,
// cursor, path dots and the AoE cross highlight.
(function (CB) {
  'use strict';
  const T = () => CB.TILE;
  function tileRect(x, y) { return [CB.BOARD_X + x * T(), CB.BOARD_Y + y * T(), T(), T()]; }
  // Stable pseudo-random per tile so texture does not shimmer between frames.
  function hash(x, y, n) { let h = (x * 374761393 + y * 668265263 + n * 2246822519) >>> 0; h = (h ^ (h >> 13)) >>> 0; return (h % 1000) / 1000; }

  function drawTerrainTile(ctx, G, x, y, time) {
    const [px, py, s] = tileRect(x, y);
    const t = CB.terrainAt(G, x, y);
    const checker = (x + y) % 2 === 0;
    if (t === 'W') {
      ctx.fillStyle = checker ? '#2456a6' : '#1f4c94';
      ctx.fillRect(px, py, s, s);
      ctx.strokeStyle = 'rgba(190,225,255,0.75)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const wy = py + 14 + i * 18, off = Math.sin(time / 600 + x + i) * 3;
        ctx.beginPath();
        ctx.arc(px + 16 + off, wy, 7, Math.PI * 0.15, Math.PI * 0.85);
        ctx.arc(px + 40 + off, wy, 7, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    } else if (t === 'E') {
      ctx.fillStyle = checker ? '#3a2418' : '#33200f';
      ctx.fillRect(px, py, s, s);
      const pulse = 0.55 + 0.25 * Math.sin(time / 300 + x * 1.7 + y);
      ctx.fillStyle = 'rgba(255,110,30,' + pulse + ')';
      for (let i = 0; i < 4; i++) {
        const cx = px + 12 + hash(x, y, i) * 40, cy = py + 12 + hash(y, x, i) * 40;
        ctx.beginPath(); ctx.arc(cx, cy, 4 + hash(x, y, i + 9) * 5, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('\u25C6', px + s / 2, py + 16);
    } else if (t === 'F') {
      ctx.fillStyle = checker ? '#3d6b35' : '#37622f';
      ctx.fillRect(px, py, s, s);
      for (let i = 0; i < 3; i++) {
        const cx = px + 16 + i * 16 + hash(x, y, i) * 6, cy = py + 38 - (i % 2) * 12;
        ctx.fillStyle = '#5a3d22'; ctx.fillRect(cx - 2, cy + 8, 4, 9);
        ctx.fillStyle = i % 2 ? '#1e4d26' : '#27632f';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 22); ctx.lineTo(cx - 13, cy + 10); ctx.lineTo(cx + 13, cy + 10);
        ctx.closePath(); ctx.fill();
      }
    } else if (t === 'H') {
      ctx.fillStyle = checker ? '#b8a06a' : '#ad955e';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#8a7440';
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 50); ctx.lineTo(px + 32, py + 14); ctx.lineTo(px + 56, py + 50);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath();
      ctx.moveTo(px + 25, py + 25); ctx.lineTo(px + 32, py + 14); ctx.lineTo(px + 39, py + 25);
      ctx.lineTo(px + 32, py + 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5c4a22'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('\u25B2', px + s / 2, py + 60);
    } else {
      ctx.fillStyle = checker ? '#93a95e' : '#8aa356';
      ctx.fillRect(px, py, s, s);
      ctx.strokeStyle = 'rgba(70,90,40,0.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const gx = px + 10 + hash(x, y, i) * 44, gy = py + 14 + hash(y, x, i) * 36;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 6);
        ctx.moveTo(gx + 5, gy); ctx.lineTo(gx + 8, gy - 5); ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(28,23,18,0.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, s - 1, s - 1);
  }

  CB.drawBoard = function (ctx, G, time) {
    // Frame + drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(CB.BOARD_X - 6, CB.BOARD_Y - 2, CB.COLS * T() + 16, CB.ROWS * T() + 16);
    ctx.fillStyle = '#241a10';
    ctx.fillRect(CB.BOARD_X - 10, CB.BOARD_Y - 10, CB.COLS * T() + 20, CB.ROWS * T() + 20);
    ctx.strokeStyle = CB.COLORS.panelEdge; ctx.lineWidth = 2;
    ctx.strokeRect(CB.BOARD_X - 10, CB.BOARD_Y - 10, CB.COLS * T() + 20, CB.ROWS * T() + 20);
    for (let y = 0; y < CB.ROWS; y++) for (let x = 0; x < CB.COLS; x++) drawTerrainTile(ctx, G, x, y, time);

    const sel = G.selected;
    if (sel && sel.hp > 0 && G.phase === 'player') {
      // Red attack range first (under blue), both translucent.
      for (const t of CB.attackTiles(G, sel)) {
        const [px, py, s] = tileRect(t.x, t.y);
        ctx.fillStyle = CB.COLORS.attack; ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
        ctx.strokeStyle = 'rgba(255,90,70,0.8)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 3, py + 3, s - 6, s - 6);
      }
      if (!sel.hasMoved && G.reach) {
        for (const node of G.reach.values()) {
          if (node.x === sel.x && node.y === sel.y) continue;
          const [px, py, s] = tileRect(node.x, node.y);
          ctx.fillStyle = CB.COLORS.move; ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.fillStyle = 'rgba(220,240,255,0.95)';
          ctx.beginPath(); ctx.arc(px + s / 2, py + s / 2, 4, 0, 7); ctx.fill();
        }
      }
      // Warden shield targets glow teal.
      if (sel.cls === 'warden' && !sel.hasActed) {
        for (const u of CB.alive(G, 'player')) {
          if (u.id !== sel.id && CB.dist(sel, u) === 1) {
            const [px, py, s] = tileRect(u.x, u.y);
            ctx.strokeStyle = 'rgba(64,224,196,0.95)'; ctx.lineWidth = 3;
            ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
          }
        }
      }
      // Hover path dots to the tile under the cursor.
      if (!sel.hasMoved && G.reach && G.hover && G.reach.has(CB.key(G.hover.x, G.hover.y))) {
        const path = CB.pathTo(G.reach, G.hover.x, G.hover.y) || [];
        ctx.fillStyle = '#ffffff';
        for (const p of path.slice(1)) {
          const c = CB.tileCenter(p.x, p.y);
          ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, 7); ctx.fill();
          ctx.strokeStyle = '#1f5fa8'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
    }
    // Mage AoE cross preview / enemy-phase blast marker.
    if (G.aoeTiles && G.aoeTiles.length) {
      for (const t of G.aoeTiles) {
        const [px, py, s] = tileRect(t.x, t.y);
        ctx.fillStyle = 'rgba(255,140,46,0.55)'; ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
      }
    }
    // Keyboard cursor.
    if (G.cursor && G.phase === 'player') {
      const [px, py, s] = tileRect(G.cursor.x, G.cursor.y);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      const L = 14;
      ctx.beginPath();
      ctx.moveTo(px + 3, py + 3 + L); ctx.lineTo(px + 3, py + 3); ctx.lineTo(px + 3 + L, py + 3);
      ctx.moveTo(px + s - 3 - L, py + 3); ctx.lineTo(px + s - 3, py + 3); ctx.lineTo(px + s - 3, py + 3 + L);
      ctx.moveTo(px + s - 3, py + s - 3 - L); ctx.lineTo(px + s - 3, py + s - 3); ctx.lineTo(px + s - 3 - L, py + s - 3);
      ctx.moveTo(px + 3 + L, py + s - 3); ctx.lineTo(px + 3, py + s - 3); ctx.lineTo(px + 3, py + s - 3 - L);
      ctx.stroke();
    }
  };
})(window.CB);

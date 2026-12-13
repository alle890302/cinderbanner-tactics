// Unit rendering: one distinct canvas silhouette per class (spear, bow, tower
// shield, pyre hat, hood; horns, hex hat, runner scarf), HP bar + number,
// shield/ember status pips, selection ring, hit flash and floating numbers.
(function (CB) {
  'use strict';
  function silhouette(ctx, cls, cx, cy, r, color, dark) {
    ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    if (cls === 'lancer') {
      ctx.beginPath(); // kite shield body
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.8, cy - r * 0.2);
      ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.8, cy - r * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 3; // spear
      ctx.beginPath(); ctx.moveTo(cx + r * 0.9, cy + r); ctx.lineTo(cx + r * 1.15, cy - r * 1.35); ctx.stroke();
      ctx.fillStyle = '#f5f0dc';
      ctx.beginPath(); ctx.moveTo(cx + r * 1.15, cy - r * 1.6);
      ctx.lineTo(cx + r * 0.92, cy - r * 1.2); ctx.lineTo(cx + r * 1.38, cy - r * 1.2);
      ctx.closePath(); ctx.fill();
    } else if (cls === 'archer') {
      ctx.beginPath(); ctx.arc(cx - r * 0.15, cy, r * 0.82, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4; // bow arc
      ctx.beginPath(); ctx.arc(cx + r * 0.45, cy, r * 0.95, -1.25, 1.25); ctx.stroke();
      ctx.strokeStyle = '#f5f0dc'; ctx.lineWidth = 1.6;
      const bx = cx + r * 0.45 + Math.cos(1.25) * r * 0.95;
      ctx.beginPath(); ctx.moveTo(bx, cy - Math.sin(1.25) * r * 0.95);
      ctx.lineTo(bx, cy + Math.sin(1.25) * r * 0.95); ctx.stroke();
    } else if (cls === 'warden') {
      ctx.beginPath(); // tower shield
      ctx.moveTo(cx - r * 0.85, cy - r); ctx.lineTo(cx + r * 0.85, cy - r);
      ctx.lineTo(cx + r * 0.85, cy + r * 0.3); ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.85, cy + r * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d9d2ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.8); ctx.lineTo(cx, cy + r * 0.55);
      ctx.moveTo(cx - r * 0.5, cy - r * 0.25); ctx.lineTo(cx + r * 0.5, cy - r * 0.25); ctx.stroke();
    } else if (cls === 'mage' || cls === 'hexer') {
      ctx.beginPath(); // robe cone
      ctx.moveTo(cx, cy - r * 0.35); ctx.lineTo(cx + r * 0.9, cy + r);
      ctx.lineTo(cx - r * 0.9, cy + r); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); // pointed hat
      ctx.moveTo(cx + r * 0.25, cy - r * 1.55); ctx.lineTo(cx + r * 0.75, cy - r * 0.3);
      ctx.lineTo(cx - r * 0.75, cy - r * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cls === 'mage' ? '#ffd166' : '#e6a8ff'; // flame / hex orb
      ctx.beginPath(); ctx.arc(cx + r * 0.95, cy - r * 0.1, r * 0.34, 0, 7); ctx.fill();
    } else if (cls === 'scout') {
      ctx.beginPath(); // hood teardrop
      ctx.moveTo(cx, cy - r * 1.15);
      ctx.quadraticCurveTo(cx + r, cy - r * 0.2, cx + r * 0.7, cy + r);
      ctx.lineTo(cx - r * 0.7, cy + r);
      ctx.quadraticCurveTo(cx - r, cy - r * 0.2, cx, cy - r * 1.15);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f5f0dc'; ctx.lineWidth = 3; // dagger
      ctx.beginPath(); ctx.moveTo(cx + r * 0.6, cy + r * 0.5); ctx.lineTo(cx + r * 1.25, cy - r * 0.15); ctx.stroke();
    } else if (cls === 'brute') {
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 1.02, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 4; // horns
      ctx.beginPath(); ctx.arc(cx - r * 0.85, cy - r * 0.75, r * 0.42, 2.6, 5.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r * 0.85, cy - r * 0.75, r * 0.42, 3.8, 0.6); ctx.stroke();
      ctx.fillStyle = '#2b0f0f'; // jaw plate
      ctx.fillRect(cx - r * 0.55, cy + r * 0.25, r * 1.1, r * 0.4);
    } else { // runner
      ctx.beginPath(); // slim leaning body
      ctx.moveTo(cx + r * 0.45, cy - r * 1.1); ctx.lineTo(cx + r * 0.75, cy + r);
      ctx.lineTo(cx - r * 0.55, cy + r); ctx.lineTo(cx - r * 0.35, cy - r * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; // scarf streaming back
      ctx.beginPath(); ctx.moveTo(cx + r * 0.3, cy - r * 0.85);
      ctx.quadraticCurveTo(cx - r * 0.9, cy - r * 0.7, cx - r * 1.3, cy - r * 0.1); ctx.stroke();
    }
  }
  CB.drawUnitIcon = function (ctx, cls, cx, cy, r) {
    const c = CB.CLASSES[cls];
    ctx.fillStyle = c.side === 'player' ? '#123c46' : '#471a1a';
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.28, 0, 7); ctx.fill();
    ctx.strokeStyle = c.side === 'player' ? CB.COLORS.playerLight : CB.COLORS.enemyLight;
    ctx.lineWidth = 2.5; ctx.stroke();
    silhouette(ctx, cls, cx, cy + r * 0.12, r * 0.72, c.color, '#1c1712');
  };

  CB.drawUnits = function (ctx, G, time) {
    const sorted = [...G.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
    for (const u of sorted) {
      const c = CB.tileCenter(u.x, u.y);
      const cx = u.px !== null && u.px !== undefined ? u.px : c.x;
      const cy = u.py !== null && u.py !== undefined ? u.py : c.y;
      const bob = G.frozen ? 0 : Math.sin(time / 420 + u.id * 1.7) * 1.6;
      // Shadow + side base ring
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(cx, cy + 24, 21, 7, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = u.side === 'player' ? '#57c7de' : '#ff6b57';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(cx, cy + 23, 22, 8, 0, 0, 7); ctx.stroke();
      if (G.selected && G.selected.id === u.id) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]); ctx.lineDashOffset = G.frozen ? 0 : -time / 40;
        ctx.beginPath(); ctx.arc(cx, cy + bob, 30, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (G.activeEnemy && G.activeEnemy.id === u.id) {
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cx, cy + bob, 30, 0, 7); ctx.stroke();
      }
      const done = u.side === 'player' && u.hasActed && G.phase === 'player';
      ctx.globalAlpha = done ? 0.55 : 1;
      CB.drawUnitIcon(ctx, u.cls, cx, cy + bob - 2, 19);
      if (u.flash > 0) {
        ctx.globalAlpha = Math.min(0.75, u.flash);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx, cy + bob - 2, 25, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.globalAlpha = 1;
      // Class letter badge
      ctx.fillStyle = u.side === 'player' ? '#0e4a5a' : '#5c1a1a';
      ctx.beginPath(); ctx.arc(cx - 20, cy - 22 + bob, 10, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f3e5c3'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(CB.CLASSES[u.cls].icon, cx - 20, cy - 21 + bob);
      // Status pips: shield value / ember charge
      if (u.shield > 0) {
        ctx.font = 'bold 14px Georgia, serif';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,30,28,0.9)';
        ctx.strokeText('\u26E8' + u.shield, cx + 4, cy - 30 + bob);
        ctx.fillStyle = '#40e0c4';
        ctx.fillText('\u26E8' + u.shield, cx + 4, cy - 30 + bob);
      }
      if (u.charged) {
        ctx.fillStyle = '#ff9a3d'; ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('\u25C6+3', cx + 23, cy + 8 + bob);
      }
      if (done) {
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px Georgia, serif';
        ctx.fillText('\u2713', cx + 21, cy + 20);
      }
      // HP bar + number under the token
      const bw = 52, bx = cx - bw / 2, by = cy + 27;
      ctx.fillStyle = 'rgba(20,14,8,0.85)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 13);
      const frac = u.hp / u.maxHp;
      ctx.fillStyle = frac > 0.5 ? '#57c75a' : frac > 0.25 ? '#e8b33d' : '#e04a3a';
      ctx.fillRect(bx, by, bw * frac, 11);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(u.hp + '/' + u.maxHp, cx, by + 6);
      ctx.textBaseline = 'alphabetic';
    }
    // Floating combat numbers
    for (const f of G.floaters) {
      ctx.globalAlpha = CB.clamp(f.ttl, 0, 1);
      ctx.font = 'bold ' + (f.big ? 30 : 23) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,14,8,0.9)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }
  };
})(window.CB);

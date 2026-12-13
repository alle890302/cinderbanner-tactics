// HUD rendering: title bar with counters, initiative strip, the one-rule
// ember banner, side panel (selected unit card, damage preview, buttons,
// combat log), help line, codex/start screen and the victory/defeat ledger.
(function (CB) {
  'use strict';
  const C = CB.COLORS;
  function panel(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill || C.panel;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = C.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  }
  CB.panelBox = panel;
  function text(ctx, str, x, y, size, color, align, bold) {
    ctx.fillStyle = color || C.parchment;
    ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }
  CB.hudText = text;

  // Fixed button rectangles; input.js hit-tests the same numbers.
  CB.BUTTONS = {
    wait: { x: 692, y: 404, w: 168, h: 50, label: 'Wait  (Space)' },
    endTurn: { x: 872, y: 404, w: 220, h: 50, label: 'END TURN  (E) \u25B6' },
    restart: { x: 1104, y: 404, w: 148, h: 50, label: 'Restart (R)' },
    start: { x: 490, y: 690, w: 300, h: 58, label: 'RAISE THE BANNER \u25B6' },
    nextMap: { x: 440, y: 578, w: 190, h: 54, label: 'NEXT MAP \u25B6' },
    again: { x: 650, y: 578, w: 190, h: 54, label: 'RESTART (R)' }
  };
  function drawButton(ctx, b, opts) {
    opts = opts || {};
    ctx.fillStyle = opts.disabled ? '#4a3d2c' : opts.primary ? '#b3541e' : '#54402a';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = opts.primary ? '#ffd166' : C.panelEdge; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 7, opts.size || 19,
      opts.disabled ? '#9a8a70' : '#ffffff', 'center', true);
  }
  CB.drawButton = drawButton;

  CB.drawTopBar = function (ctx, G) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, '#3a2a18'); grad.addColorStop(1, '#241a10');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CB.W, 64);
    ctx.fillStyle = C.emberGlow; ctx.fillRect(0, 62, CB.W, 3);
    text(ctx, '\u25C6 CINDERBANNER', 28, 42, 34, '#ffd166', 'left', true);
    const map = CB.MAPS[G.mapIdx];
    const foes = CB.alive(G, 'enemy').length, mine = CB.alive(G, 'player').length;
    const phaseLabel = G.phase === 'enemy' ? 'ENEMY PHASE' : G.phase === 'over' ? 'BATTLE OVER' : 'YOUR TURN';
    const chips = [
      ['Turn ' + G.turn, '#ffffff'],
      ['Map ' + (G.mapIdx + 1) + '/3  ' + map.name, C.parchment],
      ['Enemies left ' + foes + '/6', C.enemyLight],
      ['Banner ' + mine + '/5 alive', C.playerLight],
      [phaseLabel, G.phase === 'enemy' ? '#ff7a6b' : '#7ee08a']
    ];
    let x = 408;
    for (const [label, color] of chips) {
      ctx.font = 'bold 19px Georgia, serif';
      const w = ctx.measureText(label).width + 26;
      panel(ctx, x, 13, w, 38, '#1c130b');
      text(ctx, label, x + w / 2, 39, 19, color, 'center', true);
      x += w + 10;
    }
    // Initiative strip: every unit in speed order, active ringed, dead greyed.
    panel(ctx, 28, 72, 640, 44, '#1c130b');
    text(ctx, 'TURN ORDER', 40, 100, 15, C.muted, 'left', true);
    const order = CB.initiativeOrder(G);
    order.forEach((u, i) => {
      const cx = 168 + i * 45, cy = 94;
      ctx.globalAlpha = u.hp <= 0 ? 0.32 : 1;
      CB.drawUnitIcon(ctx, u.cls, cx, cy, 13);
      ctx.globalAlpha = 1;
      const active = (G.selected && G.selected.id === u.id) || (G.activeEnemy && G.activeEnemy.id === u.id);
      if (active) {
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7); ctx.stroke();
      }
      if (u.hp <= 0) {
        ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 9, cy - 9); ctx.lineTo(cx + 9, cy + 9);
        ctx.moveTo(cx + 9, cy - 9); ctx.lineTo(cx - 9, cy + 9); ctx.stroke();
      }
      if (u.side === 'player' && u.hasActed && u.hp > 0) {
        text(ctx, '\u2713', cx + 13, cy + 16, 14, '#7ee08a', 'center', true);
      }
    });
    // One-rule ember banner, always visible above the board.
    ctx.fillStyle = '#5c2e10';
    ctx.beginPath(); ctx.roundRect(28, 122, 640, 36, 8); ctx.fill();
    ctx.strokeStyle = C.emberGlow; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '\u25C6 EMBER RULE:  ' + CB.RULE, 348, 147, 16.5, '#ffd9a8', 'center', true);
    // Objective chip right of the strip.
    panel(ctx, 692, 72, 560, 44, '#1c130b');
    const obj = 'OBJECTIVE: Defeat all 6 enemies  \u00B7  ' + map.sub;
    text(ctx, obj, 972, 100, obj.length > 62 ? 15 : 17, C.parchment, 'center', true);
    ctx.fillStyle = '#5c2e10';
    ctx.beginPath(); ctx.roundRect(692, 122, 560, 36, 8); ctx.fill();
    ctx.strokeStyle = C.emberGlow; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'Blue = move   Red = attack range   Click a foe to strike', 972, 147, 18, '#ffd9a8', 'center', true);
  };

  CB.drawSidePanel = function (ctx, G) {
    const x = CB.PANEL_X, w = CB.PANEL_W;
    panel(ctx, x, 168, w, 512);
    const sel = G.selected;
    if (sel) {
      const c = CB.CLASSES[sel.cls];
      CB.drawUnitIcon(ctx, sel.cls, x + 52, 222, 30);
      text(ctx, sel.name + (sel.side === 'enemy' ? '  (enemy)' : ''), x + 100, 208, 27, '#ffffff', 'left', true);
      const terr = CB.TERRAIN[CB.terrainAt(G, sel.x, sel.y)];
      text(ctx, 'HP ' + sel.hp + '/' + sel.maxHp + (sel.shield ? '  \u26E8' + sel.shield : '') +
        (sel.charged ? '  \u25C6+3 charged' : '') + '   on ' + terr.name, x + 100, 236, 19, C.parchment);
      text(ctx, 'Move ' + c.move + '   Range ' + c.minR + (CB.maxRange(G, sel) > c.minR ? '-' + CB.maxRange(G, sel) : '') +
        '   ATK ' + c.atk + '   Speed ' + c.speed, x + 24, 272, 19, C.playerLight, 'left', true);
      text(ctx, c.ability, x + 24, 298, 18, C.muted);
      if (sel.side === 'player' && G.phase === 'player') {
        text(ctx, sel.hasActed ? 'Done this turn \u2713 \u2014 pick another unit (1-5).'
          : sel.hasMoved ? 'Moved. Click a red-range foe to attack, or Wait.'
          : 'Click a blue tile to move, a foe in red range to attack.',
          x + 24, 326, 18, '#ffd166', 'left', true);
      }
    } else {
      text(ctx, G.phase === 'enemy' ? 'Enemy phase \u2014 watch the red banner move\u2026'
        : 'Select a banner unit (click, or keys 1-5).', x + 24, 212, 21, '#ffffff', 'left', true);
      text(ctx, 'Forest +2 DEF \u00B7 Hill +2 DMG \u00B7 Water blocks \u00B7 Ember burns + charges.',
        x + 24, 246, 18, C.muted);
    }
    // Damage preview card.
    if (G.preview && G.previewTarget) {
      const p = G.preview, atk = sel, def = G.previewTarget;
      panel(ctx, x + 14, 338, w - 28, 58, '#3d1a12');
      ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x + 14, 338, w - 28, 58, 10); ctx.stroke();
      CB.drawUnitIcon(ctx, atk.cls, x + 48, 367, 17);
      text(ctx, '\u2694', x + 86, 376, 24, '#ffd166', 'center', true);
      CB.drawUnitIcon(ctx, def.cls, x + 122, 367, 17);
      const counterTxt = p.counter ? 'Counter ' + p.counter.dmg + ' @ ' + p.counter.hit + '%' : 'No counter';
      text(ctx, atk.name + ' \u2192 ' + def.name + ':  ' + p.hit + '% hit, ' + p.effDmg + ' dmg' +
        (p.kills ? '  \u2620 KILL' : '') + '   ' + counterTxt,
        x + 152, 362, 18, '#ffffff', 'left', true);
      const note = p.notes.length ? p.notes.join(' \u00B7 ')
        : (p.splash.length ? 'Splash 3 to ' + p.splash.map(s => s.name).join(', ') : 'Clean shot \u2014 click to confirm, Esc to cancel.');
      text(ctx, note, x + 152, 388, 16, '#ffd9a8');
    } else if (G.phase === 'enemy' || !sel) {
      const foes = CB.alive(G, 'enemy');
      text(ctx, 'FOES REMAINING ' + foes.length + '/6:', x + 24, 338, 16, C.enemyLight, 'left', true);
      foes.forEach((u, i) => {
        const fx = x + 44 + i * 88;
        CB.drawUnitIcon(ctx, u.cls, fx, 360, 15);
        text(ctx, u.hp + ' HP', fx, 386, 14, C.parchment, 'center', true);
      });
    } else if (G.hoverUnit) {
      const u = G.hoverUnit, c = CB.CLASSES[u.cls];
      text(ctx, u.name + ' \u2014 HP ' + u.hp + '/' + u.maxHp + ', ATK ' + c.atk + ', move ' + c.move +
        ', range ' + c.minR + (c.maxR > c.minR ? '-' + c.maxR : '') + '. ' + c.ability,
        x + 24, 366, 17, C.muted);
    }
    drawButton(ctx, CB.BUTTONS.wait, { disabled: !(sel && sel.side === 'player' && !sel.hasActed && G.phase === 'player') });
    drawButton(ctx, CB.BUTTONS.endTurn, { primary: true, disabled: G.phase !== 'player' });
    drawButton(ctx, CB.BUTTONS.restart, {});
    // Combat log.
    panel(ctx, x + 14, 466, w - 28, 200, '#1c130b');
    text(ctx, 'COMBAT LOG', x + 28, 492, 15, C.muted, 'left', true);
    G.log.slice(-7).forEach((line, i) => {
      text(ctx, line, x + 28, 520 + i * 21, 16.5, i === G.log.slice(-7).length - 1 ? '#ffffff' : C.parchment);
    });
    // Help line under everything.
    text(ctx, 'Click select / move / attack \u00B7 Hover = damage preview \u00B7 1-5 select \u00B7 Arrows+Enter cursor \u00B7 E end turn \u00B7 Space wait \u00B7 Esc cancel \u00B7 R restart \u00B7 C codex',
      640, 716, 18, C.muted, 'center', true);
    text(ctx, 'Terrain:  \u25B2 Hill +2 DMG, Archer +1 range    \u2663 Forest +2 DEF, -10% hit, move cost 2    \u2248 Water impassable    \u25C6 Ember burn 2, next hit +3',
      640, 746, 18, C.parchment, 'center');
    text(ctx, 'CINDERBANNER \u2014 a 3-map campaign. Win a map to march to the next; the ledger keeps your losses honest.',
      640, 776, 16, '#8a7a5c', 'center');
  };

  CB.drawCodex = function (ctx, G, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, CB.H);
    grad.addColorStop(0, '#2b1c10'); grad.addColorStop(1, '#17100a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CB.W, CB.H);
    text(ctx, '\u25C6 CINDERBANNER \u25C6', 640, 74, 52, '#ffd166', 'center', true);
    text(ctx, 'Turn-based tactics on a burning grid \u2014 5 banner units vs 6 foes, 3 maps, one ember rule.',
      640, 112, 21, C.parchment, 'center');
    ctx.fillStyle = '#5c2e10';
    ctx.beginPath(); ctx.roundRect(240, 128, 800, 42, 9); ctx.fill();
    ctx.strokeStyle = C.emberGlow; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '\u25C6 EMBER RULE:  ' + CB.RULE, 640, 156, 21, '#ffd9a8', 'center', true);
    // Five class cards.
    const order = ['lancer', 'archer', 'warden', 'mage', 'scout'];
    order.forEach((cls, i) => {
      const c = CB.CLASSES[cls], x = 48 + i * 242, y = 192;
      panel(ctx, x, y, 226, 252);
      CB.drawUnitIcon(ctx, cls, x + 113, y + 62, 34);
      text(ctx, c.name, x + 113, y + 132, 25, '#ffffff', 'center', true);
      text(ctx, 'HP ' + c.hp + '  ATK ' + c.atk, x + 113, y + 162, 19, C.playerLight, 'center', true);
      text(ctx, 'Move ' + c.move + '  Range ' + c.minR + (c.maxR > c.minR ? '-' + c.maxR : ''),
        x + 113, y + 188, 19, C.playerLight, 'center', true);
      wrap(ctx, c.ability, x + 113, y + 218, 200, 17, C.muted);
    });
    // Enemy strip + terrain legend.
    text(ctx, 'THE FOE:', 48, 492, 20, C.enemyLight, 'left', true);
    ['brute', 'hexer', 'runner'].forEach((cls, i) => {
      const c = CB.CLASSES[cls], x = 185 + i * 365;
      CB.drawUnitIcon(ctx, cls, x, 484, 20);
      text(ctx, c.name + ' HP' + c.hp + ' ATK' + c.atk + ' mv' + c.move +
        ' rg' + c.minR + (c.maxR > c.minR ? '-' + c.maxR : ''), x + 34, 492, 18, C.parchment, 'left', true);
    });
    text(ctx, 'Terrain:  \u25B2 Hill +2 DMG / Archer +1 range    \u2663 Forest +2 DEF, -10% hit, cost 2    \u2248 Water impassable    \u25C6 Ember burn 2, next hit +3',
      640, 530, 18, C.parchment, 'center');
    // Campaign map strip: three mini boards.
    CB.MAPS.forEach((map, mi) => {
      const x = 190 + mi * 320, y = 566, cell = 12;
      text(ctx, 'Map ' + (mi + 1) + ': ' + map.name, x + 65, y - 8, 19,
        mi === G.mapIdx ? '#ffd166' : C.parchment, 'center', true);
      const cols = { '.': '#8aa356', F: '#2e5c2c', H: '#b8a06a', W: '#2456a6', E: '#c25a1a' };
      map.rows.forEach((row, ry) => {
        [...row].forEach((ch, rx) => {
          ctx.fillStyle = cols[ch];
          ctx.fillRect(x + rx * cell, y + ry * cell, cell - 1, cell - 1);
        });
      });
      ctx.strokeStyle = mi === G.mapIdx ? '#ffd166' : C.panelEdge; ctx.lineWidth = 2;
      ctx.strokeRect(x - 3, y - 3, 10 * cell + 5, 8 * cell + 5);
    });
    drawButton(ctx, CB.BUTTONS.start, { primary: true, size: 23 });
    text(ctx, 'Mouse + keyboard: click select/move/attack \u00B7 1-5 select \u00B7 E end turn \u00B7 R restart',
      640, 782, 17, C.muted, 'center');
  };
  function wrap(ctx, str, cx, y, maxW, size, color) {
    ctx.font = size + 'px Georgia, serif';
    const words = str.split(' '); let line = '', ly = y;
    for (const w of words) {
      if (ctx.measureText(line + ' ' + w).width > maxW && line) {
        text(ctx, line, cx, ly, size, color, 'center'); ly += size + 5; line = w;
      } else line = line ? line + ' ' + w : w;
    }
    if (line) text(ctx, line, cx, ly, size, color, 'center');
  }

  CB.drawLedger = function (ctx, G) {
    ctx.fillStyle = 'rgba(12,8,5,0.72)'; ctx.fillRect(0, 0, CB.W, CB.H);
    panel(ctx, 340, 150, 600, 500, '#2b2118');
    ctx.strokeStyle = G.result === 'victory' ? '#ffd166' : '#ff7a6b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(340, 150, 600, 500, 12); ctx.stroke();
    const finalMap = G.mapIdx === CB.MAPS.length - 1;
    const title = G.result === 'victory'
      ? (finalMap ? '\u25C6 CAMPAIGN WON \u25C6' : '\u25C6 VICTORY \u25C6')
      : '\u2620 THE BANNER FALLS';
    text(ctx, title, 640, 222, 44, G.result === 'victory' ? '#ffd166' : '#ff7a6b', 'center', true);
    text(ctx, CB.MAPS[G.mapIdx].name + '  \u00B7  Map ' + (G.mapIdx + 1) + ' of 3' +
      (G.result === 'victory' && !finalMap ? '  \u2014 the road marches on.' : ''),
      640, 260, 21, C.parchment, 'center');
    const lost = G.units.filter(u => u.side === 'player' && u.hp <= 0).length;
    const mvp = [...G.units].filter(u => u.side === 'player').sort((a, b) => b.dealt - a.dealt)[0];
    const rows = [
      ['Turns taken', String(G.turn)],
      ['Banner units standing', CB.alive(G, 'player').length + ' / 5'],
      ['Units lost', String(lost)],
      ['Damage dealt', String(G.stats.dealt)],
      ['Damage taken', String(G.stats.taken)],
      ['MVP', mvp ? mvp.name + ' (' + mvp.dealt + ' damage)' : '\u2014'],
      ['Ember rule', 'burn 2, next hit +3 \u2014 risk for power']
    ];
    rows.forEach(([k, v], i) => {
      const y = 312 + i * 38;
      text(ctx, k, 420, y, 21, C.muted, 'left');
      text(ctx, v, 860, y, 21, '#ffffff', 'right', true);
      ctx.strokeStyle = 'rgba(138,106,59,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(420, y + 10); ctx.lineTo(860, y + 10); ctx.stroke();
    });
    if (G.result === 'victory' && !finalMap) drawButton(ctx, CB.BUTTONS.nextMap, { primary: true, size: 21 });
    else {
      const b = { ...CB.BUTTONS.again, x: 545, y: 578, label: finalMap && G.result === 'victory' ? 'NEW CAMPAIGN (R)' : 'TRY AGAIN (R)' };
      drawButton(ctx, b, { primary: true, size: 21 });
      CB.BUTTONS.againLive = b;
    }
    if (G.result === 'victory' && !finalMap) drawButton(ctx, CB.BUTTONS.again, { size: 21 });
  };
})(window.CB);

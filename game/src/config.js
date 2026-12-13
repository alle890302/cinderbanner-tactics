// CINDERBANNER — board geometry, palette and the seeded random source.
// One job: constants every other module reads, so layout numbers live in one place.
window.CB = window.CB || {};
(function (CB) {
  'use strict';
  CB.W = 1280; CB.H = 800;
  CB.COLS = 10; CB.ROWS = 8; CB.TILE = 64;
  CB.BOARD_X = 28; CB.BOARD_Y = 168;
  CB.PANEL_X = 692; CB.PANEL_W = 560;
  CB.RULE = 'End a turn on ember: burn 2, next hit +3 \u2014 risk for power.';
  CB.COLORS = {
    ink: '#1c1712', parchment: '#f3e5c3', panel: '#2b2118', panelEdge: '#8a6a3b',
    player: '#1f7a8c', playerLight: '#7fd4e6', enemy: '#a83232', enemyLight: '#ff9a7a',
    move: 'rgba(64,156,255,0.30)', attack: 'rgba(255,64,48,0.34)',
    shieldTile: 'rgba(64,224,196,0.40)', emberGlow: '#ff8c2e', gold: '#e8b33d',
    good: '#7ee08a', bad: '#ff7a6b', muted: '#c9b18a'
  };
  // Deterministic RNG (mulberry32) so ?seed= screenshots and replays are stable.
  CB.makeRng = function (seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  CB.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  CB.key = (x, y) => x + ',' + y;
  CB.inBoard = (x, y) => x >= 0 && y >= 0 && x < CB.COLS && y < CB.ROWS;
  CB.dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  CB.tileCenter = (x, y) => ({
    x: CB.BOARD_X + x * CB.TILE + CB.TILE / 2,
    y: CB.BOARD_Y + y * CB.TILE + CB.TILE / 2
  });
})(window.CB);

// Tiny WebAudio blips, created lazily on the first user gesture (autoplay-safe).
// No audio files: every sound is a short oscillator envelope.
(function (CB) {
  'use strict';
  let ctx = null;
  CB.unlockAudio = function () {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  };
  const TONES = {
    select: [660, 0.05, 'sine'], move: [330, 0.07, 'triangle'],
    hit: [180, 0.12, 'square'], miss: [520, 0.09, 'sine'],
    kill: [120, 0.25, 'sawtooth'], shield: [880, 0.12, 'sine'],
    turn: [440, 0.1, 'triangle'], win: [784, 0.3, 'triangle'], lose: [196, 0.35, 'sawtooth']
  };
  CB.sfx = function (name) {
    if (!ctx) return;
    const t = TONES[name];
    if (!t) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = t[2]; osc.frequency.value = t[0];
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t[1]);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + t[1]);
  };
})(window.CB);

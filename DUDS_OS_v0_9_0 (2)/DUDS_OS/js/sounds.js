// Todos os sons são sintetizados com a Web Audio API: nenhum arquivo de áudio.
const Sound = (() => {
  let ctx, out, enabled = false, volume = .5, last = 0;
  function ready() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    out.gain.value = volume;
    return true;
  }
  // nota: frequência inicial e final (Hz), atraso e duração (s), ganho, forma de onda
  function note(from, to, delay, length, gain, type = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + length);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + length + .02);
  }
  const sounds = {
    type: () => note(1500 + Math.random() * 500, 600, 0, .035, .09, 'square'),
    hover: () => note(900, 1500, 0, .06, .05),
    click: () => note(520, 1100, 0, .08, .18),
    open: () => { note(300, 900, 0, .16, .22); note(660, 1320, .07, .2, .14); },
    close: () => { note(800, 260, 0, .18, .2); },
    minimize: () => note(700, 180, 0, .24, .18, 'triangle'),
    maximize: () => note(240, 960, 0, .22, .16, 'triangle'),
    menu: () => [523, 659, 784].forEach((f, i) => note(f, f, i * .045, .22, .11)),
    startup: () => [392, 523, 659, 784, 1047].forEach((f, i) => note(f, f, i * .11, .7, .1))
  };
  return {
    play(name) { if (enabled && sounds[name] && ready()) sounds[name](); },
    hover() { if (performance.now() - last > 90) { last = performance.now(); this.play('hover'); } },
    set(on, level) { enabled = on; volume = level; if (out) out.gain.value = level; }
  };
})();

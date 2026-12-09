// ===== NIMOLEARN · Música (pistas creadas con ElevenLabs, carpeta music/) =====
const MUSIC = (() => {
  const FILE = { hub: "town", village: "town", island: "town", forest: "town", lake: "town", map: "town", castle: "town", library: "cave", cave: "cave", observatory: "cave", tower: "cave", boss: "cave" };
  const els = {}; let cur = null, enabled = true, playing = null; const VOL = .35;
  function el(f) { if (!els[f]) { const a = new Audio("music/" + f + ".mp3"); a.loop = true; a.preload = "none"; a.volume = 0; els[f] = a; } return els[f]; }
  function fade(a, to, done) { const step = () => { const d = to - a.volume; if (Math.abs(d) < .03) { a.volume = to; done && done(); return; } a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * .03)); setTimeout(step, 40); }; step(); }
  function start() { const f = FILE[cur] || "town"; if (playing === f) return; const old = playing && els[playing]; if (old) fade(old, 0, () => old.pause()); playing = f; const a = el(f); a.play().then(() => fade(a, VOL)).catch(() => { playing = null; }); }
  // si el navegador bloquea el audio hasta el primer clic, reintenta
  document.addEventListener("pointerdown", () => { if (enabled && cur && !playing) start(); }, true);
  return {
    play(name) { cur = name; if (enabled) start(); },
    stop() { Object.values(els).forEach(a => { a.pause(); a.volume = 0; }); playing = null; },
    toggle() { enabled = !enabled; if (!enabled) this.stop(); else start(); return enabled; },
    get on() { return enabled; }
  };
})();

// ===== NIMOLEARN · Música chiptune procedural por escenario =====
const MUSIC = (() => {
  // n: grados de la escala (0..), "-" silencio. b: bajo (grados). Escalas en semitonos.
  const MAJ = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], MIN = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15], DOR = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15], PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], HARM = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15];
  const SONGS = {
    hub:        { bpm: 118, root: 60, sc: MAJ,  lead: "square",   n: "4-2-0-2-4-4-4---3-3-3---4-6-6---", b: "0---3---4---0---" },
    forest:     { bpm: 104, root: 62, sc: MAJ,  lead: "triangle", n: "0-2-4-7-6-4-2---3-4-5-4-2-1-0---", b: "0---4---3---4---" },
    village:    { bpm: 132, root: 65, sc: MAJ,  lead: "square",   n: "0-0-4-4-5-5-4---3-3-2-2-1-1-0---", b: "0-4-0-4-3-0-4-0-" },
    library:    { bpm: 84,  root: 57, sc: DOR,  lead: "triangle", n: "0---2---4---3-2-1---3---2---0---", b: "0-------5-------" },
    lake:       { bpm: 96,  root: 64, sc: PENT, lead: "triangle", n: "0-2-4-5-4-2-0-----1-3-4-3-1-0---", b: "0---2---3---2---" },
    cave:       { bpm: 72,  root: 50, sc: MIN,  lead: "sawtooth", n: "0---1-0-----5-4-3-----2-1-0-----", b: "0-------6-------" },
    island:     { bpm: 126, root: 67, sc: PENT, lead: "square",   n: "0-2-4-2-5-4-2-0-1-3-2-1-0-----0-", b: "0-0-3-3-4-4-3-3-" },
    observatory:{ bpm: 90,  root: 59, sc: DOR,  lead: "sine",     n: "7-5-4-2-4-5-7---6-4-3-1-3-4-6---", b: "0-------4-------" },
    castle:     { bpm: 112, root: 55, sc: HARM, lead: "square",   n: "0-0-0-4---3-2-1-2-3-4-------0---", b: "0-0-0-0-4-4-4-4-" },
    tower:      { bpm: 100, root: 57, sc: HARM, lead: "square",   n: "0-4-7-6-4-2-3---0-3-6-5-3-1-2---", b: "0---5---3---4---" },
    boss:       { bpm: 160, root: 52, sc: HARM, lead: "sawtooth", n: "0-0-6-0-5-0-4-3-0-0-6-0-7-6-5-4-", b: "0000555533334444" }
  };
  let ac = null, gain = null, timer = null, cur = null, step = 0, nextT = 0, enabled = true, vol = .06;
  function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = vol; gain.connect(ac.destination); } return ac; }
  function note(freq, t, d, type, v) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(gain); o.start(t); o.stop(t + d + .02); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function tick() {
    if (!cur) return;
    const s = SONGS[cur], spb = 60 / s.bpm / 2; // corcheas
    while (nextT < ac.currentTime + .25) {
      const L = s.n.length, i = step % L, ch = s.n[i];
      if (ch !== "-") { const deg = parseInt(ch, 36); const m = s.root + s.sc[deg % s.sc.length]; let len = 1; while (s.n[(i + len) % L] === "-" && len < 4) len++; note(hz(m + 12), nextT, spb * len * .9, s.lead, .5); }
      const bi = Math.floor(step / (L / s.b.length)) % s.b.length, bc = s.b[bi];
      if (bc !== "-" && step % (L / s.b.length) === 0) note(hz(s.root - 12 + s.sc[parseInt(bc, 36) % s.sc.length]), nextT, spb * 1.8, "triangle", .9);
      if (step % 4 === 2 && (cur === "boss" || cur === "village" || cur === "castle" || cur === "island")) { // percusión
        const b = ac.createBuffer(1, 2000, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < 2000; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / 2000);
        const src = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .25; src.buffer = b; src.connect(g); g.connect(gain); src.start(nextT);
      }
      nextT += spb; step++;
    }
  }
  return {
    play(name) { if (!SONGS[name]) name = "hub"; if (cur === name) return; cur = name; if (!enabled) return; try { ctx(); if (ac.state === "suspended") ac.resume(); step = 0; nextT = ac.currentTime + .05; clearInterval(timer); timer = setInterval(tick, 60); } catch (e) {} },
    stop() { clearInterval(timer); timer = null; },
    toggle() { enabled = !enabled; if (!enabled) this.stop(); else { const c = cur; cur = null; this.play(c || "hub"); } return enabled; },
    get on() { return enabled; }
  };
})();

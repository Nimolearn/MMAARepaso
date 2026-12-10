// ===== NIMOLEARN · Motor del juego =====
(() => {
const Q = new URLSearchParams(location.search);
if (Q.has("profe")) document.querySelectorAll("#game #chatlog, #game #tiles, #game #net").forEach(e => e.remove()); else document.getElementById("profp").remove();
const SALA = (Q.get("sala") || "repaso-final").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30) || "repaso-final";
const IS_PROF = Q.has("profe");
const PLAYPROF = !IS_PROF && Q.has("jugarprofe");
const BUILD = "NLB__BUILDID__";
// Si hay una versión nueva publicada, avisar para recargar (evita versiones viejas en caché)
setInterval(async () => { if (location.protocol !== "https:") return; try { const t = await fetch(location.pathname + "?nocache=" + Date.now(), { cache: "no-store" }).then(r => r.text()); const m = t.match(/NLB(\d{9,})/); if (m && "NLB" + m[1] !== BUILD && !document.querySelector("#upd")) { document.body.insertAdjacentHTML("beforeend", `<div id="upd" style="position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:70;background:#ffd84a;border:3px solid #22202b;padding:8px 12px;font-family:monospace;box-shadow:4px 4px 0 #22202b">✨ Hay una versión nueva del juego <button class="btn sm" onclick="location.reload()">Actualizar</button></div>`); } } catch (e) {} }, 60000);
const PROF_PIN = "nimo2026";
const ACCESS_KEY = "UNIRRepasoMMAA";
let SHEET_URL = Q.get("hoja") || localStorage.getItem("nimolearn_sheet") || window.NIMO_SHEET || "https://script.google.com/macros/s/AKfycbxZBqSYssKaC0p3-kJE_nYAHpH2KI4tcDYpL3_rb8_xMqJIQZAuKnovh-rR9kros-u9/exec";
const wallLive = [];
const GROUPS = (Q.get("grupos") || "1,3,5").split(",").map(s => s.trim()).filter(Boolean);
const BROKERS = ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt"];
const BASE = `nimolearn/v1/${SALA}`;
const LS = `nimolearn_${SALA}` + (PLAYPROF ? "_profe" : "");
const COIN = { first: 15, retry: 8, open: 12, resource: 10, quick: 8, crystal: 25, chat: 1, chatMax: 10, kudos: 5 };
const ALL = WORLDS.concat([TOWER]);
const WBYID = Object.fromEntries(ALL.map(w => [w.id, w]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => Date.now();
const FOX = new Image(); FOX.src = window.FOX_SRC;

// ---------- Sonido chiptune ----------
let AC = null, muted = false;
function beep(f = 660, d = .08, type = "square", v = .05, delay = 0) {
  if (muted) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + delay; o.start(t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.stop(t + d + .02); } catch (e) {}
}
const sfx = {
  ok() { beep(660, .08); beep(880, .08, "square", .05, .08); beep(1320, .12, "square", .05, .16); },
  bad() { beep(220, .15, "sawtooth", .04); beep(170, .2, "sawtooth", .04, .12); },
  coin() { beep(988, .06, "square", .04); beep(1319, .12, "square", .04, .06); },
  talk() { beep(520 + Math.random() * 80, .03, "square", .02); },
  door() { beep(330, .08, "triangle", .06); beep(494, .08, "triangle", .06, .08); beep(660, .14, "triangle", .06, .16); },
  crystal() { [523, 659, 784, 1046, 1318].forEach((f, i) => beep(f, .14, "square", .04, i * .09)); }
};

// ---------- Estado ----------
let me = null;
function save() { if (me) localStorage.setItem(LS, JSON.stringify(me)); }
let svT = null; function saveSoon() { clearTimeout(svT); svT = setTimeout(save, 400); }
function load() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
function lookOf(p) { const s = SKINS.find(k => k.id === p.skin) || SKINS[0], g = p.g === "chica" ? "chica" : "chico", base = s.id === "aprendiz"; return { g, skirt: g === "chica" && base, tone: TONES[p.tone || 0], hair: HAIRS[p.hair || 0], shirt: base && g === "chica" ? "#e07a5f" : s.shirt, pants: base && g === "chica" ? "#3d5a80" : s.pants, hat: s.hat, hatc: s.hatc, cape: s.cape }; }
const MY_EMOS = ["🦊","🐱","🐶","🐼","🐸","🦄","🐙","🦉","🐝","🌵","🌻","🍕","⚽","🎸","🚀","⭐","🔥","💎","🎮","📚"];
function emoBtns(cur) { return MY_EMOS.map(e => `<button type="button" class="emb ${cur === e ? "on" : ""}" data-e="${e}">${e}</button>`).join(""); }
function genBtns(cur) { return [["chica", "👧🏻 Chica"], ["chico", "🧒🏻 Chico"]].map(([v, l]) => `<button type="button" class="btn sm gen ${cur === v ? "on" : ""}" data-g="${v}">${l}</button>`).join(""); }
function crystals(p) { return ALL.filter(w => p.boss && p.boss[w.id]).map(w => w.id); }
const ABIL = [
  { w: 1, id: "joker", ic: "🃏", name: "Comodín", desc: "3 usos por mundo: elimina opciones incorrectas o coloca 2 elementos bien." },
  { w: 2, id: "tp", ic: "🌀", name: "Teletransporte", desc: "Viaja al lado de un compañero (si ese mundo ya lo tienes desbloqueado)." },
  { w: 3, id: "hint", ic: "🔍", name: "Lupa de criterios", desc: "Muestra una pista antes de responder." },
  { w: 4, id: "heart", ic: "❤️", name: "Corazón extra", desc: "Pasas a tener 4 vidas." },
  { w: 5, id: "boots", ic: "👟", name: "Botas de eco", desc: "Te mueves más rápido." },
  { w: 6, id: "magnet", ic: "🧲", name: "Imán de monedas", desc: "+50 % de monedas en los retos." },
  { w: 7, id: "shield", ic: "🛡️", name: "Escudo de datos", desc: "El primer fallo contra cada guardián no quita vida." },
  { w: 8, id: "skip", ic: "⏭️", name: "Pase de plan", desc: "1 vez por mundo: salta un reto (cuenta como hecho, sin monedas)." },
  { w: 9, id: "aura", ic: "✨", name: "Aura de leyenda", desc: "Brillas en dorado. ¡Has dominado la evaluación!" }
];
const SKIN_ABIL = { exploradora: ["boots"], maga: ["hint"], caballero: ["shield"], pirata: ["magnet"], astro: ["tp"], ninja: ["joker"], robot: ["skip"], zorro: ["heart"], leyenda: ["heart", "magnet", "aura"] };
function skinHas(a) { return !!(me && (SKIN_ABIL[me.skin] || []).includes(a)); }
function has(a) { return !!(me && (skinHas(a) || me.boss && me.boss[ABIL.find(x => x.id === a).w])); }
function skinPerk(id) { return (SKIN_ABIL[id] || []).map(a => { const x = ABIL.find(b => b.id === a); return x.ic + " " + x.name; }).join(" + "); }
function maxLives() { return has("heart") ? 4 : 3; }
function inWorld(p, wid) { const w = WBYID[wid]; return w ? w.challenges.filter(c => p.done && p.done[c.id]).length : 0; }
function unlocked(wid, p = me) { if (!wid || wid === 1 || wid === 10 || p.allOpen) return true; if (wid === 9) return crystals(p).length >= 4 || Object.keys(p.done || {}).length >= 30; return inWorld(p, wid - 1) >= 3 || (p.boss && p.boss[wid - 1]); }
function doneCount(p) { return Object.keys(p.done || {}).length; }
function totalChallenges() { return ALL.reduce((a, w) => a + w.challenges.length, 0); }

// ---------- Mapas ----------
const HUB = [
  "####################",
  "#WW1WWWW2BBW3WWW4WW#",
  "#..................#",
  "#..p.....N......p..#",
  "#...DD...DD...DD...#",
  "5..................7",
  "#...DD...DD...DD...#",
  "#..................#",
  "#...DD...DD...DD...#",
  "6..................8",
  "#..................#",
  "#..F....R....A...T.#",
  "#..................#",
  "#........99........#",
  "###############X####"
];
const DOORS = { 10: [15, 14], 1: [3, 1], 2: [8, 1], 3: [12, 1], 4: [16, 1], 5: [0, 5], 6: [0, 9], 7: [19, 5], 8: [19, 9], 9: [9, 13] };
function doorSpawn(id) { if (id === 10) return [15, 12]; const [x, y] = DOORS[id]; if (y === 1) return [x, 2]; if (x === 0) return [1, y]; if (x === 19) return [18, y]; return [9, 12]; }

const mapCache = {};
function getMap(wid) {
  if (mapCache[wid]) return mapCache[wid];
  let m;
  if (wid === 0) m = buildHub(); else if (wid === 10) m = buildPatio(); else { m = buildWorld(WBYID[wid]); addExtras(m, WBYID[wid]); if (MISIONES[wid]) addMision(m); if (CASOS[wid]) addCaso(m); }
  return (mapCache[wid] = m);
}
function buildHub() {
  const tiles = [], npcs = [], portals = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = HUB[y][x]; let t = "g";
    if (ch === "#" || ch === "W" || ch === "B") t = ch === "B" ? "board" : "wall";
    else if (ch === "D") t = "desk"; else if (ch === "p") t = "plant";
    else if (/[1-9]/.test(ch)) { t = "door"; portals.push({ x, y, to: +ch }); }
    else if (ch === "X") { t = "door"; portals.push({ x, y, to: 10 }); }
    else if (ch === "N") npcs.push({ x, y, kind: "nimo" });
    else if (ch === "T") npcs.push({ x, y, kind: "shop" });
    else if (ch === "F") npcs.push({ x, y, kind: "fountain" });
    else if (ch === "A") npcs.push({ x, y, kind: "arena" });
    else if (ch === "R") npcs.push({ x, y, kind: "recreo" });
    tiles.push(t);
  }
  return { theme: THEMES.hub, tiles, npcs, portals, wid: 0 };
}
function buildWorld(w) {
  const th = THEMES[w.theme];
  const npcs = w.challenges.map(c => ({ x: c.pos[0], y: c.pos[1], ch: c }));
  (QUICK[w.id] || []).forEach((q, i) => npcs.push({ x: i ? 12 : 7, y: i ? 12 : 2, quick: q, qid: `${w.id}q${i}` }));
  npcs.push({ x: 10, y: 1, kind: "boss" });
  if (TEMA_RESUMEN[w.id]) npcs.push({ x: 8, y: 12, kind: "sign" });
  const start = [10, 13];
  const clear = new Set();
  const keep = (x, y) => clear.add(x + "," + y);
  npcs.forEach(n => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) keep(n.x + dx, n.y + dy); });
  for (let y = 11; y < 15; y++) for (let x = 8; x <= 12; x++) keep(x, y);
  for (let y = 1; y <= 3; y++) for (let x = 8; x <= 12; x++) keep(x, y);
  let tiles;
  const STRUCT = { library: 1, castle: 1, observatory: 1, tower: 1, village: 1 };
  for (let dens = STRUCT[w.theme] ? .04 : (w.theme === "cave" ? .3 : .2); dens >= 0; dens -= .04) {
    tiles = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      let t = "g";
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) t = "ob";
      else if (!clear.has(x + "," + y)) { const r = hash(x, y, w.id * 13); if (r < dens) t = "ob"; else if (r > .86) t = "deco"; }
      tiles.push(t);
    }
    layoutWorld(w.theme, tiles, clear, w.id, npcs);
    tiles[14 * MW + 10] = "exit";
    // conectividad
    const blocked = new Set(npcs.map(n => n.x + "," + n.y));
    const seen = new Set([start.join(",")]); const qq = [start];
    while (qq.length) { const [x, y] = qq.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const nx = x + a, ny = y + b, k = nx + "," + ny; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || seen.has(k) || blocked.has(k)) return; const t = tiles[ny * MW + nx]; if (t === "ob") return; seen.add(k); qq.push([nx, ny]); }); }
    const ok = npcs.every(n => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has((n.x + a) + "," + (n.y + b))));
    if (ok) break;
  }
  return { theme: th, tiles, npcs, portals: [{ x: 10, y: 14, to: 0 }], wid: w.id };
}
// Diseños propios de cada mundo para que no se parezcan
function layoutWorld(theme, tiles, clear, wid, npcs) {
  const set = (x, y, t, force) => { if (x <= 0 || y <= 0 || x >= MW - 1 || y >= MH - 1) return; if (!force && clear.has(x + "," + y) && (t === "ob" || t === "wat")) return; tiles[y * MW + x] = t; };
  const pathV = (x, y0, y1, t) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) set(x, y, t || "pth", true); };
  const pathH = (y, x0, x1, t) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) set(x, y, t || "pth", true); };
  if (theme === "forest") { // camino serpenteante entre árboles
    let x = 10; for (let y = 13; y >= 2; y--) { set(x, y, "pth", true); if (y % 3 === 0) { const nx = x + (hash(x, y, wid) < .5 ? -2 : 2); pathH(y, x, Math.max(3, Math.min(16, nx))); x = Math.max(3, Math.min(16, nx)); } }
    for (let y = 1; y < MH - 1; y++) [1, MW - 2].forEach(xx => set(xx, y, "ob"));
  } else if (theme === "village") { // calles en cruz y casas en manzanas
    pathV(10, 1, 13); pathH(7, 1, 18);
    [[3, 3], [6, 3], [14, 3], [17, 3], [3, 10], [6, 10], [14, 10], [17, 10], [3, 5], [16, 5], [4, 12], [15, 12]].forEach(([a, b]) => set(a, b, "ob"));
  } else if (theme === "library") { // pasillos de estanterías
    [4, 7, 10].forEach(y => { for (let x = 2; x <= 17; x++) if (x !== 9 && x !== 10 && x !== 11 && x !== 5 && x !== 14) set(x, y, "ob"); });
    pathV(10, 2, 13, "crp");
  } else if (theme === "lake") { // gran lago con puente de madera
    for (let y = 3; y <= 10; y++) for (let x = 3; x <= 16; x++) { const dx = (x - 9.5) / 6.5, dy = (y - 6.5) / 3.6; if (dx * dx + dy * dy < 1) set(x, y, "wat"); }
    pathV(10, 2, 13, "brg"); pathH(7, 3, 16, "brg");
  } else if (theme === "cave") { // paredes de roca gruesas y cristales
    for (let y = 1; y < MH - 1; y++) { set(1, y, "ob"); set(18, y, "ob"); if (y % 4 === 0) { set(2, y, "ob"); set(17, y, "ob"); } }
    pathV(10, 2, 13, "pth");
  } else if (theme === "island") { // isla rodeada de mar
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const dx = (x - 9.5) / 9.2, dy = (y - 7) / 6.6; if (dx * dx + dy * dy > 1 && !(x === 10 && y >= 12)) set(x, y, "wat", !clear.has(x + "," + y)); }
    pathV(10, 2, 13, "pth");
  } else if (theme === "observatory") { // consolas en anillo y telescopio
    for (let a = 0; a < 16; a++) { const ang = a / 16 * Math.PI * 2, x = Math.round(10 + Math.cos(ang) * 6), y = Math.round(7 + Math.sin(ang) * 4); if (a % 4 !== 1) set(x, y, "ob"); }
    pathV(10, 2, 13, "crp");
  } else if (theme === "castle") { // gran salón: columnas y alfombra roja
    for (let y = 3; y <= 11; y += 2) { set(5, y, "ob"); set(14, y, "ob"); }
    pathV(10, 2, 13, "crp"); pathV(9, 2, 13, "crp");
  } else if (theme === "tower") { // círculo de antorchas y runas
    for (let a = 0; a < 12; a++) { const ang = a / 12 * Math.PI * 2, x = Math.round(10 + Math.cos(ang) * 7), y = Math.round(7 + Math.sin(ang) * 5); if (a % 3) set(x, y, "ob"); }
    pathV(10, 2, 13, "crp");
  }
  // garantizar acceso: columna central y un pasillo desde cada personaje
  const walk = theme === "lake" ? "brg" : (theme === "library" || theme === "observatory" || theme === "castle" || theme === "tower") ? "g" : "pth";
  const isW = (x, y) => { const t = tiles[y * MW + x]; return t !== "ob" && t !== "wat"; };
  for (let y = 2; y <= 13; y++) if (!isW(10, y)) set(10, y, walk, true);
  (npcs || []).forEach(n => { if (n.kind === "boss") return; const y = n.y + 1 < MH - 1 ? n.y + 1 : n.y - 1; const a = Math.min(n.x, 10), b = Math.max(n.x, 10); for (let x = a; x <= b; x++) if (!isW(x, y)) set(x, y, walk, true); });
}
function solid(m, x, y) {
  if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
  const t = m.tiles[y * MW + x];
  if (t === "ob" || t === "wat" || t === "wall" || t === "board" || t === "desk" || t === "plant" || (t === "deco" && m.wid === 10)) return true;
  return m.npcs.some(n => n.x === x && n.y === y);
}

// ---------- Render ----------
const cv = $("#cv"), cx = cv.getContext("2d");
cv.width = MW * T * S; cv.height = MH * T * S; cx.imageSmoothingEnabled = false;
let world = 0, player = { x: 10, y: 8, px: 10 * T, py: 8 * T, dir: "down", moving: false, frame: 0, path: [] };
const others = {}; // id -> presence

function drawMap(c, m, t) {
  const th = m.theme;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const tt = m.tiles[y * MW + x];
    if (m.wid === 0) { drawHubTile(c, tt, x, y, t); if (tt === "desk") drawDeskTile(c, x, y, deskKey(0, x, y)); continue; }
    if (tt === "desk") { drawGround(c, th, x, y); drawDeskTile(c, x, y, deskKey(m.wid, x, y)); continue; }
    drawGround(c, th, x, y);
    if (tt === "pth") { R(c, th.pth || "#d8c08a", x * T, y * T, T, T); R(c, "rgba(0,0,0,.08)", x * T + (x * 7 % 11), y * T + (y * 5 % 13), 2, 2); }
    if (tt === "crp") { R(c, th.crp || "#b23a48", x * T, y * T, T, T); R(c, "#ffd84a", x * T, y * T, 1, T); R(c, "#ffd84a", x * T + 15, y * T, 1, T); }
    if (tt === "brg") { R(c, "#9a6a3a", x * T, y * T, T, T); for (let k = 0; k < 4; k++) R(c, "#7a5028", x * T, y * T + k * 4 + 3, T, 1); }
    if (tt === "wat") drawObstacle(c, THEMES.lake, x, y, t);
    if (tt === "deco") drawDeco(c, th, x, y, t);
    if (tt === "ob") drawObstacle(c, th, x, y, t);
    if (tt === "exit") { R(c, "#1b1730", x * T, y * T, T, T); R(c, "#ffd84a", x * T + 3, y * T + 2, 10, 2); c.fillStyle = "rgba(255,216,74," + (.4 + Math.sin(t / 200) * .3) + ")"; c.fillRect(x * T + 2, y * T + 4, 12, 12); }
  }
}
function drawHubTile(c, tt, x, y, t) {
  const P = x * T, Q = y * T;
  if (tt === "wall") { R(c, y <= 1 ? "#6d5a8e" : "#5b4a78", P, Q, T, T); if (y === 1) { R(c, "#8a76ad", P, Q, T, 3); R(c, "#4a3b66", P, Q + 14, T, 2); } return; }
  // suelo de madera
  R(c, (x + y) % 2 ? "#e2c48f" : "#d9b981", P, Q, T, T); R(c, "rgba(0,0,0,.06)", P, Q + 15, T, 1);
  if (tt === "board") { R(c, "#5b4a78", P, Q, T, T); R(c, OUT, P, Q + 2, T, 11); R(c, "#2f6b4a", P, Q + 3, T, 9); c.fillStyle = "#e8f5e9"; if (x % 2) { c.fillRect(P + 2, Q + 5, 10, 1); c.fillRect(P + 2, Q + 8, 7, 1); } else { c.fillRect(P + 3, Q + 5, 9, 1); c.fillRect(P + 5, Q + 8, 6, 1); } }
  if (tt === "desk") { R(c, OUT, P, Q + 3, T, 11); R(c, "#a86b3a", P + 1, Q + 4, 14, 7); R(c, "#8a5528", P + 1, Q + 10, 14, 3); R(c, "#ffffff", P + 4, Q + 5, 5, 3); }
  if (tt === "plant") { R(c, OUT, P + 4, Q + 9, 8, 7); R(c, "#c0603a", P + 5, Q + 10, 6, 5); R(c, "#2f8a45", P + 3, Q + 2, 10, 8); R(c, "#4cc06e", P + 5, Q + 3, 4, 3); }
  if (tt === "door") {
    const id = (mapCache[0].portals.find(p => p.x === x && p.y === y) || {}).to || 9;
    const w = WBYID[id]; const th = THEMES[w.theme];
    R(c, OUT, P, Q, T, T); R(c, th.g1, P + 2, Q + 2, 12, 14);
    c.fillStyle = `rgba(255,255,255,${.25 + Math.sin(t / 300 + id) * .2})`; c.fillRect(P + 3, Q + 3, 10, 12);
    R(c, "#ffd84a", P + 5, Q - 0, 6, 2);
    if (me && crystals(me).includes(id)) { R(c, "#7df9ff", P + 6, Q + 6, 4, 4); R(c, "#fff", P + 6, Q + 6, 1, 1); }
    else if (me && !unlocked(id)) { R(c, OUT, P + 5, Q + 6, 6, 6); R(c, "#ffd84a", P + 6, Q + 8, 4, 3); R(c, "#ffd84a", P + 6, Q + 5, 1, 3); R(c, "#ffd84a", P + 9, Q + 5, 1, 3); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = "bold 18px 'Press Start 2P', monospace"; c.fillStyle = "#fff"; c.strokeStyle = OUT; c.lineWidth = 4; const lx = (P + 4) * S, ly = (Q + 13) * S; const lab = id === 9 ? "T" : id === 10 ? "P" : String(id); c.strokeText(lab, lx, ly); c.fillText(lab, lx, ly); c.restore();
  }
}
function drawNPC(c, n, t) {
  const X = n.x * T, Y = n.y * T;
  if (n.kind === "obst") return drawObst(c, n, t);
  if (n.kind === "mision") return drawMisionNpc(c, n, t);
  if (n.kind === "caso") { drawChar(c, X, Y, "down", 0, NPC_LOOKS[3] || NPC_LOOKS[1]); if (casoNext(world) >= 0) bubble(c, X, Y, "!", t); return; }
  if (n.kind === "sign2") { R(c, "#1b1730", X + 2, Y + 2, 12, 9); R(c, "#c98b3a", X + 3, Y + 3, 10, 7); R(c, "#1b1730", X + 7, Y + 11, 2, 5); R(c, "#fff", X + 5, Y + 5, 6, 1); R(c, "#fff", X + 5, Y + 7, 4, 1); return; }
  if (n.kind === "nimo") { drawFox(c, X, Y, t); return bubble(c, X, Y, "?", t); }
  if (n.kind === "shop") { R(c, OUT, X - 2, Y + 4, 20, 12); R(c, "#d63a3a", X - 1, Y + 5, 18, 3); R(c, "#ffffff", X + 2, Y + 5, 3, 3); R(c, "#ffffff", X + 9, Y + 5, 3, 3); R(c, "#c98b3a", X - 1, Y + 8, 18, 7); drawChar(c, X, Y - 6, "down", 0, { tone: TONES[1], hair: HAIRS[4], shirt: "#ffd84a", pants: "#3a3a5a", hat: "wizard", hatc: "#e86ab0" }); return bubble(c, X, Y - 4, "$", t); }
  if (n.kind === "arena") { const f = Math.floor(t / 200) % 2; R(c, OUT, X - 1, Y - 6, 18, 22); R(c, "#7a6f9b", X, Y - 5, 16, 20); R(c, "#9d93c2", X, Y - 5, 16, 3); R(c, "#1e1640", X + 4, Y + 1, 8, 14); R(c, "#4a3b78", X + 5, Y + 2, 6, 13); R(c, "#ffd84a", X + 7, Y + 4 + f, 2, 2); R(c, OUT, X + 3, Y - 12, 10, 7); R(c, "#e63946", X + 4, Y - 11, 8, 5); R(c, "#fff", X + 5, Y - 10, 1, 3); R(c, "#fff", X + 10, Y - 10, 1, 3); R(c, "#fff", X + 6, Y - 9, 4, 1); nameTag(c, X, Y - 10, "⚔️ Desafío", "#ffd84a"); return; }
  if (n.kind === "recreo") { const f = Math.floor(t / 180) % 4, cols = ["#7df9ff", "#ff4dd2", "#ffd84a", "#5ad17a"];
    R(c, OUT, X + 1, Y - 8, 14, 24); R(c, "#6a3fc9", X + 2, Y - 7, 12, 22); R(c, "#8f63ff", X + 2, Y - 7, 12, 3); R(c, OUT, X + 3, Y - 3, 10, 8); R(c, "#12102a", X + 4, Y - 2, 8, 6); R(c, cols[f], X + 5 + f, Y, 2, 2); R(c, cols[(f + 2) % 4], X + 9 - f, Y - 1, 1, 1);
    R(c, "#4a2a99", X + 2, Y + 6, 12, 4); R(c, OUT, X + 5, Y + 4, 1, 3); R(c, "#e63946", X + 4, Y + 3, 3, 2); R(c, "#ffd84a", X + 9, Y + 6, 2, 2); R(c, "#7df9ff", X + 11, Y + 6, 2, 2);
    nameTag(c, X, Y - 10, "🕹️ Recreo", "#7df9ff"); return; }
  if (n.kind === "fountain") { R(c, OUT, X, Y + 4, 16, 12); R(c, "#9aa4b5", X + 1, Y + 5, 14, 10); R(c, "#5aaee8", X + 3, Y + 7, 10, 5); const f = Math.floor(t / 150) % 3; R(c, "#a8dcff", X + 7, Y - f, 2, 7 + f); R(c, "#ff5a7a", X + 6, Y - 6, 4, 3); R(c, "#ff5a7a", X + 5, Y - 5, 6, 2); nameTag(c, X, Y - 8, "❤️ Fuente de la vida", "#ff9db0"); return; }
  if (n.kind === "sign") { R(c, OUT, X + 7, Y + 8, 3, 8); R(c, "#8a5a2b", X + 8, Y + 9, 1, 7); R(c, OUT, X, Y, 16, 10); R(c, "#d9a55b", X + 1, Y + 1, 14, 8); R(c, "#8a5a2b", X + 3, Y + 3, 10, 1); R(c, "#8a5a2b", X + 3, Y + 5, 8, 1); return bubble(c, X, Y + 2, "!", t); }
  if (n.kind === "boss") { drawBoss(c, X - 8, Y - 14, 1, t, m_th(), !bossReady(world)); return; }
  if (n.quick) { drawSpecial(c, X, Y, 10, t, "#f7c86a"); if (!me.done[n.qid]) bubble(c, X, Y, "?", t); return; }
  const ch = n.ch, look = ch.look;
  if (look === 12) drawFox(c, X, Y, t);
  else if (NPC_LOOKS[look]) drawChar(c, X, Y, "down", Math.floor(t / 600) % 2 ? 0 : 0, NPC_LOOKS[look]);
  else drawSpecial(c, X, Y, look, t, ({ 1: "#9ad8ff", 5: "#c9a0ff", 7: "#7df9ff", 9: "#ffd0f0" })[world]);
  if (!me.done[ch.id]) bubble(c, X, Y, "!", t); else { R(c, "#2fb36a", X + 11, Y - 4, 6, 6); R(c, "#fff", X + 12, Y - 2, 1, 1); R(c, "#fff", X + 13, Y - 1, 1, 1); R(c, "#fff", X + 14, Y - 3, 1, 2); }
}
function drawFox(c, X, Y, t) { const b = Math.floor(t / 400) % 2; R(c, "rgba(0,0,0,.2)", X + 2, Y + 14, 12, 2); if (FOX.complete) c.drawImage(FOX, X, Y - 1 - b, 16, 16); }
function bubble(c, X, Y, s, t) { const b = Math.floor(t / 300) % 2; R(c, OUT, X + 10, Y - 7 - b, 7, 8); R(c, "#ffffff", X + 11, Y - 6 - b, 5, 6); c.fillStyle = s === "!" ? "#e63946" : s === "$" ? "#2a9d8f" : "#3a5bd9"; if (s === "!") { c.fillRect(X + 13, Y - 5 - b, 1, 3); c.fillRect(X + 13, Y - 1 - b, 1, 1); } else if (s === "$") { c.fillStyle = "#c98a1a"; c.fillRect(X + 12, Y - 6 - b, 3, 6); c.fillRect(X + 11, Y - 5 - b, 5, 4); c.fillStyle = "#ffd84a"; c.fillRect(X + 12, Y - 5 - b, 3, 4); c.fillStyle = "#fff6b0"; c.fillRect(X + 12, Y - 5 - b, 1, 2); c.fillStyle = "#c98a1a"; c.fillRect(X + 13, Y - 4 - b, 1, 2); } else if (s === "?") { c.fillRect(X + 12, Y - 5 - b, 3, 1); c.fillRect(X + 14, Y - 4 - b, 1, 1); c.fillRect(X + 13, Y - 3 - b, 1, 1); c.fillRect(X + 13, Y - 1 - b, 1, 1); } else { c.fillRect(X + 12, Y - 5 - b, 3, 1); c.fillRect(X + 12, Y - 4 - b, 1, 1); c.fillRect(X + 12, Y - 3 - b, 3, 1); c.fillRect(X + 14, Y - 2 - b, 1, 1); c.fillRect(X + 12, Y - 1 - b, 3, 1); } }

function nameTag(c, X, Y, txt, col) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = "bold 13px 'Press Start 2P', monospace"; c.font = "bold 14px VT323, monospace";
  const w = c.measureText(txt).width + 8, x = (X + 8) * S - w / 2, y = (Y - 6) * S - 16;
  c.fillStyle = "rgba(27,23,48,.8)"; c.fillRect(x, y, w, 16); c.fillStyle = col || "#fff"; c.fillText(txt, x + 4, y + 12); c.restore();
}

let lastT = 0;
function render(t) {
  const m = getMap(world);
  cx.setTransform(S, 0, 0, S, 0, 0);
  drawMap(cx, m, t);
  if (voice.on && !IS_PROF) { cx.save(); cx.beginPath(); cx.rect(player.px - VR * T, player.py - VR * T, (2 * VR + 1) * T, (2 * VR + 1) * T); cx.fillStyle = "rgba(127,208,255,.10)"; cx.fill(); cx.setLineDash([4, 4]); cx.strokeStyle = "rgba(127,208,255,.7)"; cx.lineWidth = 1; cx.stroke(); cx.restore(); }
  // entidades ordenadas por y
  const ents = [];
  drawTraps(cx, m);
  m.npcs.forEach(n => ents.push({ y: n.y * T, f: () => drawNPC(cx, n, t) }));
  Object.values(others).forEach(o => { if (o.world !== world || now() - o.seen > 15000) return; o.rx += (o.x * T - o.rx) * .25; o.ry += (o.y * T - o.ry) * .25; const mv = Math.abs(o.x * T - o.rx) + Math.abs(o.y * T - o.ry) > 1; if (o.pet) ents.push({ y: o.ry - 1, f: () => drawPet(cx, o.rx - 8, o.ry + 4, o.pet, t) }); ents.push({ y: o.ry, f: () => { const [mx, my] = bodyOff(o.id, o.mood, t); const ex = exprOf(o.id, o.mood); drawChar(cx, o.rx + mx, o.ry + my, ex && !mv ? "down" : o.dir || "down", mv ? Math.floor(t / 120) : 0, Object.assign({}, lookOf(o), { expr: ex })); moodBadge(cx, o.rx, o.ry, o.mood, t); emoFloat(cx, o.id, o.rx, o.ry); nameTag(cx, o.rx, o.ry, o.name + (o.peer && voice.calls[o.peer] ? " 🔊" : o.media ? " 🎙" : ""), "#ffe9a8"); } }); });
  if (me.pet) { const pt = player.petPos || (player.petPos = { x: player.px, y: player.py }); const off = { up: [0, 10], down: [0, -10], left: [10, 0], right: [-10, 0] }[player.dir]; pt.x += (player.px + off[0] - pt.x) * .08; pt.y += (player.py + off[1] - pt.y) * .08; ents.push({ y: pt.y, f: () => drawPet(cx, pt.x + 2, pt.y + 4, me.pet, t) }); }
  ents.push({ y: player.py, f: () => { if (has("aura")) { cx.fillStyle = `rgba(255,216,74,${.25 + Math.sin(t / 200) * .15})`; cx.fillRect(player.px - 2, player.py - 4, 20, 22); } const [mx, my] = bodyOff(myId, me.mood, t); const ex = exprOf(myId, me.mood); drawChar(cx, player.px + mx, player.py + my, ex && !player.moving ? "down" : player.dir, player.moving ? Math.floor(t / 120) : 0, Object.assign({}, lookOf(me), { expr: ex })); moodBadge(cx, player.px, player.py, me.mood, t); emoFloat(cx, myId, player.px, player.py); nameTag(cx, player.px, player.py, me.name, "#9bf6ff"); } });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  drawFoes(cx, t);
  drawDeskTags(cx);
  if (m.theme === THEMES.cave) { const g = cx.createRadialGradient(player.px + 8, player.py + 8, 20, player.px + 8, player.py + 8, 110); g.addColorStop(0, "rgba(10,6,20,0)"); g.addColorStop(1, "rgba(10,6,20,.72)"); cx.fillStyle = g; cx.fillRect(0, 0, MW * T, MH * T); }
}

// ---------- Movimiento ----------
const keys = {};
function tryMove(dir) {
  if (player.moving || modalOpen()) return;
  player.dir = dir;
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
  const nx = player.x + d[0], ny = player.y + d[1], m = getMap(world);
  const portal = m.portals.find(p => p.x === nx && p.y === ny);
  if (portal) { if (portal.to && !unlocked(portal.to)) { blockDir = dir; player.path = []; if (now() - (lockToastT[portal.to] || 0) < 4000) return; lockToastT[portal.to] = now(); toast(portal.to === 9 ? "🔒 La Torre se abre con 4 💎 (o 30 retos hechos)" : `🔒 Supera 3 retos de <b>${esc(WBYID[portal.to - 1].name)}</b> para abrir esta puerta`); sfx.bad(); return; } enterWorld(portal.to); return; }
  if (solid(m, nx, ny)) { sendPresence(); return; }
  player.x = nx; player.y = ny; player.moving = true; sendPresence(); me.px = nx; me.py = ny; saveSoon();
  if (world) checkTrap(nx, ny);
}
function stepAnim(dt) {
  if (!player.moving) return;
  const tx = player.x * T, ty = player.y * T, sp = dt * (has("boots") ? .17 : .11);
  player.px += Math.sign(tx - player.px) * Math.min(sp, Math.abs(tx - player.px));
  player.py += Math.sign(ty - player.py) * Math.min(sp, Math.abs(ty - player.py));
  if (player.px === tx && player.py === ty) {
    player.moving = false;
    if (player.path.length) { const nxt = player.path.shift(); if (nxt === "talk") interact(); else tryMove(nxt); }
  }
}
function heldDir() { if (keys.ArrowUp || keys.w || keys.W) return "up"; if (keys.ArrowDown || keys.s || keys.S) return "down"; if (keys.ArrowLeft || keys.a || keys.A) return "left"; if (keys.ArrowRight || keys.d || keys.D) return "right"; return pad; }
let pad = null;
function loop(t) {
  const dt = Math.min(50, t - lastT); lastT = t;
  if (me && !IS_PROF) {
    if (!player.moving && !modalOpen()) { let h = heldDir(); if (blockDir) { if (h === blockDir) h = null; else blockDir = null; } if (h) { player.path = []; tryMove(h); } else if (player.path.length) { const nxt = player.path.shift(); if (nxt === "talk") interact(); else tryMove(nxt); } }
    stepAnim(dt);
    updateFoes(dt);
    render(t);
  }
  if (IS_PROF && profView) renderProf(t);
  requestAnimationFrame(loop);
}
function facing() { const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[player.dir]; return [player.x + d[0], player.y + d[1]]; }
function interact() {
  if (modalOpen()) return;
  const [fx, fy] = facing(), m = getMap(world);
  let n = m.npcs.find(n => n.x === fx && n.y === fy);
  if (!n && m.tiles[fy * MW + fx] === "desk") { sfx.talk(); return openDesk(m.wid, fx, fy); }
  if (!n) n = m.npcs.find(n => Math.abs(n.x - player.x) + Math.abs(n.y - player.y) === 1);
  if (!n) return;
  sfx.talk();
  if (n.kind === "nimo") return openNimo();
  if (n.kind === "shop") return openShop();
  if (n.kind === "arena") return openDesafio();
  if (n.kind === "obst") return interactObst(n);
  if (n.kind === "mision") return openMision(world);
  if (n.kind === "caso") return openCaso(world);
  if (n.kind === "recreo") return openRecreo();
  if (n.kind === "sign2") return dialog(PATIO.intro, "Biblioteca de estudio");
  if (n.kind === "fountain") { me.lives = maxLives(); save(); updateHud(); sfx.crystal(); return dialog("Bebes de la Fuente del Feedback... ¡Recuperas todas las vidas! ❤️ Vuelve cuando lo necesites.", "Fuente de recuperación"); }
  if (n.kind === "boss") return openBoss();
  if (n.kind === "sign") return openResumen(world);
  if (n.quick) return openQuick(n);
  if (me.done[n.ch.id]) return openChallenge(n.ch);
  talk(splitPages(`${n.ch.text}`), n.ch.npc, { look: n.ch.look }, () => openChallenge(n.ch));
}
// clic para moverse
cv.addEventListener("click", e => {
  if (!me || modalOpen()) return;
  const r = cv.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * MW), y = Math.floor((e.clientY - r.top) / r.height * MH);
  const m = getMap(world);
  const op = Object.values(others).find(o => o.world === world && now() - o.seen < 15000 && Math.abs(o.x - x) <= 0 && Math.abs(o.y - y) <= 1 && (o.y === y || o.y === y + 1));
  if (op) return openDM(op.prof ? "profe" : op.id, op.name);
  const npc = m.npcs.find(n => n.x === x && n.y === y);
  const portal = m.portals.find(p => p.x === x && p.y === y);
  const goals = [];
  if (npc) [[0, 1, "up"], [0, -1, "down"], [1, 0, "left"], [-1, 0, "right"]].forEach(([a, b, d]) => goals.push([x + a, y + b, d]));
  else if (portal) [[0, 1, "up"], [0, -1, "down"], [1, 0, "left"], [-1, 0, "right"]].forEach(([a, b, d]) => goals.push([x + a, y + b, d]));
  else goals.push([x, y, null]);
  const path = bfs(m, [player.x, player.y], goals);
  if (!path) return;
  player.path = path.moves;
  if (npc) { player.path.push(path.face); player.path.push("talk"); }
  if (portal) player.path.push(path.face);
  if (!player.moving && player.path.length) { const nxt = player.path.shift(); if (nxt === "talk") interact(); else tryMove(nxt); }
});
function bfs(m, s, goals) {
  const key = (x, y) => x + "," + y, prev = {}; const q = [s]; prev[key(...s)] = null;
  const gs = goals.filter(g => !solid(m, g[0], g[1]) || (g[0] === s[0] && g[1] === s[1]));
  while (q.length) {
    const [x, y] = q.shift();
    const g = gs.find(g => g[0] === x && g[1] === y);
    if (g) { const moves = []; let k = key(x, y); while (prev[k]) { moves.unshift(prev[k].d); k = prev[k].k; } return { moves, face: g[2] }; }
    for (const [a, b, d] of [[0, -1, "up"], [0, 1, "down"], [-1, 0, "left"], [1, 0, "right"]]) { const nx = x + a, ny = y + b, k = key(nx, ny); if (k in prev || solid(m, nx, ny)) continue; if (m.portals.some(p => p.x === nx && p.y === ny)) continue; prev[k] = { k: key(x, y), d }; q.push([nx, ny]); }
  }
  return null;
}
document.addEventListener("keydown", e => {
  if (e.target.matches("input, textarea, select")) { if (e.key === "Escape") e.target.blur(); return; }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  keys[e.key] = true;
  if (talkState) { if (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E") talkNext(); if (e.key === "Escape") talkSkip(); return; }
  if (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E") interact();
  if (e.key === "Escape") closeModal();
});
document.addEventListener("keyup", e => { keys[e.key] = false; });
document.querySelectorAll("[data-pad]").forEach(b => {
  const d = b.dataset.pad;
  const on = e => { e.preventDefault(); if (d === "a") { if (talkState) talkNext(); else interact(); } else pad = d; };
  const off = e => { e.preventDefault(); if (pad === d) pad = null; };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
});

let blockDir = null; const lockToastT = {}; // al cruzar una puerta, la tecla que sigue pulsada no te devuelve por la otra puerta
function enterWorld(to) {
  sfx.door(); blockDir = heldDir();
  const from = world;
  world = to;
  if (to === 0) { const [x, y] = doorSpawn(from || 1); place(x, y, "down"); }
  else { place(10, 13, "up"); toast(`<b>${esc(WBYID[to].name)}</b><br><small>${esc(WBYID[to].tema)}</small>`); dialog(WBYID[to].intro, WBYID[to].name); }
  me.world = world; save(); updateHud(); sendPresence(); voiceWorldChanged(); playMusic();
}
function m_th() { return world ? WBYID[world].theme : "hub"; }
function playMusic() { MUSIC.play(world ? WBYID[world].theme : "hub"); }
function place(x, y, dir) { if (me) { me.px = x; me.py = y; } player.x = x; player.y = y; player.px = x * T; player.py = y * T; player.dir = dir; player.moving = false; player.path = []; }

// ---------- HUD / toasts ----------
function updateHud() {
  if (!me) return;
  $("#hudName").textContent = me.name;
  $("#hudWorld").textContent = world ? WBYID[world].name : "Aula Nimo";
  $("#hudCoins").textContent = me.coins;
  $("#hudCrys").textContent = crystals(me).length + "/9";
  $("#hudDone").textContent = doneCount(me) - Object.keys(me.done).filter(k => k.includes("q")).length + "/" + totalChallenges();
  $("#hudLives").textContent = "❤️".repeat(Math.max(0, Math.min(me.lives, maxLives()))) + "🖤".repeat(Math.max(0, maxLives() - me.lives));
  $("#hudAbil").innerHTML = ABIL.filter(a => has(a.id)).map(a => `<span title="${esc(a.name + ": " + a.desc)}">${a.ic}</span>`).join("") || `<span title="Derrota a los guardianes para ganar habilidades" style="opacity:.5">🔒</span>`;
}
function toast(html, ms = 2600) { if ([...$("#toasts").children].some(x => x._h === html && !x.classList.contains("out"))) return; const d = document.createElement("div"); d._h = html; d.className = "toast"; d.innerHTML = html; $("#toasts").appendChild(d); setTimeout(() => d.classList.add("out"), ms); setTimeout(() => d.remove(), ms + 500); }
function addCoins(n, why, raw) { if (!raw && has("magnet")) n = Math.round(n * 1.5); me.coins += n; save(); updateHud(); sfx.coin(); toast(`🪙 +${n} ${esc(why || "")}`); sendPresence(true); }

// ---------- Modal ----------
const modal = $("#modal"), mbody = $("#mbody");
function modalOpen() { return !modal.classList.contains("hide") || !!talkState; }
function openModal(html, cls = "") { mbody.innerHTML = html; modal.className = "modal " + cls; mbody.scrollTop = 0; }
function closeModal() { if (trapLock) return toast("🕳️ Primero responde para salir de la trampa"); modal.className = "modal hide"; ttsStop(); updateHud(); }
// ---------- Leer en voz alta ----------
let ttsVoice = null;
function ttsPick() { if (!window.speechSynthesis) return null; const v = speechSynthesis.getVoices().filter(x => /^es/i.test(x.lang)); if (!v.length) return null;
  // siempre la voz más humana disponible: neuronales (Natural/Online) > Google > el resto; mejor de España
  const score = x => (/natural|online|neural/i.test(x.name) ? 100 : /google/i.test(x.name) ? 60 : /premium|enhanced|mejorada|siri|monica|mónica|jorge|marisol/i.test(x.name) ? 50 : 0) + (/es-ES/i.test(x.lang) ? 20 : /es-(MX|US|419)/i.test(x.lang) ? 8 : 0) + (/elvira|alvaro|ximena|dalia/i.test(x.name) ? 5 : 0);
  return v.slice().sort((a, b) => score(b) - score(a))[0]; }
if (window.speechSynthesis) { ttsVoice = ttsPick(); speechSynthesis.onvoiceschanged = () => { ttsVoice = ttsPick(); }; }
function ttsClean(t) { return (t || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, " ").replace(/[«»"_*▶⏭✕✔✘]/g, " ").replace(/\s+/g, " ").trim(); }
function ttsStop() { if (window.speechSynthesis) speechSynthesis.cancel(); document.querySelectorAll(".spk.on").forEach(b => b.classList.remove("on")); }
function ttsSay(text, btn) {
  if (!window.speechSynthesis) return toast("Tu navegador no puede leer en voz alta 😕");
  const was = btn && btn.classList.contains("on"); ttsStop(); if (was) return;
  const parts = ttsClean(text).split(/(?<=[.!?;:])\s+/).filter(x => /\w/.test(x)); if (!parts.length) return;
  if (btn) btn.classList.add("on");
  parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = "es-ES"; const vv = ttsPick() || ttsVoice; if (vv) { u.voice = vv; u.lang = vv.lang; } u.rate = 1; if (i === parts.length - 1) u.onend = u.onerror = () => btn && btn.classList.remove("on"); speechSynthesis.speak(u); });
}
function modalText() { const c = mbody.cloneNode(true); c.querySelectorAll("canvas, textarea, input, select, script, style, .petbar, .tools, .emobar, button:not(.opt):not(.line):not(.chip), a.btn").forEach(x => x.remove()); c.querySelectorAll("p, h2, h3, li, div, .tag, .who, .opt, .line").forEach(x => x.append(". ")); return c.textContent.replace(/(\.\s*){2,}/g, ". "); }
$("#mspk").onclick = e => { e.stopPropagation(); ttsSay(modalText(), $("#mspk")); };
$("#tspk").onclick = e => { e.stopPropagation(); if (talkState) ttsSay(talkState.pages[talkState.i], $("#tspk")); };
$("#mclose").onclick = closeModal;
function dialog(text, who, portrait) { talk(splitPages(text), who, portrait || "fox"); }

function openNimo() {
  const c = crystals(me).length;
  openModal(`<div class="dlg"><img src="${window.FOX_SRC}" class="foxbig"><div class="who">Nimo</div>
  <p>¡Hola, ${esc(me.name)}! Soy Nimo, el zorro de este aula. Hay <b>8 puertas</b>, una por tema, y abajo la <b>Torre de las Dudas</b> con lo que pedisteis en el foro.</p>
  <p><a class="btn" href="supuesto-resuelto.pdf" target="_blank" rel="noopener" download>📄 Descargar el supuesto práctico resuelto (PDF)</a></p>
  <p>Habla con quien tenga <b style="color:#e63946">!</b>, resuelve situaciones, analiza ejemplos y abre recursos. Los <b>?</b> son vecinos con dudas rápidas. Cada mundo completo te da un 💎.</p>
  <p>Ganas 🪙 resolviendo retos, escribiendo en el chat, ayudando a otros (te pueden dar 🙌) y el profe también reparte. Gástalas en la tienda 👕 de la esquina.</p>
  <p>⚔️ ¿Quieres más? Entra en la <b>Sala del Desafío</b> (abajo, junto a la tienda): saltas a la respuesta correcta mientras todo se derrumba. Es de ampliación y da monedas extra. En cada mundo hay también una ⭐ <b>misión divergente</b> (+30 🪙).</p>
  <p>🪑 Elige tu <b>escritorio</b>: ponte delante de uno libre y pulsa ESPACIO. Si no quedan, sal por la puerta <b>P</b> a la 📚 Biblioteca de estudio. Decóralo con cosas de la tienda.</p>
  <p>Llevas <b>${c}/9</b> cristales. ${c >= 8 ? "¡Ya casi eres leyenda!" : "¡A por ellos!"}</p>
  <div class="premio ${c >= 9 ? "on" : ""}">🏆 <b>Premio final:</b> ${c >= 9 ? `¡Lo has conseguido! Aquí tienes tu repaso de todos los temas. <a class="btn" href="situaciones-resueltas.pdf" target="_blank" rel="noopener" download>📘 8 situaciones resueltas (PDF)</a>` : `consigue los <b>9 💎</b> (derrota a los 8 guardianes y al de la Torre) y te daré un <b>repaso de todos los temas</b>: 8 situaciones de examen resueltas, una por tema. 🔒`}</div>
  <p class="mini">Controles: flechas/WASD para moverte, ESPACIO para hablar. También puedes hacer clic donde quieras ir.</p>
  <button class="btn" id="dok">¡Entendido!</button> <button class="btn ghost" id="dsave">💾 Código de partida</button></div>`, "small");
  $("#dok").onclick = closeModal;
  $("#dsave").onclick = () => { save(); const code = btoa(unescape(encodeURIComponent(JSON.stringify(me)))); prompt("Tu partida se guarda sola en este navegador. Para seguir en otro dispositivo, copia este código y pégalo al entrar:", code); };
}

// ---------- Retos ----------
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function head(ch) { const w = WBYID[world]; return `<div class="chead"><span class="tag">${esc(w ? w.tema : "")}</span><h2>${esc(ch.title)}</h2><div class="who">${esc(ch.npc)}</div></div><p class="ctext">${esc(ch.text).replace(/\n/g, "<br>")}</p>`; }
function linksHtml(ch) { return ch.links ? `<div class="links">${ch.links.map((l, i) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-li="${i}">🔗 ${esc(l.label)}</a>`).join("")}</div>` : ""; }
function fbBox(ok, text) { return `<div class="fb ${ok ? "ok" : "ko"}">${ok ? "✔ " : "✘ "}${esc(text || "")}</div>`; }
function finish(ch, ok, tries, text, coins) {
  const first = !me.done[ch.id];
  const before = crystals(me);
  me.done[ch.id] = { ok, tries, at: now() }; save();
  sendAnswer(ch, ok, tries, text && !["abierta", "caso", "recurso"].includes(ch.type) ? "Eligió: " + text : text);
  if (first) { addCoins(coins, "por «" + ch.title + "»"); sfx.ok(); const pp = petOf(); if (pp && pp.power === "coins") addCoins(3, "que ha encontrado " + pp.name, true); if (pp && pp.power === "heal" && me.lives < maxLives()) { me.lives++; save(); toast("🔥 " + pp.name + " te cura +1 ❤️"); } }
  const after = crystals(me);
  const nw = after.find(x => !before.includes(x));
  if (nw) setTimeout(() => { sfx.crystal(); addCoins(COIN.crystal, "¡Cristal!"); toast(`💎 ¡Cristal de <b>${esc(WBYID[nw].name)}</b>!`, 4000); chatSys(`💎 ${me.name} ha conseguido el cristal de ${WBYID[nw].name}`); }, 600);
  updateHud();
}
function helpBtn(ch) { return `<button class="btn ghost" id="help">🙋 Pedir ayuda en el chat</button>`; }
function bindHelp(ch) { const b = $("#help"); if (b) b.onclick = () => { sendChat(`🙋 Necesito ayuda con «${ch.title}» en ${WBYID[world].name}. ¿Alguien se viene?`); b.disabled = true; b.textContent = "Ayuda pedida ✔"; openSide("chat"); }; }

function loseLife() { me.lives = Math.max(0, me.lives - 1); save(); updateHud(); if (me.lives === 0) toast("💔 ¡Sin vidas! Ve a la <b>Fuente</b> del Aula o ayuda a un vecino <b>?</b> para recuperarte.", 5000); }
setInterval(() => { if (me && !IS_PROF && me.lives < maxLives()) { me.lives++; save(); updateHud(); } }, 90000);
function noLives() { openModal(`<div class="dlg"><div class="who">💔 Sin vidas</div><p>Necesitas recuperarte antes de seguir. Opciones:</p><p>⛲ Bebe de la <b>Fuente</b> del Aula (esquina inferior izquierda).<br>❓ Resuelve la duda de un <b>vecino</b> (cada acierto da +1 ❤️).<br>⏳ Espera: recuperas 1 vida cada minuto y medio.</p><button class="btn" id="dok">Vale</button> <button class="btn ghost" id="dgo">⛲ Ir a la Fuente</button></div>`, "small"); $("#dok").onclick = closeModal; $("#dgo").onclick = () => { closeModal(); const f = world; world = 0; place(4, 11, "left"); me.world = 0; save(); updateHud(); sendPresence(true); playMusic(); voiceWorldChanged(); }; }
function toolsBar(ch) {
  const b = [];
  if (has("joker") && ["situacion", "analiza", "clasifica", "ordena"].includes(ch.type) || (has("joker") && ch.options)) b.push(`<button class="btn sm ghost" id="tJoker">🃏 Comodín (${jokers()})</button>`);
  if (has("hint") && (ch.fb || ch.modelo)) b.push(`<button class="btn sm ghost" id="tHint">🔍 Pista</button>`);
  if (has("skip") && !me.done[ch.id] && !(me.skips || {})[world]) b.push(`<button class="btn sm ghost" id="tSkip">⏭️ Saltar</button>`);
  return b.length ? `<div class="tools">${b.join("")}</div>` : "";
}
function jokers() { me.jok = me.jok || {}; return me.jok[world] == null ? 3 : me.jok[world]; }
function useJoker() { me.jok = me.jok || {}; me.jok[world] = jokers() - 1; save(); }
function bindTools(ch, onJoker) {
  const j = $("#tJoker"); if (j) { if (jokers() <= 0) j.disabled = true; j.onclick = () => { if (jokers() <= 0) return; useJoker(); onJoker(); j.textContent = `🃏 Comodín (${jokers()})`; if (jokers() <= 0) j.disabled = true; sfx.coin(); }; }
  const h = $("#tHint"); if (h) h.onclick = () => { const txt = (ch.fb || ch.modelo || "").split(/[.:!]/)[0]; $("#fbz").innerHTML = `<div class="fb info">🔍 Pista: ${esc(txt)}...</div>`; h.disabled = true; };
  const sk = $("#tSkip"); if (sk) sk.onclick = () => { me.skips = me.skips || {}; me.skips[world] = 1; me.done[ch.id] = { ok: true, tries: 0, skip: true, at: now() }; save(); sendAnswer(ch, true, 0, "(saltado con Pase de plan)"); closeModal(); toast("⏭️ Reto saltado"); };
}
function openChallenge(ch) {
  if (me.lives <= 0 && !me.done[ch.id]) return noLives();
  const done = me.done[ch.id];
  let tries = 0;
  const reHint = done ? `<div class="fb ok">✔ Ya superaste este reto. Puedes repasarlo (sin monedas).</div>` : "";
  if (ch.type === "situacion" || (ch.type === "recurso" && ch.options)) {
    const opts = ch.type === "situacion" ? ch.options : ch.options;
    const order = shuffle(opts.map((o, i) => i));
    openModal(head(ch) + (ch.sheet ? sheetHtml(ch.sheet) : "") + linksHtml(ch) + (ch.question ? `<p class="q">${esc(ch.question)}</p>` : "") + reHint + toolsBar(ch) + `<div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${esc(opts[i].t)}</button>`).join("")}</div><div id="fbz"></div>${helpBtn()}`);
    bindHelp(ch);
    bindTools(ch, () => { const wr = [...mbody.querySelectorAll(".opt:not(:disabled)")].filter(b => !opts[+b.dataset.i].ok); shuffle(wr).slice(0, Math.max(1, wr.length - 1)).forEach(b => { b.disabled = true; b.style.opacity = .3; }); });
    mbody.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const o = opts[+b.dataset.i]; tries++;
      if (o.ok) { b.classList.add("good"); mbody.querySelectorAll(".opt").forEach(x => x.disabled = true); $("#fbz").innerHTML = fbBox(true, o.fb || ch.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = closeModal; if (!done) finish(ch, true, tries, o.t, tries === 1 ? (ch.type === "recurso" ? COIN.resource : COIN.first) : COIN.retry); }
      else { b.classList.add("bad"); b.disabled = true; sfx.bad(); if (!done) loseLife(); $("#fbz").innerHTML = fbBox(false, (o.fb || "No es la mejor opción.") + " ¡Prueba otra!"); if (me.lives <= 0 && !done) setTimeout(noLives, 1500); }
    });
  } else if (ch.type === "analiza") {
    openModal(head(ch) + reHint + toolsBar(ch) + `<div class="doc"><div class="doct">📄 ${esc(ch.doc.title)}</div>${ch.doc.lines.map((l, i) => `<button class="line" data-i="${i}">${esc(l)}</button>`).join("")}</div><div id="fbz"></div>${helpBtn()}`);
    bindHelp(ch);
    bindTools(ch, () => { const wr = [...mbody.querySelectorAll(".line:not(:disabled)")].filter(b => !ch.wrong.includes(+b.dataset.i)); shuffle(wr).slice(0, 2).forEach(b => { b.disabled = true; b.style.opacity = .3; }); });
    mbody.querySelectorAll(".line").forEach(b => b.onclick = () => {
      tries++; const i = +b.dataset.i;
      if (ch.wrong.includes(i)) { b.classList.add(ch.pickRight ? "good" : "found"); mbody.querySelectorAll(".line").forEach(x => x.disabled = true); $("#fbz").innerHTML = fbBox(true, ch.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = closeModal; if (!done) finish(ch, true, tries, ch.doc.lines[i], tries === 1 ? COIN.first : COIN.retry); }
      else { b.classList.add("bad"); b.disabled = true; sfx.bad(); if (!done) loseLife(); $("#fbz").innerHTML = fbBox(false, ch.pickRight ? "Ese comentario no ayuda a mejorar. ¡Busca otro!" : "Esa está bien. ¡Sigue buscando!"); }
    });
  } else if (ch.type === "clasifica") {
    const items = shuffle(ch.items.map((it, i) => ({ ...it, i })));
    const sel = {};
    const many = ch.cats.length > 4;
    openModal(head(ch) + reHint + toolsBar(ch) + `<div class="cls">${items.map(it => `<div class="crow" data-i="${it.i}"><span>${esc(it.t)}</span><div class="chips">${ch.cats.map((c, k) => `<button class="chip${many ? " sm" : ""}" data-k="${k}">${esc(c)}</button>`).join("")}</div></div>`).join("")}</div><button class="btn" id="chk">Comprobar</button><div id="fbz"></div>${helpBtn()}`);
    bindHelp(ch);
    bindTools(ch, () => { shuffle([...mbody.querySelectorAll(".crow:not(.rok)")]).slice(0, 2).forEach(r => { const i = +r.dataset.i; sel[i] = ch.items[i].c; r.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", +x.dataset.k === ch.items[i].c)); r.classList.add("rok"); }); });
    mbody.querySelectorAll(".crow").forEach(r => r.querySelectorAll(".chip").forEach(b => b.onclick = () => { if (r.classList.contains("rok")) return; r.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); b.classList.add("on"); sel[r.dataset.i] = +b.dataset.k; r.classList.remove("rko"); }));
    $("#chk").onclick = () => {
      if (Object.keys(sel).length < ch.items.length) { $("#fbz").innerHTML = fbBox(false, "Te falta clasificar alguno."); return; }
      tries++; let bad = 0;
      mbody.querySelectorAll(".crow").forEach(r => { const i = +r.dataset.i; if (sel[i] === ch.items[i].c) r.classList.add("rok"); else { r.classList.add("rko"); bad++; } });
      if (!bad) { $("#chk").remove(); $("#fbz").innerHTML = fbBox(true, ch.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = closeModal; if (!done) finish(ch, true, tries, "", tries === 1 ? COIN.first : COIN.retry); }
      else { sfx.bad(); if (!done) loseLife(); $("#fbz").innerHTML = fbBox(false, `${bad} mal colocado${bad > 1 ? "s" : ""} (en rojo). Cámbialos y vuelve a comprobar.`); }
    };
  } else if (ch.type === "ordena") {
    let order = shuffle(ch.items.map((x, i) => i)); if (order.every((v, i) => v === i)) order.reverse();
    const draw = () => { $("#ord").innerHTML = order.map((i, p) => `<div class="orow" draggable="true" data-p="${p}"><b>${p + 1}</b><span>${esc(ch.items[i])}</span><button data-up="${p}">▲</button><button data-dn="${p}">▼</button></div>`).join(""); bindOrd(); };
    openModal(head(ch) + reHint + toolsBar(ch) + `<div id="ord" class="ord"></div><button class="btn" id="chk">Comprobar</button><div id="fbz"></div>${helpBtn()}`);
    bindHelp(ch);
    bindTools(ch, () => { let fixed = 0; for (let k = 0; k < order.length && fixed < 2; k++) { if (order[k] !== k) { const p = order.indexOf(k); [order[k], order[p]] = [order[p], order[k]]; fixed++; } } draw(); });
    let dragP = null;
    function bindOrd() {
      mbody.querySelectorAll("[data-up]").forEach(b => b.onclick = () => { const p = +b.dataset.up; if (p > 0) { [order[p - 1], order[p]] = [order[p], order[p - 1]]; draw(); } });
      mbody.querySelectorAll("[data-dn]").forEach(b => b.onclick = () => { const p = +b.dataset.dn; if (p < order.length - 1) { [order[p + 1], order[p]] = [order[p], order[p + 1]]; draw(); } });
      mbody.querySelectorAll(".orow").forEach(r => { r.ondragstart = () => dragP = +r.dataset.p; r.ondragover = e => e.preventDefault(); r.ondrop = () => { const to = +r.dataset.p; const [x] = order.splice(dragP, 1); order.splice(to, 0, x); draw(); }; });
    }
    draw();
    $("#chk").onclick = () => {
      tries++; const rows = mbody.querySelectorAll(".orow"); let bad = 0;
      order.forEach((v, p) => { rows[p].classList.toggle("rok", v === p); rows[p].classList.toggle("rko", v !== p); if (v !== p) bad++; });
      if (!bad) { $("#chk").remove(); $("#fbz").innerHTML = fbBox(true, ch.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = closeModal; if (!done) finish(ch, true, tries, "", tries === 1 ? COIN.first : COIN.retry); }
      else { sfx.bad(); if (!done) loseLife(); $("#fbz").innerHTML = fbBox(false, `${bad} paso${bad > 1 ? "s" : ""} fuera de sitio (en rojo).`); }
    };
  } else if (ch.type === "abierta" || (ch.type === "recurso" && ch.prompt)) {
    openModal(head(ch) + linksHtml(ch) + reHint + toolsBar(ch) + `<p class="q">✍️ ${esc(ch.prompt)}</p><textarea id="ans" rows="5" placeholder="Escribe aquí tu respuesta... (le llega al profe en directo)">${esc(done && me.texts ? me.texts[ch.id] || "" : "")}</textarea><button class="btn" id="send">Enviar respuesta</button><div id="fbz"></div>`);
    bindTools(ch, () => {});
    $("#send").onclick = () => {
      const v = $("#ans").value.trim(); if (v.length < 15) { $("#fbz").innerHTML = fbBox(false, "Escribe un poco más (mínimo una frase completa)."); return; }
      me.texts = me.texts || {}; me.texts[ch.id] = v; save();
      if (!done) finish(ch, true, 1, v, ch.type === "recurso" ? COIN.resource : COIN.open); else sendAnswer(ch, true, 1, v);
      $("#send").remove(); $("#ans").disabled = true;
      $("#fbz").innerHTML = `<div class="fb info">📬 ¡Enviado al profe! Compara con este ejemplo:<br><i>${esc(ch.modelo)}</i></div>` +
        (ch.checklist ? `<div class="self"><b>Autoevalúate (como en el Tema 4):</b>${ch.checklist.map((c, i) => `<label><input type="checkbox"> ${esc(c)}</label>`).join("")}</div>` : "") + `<button class="btn" id="cont">Hecho ▶</button>`;
      $("#cont").onclick = () => closeModal();
    };
  } else if (ch.type === "caso") {
    const ci = Math.floor(Math.random() * EXAM_CASES.length);
    openModal(head(ch) + reHint + `<div class="doc"><div class="doct">📝 Caso práctico (modelo de examen)</div><p class="case">${esc(EXAM_CASES[ci])}</p></div>
    <p class="mini">Esquema rápido (frases cortas). En el examen tendrás 2 caras; aquí practica la estructura.</p>
    <label class="lab">a) Fundamentación teórica (3 p) · 2+ conceptos ligados al caso</label><textarea id="ca" rows="3"></textarea>
    <label class="lab">b) Diseño (5 p) · contexto, tarea, criterios + indicadores, instrumentos, auto/coevaluación, feedback y decisión</label><textarea id="cb" rows="5"></textarea>
    <label class="lab">c) Reflexión estratégica (2 p) · riesgos y medidas</label><textarea id="cc" rows="3"></textarea>
    <button class="btn" id="send">Entregar al profe</button><div id="fbz"></div>`, "wide");
    $("#send").onclick = () => {
      const a = $("#ca").value.trim(), b = $("#cb").value.trim(), c = $("#cc").value.trim();
      if (a.length + b.length + c.length < 60) { $("#fbz").innerHTML = fbBox(false, "Rellena los tres apartados, aunque sea con frases cortas."); return; }
      const crit = ["a) Explico los conceptos Y los relaciono con el caso", "a) Justifico por qué lo que se hace ahora no basta", "b) Contextualizo (etapa, curso, alumnado)", "b) Criterios con indicadores observables", "b) Instrumentos coherentes con los criterios", "b) Autoevaluación o coevaluación", "b) Feedback y decisión docente con evidencias", "c) Identifico riesgos o dificultades", "c) Propongo medidas justificadas", "Hay coherencia entre a), b) y c)"];
      const txt = `CASO: ${EXAM_CASES[ci]}\n a) ${a}\n b) ${b}\n c) ${c}`;
      if (!done) finish(ch, true, 1, txt, 60); else sendAnswer(ch, true, 1, txt);
      $("#send").remove();
      $("#fbz").innerHTML = `<div class="fb info">📬 Enviado. Ahora corrígete con los criterios del examen (marca lo que SÍ tienes):</div><div class="self">${crit.map(x => `<label><input type="checkbox"> ${esc(x)}</label>`).join("")}</div><p class="mini">Recuerda: si la respuesta no se relaciona con el caso o no hay coherencia entre apartados, máximo 0,5 puntos.</p><button class="btn" id="cont">Terminar ▶</button>`;
      $("#cont").onclick = () => { const k = [...mbody.querySelectorAll(".self input")].filter(x => x.checked).length; closeModal(); toast(`Te has puesto ${k}/10 criterios. ${k >= 8 ? "¡Muy bien!" : "Revisa lo que no marcaste."}`, 4000); };
    };
  }
  mbody.querySelectorAll("[data-li]").forEach(a => a.addEventListener("click", () => sendAnswer(ch, null, 0, "Abrió recurso: " + a.textContent, "link")));
  const ct = mbody.querySelector(".ctext"); if (ct && petOf()) { ct.insertAdjacentHTML("afterend", petBar(ch)); bindPet(ch); }
  if (["abierta", "caso"].includes(ch.type) || ch.prompt) { const fz = $("#fbz"); if (fz) fz.insertAdjacentHTML("afterend", `<button class="btn sm ghost" id="seewall">📜 Ver qué han respondido otros</button>`); $("#seewall").onclick = () => openWall(ch.title); }
}
function sheetHtml(sheet) { return `<div class="sheet">${sheet.map(r => `<div><b>${esc(r[0])}</b> ${esc(r[1])}</div>`).join("")}</div>`; }
function openQuick(n) {
  const q = n.quick, done = me.done[n.qid];
  openModal(`<div class="dlg"><div class="who">Vecino con dudas</div><p>Oye, tengo una duda... ¿esto es verdad?</p><p class="q">${esc(q.q)}</p>${done ? fbBox(true, "Ya me ayudaste con esto. ¡Gracias!") : ""}<div class="opts two"><button class="opt" data-v="1">✔ Verdadero</button><button class="opt" data-v="0">✘ Falso</button></div><div id="fbz"></div></div>`, "small");
  mbody.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const ok = (b.dataset.v === "1") === q.a; mbody.querySelectorAll(".opt").forEach(x => x.disabled = true); b.classList.add(ok ? "good" : "bad");
    $("#fbz").innerHTML = fbBox(ok, (ok ? "¡Gracias! " : "Mmm, creo que no... ") + q.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = closeModal;
    if (!done) { me.done[n.qid] = { ok, tries: 1, at: now() }; save(); if (ok) { addCoins(COIN.quick, "por resolver una duda"); if (me.lives < maxLives()) { me.lives++; save(); updateHud(); toast("❤️ +1 vida"); } } else sfx.bad(); sendAnswer({ id: n.qid, title: "Duda rápida: " + q.q }, ok, 1, ok ? "acierta" : "falla"); }
  });
}


// ---------- Guardianes ----------
const BOSS_NAMES = { 1: "Gólem del Examen Final", 2: "Hidra Memorística", 3: "Espectro de la Nota a Ojo", 4: "Sombra del Trabajo Ajeno", 5: "Eco del «Muy bien»", 6: "Kraken de los Puntos", 7: "Golem de Datos sin Sentido", 8: "Dragón del Caos Evaluativo", 9: "El Gran Olvido" };
function bossReady(wid) { const w = WBYID[wid]; return w && inWorld(me, wid) >= Math.min(4, w.challenges.length); }
function bossQuestions(wid) {
  const pool = [];
  const worlds = wid === 9 ? WORLDS : [WBYID[wid]];
  (wid === 9 ? Object.values(QUICK).flat() : QUICK[wid] || []).forEach(q => pool.push({ q: q.q, a: q.a, fb: q.fb }));
  worlds.forEach(w => w.challenges.forEach(ch => {
    if (ch.type === "situacion") { const ok = ch.options.find(o => o.ok), ko = shuffle(ch.options.filter(o => !o.ok))[0]; pool.push({ q: `«${ch.title}»: ${ok.t}`, a: true, fb: ok.fb, pre: "¿Buena decisión?" }); pool.push({ q: `«${ch.title}»: ${ko.t}`, a: false, fb: ko.fb, pre: "¿Buena decisión?" }); }
    if (ch.type === "clasifica") { shuffle(ch.items).slice(0, 2).forEach((it, k) => { const right = k % 2 === 0; const cat = right ? ch.cats[it.c] : ch.cats[(it.c + 1) % ch.cats.length]; pool.push({ q: `«${it.t}» → ${cat}`, a: right, fb: `Va en: ${ch.cats[it.c]}.`, pre: "¿Bien clasificado?" }); }); }
    if (ch.type === "analiza" && !ch.pickRight) { const bad = ch.doc.lines[ch.wrong[0]]; pool.push({ q: bad, a: false, fb: ch.fb, pre: "¿Es correcto?" }); }
  }));
  return shuffle(pool).slice(0, wid === 9 ? 10 : 7);
}
function openBoss() {
  const wid = world, w = WBYID[wid], name = BOSS_NAMES[wid];
  if (me.boss[wid]) return dialog(`${name} ya fue derrotado. Su poder ahora es tuyo: ${ABIL.find(a => a.w === wid).ic} ${ABIL.find(a => a.w === wid).name}.`, name);
  if (!bossReady(wid)) return talk([`Zzz... Soy ${name}. Solo despierto cuando alguien ha superado ${Math.min(4, w.challenges.length)} retos de este mundo.`, `Llevas ${inWorld(me, wid)}. ¡Vuelve cuando estés preparado!`], name, "boss");
  if (me.lives <= 0) return noLives();
  talk([`¡¿Quién osa despertarme?! Soy ${name}.`, `Responde a mis preguntas. Cada acierto me daña; cada fallo te quita una vida. ¡Tienes 20 segundos por pregunta!`], name, "boss", () => bossFight(wid));
}
function bossFight(wid) {
  const qs = bossQuestions(wid), name = BOSS_NAMES[wid], maxHp = wid === 9 ? 7 : 5;
  let hp = maxHp, i = 0, timer = null, left = 20, shield = has("shield");
  MUSIC.play("boss");
  openModal(`<div class="boss"><div class="bh"><b>${esc(name)}</b><div class="bar"><i id="bhp"></i></div></div><canvas id="bcv" width="192" height="200"></canvas><div class="bh me"><b>${esc(me.name)}</b> <span id="blives"></span>${shield ? " 🛡️" : ""}</div><div id="bq"></div></div>`, "boss-m");
  const bc = $("#bcv").getContext("2d"); bc.imageSmoothingEnabled = false; let anim = true, hit = 0;
  const th = w_theme(wid);
  (function a(t) { if (!anim || !$("#bcv")) return; bc.clearRect(0, 0, 192, 200); bc.save(); if (hit > 0) { bc.translate((Math.random() - .5) * 10, 0); bc.globalAlpha = .6; hit--; } drawBoss(bc, 0, 0, 6, t, th, false); bc.restore(); requestAnimationFrame(a); })(0);
  const upd = () => { $("#bhp").style.width = (hp / maxHp * 100) + "%"; $("#blives").textContent = "❤️".repeat(me.lives) + "🖤".repeat(Math.max(0, maxLives() - me.lives)); };
  const end = win => { anim = false; clearInterval(timer); playMusic();
    if (win) { me.boss[wid] = true; me.lives = maxLives(); save(); sfx.crystal(); addCoins(COIN.crystal + 15, "¡Guardián derrotado!"); const ab = ABIL.find(a => a.w === wid);
      chatSys(`⚔️ ${me.name} ha derrotado a ${name} y gana ${ab.ic} ${ab.name}`); sendAnswer({ id: "boss" + wid, title: "Guardián: " + name }, true, 0, "derrotado");
      $("#bq").innerHTML = `<div class="fb ok">🏆 ¡Has derrotado a ${esc(name)}!<br>💎 Cristal de ${esc(WBYID[wid].name)}<br>Nueva habilidad: <b>${ab.ic} ${esc(ab.name)}</b> · ${esc(ab.desc)}</div><button class="btn" id="cont">¡Genial! ▶</button>`; }
    else { sendAnswer({ id: "boss" + wid, title: "Guardián: " + name }, false, 0, "derrotado por el guardián"); $("#bq").innerHTML = `<div class="fb ko">💔 ${esc(name)} te ha vencido... Recupera vidas en la Fuente del Aula o con los vecinos y vuelve a intentarlo. ¡Ahora sabes más!</div><button class="btn" id="cont">Volver</button>`; }
    $("#cont").onclick = () => { closeModal(); if (win && crystals(me).length >= 9 && !me.premio) { me.premio = true; save(); chatSys(`🏆 ${me.name} tiene los 9 cristales y desbloquea el premio final`); setTimeout(showPremio, 300); } }; updateHud(); };
  const ask = () => {
    upd(); if (hp <= 0) return end(true); if (me.lives <= 0) return end(false); if (i >= qs.length) { i = 0; }
    const q = qs[i++]; left = 20;
    $("#bq").innerHTML = `<div class="btimer"><i id="bt"></i></div><p class="bpre">${esc(q.pre || "¿Verdadero o falso?")}</p><p class="q">${esc(q.q)}</p><div class="opts two"><button class="opt" data-v="1">✔ ${q.pre ? "Sí" : "Verdadero"}</button><button class="opt" data-v="0">✘ ${q.pre ? "No" : "Falso"}</button></div><div id="bfb"></div>`;
    clearInterval(timer); timer = setInterval(() => { left -= .1; const e = $("#bt"); if (e) e.style.width = (left / 20 * 100) + "%"; if (left <= 0) { clearInterval(timer); resolve(null); } }, 100);
    const resolve = v => {
      clearInterval(timer); mbody.querySelectorAll(".opt").forEach(x => x.disabled = true);
      const ok = v === q.a;
      if (ok) { hp--; hit = 12; sfx.ok(); } else { sfx.bad(); if (shield) { shield = false; toast("🛡️ ¡El escudo te protege!"); } else { me.lives = Math.max(0, me.lives - 1); save(); } }
      upd();
      $("#bfb").innerHTML = fbBox(ok, (v === null ? "¡Tiempo! " : "") + (ok ? "¡Golpe certero! " : "") + (q.fb || "")) + `<button class="btn" id="bnext">${hp <= 0 ? "¡Rematar! ▶" : me.lives <= 0 ? "..." : "Siguiente ▶"}</button>`;
      $("#bnext").onclick = ask;
    };
    mbody.querySelectorAll(".opt").forEach(b => b.onclick = () => resolve(b.dataset.v === "1"));
  };
  ask();
}
function w_theme(wid) { return WBYID[wid].theme; }

// ---------- Diálogo máquina de escribir ----------
let talkState = null;
function talk(pages, who, portrait, after) {
  const box = $("#talk"); box.classList.remove("hide");
  talkState = { pages, i: 0, who, after, typing: null, full: false };
  $("#tname").textContent = who || "";
  const pc = $("#tport").getContext("2d"); pc.imageSmoothingEnabled = false; pc.clearRect(0, 0, 64, 64);
  if (portrait === "fox" && FOX.complete) pc.drawImage(FOX, 4, 4, 56, 56);
  else if (portrait === "boss") drawBoss(pc, 0, 0, 2, 0, m_th(), false);
  else if (portrait && typeof portrait === "object") { pc.save(); pc.scale(3.6, 3.6); if (portrait.look && NPC_LOOKS[portrait.look]) drawChar(pc, 1, 1, "down", 0, NPC_LOOKS[portrait.look]); else if (portrait.look === 12) { if (FOX.complete) pc.drawImage(FOX, 1, 1, 15, 15); } else drawSpecial(pc, 1, 1, portrait.look || 9, 0); pc.restore(); }
  typePage();
}
function typePage() {
  ttsStop();
  const st = talkState, txt = st.pages[st.i], el = $("#ttext"); el.textContent = ""; st.full = false; let k = 0;
  clearInterval(st.typing);
  st.typing = setInterval(() => { k += 2; el.textContent = txt.slice(0, k); if (k % 6 === 0) sfx.talk(); if (k >= txt.length) { clearInterval(st.typing); st.full = true; } }, 22);
  $("#tnext").textContent = st.i < st.pages.length - 1 ? "Siguiente ▶" : (st.after ? "¡Vamos! ▶" : "Cerrar ▶");
}
function talkNext() {
  const st = talkState; if (!st) return;
  if (!st.full) { clearInterval(st.typing); $("#ttext").textContent = st.pages[st.i]; st.full = true; return; }
  if (st.i < st.pages.length - 1) { st.i++; typePage(); } else talkEnd();
}
function talkEnd() { const st = talkState; if (!st) return; ttsStop(); clearInterval(st.typing); $("#talk").classList.add("hide"); talkState = null; if (st.after) st.after(); }
function talkSkip() { const st = talkState; if (!st) return; st.i = st.pages.length - 1; talkEnd(); }
$("#tnext").onclick = talkNext; $("#tskip").onclick = talkSkip;
function splitPages(t) { const parts = t.split(/(?<=[.!?»])\s+/); const out = []; let cur = ""; parts.forEach(p => { if ((cur + " " + p).length > 170 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p; }); if (cur) out.push(cur); return out; }

// ---------- Mapa para el alumnado ----------
function openMap() {
  const live = Object.values(others).filter(o => now() - o.seen < 15000);
  const cell = id => { const w = id ? WBYID[id] : null, here = live.filter(o => o.world === id), unl = unlocked(id), cr = id && me.boss[id];
    return `<div class="mc ${id === world ? "here" : ""} ${unl ? "" : "lock"}" style="--g:${THEMES[w ? w.theme : "hub"].g1}"><div class="mt">${id ? id + ". " : "🏫 "}${esc(w ? w.name : "Aula Nimo")} ${cr ? "💎" : unl ? "" : "🔒"}</div>${id ? `<small>${inWorld(me, id)}/${w.challenges.length} retos</small>` : ""}
    <div class="mp">${id === world ? `<span class="you">⭐ ${esc(me.name)}</span>` : ""}${here.map(o => `<span>${esc(o.name)}${has("tp") && unl && id !== world ? ` <button class="btn sm" data-tp="${esc(o.id)}">🌀</button>` : ""}</span>`).join("")}</div></div>`; };
  openModal(`<div class="chead"><span class="tag">Mapa del mundo</span><h2>🗺️ ¿Dónde está todo el mundo?</h2></div>
  <p class="mini">${has("tp") ? "🌀 Pulsa para teletransportarte junto a un compañero (solo a mundos que ya tengas desbloqueados)." : "🔒 Derrota al guardián del mundo 2 (Aldea Auténtica) para conseguir el 🌀 Teletransporte."}</p>
  <div class="mapg">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(cell).join("")}</div>`, "wide");
  mbody.querySelectorAll("[data-tp]").forEach(b => b.onclick = () => teleportTo(b.dataset.tp));
}
function teleportTo(id) {
  const o = others[id]; if (!o) return;
  if (!has("tp")) return toast("🔒 Necesitas la habilidad 🌀 Teletransporte (mundo 2)");
  if (!unlocked(o.world)) return toast("🔒 Aún no has desbloqueado ese mundo");
  closeModal(); world = o.world;
  const m = getMap(world); const spots = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + a, o.y + b]).filter(([x, y]) => !solid(m, x, y) && !m.portals.some(p => p.x === x && p.y === y));
  const [x, y] = spots[0] || (world ? [10, 13] : [10, 10]); place(x, y, "down");
  me.world = world; save(); updateHud(); sendPresence(true); voiceWorldChanged(); playMusic(); sfx.crystal(); toast(`🌀 ¡Teletransporte junto a <b>${esc(o.name)}</b>!`); renderPlayers();
}
$("#bMap").onclick = () => showOver();


// ---------- Mapa principal (overworld) ----------
let firstTime = false, overOn = false;
const NODES = { 0: [49, 86], 1: [22, 20], 2: [16, 42], 3: [18, 61], 4: [50, 21], 5: [80, 22], 6: [90, 41], 7: [85, 57], 8: [76, 77], 9: [50, 45] };
function drawOver(t) {
  const c = $("#ocv").getContext("2d"), W = 960, H = 600; c.imageSmoothingEnabled = false;
  if (MAPIMG.complete && MAPIMG.naturalWidth) { const iw = MAPIMG.naturalWidth, ih = MAPIMG.naturalHeight, k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k; c.imageSmoothingEnabled = true; c.drawImage(MAPIMG, (W - dw) / 2, (H - dh) / 2, dw, dh); const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .65); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,5,25,.55)"); c.fillStyle = g; c.fillRect(0, 0, W, H); return; }
  c.fillStyle = "#3d8fd1"; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 24) for (let x = 0; x < W; x += 24) { if (hash(x, y, 3) > .93) { c.fillStyle = "#5aaee8"; c.fillRect(x + ((t / 90 + y) % 24), y, 10, 3); } }
  // isla
  c.fillStyle = "#f2dc9b"; blob(c, W / 2, H / 2, 440, 270, 18);
  c.fillStyle = "#8fd16a"; blob(c, W / 2, H / 2, 410, 245, 0);
  for (let i = 0; i < 160; i++) { const x = hash(i, 1, 9) * W, y = hash(i, 2, 9) * H; const dx = (x - W / 2) / 400, dy = (y - H / 2) / 230; if (dx * dx + dy * dy < .85) { c.fillStyle = i % 3 ? "#7fc25c" : "#a6d86f"; c.fillRect(x | 0, y | 0, 6, 3); } }
  // caminos
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0]; c.lineWidth = 10; c.strokeStyle = "#e3cf98"; c.setLineDash([]);
  c.beginPath(); order.forEach((id, k) => { const [x, y] = NODES[id]; const X = x / 100 * W, Y = y / 100 * H; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
  c.beginPath(); c.moveTo(NODES[0][0] / 100 * W, NODES[0][1] / 100 * H); c.lineTo(NODES[9][0] / 100 * W, NODES[9][1] / 100 * H); c.stroke();
  c.strokeStyle = "#c9b27a"; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); order.forEach((id, k) => { const [x, y] = NODES[id]; const X = x / 100 * W, Y = y / 100 * H; k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); c.setLineDash([]);
  // decorado por zona
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(id => { const th = THEMES[WBYID[id].theme], [x, y] = NODES[id]; c.save(); c.translate(x / 100 * W - 40, y / 100 * H - 34); c.scale(2.5, 2.5); for (let k = 0; k < 3; k++) { c.save(); c.translate(k * 11 - 6 + (k === 1 ? 6 : 0), k === 1 ? -6 : 4); drawObstacle(c, th, 0, 0, t); c.restore(); } c.restore(); });
}
function blob(c, cx, cy, rx, ry, off) { c.beginPath(); for (let a = 0; a <= Math.PI * 2 + .01; a += .15) { const r = 1 + Math.sin(a * 5 + off) * .05 + Math.sin(a * 3) * .04; const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill(); }
function showOver() {
  overOn = true; document.body.classList.remove("ingame"); $("#game").classList.add("hide"); $("#over").classList.remove("hide"); MUSIC.play("map");
  renderOver();
}
function renderOver() {
  if (!overOn) return;
  const live = Object.values(others).filter(o => now() - o.seen < 15000);
  $("#ocount").textContent = `(${live.length + 1})`;
  $("#ohint").textContent = `💎 ${crystals(me).length}/9 · ✔ ${Object.keys(me.done).length} · 🪙 ${me.coins}`;
  $("#onodes").innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(id => {
    const w = WBYID[id], [x, y] = NODES[id], unl = unlocked(id), here = live.filter(o => o.world === id), done = id ? inWorld(me, id) : 0, tot = id ? w.challenges.length : 0;
    const state = !unl ? "lock" : (id && me.boss[id]) ? "won" : (id && done) ? "prog" : "open";
    return `<button class="onode ${state} ${id === world ? "cur" : ""}" style="left:${x}%;top:${y}%" data-ow="${id}"><span class="oic">${id === 0 ? "🏫" : id === 9 ? "🗼" : !unl ? "🔒" : me.boss[id] ? "💎" : id}</span><b>${esc(id ? w.name : "Aula Nimo")}</b>${id ? `<small>${done}/${tot}${me.boss[id] ? " · guardián ✔" : ""}</small>` : ""}${id === world ? `<em>⭐ Estás aquí</em>` : ""}<span class="ops">${here.slice(0, 6).map(o => `<i title="${esc(o.name)}">${esc(o.name.split(" ")[0])}</i>`).join("")}${here.length > 6 ? `<i>+${here.length - 6}</i>` : ""}</span></button>`;
  }).join("");
  $("#oplayers").innerHTML = `<div class="pl me"><b>${esc(me.name)} (tú)</b><span>📍 ${esc(world ? WBYID[world].name : "Aula Nimo")} · 💎${crystals(me).length}</span></div>` + live.map(o => `<div class="pl"><b>${esc(o.name)}</b> <i>G${esc(o.group)}</i><span>📍 ${esc(o.world ? (WBYID[o.world] || {}).name : "Aula Nimo")} · 💎${(o.cry || []).length} · ✔${(o.done || []).length}</span></div>`).join("") || "";
  $("#onodes").querySelectorAll("[data-ow]").forEach(b => b.onclick = () => {
    const id = +b.dataset.ow;
    if (!unlocked(id)) { toast(id === 9 ? "🔒 La Torre se abre con 4 💎 (o 30 retos)" : `🔒 Supera 3 retos de <b>${esc(WBYID[id - 1].name)}</b> para desbloquearlo`); sfx.bad(); return; }
    if (id === world) return leaveOver();
    world = id; if (id === 0) place(10, 5, "up"); else place(10, 13, "up");
    me.world = world; save(); sendPresence(true); voiceWorldChanged();
    leaveOver(true);
  });
}
function leaveOver(arrived) {
  document.body.classList.add("ingame");
  overOn = false; $("#over").classList.add("hide"); $("#game").classList.remove("hide"); updateHud(); playMusic(); sfx.door();
  if (arrived && world) { toast(`<b>${esc(WBYID[world].name)}</b><br><small>${esc(WBYID[world].tema)}</small>`); dialog(WBYID[world].intro, WBYID[world].name); }
  if (firstTime) { firstTime = false; setTimeout(openNimo, 300); }
}
$("#ogo").onclick = () => leaveOver();
setInterval(() => { if (overOn) renderOver(); }, 1000);
(function ol(t) { if (overOn && $("#ocv")) drawOver(t); requestAnimationFrame(ol); })(0);



// ---------- Chat privado ----------
const dms = {}; let dmWith = null;
document.body.insertAdjacentHTML("beforeend", `<div id="dm" class="hide"><div class="dmh"><b id="dmname"></b><button id="dmx" title="Cerrar">✕</button></div><div id="dmlog"></div><form id="dmform"><input id="dmin" maxlength="300" autocomplete="off" placeholder="Mensaje privado..."><button class="btn sm">➤</button></form></div>`);
function openDM(id, name) { if (!id || id === DMID) return; dmWith = { id, name }; $("#dmname").textContent = "💬 " + name; $("#dm").classList.remove("hide"); renderDM(); setTimeout(() => $("#dmin").focus(), 50); }
function renderDM() { if (!dmWith) return; const l = dms[dmWith.id] || []; $("#dmlog").innerHTML = l.map(m => `<div class="cm ${m.from === DMID ? "mine" : ""}"><b>${esc(m.from === DMID ? "Tú" : m.fromName)}</b><span>${esc(m.text)}</span></div>`).join("") || `<p class="mini">Solo lo veis ${esc(dmWith.name)} y tú. ¡Saluda!</p>`; $("#dmlog").scrollTop = 1e6; }
function gotDM(d) {
  (dms[d.from] = dms[d.from] || []).push(d); try { sfx.ok(); } catch (e) {}
  if (dmWith && dmWith.id === d.from && !$("#dm").classList.contains("hide")) renderDM();
  else if (!dmWith || $("#dm").classList.contains("hide")) openDM(d.from, d.fromName);
  else toast(`💬 <b>${esc(d.fromName)}</b>: ${esc(d.text.slice(0, 60))}`, 4000);
}
$("#dmx").onclick = () => { $("#dm").classList.add("hide"); };
$("#dmform").onsubmit = e => { e.preventDefault(); e.stopPropagation(); const v = $("#dmin").value.trim(); if (!v || !dmWith) return; const d = { from: DMID, fromName: IS_PROF ? "👨‍🏫 Profe" : (PLAYPROF ? "👨‍🏫 " : "") + me.name, to: dmWith.id, toName: dmWith.name, text: v.slice(0, 300), t: now() }; pub("dm", d); (dms[dmWith.id] = dms[dmWith.id] || []).push(d); $("#dmin").value = ""; renderDM(); };
$("#dmin").addEventListener("keydown", e => e.stopPropagation());
$("#bMic") && ($("#bMic").onclick = () => { const a = voice.stream && voice.stream.getAudioTracks()[0]; if (!a) return; a.enabled = !a.enabled; updateVoiceUI(); });
$("#bVoice") && ($("#bVoice").onclick = () => { if (voice.on) voiceStop(); else voiceStart(false); });

// ---------- Admin: el profe edita el juego sin tocar código ----------
let CFG = { edits: {}, quick: {}, settings: {} };
try { if (IS_PROF) CFG = Object.assign(CFG, JSON.parse(localStorage.getItem("nimolearn_cfg_" + SALA) || "{}")); } catch (e) {}
const ORIG = {}; ALL.forEach(w => w.challenges.forEach(c => ORIG[c.id] = JSON.parse(JSON.stringify(c))));
function chById(id) { for (const w of ALL) { const c = w.challenges.find(x => x.id === id); if (c) return c; } return null; }
function applyCfg(d) {
  if (!d) return;
  if (d.edits) Object.entries(d.edits).forEach(([id, e]) => { const c = chById(id); if (c && ORIG[id]) { Object.keys(c).forEach(k => delete c[k]); Object.assign(c, JSON.parse(JSON.stringify(ORIG[id])), e); } });
  if (d.quick) Object.entries(d.quick).forEach(([k, q]) => { const [w, i] = k.split(":"); if (QUICK[w] && QUICK[w][i]) Object.assign(QUICK[w][i], q); });
  if (d.settings && d.settings.notice && !IS_PROF && d.settings.notice !== localStorage.getItem("nimolearn_notice_" + SALA)) { localStorage.setItem("nimolearn_notice_" + SALA, d.settings.notice); setTimeout(() => toast("📌 " + esc(d.settings.notice), 8000), 1500); }
}
function pubCfg() { localStorage.setItem("nimolearn_cfg_" + SALA, JSON.stringify(CFG)); if (mq && online) mq.publish(`nimolearn/v1/cfg-${SALA}`, JSON.stringify(Object.assign({ sheet: SHEET_URL }, CFG)), { retain: true, qos: 1 }); }
function openAdmin(sel) {
  const wid = sel ? +sel.split("|")[0] : 1, w = WBYID[wid];
  const chId = sel && sel.split("|")[1] || w.challenges[0].id, c = chById(chId);
  const opts = c.options ? c.options.map((o, i) => `<div class="aopt"><label><input type="radio" name="aok" value="${i}" ${o.ok ? "checked" : ""}> correcta</label><textarea data-ot="${i}" rows="2">${esc(o.t)}</textarea><input data-of="${i}" value="${esc(o.fb || "")}" placeholder="Feedback de esta opción"></div>`).join("") : "";
  openModal(`<div class="chead"><span class="tag">Admin</span><h2>⚙️ Editar el juego</h2></div>
  <p class="mini">Los cambios se guardan y llegan al momento a todo el alumnado conectado (y a quien entre después). No hace falta tocar código.</p>
  <div class="pf"><select id="aw">${ALL.map(x => `<option value="${x.id}" ${x.id === wid ? "selected" : ""}>${x.id}. ${esc(x.name)}</option>`).join("")}</select>
  <select id="ac">${w.challenges.map(x => `<option value="${x.id}" ${x.id === chId ? "selected" : ""}>${esc(x.title)} (${x.type})${CFG.edits[x.id] ? " ✏️" : ""}</option>`).join("")}</select></div>
  <label class="lab">Título</label><input id="at" value="${esc(c.title)}">
  <label class="lab">Lo que dice el personaje / enunciado</label><textarea id="ax" rows="4">${esc(c.text || "")}</textarea>
  ${c.prompt != null ? `<label class="lab">Pregunta abierta</label><textarea id="ap" rows="2">${esc(c.prompt)}</textarea>` : ""}
  ${c.question != null ? `<label class="lab">Pregunta</label><textarea id="aq" rows="2">${esc(c.question)}</textarea>` : ""}
  ${opts ? `<label class="lab">Opciones (marca la correcta)</label>${opts}` : ""}
  ${c.modelo != null ? `<label class="lab">Respuesta modelo que se muestra al enviar</label><textarea id="am" rows="3">${esc(c.modelo)}</textarea>` : ""}
  ${c.fb != null ? `<label class="lab">Feedback / explicación final</label><textarea id="af" rows="2">${esc(c.fb)}</textarea>` : ""}
  ${!opts && c.prompt == null && c.modelo == null ? `<p class="mini">Este tipo de reto (${c.type}) tiene una estructura especial: aquí puedes cambiar el título, el texto y el feedback.</p>` : ""}
  <div class="pb2"><button class="btn" id="asave">💾 Guardar y publicar</button> <button class="btn ghost" id="areset">↩️ Volver al original</button></div>
  <hr><h3>📌 Aviso fijo para todo el alumnado</h3><p class="mini">Aparece a cada estudiante al entrar (una vez).</p><input id="anotice" value="${esc(CFG.settings.notice || "")}" placeholder="Ej.: A las 18:30 nos vemos todos en el Aula para el jefe final"><button class="btn sm" id="anoticeb">Publicar aviso</button>
  <hr><h3>💬 Pedir cambios a Claude</h3><p class="mini">Escribe aquí lo que quieres cambiar o añadir al juego (como me lo dirías por el chat). Claude revisa el buzón cada hora, lo hace, lo publica y te responde aquí debajo. Recarga el juego para ver los cambios.</p>
  <textarea id="apet" rows="3" placeholder="Ej.: Añade una pregunta más en el Bosque sobre la evaluación entre iguales"></textarea><button class="btn sm" id="apetb">📨 Enviar petición</button>
  <div id="apetl" class="mini">Cargando peticiones…</div>`, "wide");
  $("#aw").onchange = () => openAdmin($("#aw").value + "|");
  $("#ac").onchange = () => openAdmin(wid + "|" + $("#ac").value);
  $("#asave").onclick = () => {
    const e = { title: $("#at").value.trim(), text: $("#ax").value.trim() };
    if ($("#ap")) e.prompt = $("#ap").value.trim(); if ($("#aq")) e.question = $("#aq").value.trim(); if ($("#am")) e.modelo = $("#am").value.trim(); if ($("#af")) e.fb = $("#af").value.trim();
    if (c.options) { const k = +((mbody.querySelector('input[name="aok"]:checked') || {}).value || 0); e.options = c.options.map((o, i) => ({ t: mbody.querySelector(`[data-ot="${i}"]`).value.trim(), ok: i === k, fb: mbody.querySelector(`[data-of="${i}"]`).value.trim() })); }
    CFG.edits[chId] = e; applyCfg({ edits: { [chId]: e } }); pubCfg(); toast("✔ Reto actualizado para todo el alumnado"); openAdmin(wid + "|" + chId);
  };
  $("#areset").onclick = () => { delete CFG.edits[chId]; const c2 = chById(chId); Object.keys(c2).forEach(k => delete c2[k]); Object.assign(c2, JSON.parse(JSON.stringify(ORIG[chId]))); pubCfg(); toast("Reto restaurado (el alumnado lo verá al recargar)"); openAdmin(wid + "|" + chId); };
  $("#anoticeb").onclick = () => { CFG.settings.notice = $("#anotice").value.trim(); pubCfg(); toast("📌 Aviso publicado"); };
  $("#apetb").onclick = () => {
    const t = $("#apet").value.trim(); if (t.length < 3) { toast("Escribe la petición"); return; }
    const id = "pet-" + Date.now().toString(36), mine = JSON.parse(localStorage.getItem("nimolearn_pets") || "[]");
    try { fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ name: "Profe", group: "", worldName: "Admin", title: "Petición a Claude", ok: null, tries: "", text: t, sala: "__peticiones__", id }) }).catch(() => {}); } catch (e) {}
    mine.unshift({ id, text: t, t: Date.now() }); localStorage.setItem("nimolearn_pets", JSON.stringify(mine.slice(0, 50)));
    $("#apet").value = ""; toast("📨 Petición enviada. Claude la verá en la próxima revisión (cada hora)."); loadPets();
  };
  loadPets();
}
async function loadPets() {
  const box = $("#apetl"); if (!box) return;
  const mine = JSON.parse(localStorage.getItem("nimolearn_pets") || "[]"); let st = {};
  try { const r = await fetch("peticiones.json?t=" + Date.now(), { cache: "no-store" }); if (r.ok) (await r.json()).forEach(x => st[x.id] = x); } catch (e) {}
  const ids = new Set(mine.map(x => x.id)); Object.values(st).forEach(x => { if (!ids.has(x.id)) mine.push({ id: x.id, text: x.text, t: x.t || 0 }); });
  if (!mine.length) { box.innerHTML = "Aún no has enviado peticiones."; return; }
  const lab = { hecho: "✅ Hecho", "en curso": "🛠️ En curso", duda: "❓ Claude tiene una duda", rechazado: "⛔ No se puede" };
  box.innerHTML = mine.sort((a, b) => b.t - a.t).slice(0, 20).map(p => { const s = st[p.id]; return `<div class="aopt"><b>${s ? lab[s.estado] || esc(s.estado) : "⏳ Pendiente"}</b> · ${esc(p.text)}${s && s.respuesta ? `<br><i>🤖 ${esc(s.respuesta)}</i>` : ""}</div>`; }).join("");
}
$("#padmin") && ($("#padmin").onclick = () => openAdmin());
if (IS_PROF) applyCfg(CFG);

// ---------- Muro de respuestas ----------
async function openWall(filterCh) {
  openModal(`<div class="chead"><span class="tag">Muro de respuestas</span><h2>📜 Lo que ha respondido la clase</h2></div><p class="mini">Aquí salen las respuestas <b>escritas</b> de toda la clase (preguntas abiertas y casos), para que leas cómo lo han resuelto tus compañeros.</p><div class="pf"><select id="wsel"><option value="">Todos los mundos</option>${ALL.map(w => `<option value="${w.id}">${w.id}. ${esc(w.name)}</option>`).join("")}</select><input id="wq" placeholder="Buscar reto o nombre" value="${esc(filterCh || "")}"></div><div id="wlist"><p class="mini">Cargando...</p></div>`, "wide");
  let rows = wallLive.map(a => ({ t: a.t, name: a.name, group: a.group, world: a.world ? WBYID[a.world].name : "Aula", title: a.title, ok: a.ok === true ? "Sí" : a.ok === false ? "No" : "", text: a.text }));
  if (SHEET_URL) { try { const r = await fetch(SHEET_URL + (SHEET_URL.includes("?") ? "&" : "?") + "sala=" + encodeURIComponent(SALA)); const j = await r.json(); if (Array.isArray(j)) { const seen = new Set(j.map(x => x.name + "|" + x.title)); rows = j.concat(rows.filter(x => !seen.has(x.name + "|" + x.title))); } } catch (e) {} }
  const draw = () => {
    const ws = $("#wsel").value, q = ($("#wq").value || "").toLowerCase(), wn = ws ? WBYID[+ws].name : "";
    const OPEN = new Set(); ALL.forEach(w => (w.challenges || []).forEach(c => { if (["abierta", "caso", "recurso"].includes(c.type)) OPEN.add(c.title); }));
    const list = rows.filter(r => r.text && String(r.text).length > 20 && OPEN.has(r.title) && (!wn || r.world === wn) && (!q || (r.title + " " + r.name).toLowerCase().includes(q))).slice(-150).reverse();
    $("#wlist").innerHTML = list.map(r => `<div class="pa"><div><b>${esc(r.name)}</b> <i>G${esc(r.group)}</i> · ${esc(r.world)} · <u>${esc(r.title)}</u></div><pre>${esc(r.text)}</pre></div>`).join("") || `<p class="mini">Aún no hay respuestas escritas aquí. ¡Sé la primera persona!</p>`;
  };
  $("#wsel").onchange = draw; $("#wq").oninput = draw; draw();
}
$("#bWall") && ($("#bWall").onclick = () => openWall());
// ---------- Mascotas: ayudas en los retos ----------
function petOf() { return me && me.pet ? PETS.find(p => p.id === me.pet) : null; }
function petBar(ch) {
  const p = petOf(); if (!p) return "";
  const w = world, links = [`<a href="${CAMPUS.temas}" target="_blank" rel="noopener">📚 Temas en el campus</a>`, CAMPUS.videos[w] ? `<a href="${CAMPUS.videos[w]}" target="_blank" rel="noopener">🎬 Vídeo del tema ${w}</a>` : "", `<a href="${CAMPUS.docs}" target="_blank" rel="noopener">📁 Documentación</a>`].filter(Boolean).join("");
  if (p.power === "links") return `<div class="petbar"><canvas class="petc" data-pet="${p.id}" width="32" height="32"></canvas><span><b>${esc(p.name)}:</b> «¡Ulú! Repasa aquí antes de responder»</span><div class="links">${links}</div></div>`;
  if (p.power === "coins" || p.power === "heal") return `<div class="petbar"><canvas class="petc" data-pet="${p.id}" width="32" height="32"></canvas><span><b>${esc(p.name)}</b> te acompaña: ${esc(p.desc)}</span></div>`;
  return `<div class="petbar"><canvas class="petc" data-pet="${p.id}" width="32" height="32"></canvas><span><b>${esc(p.name)}</b> quiere ayudarte.</span><button class="btn sm" id="petgo">🐾 Ayuda de ${esc(p.name)}</button></div>`;
}
function bindPet(ch) {
  mbody.querySelectorAll(".petc").forEach(c => { const k = c.getContext("2d"); k.imageSmoothingEnabled = false; k.scale(2, 2); drawPet(k, 2, 2, c.dataset.pet, 0); });
  const b = $("#petgo"); if (!b) return; const p = petOf();
  b.onclick = () => {
    b.disabled = true; const z = $("#fbz");
    if (p.power === "hint") { const txt = (ch.fb || ch.modelo || ch.options && (ch.options.find(o => o.ok) || {}).fb || "").split(/(?<=[.!?])\s/)[0]; z.innerHTML = `<div class="fb info">🦊 Pista de ${esc(p.name)}: ${esc(txt || "Piensa en qué problema concreto plantea el caso y qué tema lo resuelve.")}</div>`; }
    else if (p.power === "veiled") {
      const good = [...mbody.querySelectorAll(".opt")].find(x => ch.options && ch.options[+x.dataset.i] && ch.options[+x.dataset.i].ok) || [...mbody.querySelectorAll(".line")].find(x => ch.wrong && ch.wrong.includes(+x.dataset.i));
      if (good) { good.classList.add("peek"); z.innerHTML = `<div class="fb info">💧 ${esc(p.name)} mira de reojo una opción... y sonríe.</div>`; }
      else { const r = [...mbody.querySelectorAll(".crow:not(.rok)")][0]; if (r && ch.items) { const it = ch.items[+r.dataset.i]; r.querySelectorAll(".chip")[it.c].classList.add("peek"); z.innerHTML = `<div class="fb info">💧 ${esc(p.name)} señala tímidamente una casilla...</div>`; } else if (ch.items && mbody.querySelector(".orow")) { z.innerHTML = `<div class="fb info">💧 ${esc(p.name)} susurra: «el primer paso es: ${esc(ch.items[0])}»</div>`; } else z.innerHTML = `<div class="fb info">💧 ${esc(p.name)} susurra: «${esc((ch.modelo || "").slice(0, 90))}...»</div>`; }
    }
    else if (p.power === "remove") { const wr = [...mbody.querySelectorAll(".opt:not(:disabled)")].filter(x => ch.options && !ch.options[+x.dataset.i].ok); const wl = [...mbody.querySelectorAll(".line:not(:disabled)")].filter(x => ch.wrong && !ch.wrong.includes(+x.dataset.i)); const t = (wr.length ? wr : wl)[0]; if (t) { t.disabled = true; t.style.opacity = .3; t.style.textDecoration = "line-through"; z.innerHTML = `<div class="fb info">🤖 ${esc(p.name)} ha tachado una opción.</div>`; } else z.innerHTML = `<div class="fb info">🤖 Bip bip... aquí no puedo tachar nada.</div>`; }
  };
}

// ---------- Tienda ----------
function openShop(tab) {
  const owned = new Set(me.owned);
  openModal(`<div class="chead"><span class="tag">Tienda de atuendos</span><h2>👕 La Sastrería de Nimo</h2><div class="who">Tienes 🪙 ${me.coins}</div></div>
  <p><button class="btn sm" id="shprof">✏️ Cambiar mi nombre, piel o pelo</button></p>
  <p class="ctext">Llegaste con lo puesto. Gana monedas en los mundos, en el chat y ayudando a otros, y desbloquea atuendos. ¡Todos verán tu nuevo look!</p>
  <div class="shop">${SKINS.map(s => { const o = owned.has(s.id), eq = me.skin === s.id; return `<div class="sk ${eq ? "eq" : ""}"><canvas width="96" height="96" data-sk="${s.id}"></canvas><b>${esc(s.name)}</b><small>${esc(s.desc)}</small>${SKIN_ABIL[s.id] ? `<small class="perk" title="${esc(SKIN_ABIL[s.id].map(a => ABIL.find(b => b.id === a).desc).join(" "))}">Poder: ${esc(skinPerk(s.id))}</small>` : ""}${eq ? `<button class="btn sm" disabled>Puesto ✔</button>` : o ? `<button class="btn sm" data-eq="${s.id}">Ponérmelo</button>` : `<button class="btn sm buy" data-buy="${s.id}" ${me.coins < s.price ? "disabled" : ""}>🪙 ${s.price}</button>`}</div>`; }).join("")}</div>
  <h3 class="shh" id="shdesk">🖥️ Mi escritorio ${myDeskKey() ? "" : "<small>(primero elige uno libre en el aula o en la 📚 Biblioteca, puerta P)</small>"}</h3>
  <div class="shop">${DESK_ITEMS.map(t => { const o = (me.deskItems || []).includes(t.id); return `<div class="sk"><div class="tic">${t.ic}</div><b>${esc(t.name)}</b>${o ? `<button class="btn sm" disabled>En tu mesa ✔</button>` : `<button class="btn sm buy" data-db="${t.id}" ${me.coins < t.price ? "disabled" : ""}>🪙 ${t.price}</button>`}</div>`; }).join("")}</div>
  <h3 class="shh">🛠️ Herramientas (rompen obstáculos y abren cofres)</h3>
  <div class="shop">${TOOLS.map(t => { const o = (me.tools || []).includes(t.id); return `<div class="sk"><div class="tic">${t.ic}</div><b>${esc(t.name)}</b><small>${esc(t.desc)}</small>${o ? `<button class="btn sm" disabled>Tuya ✔</button>` : `<button class="btn sm buy" data-tb="${t.id}" ${me.coins < t.price ? "disabled" : ""}>🪙 ${t.price}</button>`}</div>`; }).join("")}</div>
  <h3 class="shh">🐾 Mascotas (te acompañan y te ayudan)</h3>
  <div class="shop">${PETS.map(p => { const o = (me.pets || []).includes(p.id), eq = me.pet === p.id; return `<div class="sk ${eq ? "eq" : ""}"><canvas width="96" height="96" data-pt="${p.id}"></canvas><b>${esc(p.name)}</b><small>${esc(p.desc)}</small>${eq ? `<button class="btn sm ghost" data-unpet="1">Dejar en casa</button>` : o ? `<button class="btn sm" data-pe="${p.id}">Llevar conmigo</button>` : `<button class="btn sm buy" data-pb="${p.id}" ${me.coins < p.price ? "disabled" : ""}>🪙 ${p.price}</button>`}</div>`; }).join("")}</div>
  <div class="custom"><b>Personaliza:</b> Piel ${TONES.map((c, i) => `<button class="sw ${me.tone === i ? "on" : ""}" style="background:${c}" data-tone="${i}"></button>`).join("")} Pelo ${HAIRS.map((c, i) => `<button class="sw ${me.hair === i ? "on" : ""}" style="background:${c}" data-hair="${i}"></button>`).join("")}</div>`, "wide");
  mbody.querySelectorAll("[data-sk]").forEach(c => { const k = c.getContext("2d"); k.imageSmoothingEnabled = false; k.scale(5, 5); drawChar(k, 1.5, 2, "down", 0, lookOf({ ...me, skin: c.dataset.sk })); });
  mbody.querySelectorAll("[data-pt]").forEach(c => { const k = c.getContext("2d"); k.imageSmoothingEnabled = false; k.fillStyle = "#9fdc85"; k.fillRect(0, 0, 96, 96); k.scale(6, 6); drawPet(k, 3, 2, c.dataset.pt, 0); });
  mbody.querySelectorAll("[data-db]").forEach(b => b.onclick = () => { const t = DESK_ITEMS.find(x => x.id === b.dataset.db); if (me.coins < t.price) return; me.coins -= t.price; me.deskItems = (me.deskItems || []).concat(t.id); save(); deskSync(); sfx.crystal(); toast(`${t.ic} ¡${esc(t.name)} para tu escritorio!`); openShop("desk"); });
  if (tab === "desk") setTimeout(() => { const h = $("#shdesk"); if (h) h.scrollIntoView(); }, 30);
  mbody.querySelectorAll("[data-tb]").forEach(b => b.onclick = () => { const t = TOOLS.find(x => x.id === b.dataset.tb); if (me.coins < t.price) return; me.coins -= t.price; me.tools = (me.tools || []).concat(t.id); save(); sfx.crystal(); toast(`${t.ic} ¡Ya tienes ${esc(t.name)}! Busca obstáculos en los mundos.`); openShop(); });
  mbody.querySelectorAll("[data-pb]").forEach(b => b.onclick = () => { const p = PETS.find(x => x.id === b.dataset.pb); if (me.coins < p.price) return; me.coins -= p.price; me.pets = (me.pets || []).concat(p.id); me.pet = p.id; save(); sfx.crystal(); toast(`🐾 ¡${esc(p.name)} se une a tu aventura!`); chatSys(`🐾 ${me.name} ha adoptado a ${p.name}`); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-pe]").forEach(b => b.onclick = () => { me.pet = b.dataset.pe; save(); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-unpet]").forEach(b => b.onclick = () => { me.pet = null; save(); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => { const s = SKINS.find(x => x.id === b.dataset.buy); if (me.coins < s.price) return; me.coins -= s.price; me.owned.push(s.id); me.skin = s.id; me.lives = Math.min(me.lives, maxLives()); save(); if (SKIN_ABIL[s.id]) setTimeout(() => toast("✨ Poder del traje: " + esc(skinPerk(s.id)), 3500), 400); sfx.crystal(); toast(`¡Nuevo atuendo: <b>${esc(s.name)}</b>!`); chatSys(`👕 ${me.name} estrena el atuendo «${s.name}»`); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-eq]").forEach(b => b.onclick = () => { me.skin = b.dataset.eq; me.lives = Math.min(me.lives, maxLives()); save(); if (SKIN_ABIL[me.skin]) toast("✨ Poder del traje: " + esc(skinPerk(me.skin))); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-tone]").forEach(b => b.onclick = () => { me.tone = +b.dataset.tone; save(); sendPresence(true); openShop(); });
  mbody.querySelectorAll("[data-hair]").forEach(b => b.onclick = () => { me.hair = +b.dataset.hair; save(); sendPresence(true); openShop(); });
}
$("#bShop").onclick = () => { openShop(); const b = $("#shprof"); if (b) b.onclick = openProfile; };
$("#bHelp").onclick = () => openNimo();
function setMuted(m) { muted = m; localStorage.setItem("nimolearn_mute", m ? "1" : "0"); if (MUSIC.on === muted) MUSIC.toggle(); if (muted) MUSIC.stop(); document.querySelectorAll(".bmute").forEach(b => b.textContent = muted ? "🔇 Música: NO" : "🎵 Música: SÍ"); if (!muted && !$("#game").classList.contains("hide")) playMusic(); }
document.querySelectorAll(".bmute").forEach(b => b.onclick = () => setMuted(!muted));
setMuted(localStorage.getItem("nimolearn_mute") !== "0");

// ---------- Red (MQTT) ----------
let mq = null, online = false;
const myId = IS_PROF ? "profe-" + uid() : PLAYPROF ? "profe-juega" : ((load() && load().id) || uid());
const TAB = uid(); let dormant = false;
// Solo UNA pestaña activa por jugador: si abres el juego otra vez, la vieja se duerme (si no, tu muñeco salta entre dos sitios)
try { const tbc = new BroadcastChannel("nimolearn-tab-" + myId); const wake = () => { dormant = false; const z = document.getElementById("dormant"); if (z) z.remove(); tbc.postMessage({ tab: TAB }); sendPresence && setTimeout(() => sendPresence(true), 50); };
  tbc.onmessage = e => { if (!e.data || e.data.tab === TAB || IS_PROF) return; dormant = true; if (typeof voiceStop === "function" && voice.on) voiceStop(); if (!document.getElementById("dormant")) { const z = document.createElement("div"); z.id = "dormant"; z.innerHTML = '<div><h2>💤 El juego está abierto en otra pestaña</h2><p>Para que tu personaje no salte de un sitio a otro, solo puede estar activo en una.</p><button class="btn">Jugar aquí</button></div>'; z.querySelector("button").onclick = wake; document.body.appendChild(z); } };
  if (!IS_PROF) setTimeout(() => tbc.postMessage({ tab: TAB }), 300); } catch (e) {}
const DMID = (IS_PROF || PLAYPROF) ? "profe" : myId;
const MQS = [], seenM = new Set();
function connect() {
  if (mq) { sendPresence(true); pub("hi", { id: myId }); return; }
  // Conexión a LOS DOS servidores a la vez: así todos se ven aunque uno falle
  mq = { publish(t, str, o) { try { const d = JSON.parse(str); d._m = uid() + uid(); str = JSON.stringify(d); } catch (e) {} MQS.forEach(c => { if (c.connected) c.publish(t, str, o || {}); }); } };
  const CFGT = `nimolearn/v1/cfg-${SALA}`;
  const upd = () => { const was = online; online = MQS.some(c => c.connected); setNet(online); return was; };
  BROKERS.forEach(url => {
    let c;
    try { c = mqtt.connect(url, { clientId: "nl_" + uid(), clean: true, keepalive: 30, reconnectPeriod: 3000, connectTimeout: 8000 }); } catch (e) { return; }
    MQS.push(c);
    c.on("connect", () => { c.subscribe(BASE + "/#"); c.subscribe(CFGT); upd(); setTimeout(() => { sendPresence(true); pub("hi", { id: myId }); if (IS_PROF) mq.publish(BASE + "/prof", JSON.stringify({ cmd: "hello" })); }, 300); });
    c.on("message", (topic, payload) => { let d; try { d = JSON.parse(payload.toString()); } catch (e) { return; } if (d && d._m) { if (seenM.has(d._m)) return; seenM.add(d._m); if (seenM.size > 4000) seenM.clear(); } if (topic === CFGT) return onMsg("cfg", d); onMsg(topic.slice(BASE.length + 1), d); });
    c.on("close", upd); c.on("offline", upd); c.on("error", () => {});
  });
}
function setNet(on) { const e = $("#net"); if (e) { e.textContent = on ? "● en línea" : "○ conectando..."; e.className = on ? "on" : ""; } }
function pub(sub, obj) { if (mq && online) mq.publish(BASE + "/" + sub, JSON.stringify(obj)); }
let lastPres = 0, presTimer = null;
function presenceObj() { return { id: myId, prof: PLAYPROF || undefined, name: (PLAYPROF ? "👨‍🏫 " : "") + me.name, group: me.group, world, x: player.x, y: player.y, dir: player.dir, skin: me.skin, g: me.g || "chico", tone: me.tone, hair: me.hair, pet: me.pet || null, mood: me.mood || null, coins: me.coins, done: Object.keys(me.done), cry: crystals(me), media: voice.on ? (voice.cam ? "v" : "a") : null, peer: voice.peerId || null, tab: TAB, t: now() }; }
function sendPresence(force) {
  if (!me || IS_PROF || dormant) return;
  const n = now();
  if (!force && n - lastPres < 120) { clearTimeout(presTimer); presTimer = setTimeout(() => sendPresence(true), 130); return; }
  lastPres = n; pub("p/" + myId, presenceObj());
}
setInterval(() => sendPresence(true), 4000);
window.addEventListener("beforeunload", () => pub("leave", { id: myId }));

const roster = {}; // para el profe
const chatLog = [];
function onMsg(sub, d) {
  if (sub.startsWith("desk/")) return onDesk(d);
  if (sub === "duel") return duelMsg(d);
  if (sub.startsWith("p/")) {
    if (d.id === myId) return;
    { const o0 = others[d.id]; if (o0 && d.t && o0.t && d.t < o0.t) return; // mensaje viejo que llega tarde por el otro servidor
      // el mismo jugador abierto en dos sitios: manda el que se ha movido por última vez (el otro suele estar olvidado y quieto)
      if (o0) { const tk = d.tab || "old", tb = o0.tabs || (o0.tabs = {}), pv = tb[tk], moved = !pv || pv.x !== d.x || pv.y !== d.y || pv.w !== d.world;
        const fresh = k => tb[k] && now() - tb[k].t < 10000;
        if (tk === "old" && Object.keys(tb).some(k => k !== "old" && fresh(k))) return; // versión antigua del juego abierta en otro sitio: se ignora
        tb[tk] = { x: d.x, y: d.y, w: d.world, t: now() }; if (!o0.act || !fresh(o0.act) || (o0.act === "old" && tk !== "old") || (pv && moved)) o0.act = tk;
        if (o0.act && tk !== o0.act && tb[o0.act] && now() - tb[o0.act].t < 10000) return; } }
    const isNew = !others[d.id] || now() - (others[d.id].seen || 0) > 15000;
    if (isNew && !IS_PROF && me && d.name) { toast(`👋 <b>${esc(d.name)}</b> ha entrado en el juego`, 2500); if (overOn) setTimeout(renderOver, 50); }
    const o = others[d.id] || (others[d.id] = { rx: d.x * T, ry: d.y * T });
    if (o.world !== d.world) { o.rx = d.x * T; o.ry = d.y * T; }
    Object.assign(o, d, { seen: now() });
    roster[d.id] = Object.assign(roster[d.id] || {}, d, { seen: now() });
    if (!IS_PROF) { renderPlayers(); voiceSync(); } else profDirty = true;
  } else if (sub === "emo") { if (d.id !== myId && typeof d.e === "string" && EMOS.includes(d.e)) throwEmo(d.id, d.e);
  } else if (sub === "hi") { if (d.id !== myId) { setTimeout(() => { sendPresence(true); if (IS_PROF && voice.on) profVoicePresence(); }, Math.random() * 600); }
  } else if (sub === "leave") { delete others[d.id]; if (roster[d.id]) roster[d.id].seen = 0; renderPlayers(); profDirty = true; voiceDrop(d.id); }
  else if (sub === "chat") { chatLog.push(d); if (chatLog.length > 300) chatLog.shift(); renderChat(); if (d.id !== myId && mentionsMe(d)) { toast(`📣 <b>${esc(d.name)}</b> te ha mencionado: ${esc(d.text.slice(0, 80))}`, 6000); try { sfx.coin(); } catch (e) {} $("#bChat") && $("#bChat").classList.add("ping"); } if (IS_PROF) profChat(d); else if (d.id !== myId && !sideOpen("chat")) { $("#bChat").classList.add("ping"); } }
  else if (sub === "dm") { if (d.to === DMID && d.from !== DMID) gotDM(d); }
  else if (sub === "ans") { if (IS_PROF) profAns(d); else if (d.kind !== "link" && d.id !== myId) { wallLive.push(d); if (wallLive.length > 500) wallLive.shift(); } }
  else if (sub === "cfg") { if (d.sheet && d.sheet !== SHEET_URL) { SHEET_URL = d.sheet; localStorage.setItem("nimolearn_sheet", SHEET_URL); } applyCfg(d); }
  else if (sub === "kudos") { if (d.to === myId && !IS_PROF) { addCoins(COIN.kudos, `🙌 de ${d.fromName}`); } chatSys(`🙌 ${d.fromName} da las gracias a ${d.toName}`, true); }
  else if (sub === "prof") {
    if (IS_PROF) return;
    if (d.cmd === "msg") { toast(`👨‍🏫 <b>Profe:</b> ${esc(d.text)}`, 7000); sfx.door(); }
    if (d.cmd === "gather") { toast("👨‍🏫 ¡El profe os llama al Aula!", 5000); sfx.door(); if (world !== 0) { const f = world; world = 0; const [x, y] = doorSpawn(f); place(x, y, "down"); me.world = 0; save(); updateHud(); sendPresence(true); voiceWorldChanged(); } }
    if (d.cmd === "coins" && (d.to === myId || d.to === "all")) addCoins(d.n, `del profe${d.why ? ": " + d.why : ""}`);
    if (d.cmd === "hello") sendPresence(true);
    if (d.cmd === "close") { if (!PLAYPROF) { me.allOpen = false; save(); toast("🔒 Los mundos vuelven a abrirse según tu progreso", 5000); if (overOn) renderOver(); } }
    if (d.cmd === "open") { me.allOpen = true; save(); toast("🔓 ¡El profe ha abierto todos los mundos!", 5000); sfx.crystal(); }
    if (d.cmd === "lives") { me.lives = maxLives(); save(); updateHud(); toast("❤️ ¡El profe os ha curado a todos!", 4000); }
  }
}
function sendAnswer(ch, ok, tries, text, kind) {
  if (PLAYPROF) return;
  const d = { id: myId, name: me.name, group: me.group, world, ch: ch.id, title: ch.title, ok, tries, text: (text || "").slice(0, 3000), kind: kind || "ans", t: now() };
  pub("ans", d);
  if (d.kind !== "link") wallLive.push(d);
  if (SHEET_URL && /^https:\/\/script\.google(usercontent)?\.com\//.test(SHEET_URL) && d.kind !== "link") { try { fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({}, d, { worldName: world ? WBYID[world].name : "Aula", sala: SALA })) }).catch(() => {}); } catch (e) {} }
}

// ---------- Chat y jugadores ----------
let chatCoins = 0;
function sendChat(text, scope) {
  text = text.trim().slice(0, 400); if (!text) return;
  const msg = { id: myId, name: IS_PROF ? "👨‍🏫 Profe" : me.name, group: IS_PROF ? "" : me.group, world: IS_PROF ? -1 : world, text, scope: scope || chatScope, t: now(), prof: IS_PROF };
  pub("chat", msg);
  if (!online) { chatLog.push(msg); renderChat(); }
  if (!IS_PROF && chatCoins < COIN.chatMax) { chatCoins += COIN.chat; me.coins += COIN.chat; save(); updateHud(); }
}
function chatSys(text, local) { const m = { sys: true, text, t: now(), scope: "all" }; if (local) { chatLog.push(m); renderChat(); } else pub("chat", m); }
let chatScope = "all";
function renderChat() {
  const box = $("#chatlog"); if (!box) return;
  const list = chatLog.filter(m => IS_PROF || m.scope === "all" || m.sys || m.prof || m.world === world || m.id === myId || mentionsMe(m)).slice(-120);
  box.innerHTML = list.map(m => m.sys ? `<div class="cm sys">${esc(m.text)}</div>` : `<div class="cm ${m.prof ? "prof" : ""} ${m.id === myId ? "mine" : ""} ${mentionsMe(m) ? "tome" : ""}"><b>${esc(m.name)}</b>${m.group ? `<i>G${esc(m.group)}</i>` : ""}${m.scope !== "all" && m.world >= 0 ? `<i>📍${esc(m.world ? WBYID[m.world].name : "Aula")}</i>` : ""}<span>${markMentions(m.text)}</span></div>`).join("");
  box.scrollTop = box.scrollHeight;
}
$("#chatform") && ($("#chatform").onsubmit = e => { e.preventDefault(); const i = $("#chatin"); sendChat(i.value); i.value = ""; });
document.querySelectorAll("[data-scope]").forEach(b => b.onclick = () => { chatScope = b.dataset.scope; document.querySelectorAll("[data-scope]").forEach(x => x.classList.toggle("on", x === b)); renderChat(); });
const kudosGiven = new Set();
function renderPlayers() {
  const box = $("#plist"); if (!box || IS_PROF) return;
  const live = Object.values(others).filter(o => now() - o.seen < 15000);
  $("#pcount").textContent = live.length + 1;
  box.innerHTML = [`<div class="pl me"><b>${esc(me.name)} (tú)</b><span>📍 ${esc(world ? WBYID[world].name : "Aula Nimo")}</span></div>`].concat(live.sort((a, b) => (a.world === world ? -1 : 1)).map(o => `<div class="pl"><b>${esc(o.name)}</b> <i>G${esc(o.group)}</i>${o.media ? " 🎙" : ""}<span>📍 ${esc(o.world ? (WBYID[o.world] || {}).name : "Aula Nimo")} · 💎${(o.cry || []).length}</span><div class="pb">${o.world !== world && has("tp") && unlocked(o.world) ? `<button class="btn sm" data-go="${esc(o.id)}">🌀 Ir con ${esc(o.name.split(" ")[0])}</button>` : ""}<button class="btn sm" data-dm="${esc(o.prof ? "profe" : o.id)}" data-dmn="${esc(o.name)}" title="Chat privado">💬</button><button class="btn sm ghost" data-ku="${esc(o.id)}" ${kudosGiven.has(o.id) ? "disabled" : ""} title="Dale las gracias si te ha ayudado (+${COIN.kudos} 🪙 para esa persona)">🙌</button></div></div>`)).join("");
  if (!live.some(o => o.prof)) box.insertAdjacentHTML("beforeend", `<div class="pl"><b>👨‍🏫 Profe</b><span>Escríbele en privado si tienes una duda</span><div class="pb"><button class="btn sm" data-dm="profe" data-dmn="👨‍🏫 Profe">💬 Privado</button></div></div>`);
  box.querySelectorAll("[data-dm]").forEach(b => b.onclick = () => openDM(b.dataset.dm, b.dataset.dmn));
  box.querySelectorAll("[data-go]").forEach(b => b.onclick = () => teleportTo(b.dataset.go));
  box.querySelectorAll("[data-ku]").forEach(b => b.onclick = () => { const o = others[b.dataset.ku]; if (!o || kudosGiven.has(o.id)) return; kudosGiven.add(o.id); pub("kudos", { from: myId, fromName: me.name, to: o.id, toName: o.name }); renderPlayers(); });
}
setInterval(() => { if (!IS_PROF && me) renderPlayers(); }, 5000);
function sideOpen(tab) { return document.body.classList.contains("side-" + tab); }
function openSide(tab) { ["chat", "players", "voice"].forEach(x => document.body.classList.remove("side-" + x)); document.body.classList.add("side-" + tab); document.querySelectorAll(".stab").forEach(b => b.classList.toggle("on", b.dataset.tab === tab)); if (tab === "chat") $("#bChat").classList.remove("ping"); }
document.querySelectorAll(".stab").forEach(b => b.onclick = () => openSide(b.dataset.tab));
$("#bChat") && ($("#bChat").onclick = () => { document.body.classList.toggle("side-open"); openSide("chat"); });

// ---------- Voz y cámara (WebRTC con PeerJS) ----------
const voice = { on: false, cam: false, stream: null, peer: null, peerId: null, calls: {} };
// Solo UNA pestaña por ordenador con la voz: evita oírse a uno mismo / voz doble
let vbc = null; try { vbc = new BroadcastChannel("nimolearn-voz"); vbc.onmessage = e => { if (e.data && e.data.on && e.data.tab !== TAB && voice.on) { voiceStop(); toast("🎧 La voz se ha pasado a tu otra pestaña del juego (solo puede estar en una)", 5000); } }; } catch (e) {}
async function voiceStart(cam) {
  if (vbc) vbc.postMessage({ on: true, tab: TAB });
  try {
    voice.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: cam ? { width: 320, height: 240 } : false });
  } catch (e) { toast("No se pudo acceder al micro/cámara. Revisa los permisos del navegador."); return; }
  voice.on = true; voice.cam = !!cam;
  addTile("me", IS_PROF ? "Profe" : me.name + " (tú)", voice.stream, true);
  if (!voice.peer) {
    voice.peerId = `nimolearn-${SALA}-${IS_PROF ? "profe" : myId}-${uid().slice(0, 4)}`;
    voice.peer = new Peer(voice.peerId, { debug: 0 });
    voice.peer.on("open", () => { sendPresence(true); voiceSync(); if (IS_PROF) profVoicePresence(); });
    voice.peer.on("call", call => {
      if (!voice.on) { call.close(); return; }
      if (!IS_PROF) { const o = Object.values(others).find(x => x.peer === call.peer); if (o && (o.world !== world || !(o.prof || vdist(o) <= VX))) { call.close(); return; } }
      call.answer(voice.stream); hookCall(call, call.peer);
    });
    voice.peer.on("error", e => { if (String(e.type) === "unavailable-id") return; console.warn(e); });
  } else { sendPresence(true); voiceSync(); }
  updateVoiceUI();
}
function voiceStop() {
  Object.values(voice.calls).forEach(c => { try { c.close(); } catch (e) {} }); voice.calls = {};
  if (voice.stream) voice.stream.getTracks().forEach(t => t.stop()); voice.stream = null; voice.on = false; voice.cam = false;
  $("#tiles").innerHTML = ""; sendPresence(true); if (IS_PROF) profVoicePresence(); updateVoiceUI();
}
function hookCall(call, pid) {
  voice.calls[pid] = call;
  call.on("stream", s => { const o = Object.values(IS_PROF ? roster : others).find(x => x.peer === pid); addTile(pid, o ? o.name : (pid.includes("-profe-") ? "Profe" : "Compañero"), s, false); });
  call.on("close", () => { removeTile(pid); delete voice.calls[pid]; });
  call.on("error", () => { removeTile(pid); delete voice.calls[pid]; });
}
function voiceRoomOf(o) { return o.world; }
let profVoiceWorld = 0;
function myVoiceRoom() { return IS_PROF ? profVoiceWorld : world; }
const VR = 2; // radio en el que se OYE (2 casillas alrededor)
const VC = VR + 4, VX = VR + 7; // la llamada se abre antes (VC) y se cierra tarde (VX) para que no parpadee; el volumen se abre/cierra al instante según VR
function vdist(o) { return Math.max(Math.abs(o.x - player.x), Math.abs(o.y - player.y)); }
function inEar(o) { if (IS_PROF || o.prof) return true; return vdist(o) <= (voice.calls[o.peer] ? VX : VC); }
function audible(o) { if (IS_PROF || o.prof) return true; return vdist(o) <= VR; }
const vmiss = {};
function voiceSync() {
  if (!voice.on || !voice.peer || !voice.peer.open) return;
  const pool = Object.values(IS_PROF ? roster : others).concat(profPeer ? [profPeer] : []);
  const profPlaying = !IS_PROF && pool.some(o => o.id === "profe-juega" && o.media && now() - (o.seen || 0) < 15000);
  const ok = o => o.peer && o.media && !(profPlaying && o.id === "profe") && now() - (o.seen || 0) < 15000 && voiceRoomOf(o) === myVoiceRoom();
  const want = new Set(pool.filter(o => ok(o) && inEar(o)).map(o => o.peer));
  const hear = new Set(pool.filter(o => ok(o) && audible(o)).map(o => o.peer));
  // volumen por cercanía: sin cortar la llamada (así no se encoge/estira la ventana ni tarda en volver)
  Object.keys(voice.calls).forEach(pid => { const t = document.querySelector(`#tiles [data-t="${CSS.escape(pid)}"]`); if (!t) return; const v = t.querySelector("video"), on = hear.has(pid); if (v) { v.muted = !on; v.volume = 1; } t.classList.toggle("far", !on); });
  // llamar solo si mi id es "mayor" para no duplicar
  want.forEach(pid => { vmiss[pid] = 0; if (!voice.calls[pid] && voice.peerId > pid) { const c = voice.peer.call(pid, voice.stream); if (c) hookCall(c, pid); } });
  const bv = $("#bVoice"); if (bv && voice.on) { const names = [...hear].map(pid => { const o = pool.find(x => x.peer === pid); return o ? o.name.split(" ")[0] : "?"; }); bv.textContent = names.length ? "🔊 Hablando con " + names.join(", ") : "🎧 Voz: SÍ (acércate a alguien)"; }
  Object.keys(voice.calls).forEach(pid => {
    const c = voice.calls[pid], st = c.peerConnection && c.peerConnection.iceConnectionState;
    const dead = st === "failed" || st === "closed";
    if (!want.has(pid)) vmiss[pid] = (vmiss[pid] || 0) + 1;
    if (dead || vmiss[pid] >= 4) { try { c.close(); } catch (e) {} removeTile(pid); delete voice.calls[pid]; delete vmiss[pid]; }
  });
}
let profPeer = null; // presencia de voz del profe
function voiceDrop(id) { const o = others[id] || roster[id]; if (o && o.peer && voice.calls[o.peer]) { voice.calls[o.peer].close(); } }
function voiceWorldChanged() { if (voice.on) { Object.values(voice.calls).forEach(c => { try { c.close(); } catch (e) {} }); voice.calls = {}; document.querySelectorAll("#tiles .tile:not(.me)").forEach(t => t.remove()); setTimeout(voiceSync, 600); } updateVoiceUI(); }
function addTile(id, name, stream, mine) {
  let t = document.querySelector(`#tiles [data-t="${CSS.escape(id)}"]`);
  if (!t) { t = document.createElement("div"); t.className = "tile" + (mine ? " me" : ""); t.dataset.t = id; t.innerHTML = `<video autoplay playsinline ${mine ? "muted" : ""}></video><span></span>`; $("#tiles").appendChild(t); }
  const v = t.querySelector("video"); if (mine) { v.muted = true; v.volume = 0; } v.srcObject = stream; t.querySelector("span").textContent = name;
  t.classList.toggle("audio", !stream.getVideoTracks().length);
}
function removeTile(id) { const t = document.querySelector(`#tiles [data-t="${CSS.escape(id)}"]`); if (t) t.remove(); }
function updateVoiceUI() {
  const st = $("#vstate"); if (!st) return;
  const room = myVoiceRoom();
  st.innerHTML = IS_PROF ? (voice.on ? `En la sala de <b>${esc(room ? WBYID[room].name : "Aula Nimo")}</b>` : `Únete a la sala de un mundo.`) : voice.on ? `🎧 <b>Voz por cercanía activada</b> ${voice.cam ? "(con cámara)" : ""}. Oyes a quien esté dentro de tu recuadro azul (2 casillas a tu alrededor). Si te alejas, deja de oírse. Al profe se le oye en todo el mundo.` : `Activa la voz y acércate a alguien para hablar: se oye a quien esté a 2 casillas o menos.`;
  const bm = $("#bMic"); if (bm) { bm.style.display = voice.on ? "" : "none"; const a = voice.stream && voice.stream.getAudioTracks()[0]; bm.textContent = a && !a.enabled ? "🔇 Micro: NO" : "🎙️ Micro: SÍ"; }
  const bv = $("#bVoice"); if (bv) { bv.textContent = voice.on ? "🎧 Voz: SÍ" : "🎧 Voz: NO"; bv.classList.toggle("ghost", !voice.on); }
  $("#vjoin").style.display = voice.on ? "none" : ""; $("#vjoincam").style.display = voice.on ? "none" : ""; $("#vleave").style.display = voice.on ? "" : "none";
  $("#vmute").style.display = voice.on ? "" : "none";
}
$("#vjoin").onclick = () => voiceStart(false);
$("#vjoincam").onclick = () => voiceStart(true);
$("#vleave").onclick = () => voiceStop();
$("#vmute").onclick = () => { if (!voice.stream) return; const a = voice.stream.getAudioTracks()[0]; a.enabled = !a.enabled; $("#vmute").textContent = a.enabled ? "🎙️ Silenciar" : "🔇 Activar micro"; };
setInterval(() => voiceSync(), 1000);

// ---------- Inscripción ----------
const PORTADA = new Image(); PORTADA.onload = () => $("#login").classList.add("hasimg"); PORTADA.src = "img/portada.jpg";
const MAPIMG = new Image(); MAPIMG.src = "img/mapa.jpg";
function showLogin() {
  $("#leye").onclick = () => { const k = $("#lkey"), show = k.type === "password"; k.type = show ? "text" : "password"; $("#leye").textContent = show ? "🙈" : "👁"; k.focus(); };
  $("#login").classList.remove("hide");
  const prev = load();
  $("#lgroup").innerHTML = GROUPS.map(g => `<option value="${esc(g)}">Grupo ${esc(g)}</option>`).join("") + `<option value="otro">Otro</option>`;
  const st = { tone: prev ? prev.tone : 0, hair: prev ? prev.hair : 0, g: prev && prev.g || "chico", e: prev && prev.e || "🦊" };
  if (PLAYPROF || localStorage.getItem("nimolearn_key") === "ok") { const pw = $("#lkey").closest(".pw"); pw.previousElementSibling.style.display = "none"; pw.style.display = "none"; }
  let fresh = false;
  if (prev) { $("#lname").value = prev.name; $("#lgroup").value = prev.group; $("#lcont").textContent = `▶ Continuar como ${prev.name}`;
    let nb = $("#lnew"); if (!nb) { nb = document.createElement("button"); nb.type = "button"; nb.id = "lnew"; nb.className = "btn ghost"; $("#lcont").after(nb); }
    nb.textContent = "🆕 Nueva partida"; nb.style.marginLeft = "8px";
    nb.onclick = () => { if (!fresh) { fresh = true; $("#lname").value = ""; $("#lname").focus(); st.tone = 0; st.hair = 0; $("#lcont").textContent = "¡Empezar de cero! ▶"; nb.textContent = "↩️ No, mejor continuar"; toast("🆕 Empiezas de cero: tu partida anterior (monedas, retos y atuendos) se borra al entrar.", 5000); }
      else { fresh = false; $("#lname").value = prev.name; st.tone = prev.tone; st.hair = prev.hair; $("#lcont").textContent = `▶ Continuar como ${prev.name}`; nb.textContent = "🆕 Nueva partida"; } drawPrev(); };
  }
  const pv = $("#lprev"), pk = pv.getContext("2d"); pk.imageSmoothingEnabled = false;
  let f = 0;
  const drawPrev = () => { pk.setTransform(1, 0, 0, 1, 0, 0); pk.clearRect(0, 0, 120, 120); pk.setTransform(6, 0, 0, 6, 0, 0); drawChar(pk, 2, 3, ["down", "left", "up", "right"][Math.floor(f / 8) % 4], f % 2, lookOf({ g: st.g, tone: st.tone, hair: st.hair, skin: prev && !fresh ? prev.skin : "aprendiz" })); };
  const iv = setInterval(() => { f++; drawPrev(); }, 220); drawPrev();
  $("#lgen").innerHTML = genBtns(st.g);
  $("#lgen").onclick = e => { const b = e.target.closest("[data-g]"); if (!b) return; st.g = b.dataset.g; $("#lgen").querySelectorAll(".gen").forEach(x => x.classList.toggle("on", x === b)); drawPrev(); };
  $("#lemo").innerHTML = emoBtns(st.e);
  $("#lemo").onclick = e => { const b = e.target.closest("[data-e]"); if (!b) return; st.e = b.dataset.e; $("#lemo").querySelectorAll(".emb").forEach(x => x.classList.toggle("on", x === b)); };
  $("#ltone").innerHTML = TONES.map((c, i) => `<button type="button" class="sw ${i === st.tone ? "on" : ""}" style="background:${c}" data-i="${i}"></button>`).join("");
  $("#lhair").innerHTML = HAIRS.map((c, i) => `<button type="button" class="sw ${i === st.hair ? "on" : ""}" style="background:${c}" data-i="${i}"></button>`).join("");
  $("#ltone").onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; st.tone = +b.dataset.i; $("#ltone").querySelectorAll(".sw").forEach(x => x.classList.toggle("on", x === b)); drawPrev(); };
  $("#lhair").onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; st.hair = +b.dataset.i; $("#lhair").querySelectorAll(".sw").forEach(x => x.classList.toggle("on", x === b)); drawPrev(); };
  let imported = null;
  $("#limport").onclick = () => { const c = prompt("Pega tu código de partida:"); if (!c) return; try { imported = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); delete imported.id; $("#lname").value = imported.name || ""; toast("💾 Partida cargada: pulsa Entrar"); } catch (e) { toast("Código no válido"); } };
  $("#lform").onsubmit = e => {
    e.preventDefault();
    const name = $("#lname").value.trim().replace(/\s+/g, " ").slice(0, 24); if (name.length < 2) { $("#lname").focus(); return; }
    if (!PLAYPROF && localStorage.getItem("nimolearn_key") !== "ok") { if ($("#lkey").value.trim() !== ACCESS_KEY) { toast("🔒 Clave de acceso incorrecta"); sfx.bad(); $("#lkey").focus(); return; } localStorage.setItem("nimolearn_key", "ok"); }
    clearInterval(iv);
    me = Object.assign({ id: myId, coins: 0, done: {}, owned: ["aprendiz"], skin: "aprendiz", world: 0, texts: {}, lives: 3, boss: {} }, fresh ? {} : prev || {}, { name, group: $("#lgroup").value, g: st.g, e: st.e, tone: st.tone, hair: st.hair });
    if (imported) Object.assign(me, imported, { name, group: $("#lgroup").value });
    if (me.lives == null) me.lives = 3; me.boss = me.boss || {};
    if (PLAYPROF) { me.allOpen = true; me.owned = SKINS.map(k => k.id); if (!prev) { me.skin = "leyenda"; me.coins = 999; } me.lives = 4; }
    save();
    $("#login").classList.add("hide");
    world = me.world || 0;
    const m0 = getMap(world);
    if (me.px != null && !solid(m0, me.px, me.py) && !m0.portals.some(p => p.x === me.px && p.y === me.py)) place(me.px, me.py, "down"); else if (world) place(10, 13, "up"); else place(10, 5, "up");
    connect(); updateHud(); renderPlayers(); updateVoiceUI(); MUSIC.play("hub");
    sfx.door(); firstTime = !prev;
    showOver();
    chatSys(`👋 ${me.name} (Grupo ${me.group}) ha entrado en el aula`);
  };
}

// ---------- PANEL DEL PROFESOR ----------
let profView = false, profDirty = true, profWorld = 0;
const answers = JSON.parse(localStorage.getItem(LS + "_prof_ans") || "[]");
function showProf() {
  const ok = sessionStorage.getItem("nl_prof") === "1" || prompt("PIN del profe:") === PROF_PIN;
  if (!ok) { document.body.innerHTML = "<p style='padding:40px;font:20px monospace'>PIN incorrecto.</p>"; return; }
  sessionStorage.setItem("nl_prof", "1");
  document.body.classList.add("prof");
  $("#profp").classList.remove("hide"); profView = true;
  const link = location.href.split("?")[0] + `?sala=${SALA}` + (Q.get("grupos") ? `&grupos=${Q.get("grupos")}` : "");
  $("#plink").value = link;
  $("#psala").textContent = SALA;
  $("#pworlds").innerHTML = [0].concat(ALL.map(w => w.id)).map(id => `<button class="wbtn" data-w="${id}">${id ? id + ". " + esc(WBYID[id].name) : "🏫 Aula Nimo"}<span data-wc="${id}">0</span></button>`).join("");
  $("#pworlds").onclick = e => { const b = e.target.closest("[data-w]"); if (!b) return; profWorld = +b.dataset.w; document.querySelectorAll(".wbtn").forEach(x => x.classList.toggle("on", x === b)); };
  document.querySelector(".wbtn").classList.add("on");
  $("#pfilter").innerHTML = `<option value="">Todos los mundos</option>` + ALL.map(w => `<option value="${w.id}">${w.id}. ${esc(w.name)}</option>`).join("");
  $("#pfilter").onchange = renderAnswers; $("#ponlyopen").onchange = renderAnswers;
  $("#pmsgf").onsubmit = e => { e.preventDefault(); const v = $("#pmsg").value.trim(); if (!v) return; pub("prof", { cmd: "msg", text: v }); $("#pmsg").value = ""; toast("Mensaje enviado a todos"); };
  $("#psheet").value = SHEET_URL;
  $("#psheetb").onclick = () => { const u = $("#psheet").value.trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(u)) { toast("Pega la URL de la app web (https://script.google.com/macros/s/.../exec)"); return; } SHEET_URL = u; localStorage.setItem("nimolearn_sheet", u); if (mq && online) pubCfg(); toast("✔ Hoja conectada: el alumnado ya envía allí sus respuestas"); };
  $("#pclose") && ($("#pclose").onclick = () => { if (confirm("¿Volver a cerrar los mundos? Cada estudiante conserva lo que haya desbloqueado por su cuenta.")) { pub("prof", { cmd: "close" }); toast("Mundos restablecidos"); } });
  $("#popen").onclick = () => { if (confirm("¿Abrir todos los mundos (y la Torre) a todo el alumnado?")) { pub("prof", { cmd: "open" }); toast("Mundos abiertos"); } };
  $("#plives").onclick = () => { pub("prof", { cmd: "lives" }); toast("Vidas restauradas"); };
  $("#pgather").onclick = () => { pub("prof", { cmd: "gather" }); toast("Llamada al aula enviada"); };
  $("#pcoinsall").onclick = () => { const n = +prompt("¿Cuántas monedas a TODOS?", "20"); if (n > 0) pub("prof", { cmd: "coins", to: "all", n, why: "regalo de clase" }); };
  $("#pcsv").onclick = exportCsv;
  $("#pclear").onclick = () => { if (confirm("¿Borrar el registro de respuestas guardado en ESTE navegador?")) { answers.length = 0; localStorage.setItem(LS + "_prof_ans", "[]"); renderAnswers(); } };
  $("#pchatf").onsubmit = e => { e.preventDefault(); sendChat($("#pchatin").value, "all"); $("#pchatin").value = ""; };
  $("#pvjoin").onclick = () => { profVoiceWorld = profWorld; voiceStart(false); setTimeout(updateProfVoice, 300); };
  $("#pvleave").onclick = () => { voiceStop(); updateProfVoice(); };
  connect(); renderAnswers();
  setInterval(() => { if (profDirty) { renderRoster(); profDirty = false; } }, 1000);
  setInterval(renderRoster, 5000);
}
function profVoicePresence() { pub("p/profe", { id: "profe", name: "👨‍🏫 Profe", group: "", world: profVoiceWorld, x: 10, y: 7, dir: "down", skin: "leyenda", tone: 1, hair: 0, media: voice.on ? "a" : null, peer: voice.peerId, prof: true, t: now() }); }
setInterval(() => { if (IS_PROF && voice.on) profVoicePresence(); }, 4000);
function updateProfVoice() { $("#pvstate").textContent = voice.on ? `🎙 Hablando en ${profVoiceWorld ? WBYID[profVoiceWorld].name : "Aula Nimo"}` : "Elige un mundo arriba y únete a su sala de voz."; }
const pc = $("#pcv"), px = pc ? pc.getContext("2d") : null;
if (pc) { pc.width = MW * T * S; pc.height = MH * T * S; px.imageSmoothingEnabled = false; }
function renderProf(t) {
  if (!px) return;
  const m = getMap(profWorld);
  px.setTransform(S, 0, 0, S, 0, 0);
  const saveMe = me; me = me || { done: {}, boss: {}, lives: 3 };
  drawMap(px, m, t);
  const sw = world; world = profWorld; m.npcs.forEach(n => drawNPC(px, n, t)); world = sw;
  Object.values(roster).filter(o => o.world === profWorld && !o.prof && now() - o.seen < 15000).forEach(o => { o.rx = o.rx == null ? o.x * T : o.rx + (o.x * T - o.rx) * .25; o.ry = o.ry == null ? o.y * T : o.ry + (o.y * T - o.ry) * .25; drawChar(px, o.rx, o.ry, o.dir || "down", 0, lookOf(o)); nameTag(px, o.rx, o.ry, o.name, "#ffe9a8"); });
  me = saveMe;
}
function renderRoster() {
  const list = Object.values(roster).filter(o => !o.prof).sort((a, b) => (b.done || []).length - (a.done || []).length);
  const live = list.filter(o => now() - o.seen < 15000);
  $("#pcountp").textContent = `${live.length} conectados · ${list.length} en total`;
  [0].concat(ALL.map(w => w.id)).forEach(id => { const e = document.querySelector(`[data-wc="${id}"]`); if (e) e.textContent = live.filter(o => o.world === id).length; });
  const tc = totalChallenges();
  $("#proster").innerHTML = `<tr><th>Alumno/a</th><th>G</th><th>Dónde</th><th>💎</th><th>Retos</th><th>🪙</th><th>Mundos (✔ retos)</th><th></th></tr>` + list.map(o => {
    const on = now() - o.seen < 15000, d = new Set(o.done || []);
    const per = ALL.map(w => { const n = w.challenges.filter(c => d.has(c.id)).length; return `<span class="mw ${n === w.challenges.length ? "full" : n ? "half" : ""}" title="${esc(w.name)}">${n}</span>`; }).join("");
    const nret = [...d].filter(x => !x.includes("q")).length;
    return `<tr class="${on ? "" : "off"}"><td><b>${esc(o.name)}</b>${o.media ? " 🎙" : ""}</td><td>${esc(o.group)}</td><td>${on ? esc(o.world ? WBYID[o.world].name : "Aula") : "desconectado"}</td><td>${(o.cry || []).length}</td><td>${nret}/${tc}</td><td>${o.coins || 0}</td><td class="mws">${per}</td><td><button class="btn sm" data-gc="${esc(o.id)}">+🪙</button> <button class="btn sm ghost" data-see="${esc(o.id)}">Ver</button> <button class="btn sm" data-dm="${esc(o.id)}" data-dmn="${esc(o.name)}">💬</button></td></tr>`;
  }).join("");
  $("#proster").querySelectorAll("[data-gc]").forEach(b => b.onclick = () => { const n = +prompt("¿Cuántas monedas? (p. ej. por resolver dudas)", "20"); if (n > 0) { const why = prompt("Motivo (opcional)", "por ayudar") || ""; pub("prof", { cmd: "coins", to: b.dataset.gc, n, why }); toast("Monedas enviadas"); } });
  $("#proster").querySelectorAll("[data-dm]").forEach(b => b.onclick = () => openDM(b.dataset.dm, b.dataset.dmn));
  $("#proster").querySelectorAll("[data-see]").forEach(b => b.onclick = () => { $("#pwho").value = roster[b.dataset.see].name; renderAnswers(); });
}
function profAns(d) { if (d.kind === "link") { (roster[d.id] = roster[d.id] || {}).links = ((roster[d.id] || {}).links || 0) + 1; } answers.push(d); if (answers.length > 3000) answers.shift(); localStorage.setItem(LS + "_prof_ans", JSON.stringify(answers)); renderAnswers(); }
function renderAnswers() {
  const box = $("#pans"); if (!box) return;
  const wf = $("#pfilter").value, onlyOpen = $("#ponlyopen").checked, who = ($("#pwho").value || "").toLowerCase();
  const list = answers.filter(a => (!wf || String(a.world) === wf) && (!onlyOpen || (a.text && a.text.length > 25 && a.kind !== "link")) && (!who || (a.name || "").toLowerCase().includes(who))).slice(-200).reverse();
  box.innerHTML = list.map(a => `<div class="pa ${a.kind === "link" ? "lk" : a.ok ? "ok" : a.ok === false ? "ko" : ""}"><div><b>${esc(a.name)}</b> <i>G${esc(a.group)}</i> · ${esc(a.world ? (WBYID[a.world] || {}).name : "Aula")} · <u>${esc(a.title)}</u> ${a.kind === "link" ? "🔗" : a.ok ? "✔" : "✘"}${a.tries > 1 ? ` (${a.tries} intentos)` : ""} <small>${new Date(a.t).toLocaleTimeString()}</small></div>${a.text ? `<pre>${esc(a.text)}</pre>` : ""}</div>`).join("") || "<p class='mini'>Aquí irán apareciendo las respuestas en directo.</p>";
}
$("#pwho") && ($("#pwho").oninput = renderAnswers);
function profChat(d) { renderChat(); }
function exportCsv() {
  const rows = [["hora", "alumno", "grupo", "mundo", "reto", "correcto", "intentos", "texto"]].concat(answers.map(a => [new Date(a.t).toLocaleString(), a.name, a.group, a.world ? (WBYID[a.world] || {}).name : "Aula", a.title, a.ok, a.tries, (a.text || "").replace(/\n/g, " ")]));
  const csv = "﻿" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `nimolearn-${SALA}-respuestas.csv`; a.click();
}
$("#pplay") && ($("#pplay").onclick = () => window.open(location.pathname + "?sala=" + encodeURIComponent(SALA) + "&jugarprofe", "_blank"));
$("#pcopy") && ($("#pcopy").onclick = () => { $("#plink").select(); navigator.clipboard && navigator.clipboard.writeText($("#plink").value); toast("Enlace copiado"); });

// ---------- Patio exterior, escritorios propios y misiones divergentes ----------
const PATIO = { id: 10, name: "Biblioteca de estudio", tema: "Sala de estudio · Escritorios", theme: "study", challenges: [], intro: "¡Bienvenid@ a la Biblioteca de estudio! Silencio, libros y más escritorios. Ponte delante de uno libre y pulsa ESPACIO (o A) para quedártelo. Luego decóralo con cosas de la 👕 Tienda." };
WBYID[10] = PATIO;
const DESK_ITEMS = [
  { id: "pc", ic: "💻", name: "Ordenador", price: 120 }, { id: "teclado", ic: "⌨️", name: "Teclado gamer", price: 80 },
  { id: "raton", ic: "🖱️", name: "Ratón", price: 40 }, { id: "maceta", ic: "🪴", name: "Maceta", price: 50 },
  { id: "lampara", ic: "💡", name: "Lámpara", price: 60 }, { id: "libros", ic: "📚", name: "Libros", price: 40 },
  { id: "taza", ic: "☕", name: "Taza", price: 20 }, { id: "cascos", ic: "🎧", name: "Auriculares", price: 90 },
  { id: "silla", ic: "🪑", name: "Silla gamer", price: 150 }, { id: "trofeo", ic: "🏆", name: "Trofeo", price: 200 }
];
const desks = JSON.parse(localStorage.getItem("nimolearn_desks_" + SALA) || "{}");
function saveDesks() { try { localStorage.setItem("nimolearn_desks_" + SALA, JSON.stringify(desks)); } catch (e) {} }
function myDeskKey() { return Object.keys(desks).find(k => desks[k] && desks[k].id === myId); }
function pubDesk(key) { const d = desks[key] || { key, id: null }; if (mq && online) mq.publish(BASE + "/desk/" + key, JSON.stringify(d), { retain: true, qos: 1 }); }
function onDesk(d) { if (!d || !d.key) return; const cur = desks[d.key]; if (cur && cur.t && d.t && d.t < cur.t) return; if (!d.id) delete desks[d.key]; else desks[d.key] = d; saveDesks(); }
function buildPatio() {
  const tiles = [], npcs = [], portals = [{ x: 10, y: 14, to: 0 }];
  const deskX = [2, 3, 5, 6, 8, 12, 14, 15, 17, 18], deskY = [2, 5, 8, 11];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let t = "g";
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) t = "ob";
    else if (deskY.includes(y) && deskX.includes(x)) t = "desk";
    else if (y === 1 && x !== 10) t = "ob"; // estanterías al fondo
    else if (x === 10) t = "crp";
    else if (y === 13) t = "pth";
    else if ((x === 1 || x === MW - 2) && y % 3 === 0) t = "deco"; // plantas y lámparas en los laterales
    tiles.push(t);
  }
  tiles[14 * MW + 10] = "exit";
  npcs.push({ x: 11, y: 13, kind: "sign2" });
  return { theme: THEMES.study, tiles, npcs, portals, wid: 10 };
}
function drawDeskTile(c, x, y, key) {
  const P = x * T, Q = y * T, O = "#1b1730";
  R(c, O, P, Q + 3, T, 11); R(c, "#a86b3a", P + 1, Q + 4, 14, 7); R(c, "#8a5528", P + 1, Q + 10, 14, 3);
  const d = desks[key]; if (!d) { R(c, "#ffffff", P + 4, Q + 5, 5, 3); return; }
  const it = new Set(d.items || []);
  if (it.has("silla")) { R(c, O, P + 4, Q + 13, 8, 4); R(c, "#e63946", P + 5, Q + 13, 6, 3); R(c, "#111", P + 6, Q + 14, 4, 1); }
  if (it.has("pc")) { R(c, O, P + 4, Q - 3, 8, 7); R(c, "#7df9ff", P + 5, Q - 2, 6, 4); R(c, O, P + 7, Q + 4, 2, 1); }
  if (it.has("teclado")) { R(c, O, P + 3, Q + 6, 9, 2); R(c, "#ff4dd2", P + 4, Q + 6, 7, 1); }
  if (it.has("raton")) { R(c, O, P + 12, Q + 6, 2, 2); }
  if (it.has("maceta")) { R(c, "#c0603a", P + 13, Q + 1, 3, 3); R(c, "#2f8a45", P + 12, Q - 2, 4, 3); }
  if (it.has("lampara")) { R(c, O, P + 1, Q - 3, 1, 7); R(c, "#ffd84a", P, Q - 4, 3, 2); }
  if (it.has("libros")) { R(c, "#3a8bd9", P + 1, Q + 1, 2, 3); R(c, "#e07a5f", P + 3, Q + 1, 1, 3); }
  if (it.has("taza")) { R(c, "#fff", P + 11, Q + 4, 2, 2); }
  if (it.has("cascos")) { R(c, O, P + 1, Q + 6, 3, 1); R(c, O, P + 1, Q + 7, 1, 1); R(c, O, P + 3, Q + 7, 1, 1); }
  if (it.has("trofeo")) { R(c, "#ffd84a", P + 9, Q - 2, 3, 3); R(c, "#ffd84a", P + 10, Q + 1, 1, 2); }
}
function deskTag(c, X, Y, txt, col, fit) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = "bold 13px VT323, monospace";
  if (fit) { const mx = T * S - 4; while (txt.length > 3 && c.measureText(txt).width + 6 > mx) txt = txt.slice(0, -2) + "…"; }
  const w = c.measureText(txt).width + 6, x = (X + 8) * S - w / 2, y = (Y - 4) * S - 14;
  c.fillStyle = "rgba(27,23,48,.82)"; c.fillRect(x, y, w, 14); c.strokeStyle = col; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, 13);
  c.fillStyle = col; c.fillText(txt, x + 3, y + 11); c.restore();
}
function drawDeskTags(c) {
  for (const k in desks) {
    const d = desks[k]; if (!d || !d.id) continue; const [w, x, y] = k.split("-").map(Number); if (w !== world) continue;
    const mine = d.id === myId, near = Math.abs(player.x - x) <= 1 && Math.abs(player.y - y) <= 1;
    const short = (d.name || "").split(" ")[0].slice(0, 10);
    deskTag(c, x * T, y * T, `${d.e || "🪑"} ${near ? "Estudio de: " + d.name : short}`, mine ? "#9bf6ff" : "#ffd84a", !near);
  }
}
function deskKey(wid, x, y) { return `${wid}-${x}-${y}`; }
function openDesk(wid, x, y) {
  const key = deskKey(wid, x, y), d = desks[key], mine = myDeskKey();
  if (d && d.id !== myId) return deskInfo(d);
  if (d && d.id === myId) return openShop("desk");
  if (IS_PROF) return;
  const take = () => { if (mine) { const old = desks[mine]; delete desks[mine]; pubDesk(mine); desks[key] = Object.assign({}, old, { key, t: now() }); } else desks[key] = { key, id: myId, name: me.name, e: me.e || "🦊", items: me.deskItems || [], t: now() }; saveDesks(); pubDesk(key); sfx.crystal(); toast("🪑 ¡Este escritorio ya es tuyo! Decóralo desde la 👕 Tienda."); };
  if (mine) talk(["Ya tienes un escritorio en otro sitio. ¿Te mudas aquí con todas tus cosas?"], "Escritorio", null, take); else take();
}
function deskSync() { const k = myDeskKey(); if (!k) return; desks[k].name = me.name; desks[k].e = me.e || "🦊"; desks[k].items = me.deskItems || []; desks[k].t = now(); saveDesks(); pubDesk(k); }
// ---------- Sala de recreo: crea tus propios juegos con Canva IA ----------
const CANVA_AI = "https://www.canva.com/ai/";
const RECREO_PROMPTS = [
  { ic: "🏆", t: "Concurso", p: "Crea un juego de concurso con 10 preguntas sobre los tres momentos de la evaluación (inicial, continua y final). Que tenga marcador de puntos, una pregunta por pantalla y un feedback corto en cada respuesta." },
  { ic: "🧩", t: "Arrastra y clasifica", p: "Diseña un juego de arrastrar y soltar para clasificar instrumentos de evaluación (rúbrica, lista de cotejo, diana, portafolio, diario reflexivo) según sirvan para autoevaluar, coevaluar o heteroevaluar. Que diga si aciertas." },
  { ic: "🔐", t: "Escape room", p: "Haz un escape room digital de 4 candados sobre el feedback: feed-up, feedback y feed-forward. Cada candado se abre respondiendo a un caso de aula. Ambiéntalo en una biblioteca misteriosa." },
  { ic: "🃏", t: "Memory", p: "Crea un juego de memoria de parejas que una cada metodología activa (ABP, ABR, ABJ, gamificación y flipped classroom) con una forma de evaluarla. Con contador de intentos y animación al acertar." },
  { ic: "🎡", t: "Ruleta de casos", p: "Inventa un juego de ruleta con 8 situaciones de aula. Al girarla sale un caso y tengo que elegir qué instrumento de evaluación usaría y por qué, entre 3 opciones. Al final, muestra mi puntuación." }
];
function openRecreo() {
  const done = me && me.recreo;
  openModal(`<div class="chead"><span class="tag">Sala de recreo</span><h2>🕹️ ¡Crea tu propio juego con IA!</h2></div>
  <p class="ctext">Aquí no hay preguntas: ¡te toca inventar! 👉🏻 Entra en <b>Canva IA</b>, pega uno de estos prompts, pulsa crear y juega con lo que salga. Luego cámbialo a tu gusto: tu tema, tu alumnado, tus colores.</p>
  <div class="glinks"><a class="btn" href="${CANVA_AI}" target="_blank" rel="noopener">🎨 Abrir Canva IA</a></div>
  <div class="rprompts">${RECREO_PROMPTS.map((r, i) => `<div class="rp"><b>${r.ic} ${i + 1}. ${esc(r.t)}</b><p>${esc(r.p)}</p><button class="btn sm" data-cp="${i}">📋 Copiar prompt</button></div>`).join("")}</div>
  <h3>✨ Y ahora, inventa el tuyo</h3><p class="mini">Cuenta qué juego has creado (o pega el enlace para compartirlo) y sale en el 📜 Muro para que lo prueben los demás.${done ? "" : " Te llevas +20 🪙 la primera vez."}</p>
  <textarea id="rtxt" rows="3" placeholder="Mi juego es… / enlace de Canva"></textarea><div class="pb2"><button class="btn" id="rsend">📤 Compartir en el Muro</button></div>`, "wide");
  mbody.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => { const txt = RECREO_PROMPTS[+b.dataset.cp].p; try { navigator.clipboard.writeText(txt); } catch (e) { } b.textContent = "✔ Copiado"; toast("📋 Prompt copiado. Pégalo en Canva IA."); setTimeout(() => b.textContent = "📋 Copiar prompt", 2000); });
  $("#rsend").onclick = () => { const v = $("#rtxt").value.trim(); if (v.length < 10) { toast("Cuéntalo un poco más 🙂"); return; }
    sendAnswer({ id: "recreo", title: "🕹️ Recreo: mi juego con IA" }, true, 1, v); if (!me.recreo) { me.recreo = 1; save(); addCoins(20, "por crear un juego"); } toast("🕹️ ¡Compartido en el Muro!"); $("#rtxt").value = ""; };
}
// ---------- Duelo por un escritorio (preguntas rápidas tipo Kahoot) ----------
let duel = null;
const DUEL_ROUNDS = 3, DUEL_SECS = 15;
function deskInfo(d) {
  const its = (d.items || []).map(i => (DESK_ITEMS.find(k => k.id === i) || {}).ic || "").join(" ");
  const on = others[d.id] && now() - others[d.id].seen < 15000;
  openModal(`<div class="chead"><span class="tag">Escritorio</span><h2>${esc(d.e || "🪑")} Estudio de: ${esc(d.name)}</h2></div>
  <p class="ctext">${its ? "En su mesa: " + its : "Todavía no ha decorado su mesa."}</p>
  <p class="mini">Este sitio ya tiene dueño. Solo puedes quedártelo si le ganas un <b>duelo de preguntas rápidas</b> (${DUEL_ROUNDS} preguntas, gana quien acierte antes). Sus objetos se van con él o ella: tú pondrás los tuyos.</p>
  <div class="pb2">${IS_PROF ? "" : on ? `<button class="btn" id="dchal">⚔️ Retar a duelo</button>` : `<button class="btn" disabled>⚔️ ${esc(d.name.split(" ")[0])} no está conectado/a ahora</button>`}<button class="btn ghost" id="dno">Cerrar</button></div>`);
  $("#dno").onclick = closeModal;
  if ($("#dchal")) $("#dchal").onclick = () => duelChallenge(d);
}
function duelChallenge(d) {
  if (duel) return toast("Ya tienes un duelo en marcha");
  const did = Math.random().toString(36).slice(2, 9), old = myDeskKey();
  duel = { did, role: "chal", opp: d.id, oppName: d.name, key: d.key, sc: [0, 0] };
  pub("duel", { t: "req", did, to: d.id, from: myId, name: me.name, e: me.e || "🦊", items: me.deskItems || [], key: d.key, old: old || null });
  openModal(`<div class="chead"><span class="tag">Duelo</span><h2>⚔️ Retando a ${esc(d.name)}…</h2></div><p class="ctext">Esperando a que acepte (20 s).</p>`);
  duel.to = setTimeout(() => { if (duel && duel.did === did && !duel.qs) { duel = null; closeModal(); toast(`⌛ ${esc(d.name)} no ha respondido al reto`); } }, 20000);
}
function duelMsg(m) {
  if (m.t === "req") {
    if (m.to !== myId || IS_PROF) return;
    if (duel || !desks[m.key] || desks[m.key].id !== myId) return pub("duel", { t: "no", did: m.did, to: m.from, why: "ocupado" });
    sfx.door();
    openModal(`<div class="chead"><span class="tag">Duelo</span><h2>⚔️ ${esc(m.e)} ${esc(m.name)} te reta por tu escritorio</h2></div>
    <p class="ctext">${DUEL_ROUNDS} preguntas rápidas: gana cada una quien acierte antes. Si empatáis, te lo quedas tú. Tus objetos son tuyos pase lo que pase.</p>
    <div class="pb2"><button class="btn" id="dyes">⚔️ ¡Acepto!</button><button class="btn ghost" id="dnope">Ahora no</button></div>`);
    $("#dyes").onclick = () => {
      const qs = dzPool().slice(0, DUEL_ROUNDS).map(q => ({ q: q.q, A: q.A, B: q.B, ok: q.ok, fb: q.fb }));
      duel = { did: m.did, role: "ref", opp: m.from, oppName: m.name, req: m, key: m.key, qs, sc: [0, 0], r: 0 };
      pub("duel", { t: "go", did: m.did, to: m.from, qs, name: me.name }); duelRound();
    };
    $("#dnope").onclick = () => { pub("duel", { t: "no", did: m.did, to: m.from }); closeModal(); };
    return;
  }
  if (!duel || m.did !== duel.did) return;
  if (m.t === "no" && m.to === myId) { clearTimeout(duel.to); duel = null; openModal(`<div class="chead"><span class="tag">Duelo</span><h2>🙅 No ha aceptado el duelo</h2></div><p class="ctext">Prueba en otro momento o busca un escritorio libre.</p>`); return; }
  if (m.t === "go" && m.to === myId && duel.role === "chal") { clearTimeout(duel.to); duel.qs = m.qs; duel.r = 0; duelRound(); return; }
  if (m.t === "ans" && duel.role === "ref" && m.from === duel.opp) return duelAnswer(1, m.r, m.ok);
  if (m.t === "rw" && duel.role === "chal") { duel.sc = m.sc; return duelShowRound(m.r, m.w === 1 ? 0 : m.w === 0 ? 1 : -1, m.next); }
  if (m.t === "end" && duel.role === "chal") return duelEnd(m.win === 1);
}
// índice 0 = yo, 1 = rival (desde mi punto de vista); el árbitro (dueño) decide quién acertó antes
function duelRound() {
  const D = duel, q = D.qs[D.r]; D.done = [false, false]; D.locked = false; D.t0 = now();
  openModal(`<div class="chead"><span class="tag">Duelo · ${D.r + 1}/${D.qs.length}</span><h2>⚔️ Tú ${D.sc[0]} – ${D.sc[1]} ${esc(D.oppName.split(" ")[0])}</h2></div>
  <div class="dbar"><i id="dbar"></i></div><p class="ctext">${esc(q.q)}</p>
  <div class="opts kh"><button class="opt ka" data-s="A">▲ ${esc(q.A)}</button><button class="opt kb" data-s="B">◆ ${esc(q.B)}</button></div><div id="dfb"></div>`, "locked");
  trapLock = true;
  const bar = $("#dbar"); bar.style.transition = "none"; bar.style.width = "100%"; requestAnimationFrame(() => { bar.style.transition = `width ${DUEL_SECS}s linear`; bar.style.width = "0%"; });
  mbody.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    if (D.done[0] || D.locked) return; D.done[0] = true; const ok = b.dataset.s === q.ok; b.classList.add(ok ? "good" : "bad"); mbody.querySelectorAll("[data-s]").forEach(x => x.disabled = true);
    ok ? sfx.ok() : sfx.bad(); $("#dfb").innerHTML = `<p class="mini">${ok ? "✔ ¡Bien! Esperando…" : "✘ Fallo: ahora solo puede ganar tu rival."}</p>`;
    if (D.role === "ref") duelAnswer(0, D.r, ok); else pub("duel", { t: "ans", did: D.did, from: myId, r: D.r, ok });
  });
  if (D.role === "ref") { clearTimeout(D.rt); D.rt = setTimeout(() => duelResolve(-1), DUEL_SECS * 1000 + 800); }
  else { clearTimeout(D.wd); D.wd = setTimeout(() => { if (duel === D && !D.locked) { duel = null; trapLock = false; closeModal(); toast("⚔️ Duelo cancelado: tu rival se ha desconectado"); } }, (DUEL_SECS + 8) * 1000); }
}
function duelAnswer(who, r, ok) {
  const D = duel; if (!D || D.role !== "ref" || r !== D.r || D.locked) return;
  D.done[who] = true;
  if (ok) return duelResolve(who);
  if (D.done[0] && D.done[1]) duelResolve(-1);
}
function duelResolve(w) {
  const D = duel; if (!D || D.locked) return; D.locked = true; clearTimeout(D.rt);
  if (w >= 0) D.sc[w]++;
  const next = D.r + 1 < D.qs.length;
  pub("duel", { t: "rw", did: D.did, r: D.r, w, sc: [D.sc[1], D.sc[0]], next });
  duelShowRound(D.r, w, next);
}
function duelShowRound(r, w, next) {
  const D = duel; if (!D) return; D.locked = true; const q = D.qs[r];
  mbody.querySelectorAll("[data-s]").forEach(x => { x.disabled = true; if (x.dataset.s === q.ok) x.classList.add("good"); });
  const h = mbody.querySelector(".chead h2"); if (h) h.textContent = `⚔️ Tú ${D.sc[0]} – ${D.sc[1]} ${D.oppName.split(" ")[0]}`;
  $("#dfb").innerHTML = fbBox(w === 0, (w === 0 ? "¡Punto para ti! " : w === 1 ? `Punto para ${D.oppName.split(" ")[0]}. ` : "Nadie suma en esta. ") + (q.fb || ""));
  setTimeout(() => { if (duel !== D) return; if (next) { D.r = r + 1; duelRound(); } else if (D.role === "ref") duelFinish(); }, 2600);
}
function duelFinish() {
  const D = duel, chalWins = D.sc[1] > D.sc[0], m = D.req;
  if (chalWins) {
    const mineRec = desks[D.key];
    desks[D.key] = { key: D.key, id: m.from, name: m.name, e: m.e, items: m.items || [], t: now() };
    if (m.old && m.old !== D.key) desks[m.old] = Object.assign({}, mineRec, { key: m.old, t: now() }); // os cambiáis el sitio
    saveDesks(); pubDesk(D.key); if (m.old && m.old !== D.key) pubDesk(m.old);
  }
  pub("duel", { t: "end", did: D.did, win: chalWins ? 1 : 0 });
  duelEnd(!chalWins);
}
function duelEnd(iWin) {
  const D = duel; duel = null; trapLock = false; if (!D) return;
  const stake = D.role === "chal" ? (iWin ? "¡El escritorio es tuyo! Ponle tus cosas desde la 👕 Tienda." : "El escritorio sigue siendo de " + esc(D.oppName) + ".") : (iWin ? "¡Defiendes tu escritorio!" : "Pierdes este sitio, pero tus objetos siguen contigo." + (D.req.old ? " Te quedas con el escritorio de tu rival." : " Busca otro escritorio libre."));
  if (iWin) { sfx.crystal(); addCoins(10, "por ganar el duelo"); } else sfx.bad();
  openModal(`<div class="chead"><span class="tag">Duelo</span><h2>${iWin ? "🏆 ¡Has ganado!" : "😅 Has perdido"} (${D.sc[0]} – ${D.sc[1]})</h2></div><p class="ctext">${stake}</p><div class="pb2"><button class="btn" id="dok">Vale ▶</button></div>`);
  $("#dok").onclick = closeModal;
}
// Misiones divergentes (ampliación, más monedas)
const MISIONES = {
  1: "Inventa una forma de que tu alumnado se autoevalúe SIN poner ninguna nota numérica. ¿Qué instrumento usarías y en qué momento?",
  2: "Convierte un ejercicio típico de libro (por ejemplo, «calcula el área de un rectángulo») en una tarea auténtica con producto y destinatario real.",
  3: "Diseña un criterio de rúbrica que casi nadie evalúa pero que debería evaluarse, y escribe sus tres niveles de logro.",
  4: "Propón una actividad de coevaluación en la que nadie se sienta juzgado. ¿Cómo la organizas y qué preguntas guían el feedback entre iguales?",
  5: "Reescribe este feedback para que sea útil: «Está mal, repítelo». Usa la estructura dónde estás, a dónde vas y cómo llegar.",
  6: "Inventa una mecánica de juego (insignias, misiones, niveles...) que premie el esfuerzo y la mejora, no solo acertar.",
  7: "Imagina que en tu clase el 40 % suspende el mismo criterio. ¿Qué datos mirarías y qué tres decisiones tomarías después?",
  8: "Diseña en cinco líneas un mini plan de evaluación para una semana: qué evalúas, cómo, quién evalúa y cuándo das feedback.",
  9: "Escribe la duda de evaluación que más miedo te da para el examen y respóndetela como si fueras el profe."
};
const MIS_COINS = 30;
function openMision(wid) {
  const done = (me.mis || {})[wid], txt = MISIONES[wid];
  openModal(`<div class="chead"><span class="tag">Misión divergente · Ampliación</span><h2>⭐ ${esc(WBYID[wid].name)}</h2><div class="who">No hay una única respuesta buena: sé original</div></div><p class="ctext">${esc(txt)}</p>${done ? `<div class="fb ok">✔ Ya la completaste. Tu respuesta: «${esc(done)}»</div>` : `<textarea id="mans" rows="5" placeholder="Escribe tu propuesta (mínimo 60 caracteres)"></textarea><div id="fbz"></div><button class="btn" id="msend">Enviar ⭐ (+${MIS_COINS} 🪙)</button>`}`);
  const b = $("#msend"); if (!b) return;
  b.onclick = () => { const v = $("#mans").value.trim(); if (v.length < 60) { $("#fbz").innerHTML = `<div class="fb ko">Desarróllalo un poco más (llevas ${v.length} de 60 caracteres).</div>`; return; }
    me.mis = me.mis || {}; me.mis[wid] = v.slice(0, 600); save(); addCoins(MIS_COINS, "por la misión divergente"); sendAnswer({ id: "mis" + wid, title: "Misión divergente: " + WBYID[wid].name, type: "abierta" }, true, 1, v);
    $("#fbz").innerHTML = `<div class="fb ok">⭐ ¡Misión completada! Tu idea se ha guardado en el 📜 Muro.</div>`; b.remove(); };
}
function drawMisionNpc(c, n, t) { const X = n.x * T, Y = n.y * T, b = Math.round(Math.sin(t / 250) * 1.5), O = "#1b1730", done = me && (me.mis || {})[world];
  R(c, O, X + 5, Y + 8, 6, 8); R(c, "#6b4e2a", X + 6, Y + 9, 4, 7);
  R(c, O, X + 3, Y + 1 + b, 10, 8); R(c, done ? "#9aa0a6" : "#ffd84a", X + 4, Y + 2 + b, 8, 6); R(c, done ? "#c9ced6" : "#fff6b0", X + 5, Y + 3 + b, 3, 2);
  if (!done) return bubble(c, X, Y, "!", t); }
// ---------- Enemigos que aparecen de repente ----------
const FOE_BY_THEME = { forest: ["bird", "boar"], village: ["thief", "bird"], library: ["ghost", "bat"], lake: ["bird", "boar"], cave: ["bat", "ghost"], island: ["bird", "crab"], observatory: ["bird", "bat"], castle: ["ghost", "thief"], tower: ["ghost", "bat"] };
const FOE = {
  ghost: { sp: 22, life: 1, txt: "👻 ¡Un fantasma te ha atravesado!" },
  boar: { sp: 30, life: 1, txt: "🐗 ¡Un jabalí te ha embestido!" },
  crab: { sp: 26, life: 1, txt: "🦀 ¡Un cangrejo te ha pellizcado!" },
  bird: { sp: 42, coins: [2, 3], txt: "🐦 ¡Un pájaro te ha robado" },
  bat: { sp: 40, coins: [2, 3], txt: "🦇 ¡Un murciélago te ha robado" },
  thief: { sp: 34, coins: [3, 5], txt: "🦹 ¡Un ladrón te ha robado" }
};
let foes = [], foeNext = 6000, foeHurt = 0, foeWorld = -1;
function updateFoes(dt) {
  if (foeWorld !== world) { foes = []; foeWorld = world; foeNext = 5000; }
  if (!world || world === 10 || IS_PROF || !me) return;
  const busy = modalOpen() || overOn;
  foeHurt = Math.max(0, foeHurt - dt);
  if (!busy) foeNext -= dt;
  if (foeNext <= 0 && foes.length < 2) {
    foeNext = 6000 + Math.random() * 7000;
    const m = getMap(world), kinds = FOE_BY_THEME[WBYID[world].theme] || ["bird"], kind = kinds[Math.floor(Math.random() * kinds.length)];
    const cands = []; for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const d = Math.abs(x - player.x) + Math.abs(y - player.y); if (d >= 3 && d <= 6 && !solid(m, x, y)) cands.push([x, y]); }
    if (cands.length) { const [x, y] = cands[Math.floor(Math.random() * cands.length)]; foes.push({ kind, x: x * T, y: y * T, age: 0, life: 4200 + Math.random() * 1800, hit: false }); }
  }
  foes.forEach(f => {
    f.age += dt; if (busy) return;
    const dx = player.px - f.x, dy = player.py - f.y, d = Math.hypot(dx, dy) || 1, sp = FOE[f.kind].sp * dt / 1000;
    if (f.age > 400 && f.age < f.life - 400) { f.x += dx / d * sp; f.y += dy / d * sp; f.dir = dx < 0 ? -1 : 1; }
    if (!f.hit && f.age > 500 && f.age < f.life - 300 && d < 9 && foeHurt <= 0) { f.hit = true; foeHurt = 2500; f.life = Math.min(f.life, f.age + 500); hurtBy(f.kind); }
  });
  foes = foes.filter(f => f.age < f.life);
}
function hurtBy(kind) {
  const F = FOE[kind]; sfx.bad();
  if (F.life) { if (has("shield") && Math.random() < .5) return toast("🛡️ ¡Tu escudo te ha protegido!"); loseLife(); toast(`${F.txt} −1 ❤️`); }
  else { const n = Math.min(me.coins, F.coins[0] + Math.floor(Math.random() * (F.coins[1] - F.coins[0] + 1))); me.coins -= n; save(); updateHud(); toast(n ? `${F.txt} ${n} 🪙!` : `${F.txt}... ¡pero no llevabas monedas!`); }
}
function drawFoes(c, t) {
  foes.forEach(f => {
    const a = Math.min(1, f.age / 400, (f.life - f.age) / 400); if (a <= 0) return;
    c.save(); c.globalAlpha = a * (f.kind === "ghost" ? .75 : 1); const X = Math.round(f.x), Y = Math.round(f.y), O = "#1b1730", fl = Math.floor(t / 120) % 2, bob = Math.round(Math.sin(t / 200) * 2);
    if (f.kind === "ghost") { R(c, O, X + 3, Y + 1 + bob, 10, 13); R(c, "#f4f2ff", X + 4, Y + 2 + bob, 8, 11); for (let k = 0; k < 4; k++) R(c, (k + fl) % 2 ? "#f4f2ff" : "rgba(0,0,0,0)", X + 4 + k * 2, Y + 13 + bob, 2, 1); R(c, O, X + 5, Y + 5 + bob, 2, 3); R(c, O, X + 9, Y + 5 + bob, 2, 3); R(c, O, X + 7, Y + 9 + bob, 2, 2); }
    else if (f.kind === "bird" || f.kind === "bat") { const body = f.kind === "bird" ? "#e76f51" : "#3a2a4a", wing = f.kind === "bird" ? "#f4a261" : "#5a4570"; const wy = fl ? -3 : 2; R(c, O, X + 5, Y + 5 + bob, 7, 6); R(c, body, X + 6, Y + 6 + bob, 5, 4); R(c, O, X + 1, Y + 6 + wy + bob, 5, 3); R(c, wing, X + 2, Y + 7 + wy + bob, 3, 1); R(c, O, X + 11, Y + 6 + wy + bob, 5, 3); R(c, wing, X + 12, Y + 7 + wy + bob, 3, 1); R(c, "#fff", X + (f.dir < 0 ? 6 : 9), Y + 7 + bob, 1, 1); if (f.kind === "bird") R(c, "#ffd84a", X + (f.dir < 0 ? 4 : 12), Y + 8 + bob, 2, 1); else { R(c, "#ff4d4d", X + 7, Y + 7 + bob, 1, 1); R(c, "#ff4d4d", X + 9, Y + 7 + bob, 1, 1); } }
    else if (f.kind === "boar") { R(c, O, X + 1, Y + 6, 14, 8); R(c, "#7a4a2a", X + 2, Y + 7, 12, 6); R(c, "#5a3418", X + 3, Y + 7, 10, 1); const hx = f.dir < 0 ? X + 1 : X + 12; R(c, "#f1c27d", hx, Y + 9, 3, 2); R(c, "#fff", f.dir < 0 ? X : X + 15, Y + 10, 1, 2); R(c, O, X + 3, Y + 13 + fl, 2, 2); R(c, O, X + 11, Y + 13 + (1 - fl), 2, 2); }
    else if (f.kind === "crab") { R(c, O, X + 3, Y + 7, 10, 6); R(c, "#e63946", X + 4, Y + 8, 8, 4); R(c, O, X + 1, Y + 5 + fl, 3, 3); R(c, "#e63946", X + 1, Y + 5 + fl, 2, 2); R(c, O, X + 12, Y + 5 + (1 - fl), 3, 3); R(c, "#e63946", X + 13, Y + 5 + (1 - fl), 2, 2); R(c, "#fff", X + 6, Y + 6, 1, 2); R(c, "#fff", X + 9, Y + 6, 1, 2); }
    else if (f.kind === "thief") { drawChar(c, X, Y, f.dir < 0 ? "left" : "right", Math.floor(t / 120), { tone: TONES[2], hair: "#222", shirt: "#2a2a3a", pants: "#1b1b28", hat: "bandana", hatc: "#2a2a3a" }); R(c, "#1b1730", X + 3, Y + 5, 10, 2); }
    c.restore();
  });
  if (foeHurt > 0 && Math.floor(foeHurt / 120) % 2) { c.save(); c.globalAlpha = .45; R(c, "#ff4d4d", player.px + 2, player.py, 12, 15); c.restore(); }
}
// ---------- Obstáculos, cofres y trampas (opcionales) ----------
const TOOLS = [
  { id: "baston", lvl: 1, ic: "🪵", name: "Bastón", price: 90, desc: "Rompe los arbustos de ramas secas." },
  { id: "hacha", lvl: 2, ic: "🪓", name: "Hacha", price: 220, desc: "Corta arbustos de ramas y hojas (y los secos)." },
  { id: "pico", lvl: 3, ic: "⛏️", name: "Pico", price: 380, desc: "Rompe las piedras (y todo lo anterior)." }
];
const OBST = { 1: { name: "arbusto de ramas secas", prize: 15 }, 2: { name: "arbusto de ramas y hojas", prize: 30 }, 3: { name: "piedra", prize: 60 } };
function toolLvl() { return Math.max(0, ...TOOLS.filter(t => (me.tools || []).includes(t.id)).map(t => t.lvl)); }
function addExtras(m, w) {
  const open = (x, y) => { const t = m.tiles[y * MW + x]; return t !== "ob" && t !== "wat" && t !== "exit" && !m.npcs.some(n => n.x === x && n.y === y); };
  const reach = () => { const start = [10, 13], seen = new Set(["10,13"]), q = [start]; while (q.length) { const [x, y] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const nx = x + a, ny = y + b, k = nx + "," + ny; if (nx < 1 || ny < 1 || nx >= MW - 1 || ny >= MH - 1 || seen.has(k) || !open(nx, ny)) return; seen.add(k); q.push([nx, ny]); }); } return seen; };
  const allOk = s => m.npcs.every(n => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => s.has((n.x + a) + "," + (n.y + b))));
  const near = (x, y, d) => m.npcs.some(n => Math.abs(n.x - x) <= d && Math.abs(n.y - y) <= d) || (Math.abs(x - 10) <= 2 && y >= 11);
  let cand = [...reach()].map(k => k.split(",").map(Number)).filter(([x, y]) => !near(x, y, 1));
  cand.sort((a, b) => hash(a[0], a[1], w.id * 31) - hash(b[0], b[1], w.id * 31));
  const placed = [];
  for (const lvl of [1, 2, 3]) {
    for (let i = 0; i < cand.length; i++) { const [x, y] = cand[i]; if (placed.some(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 4)) continue;
      const n = { x, y, kind: "obst", lvl, key: `${w.id}:${x},${y}` }; m.npcs.push(n); if (allOk(reach())) { placed.push([x, y]); cand.splice(i, 1); break; } m.npcs.pop(); }
  }
  m.traps = [];
  const free = [...reach()].map(k => k.split(",").map(Number)).filter(([x, y]) => !near(x, y, 1) && !placed.some(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 2));
  free.sort((a, b) => hash(a[0], a[1], w.id * 57) - hash(b[0], b[1], w.id * 57));
  for (const [x, y] of free) { if (m.traps.length >= 2) break; if (m.traps.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 5)) continue; m.traps.push({ x, y, key: `${w.id}:${x},${y}` }); }
}
function addCaso(m) { const free = []; for (let y = 3; y < MH - 3; y++) for (let x = 3; x < MW - 3; x++) { const t = m.tiles[y * MW + x]; if (t === "ob" || t === "wat" || m.npcs.some(n => Math.abs(n.x - x) + Math.abs(n.y - y) < 3) || (m.traps || []).some(p => p.x === x && p.y === y)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const tt = m.tiles[(y + b) * MW + x + a]; return tt !== "ob" && tt !== "wat"; })) free.push([x, y]); }
  free.sort((a, b) => hash(a[0], a[1], m.wid * 53 + 7) - hash(b[0], b[1], m.wid * 53 + 7)); if (free.length) m.npcs.push({ x: free[0][0], y: free[0][1], kind: "caso" }); }
function casoNext(w) { const l = CASOS[w] || []; for (let i = 0; i < l.length; i++) { const d = me && me.done[`${w}c${i}`]; if (!d || !d.ok) return i; } return -1; }
function openCaso(w) {
  const i = casoNext(w), L = CASOS[w];
  if (i < 0) return dialog("¡Has resuelto todos mis casos prácticos de este tema! 👏 Repásalos en la Sala del Desafío.", "Profe de casos");
  const c0 = L[i], id = `${w}c${i}`, prev = me.done[id], order = shuffle(c0.o.map((t, k) => k));
  openModal(`<div class="chead"><span class="tag">Caso práctico ${i + 1}/${L.length} · Tema ${w}</span><h2>📋 ¿Qué harías tú?</h2></div><p class="ctext">${esc(c0.q)}</p>
  <div class="opts">${order.map((k, j) => `<button class="opt" data-k="${k}">${"ABC"[j]} · ${esc(c0.o[k])}</button>`).join("")}</div><div id="fbz"></div>`);
  mbody.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const ok = +b.dataset.k === c0.ok; mbody.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if (+x.dataset.k === c0.ok) x.classList.add("good"); }); if (!ok) b.classList.add("bad");
    const more = ok && casoNext(w) !== i && i + 1 < L.length;
    me.done[id] = { ok, tries: (prev ? prev.tries : 0) + 1, at: now() }; save();
    if (ok) { sfx.ok(); addCoins(prev ? COIN.retry : COIN.first, "por resolver un caso"); } else sfx.bad();
    sendAnswer({ id, title: "Caso práctico: " + c0.q.slice(0, 80) }, ok, me.done[id].tries, "Eligió: " + c0.o[+b.dataset.k]);
    $("#fbz").innerHTML = fbBox(ok, (ok ? "¡Bien razonado! " : "No es la mejor opción. ") + c0.fb) + `<button class="btn" id="cont">${ok ? (casoNext(w) >= 0 ? "Siguiente caso ▶" : "Terminar ▶") : "Volver a intentarlo más tarde ▶"}</button>`;
    $("#cont").onclick = () => { if (ok && casoNext(w) >= 0) openCaso(w); else closeModal(); };
  });
}
function addMision(m) { const free = []; for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) { const t = m.tiles[y * MW + x]; if (t === "ob" || t === "wat" || m.npcs.some(n => Math.abs(n.x - x) + Math.abs(n.y - y) < 2)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const tt = m.tiles[(y + b) * MW + x + a]; return tt !== "ob" && tt !== "wat"; })) free.push([x, y]); }
  free.sort((a, b) => hash(a[0], a[1], m.wid * 91) - hash(b[0], b[1], m.wid * 91)); if (free.length) m.npcs.push({ x: free[0][0], y: free[0][1], kind: "mision" }); }
function obstState(n) { return (me && me.obs || {})[n.key] || ""; }
function drawObst(c, n, t) {
  const X = n.x * T, Y = n.y * T, st = obstState(n), O = "#1b1730";
  if (st) { // cofre
    if (st === "open") { R(c, O, X + 2, Y + 6, 12, 9); R(c, "#7a4a22", X + 3, Y + 7, 10, 7); R(c, O, X + 2, Y + 2, 12, 5); R(c, "#a0662e", X + 3, Y + 3, 10, 3); R(c, "#3a2412", X + 4, Y + 7, 8, 2); return; }
    const b = Math.floor(t / 400) % 2; R(c, O, X + 2, Y + 5, 12, 10); R(c, "#a0662e", X + 3, Y + 6, 10, 8); R(c, "#7a4a22", X + 3, Y + 9, 10, 1); R(c, "#ffd84a", X + 7, Y + 8, 2, 3); R(c, "#ffd84a", X + 3, Y + 6, 1, 8); R(c, "#ffd84a", X + 12, Y + 6, 1, 8); if (b) R(c, "#fff6b0", X + 12, Y + 4, 2, 2); return bubble(c, X, Y, "$", t);
  }
  if (n.lvl === 1) { R(c, O, X + 1, Y + 5, 14, 10); R(c, "#9a7a4a", X + 2, Y + 6, 12, 8); for (let k = 0; k < 6; k++) { R(c, "#6b4e2a", X + 2 + k * 2, Y + 4 + (k % 2) * 2, 1, 9); } R(c, "#c9a46a", X + 4, Y + 7, 2, 1); R(c, "#c9a46a", X + 10, Y + 9, 2, 1); }
  else if (n.lvl === 2) { R(c, O, X, Y + 2, 16, 13); R(c, "#2f7a3a", X + 1, Y + 3, 14, 11); R(c, "#3f9a4a", X + 3, Y + 4, 5, 4); R(c, "#3f9a4a", X + 9, Y + 6, 4, 4); R(c, "#6b4e2a", X + 5, Y + 9, 6, 1); R(c, "#6b4e2a", X + 7, Y + 6, 1, 7); R(c, "#1f5a2a", X + 2, Y + 11, 12, 2); }
  else { R(c, O, X + 1, Y + 4, 14, 11); R(c, "#8a8f9a", X + 2, Y + 5, 12, 9); R(c, "#b0b6c2", X + 3, Y + 5, 6, 3); R(c, "#5f6470", X + 2, Y + 12, 12, 2); R(c, O, X + 8, Y + 7, 1, 3); R(c, O, X + 9, Y + 9, 2, 1); }
}
function drawTraps(c, m) { (m.traps || []).forEach(p => { if (!(me.traps || {})[p.key]) return; const X = p.x * T, Y = p.y * T; R(c, "#1b1730", X + 3, Y + 6, 10, 6); R(c, "#000", X + 4, Y + 7, 8, 4); R(c, "#6b4e2a", X + 2, Y + 5, 2, 1); R(c, "#6b4e2a", X + 12, Y + 11, 2, 1); }); }
function interactObst(n) {
  const st = obstState(n), o = OBST[n.lvl];
  if (st === "open") return dialog("Este cofre ya está vacío. ¡Busca más obstáculos en otros mundos!", "Cofre");
  if (st === "broken") return openChest(n);
  if (toolLvl() >= n.lvl) { me.obs = me.obs || {}; me.obs[n.key] = "broken"; save(); sfx.crystal(); toast(`💥 ¡Has roto el ${o.name}! Detrás había un cofre: ábrelo.`); return; }
  const need = TOOLS.find(t => t.lvl === n.lvl);
  dialog(`Un ${o.name} bloquea algo que brilla... Para romperlo necesitas ${need.ic} ${need.name} (o una herramienta mejor). La encontrarás en la 👕 Tienda del aula.`, "Obstáculo");
}
function quizBox(title, intro, onOk, onKo, lock) {
  const pool = dzPool(); let i = 0;
  const ask = () => { const q = pool[i++ % pool.length];
    openModal(`<div class="chead"><span class="tag">${esc(title)}</span><h2>${intro}</h2></div><p class="ctext">${esc(q.q)}</p><div class="opts"><button class="opt" data-s="A">A · ${esc(q.A)}</button><button class="opt" data-s="B">B · ${esc(q.B)}</button></div><div id="fbz"></div>`, "small" + (lock ? " locked" : ""));
    mbody.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { mbody.querySelectorAll("[data-s]").forEach(x => x.disabled = true); const ok = b.dataset.s === q.ok; b.classList.add(ok ? "good" : "bad");
      if (ok) { sfx.ok(); $("#fbz").innerHTML = fbBox(true, q.fb) + `<button class="btn" id="cont">Continuar ▶</button>`; $("#cont").onclick = () => { trapLock = false; closeModal(); }; onOk(); }
      else { sfx.bad(); const r = onKo(q); $("#fbz").innerHTML = fbBox(false, `La buena era: ${q.ok === "A" ? q.A : q.B}. ${q.fb || ""}`) + `<button class="btn" id="cont">${r === "retry" ? "Otra pregunta ▶" : "Continuar ▶"}</button>`; $("#cont").onclick = () => { if (r === "retry") ask(); else { trapLock = false; closeModal(); } }; } }); };
  ask();
}
function openChest(n) {
  const o = OBST[n.lvl];
  quizBox("Cofre", `🎁 Cofre del ${esc(o.name)}`, () => { me.obs[n.key] = "open"; save(); addCoins(o.prize, "del cofre"); if (n.lvl === 3 && me.lives < maxLives()) { me.lives++; save(); updateHud(); toast("❤️ +1 vida"); } },
    () => { me.obs[n.key] = "open"; save(); addCoins(Math.ceil(o.prize / 3), "del cofre (consuelo)"); return "end"; });
}
let trapLock = false;
function checkTrap(x, y) {
  const m = getMap(world), p = (m.traps || []).find(p => p.x === x && p.y === y); if (!p || (me.traps || {})[p.key] || IS_PROF) return;
  me.traps = me.traps || {}; me.traps[p.key] = 1; const lost = Math.min(10, me.coins); me.coins -= lost; save(); updateHud(); sfx.bad();
  setTimeout(() => { trapLock = true; quizBox("¡Trampa!", `🕳️ ¡Has caído en una trampa! Pierdes ${lost} 🪙.<br><small>Para salir, responde bien:</small>`, () => toast("🧗 ¡Has salido de la trampa!"), () => "retry", true); }, 250);
}
// ---------- Sala del Desafío (ampliación: saltar a la respuesta correcta) ----------
const DZ_CAP = 120;
function dzPool() {
  const pool = [];
  Object.values(QUICK).flat().forEach(q => pool.push({ q: q.q, A: "✔ Verdadero", B: "✘ Falso", ok: q.a ? "A" : "B", fb: q.fb, vf: true }));
  [...WORLDS, TOWER].forEach(w => w.challenges.forEach(ch => {
    if (ch.type === "situacion" && ch.options) { const ok = ch.options.find(o => o.ok); ch.options.filter(o => !o.ok).forEach(ko => { const L = Math.random() < .5; pool.push({ q: `${ch.title}: ${ch.text}`, A: L ? ok.t : ko.t, B: L ? ko.t : ok.t, ok: L ? "A" : "B", fb: ok.fb || ch.fb }); }); }
    if (ch.type === "clasifica") ch.items.forEach(it => { const nm = x => /^T\d$/.test(x) ? "Tema " + x.slice(1) : x; const bad = ch.cats[(it.c + 1 + Math.floor(Math.random() * (ch.cats.length - 1))) % ch.cats.length]; const L = Math.random() < .5; pool.push({ q: `¿Dónde va? «${it.t}»`, A: nm(L ? ch.cats[it.c] : bad), B: nm(L ? bad : ch.cats[it.c]), ok: L ? "A" : "B", fb: `Va en: ${nm(ch.cats[it.c])}.` }); });
    if (ch.type === "analiza" && !ch.pickRight && ch.doc) { const bad = ch.doc.lines[ch.wrong[0]]; ch.doc.lines.forEach((ln, i) => { if (ch.wrong.includes(i)) return; const L = Math.random() < .5; pool.push({ q: "¿Cuál de estas dos afirmaciones es INCORRECTA?", A: L ? bad : ln, B: L ? ln : bad, ok: L ? "A" : "B", fb: ch.fb }); }); }
  }));
  return shuffle(pool);
}
function dzToday() { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function dzEarned() { return me.dz && me.dz.d === dzToday() ? me.dz.c : 0; }
function openDesafio() {
  talk([`¡Bienvenid@ a la Sala del Desafío! ⚔️ Es de ampliación: sirve para repasar todos los temas y ganar monedas extra.`, `Hay 4 pruebas retro: 🦘 saltar, 🏹 tiro con arco, 🎈 globos y 🔨 topos. En saltar, estás en la columna del centro. Cuando salga la pregunta, salta a la plataforma de la respuesta correcta: ⬅️ A o B ➡️ (flechas, teclas A/D o tocando el botón).`, `Si fallas, la plataforma se derrumba y caes. Algunas plataformas tienen bichos del olvido: ¡salta encima del correcto para golpearlo! Y date prisa: la columna también se cae. Tienes 3 corazones.`, `Hoy puedes ganar hasta ${DZ_CAP} 🪙 aquí (llevas ${dzEarned()}). Tu récord: nivel ${me.dRec || 0}. ¿Preparad@?`], "Guardiana del Desafío", { look: 3 }, dzMenu);
}
const ARC_MODES = { saltar: { ic: "🦘", n: "Saltar", d: "Salta a la plataforma correcta." }, arco: { ic: "🏹", n: "Tiro con arco", d: "En primera persona: apunta y dispara a la diana buena." }, globos: { ic: "🎈", n: "Globos", d: "Revienta el globo de la respuesta correcta." }, topos: { ic: "🔨", n: "Topos", d: "Golpea al topo que asoma con la respuesta buena." } };
function dzMenu() {
  const rec = k => k === "saltar" ? me.dRec || 0 : (me.dRecM || {})[k] || 0;
  openModal(`<div class="chead"><span class="tag">Sala del Desafío</span><h2>⚔️ Elige tu prueba</h2></div><p class="mini">Hoy llevas ${dzEarned()}/${DZ_CAP} 🪙. Las preguntas mezclan dudas rápidas y casos prácticos de todos los temas.</p>
  <div class="arcm">${Object.entries(ARC_MODES).map(([k, m]) => `<button class="arcb" data-m="${k}"><span class="ai">${m.ic}</span><b>${m.n}</b><small>${m.d}</small><i>Récord: nivel ${rec(k)}</i></button>`).join("")}</div>`, "dz-m");
  mbody.querySelectorAll("[data-m]").forEach(b => b.onclick = () => b.dataset.m === "saltar" ? dzStart() : arcStart(b.dataset.m));
}
function arcPool() {
  const pool = [];
  Object.entries(CASOS).forEach(([w, l]) => l.forEach(c0 => { const order = shuffle(c0.o.map((t, k) => k)); pool.push({ q: c0.q, opts: order.map(k => c0.o[k]), ok: order.indexOf(c0.ok), fb: c0.fb }); }));
  dzPool().slice(0, 40).forEach(q => pool.push({ q: q.q, opts: [q.A, q.B], ok: q.ok === "A" ? 0 : 1, fb: q.fb }));
  return shuffle(pool);
}
const ARC_COL = ["#3a8bd9", "#e07a5f", "#2ec27e", "#c77dff"];
function arcStart(mode) {
  const W = 320, H = 200, M = ARC_MODES[mode];
  let pool = arcPool(), qi = 0, lvl = 1, hearts = 3, run = 0, combo = 0, q = null, left = 0, tMax = 0, phase = "ask", alive = true, last = performance.now(), parts = [], objs = [], arrow = null, cool = 0, aim = 0, aimV = 1.4, cross = { x: 160, y: 100 }, spawnT = 0, flash = 0;
  MUSIC.play("boss");
  openModal(`<div class="dz arc"><div class="dzh"><b>${M.ic} ${M.n}</b><span id="dzst"></span></div><div class="dzq" id="dzq"></div><div class="arl" id="arl"></div>
  <div class="dzw"><canvas id="arc" width="${W}" height="${H}"></canvas>${mode === "arco" ? `<button class="arcfire" id="arcf2" title="Disparar">🏹</button><div class="archelp">Apunta con el ratón, el dedo o las flechas · dispara con clic, ESPACIO o el botón</div>` : ""}<div class="dzmsg hide" id="dzmsg"></div></div>
  <div class="dzb one"><button class="btn" id="arcf">${mode === "arco" ? "🏹 ¡DISPARA!" : mode === "globos" ? "🎯 Toca el globo correcto (o flechas + ESPACIO)" : "🔨 Toca el topo correcto (o teclas 1-6)"}</button></div></div>`, "dz-m");
  const cv = $("#arc"), c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
  const st = () => { $("#dzst").innerHTML = `Nivel <b>${lvl}</b> · ${"❤️".repeat(hearts)}${"🖤".repeat(3 - hearts)} · 🪙 +${run}${combo > 1 ? ` · 🔥x${combo}` : ""}`; };
  const pay = n => { const room = Math.max(0, DZ_CAP - dzEarned()); const g = Math.min(n, room); if (g > 0) { me.dz = { d: dzToday(), c: dzEarned() + g }; me.coins += g; run += g; save(); updateHud(); sfx.coin(); st(); } return g; };
  const L = i => "ABCD"[i];
  const next = () => {
    if (qi >= pool.length) { pool = arcPool(); qi = 0; }
    q = pool[qi++]; phase = "ask"; objs = []; arrow = null; spawnT = 0;
    const len = q.q.length + q.opts.join("").length;
    tMax = Math.max(10, Math.min(32, 10 + len / 18)) * (1 - Math.min(.3, (lvl - 1) * .02)) * (mode === "arco" ? 1.3 : 1); left = tMax;
    $("#dzq").textContent = q.q; $("#arl").innerHTML = q.opts.map((o, i) => `<div><span style="background:${ARC_COL[i]}">${L(i)}</span>${esc(o)}</div>`).join("");
    $("#dzmsg").classList.add("hide"); st();
    const n = q.opts.length, sp = 1 + lvl * .12;
    if (mode === "arco") q.opts.forEach((o, i) => objs.push({ i, x: n === 1 ? 160 : 60 + i * (200 / (n - 1)), y: 92 - (i % 2) * 10, r: n > 2 ? 21 : 25, ph: Math.random() * 6, sp: (.6 + Math.random() * .4) * Math.min(sp, 1.8) }));
    if (mode === "topos") objs = [0, 1, 2, 3, 4, 5].map(h => ({ h, x: 60 + (h % 3) * 100, y: 90 + Math.floor(h / 3) * 70, up: 0, i: -1, t: 0 }));
  };
  const say = (html, btn) => { const m = $("#dzmsg"); m.innerHTML = html + (btn ? `<br><button class="btn sm" id="dzgo">${btn}</button>` : ""); m.classList.remove("hide"); const g = $("#dzgo"); if (g) g.onclick = e => { e.stopPropagation(); m.classList.add("hide"); hearts > 0 ? next() : over(); }; };
  const burst = (x, y, col, n) => { for (let k = 0; k < n; k++) parts.push({ x, y, vx: (Math.random() - .5) * 140, vy: -Math.random() * 120 - 20, l: .8, col }); };
  const over = () => { phase = "over"; const best = (me.dRecM || {})[mode] || 0, rec = lvl - 1 > best; if (rec) { me.dRecM = Object.assign({}, me.dRecM, { [mode]: lvl - 1 }); save(); if (lvl - 1 >= 5) chatSys(`${M.ic} ${me.name} ha llegado al nivel ${lvl - 1} en ${M.n}`); }
    say(`<b>¡Fin de la prueba!</b><br>Nivel <b>${lvl - 1}</b>${rec ? " 🏆 ¡Nuevo récord!" : ` (récord: ${best})`}<br>Monedas: 🪙 ${run}${dzEarned() >= DZ_CAP ? `<br><small>Ya tienes el máximo de hoy (${DZ_CAP} 🪙). Puedes seguir por el récord.</small>` : ""}<br><button class="btn sm" id="arre">🔁 Otra vez</button> <button class="btn sm ghost" id="armenu">⚔️ Otras pruebas</button> <button class="btn sm ghost" id="arout">Salir</button>`);
    $("#arre").onclick = () => { stop(); arcStart(mode); }; $("#armenu").onclick = () => { stop(); dzMenu(); }; $("#arout").onclick = () => closeModal(); };
  const resolve = (i, x, y) => { if (phase !== "ask") return; phase = "res";
    if (i === q.ok) { combo++; pay(2 + (combo >= 3 ? 1 : 0) + (q.opts.length > 2 ? 1 : 0)); if (lvl % 5 === 0) pay(5); sfx.ok(); burst(x, y, "#ffd84a", 16); burst(x, y, ARC_COL[i], 10); flash = .3;
      setTimeout(() => { if (!alive) return; say(`✔ <b>¡Correcto!</b>${q.fb ? `<br><span class="dzfb">${esc(q.fb)}</span>` : ""}`, "Siguiente ▶"); lvl++; }, 500); }
    else { hearts--; combo = 0; sfx.bad(); burst(x, y, "#888", 10); st();
      setTimeout(() => { if (!alive) return; say(`${i < 0 ? "⏳ ¡Se acabó el tiempo!" : "✘ Esa no era."}<br><span class="dzfb">✔ La buena: <b>${L(q.ok)} · ${esc(q.opts[q.ok])}</b>${q.fb ? `<br>${esc(q.fb)}` : ""}</span>`, hearts > 0 ? "Seguir ▶" : "Ver resultado ▶"); }, 600); } };
  const fire = () => { if (phase !== "ask") return;
    if (mode === "arco") { if (arrow || cool > 0) return; arrow = { sx: W / 2 + (cross.x - W / 2) * .15, sy: H - 10, tx: cross.x, ty: cross.y, k: 0 }; sfx.talk(); }
    else hitAt(cross.x, cross.y); };
  const hitAt = (x, y) => { if (phase !== "ask") return;
    if (mode === "globos") { const b = objs.find(o => !o.pop && (o.x - x) ** 2 + (o.y - y) ** 2 < 17 ** 2); if (b) { b.pop = 1; resolve(b.i, b.x, b.y); } }
    if (mode === "topos") { const m = objs.find(o => o.up > .5 && o.i >= 0 && Math.abs(o.x - x) < 26 && y > o.y - 34 && y < o.y + 10); if (m) { m.hit = 1; resolve(m.i, m.x, m.y - 14); } }
    if (mode === "arco") fire(); };
  const keysH = {};
  const key = e => { if (!$("#arc")) return stop(); const k = e.key;
    if (k === " " || k === "Enter") { e.preventDefault(); e.stopPropagation(); const g = $("#dzgo"); if (g) g.click(); else if (phase === "ask") fire(); return; }
    if (k.startsWith("Arrow")) { e.preventDefault(); e.stopPropagation(); keysH[k] = 1; return; }
    if (mode === "topos" && /^[1-6]$/.test(k)) { e.stopPropagation(); const o = objs[+k - 1]; if (o && o.up > .5 && o.i >= 0) { o.hit = 1; resolve(o.i, o.x, o.y - 14); } }
  };
  const keyUp = e => { delete keysH[e.key]; };
  document.addEventListener("keydown", key, true); document.addEventListener("keyup", keyUp, true);
  function stop() { alive = false; document.removeEventListener("keydown", key, true); document.removeEventListener("keyup", keyUp, true); }
  cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; cross = { x, y }; if (mode === "arco") fire(); else hitAt(x, y); });
  cv.addEventListener("pointermove", e => { if (mode !== "arco" || e.pointerType === "touch") return; const r = cv.getBoundingClientRect(); cross = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; });
  $("#arcf").onclick = () => mode === "arco" ? fire() : hitAt(cross.x, cross.y);
  if ($("#arcf2")) { $("#arcf2").onpointerdown = e => { e.stopPropagation(); e.preventDefault(); fire(); }; $("#arcf").classList.add("big"); }
  const stars = Array.from({ length: 30 }, () => [Math.random() * W, Math.random() * H]);
  function frame(now2) {
    if (!alive) return; if (!$("#arc")) return stop();
    const dt = Math.min(.05, (now2 - last) / 1000); last = now2; const t = now2 / 1000, sp = 1 + lvl * .12;
    if (phase === "ask") { left -= dt; if (left <= 0) resolve(-1, W / 2, H / 2); }
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.l -= dt; }); parts = parts.filter(p => p.l > 0); if (flash > 0) flash -= dt; if (cool > 0) cool -= dt;
    // fondo
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mode === "globos" ? "#5aaee8" : mode === "topos" ? "#7fc25c" : "#2b2450"); g.addColorStop(1, mode === "globos" ? "#bfe6ff" : mode === "topos" ? "#5f9e45" : "#4a3b78"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (mode === "globos") { [[40, 30], [200, 50], [270, 20]].forEach(([x, y], k) => { const xx = (x + t * 6 * (k + 1)) % (W + 60) - 30; R(c, "#ffffff", xx, y, 30, 8); R(c, "#ffffff", xx + 6, y - 5, 16, 6); }); }
    if (mode === "arco") { // primera persona: apuntas con la mira y la flecha vuela hacia el fondo
      if (keysH.ArrowLeft) cross.x = Math.max(0, cross.x - 140 * dt); if (keysH.ArrowRight) cross.x = Math.min(W, cross.x + 140 * dt); if (keysH.ArrowUp) cross.y = Math.max(20, cross.y - 140 * dt); if (keysH.ArrowDown) cross.y = Math.min(150, cross.y + 140 * dt);
      // campo de tiro
      R(c, "#9fd6f5", 0, 0, W, 70); R(c, "#ffffff", (t * 5) % (W + 40) - 40, 14, 34, 7); R(c, "#ffffff", (t * 3 + 160) % (W + 40) - 40, 28, 26, 6);
      R(c, "#4f8f3a", 0, 62, W, 10); for (let k = 0; k < 12; k++) R(c, "#3e7a2e", k * 28 + 6, 58 + (k % 2) * 3, 14, 6);
      const gg = c.createLinearGradient(0, 70, 0, H); gg.addColorStop(0, "#8fd16a"); gg.addColorStop(1, "#5f9e45"); c.fillStyle = gg; c.fillRect(0, 70, W, H - 70);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(W / 2 + k * 12, 72); c.lineTo(W / 2 + k * 90, H); c.stroke(); }
      objs.forEach(o => { if (phase === "ask") o.cx = o.x + Math.sin(t * o.sp * .6 + o.ph) * 10; const x = o.cx || o.x, y = o.y, col = ARC_COL[o.i], r = o.r;
        R(c, "#6b4226", x - 2, y, 4, 92 - y + 6); R(c, "#6b4226", x - 10, y + r - 2, 3, 92 - y - r + 8); R(c, "#6b4226", x + 7, y + r - 2, 3, 92 - y - r + 8);
        [[r + 1, OUT], [r, "#fff"], [r * .75, col], [r * .5, "#fff"], [r * .25, col]].forEach(([rr, cc]) => { c.fillStyle = cc; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); });
        R(c, OUT, x - 8, y - r - 15, 16, 12); R(c, col, x - 7, y - r - 14, 14, 10); c.fillStyle = "#fff"; c.font = "bold 10px monospace"; c.textAlign = "center"; c.fillText(L(o.i), x, y - r - 6); });
      if (arrow) { arrow.k += dt / .38; const k = Math.min(1, arrow.k), x = arrow.sx + (arrow.tx - arrow.sx) * k, y = arrow.sy + (arrow.ty - arrow.sy) * k - Math.sin(k * Math.PI) * 18, sz = 1 - k * .8;
        c.save(); c.translate(x, y); c.scale(sz, sz); R(c, "#7a4a22", -1.5, 0, 3, 26); R(c, "#ccc", -3, -4, 6, 5); R(c, "#e63946", -4, 22, 8, 6); c.restore();
        if (k >= 1) { const h = objs.find(o => ((o.cx || o.x) - arrow.tx) ** 2 + (o.y - arrow.ty) ** 2 <= (o.r + 3) ** 2); const ax = arrow.tx, ay = arrow.ty; arrow = null; cool = .2; if (h) resolve(h.i, ax, ay); else { burst(ax, ay, "#8a6a3a", 6); sfx.talk(); } } }
      // mira
      if (phase === "ask") { const wob = Math.sin(t * 1.7) * 1.2; c.strokeStyle = "#e63946"; c.lineWidth = 1.5; c.beginPath(); c.arc(cross.x + wob, cross.y, 7, 0, 7); c.moveTo(cross.x + wob - 11, cross.y); c.lineTo(cross.x + wob - 4, cross.y); c.moveTo(cross.x + wob + 4, cross.y); c.lineTo(cross.x + wob + 11, cross.y); c.moveTo(cross.x + wob, cross.y - 11); c.lineTo(cross.x + wob, cross.y - 4); c.moveTo(cross.x + wob, cross.y + 4); c.lineTo(cross.x + wob, cross.y + 11); c.stroke(); }
      // arco en primera persona
      const bx = W / 2 + (cross.x - W / 2) * .15; c.save(); c.translate(bx, H - 8);
      c.strokeStyle = OUT; c.lineWidth = 6; c.beginPath(); c.arc(0, 30, 62, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); c.strokeStyle = "#a86b3a"; c.lineWidth = 4; c.stroke();
      c.strokeStyle = "#eee"; c.lineWidth = 1; c.beginPath(); c.moveTo(-55, 1); c.lineTo(0, arrow || cool > 0 ? 8 : 20); c.lineTo(55, 1); c.stroke();
      if (!arrow && phase === "ask") { R(c, "#7a4a22", -1.5, -40, 3, 58); R(c, "#ccc", -3, -45, 6, 6); R(c, "#e63946", -4, 12, 8, 7); }
      R(c, OUT, -11, 8, 22, 14); R(c, "#f1c27d", -10, 9, 20, 12); c.restore();
    }
    if (mode === "globos") {
      if (keysH.ArrowLeft) cross.x = Math.max(0, cross.x - 160 * dt); if (keysH.ArrowRight) cross.x = Math.min(W, cross.x + 160 * dt); if (keysH.ArrowUp) cross.y = Math.max(0, cross.y - 160 * dt); if (keysH.ArrowDown) cross.y = Math.min(H, cross.y + 160 * dt);
      if (phase === "ask") { spawnT -= dt; if (spawnT <= 0) { spawnT = Math.max(.45, 1.1 - lvl * .04); const n = q.opts.length, have = objs.filter(o => !o.pop && o.i === q.ok).length; const i = have ? Math.floor(Math.random() * n) : q.ok; objs.push({ i, x: 20 + Math.random() * 280, y: H + 20, v: (22 + Math.random() * 16) * sp, ph: Math.random() * 6 }); } }
      objs.forEach(o => { if (!o.pop) { o.y -= o.v * dt; o.x += Math.sin(t * 2 + o.ph) * 10 * dt; } });
      objs = objs.filter(o => !o.pop && o.y > -30);
      objs.forEach(o => { const col = ARC_COL[o.i]; R(c, "#555", o.x, o.y + 14, 1, 16); c.fillStyle = OUT; c.beginPath(); c.ellipse(o.x, o.y, 14, 16, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(o.x, o.y, 12.5, 14.5, 0, 0, 7); c.fill(); R(c, "rgba(255,255,255,.5)", o.x - 7, o.y - 9, 3, 5); c.fillStyle = "#fff"; c.font = "bold 13px monospace"; c.textAlign = "center"; c.fillText(L(o.i), o.x, o.y + 5); });
      c.strokeStyle = "#e63946"; c.lineWidth = 1.5; c.beginPath(); c.arc(cross.x, cross.y, 8, 0, 7); c.moveTo(cross.x - 12, cross.y); c.lineTo(cross.x + 12, cross.y); c.moveTo(cross.x, cross.y - 12); c.lineTo(cross.x, cross.y + 12); c.stroke();
    }
    if (mode === "topos") {
      if (phase === "ask") { spawnT -= dt; if (spawnT <= 0) { spawnT = Math.max(.35, .9 - lvl * .04); const free = objs.filter(o => o.up <= 0 && o.t <= 0); if (free.length) { const o = free[Math.floor(Math.random() * free.length)]; const showOk = Math.random() < .4 || !objs.some(x => x.t > 0 && x.i === q.ok); o.i = showOk ? q.ok : Math.floor(Math.random() * q.opts.length); o.t = Math.max(.9, 1.8 - lvl * .06); o.hit = 0; } } }
      objs.forEach(o => { if (o.t > 0 && phase === "ask") { o.t -= dt; o.up = Math.min(1, o.up + dt * 6); } else if (!o.hit || phase === "ask") { o.up = Math.max(0, o.up - dt * 6); if (o.up <= 0) o.i = -1; } });
      objs.forEach((o, k) => { R(c, "#3d2a14", o.x - 24, o.y - 4, 48, 12); R(c, "#2a1c0e", o.x - 20, o.y - 2, 40, 8);
        if (o.up > 0 && o.i >= 0) { const hh = 30 * o.up; c.save(); c.beginPath(); c.rect(o.x - 24, o.y - 56, 48, 56); c.clip(); const yy = o.y - hh; R(c, OUT, o.x - 13, yy - 1, 26, 34); R(c, "#8a5a3a", o.x - 12, yy, 24, 32); R(c, "#c08a5a", o.x - 6, yy + 12, 12, 10); R(c, OUT, o.x - 7, yy + 6, 3, 3); R(c, OUT, o.x + 4, yy + 6, 3, 3); R(c, "#e88", o.x - 2, yy + 12, 4, 3);
          R(c, OUT, o.x - 9, yy - 12, 18, 12); R(c, ARC_COL[o.i], o.x - 8, yy - 11, 16, 10); c.fillStyle = "#fff"; c.font = "bold 9px monospace"; c.textAlign = "center"; c.fillText(L(o.i), o.x, yy - 3); c.restore(); }
        R(c, "#5f9e45", o.x - 26, o.y + 6, 52, 6); c.fillStyle = "rgba(0,0,0,.55)"; c.font = "8px monospace"; c.textAlign = "center"; c.fillText(String(k + 1), o.x, o.y + 18); });
    }
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(0, 0, W, H); }
    parts.forEach(p => R(c, p.col, p.x, p.y, 2, 2));
    if (phase === "ask") { const k = left / tMax; R(c, OUT, 20, 4, 280, 6); R(c, k < .25 ? "#e63946" : k < .5 ? "#f4a261" : "#5ad17a", 21, 5, 278 * k, 4); }
    requestAnimationFrame(frame);
  }
  next(); requestAnimationFrame(frame);
}
function dzStart() {
  const W = 320, H = 200, CX = 160, GY = 128, PX = { A: 72, B: 248 };
  let pool = dzPool(), qi = 0, lvl = 1, hearts = 3, run = 0, combo = 0, phase = "ask", tP = 0, q = null, tMax = 15, left = 15, pick = null, enemy = false, parts = [], rocks = [], last = performance.now(), msg = "", stomp = 0, alive = true, ended = false;
  MUSIC.play("boss");
  openModal(`<div class="dz"><div class="dzh"><b>⚔️ Sala del Desafío</b><span id="dzst"></span></div><div class="dzq" id="dzq"></div><div class="dzw"><canvas id="dzc" width="${W}" height="${H}"></canvas><div class="dzmsg hide" id="dzmsg"></div></div><div class="dzb"><button class="btn dzA" id="dzA"></button><button class="btn dzB" id="dzB"></button></div></div>`, "dz-m");
  const cv = $("#dzc"), c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
  const st = () => { $("#dzst").innerHTML = `Nivel <b>${lvl}</b> · ${"❤️".repeat(hearts)}${"🖤".repeat(3 - hearts)} · 🪙 +${run}${combo > 1 ? ` · 🔥x${combo}` : ""}`; };
  const pay = n => { const room = Math.max(0, DZ_CAP - dzEarned()); const g = Math.min(n, room); if (g > 0) { me.dz = { d: dzToday(), c: dzEarned() + g }; me.coins += g; run += g; save(); updateHud(); sfx.coin(); } return g; };
  const next = () => {
    if (qi >= pool.length) { pool = dzPool(); qi = 0; }
    q = pool[qi++]; enemy = lvl % 3 === 0; pick = null; phase = "ask"; tP = 0;
    const len = q.q.length + q.A.length + q.B.length;
    tMax = Math.max(7, Math.min(26, 8 + len / 22) * (1 - Math.min(.35, (lvl - 1) * .025))); left = tMax;
    $("#dzq").textContent = (enemy ? "👾 " : "") + q.q; $("#dzA").innerHTML = `<b>◀ A</b> ${esc(q.A)}`; $("#dzB").innerHTML = `${esc(q.B)} <b>B ▶</b>`;
    $("#dzA").disabled = $("#dzB").disabled = false; $("#dzmsg").classList.add("hide"); st();
  };
  const choose = s => { if (phase !== "ask") return; pick = s; phase = "jump"; tP = 0; $("#dzA").disabled = $("#dzB").disabled = true; sfx.talk(); };
  const say = (html, btn) => { const m = $("#dzmsg"); m.innerHTML = html + (btn ? `<br><button class="btn sm" id="dzgo">${btn}</button>` : ""); m.classList.remove("hide"); const g = $("#dzgo"); if (g) g.onclick = e => { e.stopPropagation(); m.classList.add("hide"); hearts > 0 ? next() : over(); }; };
  const burst = (x, y, col, n) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 120, vy: -Math.random() * 120 - 20, l: .8, col }); };
  const over = () => { phase = "over"; ended = true; const rec = lvl - 1 > (me.dRec || 0); if (rec) { me.dRec = lvl - 1; save(); if (lvl - 1 >= 5) chatSys(`⚔️ ${me.name} ha llegado al nivel ${lvl - 1} en la Sala del Desafío`); }
    say(`<b>¡Fin del desafío!</b><br>Has llegado al nivel <b>${lvl - 1}</b>${rec ? " 🏆 ¡Nuevo récord!" : ` (récord: ${me.dRec || 0})`}<br>Monedas ganadas: 🪙 ${run}${dzEarned() >= DZ_CAP ? `<br><small>Has llegado al máximo de hoy (${DZ_CAP} 🪙). Puedes seguir jugando por el récord.</small>` : ""}<br><button class="btn sm" id="dzre">🔁 Otra vez</button> <button class="btn sm ghost" id="dzmenu">⚔️ Otras pruebas</button> <button class="btn sm ghost" id="dzout">Salir</button>`);
    $("#dzre").onclick = () => { dzStop(); dzStart(); }; if ($("#dzmenu")) $("#dzmenu").onclick = () => { dzStop(); dzMenu(); }; $("#dzout").onclick = () => closeModal(); };
  const fail = why => { hearts--; combo = 0; sfx.bad(); st(); const right = q.ok === "A" ? q.A : q.B;
    setTimeout(() => { if (!alive) return; say(`${why}<br><span class="dzfb">✔ La buena era: <b>${esc(right)}</b>${q.fb ? `<br>${esc(q.fb)}` : ""}</span>`, hearts > 0 ? "Seguir ▶" : "Ver resultado ▶"); }, 900); };
  const win = () => { combo++; const g = pay((enemy ? 3 : 2) + (combo >= 3 ? 1 : 0)); sfx.ok(); if (enemy) { stomp = .5; burst(PX[pick], GY - 10, "#b06cff", 18); }
    burst(PX[pick], GY - 20, "#ffd84a", 10); msg = q.fb ? q.fb : ""; if (lvl % 5 === 0) pay(5); };
  function dzStop() { alive = false; document.removeEventListener("keydown", key, true); }
  const key = e => { if (!$("#dzc")) return dzStop(); if (["ArrowLeft", "a", "A"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); choose("A"); } else if (["ArrowRight", "d", "D"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); choose("B"); } else if (e.key === " " || e.key === "Enter") { const g = $("#dzgo"); if (g) { e.preventDefault(); e.stopPropagation(); g.click(); } } };
  document.addEventListener("keydown", key, true);
  $("#dzA").onclick = () => choose("A"); $("#dzB").onclick = () => choose("B");
  // dibujo
  const pillar = (x, y, w, h, shake) => { const sx = shake ? (Math.random() - .5) * 2 : 0; R(c, "#1b1730", x - w / 2 - 1 + sx, y, w + 2, h); R(c, "#7a6f9b", x - w / 2 + sx, y + 1, w, h); for (let k = y + 6; k < y + h; k += 8) R(c, "#5d5280", x - w / 2 + sx, k, w, 1); R(c, "#9d93c2", x - w / 2 + sx, y + 1, w, 3); };
  const plat = (x, y, label, state, a) => { const w = 64; c.save(); c.globalAlpha = a == null ? 1 : a; R(c, "#1b1730", x - w / 2 - 1, y - 1, w + 2, 10); R(c, state === "ok" ? "#5ad17a" : state === "ko" ? "#c9524a" : "#a0795a", x - w / 2, y, w, 8); R(c, "#d9b27a", x - w / 2, y, w, 2);
    if (state === "ko") { R(c, "#1b1730", x - 6, y, 2, 8); R(c, "#1b1730", x + 8, y + 2, 2, 6); }
    R(c, "#1b1730", x - 1, y - 18, 3, 18); R(c, "#1b1730", x - 9, y - 30, 19, 13); R(c, label === "A" ? "#3a8bd9" : "#e07a5f", x - 8, y - 29, 17, 11); c.fillStyle = "#fff"; c.font = "bold 9px monospace"; c.textAlign = "center"; c.fillText(label, x + 1, y - 20); c.restore(); };
  const slime = (x, y, t, sq) => { const b = Math.sin(t / 150) * 1.5, h = sq > 0 ? 6 : 12, w = sq > 0 ? 26 : 20; R(c, "#1b1730", x - w / 2 - 1, y - h - 1 + (sq > 0 ? 0 : b), w + 2, h + 1); R(c, "#8a4fd6", x - w / 2, y - h + (sq > 0 ? 0 : b), w, h); R(c, "#b98bff", x - w / 2 + 2, y - h + 1 + (sq > 0 ? 0 : b), 4, 2); if (!sq) { R(c, "#fff", x - 5, y - 9 + b, 4, 4); R(c, "#fff", x + 2, y - 9 + b, 4, 4); R(c, "#1b1730", x - 4, y - 8 + b, 2, 2); R(c, "#1b1730", x + 3, y - 8 + b, 2, 2); R(c, "#1b1730", x - 2, y - 3 + b, 5, 1); } };
  const hero = (x, y, dir, fr) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(2, 2); drawChar(c, -8, -16, dir, fr, lookOf(me)); c.restore(); };
  const stars = Array.from({ length: 40 }, () => [Math.random() * W, Math.random() * H, Math.random()]);
  let scroll = 0;
  function frame(now2) {
    if (!alive) return; if (!$("#dzc")) return dzStop();
    const dt = Math.min(.05, (now2 - last) / 1000); last = now2; tP += dt; const t = now2;
    // lógica
    if (phase === "ask") { left -= dt; if (left <= 0) { phase = "timeout"; tP = 0; } }
    if (Math.random() < dt * (1 + lvl * .15)) rocks.push({ x: 20 + Math.random() * 280, y: -10, v: 60 + Math.random() * 80, s: 2 + Math.random() * 4 });
    rocks.forEach(r => r.y += r.v * dt); rocks = rocks.filter(r => r.y < H + 10);
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.l -= dt; }); parts = parts.filter(p => p.l > 0);
    if (stomp > 0) stomp -= dt;
    // fondo
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1e1640"); g.addColorStop(1, "#4a3b78"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    stars.forEach(s => { const y = (s[1] + scroll * 40 * s[2]) % H; R(c, s[2] > .6 ? "#fff6b0" : "#8f84c7", s[0], y, 1, 1); });
    for (let k = 0; k < 2; k++) { const x = k ? W - 14 : 0; R(c, "#2b2350", x, 0, 14, H); for (let y = (scroll * 60) % 12 - 12; y < H; y += 12) R(c, "#3a3068", x + (y / 12 % 2 ? 0 : 7), y, 7, 1); }
    rocks.forEach(r => { R(c, "#1b1730", r.x - 1, r.y - 1, r.s + 2, r.s + 2); R(c, "#8d7f6a", r.x, r.y, r.s, r.s); });
    // escena
    let px = CX, py = GY, dir = "down", fr = 0, cOff = 0, cA = 1, pA = { A: 1, B: 1 }, pY = { A: GY, B: GY }, pS = { A: "", B: "" };
    if (phase === "ask") { const sh = left < 2.5; pillar(CX, GY, 28, 80, sh); cOff = 0; }
    if (phase === "timeout") { const k = Math.min(1, tP / 1); pillar(CX, GY + k * k * 120, 28, 80, false); py = GY + k * k * 140; dir = "down"; if (tP > 1 && !q._f) { q._f = 1; fail("⏳ ¡Se acabó el tiempo y la columna se ha derrumbado!"); phase = "wait"; } }
    if (phase === "jump") { const k = Math.min(1, tP / .55); px = CX + (PX[pick] - CX) * k; py = GY - Math.sin(k * Math.PI) * 50 + (pY[pick] - GY) * k; dir = pick === "A" ? "left" : "right"; fr = 1; pillar(CX, GY, 28, 80, false);
      if (k >= 1) { tP = 0; if (pick === q.ok) { phase = "land"; win(); } else { phase = "fall"; sfx.bad(); } } }
    if (phase === "land") { px = PX[pick]; py = GY; dir = "down"; pS[pick] = "ok"; pillar(CX, GY, 28, 80, false); if (tP > .9) { phase = "adv"; tP = 0; } }
    if (phase === "adv") { const k = Math.min(1, tP / .8); scroll += dt; const off = k * 150; c.save(); c.translate(0, off); pillar(CX, GY, 28, 80, false); plat(PX.A, GY, "A", pick === "A" ? "ok" : "", pick === "A" ? 1 : 1 - k); plat(PX.B, GY, "B", pick === "B" ? "ok" : "", pick === "B" ? 1 : 1 - k); c.restore();
      c.save(); c.translate(0, off - 150); pillar(CX, GY, 28, 80, false); c.restore(); px = PX[pick] + (CX - PX[pick]) * k; py = GY + off - Math.sin(k * Math.PI) * 40 - k * 150; dir = "up"; fr = 1;
      if (k >= 1) { lvl++; next(); } }
    if (phase === "fall" || (phase === "wait" && pick)) { const k = Math.min(1.6, tP); pS[pick] = "ko"; pY[pick] = GY + k * k * 90; pA[pick] = Math.max(0, 1 - k / 1.6); px = PX[pick]; py = pY[pick]; pillar(CX, GY, 28, 80, false); if (phase === "fall" && tP > .2 && !q._f) { q._f = 1; fail(enemy ? "👾 ¡Ese bicho tenía la respuesta equivocada y te ha tirado!" : "💥 ¡Plataforma equivocada! Se ha derrumbado."); phase = "wait"; } }
    if (phase === "wait" && !pick) { pillar(CX, GY + 120, 28, 80, false); py = H + 40; }
    if (phase === "over") pillar(CX, GY, 28, 80, false);
    if (phase !== "adv") { ["A", "B"].forEach(s => { plat(PX[s], pY[s], s, pS[s], pA[s]); if (enemy && !(phase === "land" && pick === s && stomp <= 0) && pA[s] > .3) slime(PX[s] + 14, pY[s], t + (s === "A" ? 0 : 400), phase === "land" && pick === s ? 1 : 0); }); }
    if (!(phase === "wait" && !pick) && phase !== "over") hero(px, py, dir, fr ? Math.floor(t / 120) : 0);
    parts.forEach(p => R(c, p.col, p.x, p.y, 2, 2));
    // tiempo
    if (phase === "ask") { const k = left / tMax; R(c, "#1b1730", 20, 8, 280, 6); R(c, k < .25 ? "#e63946" : k < .5 ? "#f4a261" : "#5ad17a", 21, 9, 278 * k, 4); }
    requestAnimationFrame(frame);
  }
  next(); requestAnimationFrame(frame);
}
if (Q.has("debug")) window.__nl = { realEnter: enterWorld, place, tryMove, player: () => player, openDesk, duelMsg, deskInfo, openMision, desks: () => desks, getMap, checkTrap, interactObst, openDesafio, dzStart, dzMenu, openRecreo, arcStart, openCaso, openChallenge, openBoss, bossFight, openShop, openMap, enterWorld: w => { world = w; }, others: () => others, me: () => me, setMe: o => Object.assign(me, o), openQuick, talkSkip };
// ---------- Arranque ----------
document.querySelectorAll(".sala").forEach(e => e.textContent = SALA);
if (IS_PROF) { $("#login").classList.add("hide"); showProf(); } else showLogin();
requestAnimationFrame(loop);
// ---------- Mi personaje (editar dentro del juego) ----------
function openProfile() {
  const st = { tone: me.tone || 0, hair: me.hair || 0, g: me.g || "chico" }; let f = 0, iv = null;
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(me))));
  openModal(`<div class="chead"><span class="tag">Mi personaje</span><h2>✏️ Cambiar mi personaje</h2></div>
  <div class="lgrid"><div class="lcol"><label class="lab">Nombre</label><input id="pfname" maxlength="24" value="${esc(me.name)}">
  <label class="lab">Grupo</label><select id="pfgroup">${GROUPS.map(g => `<option value="${esc(g)}" ${g === me.group ? "selected" : ""}>Grupo ${esc(g)}</option>`).join("")}<option value="otro" ${me.group === "otro" ? "selected" : ""}>Otro</option></select>
  <label class="lab">Perfil</label><div id="pfgen" class="sws">${genBtns(st.g)}</div>
  <label class="lab">Tu emoji (sale en tu escritorio)</label><div id="pfemo" class="sws emos">${emoBtns(me.e || "🦊")}</div>
  <label class="lab">Piel</label><div id="pftone" class="sws">${TONES.map((c, i) => `<button type="button" class="sw ${i === st.tone ? "on" : ""}" style="background:${c}" data-i="${i}"></button>`).join("")}</div>
  <label class="lab">Pelo</label><div id="pfhair" class="sws">${HAIRS.map((c, i) => `<button type="button" class="sw ${i === st.hair ? "on" : ""}" style="background:${c}" data-i="${i}"></button>`).join("")}</div></div>
  <div class="lcol prev"><canvas id="pfprev" width="120" height="120"></canvas><small>El atuendo se cambia en la 👕 Tienda.</small></div></div>
  <div class="pb2"><button class="btn" id="pfsave">💾 Guardar cambios</button></div>
  <hr><h3>📲 Seguir en otro ordenador</h3><p class="mini">Tu partida se guarda sola en este navegador. Para seguir en otro sitio, copia este código y, al entrar allí, pulsa «¿Tienes código de partida?».</p>
  <div class="pf"><input id="pfcode" readonly value="${code}"><button class="btn sm" id="pfcopy">📋 Copiar código</button></div>
  <hr><h3>🆕 Nueva partida</h3><p class="mini">Empieza de cero: se borran tus monedas, retos, mascotas y atuendos.</p><button class="btn sm ghost" id="pfnew">🆕 Empezar una partida nueva</button>`, "wide");
  const pk = $("#pfprev").getContext("2d"); pk.imageSmoothingEnabled = false;
  const draw = () => { if (!document.body.contains($("#pfprev"))) { clearInterval(iv); return; } pk.setTransform(1, 0, 0, 1, 0, 0); pk.clearRect(0, 0, 120, 120); pk.setTransform(6, 0, 0, 6, 0, 0); drawChar(pk, 2, 3, ["down", "left", "up", "right"][Math.floor(f / 8) % 4], f % 2, lookOf({ g: st.g, tone: st.tone, hair: st.hair, skin: me.skin })); };
  iv = setInterval(() => { f++; draw(); }, 220); draw();
  const pick = (box, k) => $(box).onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; st[k] = +b.dataset.i; $(box).querySelectorAll(".sw").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  pick("#pftone", "tone"); pick("#pfhair", "hair");
  st.e = me.e || "🦊"; $("#pfemo").onclick = e => { const b = e.target.closest("[data-e]"); if (!b) return; st.e = b.dataset.e; $("#pfemo").querySelectorAll(".emb").forEach(x => x.classList.toggle("on", x === b)); };
  $("#pfgen").onclick = e => { const b = e.target.closest("[data-g]"); if (!b) return; st.g = b.dataset.g; $("#pfgen").querySelectorAll(".gen").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("#pfsave").onclick = () => { const n = $("#pfname").value.trim().replace(/\s+/g, " ").slice(0, 24); if (n.length < 2) { toast("Escribe tu nombre"); return; } me.name = n; me.group = $("#pfgroup").value; me.g = st.g; me.tone = st.tone; me.hair = st.hair; me.e = st.e; save(); deskSync(); updateHud(); sendPresence(true); renderPlayers(); clearInterval(iv); closeModal(); toast("✔ Personaje actualizado"); };
  $("#pfcopy").onclick = () => { const i = $("#pfcode"); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand("copy"); } toast("📋 Código copiado. Guárdalo en un sitio seguro."); };
  let sure = false;
  $("#pfnew").onclick = () => { if (!sure) { sure = true; $("#pfnew").textContent = "⚠️ ¿Seguro? Pulsa otra vez para borrar y empezar"; return; } localStorage.removeItem(LS); location.reload(); };
}
$("#hudName") && ($("#hudName").style.cursor = "pointer", $("#hudName").title = "Cambiar mi personaje", $("#hudName").onclick = () => me && openProfile());
// ---------- Letrero: ideas clave del tema ----------
function openResumen(w) { const r = TEMA_RESUMEN[w]; if (!r) return;
  openModal(`<div class="chead"><span class="tag">Tema ${w}</span><h2>🪧 Ideas clave: ${esc(r.t)}</h2></div><ul class="ideas">${r.ideas.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  <div class="glinks"><a class="btn" href="${CAMPUS.temas}" target="_blank" rel="noopener">📖 Leer el tema ${w} en el campus</a><button class="btn ghost" id="rok">¡A por los retos! ▶</button></div>`);
  $("#rok").onclick = closeModal; }
// ---------- Menciones con @ en el chat ----------
function mentionPool() { const L = Object.values(IS_PROF ? roster : others).filter(o => now() - (o.seen || 0) < 15000 && o.name).map(o => ({ name: o.name.replace(/^👨‍🏫 /, ""), group: o.group, world: o.world }));
  if (!IS_PROF) L.push({ name: "Profe", group: "", world: -1 }); const seen = new Set(); return L.filter(x => !seen.has(x.name) && seen.add(x.name)); }
function myNames() { return IS_PROF ? ["Profe"] : me ? [me.name, me.name.split(" ")[0]].concat(PLAYPROF ? ["Profe"] : []) : []; }
function mentionsMe(m) { if (!m || !m.text || m.id === myId) return false; const t = m.text.toLowerCase(); return myNames().some(n => n && t.includes("@" + n.toLowerCase())); }
function markMentions(text) { let h = esc(text); const names = mentionPool().map(x => x.name).concat(myNames()).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!names.length) return h; const alt = names.map(n => esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"); return h.replace(new RegExp("@(?:" + alt + ")(?![\\wáéíóúñ])", "gi"), mm => `<b class="ment">${mm}</b>`); }
function mentionBox(inp) {
  if (!inp) return; let box = null, items = [], sel = 0;
  const close = () => { if (box) box.remove(); box = null; };
  const at = () => { const v = inp.value.slice(0, inp.selectionStart); const m = v.match(/@([^@]{0,20})$/); return m && !/\s{2}/.test(m[1]) ? { q: m[1].toLowerCase(), start: v.length - m[0].length } : null; };
  const pick = it => { const a = at(); if (!a) return; inp.value = inp.value.slice(0, a.start) + "@" + it.name + " " + inp.value.slice(inp.selectionStart); inp.focus(); close(); };
  const show = () => { const a = at(); if (!a) return close(); items = mentionPool().filter(x => x.name.toLowerCase().startsWith(a.q) || x.name.toLowerCase().includes(" " + a.q)).slice(0, 8); if (!items.length) return close(); sel = Math.min(sel, items.length - 1);
    if (!box) { box = document.createElement("div"); box.className = "mentbox"; document.body.appendChild(box); }
    const r = inp.getBoundingClientRect(); box.style.left = r.left + "px"; box.style.bottom = (innerHeight - r.top + 4) + "px"; box.style.minWidth = Math.min(r.width, 260) + "px";
    box.innerHTML = `<div class="mini">Mencionar a…</div>` + items.map((x, i) => `<div class="mi ${i === sel ? "on" : ""}" data-i="${i}">@${esc(x.name)} <small>${x.group ? "G" + esc(x.group) : ""}${x.world >= 0 ? " · " + esc(x.world ? WBYID[x.world].name : "Aula") : ""}</small></div>`).join("");
    box.querySelectorAll(".mi").forEach(el => el.onmousedown = ev => { ev.preventDefault(); pick(items[+el.dataset.i]); }); };
  inp.addEventListener("input", () => { sel = 0; show(); });
  inp.addEventListener("keydown", e => { if (!box) return; if (e.key === "ArrowDown") { sel = (sel + 1) % items.length; show(); e.preventDefault(); } else if (e.key === "ArrowUp") { sel = (sel - 1 + items.length) % items.length; show(); e.preventDefault(); } else if (e.key === "Enter" || e.key === "Tab") { pick(items[sel]); e.preventDefault(); e.stopPropagation(); } else if (e.key === "Escape") close(); }, true);
  inp.addEventListener("blur", () => setTimeout(close, 150));
}
mentionBox($("#chatin")); mentionBox($("#pchatin"));
// ---------- Guía del tema (enlaces al campus) ----------
function premioUI() { const ok = me && crystals(me).length >= 9; return ok ? `<a class="btn" href="situaciones-resueltas.pdf" target="_blank" rel="noopener">🏆 Premio: 8 situaciones resueltas</a>` : `<span class="btn ghost" title="Consigue los 9 cristales">🔒 Premio final (9 💎)</span>`; }
function showPremio() { openModal(`<div class="dlg"><img src="${window.FOX_SRC}" class="foxbig"><div class="who">Nimo</div><h2>🏆 ¡Tienes los 9 cristales!</h2><p>Eres leyenda del repaso. Aquí tienes tu premio final: un repaso de <b>todos los temas</b> con 8 situaciones de examen resueltas, una por tema.</p><p><a class="btn" href="situaciones-resueltas.pdf" target="_blank" rel="noopener" download>📘 Descargar las 8 situaciones resueltas (PDF)</a></p><p class="mini">También lo tienes siempre en 📖 Guía y hablando conmigo (Nimo) en el Aula.</p></div>`); }
function openGuide() {
  const w = world && world <= 8 ? world : 0, A = (u, t, c) => `<a class="btn ${c || ""}" href="${u}" target="_blank" rel="noopener">${t}</a>`;
  openModal(`<div class="chead"><span class="tag">Guía</span><h2>📖 Guía para repasar</h2></div><p class="mini">Se abre en otra pestaña. Necesitas tener la sesión del campus iniciada.</p>
  <div class="glinks">${A(CAMPUS.clases, "🎥 Clases grabadas")}${A(CAMPUS.docs, "📁 Documentación")}${A("supuesto-resuelto.pdf", "📝 Supuesto resuelto (PDF)")}${A(CAMPUS.temas, "📚 Todos los temas")}${premioUI()}</div>
  ${w ? `<div class="gcard"><b>Estás en ${esc(WBYID[w].name)}</b><div class="glinks">${A(CAMPUS.temas, "📖 Leer el tema " + w + " en el campus")}</div></div>` : ""}
  <h3>Temas</h3><div class="glinks">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => A(CAMPUS.temas, `Tema ${n} · ${esc(WBYID[n].name)}`, n === w ? "" : "ghost")).join("")}</div>`);
}
$("#bGuide") && ($("#bGuide").onclick = openGuide);
// ---------- Estados de ánimo y emojis ----------
const MOODS = { feliz: "😄", contento: "🤩", enfadado: "😠", triste: "😢" };
const MOODN = { feliz: "Feliz", contento: "Muy contento", enfadado: "Enfadado", triste: "Triste" };
const EMOS = ["👍", "❤️", "😂", "👏", "🎉", "😮", "🤔", "🙌", "🔥", "💡"];
function moodOff(m, t, id) {
  const ph = id ? (id.charCodeAt(0) + id.charCodeAt(id.length - 1)) * 37 : 0; t += ph;
  if (m === "feliz") return [0, -Math.abs(Math.sin(t / 260)) * 2];
  if (m === "contento") return [Math.sin(t / 300) * 2.5, -Math.abs(Math.sin(t / 150)) * 6]; // salta y baila
  if (m === "enfadado") return [Math.round(Math.sin(t / 35) * 1.2), 0]; // tiembla
  if (m === "triste") return [0, 1.5 + Math.sin(t / 700) * 1]; // hombros caídos, se encoge
  return [0, 0];
}
function moodBadge(c, x, y, m, t) { if (!MOODS[m]) return; c.save(); c.font = "14px sans-serif"; c.textAlign = "center"; const b = m === "contento" ? Math.sin(t / 150) * 2 : 0; c.fillText(m === "enfadado" ? "💢" : m === "triste" ? "💧" : MOODS[m], x + 17, y + 2 + b); c.restore(); }
const floats = [];
const EXPR = { "👍": "thumb", "❤️": "love", "😂": "laugh", "👏": "clap", "🎉": "party", "😮": "wow", "🤔": "think", "🙌": "hands", "🔥": "fire", "💡": "idea" };
const MEXPR = { feliz: "happy", contento: "excited", enfadado: "angry", triste: "sad" };
function exprOf(id, mood) { const n = now(); for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; if (f.id === id && n - f.t0 < 2600) return EXPR[f.e]; } return MEXPR[mood] || null; }
function bodyOff(id, mood, t) { const x = exprOf(id, mood); if (x === "laugh") return [Math.round(Math.sin(t / 45)), -Math.abs(Math.sin(t / 110)) * 2]; if (x === "party") return [Math.sin(t / 200) * 2, -Math.abs(Math.sin(t / 130)) * 7]; if (x === "clap" || x === "hands") return [0, -Math.abs(Math.sin(t / 160)) * 2]; if (x === "love") return [0, -Math.abs(Math.sin(t / 300)) * 2]; return moodOff(mood, t, id); }
function throwEmo(id, e) { floats.push({ id, e, t0: now(), dx: (Math.random() - .5) * 10 }); if (floats.length > 40) floats.shift(); }
function emoFloat(c, id, x, y) { const n = now(); floats.forEach(f => { if (f.id !== id) return; const a = (n - f.t0) / 2200; if (a > 1) return; c.save(); c.globalAlpha = 1 - a * a; c.font = (16 + a * 8) + "px sans-serif"; c.textAlign = "center"; c.fillText(f.e, x + 8 + f.dx * a, y - 14 - a * 26); c.restore(); }); }
function setMood(m) { me.mood = me.mood === m ? null : m; save(); sendPresence(true); moodBtn(); }
function moodBtn() { const b = $("#bMood"); if (b) b.textContent = me && MOODS[me.mood] ? MOODS[me.mood] + " Ánimo" : "🙂 Ánimo"; }
function sendEmo(e) { throwEmo(myId, e); pub("emo", { id: myId, e }); }
(function moodUI() {
  const b = $("#bMood"); if (!b) return;
  const pop = document.createElement("div"); pop.id = "moodpop"; pop.className = "hide";
  pop.innerHTML = `<div class="mini">¿Cómo estás?</div><div class="mrow">${Object.keys(MOODS).map(k => `<button class="btn sm ghost" data-mood="${k}" title="${MOODN[k]}">${MOODS[k]}<small>${MOODN[k]}</small></button>`).join("")}</div><div class="mini">Lanzar emoji</div><div class="mrow">${EMOS.map(e => `<button class="btn sm ghost" data-emo="${e}">${e}</button>`).join("")}</div>`;
  document.body.appendChild(pop);
  b.onclick = ev => { ev.stopPropagation(); const r = b.getBoundingClientRect(); pop.style.top = (r.bottom + 6) + "px"; pop.style.left = Math.max(6, Math.min(innerWidth - 330, r.left - 120)) + "px"; pop.classList.toggle("hide"); pop.querySelectorAll("[data-mood]").forEach(x => x.classList.toggle("on", me && me.mood === x.dataset.mood)); };
  pop.onclick = ev => { ev.stopPropagation(); const m = ev.target.closest("[data-mood]"), e = ev.target.closest("[data-emo]"); if (m) { setMood(m.dataset.mood); pop.querySelectorAll("[data-mood]").forEach(x => x.classList.toggle("on", me.mood === x.dataset.mood)); } if (e) sendEmo(e.dataset.emo); };
  document.addEventListener("click", () => pop.classList.add("hide"));
  const cf = $("#chatform"); if (cf) { const bar = document.createElement("div"); bar.className = "emobar"; bar.innerHTML = EMOS.map(e => `<button type="button" data-ce="${e}">${e}</button>`).join(""); cf.parentNode.insertBefore(bar, cf); bar.onclick = ev => { const x = ev.target.closest("[data-ce]"); if (!x) return; const i = $("#chatin"); i.value += x.dataset.ce; i.focus(); sendEmo(x.dataset.ce); }; }
  setInterval(moodBtn, 2000);
})();
})();

// ===== Sprites pixel-art detallados (sustituyen a los procedurales) =====
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const k = f < 0 ? 0 : 255, a = Math.abs(f); r = Math.round(r + (k - r) * a); g = Math.round(g + (k - g) * a); b = Math.round(b + (k - b) * a); return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
const SPR = {
  down: [
    ".....OOOOOO.....",
    "...OOHHHHHHOO...",
    "..OHHHLHHHHHHO..",
    ".OHHLHHHHHHhHHO.",
    ".OHHSSSSSSSShHO.",
    ".OHSSSSSSSSSShO.",
    ".OHSEWSSSSEWShO.",
    ".OHSEESSSSEESHO.",
    "..OSMSSssSSMSO..",
    "...OOSSSSSSOO...",
    "..OCCOOOOOOCCO..",
    ".OSCCCCKKCCCCSO.",
    ".OSOCCcCCcCCOSO.",
    "..OOPPPPPPPPOO..",
    "...OPPO..OPPO...",
    "...OBBO..OBBO..."],
  down2: [null, null, null, null, null, null, null, null, null, null, null, null, null,
    "..OOPPPPPPPPOO..",
    "..OPPO....OPPO..",
    "..OBBO.....OO..."],
  down3: [null, null, null, null, null, null, null, null, null, null, null, null, null,
    "..OOPPPPPPPPOO..",
    "..OPPO....OPPO..",
    "...OO.....OBBO.."],
  up: [
    ".....OOOOOO.....",
    "...OOHHHHHHOO...",
    "..OHHHHHHHHHHO..",
    ".OHHLHHHHHHhHHO.",
    ".OHHHHHHHHHHhHO.",
    ".OHHHHHHHHHHHhO.",
    ".OHHhHHHHHHhHhO.",
    ".OHHHHHHHHHHHHO.",
    "..OHHHHhhHHHHO..",
    "...OOHHHHHHOO...",
    "..OCCOOOOOOCCO..",
    ".OSCCCCCCCCCCSO.",
    ".OSOCCcCCcCCOSO.",
    "..OOPPPPPPPPOO..",
    "...OPPO..OPPO...",
    "...OBBO..OBBO..."],
  right: [
    ".....OOOOOO.....",
    "...OOHHHHHHOO...",
    "..OHHHLHHHHHHO..",
    ".OHHHHHHHHhHHO..",
    ".OHHHHHSSSSSHO..",
    ".OHHHhSSSSSSSSO.",
    ".OHHhSSSSSEWSSO.",
    ".OHHhSSSSSEESSO.",
    "..OHHSSSSSSMSO..",
    "...OOSSSSSSOO...",
    "....OCCCCCCO....",
    "...OCCCCKCSSO...",
    "...OCcCCCCSSO...",
    "...OOPPPPPPO....",
    "....OPPOPPO.....",
    "....OBBOBBO....."],
  right2: [null, null, null, null, null, null, null, null, null, null, null, null, null,
    "...OOPPPPPPO....",
    "...OPPO..OPPO...",
    "...OBBO...OBBO.."]
};
const _sprCache = {};
function sprCanvas(rows, pal, flip) {
  const c = document.createElement("canvas"); c.width = 16; c.height = 16; const k = c.getContext("2d");
  rows.forEach((r, y) => { for (let x = 0; x < 16; x++) { const ch = r[x] || "."; if (ch === "." || !pal[ch]) continue; k.fillStyle = pal[ch]; k.fillRect(flip ? 15 - x : x, y, 1, 1); } });
  return c;
}
function charRows(dir, frame) {
  const base = dir === "left" ? SPR.right : SPR[dir] || SPR.down;
  let over = null;
  if (frame) { if (dir === "down") over = frame % 2 ? SPR.down2 : SPR.down3; else if (dir === "up") over = frame % 2 ? SPR.down2 : SPR.down3; else over = SPR.right2; }
  return base.map((r, i) => (over && over[i] && (frame % 2 || dir === "down" || dir === "up")) ? over[i] : r);
}
function drawChar(c, X, Y, dir, frame, look) {
  const step = frame % 2;
  const key = [dir, frame % 4 === 0 ? 0 : step ? 1 : 2, look.tone, look.hair, look.shirt, look.pants].join("|");
  let cv = _sprCache[key];
  if (!cv) {
    const pal = { O: "#1b1730", H: look.hair, h: shade(look.hair, -.35), L: shade(look.hair, .35), S: look.tone, s: shade(look.tone, -.15), M: "#f3a0a8", E: "#1b1730", W: "#ffffff", C: look.shirt, c: shade(look.shirt, -.28), K: shade(look.shirt, .3), P: look.pants, p: shade(look.pants, -.3), B: "#5a3a26" };
    const f = frame % 4 === 0 ? 0 : step ? 1 : 2;
    let rows = charRows(dir, f === 0 ? 0 : f === 1 ? 1 : 2);
    cv = _sprCache[key] = sprCanvas(rows, pal, dir === "left");
  }
  c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(X + 8, Y + 15, 6, 1.8, 0, 0, Math.PI * 2); c.fill();
  if (look.cape && dir !== "down") { R(c, "#1b1730", X + 2, Y + 9, 12, 6); R(c, look.cape, X + 3, Y + 10, 10, 4); }
  const bob = (frame % 2) ? -1 : 0;
  c.drawImage(cv, X, Y + bob - 1);
  drawHat(c, X, Y + bob - 1, dir, look);
}
// Sombreros ajustados a la cabeza nueva (x 1-14, y 0-9)
function drawHat(c, X, hy, dir, L) {
  const h = L.hat, k = L.hatc, O = "#1b1730", K = k ? shade(k, -.3) : null;
  if (!h) return;
  if (h === "cap") { R(c, O, X + 2, hy - 1, 12, 4); R(c, k, X + 3, hy, 10, 2); R(c, K, X + 3, hy + 2, 10, 1); if (dir === "down") { R(c, O, X + 3, hy + 3, 10, 1); R(c, K, X + 4, hy + 3, 8, 1); } if (dir === "right") { R(c, O, X + 11, hy + 2, 4, 2); R(c, K, X + 12, hy + 2, 3, 1); } if (dir === "left") { R(c, O, X + 1, hy + 2, 4, 2); R(c, K, X + 1, hy + 2, 3, 1); } }
  else if (h === "wizard") { R(c, O, X, hy + 1, 16, 3); R(c, k, X + 1, hy + 2, 14, 1); R(c, O, X + 4, hy - 4, 8, 5); R(c, k, X + 5, hy - 3, 6, 4); R(c, O, X + 6, hy - 7, 4, 4); R(c, k, X + 7, hy - 6, 2, 3); R(c, "#ffd84a", X + 5, hy, 6, 1); R(c, "#fff3a0", X + 8, hy - 2, 1, 1); }
  else if (h === "helmet") { R(c, O, X + 1, hy - 1, 14, 6); R(c, k, X + 2, hy, 12, 4); R(c, "#ffffff", X + 3, hy, 3, 1); R(c, K, X + 2, hy + 3, 12, 1); if (dir === "down") R(c, O, X + 7, hy + 3, 2, 4); R(c, "#d63a3a", X + 7, hy - 3, 2, 3); }
  else if (h === "bandana") { R(c, O, X + 2, hy + 1, 12, 4); R(c, k, X + 2, hy + 2, 12, 2); R(c, "#fff", X + 4, hy + 2, 1, 1); R(c, "#fff", X + 9, hy + 3, 1, 1); if (dir !== "right") { R(c, k, X + 13, hy + 3, 2, 3); R(c, O, X + 15, hy + 3, 1, 3); } if (dir === "down") { R(c, O, X + 9, hy + 6, 3, 2); } }
  else if (h === "space") { c.fillStyle = "rgba(160,220,255,.4)"; c.beginPath(); c.ellipse(X + 8, hy + 5, 8, 7, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = O; c.lineWidth = 1; c.stroke(); R(c, "#fff", X + 3, hy + 1, 2, 2); }
  else if (h === "ninja") { R(c, k, X + 2, hy + 1, 12, 4); R(c, "#d63a3a", X + 2, hy + 4, 12, 1); if (dir !== "up") R(c, k, X + 3, hy + 8, 10, 2); if (dir === "right") R(c, "#d63a3a", X, hy + 4, 3, 2); else if (dir !== "left") R(c, "#d63a3a", X + 13, hy + 4, 3, 2); }
  else if (h === "antenna") { R(c, O, X + 7, hy - 5, 2, 5); R(c, k, X + 6, hy - 6, 4, 3); R(c, "#fff", X + 7, hy - 6, 1, 1); R(c, O, X + 2, hy + 1, 12, 3); R(c, "#9aa4b5", X + 3, hy + 1, 10, 2); }
  else if (h === "fox") { R(c, O, X + 1, hy - 4, 5, 6); R(c, O, X + 10, hy - 4, 5, 6); R(c, k, X + 2, hy - 3, 3, 4); R(c, k, X + 11, hy - 3, 3, 4); R(c, "#ffe0c0", X + 3, hy - 1, 1, 2); R(c, "#ffe0c0", X + 12, hy - 1, 1, 2); R(c, "#1b1b1b", X + 2, hy - 4, 3, 1); R(c, "#1b1b1b", X + 11, hy - 4, 3, 1); R(c, k, X + 3, hy + 1, 10, 2); }
  else if (h === "crown") { R(c, O, X + 3, hy - 4, 10, 5); R(c, k, X + 4, hy - 2, 8, 2); R(c, k, X + 4, hy - 4, 2, 2); R(c, k, X + 7, hy - 5, 2, 3); R(c, k, X + 10, hy - 4, 2, 2); R(c, "#d63a3a", X + 7, hy - 2, 2, 1); R(c, "#3a7bd6", X + 4, hy - 2, 1, 1); R(c, "#3a7bd6", X + 11, hy - 2, 1, 1); }
}
// Árbol redondeado con sombreado
const TREE = [
  ".....OOOOOO.....",
  "...OOGGGGLLOO...",
  "..OGGgGGGLLLGO..",
  ".OGGGGGGGGLGGGO.",
  ".OGgGGGGGGGGgGO.",
  "OGGGGGLGGGGGGGGO",
  "OGGgGGGGGGgGGGGO",
  "OGGGGGGGGGGGGGgO",
  ".OGGgGGGGGGGGGO.",
  ".OdGGGGGgGGGGdO.",
  "..OddGGGGGGddO..",
  "...OOddddddOO...",
  "......OTTO......",
  "......OTtO......",
  ".....OTTTtO.....",
  "................"];
const PALM = [
  "..OO.......OO...",
  ".OGGO.OOO.OGGO..",
  "OGGLGOGGGOGLGGO.",
  ".OOGGGLGGGGGOO..",
  "...OGgGGGgGO....",
  "..OGGOOdOOGGO...",
  "..OO..OCO..OO...",
  "......OTO.......",
  "......OTtO......",
  ".......OTO......",
  ".......OTtO.....",
  "........OTO.....",
  "........OTtO....",
  ".......OTTTtO...",
  "................",
  "................"];
const ROCK = [
  "................",
  "................",
  "................",
  ".....OOOOO......",
  "...OOLLGGGOO....",
  "..OLLGGGGGGGO...",
  ".OLGGGGGGGGGgO..",
  ".OGGGGGGGGGGgO..",
  "OGGGGGGGGGgGggO.",
  "OGgGGGGGGGGgggO.",
  "OggGGGGGgggggdO.",
  ".OddggggggdddO..",
  "..OOOOOOOOOOO...",
  "................",
  "................",
  "................"];
const _tileCache = {};
function drawSpriteTile(c, rows, pal, key, X, Y) { let cv = _tileCache[key]; if (!cv) cv = _tileCache[key] = sprCanvas(rows, pal, false); c.drawImage(cv, X, Y); }
const _oldObstacle = drawObstacle;
drawObstacle = function (c, th, x, y, t) {
  const P = x * T, Q = y * T, k = th.ob;
  if (k === "tree") { c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(P + 8, Q + 14, 7, 2, 0, 0, 7); c.fill(); const v = hash(x, y) > .5; drawSpriteTile(c, TREE, { O: "#1b3a24", G: v ? "#3fa957" : "#36a04f", g: "#2b7f3f", L: "#7fd67a", d: "#25693a", T: "#7a4a2a", t: "#5a3418" }, "tree" + v, P, Q); return; }
  if (k === "palm") { c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(P + 10, Q + 14, 5, 1.5, 0, 0, 7); c.fill(); drawSpriteTile(c, PALM, { O: "#1b3a24", G: "#3cb862", g: "#2b8a48", L: "#8fe08a", d: "#2b8a48", C: "#8a5a2a", T: "#b07a44", t: "#8a5a2a" }, "palm", P, Q); return; }
  if (k === "rock") { drawSpriteTile(c, ROCK, { O: "#2a2633", G: "#6c6779", g: "#575264", L: "#9a95a8", d: "#423e4d" }, "rock", P, Q); const g = (Math.sin(t / 250 + x * 3) + 1) / 2; c.fillStyle = `rgba(140,230,255,${.4 + g * .6})`; c.fillRect(P + 9, Q + 6, 2, 3); c.fillRect(P + 10, Q + 5, 1, 1); return; }
  return _oldObstacle(c, th, x, y, t);
};
// Suelo con briznas
const _oldGround = drawGround;
drawGround = function (c, th, x, y) {
  _oldGround(c, th, x, y);
  if (th.ob === "tree" || th.ob === "water" || th.ob === "house") { const h = hash(x, y, 21); if (h > .55) { const P = x * T + ((h * 97) | 0) % 11 + 2, Q = y * T + ((h * 53) | 0) % 10 + 3; c.fillStyle = shade(th.g1, -.22); c.fillRect(P, Q, 1, 2); c.fillRect(P + 2, Q - 1, 1, 3); c.fillRect(P + 4, Q, 1, 2); } }
};
// ===== Mascotas =====
const PET_SPR = {
  zorrito: ["..O........O....", ".OFO......OFO...", ".OFFOOOOOOFFO...", ".OFFFFFFFFFFO...", "OFFWFFFFFFWFFO..", "OFEWFFFFFFEWFO..", "OFWWWWOOWWWWFO..", ".OWWWWWWWWWWO...", "..OOFFFFFFOO.OO.", "...OFFFFFFO.OFFO", "...OFOOOOFO.OWFO", "...OO....OO..OO."],
  buho:    ["..OO......OO....", ".OBBOOOOOOBBO...", ".OBBBBBBBBBBO...", "OBWWWBBBBWWWBO..", "OBWEWBBBBWEWBO..", "OBWWWBYYBWWWBO..", ".OBBBBYYBBBBO...", ".OBbWWWWWWbBO...", ".OBbWbWbWWbBO...", "..OBWWWWWWBO....", "...OOYOOYOO.....", "....OO..OO......"],
  gotita:  [".......OO.......", "......OAAO......", ".....OAAAAO.....", "....OAWAAAAO....", "...OAWAAAAAAO...", "..OAAAAAAAAAAO..", "..OAEWAAAAEWAO..", "..OAEEAAAAEEAO..", "..OAAAAMMAAAAO..", "...OAAAAAAAAO...", "....OOOOOOOO....", "................"],
  bip:     [".......O........", "......ORO.......", ".......O........", "...OOOOOOOOO....", "..OMMMMMMMMMO...", "..OMNNNNNNNMO...", "..OMNGNNNGNMO...", "..OMNNNNNNNMO...", "...OOOOOOOOO....", "..OMMMMRMMMMO...", "..OMOO...OOMO...", "...OO.....OO...."],
  chispa:  ["....OO.....OO...", "...ORRO...ORRO..", "..ORRRROOORRRO..", "..ORRRRRRRRRRO..", ".ORRWERRRRWERRO.", ".ORREERRRRREERO.", ".ORRRRRRYYRRRRO.", "..ORRYYYYYYRRO..", "...ORRRRRRRRO.OO", "...ORROOOORRO.OR", "...OO.....OOOORO", "............OOO."],
  miau:    ["..OO......OO....", ".OGGO....OGGO...", ".OGGGOOOOGGGO...", ".OGGGGGGGGGGO...", "OGGEWGGGGEWGGO..", "OGGEEGGGGEEGGO..", "OGGGGGMMGGGGGO..", ".OGWGGGGGGWGO...", "..OOGGGGGGOO.OO.", "...OGGGGGGO.OGO.", "...OGOOOOGO.OGO.", "...OO....OO..O.."]
};
const PET_PAL = {
  zorrito: { O: "#1b1730", F: "#f15a24", W: "#fff4e6", E: "#1b1730" },
  buho: { O: "#1b1730", B: "#8a6a4a", b: "#6a4a2a", W: "#fff4e6", E: "#1b1730", Y: "#f5a623" },
  gotita: { O: "#16406b", A: "#5ab8f0", W: "#dff4ff", E: "#16406b", M: "#f39aa0" },
  bip: { O: "#1b1730", M: "#9aa4b5", N: "#2b3350", G: "#7CFC9A", R: "#ff5a5a" },
  chispa: { O: "#3a0f0f", R: "#e0503a", W: "#fff", E: "#1b1730", Y: "#ffd84a" },
  miau: { O: "#1b1730", G: "#b8b0c8", W: "#ffffff", E: "#3a7b3a", M: "#f39aa0" }
};
function drawPet(c, X, Y, id, t) {
  if (!PET_SPR[id]) return;
  const bob = Math.round(Math.sin(t / 180) * 1.5);
  c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(X + 6, Y + 12, 5, 1.5, 0, 0, 7); c.fill();
  drawSpriteTile(c, PET_SPR[id], PET_PAL[id], "pet" + id, X - 2, Y + bob - 1);
}

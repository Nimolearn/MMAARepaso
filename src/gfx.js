// ===== NIMOLEARN · Gráficos pixel (estilo portátil a color) =====
const T = 16, MW = 20, MH = 15, S = 3; // tile, map w/h, escala interna
const OUT = "#1b1730";

const THEMES = {
  hub:        { g1: "#e9cf9c", g2: "#dfc08a", ob: "wall",   name: "Aula Nimo" },
  forest:     { pth: "#c9a86a", g1: "#8fd16a", g2: "#7fc25c", ob: "tree",   deco: "flower", d1: "#ffffff", d2: "#ffd84a" },
  village:    { pth: "#cfc4b0", g1: "#a6d86f", g2: "#98ca62", ob: "house",  deco: "path" },
  study:      { crp: "#2f4a72", pth: "#3d5a80", g1: "#d2a774", g2: "#c99d6a", ob: "shelf",  deco: "plant", planks: 1 },
  library:    { crp: "#8e2f3f", g1: "#c8955f", g2: "#bb8853", ob: "shelf",  deco: "rug" },
  lake:       { g1: "#9fdc85", g2: "#90cf77", ob: "water",  deco: "reed" },
  cave:       { pth: "#5a5562", g1: "#77727f", g2: "#6c6775", ob: "rock",   deco: "gem" },
  island:     { pth: "#e6c77e", g1: "#f2dc9b", g2: "#ead08a", ob: "palm",   deco: "shell" },
  observatory:{ crp: "#3e4a8a", g1: "#2f3566", g2: "#2a2f5c", ob: "console",deco: "star" },
  castle:     { crp: "#b23a48", g1: "#c2bbaf", g2: "#b5ad9f", ob: "pillar", deco: "carpet" },
  tower:      { crp: "#7b5cc4", g1: "#5d4d90", g2: "#544584", ob: "torch",  deco: "rune" }
};

function hash(x, y, s = 7) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }

function drawGround(c, th, x, y) {
  const P = x * T, Q = y * T, h = hash(x, y);
  R(c, h < .5 ? th.g1 : th.g2, P, Q, T, T);
  if (th.planks) { R(c, "rgba(90,50,20,.22)", P, Q + 7, T, 1); R(c, "rgba(90,50,20,.22)", P, Q + 15, T, 1); R(c, "rgba(90,50,20,.18)", P + ((x * 5 + y * 3) % 2 ? 4 : 11), Q, 1, 7); R(c, "rgba(90,50,20,.18)", P + ((x * 5 + y * 3) % 2 ? 12 : 3), Q + 8, 1, 7); R(c, "rgba(255,255,255,.08)", P, Q, T, 1); return; }
  // textura sutil
  c.fillStyle = "rgba(0,0,0,.07)";
  for (let i = 0; i < 3; i++) { const a = hash(x, y, i + 3), b = hash(y, x, i + 9); c.fillRect(P + ((a * 14) | 0), Q + ((b * 14) | 0), 2, 1); }
}

function drawDeco(c, th, x, y, t) {
  const P = x * T, Q = y * T, k = th.deco;
  if (k === "flower") { R(c, th.d1, P + 4, Q + 5, 2, 2); R(c, th.d2, P + 10, Q + 10, 2, 2); R(c, "#e35d6a", P + 11, Q + 4, 2, 2); }
  else if (k === "path") { R(c, "#e3cf98", P, Q, T, T); R(c, "#d6c085", P + 3, Q + 4, 3, 2); R(c, "#d6c085", P + 10, Q + 11, 3, 2); }
  else if (k === "plant") { if (y % 6 === 0) { R(c, OUT, P + 4, Q + 9, 8, 6); R(c, "#c0603a", P + 5, Q + 10, 6, 4); R(c, OUT, P + 3, Q + 1, 10, 9); R(c, "#2f8a45", P + 4, Q + 2, 8, 7); R(c, "#4fb35f", P + 5, Q + 3, 3, 3); } else { R(c, OUT, P + 7, Q + 4, 2, 11); R(c, "#555", P + 7, Q + 5, 1, 9); R(c, OUT, P + 3, Q + 1, 10, 5); R(c, "#ffd84a", P + 4, Q + 2, 8, 3); R(c, "rgba(255,230,120,.25)", P + 1, Q + 6, 14, 9); R(c, OUT, P + 5, Q + 14, 6, 2); } }
  else if (k === "rug") { R(c, "#9b2d3a", P + 1, Q + 1, 14, 14); R(c, "#d9a441", P + 3, Q + 3, 10, 10); R(c, "#9b2d3a", P + 5, Q + 5, 6, 6); }
  else if (k === "reed") { R(c, "#4c8a3a", P + 5, Q + 5, 1, 7); R(c, "#4c8a3a", P + 8, Q + 3, 1, 9); R(c, "#7a4a2a", P + 8, Q + 3, 1, 3); }
  else if (k === "gem") { const g = (Math.sin(t / 300 + x) + 1) / 2; c.fillStyle = `rgba(120,220,255,${.5 + g * .5})`; c.fillRect(P + 6, Q + 6, 3, 3); R(c, "#fff", P + 6, Q + 6, 1, 1); }
  else if (k === "shell") { R(c, "#f7a8b8", P + 6, Q + 8, 4, 3); R(c, "#fff", P + 7, Q + 8, 1, 1); }
  else if (k === "star") { if ((t / 400 + x * y) % 3 < 2) { R(c, "#fffbd0", P + 7, Q + 5, 1, 3); R(c, "#fffbd0", P + 6, Q + 6, 3, 1); } }
  else if (k === "carpet") { R(c, "#a3262f", P, Q, T, T); R(c, "#d9a441", P, Q, 1, T); R(c, "#d9a441", P + 15, Q, 1, T); }
  else if (k === "rune") { const g = (Math.sin(t / 400 + x + y) + 1) / 2; c.fillStyle = `rgba(190,150,255,${.3 + g * .6})`; c.fillRect(P + 5, Q + 5, 6, 1); c.fillRect(P + 5, Q + 10, 6, 1); c.fillRect(P + 7, Q + 5, 1, 6); }
}

function drawObstacle(c, th, x, y, t) {
  const P = x * T, Q = y * T, k = th.ob;
  if (k === "tree") {
    R(c, "rgba(0,0,0,.18)", P + 2, Q + 12, 12, 3);
    R(c, "#6b4226", P + 6, Q + 10, 4, 5);
    R(c, OUT, P + 1, Q + 1, 14, 11); R(c, "#2f8a45", P + 2, Q + 1, 12, 10); R(c, "#3fa957", P + 3, Q + 2, 8, 5); R(c, "#6cc66f", P + 4, Q + 3, 3, 2);
  } else if (k === "house") {
    R(c, OUT, P, Q + 1, 16, 15); R(c, "#d65a4a", P + 1, Q + 2, 14, 6); R(c, "#b04536", P + 1, Q + 6, 14, 2);
    R(c, "#f4e4c1", P + 2, Q + 8, 12, 7); R(c, "#6b4226", P + 6, Q + 10, 4, 5); R(c, "#7ec8f0", P + 3, Q + 9, 2, 2); R(c, "#7ec8f0", P + 11, Q + 9, 2, 2);
  } else if (k === "shelf") {
    R(c, OUT, P, Q, 16, 16); R(c, "#7a4a2a", P + 1, Q + 1, 14, 14);
    const cols = ["#d63a3a", "#3a7bd6", "#3ab06a", "#d6b43a", "#9b59b6"];
    for (let r = 0; r < 3; r++) { R(c, "#5a3418", P + 1, Q + 5 + r * 5, 14, 1); for (let i = 0; i < 6; i++) R(c, cols[(i + r + x) % 5], P + 2 + i * 2, Q + 2 + r * 5, 2, 3); }
  } else if (k === "water") {
    const w = Math.floor(t / 350 + x + y) % 2;
    R(c, "#3d8fd1", P, Q, T, T); R(c, "#5aaee8", P + 2 + w * 4, Q + 4, 5, 1); R(c, "#5aaee8", P + 8 - w * 4, Q + 10, 5, 1); R(c, "#a8dcff", P + 3 + w * 4, Q + 4, 2, 1);
  } else if (k === "rock") {
    R(c, "rgba(0,0,0,.2)", P + 2, Q + 12, 12, 3); R(c, OUT, P + 1, Q + 3, 14, 11); R(c, "#4a4654", P + 2, Q + 4, 12, 9); R(c, "#605b6c", P + 3, Q + 5, 6, 3);
    const g = (Math.sin(t / 250 + x * 3) + 1) / 2; c.fillStyle = `rgba(140,230,255,${.4 + g * .6})`; c.fillRect(P + 10, Q + 6, 2, 3);
  } else if (k === "palm") {
    R(c, "rgba(0,0,0,.15)", P + 3, Q + 13, 10, 2); R(c, "#9a6a3a", P + 7, Q + 6, 2, 9); R(c, OUT, P + 1, Q + 2, 14, 5);
    R(c, "#2f9a55", P + 2, Q + 2, 12, 4); R(c, "#4cc06e", P + 4, Q + 1, 8, 2); R(c, "#8a5a2a", P + 6, Q + 6, 2, 2); R(c, "#8a5a2a", P + 9, Q + 6, 2, 2);
  } else if (k === "console") {
    R(c, OUT, P + 1, Q + 2, 14, 13); R(c, "#8890c0", P + 2, Q + 3, 12, 11); R(c, "#1b1f3a", P + 3, Q + 4, 10, 5);
    const b = Math.floor(t / 200 + x) % 4; for (let i = 0; i < 4; i++) R(c, i === b ? "#7CFC9A" : "#2f8f6a", P + 4 + i * 2, Q + 8 - i, 1, 1 + i);
    R(c, "#ff6b6b", P + 4, Q + 11, 2, 2); R(c, "#ffd84a", P + 8, Q + 11, 2, 2);
  } else if (k === "pillar") {
    R(c, OUT, P + 3, Q, 10, 16); R(c, "#e8e2d6", P + 4, Q + 1, 8, 14); R(c, "#cfc7b8", P + 9, Q + 1, 3, 14); R(c, "#3a5bb0", P + 5, Q + 4, 4, 7); R(c, "#ffd84a", P + 6, Q + 6, 2, 2);
  } else if (k === "torch") {
    R(c, OUT, P + 4, Q + 2, 8, 14); R(c, "#7a6aa8", P + 5, Q + 3, 6, 12); R(c, "#4a3b78", P + 6, Q + 8, 4, 7);
    const f = Math.floor(t / 120 + x) % 3; R(c, "#ff8a2a", P + 6, Q + 2 - f, 4, 4); R(c, "#ffe14a", P + 7, Q + 3 - f, 2, 2);
  } else if (k === "wall") {
    R(c, "#8d6e9e", P, Q, T, T); R(c, "#7a5c8a", P, Q + 13, T, 3); R(c, "#a688b6", P, Q, T, 2);
  }
}

// Personajes (procedurales, chibi 16x16 con contorno)
const TONES = ["#ffd9b8", "#f1c27d", "#d29b6c", "#a86b44", "#6e4429"];
const HAIRS = ["#2b1d14", "#6b3e1f", "#c98b3a", "#e8d36a", "#d9443a", "#3a6bd9", "#e86ab0", "#e8e8e8"];

function drawChar(c, X, Y, dir, frame, look) {
  // look: {tone, hair, shirt, pants, hat, hatc, cape}
  const step = frame % 2, bob = step ? 1 : 0;
  R(c, "rgba(0,0,0,.22)", X + 3, Y + 14, 10, 2);
  if (look.cape && dir !== "down") { R(c, OUT, X + 3, Y + 7, 10, 7); R(c, look.cape, X + 4, Y + 8, 8, 5); }
  // piernas
  R(c, OUT, X + 4, Y + 11, 8, 5);
  const lp = dir === "left" || dir === "right" ? (step ? [5, 9] : [6, 8]) : [5, 9];
  R(c, look.pants, X + lp[0], Y + 12 - (step && dir !== "left" && dir !== "right" ? 1 : 0), 2, 3);
  R(c, look.pants, X + lp[1], Y + 12 - (!step && dir !== "left" && dir !== "right" ? 0 : 0), 2, 3);
  R(c, "#3a2a20", X + lp[0], Y + 14, 2, 1); R(c, "#3a2a20", X + lp[1], Y + 14, 2, 1);
  // cuerpo
  R(c, OUT, X + 3, Y + 7 - bob, 10, 6); R(c, look.shirt, X + 4, Y + 8 - bob, 8, 4);
  R(c, look.tone, X + 3, Y + 9 - bob, 1, 2); R(c, look.tone, X + 12, Y + 9 - bob, 1, 2);
  if (look.cape && dir === "down") { R(c, look.cape, X + 4, Y + 8 - bob, 1, 4); R(c, look.cape, X + 11, Y + 8 - bob, 1, 4); }
  // cabeza
  const hy = Y - bob;
  R(c, OUT, X + 3, hy, 10, 9); R(c, look.tone, X + 4, hy + 1, 8, 7);
  // pelo
  R(c, look.hair, X + 4, hy + 1, 8, 2);
  if (dir === "up") R(c, look.hair, X + 4, hy + 1, 8, 6);
  if (dir === "left") { R(c, look.hair, X + 8, hy + 1, 4, 5); }
  if (dir === "right") { R(c, look.hair, X + 4, hy + 1, 4, 5); }
  if (dir === "down") { R(c, look.hair, X + 4, hy + 3, 1, 3); R(c, look.hair, X + 11, hy + 3, 1, 3); }
  // ojos
  if (dir === "down") { R(c, OUT, X + 6, hy + 4, 1, 2); R(c, OUT, X + 9, hy + 4, 1, 2); R(c, "#f39aa0", X + 5, hy + 6, 1, 1); R(c, "#f39aa0", X + 10, hy + 6, 1, 1); }
  if (dir === "left") R(c, OUT, X + 5, hy + 4, 1, 2);
  if (dir === "right") R(c, OUT, X + 10, hy + 4, 1, 2);
  drawHat(c, X, hy, dir, look);
}

function drawHat(c, X, hy, dir, L) {
  const h = L.hat, k = L.hatc;
  if (!h) return;
  if (h === "cap") { R(c, OUT, X + 3, hy - 1, 10, 3); R(c, k, X + 4, hy, 8, 2); if (dir === "down") R(c, k, X + 4, hy + 2, 8, 1); if (dir === "left") R(c, k, X + 2, hy + 1, 3, 1); if (dir === "right") R(c, k, X + 11, hy + 1, 3, 1); }
  else if (h === "wizard") { R(c, OUT, X + 2, hy, 12, 2); R(c, k, X + 3, hy, 10, 1); R(c, OUT, X + 5, hy - 5, 6, 5); R(c, k, X + 6, hy - 4, 4, 4); R(c, OUT, X + 7, hy - 7, 2, 2); R(c, "#ffd84a", X + 7, hy - 2, 2, 1); }
  else if (h === "helmet") { R(c, OUT, X + 3, hy - 1, 10, 6); R(c, k, X + 4, hy, 8, 4); if (dir === "down") R(c, "#555", X + 5, hy + 3, 6, 1); R(c, "#d63a3a", X + 7, hy - 3, 2, 2); }
  else if (h === "bandana") { R(c, k, X + 4, hy + 1, 8, 2); R(c, "#fff", X + 5, hy + 1, 1, 1); R(c, "#fff", X + 9, hy + 2, 1, 1); if (dir !== "right") R(c, k, X + 12, hy + 2, 2, 2); if (dir === "down") R(c, OUT, X + 9, hy + 4, 2, 2); }
  else if (h === "space") { c.fillStyle = "rgba(160,220,255,.45)"; c.fillRect(X + 2, hy - 1, 12, 10); R(c, "#ffffff", X + 3, hy, 2, 1); R(c, OUT, X + 2, hy + 8, 12, 1); }
  else if (h === "ninja") { R(c, k, X + 4, hy + 1, 8, 3); if (dir !== "up") R(c, k, X + 4, hy + 6, 8, 2); if (dir === "down") { R(c, "#fff", X + 6, hy + 4, 1, 1); R(c, "#fff", X + 9, hy + 4, 1, 1); } R(c, "#d63a3a", X + 4, hy + 3, 8, 1); }
  else if (h === "antenna") { R(c, OUT, X + 7, hy - 4, 2, 4); R(c, k, X + 6, hy - 5, 4, 2); R(c, "#9aa4b5", X + 4, hy + 1, 8, 2); }
  else if (h === "fox") { R(c, OUT, X + 3, hy - 3, 4, 4); R(c, OUT, X + 9, hy - 3, 4, 4); R(c, k, X + 4, hy - 2, 2, 3); R(c, k, X + 10, hy - 2, 2, 3); R(c, "#1b1b1b", X + 4, hy - 3, 2, 1); R(c, "#1b1b1b", X + 10, hy - 3, 2, 1); R(c, k, X + 4, hy + 1, 8, 2); if (dir === "up") R(c, k, X + 4, hy + 1, 8, 6); }
  else if (h === "crown") { R(c, OUT, X + 4, hy - 3, 8, 4); R(c, k, X + 5, hy - 2, 6, 2); R(c, k, X + 5, hy - 4, 1, 2); R(c, k, X + 7, hy - 4, 2, 2); R(c, k, X + 10, hy - 4, 1, 2); R(c, "#d63a3a", X + 7, hy - 2, 2, 1); }
}

// NPC especiales
function drawSpecial(c, X, Y, kind, t, tint) {
  if (kind === 8) { // cofre
    R(c, "rgba(0,0,0,.2)", X + 2, Y + 13, 12, 3); R(c, OUT, X + 1, Y + 4, 14, 11); R(c, "#b0702e", X + 2, Y + 5, 12, 9); R(c, "#8a5320", X + 2, Y + 8, 12, 1);
    R(c, "#ffd84a", X + 7, Y + 7, 2, 3); const g = (Math.sin(t / 250) + 1) / 2; c.fillStyle = `rgba(255,240,150,${g * .7})`; c.fillRect(X + 3, Y + 1, 2, 2); c.fillRect(X + 12, Y + 2, 1, 1);
  } else if (kind === 9) { // orbe/espíritu
    const b = Math.sin(t / 300) * 2; R(c, "rgba(0,0,0,.18)", X + 4, Y + 13, 8, 2);
    R(c, OUT, X + 3, Y + 2 + b, 10, 10); R(c, tint || "#9ad8ff", X + 4, Y + 3 + b, 8, 8); R(c, "#ffffff", X + 5, Y + 4 + b, 2, 2); R(c, OUT, X + 6, Y + 7 + b, 1, 2); R(c, OUT, X + 9, Y + 7 + b, 1, 2);
  } else if (kind === 10) { // criatura
    const b = Math.floor(t / 300) % 2; R(c, "rgba(0,0,0,.18)", X + 3, Y + 13, 10, 2);
    R(c, OUT, X + 3, Y + 5 + b, 10, 9); R(c, tint || "#7dd36a", X + 4, Y + 6 + b, 8, 7); R(c, OUT, X + 3, Y + 3 + b, 3, 3); R(c, OUT, X + 10, Y + 3 + b, 3, 3);
    R(c, "#fff", X + 5, Y + 7 + b, 2, 2); R(c, "#fff", X + 9, Y + 7 + b, 2, 2); R(c, OUT, X + 6, Y + 8 + b, 1, 1); R(c, OUT, X + 10, Y + 8 + b, 1, 1);
  } else if (kind === 11) { // robot
    const b = Math.floor(t / 400) % 2; R(c, "rgba(0,0,0,.2)", X + 3, Y + 14, 10, 2);
    R(c, OUT, X + 3, Y + 2, 10, 13); R(c, "#9aa4b5", X + 4, Y + 3, 8, 6); R(c, "#7CFC9A", X + 5, Y + 5, 2, 2); R(c, "#7CFC9A", X + 9, Y + 5, 2, 2);
    R(c, "#6f7b8a", X + 4, Y + 10, 8, 4); R(c, b ? "#ff6b6b" : "#ffd84a", X + 7, Y + 11, 2, 2); R(c, OUT, X + 7, Y, 2, 2);
  } else if (kind === 5) { // búho
    R(c, "rgba(0,0,0,.2)", X + 3, Y + 14, 10, 2); R(c, OUT, X + 3, Y + 2, 10, 13); R(c, "#8a6a4a", X + 4, Y + 3, 8, 11); R(c, "#e8d6b0", X + 5, Y + 8, 6, 5);
    R(c, "#fff", X + 4, Y + 4, 4, 4); R(c, "#fff", X + 8, Y + 4, 4, 4); R(c, OUT, X + 5, Y + 5, 2, 2); R(c, OUT, X + 9, Y + 5, 2, 2); R(c, "#f5a623", X + 7, Y + 7, 2, 2);
  }
}

// Looks de NPC humanos
const NPC_LOOKS = {
  1: { tone: TONES[0], hair: HAIRS[1], shirt: "#e76f51", pants: "#264653" },
  2: { tone: TONES[2], hair: HAIRS[0], shirt: "#2a9d8f", pants: "#3d405b" },
  3: { tone: TONES[1], hair: HAIRS[4], shirt: "#9b5de5", pants: "#3a3a5a", hat: "crown", hatc: "#ffd84a" },
  4: { tone: TONES[3], hair: HAIRS[0], shirt: "#c97b3a", pants: "#5a4030", hat: "cap", hatc: "#7a5a3a" },
  6: { tone: TONES[0], hair: HAIRS[3], shirt: "#ffffff", pants: "#4a6fa5" },
  7: { tone: TONES[4], hair: HAIRS[0], shirt: "#f4a261", pants: "#2a4a3a", hat: "bandana", hatc: "#3a7bd6" }
};

// Guardianes (jefes) 32x32
const BOSS_COL = { forest: ["#3f8a3a", "#a8e06a"], village: ["#b0602e", "#f0b070"], library: ["#6a3a8a", "#c79ae0"], lake: ["#2c6fb0", "#8fd0ff"], cave: ["#4a4058", "#9ad8ff"], island: ["#d0503a", "#ffd06a"], observatory: ["#2a3a7a", "#7CFC9A"], castle: ["#8a2a2a", "#ffd84a"], tower: ["#3a2a6a", "#ff6ad5"], hub: ["#555", "#aaa"] };
function drawBoss(c, X, Y, s, t, theme, sleep) {
  const [a, b] = BOSS_COL[theme] || BOSS_COL.hub, k = s || 1, bob = sleep ? 0 : Math.round(Math.sin(t / 250) * 2);
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x * k, Y + (y + bob) * k, w * k, h * k); };
  c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(X + 4 * k, Y + 30 * k, 24 * k, 3 * k);
  r(5, 2, 4, 6, OUT); r(23, 2, 4, 6, OUT); r(6, 3, 2, 4, b); r(24, 3, 2, 4, b); // cuernos
  r(2, 6, 28, 24, OUT); r(3, 7, 26, 22, sleep ? "#8a8a96" : a); r(5, 9, 22, 6, sleep ? "#a0a0aa" : b);
  if (sleep) { r(8, 12, 6, 1, OUT); r(18, 12, 6, 1, OUT); c.fillStyle = "#fff"; c.font = `${8 * k}px monospace`; c.fillText("z", X + 28 * k, Y + 4 * k); }
  else { r(7, 10, 6, 5, "#fff"); r(19, 10, 6, 5, "#fff"); const e = Math.floor(t / 700) % 2; r(9 + e, 12, 2, 3, OUT); r(21 + e, 12, 2, 3, OUT); r(6, 9, 7, 1, OUT); r(19, 9, 7, 1, OUT); }
  r(8, 19, 16, 6, OUT); if (!sleep) { r(9, 20, 2, 2, "#fff"); r(13, 20, 2, 2, "#fff"); r(17, 20, 2, 2, "#fff"); r(21, 20, 2, 2, "#fff"); r(11, 23, 2, 2, "#fff"); r(19, 23, 2, 2, "#fff"); }
  r(0, 16, 3, 8, OUT); r(29, 16, 3, 8, OUT);
}

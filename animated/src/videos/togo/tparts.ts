// Cast, dogs and painted props for "The Dog Nobody Wanted" (Alaska, 1925).
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";
export { TOURIST } from "../mona/mparts";
export { CITIZEN } from "../mona/mparts";

const INK = "#1c1c22";
export const SEPPALA: Outfit = { jacket: "#7a5434", pants: "#4a3a2a", boots: "#e8dcc8", hat: "hair", hair: "#d9c27a", skin: "#f2c9a6", buttons: "#c9a86a", build: "adult" };
export const MUSHER = (i: number): Outfit => ({ jacket: ["#5a4632", "#6a3a2a", "#3a4a5a", "#7a6a4a"][i % 4], pants: "#3a3028", boots: "#d9cdb8", hat: "cap", cap: ["#3a2a1a", "#2a2a2a", "#5a3a2a"][i % 3], moustache: i % 2 ? "#4a3020" : undefined, skin: ["#f2c9a6", "#c99067", "#e8bf9c", "#8d5a3b"][i % 4], buttons: "#c9a86a", build: i % 3 === 1 ? "stout" : "adult" });
export const SICKKID = (i: number): Outfit => ({ jacket: ["#f4f1ea", "#cfe3f5", "#f5d9e3", "#e3f5d9"][i % 4], pants: "#9ab0c8", boots: "#f4f1ea", hat: "hair", hair: ["#6b4423", "#d9b06a", "#2a2a2a", "#b5562e"][i % 4], skin: ["#f2c9a6", "#c99067", "#e8bf9c", "#8d5a3b"][i % 4], build: "kid" });
export const DOCTOR: Outfit = { jacket: "#f4f4f2", pants: "#3a3a44", boots: "#2b2219", hat: "hair", hair: "#7a7a7a", moustache: "#7a7a7a", skin: "#f0c8a0", buttons: "#c9ccd2", build: "adult" };
export const NEWSBOY: Outfit = { jacket: "#8a6a4a", pants: "#4a3a2a", boots: "#2b2219", hat: "cap", cap: "#5a4a36", skin: "#f2c9a6", buttons: "#c9a86a", build: "kid" };

/** fur-trimmed parka hood around the face (Seppala and the mushers); frost on the brows in the blizzard */
export const furHood = (p: Pen, frost = 0) => { const g = p.g; g.save();
  g.strokeStyle = "#e8dcc8"; g.lineWidth = 34; g.beginPath(); g.arc(300, 312, 128, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
  g.strokeStyle = "rgba(160,140,110,0.6)"; g.lineWidth = 4; for (let k = 0; k < 28; k++) { const a = Math.PI * 0.85 + (k / 27) * Math.PI * 1.3; g.beginPath(); g.moveTo(300 + Math.cos(a) * 112, 312 + Math.sin(a) * 112); g.lineTo(300 + Math.cos(a) * 146, 312 + Math.sin(a) * 146); g.stroke(); }
  if (frost > 0) { g.fillStyle = `rgba(255,255,255,${0.85 * frost})`; for (const [x, y] of [[262, 272], [338, 272], [300, 360]] as [number, number][]) { g.beginPath(); g.ellipse(x, y, 26, 7, 0, 0, 7); g.fill(); } }
  g.restore(); };
export const serumBox = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x - 10, y - 30); g.fillStyle = "#c8a070"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(-50, -36, 100, 72); g.strokeRect(-50, -36, 100, 72);
  g.fillStyle = "#e2453c"; g.fillRect(-10, -36, 20, 72); g.fillRect(-50, -8, 100, 16); g.restore(); };
export const newspaperBalto = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x + 10, y - 60); g.rotate(0.1); g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-70, -90, 140, 170); g.strokeRect(-70, -90, 140, 170);
  g.fillStyle = INK; g.font = "900 22px Georgia, serif"; g.textAlign = "center"; g.fillText("HERO DOG!", 0, -60);
  g.fillStyle = "#2a2a2a"; g.beginPath(); g.ellipse(0, -10, 34, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-26, -30); g.lineTo(-18, -54); g.lineTo(-8, -32); g.fill(); g.beginPath(); g.moveTo(26, -30); g.lineTo(18, -54); g.lineTo(8, -32); g.fill();
  g.fillStyle = "#8a8070"; for (let k = 0; k < 3; k++) g.fillRect(-58, 30 + k * 12, 116, 5); g.restore(); };
export const camFlash = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.fillStyle = "#2a2a30"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 40, y - 70, 80, 56); g.strokeRect(x - 40, y - 70, 80, 56);
  g.fillStyle = "#6a7a8a"; g.beginPath(); g.arc(x, y - 42, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c9ccd2"; g.fillRect(x + 14, y - 110, 26, 40); g.strokeRect(x + 14, y - 110, 26, 40); g.restore(); };

export type DogCoat = { back: string; belly: string; mask: string; eye?: string; bronze?: boolean };
export const TOGO_COAT: DogCoat = { back: "#3a3530", belly: "#e8e0d4", mask: "#b07a4a" };
export const BALTO_COAT: DogCoat = { back: "#1c1c22", belly: "#3a3a40", mask: "#1c1c22" };
export const COATS: DogCoat[] = [{ back: "#7a7a80", belly: "#f2f2f0", mask: "#f2f2f0" }, { back: "#9a5a32", belly: "#f4ece0", mask: "#f4ece0" }, { back: "#4a4a50", belly: "#ecece8", mask: "#d0d0cc" }, { back: "#b0b0b4", belly: "#ffffff", mask: "#ffffff" }, { back: "#6a4a32", belly: "#e8dcc8", mask: "#c09060" }];
export const BRONZE: DogCoat = { back: "#7a5a2a", belly: "#a07a3a", mask: "#8a6a32", bronze: true };

/** a husky in profile facing right on a 640 x 480 card. ph = gallop phase 0..1 (0 = standing still if run=false);
 *  mood: "brave" (narrowed, focused), "happy" (tongue out), "sad", "alert"; old = grey muzzle; frost = ice on the fur */
export const drawDog = (p: Pen, c: DogCoat, ph: number, run: boolean, mood: "brave" | "happy" | "sad" | "alert" = "alert", old = false, frost = 0, pup = false) => {
  const g = p.g, s = Math.sin(ph * Math.PI * 2), cS = Math.cos(ph * Math.PI * 2), bob = run ? Math.abs(s) * 14 : 0, stretch = run ? s * 0.18 : 0;
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = c.bronze ? "#3a2a10" : INK; g.lineWidth = 9;
  if (pup) { g.translate(320, 300); g.scale(0.82, 0.82); g.translate(-320, -300); }
  const leg = (x: number, a: number, col: string) => { g.save(); g.translate(x, 300 - bob); g.rotate(a); g.fillStyle = col; g.beginPath(); g.roundRect(-15, 0, 30, 118, 14); g.fill(); g.stroke(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(4, 116, 22, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const dark = shade(c.back, 0.75);
  // far legs
  leg(220, run ? -0.75 * s - 0.1 : 0.05, dark); leg(420, run ? 0.75 * s : -0.05, dark);
  // bushy curled tail
  g.fillStyle = c.back; g.beginPath(); g.moveTo(172, 230 - bob); g.bezierCurveTo(90, 220 - bob + cS * 10, 70, 140 - bob, 130, 120 - bob + cS * 8); g.bezierCurveTo(150, 160 - bob, 170, 190 - bob, 200, 214 - bob); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c.belly; g.beginPath(); g.ellipse(118, 136 - bob + cS * 8, 18, 12, -0.6, 0, 7); g.fill();
  // body
  g.save(); g.translate(320, 250 - bob); g.scale(1 + stretch * 0.4, 1 - stretch * 0.15);
  g.fillStyle = c.back; g.beginPath(); g.ellipse(0, 0, 160, 72, 0, 0, 7); g.fill();
  g.fillStyle = c.belly; g.beginPath(); g.ellipse(10, 38, 140, 34, 0, 0, Math.PI); g.fill();
  g.beginPath(); g.ellipse(0, 0, 160, 72, 0, 0, 7); g.stroke(); g.restore();
  // near legs
  leg(250, run ? 0.75 * s - 0.1 : -0.05, c.back); leg(450, run ? -0.75 * s : 0.05, c.back);
  // head
  const hx = 500, hy = 168 - bob + (run ? cS * 6 : 0);
  g.fillStyle = c.back; g.beginPath(); g.ellipse(hx - 30, hy + 40, 54, 60, -0.5, 0, 7); g.fill();                 // neck ruff
  g.beginPath(); g.ellipse(hx, hy, 74, 64, 0, 0, 7); g.fill(); g.stroke();
  // ears
  for (const [ex, er] of [[hx - 40, -0.25], [hx + 6, 0.15]] as [number, number][]) { g.save(); g.translate(ex, hy - 50); g.rotate(er); g.fillStyle = c.back; g.beginPath(); g.moveTo(-22, 12); g.lineTo(0, -54); g.lineTo(22, 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c.bronze ? c.mask : "#e8b0a0"; g.beginPath(); g.moveTo(-10, 6); g.lineTo(0, -32); g.lineTo(10, 6); g.closePath(); g.fill(); g.restore(); }
  // mask + muzzle
  g.fillStyle = c.mask; g.beginPath(); g.ellipse(hx + 18, hy + 14, 50, 40, 0.1, 0, 7); g.fill();
  g.fillStyle = old ? "#d9d9d9" : c.belly; g.beginPath(); g.ellipse(hx + 62, hy + 22, 44, 28, 0.08, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 100, hy + 12, 14, 11, 0, 0, 7); g.fill();
  // mouth
  g.lineWidth = 6; g.beginPath(); g.moveTo(hx + 96, hy + 36); g.quadraticCurveTo(hx + 66, hy + 48, hx + 40, hy + 36); g.stroke();
  if (mood === "happy" || (run && mood !== "sad")) { g.fillStyle = "#ef6f8a"; g.beginPath(); g.ellipse(hx + 58, hy + 56 + (run ? Math.abs(s) * 6 : 0), 12, 20, 0.2, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  // eye + brow
  if (c.bronze) { g.lineWidth = 6; g.beginPath(); g.arc(hx + 20, hy - 10, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else {
    g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(hx + 22, hy - 10, 15, mood === "brave" ? 10 : 15, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.fillStyle = c.eye ?? "#3a7ad8"; g.beginPath(); g.arc(hx + 26, hy - 9, 8, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(hx + 27, hy - 9, 4, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(hx + 29, hy - 12, 2.5, 0, 7); g.fill();
    g.lineWidth = 7; g.beginPath(); if (mood === "brave") { g.moveTo(hx + 4, hy - 30); g.lineTo(hx + 40, hy - 20); } else if (mood === "sad") { g.moveTo(hx + 6, hy - 22); g.lineTo(hx + 40, hy - 32); } else { g.moveTo(hx + 6, hy - 32); g.quadraticCurveTo(hx + 22, hy - 40, hx + 40, hy - 32); } g.stroke();
    if (mood === "sad") { g.fillStyle = "#7ac0ff"; g.beginPath(); g.ellipse(hx + 26, hy + 12, 5, 9, 0, 0, 7); g.fill(); } }
  // harness (team dogs) - red strap over the chest
  if (!pup && !c.bronze) { g.strokeStyle = "#c83a2e"; g.lineWidth = 12; g.beginPath(); g.moveTo(420, 200 - bob); g.lineTo(440, 300 - bob); g.stroke(); g.beginPath(); g.moveTo(300, 190 - bob); g.lineTo(440, 230 - bob); g.stroke(); }
  if (frost > 0) { g.fillStyle = `rgba(255,255,255,${0.8 * frost})`; for (let k = 0; k < 18; k++) { const x = 180 + ((k * 97) % 380), y = 190 + ((k * 53) % 40) - bob; g.beginPath(); g.ellipse(x, y, 10, 4, 0, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(hx + 24, hy - 36, 22, 6, 0, 0, 7); g.fill(); }
  g.restore();
};
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const r = Math.round(((n >> 16) & 255) * k), gg = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k); return `rgb(${r},${gg},${b})`; };

/** glass shards (window escape) */
export const drawShard = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(210,240,255,0.85)"; g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.beginPath(); g.moveTo(10, 60); g.lineTo(34, 4); g.lineTo(58, 44); g.closePath(); g.fill(); g.stroke(); };
/** a jagged crack pattern for the ice (reveal = 0..1 draws more of it) */
export const crackTex = () => ctex("togo_crack", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024); g.strokeStyle = "rgba(20,40,60,0.9)"; g.lineCap = "round";
  const branch = (x: number, y: number, a: number, len: number, w: number, d: number) => { if (d > 5 || w < 1) return; let cx = x, cy = y; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy);
    for (let k = 0; k < 8; k++) { a += (r() - 0.5) * 0.7; cx += Math.cos(a) * len / 8; cy += Math.sin(a) * len / 8; g.lineTo(cx, cy); } g.stroke();
    branch(cx, cy, a + 0.6, len * 0.7, w * 0.7, d + 1); branch(cx, cy, a - 0.5, len * 0.6, w * 0.65, d + 1); };
  for (let k = 0; k < 7; k++) branch(512, 512, k * 0.9, 300, 10, 0);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 2; for (let k = 0; k < 7; k++) branch(514, 509, k * 0.9 + 0.05, 290, 3, 2);
});

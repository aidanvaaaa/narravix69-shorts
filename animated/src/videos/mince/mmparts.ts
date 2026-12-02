// Cast and painted props for "The Dead Man Who Fooled Hitler" (Operation Mincemeat, 1943).
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";

const INK = "#1c1c22";
const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#c99067"];
/** British naval intelligence officer (navy jacket, peaked cap) */
export const MONTAGU: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#111111", hat: "cap", cap: "#161c2c", skin: "#f0c8a0", buttons: "#d9b44a", build: "adult" };
/** his partner: tall RAF officer, blue-grey, moustache */
export const CHOLM: Outfit = { jacket: "#4a5a72", pants: "#4a5a72", boots: "#151515", hat: "hair", hair: "#3a2a1a", moustache: "#3a2a1a", skin: "#f2c9a6", buttons: "#d9b44a", build: "adult" };
/** the admiral who says no (stout, gold braid, white moustache) */
export const ADMIRAL: Outfit = { jacket: "#18203a", pants: "#18203a", boots: "#0e0e10", hat: "cap", cap: "#10162a", moustache: "#e8e8e8", skin: "#f0c0a0", buttons: "#e0c060", build: "stout" };
export const GENERAL: Outfit = { jacket: "#7a6a46", pants: "#6a5c3c", boots: "#2b2219", hat: "cap", cap: "#5a4c30", moustache: "#5a4030", skin: "#efc39e", buttons: "#d9b44a", build: "stout" };
/** "Major William Martin", Royal Marines battledress (and the plain clothes before) */
export const MARTIN: Outfit = { jacket: "#7a6a4a", pants: "#6a5c40", boots: "#2b2219", hat: "hair", hair: "#5a4030", skin: "#e6d2c0", buttons: "#c9a86a", build: "adult" };
export const MARTIN_PLAIN: Outfit = { jacket: "#8a8a8e", pants: "#5a5a60", boots: "#2b2219", hat: "hair", hair: "#5a4030", skin: "#e6d2c0", build: "adult" };
export const SAILOR = (i: number): Outfit => ({ jacket: "#1c2236", pants: "#1c2236", boots: "#111111", hat: "cap", cap: i % 2 ? "#f2f2f2" : "#1a1f30", skin: SK[i % 5], moustache: i === 2 ? "#3a2a1a" : undefined, build: i % 3 === 1 ? "stout" : "adult" });
export const GERMAN = (i: number): Outfit => ({ jacket: "#5f6650", pants: "#555b47", boots: "#141414", hat: "cap", cap: "#4c5240", skin: SK[(i + 1) % 5], moustache: i % 3 === 0 ? "#3a2a1a" : undefined, buttons: "#b8b8b0", build: i % 4 === 2 ? "stout" : "adult" });
export const GSOLDIER = (i: number): Outfit => ({ jacket: "#5f6650", pants: "#555b47", boots: "#141414", hat: "hair", hair: "#3a2a1a", skin: SK[(i + 2) % 5], buttons: "#8a8a80", build: "adult" });
export const TOMMY = (i: number): Outfit => ({ jacket: "#7a6c48", pants: "#6e6142", boots: "#2b2219", hat: "hair", hair: "#5a3a22", skin: SK[i % 5], buttons: "#8a7a52", build: "adult" });
export const SPY: Outfit = { jacket: "#b59a6a", pants: "#3a3530", boots: "#1a1a1a", hat: "cap", cap: "#2a2622", moustache: "#2a1a10", skin: "#e8bf9c", buttons: "#5a4a30", build: "adult" };
export const FISHER: Outfit = { jacket: "#3a5a7a", pants: "#5a4a36", boots: "#2b2219", hat: "cap", cap: "#8a2a22", moustache: "#2a2a2a", skin: "#c99067", build: "stout" };
export const OFFICIAL: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: "#111111", hat: "hair", hair: "#1c1410", moustache: "#1c1410", skin: "#d9a47e", buttons: "#c9ccd2", build: "adult" };

/** cap badges: gold anchor-crown for the British, silver eagle for the Germans */
export const badgeGold = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#e0c060"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(300, 214, 16, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
export const badgeEagle = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#d8d8d0"; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(270, 214); g.quadraticCurveTo(300, 196, 330, 214); g.quadraticCurveTo(300, 206, 270, 214); g.fill(); g.stroke();
  g.beginPath(); g.arc(300, 222, 6, 0, 7); g.fill(); g.stroke(); g.restore(); };
/** gold braid on the admiral's cuffs/chest */
export const braid = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#e0c060"; g.strokeStyle = INK; g.lineWidth = 3; for (const x of [250, 350]) { g.fillRect(x - 22, 520, 44, 8); g.strokeRect(x - 22, 520, 44, 8); }
  g.fillStyle = "#c83a2e"; g.fillRect(232, 470, 34, 10); g.fillStyle = "#3a6ac8"; g.fillRect(232, 482, 34, 10); g.fillStyle = "#e0c060"; g.fillRect(232, 494, 34, 10); g.restore(); };
/** steel helmets drawn over a short-haired head */
export const helmetGerman = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#4e5444"; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(176, 300); g.quadraticCurveTo(170, 160, 300, 150); g.quadraticCurveTo(430, 160, 424, 300); g.lineTo(440, 318); g.lineTo(400, 300); g.lineTo(200, 300); g.lineTo(160, 318); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(250, 200, 50, 22, -0.4, 0, 7); g.fill(); g.restore(); };
export const helmetBrodie = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#6a6444"; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.ellipse(300, 236, 180, 34, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(196, 232); g.quadraticCurveTo(210, 136, 300, 132); g.quadraticCurveTo(390, 136, 404, 232); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(262, 176, 40, 18, -0.4, 0, 7); g.fill(); g.restore(); };
/** a thin mustache-free "dead" look: pale, closed eyes are done with blink; add a faint grey tint over the face */
export const palor = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "rgba(170,190,200,0.28)"; g.beginPath(); g.arc(300, 309, 110, 0, 7); g.fill(); g.restore(); };
/** orange life jacket over the uniform */
export const lifeJacket = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#e8742a"; g.strokeStyle = INK; g.lineWidth = 7;
  for (const sx of [-1, 1]) { g.beginPath(); g.roundRect(300 + sx * 18 - (sx < 0 ? 92 : 0), 450, 92, 150, 26); g.fill(); g.stroke(); }
  g.fillStyle = "#f2f2f2"; g.fillRect(222, 520, 156, 12); g.restore(); };

const handAt = (hand: "l" | "r") => HANDS[hand];
/** the black briefcase (chained to the wrist when chained = true) */
export const briefcase = (p: Pen, hand: "l" | "r" = "r", chained = true) => { const g = p.g, [x, y] = handAt(hand); g.save(); g.translate(x, y + 70);
  g.fillStyle = "#2a1e16"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-70, -10, 140, 100, 10); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-26, -34, 52, 30, 8); g.stroke(); g.fillStyle = "#d9b44a"; g.fillRect(-46, 6, 16, 10); g.fillRect(30, 6, 16, 10);
  if (chained) { g.strokeStyle = "#c9ccd2"; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-2 + k * 0, -40 - k * 14, 6, 9, 0, 0, 7); g.stroke(); } g.lineWidth = 8; g.beginPath(); g.ellipse(0, -96, 20, 12, 0, 0, 7); g.stroke(); }
  g.restore(); };
/** a folder of papers / the plan */
export const folder = (p: Pen, hand: "l" | "r" = "l") => { const g = p.g, [x, y] = handAt(hand); g.save(); g.translate(x, y - 40); g.rotate(-0.1);
  g.fillStyle = "#c9a86a"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(-56, -70, 112, 140); g.strokeRect(-56, -70, 112, 140);
  g.fillStyle = "#c83a2e"; g.fillRect(-40, -50, 80, 22); g.fillStyle = "#fff"; g.font = "900 16px Arial"; g.textAlign = "center"; g.fillText("SECRET", 0, -33);
  g.fillStyle = "#8a6a3a"; for (let k = 0; k < 4; k++) g.fillRect(-40, -10 + k * 16, 80, 5); g.restore(); };
/** the rubber stamp */
export const stampProp = (p: Pen) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.translate(x, y - 30); g.fillStyle = "#6a3a22"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.ellipse(0, -60, 24, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(-8, -40, 16, 40); g.strokeRect(-8, -40, 16, 40); g.fillStyle = "#c83a2e"; g.fillRect(-36, 0, 72, 22); g.strokeRect(-36, 0, 72, 22); g.restore(); };
export const binoculars = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#2a2a2e"; g.strokeStyle = INK; g.lineWidth = 6; for (const x of [262, 338]) { g.beginPath(); g.roundRect(x - 30, 270, 60, 70, 14); g.fill(); g.stroke(); g.fillStyle = "#6a8aa8"; g.beginPath(); g.arc(x, 300, 18, 0, 7); g.fill(); g.fillStyle = "#2a2a2e"; }
  g.fillRect(290, 290, 20, 20); g.restore(); };
export const pointer = (p: Pen) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.strokeStyle = "#7a5636"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 150, y - 260); g.stroke(); g.restore(); };
export const pen = (p: Pen) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 60); g.stroke(); g.restore(); };
export const lantern = (p: Pen) => { const g = p.g, [x, y] = handAt("l"); g.save(); g.translate(x, y + 40); g.fillStyle = "rgba(255,210,110,0.9)"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-24, -30, 48, 60, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -42, 14, Math.PI, 0); g.stroke(); g.restore(); };
/** the thin steel rod the Spanish used to wind the letters out without breaking the seal */
export const rodLetter = (p: Pen, out: number) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.translate(x - 40, y - 40);
  g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-70, -40, 140, 90); g.strokeRect(-70, -40, 140, 90); g.beginPath(); g.moveTo(-70, -40); g.lineTo(0, 8); g.lineTo(70, -40); g.stroke();
  g.fillStyle = "#b02a22"; g.beginPath(); g.arc(0, 8, 10, 0, 7); g.fill();
  g.save(); g.translate(0, -40 - out * 70); g.rotate(-0.15 * out); g.fillStyle = "#fffbe8"; g.fillRect(-50, -60, 100, 70); g.strokeRect(-50, -60, 100, 70); g.fillStyle = "#8a8070"; for (let k = 0; k < 4; k++) g.fillRect(-38, -48 + k * 13, 76, 4); g.restore();
  g.strokeStyle = "#a0a4ac"; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 20); g.lineTo(-20, -40 - out * 50); g.stroke(); g.restore(); };
export const camProp = (p: Pen) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.fillStyle = "#2a2a30"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 46, y - 84, 92, 60); g.strokeRect(x - 46, y - 84, 92, 60);
  g.fillStyle = "#6a7a8a"; g.beginPath(); g.arc(x, y - 54, 18, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c9ccd2"; g.beginPath(); g.ellipse(x + 30, y - 110, 22, 16, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
export const envelopeProp = (p: Pen, hand: "l" | "r" = "l") => { const g = p.g, [x, y] = handAt(hand); g.save(); g.translate(x, y - 30); g.rotate(0.15);
  g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-60, -38, 120, 76); g.strokeRect(-60, -38, 120, 76); g.beginPath(); g.moveTo(-60, -38); g.lineTo(0, 6); g.lineTo(60, -38); g.stroke();
  g.fillStyle = "#b02a22"; g.beginPath(); g.arc(0, 6, 9, 0, 7); g.fill(); g.restore(); };
export const telegramProp = (p: Pen) => { const g = p.g, [x, y] = handAt("r"); g.save(); g.translate(x - 20, y + 10); g.rotate(-0.08);
  g.fillStyle = "#f4e9c8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-90, -70, 180, 130); g.strokeRect(-90, -70, 180, 130);
  g.fillStyle = INK; g.font = "900 15px Courier New, monospace"; g.textAlign = "center"; g.fillText("MOST SECRET", 0, -46); g.font = "900 19px Courier New, monospace";
  g.fillText("MINCEMEAT", 0, -10); g.fillText("SWALLOWED", 0, 14); g.fillText("WHOLE", 0, 38); g.restore(); };
export const bulb = (p: Pen) => { const g = p.g; g.save(); g.translate(300, 70); g.fillStyle = "#fff27a"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#b0b0b8"; g.fillRect(-18, 40, 36, 24); g.strokeRect(-18, 40, 36, 24); g.strokeStyle = "#ffd23a"; g.lineWidth = 8; for (let k = 0; k < 7; k++) { const a = -Math.PI * 0.95 + k * (Math.PI * 0.9 / 6); g.beginPath(); g.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); g.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); g.stroke(); } g.restore(); };

// ---------- painted textures (maps, papers, close-up props) ----------
/** the Mediterranean in 1943 (stylised): Italy's boot, Sicily, Sardinia, Greece, North Africa */
export const MED: Record<string, [number, number][]> = {
  africa: [[0, 760], [1024, 700], [1024, 1024], [0, 1024]],
  europeW: [[0, 0], [430, 0], [430, 160], [360, 200], [300, 260], [200, 300], [90, 330], [0, 360]],
  italy: [[430, 120], [520, 140], [560, 220], [600, 300], [660, 360], [720, 420], [760, 470], [740, 520], [700, 500], [690, 560], [660, 590], [640, 540], [620, 470], [560, 410], [510, 350], [470, 280], [440, 200]],
  europeE: [[520, 0], [1024, 0], [1024, 420], [960, 420], [900, 380], [830, 330], [760, 300], [700, 240], [620, 160], [540, 110]],
  greece: [[830, 420], [900, 420], [930, 470], [910, 540], [880, 600], [860, 640], [830, 610], [850, 560], [820, 520], [810, 460]],
  sicily: [[590, 600], [690, 590], [660, 660]],
  sardinia: [[370, 380], [410, 380], [420, 470], [390, 520], [360, 470]],
  corsica: [[380, 300], [400, 300], [400, 360], [380, 360]],
  crete: [[860, 700], [960, 690], [960, 708], [860, 716]],
};
export const mapTex = () => ctex("mm_map", 1024, 1024, (g, r) => {
  g.fillStyle = "#7fb0c8"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * 1024, r() * 1024, 40, 3); }
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 2; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 128); g.lineTo(1024, k * 128); g.stroke(); }
  for (const [n, pts] of Object.entries(MED)) { g.fillStyle = n === "sicily" ? "#e8d29a" : "#e2cf9c"; g.strokeStyle = "#5a4a2a"; g.lineWidth = 5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = "#5a4a2a"; g.font = "900 34px Georgia, serif"; g.textAlign = "center";
  g.fillText("ITALY", 560, 300); g.fillText("SICILY", 640, 700); g.fillText("SARDINIA", 330, 560); g.fillText("GREECE", 900, 380); g.fillText("AFRICA", 512, 880); g.fillText("FRANCE", 220, 140);
  g.strokeStyle = "#e8d29a"; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 1008); g.strokeStyle = "#5a4a2a"; g.lineWidth = 5; g.strokeRect(20, 20, 984, 984);
});
/** an arrow + target ring drawn over the map (dynamic decal) */
export const arrowTex = (key: string, col: string) => ctex(key, 512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = col; g.strokeStyle = "#1c1c22"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(10, 110); g.lineTo(380, 110); g.lineTo(380, 60); g.lineTo(500, 128); g.lineTo(380, 196); g.lineTo(380, 146); g.lineTo(10, 146); g.closePath(); g.fill(); g.stroke(); });
export const ringTex = () => ctex("mm_target", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#d42a22"; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.stroke(); });
/** Major Martin's naval identity card */
export const idTex = () => ctex("mm_id", 768, 512, (g, r) => {
  g.fillStyle = "#e9dfc4"; g.fillRect(0, 0, 768, 512); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(120,90,50,${r() * 0.08})`; g.fillRect(r() * 768, r() * 512, 3, 3); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 8; g.strokeRect(14, 14, 740, 484);
  g.fillStyle = "#3a2a1a"; g.font = "900 34px Georgia, serif"; g.textAlign = "left"; g.fillText("NAVAL IDENTITY CARD", 50, 80);
  g.font = "700 26px Georgia, serif"; g.fillText("Rank:", 330, 170); g.fillText("Name:", 330, 260); g.fillText("Unit:", 330, 350);
  g.font = "italic 900 40px Georgia, serif"; g.fillStyle = "#1a2a5a"; g.fillText("Major (Acting)", 330, 210); g.fillText("William Martin", 330, 300); g.fillText("Royal Marines", 330, 390);
  // photo: a bean-head in uniform
  g.fillStyle = "#cfc6b0"; g.fillRect(50, 120, 240, 300); g.strokeStyle = "#3a2a1a"; g.lineWidth = 5; g.strokeRect(50, 120, 240, 300);
  g.fillStyle = "#7a6a4a"; g.beginPath(); g.ellipse(170, 400, 90, 70, 0, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = "#e6c8a8"; g.beginPath(); g.arc(170, 250, 80, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = "#5a4030"; g.beginPath(); g.arc(170, 232, 80, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = "#1c1c22"; g.beginPath(); g.arc(145, 255, 7, 0, 7); g.arc(195, 255, 7, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(150, 292); g.lineTo(190, 292); g.stroke();
  g.fillStyle = "rgba(140,40,40,0.55)"; g.beginPath(); g.arc(560, 440, 50, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.4)"; g.font = "900 16px Arial"; g.textAlign = "center"; g.fillText("ADMIRALTY", 560, 446);
});
export const loveTex = () => ctex("mm_love", 512, 640, (g, r) => {
  g.fillStyle = "#fbefe6"; g.fillRect(0, 0, 512, 640); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(180,120,120,${r() * 0.07})`; g.fillRect(r() * 512, r() * 640, 3, 3); }
  g.fillStyle = "#3a2a5a"; g.font = "italic 700 34px Georgia, serif"; g.textAlign = "left"; g.fillText("My darling Bill,", 40, 80);
  g.strokeStyle = "#5a4a7a"; g.lineWidth = 3; for (let k = 0; k < 11; k++) { g.beginPath(); let x = 40; g.moveTo(x, 130 + k * 38); while (x < 470) { x += 12 + r() * 18; g.lineTo(x, 130 + k * 38 + (r() - 0.5) * 6); } g.stroke(); }
  g.font = "italic 700 30px Georgia, serif"; g.fillText("All my love, Pam", 200, 590);
  g.fillStyle = "#e0405a"; const h = (x: number, y: number, s: number) => { g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.4, x, y + s * 0.3); g.fill(); };
  h(430, 600, 34); h(470, 560, 20);
});
export const photoTex = () => ctex("mm_pam", 384, 480, (g) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 384, 480); g.fillStyle = "#9a9488"; g.fillRect(24, 24, 336, 360);
  g.fillStyle = "#5a5a60"; g.beginPath(); g.ellipse(192, 384, 120, 90, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#e8d8c8"; g.beginPath(); g.arc(192, 220, 90, 0, 7); g.fill(); g.strokeStyle = "#2a2a2a"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#3a2a22"; g.beginPath(); g.arc(192, 200, 96, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.beginPath(); g.ellipse(110, 250, 30, 70, 0, 0, 7); g.ellipse(274, 250, 30, 70, 0, 0, 7); g.fill();
  g.fillStyle = "#1c1c22"; g.beginPath(); g.arc(165, 228, 7, 0, 7); g.arc(219, 228, 7, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(192, 262, 22, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = "#2a2a2a"; g.font = "italic 28px Georgia, serif"; g.textAlign = "center"; g.fillText("Pam", 192, 440);
});
export const ticketTex = (n: number) => ctex("mm_ticket" + n, 512, 224, (g, r) => {
  g.fillStyle = n ? "#e8c46a" : "#d98a6a"; g.fillRect(0, 0, 512, 224); for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(80,50,20,${r() * 0.1})`; g.fillRect(r() * 512, r() * 224, 3, 3); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 5; g.strokeRect(10, 10, 492, 204); g.setLineDash([8, 8]); g.beginPath(); g.moveTo(380, 10); g.lineTo(380, 214); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#3a2a1a"; g.font = "900 34px Georgia, serif"; g.textAlign = "center"; g.fillText("PRINCE OF WALES", 195, 70); g.font = "700 26px Georgia, serif"; g.fillText("THEATRE · LONDON", 195, 115); g.fillText("22 APRIL 1943", 195, 160);
  g.font = "900 40px Georgia, serif"; g.fillText(n ? "B14" : "B15", 446, 125);
});
export const receiptTex = () => ctex("mm_receipt", 384, 512, (g, r) => {
  g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 384, 512); for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(80,60,30,${r() * 0.06})`; g.fillRect(r() * 384, r() * 512, 3, 3); }
  g.fillStyle = "#2a2a2a"; g.font = "900 30px Georgia, serif"; g.textAlign = "center"; g.fillText("S. J. PHILLIPS", 192, 60); g.font = "700 20px Georgia, serif"; g.fillText("Jewellers · New Bond St.", 192, 92);
  g.textAlign = "left"; g.font = "italic 26px Georgia, serif"; g.fillText("1 Diamond", 34, 170); g.fillText("Engagement Ring", 34, 206); g.textAlign = "right"; g.fillText("£53 10s 6d", 350, 280);
  g.strokeStyle = "#2a2a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(34, 300); g.lineTo(350, 300); g.stroke(); g.fillStyle = "rgba(160,40,40,0.6)"; g.font = "900 46px Georgia, serif"; g.textAlign = "center"; g.save(); g.translate(192, 420); g.rotate(-0.2); g.fillText("PAID", 0, 0); g.restore();
});
/** the "secret" letter the Germans read: the invasion will hit Greece... and Sardinia */
export const letterTex = () => ctex("mm_letter", 768, 1024, (g, r) => {
  g.fillStyle = "#f4efdf"; g.fillRect(0, 0, 768, 1024); for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(90,70,40,${r() * 0.07})`; g.fillRect(r() * 768, r() * 1024, 3, 3); }
  g.fillStyle = "#b02a22"; g.font = "900 40px Courier New, monospace"; g.textAlign = "center"; g.fillText("PERSONAL AND MOST SECRET", 384, 90);
  g.fillStyle = "#2a2a2a"; g.font = "700 26px Courier New, monospace"; g.textAlign = "left";
  const lines = ["My dear Alex,", "", "We have recent information that", "the enemy are reinforcing.", "", "The attack will be made on", "", "", "and also on", "", "", "", "Yours ever,", "Archie Nye"];
  lines.forEach((l, i) => g.fillText(l, 60, 170 + i * 46));
  for (let k = 0; k < 3; k++) { g.fillStyle = "#8a8070"; g.fillRect(60, 880 + k * 30, 560, 6); }
});
export const telegramTex = () => ctex("mm_tele", 768, 512, (g, r) => {
  g.fillStyle = "#f2e6c2"; g.fillRect(0, 0, 768, 512); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(90,70,40,${r() * 0.08})`; g.fillRect(r() * 768, r() * 512, 3, 3); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 6; g.strokeRect(16, 16, 736, 480); g.fillStyle = "#3a2a1a"; g.font = "900 32px Georgia, serif"; g.textAlign = "center"; g.fillText("POST OFFICE TELEGRAM", 384, 70);
  g.font = "700 22px Courier New, monospace"; g.fillText("TO: PRIME MINISTER    MOST SECRET", 384, 120);
});

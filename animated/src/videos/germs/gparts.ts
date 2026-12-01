// Cast, props and painted textures for "The Doctor Who Drank a Cup of Germs".
import * as THREE from "three";
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";
import { lam, Batch } from "../bridge/build";

const INK = "#1c1c22";
export const BARRY: Outfit = { jacket: "#f7f7f4", pants: "#3b4f7a", boots: "#2b2b33", hair: "#6b4423", skin: "#f2c9a6", buttons: "#cdd5dd", build: "adult" };
export const BOSS: Outfit = { jacket: "#f7f7f4", pants: "#4a4a52", boots: "#222228", moustache: "#8a8a8a", skin: "#efc39e", buttons: "#cdd5dd", build: "adult" };
export const TECH: Outfit = { jacket: "#5fb3a1", pants: "#5fb3a1", boots: "#e8e8e8", hair: "#2a2a2a", skin: "#c99067", build: "adult" };
export const MOM: Outfit = { jacket: "#e87ab0", pants: "#e87ab0", dress: "#e87ab0", boots: "#8a5a3a", hair: "#cfcfcf", skin: "#f2c9a6", build: "adult" };
export const PRESENTER: Outfit = { jacket: "#1f2230", pants: "#1f2230", boots: "#111111", hair: "#3a3a3a", skin: "#d6a47e", buttons: "#f4f1ea", build: "adult" };
const SKINS = ["#f2c9a6", "#c99067", "#e8bf9c", "#8d5a3b", "#f0c8a0", "#d6a47e"];
const HAIRS = ["#2a2a2a", "#b5762e", "#6b4423", "#d9c27a", "#3a2418", "#9a9a9a"];
export const PATIENT = (i: number): Outfit => ({ jacket: "#a9d4f0", pants: "#a9d4f0", boots: "#f4f1ea", hair: HAIRS[i % 6], skin: SKINS[i % 6], build: "adult" });
export const DOC = (i: number): Outfit => ({ jacket: "#f7f7f4", pants: ["#3b4f7a", "#4a4a52", "#5a3b2a", "#2f6b5a"][i % 4], boots: "#2b2b33", hair: HAIRS[(i + 2) % 6], skin: SKINS[(i + 3) % 6], buttons: "#cdd5dd", build: "adult" });

// ---- overlays drawn on the character cards (head centre 300,309; chest ~ y 430..560; card 600 x 1000) ----
export const stetho = (p: Pen) => {
  const g = p.g; g.save(); g.strokeStyle = "#3a3d45"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(250, 420); g.quadraticCurveTo(240, 520, 300, 540); g.quadraticCurveTo(360, 520, 350, 420); g.stroke();
  g.beginPath(); g.moveTo(300, 540); g.lineTo(300, 600); g.stroke(); g.fillStyle = "#b9c2cb"; g.beginPath(); g.arc(300, 612, 18, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.restore();
};
export const tag = (p: Pen, s: string, col = "#ffffff", x = 380, y = 470) => {
  const g = p.g; g.save(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 58, y - 20, 116, 40); g.strokeRect(x - 58, y - 20, 116, 40);
  g.fillStyle = INK; g.font = "900 24px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y + 1); g.restore();
};
export const specs = (p: Pen, y = 300) => {
  const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "rgba(220,240,255,0.35)";
  for (const x of [258, 342]) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(288, y); g.lineTo(312, y); g.stroke(); g.restore();
};
/** a mug of murky green germ broth, held up at `y` (0 = chest, 1 = at the mouth) */
export const cup = (p: Pen, tip = 0) => {
  const g = p.g; g.save(); const cx = HANDS.r[0] + 6, cy = HANDS.r[1] - 40; g.translate(cx, cy + 40); g.rotate(-tip * 1.1); g.translate(-cx, -cy - 40);
  g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(cx - 40, cy - 50); g.lineTo(cx + 40, cy - 50); g.lineTo(cx + 32, cy + 45); g.lineTo(cx - 32, cy + 45); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#7fbf3a"; g.beginPath(); g.ellipse(cx, cy - 46, 36, 9, 0, 0, 7); g.fill(); g.stroke();
  for (let k = 0; k < 4; k++) { g.fillStyle = "#4f8a1e"; g.beginPath(); g.arc(cx - 20 + k * 13, cy - 47 + (k % 2) * 3, 4, 0, 7); g.fill(); }
  g.beginPath(); g.arc(cx + 44, cy - 5, 18, -1.3, 1.3); g.stroke();
  g.restore();
};
export const greenFace = (p: Pen) => { const g = p.g; g.save(); g.globalAlpha = 0.45; g.fillStyle = "#7fbf3a"; g.beginPath(); g.arc(300, 309, 118, 0, 7); g.fill(); g.restore(); };
export const medal = (p: Pen) => {
  const g = p.g; g.save(); g.strokeStyle = "#2f5fb3"; g.lineWidth = 16; g.beginPath(); g.moveTo(255, 410); g.lineTo(300, 520); g.lineTo(345, 410); g.stroke();
  g.fillStyle = "#f2c230"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(300, 552, 40, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(290, 540, 12, 0, 7); g.fill(); g.restore();
};
export const pillBottle = (p: Pen) => {
  const g = p.g; g.save(); g.translate(HANDS.r[0] - 428, HANDS.r[1] - 520); g.fillStyle = "#f08a2c"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(400, 470, 56, 80); g.strokeRect(400, 470, 56, 80);
  g.fillStyle = "#ffffff"; g.fillRect(396, 452, 64, 22); g.strokeRect(396, 452, 64, 22); g.fillRect(408, 495, 40, 30); g.restore();
};
export const chili = (p: Pen) => {
  const g = p.g; g.save(); g.translate(HANDS.r[0] - 335, HANDS.r[1] - 420); g.fillStyle = "#e2453c"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(330, 395); g.quadraticCurveTo(420, 380, 440, 470); g.quadraticCurveTo(400, 430, 335, 420); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3fae6a"; g.fillRect(318, 392, 18, 16); g.restore();
};
export const clipboard = (p: Pen) => {
  const g = p.g; g.save(); g.translate(HANDS.l[0] - 195, HANDS.l[1] - 540); g.fillStyle = "#b8875a"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(150, 470, 90, 120); g.strokeRect(150, 470, 90, 120);
  g.fillStyle = "#ffffff"; g.fillRect(162, 490, 66, 88); g.fillStyle = "#9aa3ad"; for (let k = 0; k < 5; k++) g.fillRect(170, 502 + k * 15, 50, 4); g.fillStyle = "#c0c4cc"; g.fillRect(180, 462, 30, 16); g.restore();
};
export const curlsHair = (p: Pen, col: string) => { const g = p.g; g.save(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5; for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI; g.beginPath(); g.arc(300 + Math.cos(a) * 112, 300 + Math.sin(a) * 112, 32, 0, 7); g.fill(); g.stroke(); } g.restore(); };

// ---- screen-locked illustration cards (512 x 512) ----
/** microscope view: a bright circle full of wriggling corkscrew germs */
export const drawScope = (p: Pen, ph: number) => {
  const g = p.g; g.save(); g.fillStyle = INK; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  const gr = g.createRadialGradient(240, 230, 20, 256, 256, 228); gr.addColorStop(0, "#fffbe8"); gr.addColorStop(1, "#f2d9a0"); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 228, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(256, 256, 226, 0, 7); g.clip();
  for (let k = 0; k < 9; k++) {
    const cx = 110 + ((k * 97) % 300), cy = 110 + ((k * 151) % 290), a = k * 0.9 + Math.sin(ph * 6.28 + k) * 0.25;
    g.save(); g.translate(cx, cy); g.rotate(a); g.strokeStyle = "#e2453c"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath();
    for (let s = 0; s <= 30; s++) { const x = -60 + s * 4, y = Math.sin(s * 0.75 + ph * 12 + k) * 11; s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(62, Math.sin(30 * 0.75 + ph * 12 + k) * 11, 4, 0, 7); g.fill(); g.restore();
  }
  g.restore(); g.lineWidth = 14; g.strokeStyle = "#3a3d45"; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.stroke(); g.restore();
};
/** "You see": a finger with a splinter, a bandage over it, an arrow, and the splinter coming back */
export const drawSplinter = (p: Pen, stage: number) => {
  const g = p.g; g.save(); g.fillStyle = "#fffaf0"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(16, 16, 480, 480, 40); g.fill(); g.stroke();
  // finger
  g.fillStyle = "#f2c9a6"; g.lineWidth = 9; g.beginPath(); g.roundRect(150, 120, 210, 380, 100); g.fill(); g.stroke();
  g.fillStyle = "#ffe9e0"; g.beginPath(); g.roundRect(185, 140, 140, 110, 50); g.fill(); g.lineWidth = 5; g.stroke();
  // splinter
  g.save(); g.translate(256, 330); g.rotate(-0.5); g.fillStyle = "#8a5a2a"; g.lineWidth = 5; g.fillRect(-70, -9, 140, 18); g.strokeRect(-70, -9, 140, 18); g.restore();
  g.fillStyle = "rgba(226,69,60,0.35)"; g.beginPath(); g.arc(256, 330, 50, 0, 7); g.fill();
  if (stage >= 1) { g.save(); g.translate(256, 330); g.rotate(0.15); g.fillStyle = "#e9c7a0"; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -38, 220, 76, 20); g.fill(); g.stroke(); g.fillStyle = "#d7b08a"; g.fillRect(-40, -30, 80, 60); g.restore(); }
  if (stage >= 2) { g.strokeStyle = "#e2453c"; g.lineWidth = 12; g.beginPath(); g.arc(256, 330, 120, 0, 7); g.stroke(); }
  g.restore();
};
/** the payoff diagram: a stomach with a corkscrew germ labelled as the splinter */
export const drawStomach = (p: Pen) => {
  const g = p.g; g.save(); g.fillStyle = "#fffaf0"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(16, 16, 480, 480, 40); g.fill(); g.stroke();
  g.fillStyle = "#f29aa8"; g.lineWidth = 9; g.beginPath(); g.moveTo(180, 110); g.bezierCurveTo(120, 220, 140, 420, 300, 420); g.bezierCurveTo(430, 420, 440, 300, 360, 260); g.bezierCurveTo(300, 230, 260, 200, 250, 110); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#e2453c"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); for (let s = 0; s <= 24; s++) { const x = 220 + s * 5, y = 320 + Math.sin(s * 0.8) * 12; s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();

  g.restore();
};
export const drawStink = (p: Pen, ph: number) => {
  const g = p.g; g.save(); g.strokeStyle = "#7fbf3a"; g.lineWidth = 12; g.lineCap = "round";
  for (let k = 0; k < 3; k++) { g.globalAlpha = 0.85; g.beginPath(); for (let s = 0; s <= 20; s++) { const y = 240 - s * 10, x = 120 + k * 130 + Math.sin(s * 0.6 + ph * 10 + k) * 18; s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.restore();
};
export const drawCricket = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#ffffff"; g.font = "italic 900 70px Arial Black, Arial"; g.textAlign = "center"; g.strokeStyle = INK; g.lineWidth = 12; g.strokeText("*cricket*", 256, 140); g.fillText("*cricket*", 256, 140); g.restore(); };

// ---- painted textures ----
export const windowTex = () => ctex("gm_window", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#8fb8ff"); gr.addColorStop(0.65, "#ffd9a8"); gr.addColorStop(1, "#ffb37a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(70, 70, 50, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(190, 110, 40, 14, 0, 0, 7); g.fill();
  g.fillStyle = "#7aa86a"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(20 + k * 46, 230, 38, 0, 7); g.fill(); }
});
export const stressPosterTex = () => ctex("gm_stress", 384, 512, (g) => {
  g.fillStyle = "#fff3c4"; g.fillRect(0, 0, 384, 512); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(10, 10, 364, 492);
  g.fillStyle = "#c8322e"; g.font = "900 54px Arial Black, Arial"; g.textAlign = "center"; g.fillText("STRESS", 192, 80); g.fillText("CAUSES", 192, 140); g.fillText("ULCERS!", 192, 200);
  g.fillStyle = "#f2c9a6"; g.beginPath(); g.arc(192, 330, 90, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(160, 315, 9, 0, 7); g.arc(224, 315, 9, 0, 7); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(150, 375); g.quadraticCurveTo(192, 345, 234, 375); g.stroke();
  g.font = "bold 30px Arial"; g.fillText("so... RELAX", 192, 470);
});
export const binSignTex = () => ctex("gm_bin", 256, 128, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#c8322e"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118); g.fillStyle = "#c8322e"; g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText("NO GROWTH", 128, 52); g.fillText("IN 2 DAYS?", 128, 96); });
export const pigSignTex = () => ctex("gm_pig", 384, 192, (g) => { g.fillStyle = "#f4e3b2"; g.fillRect(0, 0, 384, 192); g.strokeStyle = "#7a5636"; g.lineWidth = 12; g.strokeRect(6, 6, 372, 180); g.fillStyle = "#7a5636"; g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.fillText("TEST PIGS", 192, 76); g.font = "bold 30px Arial"; g.fillText("please don't name them", 192, 136); });
export const boardStateTex = (k: number) => ctex("gm_board" + k, 512, 320, (g) => {
  g.fillStyle = "#fbfcfd"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#9aa3ad"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 306);
  g.strokeStyle = "#2f5fb3"; g.fillStyle = "#2f5fb3"; g.lineWidth = 6; g.font = "bold 40px Comic Sans MS, Arial"; g.textAlign = "center";
  if (k === 0) { g.fillText("ULCERS = ???", 256, 90); g.fillStyle = "#c8322e"; g.fillText("stress? acid?", 256, 160); }
  if (k >= 1) { g.fillText("ULCER = SPLINTER", 256, 70); g.save(); g.translate(170, 190); g.rotate(-0.4); g.fillStyle = "#8a5a2a"; g.fillRect(-60, -8, 120, 16); g.restore(); g.beginPath(); g.arc(170, 190, 70, 0, 7); g.stroke(); }
  if (k >= 2) { g.strokeStyle = "#c8322e"; g.lineWidth = 8; g.beginPath(); for (let s = 0; s <= 20; s++) { const x = 300 + s * 8, y = 190 + Math.sin(s * 0.8) * 12; s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = "#c8322e"; g.fillText("= GERM!", 380, 270); }
});
export const curtainTex = () => ctex("gm_curtain", 256, 256, (g) => { for (let x = 0; x < 256; x++) { const v = 0.75 + 0.25 * Math.sin(x / 12); g.fillStyle = `rgb(${Math.round(170 * v)},${Math.round(30 * v)},${Math.round(40 * v)})`; g.fillRect(x, 0, 1, 256); } });
export const prizeBannerTex = () => ctex("gm_prize", 1024, 256, (g) => {
  g.fillStyle = "#1f2230"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#f2c230"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = "#f2c230"; g.font = "900 96px Arial Black, Arial"; g.textAlign = "center"; g.fillText("NOBEL PRIZE", 512, 120); g.font = "bold 50px Arial"; g.fillStyle = "#ffffff"; g.fillText("in Medicine", 512, 200);
});
export const strawTex = () => ctex("gm_straw", 256, 256, (g, r) => { g.fillStyle = "#d9b45a"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 500; k++) { g.strokeStyle = ["#e8c870", "#c49a3e", "#f2d98a"][k % 3]; g.lineWidth = 2; const x = r() * 256, y = r() * 256, a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); } });
export const kitchenFloorTex = () => ctex("gm_kfloor", 256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#f4efe2" : "#d65a4a"; g.fillRect(i * 64, j * 64, 64, 64); } });

/** a happy cartoon pig (group, ~0.8 m long), wiggles via its own `wiggle(t)` */
export const makePig = (seed: number) => {
  const g = new THREE.Group(), b = new Batch();
  const pink = lam("gm_pink", () => ({ color: "#f5a8b8" })), pinkD = lam("gm_pinkD", () => ({ color: "#e88a9e" })), dark = lam("gm_pigEye", () => ({ color: "#1c1c22" }));
  b.add(new THREE.SphereGeometry(0.3, 20, 14).scale(1.35, 0.95, 1).translate(0, 0.38, 0), pink);
  b.add(new THREE.SphereGeometry(0.22, 18, 12).translate(0.42, 0.5, 0), pink);
  b.add(new THREE.CylinderGeometry(0.09, 0.1, 0.08, 16).rotateZ(Math.PI / 2).translate(0.64, 0.47, 0), pinkD);
  for (const z of [-0.035, 0.035]) b.add(new THREE.SphereGeometry(0.018, 6, 5).translate(0.685, 0.475, z), dark);
  for (const z of [-0.09, 0.09]) { b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(0.58, 0.58, z), dark); b.add(new THREE.ConeGeometry(0.07, 0.12, 4).rotateX(z > 0 ? 0.5 : -0.5).translate(0.4, 0.72, z * 1.4), pinkD); }
  for (const [x, z] of [[0.22, 0.14], [0.22, -0.14], [-0.24, 0.14], [-0.24, -0.14]]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8).translate(x, 0.1, z), pinkD);
  b.add(new THREE.TorusGeometry(0.05, 0.015, 6, 12, 5).rotateY(Math.PI / 2).translate(-0.44, 0.48, 0), pinkD);
  b.build(g);
  return g;
};

/** warm honey wood planks (one 2.4 m repeat) */
export const woodFloorTex = () => ctex("gm_woodfloor", 1024, 1024, (g, r) => {
  const cols = ["#c98a4a", "#d39656", "#bf7f42", "#cf9050", "#b8773c"];
  for (let row = 0; row < 8; row++) { let x = -r() * 300; while (x < 1024) { const w = 260 + r() * 240; const c = cols[Math.floor(r() * cols.length)];
    g.fillStyle = c; g.fillRect(x, row * 128, w, 128);
    for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(90,50,20,${0.08 + r() * 0.1})`; g.lineWidth = 2 + r() * 2; const y = row * 128 + 14 + r() * 100; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y + (r() - 0.5) * 16, x + w * 0.7, y + (r() - 0.5) * 16, x + w, y); g.stroke(); }
    g.fillStyle = "rgba(255,235,200,0.18)"; g.fillRect(x, row * 128 + 4, w, 10);
    g.fillStyle = "#6b3f1e"; g.fillRect(x, row * 128, 4, 128); x += w; } g.fillStyle = "#6b3f1e"; g.fillRect(0, row * 128, 1024, 4); }
  for (let k = 0; k < 4; k++) { const gr = g.createRadialGradient(r() * 1024, r() * 1024, 0, r() * 1024, r() * 1024, 200); gr.addColorStop(0, "rgba(255,240,210,0.22)"); gr.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); }
});

/** clean two-tone hospital wall for a 3.4 m tall wall: deep wainscot below a bright trim line, bold colour above */
export const twoToneTex = (key: string, upper: string, lower: string, trim: string) => ctex("gm_tt" + key, 512, 512, (g, r) => {
  const H = 512, low = Math.round(H * (1 - 1.1 / 3.4));
  const gu = g.createLinearGradient(0, 0, 0, low); gu.addColorStop(0, upper); gu.addColorStop(1, upper); g.fillStyle = gu; g.fillRect(0, 0, 512, low);
  g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, 0, 512, low * 0.25);
  g.fillStyle = lower; g.fillRect(0, low, 512, H - low);
  for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, low + 10, 4, H - low - 10); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x + 4, low + 10, 3, H - low - 10); }
  g.fillStyle = trim; g.fillRect(0, low - 9, 512, 16); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, low + 7, 512, 4);
});

/** a hand-drawn cartoon pig (same ink style as the cast), side view facing right, on a 512 x 384 card.
 *  ph = trot phase 0..1 (legs swing, body bobs), happy = big smile + closed eyes */
export const drawPig = (p: Pen, ph: number, happy = false) => {
  const g = p.g, s = Math.sin(ph * Math.PI * 2), bob = Math.abs(s) * 6;
  const PINK = "#f7a9b8", PINK_D = "#e4879a", PINK_L = "#ffd0da";
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 9;
  // legs (back pair darker, behind the body)
  const leg = (x: number, a: number, col: string) => { g.save(); g.translate(x, 250 - bob); g.rotate(a); g.fillStyle = col;
    g.beginPath(); g.roundRect(-17, 0, 34, 78, 12); g.fill(); g.stroke(); g.fillStyle = "#6b4a3a"; g.beginPath(); g.roundRect(-17, 62, 34, 18, 6); g.fill(); g.stroke(); g.restore(); };
  leg(150, -s * 0.35, PINK_D); leg(330, s * 0.35, PINK_D);
  // curly tail
  g.beginPath(); g.moveTo(92, 190 - bob); g.bezierCurveTo(40, 170 - bob, 50, 120 - bob, 80, 135 - bob); g.bezierCurveTo(105, 148 - bob, 80, 175 - bob, 62, 160 - bob); g.stroke();
  // body
  g.fillStyle = PINK; g.beginPath(); g.ellipse(235, 200 - bob, 150, 92, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = PINK_L; g.beginPath(); g.ellipse(215, 168 - bob, 95, 38, -0.08, 0, Math.PI * 2); g.fill();          // soft top light
  g.fillStyle = PINK_D; g.beginPath(); g.ellipse(240, 262 - bob, 112, 22, 0, 0, Math.PI * 2); g.fill();            // belly shade
  g.beginPath(); g.ellipse(235, 200 - bob, 150, 92, 0, 0, Math.PI * 2); g.stroke();
  leg(185, s * 0.35, PINK); leg(365, -s * 0.35, PINK);
  // head
  const hx = 385, hy = 150 - bob;
  g.fillStyle = PINK; g.beginPath(); g.arc(hx, hy, 72, 0, Math.PI * 2); g.fill(); g.stroke();
  // ears
  g.fillStyle = PINK_D; for (const [ex, er] of [[352, -0.5], [404, 0.25]] as [number, number][]) { g.save(); g.translate(ex, hy - 58); g.rotate(er + s * 0.08);
    g.beginPath(); g.moveTo(-22, 8); g.quadraticCurveTo(-8, -52, 22, -30); g.quadraticCurveTo(16, 0, 18, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // snout
  g.fillStyle = "#f58fa4"; g.beginPath(); g.ellipse(hx + 64, hy + 14, 30, 36, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; for (const dy of [-1, 1]) { g.beginPath(); g.ellipse(hx + 70, hy + 14 + dy * 12, 6, 8, 0, 0, Math.PI * 2); g.fill(); }
  // eye + cheek + mouth
  if (happy) { g.lineWidth = 7; g.beginPath(); g.arc(hx + 14, hy - 8, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(hx + 14, hy - 10, 15, 18, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(hx + 19, hy - 8, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(hx + 22, hy - 11, 3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(240,90,120,0.45)"; g.beginPath(); g.ellipse(hx + 2, hy + 26, 16, 10, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 7; g.beginPath(); g.arc(hx + 34, hy + 34, happy ? 22 : 14, 0.25 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.restore();
};

// Cast, overlays and painted props for "The Thief Who Made the Mona Lisa Famous" (1911).
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";

const INK = "#1c1c22";
const SKINS = ["#f2c9a6", "#e8bf9c", "#d6a47e", "#f0c8a0", "#c99067", "#efc39e"];
const HAIRS = ["#2a2a2a", "#6b4423", "#3a2418", "#9a9a9a", "#b5762e", "#1c1410"];

export const VINCENZO: Outfit = { jacket: "#f1ede2", pants: "#4a4038", boots: "#2b2219", hat: "cap", cap: "#5d4b3a", moustache: "#2a1a10", skin: "#e6b996", buttons: "#cfc7b4", build: "adult" };
export const DIRECTOR: Outfit = { jacket: "#23232b", pants: "#23232b", boots: "#111111", hat: "tophat", moustache: "#b9b9b9", skin: "#f0c8a0", buttons: "#d9b44a", build: "stout" };
export const GUARD = (i: number): Outfit => ({ jacket: "#2c3e6b", pants: "#2c3e6b", boots: "#15151a", hat: "cap", cap: "#24345c", moustache: i % 2 ? "#3a2418" : undefined, skin: SKINS[(i + 1) % 6], buttons: "#d9b44a", build: "adult" });
export const POLICE = (i: number): Outfit => ({ jacket: "#1d2a4a", pants: "#1d2a4a", boots: "#111111", hat: "cap", cap: "#141e38", moustache: i % 3 === 0 ? "#2a1a10" : undefined, skin: SKINS[(i + 3) % 6], buttons: "#e0c060", build: i % 2 ? "stout" : "adult" });
export const PICASSO: Outfit = { jacket: "#f4f1ea", pants: "#3a3a44", boots: "#2b2219", hat: null, skin: "#d9a47e", build: "adult" };
export const DEALER: Outfit = { jacket: "#6b4a2e", pants: "#4a3622", boots: "#2b2219", hat: "tophat", moustache: "#5a3a2a", skin: "#efc39e", buttons: "#d9b44a", build: "adult" };
/** 1911 passers-by and museum visitors: suits with caps/top hats, long dresses with bonnets */
export const CITIZEN = (i: number): Outfit => {
  const k = i % 10, woman = k % 3 === 1;
  if (woman) { const d = ["#7a3b52", "#3b5b7a", "#6b5a3a", "#2f5a4a", "#8a6a9a"][k % 5]; return { jacket: d, pants: d, dress: d, boots: "#2b2219", hat: "bonnet", cap: ["#e8d8b0", "#c9a0a0", "#a0b0c9"][k % 3], hair: HAIRS[(k + 2) % 6], skin: SKINS[k % 6], build: "adult" }; }
  const s = ["#3a3a44", "#5a4632", "#2f3a4a", "#4a4a40", "#6a5a48"][k % 5];
  return { jacket: s, pants: s, boots: "#1c1712", hat: k % 2 ? "tophat" : "cap", cap: ["#4a3a2a", "#3a3a3a", "#5a4a32"][k % 3], moustache: k % 4 === 0 ? HAIRS[k % 6] : undefined, skin: SKINS[(k * 5) % 6], buttons: "#c9b48a", build: k % 4 === 2 ? "stout" : "adult" };
};
/** modern tourists (final shot) */
export const TOURIST = (i: number): Outfit => {
  const k = i % 12, c = ["#e2453c", "#3b7dd8", "#f2c230", "#3fae6a", "#7b5ac9", "#f08a2c", "#2fb5b0", "#e87ab0"][k % 8];
  return { jacket: c, pants: ["#3b5b9a", "#2b2f3a", "#6b4a2e"][k % 3], boots: "#3a2a20", hat: k % 4 === 1 ? "cap" : "hair", cap: "#2b2f3a", hair: ["#a0683a", "#d9b06a", "#b5562e", "#7a5232", "#e0c890", "#5a3a22"][k % 6], skin: SKINS[(k * 7) % 6], build: k % 5 === 2 ? "stout" : "adult" };
};

// ---------------- overlays on the 600 x 1000 character cards (head centre 300,309; chest ~430..560) ----------------
/** the painting hidden under Vincenzo's smock: a boxy bulge with a gold corner peeking out */
export const bulge = (p: Pen) => {
  const g = p.g; g.save(); g.lineJoin = "round";
  // a stiff rectangle pushing the smock out: soft shaded cloth, stretch wrinkles from the corners, gilt corner peeking
  const gr = g.createLinearGradient(230, 460, 380, 620); gr.addColorStop(0, "#fbf8ef"); gr.addColorStop(1, "#d8d2c2");
  g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(236, 470); g.quadraticCurveTo(300, 458, 366, 466); g.quadraticCurveTo(376, 545, 370, 618); g.quadraticCurveTo(300, 630, 232, 622); g.quadraticCurveTo(226, 545, 236, 470); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 4; g.lineCap = "round";
  for (const [x0, y0, x1, y1] of [[236, 470, 268, 500], [366, 466, 336, 498], [232, 622, 262, 596], [370, 618, 340, 592], [300, 462, 300, 485]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.fillStyle = "#d9a520"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(340, 612); g.lineTo(374, 610); g.lineTo(376, 642); g.lineTo(342, 644); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#8a6418"; g.fillRect(348, 620, 20, 6);
  g.restore();
};
export const kepiBadge = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#e0c060"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(300, 214, 13, 0, 7); g.fill(); g.stroke(); g.restore(); };
export const stripes = (p: Pen) => { // Picasso's sailor shirt
  const g = p.g; g.save(); g.beginPath(); g.ellipse(300, 560, 118, 150, 0, 0, 7); g.clip(); g.fillStyle = "#24305a"; for (let y = 430; y < 720; y += 30) g.fillRect(150, y, 300, 13); g.restore();
};
export const brush = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.strokeStyle = "#8a5a32"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 10, y + 30); g.lineTo(x + 26, y - 50); g.stroke(); g.fillStyle = "#3b7dd8"; g.beginPath(); g.arc(x + 29, y - 58, 9, 0, 7); g.fill(); g.restore(); };
export const notepad = (p: Pen) => { const g = p.g, [x, y] = HANDS.l; g.save(); g.fillStyle = "#fffbe8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 30, y - 50, 60, 76); g.strokeRect(x - 30, y - 50, 60, 76); g.strokeStyle = "#9aa"; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 20, y - 32 + k * 14); g.lineTo(x + 20, y - 32 + k * 14); g.stroke(); } g.restore(); };
export const whistleProp = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#c9ccd2"; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(318, 352, 36, 16); g.strokeRect(318, 352, 36, 16); g.restore(); };
export const hammer = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = "#9a6a3a"; g.save(); g.translate(x, y); g.rotate(-0.5); g.fillRect(-6, -70, 12, 90); g.strokeRect(-6, -70, 12, 90); g.fillStyle = "#6a6e78"; g.fillRect(-26, -86, 52, 22); g.strokeRect(-26, -86, 52, 22); g.restore(); g.restore(); };
export const boxOfStuff = (p: Pen) => { // the fired director's cardboard box
  const g = p.g; g.save(); g.fillStyle = "#c8975a"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(200, 520, 200, 120); g.strokeRect(200, 520, 200, 120);
  g.fillStyle = "#d9a520"; g.fillRect(225, 490, 60, 34); g.strokeRect(225, 490, 60, 34); g.fillStyle = "#3b5b7a"; g.fillRect(300, 498, 70, 26); g.strokeRect(300, 498, 70, 26); g.restore();
};
export const newspaper = (p: Pen) => {
  const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x + 10, y - 60); g.rotate(0.12); g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-60, -80, 120, 150); g.strokeRect(-60, -80, 120, 150);
  g.fillStyle = INK; g.font = "900 22px Georgia, serif"; g.textAlign = "center"; g.fillText("LA JOCONDE", 0, -50); g.fillText("VOLÉE!", 0, -24);
  g.fillStyle = "#8a8070"; for (let k = 0; k < 5; k++) g.fillRect(-48, -6 + k * 14, 96, 6); g.restore();
};
export const camPhone = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.fillStyle = "#1c1c22"; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(x - 18, y - 70, 36, 62); g.fillStyle = "#6ab0ff"; g.fillRect(x - 13, y - 64, 26, 50); g.restore(); };
export const magnifier = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.strokeStyle = "#7a5636"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20, y - 40); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "rgba(200,230,255,0.45)"; g.beginPath(); g.arc(x + 32, y - 66, 28, 0, 7); g.fill(); g.stroke(); g.restore(); };
export const dealerSpecs = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 6; for (const x of [262, 338]) { g.beginPath(); g.arc(x, 300, 24, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(286, 300); g.lineTo(314, 300); g.stroke(); g.restore(); };
export const handcuffs = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = "#a0a6b0"; g.lineWidth = 8; for (const s of [-1, 1]) { const [x, y] = s < 0 ? HANDS.l : HANDS.r; g.beginPath(); g.arc(x, y + 6, 16, 0, 7); g.stroke(); } g.restore(); };

// ---------------- paintings ----------------
/** a loving cartoon take on Leonardo's portrait (1503, public domain): dark veil, folded hands, misty landscape */
export const monaTex = () => ctex("mona_lisa", 512, 768, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 768); sky.addColorStop(0, "#8a9a6a"); sky.addColorStop(0.45, "#b8b080"); sky.addColorStop(1, "#5a5030"); g.fillStyle = sky; g.fillRect(0, 0, 512, 768);
  // winding landscape
  g.fillStyle = "#6a7a5a"; g.beginPath(); g.moveTo(0, 300); g.bezierCurveTo(90, 260, 140, 330, 200, 300); g.lineTo(200, 420); g.lineTo(0, 440); g.fill();
  g.beginPath(); g.moveTo(512, 260); g.bezierCurveTo(430, 240, 380, 300, 320, 290); g.lineTo(320, 420); g.lineTo(512, 430); g.fill();
  g.strokeStyle = "#c9b98a"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 400); g.bezierCurveTo(90, 360, 60, 330, 130, 320); g.stroke();
  // body / dress
  g.fillStyle = "#3a2e1e"; g.beginPath(); g.moveTo(70, 768); g.bezierCurveTo(90, 520, 170, 430, 256, 430); g.bezierCurveTo(342, 430, 422, 520, 442, 768); g.fill();
  g.fillStyle = "#c9a66a"; g.beginPath(); g.moveTo(190, 470); g.quadraticCurveTo(256, 520, 322, 470); g.lineTo(312, 445); g.quadraticCurveTo(256, 470, 200, 445); g.fill(); // neckline
  // hands
  g.fillStyle = "#d9b47e"; g.beginPath(); g.ellipse(230, 680, 70, 34, -0.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(300, 670, 66, 30, 0.1, 0, 7); g.fill();
  // neck + face
  g.fillStyle = "#d9b47e"; g.fillRect(232, 380, 48, 80);
  g.beginPath(); g.ellipse(256, 300, 80, 104, 0, 0, 7); g.fill();
  const sh = g.createRadialGradient(236, 280, 20, 256, 300, 110); sh.addColorStop(0, "rgba(255,230,180,0.5)"); sh.addColorStop(1, "rgba(90,60,20,0.35)"); g.fillStyle = sh; g.beginPath(); g.ellipse(256, 300, 80, 104, 0, 0, 7); g.fill();
  // hair + veil
  g.fillStyle = "#24180e"; g.beginPath(); g.moveTo(176, 300); g.bezierCurveTo(170, 180, 340, 170, 336, 300); g.bezierCurveTo(350, 400, 380, 440, 360, 470); g.lineTo(326, 440); g.bezierCurveTo(330, 360, 320, 250, 256, 214); g.bezierCurveTo(196, 250, 186, 360, 190, 440); g.lineTo(150, 470); g.bezierCurveTo(140, 420, 168, 400, 176, 300); g.fill();
  // eyes, nose, the smile
  g.fillStyle = "#2a1a0e"; g.beginPath(); g.ellipse(226, 292, 13, 7, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(288, 292, 13, 7, 0, 0, 7); g.fill();
  g.strokeStyle = "rgba(90,50,20,0.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(258, 300); g.quadraticCurveTo(262, 330, 250, 340); g.stroke();
  g.strokeStyle = "#7a3a24"; g.lineWidth = 5; g.beginPath(); g.moveTo(228, 362); g.quadraticCurveTo(258, 374, 290, 358); g.stroke();
  // old varnish + crackle
  g.fillStyle = "rgba(120,90,20,0.18)"; g.fillRect(0, 0, 512, 768);
  const v = g.createRadialGradient(256, 384, 200, 256, 384, 520); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(30,20,5,0.45)"); g.fillStyle = v; g.fillRect(0, 0, 512, 768);
});
/** other gallery paintings: landscapes, portraits, still lifes, battle scenes (procedural, painterly) */
export const artTex = (k: number) => ctex("mona_art" + k, 512, 384 + (k % 3) * 128, (g, r) => {
  const W = 512, H = 384 + (k % 3) * 128, kind = k % 4;
  const pal = [["#c9a66a", "#6a7a5a", "#3a5a7a", "#e8d8a0"], ["#7a2e2e", "#d9a066", "#2a2a30", "#e8c890"], ["#3a5a3a", "#9ab07a", "#d9c88a", "#4a3a2a"], ["#5a6a8a", "#c9c0a0", "#8a5a3a", "#2a2a3a"]][k % 4];
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, pal[3]); sky.addColorStop(1, pal[0]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (kind === 0) { // landscape with trees
    g.fillStyle = pal[1]; g.beginPath(); g.moveTo(0, H * 0.6); for (let x = 0; x <= W; x += 32) g.lineTo(x, H * 0.55 + Math.sin(x * 0.02 + k) * 30); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    for (let t = 0; t < 5; t++) { const x = r() * W, y = H * 0.6; g.fillStyle = "#4a3a22"; g.fillRect(x - 5, y - 60, 10, 70); g.fillStyle = "#3a5a2a"; g.beginPath(); g.arc(x, y - 80, 40 + r() * 20, 0, 7); g.fill(); }
  } else if (kind === 1) { // portrait
    g.fillStyle = "#1e1a16"; g.fillRect(0, 0, W, H); g.fillStyle = pal[0]; g.beginPath(); g.ellipse(W / 2, H * 0.42, W * 0.16, H * 0.2, 0, 0, 7); g.fill();
    g.fillStyle = pal[2]; g.beginPath(); g.moveTo(W * 0.15, H); g.quadraticCurveTo(W / 2, H * 0.5, W * 0.85, H); g.fill(); g.fillStyle = "#e8e0d0"; g.beginPath(); g.moveTo(W * 0.42, H * 0.66); g.lineTo(W / 2, H * 0.8); g.lineTo(W * 0.58, H * 0.66); g.fill();
    g.fillStyle = "#2a1a10"; g.beginPath(); g.ellipse(W / 2, H * 0.3, W * 0.17, H * 0.1, 0, Math.PI, 0); g.fill();
  } else if (kind === 2) { // still life
    g.fillStyle = "#2a221a"; g.fillRect(0, 0, W, H); g.fillStyle = pal[3]; g.fillRect(0, H * 0.65, W, H * 0.35);
    for (let f = 0; f < 6; f++) { g.fillStyle = ["#c83a2e", "#e8a030", "#7a9a3a", "#8a3a6a"][f % 4]; g.beginPath(); g.arc(W * 0.25 + f * 50, H * 0.62 - (f % 2) * 30, 34, 0, 7); g.fill(); }
    g.fillStyle = "#c9c0a8"; g.beginPath(); g.ellipse(W * 0.7, H * 0.45, 50, 90, 0, 0, 7); g.fill();
  } else { // stormy sea with a ship
    g.fillStyle = "#2a3a4a"; g.fillRect(0, H * 0.6, W, H * 0.4); for (let w = 0; w < 30; w++) { g.strokeStyle = "rgba(230,230,220,0.5)"; g.lineWidth = 3; const x = r() * W, y = H * 0.6 + r() * H * 0.4; g.beginPath(); g.arc(x, y, 20, Math.PI, 0); g.stroke(); }
    g.fillStyle = "#3a2a1a"; g.beginPath(); g.moveTo(W * 0.35, H * 0.62); g.lineTo(W * 0.65, H * 0.62); g.lineTo(W * 0.6, H * 0.7); g.lineTo(W * 0.4, H * 0.7); g.fill(); g.fillStyle = "#e8e0c8"; g.beginPath(); g.moveTo(W * 0.5, H * 0.3); g.lineTo(W * 0.62, H * 0.6); g.lineTo(W * 0.5, H * 0.6); g.fill();
  }
  for (let s = 0; s < 1400; s++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,240,210" : "40,30,10"},${0.05 + r() * 0.06})`; g.fillRect(r() * W, r() * H, 3, 3); }
  g.fillStyle = "rgba(120,90,20,0.14)"; g.fillRect(0, 0, W, H);
});
/** damask wall fabric of the Salon Carré */
export const damaskTex = () => ctex("mona_damask", 256, 256, (g) => {
  g.fillStyle = "#7a1f26"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#8c2a30";
  for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]] as [number, number][]) { g.beginPath(); g.ellipse(x, y, 26, 44, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y, 44, 18, 0, 0, 7); g.fill(); }
  g.fillStyle = "rgba(0,0,0,0.08)"; for (let k = 0; k < 600; k++) g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
});

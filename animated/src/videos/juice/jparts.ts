// Cast and hand props for "The Man Who Thought Lemon Juice Made Him Invisible" (Pittsburgh, 1995).
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";
export { TOURIST } from "../mona/mparts";

const INK = "#1c1c22";
export const WHEELER: Outfit = { jacket: "#5d6b7a", pants: "#3b5b9a", boots: "#2b2b30", hat: "hair", hair: "#1c1410", moustache: "#1c1410", skin: "#8d5a3b", buttons: "#c9ccd2", build: "stout" };
export const COP = (i: number): Outfit => ({ jacket: "#1f2c4a", pants: "#1f2c4a", boots: "#111111", hat: "cap", cap: "#162038", moustache: i % 2 ? "#3a2418" : undefined, skin: ["#f0c8a0", "#c99067", "#e8bf9c", "#8d5a3b"][i % 4], buttons: "#e0c060", build: i % 3 === 1 ? "stout" : "adult" });
export const DUNNING: Outfit = { jacket: "#8a3a3a", pants: "#4a4a52", boots: "#3a2a20", hat: "hair", hair: "#a0a0a0", skin: "#f0c8a0", buttons: "#d9c9a0", build: "adult" };
export const ANCHOR: Outfit = { jacket: "#2f3a5a", pants: "#2f3a5a", boots: "#111111", hat: "hair", hair: "#d9b06a", skin: "#f2c9a6", buttons: "#e8e8e8", build: "adult" };
export const TELLER: Outfit = { jacket: "#6a2e46", pants: "#6a2e46", dress: "#6a2e46", boots: "#2b2219", hat: "hair", hair: "#5a3a22", skin: "#e8bf9c", build: "adult" };

/** lemon juice all over his face: a glossy yellow sheen with drips */
export const juiceFace = (p: Pen) => { const g = p.g; g.save();
  // wet shine on the cheeks + forehead, a few yellow drips running down (no tint over the hair)
  g.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, y, rx, ry, a] of [[238, 318, 16, 8, -0.4], [366, 322, 13, 7, 0.4], [300, 262, 18, 6, 0]] as [number, number, number, number, number][]) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); }
  g.fillStyle = "#ffd83a"; g.strokeStyle = "rgba(28,28,34,0.6)"; g.lineWidth = 3;
  for (const [x, y, l] of [[226, 342, 26], [374, 346, 30], [318, 392, 20]] as [number, number, number][]) { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x + 5, y + l); g.arc(x, y + l, 7, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); };
/** a lemon in the hand (l or r) */
export const lemon = (p: Pen, hand: "l" | "r" = "r", squeeze = 0) => { const g = p.g, [x, y] = HANDS[hand]; g.save(); g.translate(x, y - 40); g.scale(1 + squeeze * 0.15, 1 - squeeze * 0.3);
  g.fillStyle = "#ffe03a"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 44, 32, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(44, -4); g.lineTo(56, 0); g.lineTo(44, 4); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(-14, -12, 14, 7, -0.4, 0, 7); g.fill();
  g.fillStyle = "#5aa03a"; g.beginPath(); g.ellipse(-40, -20, 16, 8, 0.6, 0, 7); g.fill(); g.stroke(); g.restore(); };
/** an instant camera held up (Polaroid-style, unbranded) */
export const instantCam = (p: Pen, hand: "l" | "r" = "r") => { const g = p.g, [x, y] = HANDS[hand]; g.save(); g.translate(x, y - 50);
  g.fillStyle = "#2a2a30"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-58, -40, 116, 80, 12); g.fill(); g.stroke();
  g.fillStyle = "#e8e8ea"; g.fillRect(-58, 18, 116, 22); g.strokeRect(-58, 18, 116, 22);
  g.fillStyle = "#6a7a8a"; g.beginPath(); g.arc(0, -6, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1c1c22"; g.beginPath(); g.arc(0, -6, 12, 0, 7); g.fill();
  for (const [c, i] of [["#e2453c", 0], ["#f2c230", 1], ["#3fae6a", 2], ["#3b7dd8", 3]] as [string, number][]) { g.fillStyle = c; g.fillRect(-50 + i * 10, -34, 10, 6); }
  g.fillStyle = "#fffbe0"; g.fillRect(28, -32, 22, 14); g.restore(); };
/** the instant photo: white border, a blurry shot of the ceiling (no face!) */
export const photoCard = (p: Pen, hand: "l" | "r" = "r") => { const g = p.g, [x, y] = HANDS[hand]; g.save(); g.translate(x, y - 70); g.rotate(-0.08);
  g.fillStyle = "#fbfbf6"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(-60, -70, 120, 140); g.strokeRect(-60, -70, 120, 140);
  const gr = g.createLinearGradient(0, -58, 0, 42); gr.addColorStop(0, "#f4ecd8"); gr.addColorStop(1, "#d9cfb8"); g.fillStyle = gr; g.fillRect(-50, -58, 100, 100);
  g.fillStyle = "rgba(255,255,240,0.9)"; g.beginPath(); g.ellipse(4, -14, 26, 10, 0, 0, 7); g.fill(); g.restore(); };
export const moneyBag = (p: Pen) => { const g = p.g, [x, y] = HANDS.l; g.save(); g.translate(x, y + 30); g.fillStyle = "#c9b48a"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-20, -60); g.quadraticCurveTo(-70, 0, -50, 50); g.quadraticCurveTo(0, 70, 50, 50); g.quadraticCurveTo(70, 0, 20, -60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3a7a3a"; g.font = "900 54px Arial"; g.textAlign = "center"; g.fillText("$", 0, 30); g.restore(); };
export const glasses = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = "rgba(220,240,255,0.25)"; for (const x of [262, 338]) { g.beginPath(); g.roundRect(x - 28, 280, 56, 40, 10); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(290, 298); g.lineTo(310, 298); g.stroke(); g.restore(); };
export const newspaper = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x - 60, y - 30); g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-90, -100, 180, 210); g.strokeRect(-90, -100, 180, 210);
  g.fillStyle = INK; g.font = "900 22px Georgia, serif"; g.textAlign = "center"; g.fillText("THE DAILY", 0, -72);
  g.fillStyle = "#8d5a3b"; g.beginPath(); g.arc(0, -10, 34, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-11, -16, 4, 0, 7); g.arc(11, -16, 4, 0, 7); g.fill(); g.beginPath(); g.arc(0, -4, 14, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = "#8a8070"; for (let k = 0; k < 4; k++) g.fillRect(-80, 40 + k * 12, 160, 5); g.restore(); };
export const bulb = (p: Pen) => { const g = p.g; g.save(); g.translate(300, 120); g.fillStyle = "#fff27a"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#b0b4bc"; g.fillRect(-18, 36, 36, 24); g.strokeRect(-18, 36, 36, 24); g.strokeStyle = "#f2c230"; g.lineWidth = 6; for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + (k - 3.5) * 0.35; g.beginPath(); g.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); g.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); g.stroke(); } g.restore(); };

/** CCTV picture of Wheeler grinning: shown on the news screen and the police TV */
export const cctvTex = () => ctex("juice_cctv", 640, 480, (g, r) => {
  g.fillStyle = "#3a4440"; g.fillRect(0, 0, 640, 480);
  g.fillStyle = "#56605a"; g.fillRect(0, 300, 640, 180); g.fillStyle = "#2c3430"; g.fillRect(40, 180, 120, 200);
  // Wheeler: big round head, big grin, shiny lemon face
  g.fillStyle = "#5d6b7a"; g.beginPath(); g.ellipse(330, 520, 210, 190, 0, 0, 7); g.fill();
  g.fillStyle = "#9a6a48"; g.beginPath(); g.arc(330, 240, 130, 0, 7); g.fill(); g.strokeStyle = "#141414"; g.lineWidth = 9; g.stroke();
  g.fillStyle = "#1c1410"; g.beginPath(); g.arc(330, 190, 132, Math.PI * 1.08, Math.PI * 1.92); g.fill();
  g.fillStyle = "#141414"; g.beginPath(); g.arc(285, 225, 12, 0, 7); g.arc(375, 225, 12, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(255, 285); g.quadraticCurveTo(330, 370, 405, 285); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(275, 170, 34, 16, -0.5, 0, 7); g.fill();
  // grade it like a security camera: green-grey, scanlines, noise, timestamp
  g.fillStyle = "rgba(120,160,130,0.28)"; g.fillRect(0, 0, 640, 480);
  for (let y = 0; y < 480; y += 4) { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, y, 640, 1.5); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.08})`; g.fillRect(r() * 640, r() * 480, 2, 2); }
  g.fillStyle = "#ffffff"; g.font = "700 26px monospace"; g.fillText("CAM 2      10:42:07", 24, 448);
  g.fillStyle = "#e2453c"; g.beginPath(); g.arc(560, 40, 11, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.fillText("REC", 578, 49);
});
/** the famous curve, hand-drawn on the lecture screen */
export const curveTex = () => ctex("juice_curve", 800, 500, (g) => {
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 800, 500);
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(90, 40); g.lineTo(90, 430); g.lineTo(760, 430); g.stroke();
  g.strokeStyle = "#e2453c"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(100, 420); g.bezierCurveTo(140, 40, 220, 60, 300, 330); g.bezierCurveTo(360, 420, 560, 300, 740, 140); g.stroke();
  g.fillStyle = "#ffe03a"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(198, 96, 34, 24, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = "700 30px Arial"; g.textAlign = "center"; g.save(); g.translate(50, 240); g.rotate(-Math.PI / 2); g.fillText("CONFIDENCE", 0, 0); g.restore(); g.fillText("KNOWLEDGE", 425, 480);
});

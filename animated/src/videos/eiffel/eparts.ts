// Cast and hand props for "The Man Who Sold the Eiffel Tower (Twice)" (Paris, 1925).
import { Pen, Outfit, HANDS } from "../bridge/toon";
export { CITIZEN, POLICE } from "../mona/mparts";

const INK = "#1c1c22";
export const LUSTIG: Outfit = { jacket: "#1e1f2a", pants: "#1e1f2a", boots: "#0e0e10", hat: "tophat", moustache: "#2a1a10", skin: "#f0c8a0", buttons: "#d9b44a", build: "adult" };
export const POISSON: Outfit = { jacket: "#7a5a3a", pants: "#5a4430", boots: "#2b2219", hat: "cap", cap: "#5a4a36", moustache: "#4a3020", skin: "#e8b48e", buttons: "#c9a86a", build: "stout" };
export const WIFE: Outfit = { jacket: "#6a2e46", pants: "#6a2e46", dress: "#6a2e46", boots: "#2b2219", hat: "bonnet", cap: "#d9c8a0", hair: "#5a3a22", skin: "#f2c9a6", build: "adult" };
export const OFFICIAL = (i: number): Outfit => ({ jacket: ["#2a2a34", "#3a3446", "#2f3a4a"][i % 3], pants: "#24242c", boots: "#111111", hat: "tophat", moustache: i % 2 ? "#6a6a6a" : "#3a2418", skin: ["#f0c8a0", "#e8bf9c", "#d6a47e"][i % 3], buttons: "#d9b44a", build: i % 2 ? "stout" : "adult" });

/** Lustig's gold monocle on the right eye */
export const monocle = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = "#d9a520"; g.lineWidth = 7; g.beginPath(); g.arc(338, 298, 30, 0, 7); g.stroke();
  g.fillStyle = "rgba(220,240,255,0.25)"; g.fill(); g.lineWidth = 3; g.beginPath(); g.moveTo(366, 310); g.quadraticCurveTo(390, 380, 360, 450); g.stroke(); g.restore(); };
/** the morning paper with a sketch of the tower on the front */
export const paperTower = (p: Pen) => {
  const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x - 70, y - 120); g.rotate(-0.06); g.fillStyle = "#f2ecd8"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-90, -100, 180, 210); g.strokeRect(-90, -100, 180, 210);
  g.fillStyle = INK; g.font = "900 24px Georgia, serif"; g.textAlign = "center"; g.fillText("LE MATIN", 0, -72);
  g.strokeStyle = "#5a4a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(-34, 60); g.lineTo(0, -50); g.lineTo(34, 60); g.moveTo(-24, 30); g.lineTo(24, 30); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke();
  g.fillStyle = "#8a8070"; for (let k = 0; k < 4; k++) g.fillRect(-80, 70 + k * 9, 160, 4); g.restore();
};
export const stamp = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.fillStyle = "#6a3a22"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 50, 16, 26, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#3a3a44"; g.fillRect(x - 26, y - 28, 52, 18); g.strokeRect(x - 26, y - 28, 52, 18); g.restore(); };
export const letters = (p: Pen) => { const g = p.g, [x, y] = HANDS.l; g.save(); for (let k = 0; k < 3; k++) { g.save(); g.translate(x + k * 6, y - 40 - k * 6); g.rotate(-0.1 + k * 0.08);
  g.fillStyle = "#fbf6e6"; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(-40, -52, 80, 104); g.strokeRect(-40, -52, 80, 104); g.fillStyle = "#c83a2e"; g.beginPath(); g.arc(22, 34, 11, 0, 7); g.fill(); g.restore(); } g.restore(); };
export const envelope = (p: Pen, hand: "l" | "r" = "r") => { const g = p.g, [x, y] = HANDS[hand]; g.save(); g.translate(x, y - 30); g.rotate(-0.15); g.fillStyle = "#e8dcc0"; g.strokeStyle = INK; g.lineWidth = 5;
  g.fillRect(-46, -30, 92, 60); g.strokeRect(-46, -30, 92, 60); g.beginPath(); g.moveTo(-46, -30); g.lineTo(0, 4); g.lineTo(46, -30); g.stroke(); g.fillStyle = "#3fae6a"; g.fillRect(-30, -40, 50, 14); g.restore(); };
export const cashFan = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); for (let k = -2; k <= 2; k++) { g.save(); g.translate(x, y - 20); g.rotate(k * 0.22);
  g.fillStyle = "#9cc98a"; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(-18, -86, 36, 80); g.strokeRect(-18, -86, 36, 80); g.strokeStyle = "#4a7a3a"; g.lineWidth = 3; g.strokeRect(-11, -78, 22, 64); g.restore(); } g.restore(); };
export const clipboard = (p: Pen) => { const g = p.g, [x, y] = HANDS.l; g.save(); g.fillStyle = "#a07848"; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 40, y - 70, 80, 104); g.strokeRect(x - 40, y - 70, 80, 104);
  g.fillStyle = "#fffbe8"; g.fillRect(x - 32, y - 58, 64, 86); g.fillStyle = "#9aa0a8"; g.fillRect(x - 14, y - 76, 28, 12); g.restore(); };
export const blush = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "rgba(235,60,60,0.45)"; for (const x of [238, 362]) { g.beginPath(); g.ellipse(x, 345, 34, 20, 0, 0, 7); g.fill(); } g.restore(); };
export const sparkleEyes = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#ffffff"; for (const x of [266, 334]) { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r2 = k % 2 ? 6 : 15; g.lineTo(x + Math.cos(a) * r2, 290 + Math.sin(a) * r2); } g.closePath(); g.fill(); } g.restore(); };

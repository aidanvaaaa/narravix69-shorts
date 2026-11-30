// "The Lamp Returner" cast: store staff in red vests with name tags, the lamp man, and the overlays drawn into their cards.
// Card design canvas is 600 x 1000 (soles at y 975). Adult head centre ~ (300, 309), torso centre ~ (300, 514).
import { Pen, Outfit, INK, mix } from "../bridge/toon";
import { ctex } from "../bridge/paint";

const VEST = "#c8322e";
export const LAMP_MAN: Outfit = { jacket: "#8a7a5e", pants: "#4a4f5a", boots: "#3a2a20", hat: "hair", hair: "#6a6a6a", skin: "#f0c8a4", moustache: "#6a6a6a", buttons: "#d9d0c0" };
export const KYLE: Outfit = { jacket: VEST, pants: "#2b2f3a", boots: "#f4f1ea", hat: "hair", hair: "#a8642c", skin: "#f5d2b0" };
export const BRENDA: Outfit = { jacket: VEST, pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#3a2216", skin: "#c99067" };
export const MANAGER: Outfit = { jacket: VEST, pants: "#3d4440", boots: "#2b2b33", hat: null, skin: "#e8bf9c", build: "stout", moustache: "#3a2a20" };
export const DANA: Outfit = { jacket: VEST, pants: "#2b2f3a", boots: "#2b2b33", hat: "hair", hair: "#1c1410", skin: "#d6a47e" };
export const JERRY: Outfit = { jacket: "#2b5fb3", pants: "#2b2f3a", boots: "#2b2b33", hat: null, skin: "#f0c8a0", build: "adult", buttons: "#f4f1ea" };
/** Jerry's tinfoil hat: a crinkled silver cone with a tiny antenna */
export const tinfoil = (p: Pen) => {
  const g = p.g; g.save();
  const gr = g.createLinearGradient(200, 0, 400, 0); gr.addColorStop(0, "#9aa3ad"); gr.addColorStop(0.35, "#eef2f6"); gr.addColorStop(0.55, "#b9c2cb"); gr.addColorStop(0.8, "#f4f7fa"); gr.addColorStop(1, "#8e97a1");
  g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = "round";
  g.beginPath(); g.moveTo(186, 222); g.lineTo(214, 196); g.lineTo(236, 210); g.lineTo(262, 120); g.lineTo(286, 60); g.lineTo(300, 34); g.lineTo(318, 64); g.lineTo(338, 118); g.lineTo(364, 206); g.lineTo(388, 194); g.lineTo(414, 224); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(60,70,80,0.55)"; g.lineWidth = 3;
  for (const [x0, y0, x1, y1] of [[250, 200, 280, 140], [300, 70, 290, 150], [320, 120, 350, 190], [270, 175, 330, 160], [230, 214, 262, 190], [340, 210, 372, 200], [300, 110, 316, 92]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 36); g.lineTo(306, 2); g.stroke(); g.fillStyle = "#e2453c"; g.beginPath(); g.arc(306, 0, 9, 0, 7); g.fill(); g.stroke();
  g.restore();
};
export const DANA_BOSS: Outfit = { ...DANA, jacket: "#1f2a44", buttons: "#e8c45a" };
export const SHOPPER = (i: number): Outfit => ({
  jacket: ["#3b7dd8", "#3fae6a", "#f2c230", "#7b5ac9", "#f08a2c", "#2fb5b0"][i % 6], pants: ["#3b5b9a", "#2b2f3a", "#6b4a2e"][i % 3],
  boots: "#3a2a20", hat: i % 3 === 1 ? "cap" : "hair", cap: "#e2453c", hair: ["#1c1410", "#7a4a22", "#c9b27a", "#2a2a2a"][i % 4],
  skin: ["#f5c9a0", "#d6a47e", "#a8714c", "#ecd0b6"][i % 4], build: i % 4 === 2 ? "stout" : "adult",
});

/** round glasses over the eyes (front card) */
export const glasses = (p: Pen, hc = 309) => {
  p.ol = 0; const g = p.g; g.strokeStyle = INK; g.lineWidth = 6;
  for (const x of [269, 331]) { g.beginPath(); g.arc(x, hc, 22, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(291, hc - 2); g.lineTo(309, hc - 2); g.stroke(); p.ol = 12;
};
/** name tag on the vest (front card) */
export const nameTag = (p: Pen, name: string, col = "#ffffff", y = 468) => {
  const g = p.g; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.roundRect(326, y, 92, 38, 7); g.fill(); g.stroke();
  g.fillStyle = "#c8322e"; g.fillRect(326, y, 92, 9);
  g.fillStyle = INK; g.font = "900 20px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 372, y + 24);
};
/** curly hair puff (Brenda) drawn over the head top */
export const curls = (p: Pen, col: string, hc = 309) => {
  p.ol = 9; for (let k = 0; k < 9; k++) { const a = Math.PI * (0.95 + k * 0.14); p.ell(300 + Math.cos(a) * 112, hc - 20 + Math.sin(a) * 104, 34, 30, col); } p.ol = 12;
};
/** ponytail (Dana) */
export const ponytail = (p: Pen, col: string, hc = 309) => { p.ol = 9; p.ell(398, hc - 70, 34, 52, col, undefined, 0, 360, -25); p.ell(372, hc - 96, 16, 14, "#e2453c"); p.ol = 12; };
/** cardboard sign / money / heart effects */
export const drawCash = (p: Pen, n = 3) => {
  p.ol = 7; for (let k = 0; k < n; k++) { p.poly([[150 + k * 12, 400 - k * 20], [360 + k * 12, 380 - k * 20], [370 + k * 12, 480 - k * 20], [160 + k * 12, 500 - k * 20]], "#7fc47a"); p.ell(262 + k * 12, 440 - k * 20, 26, 22, "#a9dca3", 4); } p.ol = 12;
};
export const drawHeart = (p: Pen) => { p.ol = 10; p.poly([[256, 230], [120, 120], [130, 50], [200, 40], [256, 90], [312, 40], [382, 50], [392, 120]], "#ff5a8a"); p.ol = 12; };
export const drawText = (p: Pen, txt: string, col = "#ffffff", rot = -0.06, size = 100) => {
  const g = p.g; g.save(); g.translate(256, 135); g.rotate(rot);
  g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const mw = g.measureText(txt).width; if (mw > 440) { size = Math.floor(size * 440 / mw); g.font = `900 ${size}px Arial Black, Arial`; }
  g.lineWidth = Math.max(12, Math.round(size * 0.22)); g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
};
export const drawSpeech = (p: Pen, txt: string, size = 54) => {
  const g = p.g; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(256, 110, 236, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(170, 185); g.lineTo(140, 250); g.lineTo(225, 195); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
  const ls = txt.split("\n"); ls.forEach((l, i) => g.fillText(l, 256, 112 + (i - (ls.length - 1) / 2) * size * 1.08));
};
export const drawSweat = (p: Pen) => { p.ol = 6; p.poly([[64, 10], [100, 70], [64, 110], [28, 70]], "#bfe6ff"); p.ol = 12; };
export const drawSparkle = (p: Pen) => {
  const g = p.g; g.fillStyle = "#fff6c8"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 22 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
};

// ---------- painted textures for the store ----------
export const signTex = (key: string, lines: [string, number, string?][], bg = "#ffffff", fg = "#1c1c22", border = "#c8322e", w = 512, h = 256) => ctex(key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  const tot = lines.reduce((s, l) => s + l[1] * 1.1, 0); let y = h / 2 - tot / 2;
  for (const [t, sz, c] of lines) { g.fillStyle = c ?? fg; g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "top"; g.fillText(t, w / 2, y); y += sz * 1.1; }
});
export const boardTex = (week: number) => ctex("lp_board" + week, 768, 512, (g) => { // the staff betting pool whiteboard
  g.fillStyle = "#f7f7f2"; g.fillRect(0, 0, 768, 512); g.strokeStyle = "#9aa0a8"; g.lineWidth = 18; g.strokeRect(9, 9, 750, 494);
  g.fillStyle = "#2b5fb3"; g.font = "900 54px Comic Sans MS, Arial"; g.textAlign = "center"; g.fillText("LAMP GUY POOL", 384, 80);
  g.font = "bold 40px Comic Sans MS, Arial"; g.textAlign = "left";
  const rows: [string, string, string][] = [["KYLE", "CRAZY", "$20"], ["BRENDA", "IN LOVE W/ ME", "$20"], ["MANAGER", "...", "$5"], ["JERRY", "ALIEN", "$1"]];
  rows.forEach(([n, g2, m], i) => { g.fillStyle = "#c8322e"; g.fillText(n, 50, 160 + i * 80); g.fillStyle = "#1c1c22"; g.fillText(g2, 280, 160 + i * 80); g.fillStyle = "#2f8a4a"; g.fillText(m, 640, 160 + i * 80); });
  g.strokeStyle = "#1c1c22"; g.lineWidth = 4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(40 + k * 22, 470); g.lineTo(40 + k * 22, 500); g.stroke(); }
  g.fillStyle = "#1c1c22"; g.font = "bold 30px Comic Sans MS, Arial"; g.fillText("WEEK " + week, 560, 495);
});
export const calendarTex = (word: string, num: string) => ctex("lp_cal" + word + num, 256, 320, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#c8322e"; g.fillRect(0, 0, 256, 80);
  g.fillStyle = "#ffffff"; g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 128, 42);
  g.fillStyle = "#1c1c22"; g.font = "900 150px Arial Black, Arial"; g.fillText(num, 128, 205);
  g.strokeStyle = "#1c1c22"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 314);
});
export const posterTex = (name: string) => ctex("lp_poster" + name, 256, 320, (g) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#1c1c22"; g.font = "900 26px Arial Black, Arial"; g.textAlign = "center";
  g.fillText("EMPLOYEE", 128, 40); g.fillText("OF THE MONTH", 128, 70);
  g.fillStyle = "#ffffff"; g.fillRect(48, 90, 160, 160); g.strokeStyle = "#1c1c22"; g.lineWidth = 6; g.strokeRect(48, 90, 160, 160);
  g.fillStyle = "#f5d2b0"; g.beginPath(); g.ellipse(128, 170, 52, 50, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#1c1c22"; g.fillRect(104, 160, 10, 6); g.fillRect(142, 160, 10, 6); g.fillRect(116, 192, 24, 5);
  g.fillStyle = "#a8642c"; g.beginPath(); g.ellipse(128, 132, 54, 22, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#1c1c22"; g.font = "900 34px Arial Black, Arial"; g.fillText(name, 128, 295);
});
export const productTex = (k: number) => ctex("lp_prod" + k, 256, 256, (g) => { // a row of colourful boxes for the shelves
  const cols = ["#e2453c", "#3b7dd8", "#f2c230", "#3fae6a", "#e87ab0", "#7b5ac9", "#f08a2c", "#2fb5b0", "#ffffff"];
  for (let i = 0; i < 4; i++) {
    const c = cols[(k * 3 + i * 2) % cols.length], x = i * 64;
    g.fillStyle = c; g.fillRect(x + 2, 40, 60, 216); g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(x + 10, 90, 44, 40);
    g.fillStyle = mix(c, "#000000", 0.35); g.fillRect(x + 10, 150, 44, 10); g.fillRect(x + 10, 168, 30, 8);
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; g.strokeRect(x + 2, 40, 60, 216);
  }
  g.fillStyle = "#e8e2d6"; g.fillRect(0, 0, 256, 40); g.fillStyle = "#c8322e"; g.font = "900 22px Arial"; g.textAlign = "center"; g.fillText(["$9.99", "$4.50", "$19.99", "$2.99"][k % 4], 128, 28);
});
export const floorTex = () => ctex("lp_floor", 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    g.fillStyle = (i + j) % 2 ? "#e9e4da" : "#d9d2c4"; g.fillRect(i * 64, j * 64, 64, 64);
    g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; g.fillRect(i * 64 + r() * 40, j * 64 + r() * 40, 18, 10);
  }
  g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});
export const wallTex = (top: string, bot: string) => ctex("lp_wall" + top + bot, 512, 512, (g, r) => {
  g.fillStyle = top; g.fillRect(0, 0, 512, 512); g.fillStyle = bot; g.fillRect(0, 330, 512, 182);
  g.fillStyle = "#ffffff"; g.fillRect(0, 316, 512, 14); g.fillStyle = "rgba(0,0,0,0.1)"; g.fillRect(0, 328, 512, 4);
  for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(0,0,0,${0.015 + r() * 0.02})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 60, 3); }
});
export const asphaltTex = () => ctex("lp_asphalt", 512, 512, (g, r) => {
  g.fillStyle = "#4a4d55"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.fillStyle = "#f2efe6"; for (let k = 0; k < 4; k++) g.fillRect(k * 128 + 2, 0, 8, 300);
});

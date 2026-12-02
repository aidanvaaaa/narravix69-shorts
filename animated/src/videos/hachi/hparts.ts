// Cast + painted props for "The Dog Who Waited" (Hachiko, Shibuya 1925-1935).
import { Pen, Outfit, HANDS } from "../bridge/toon";
import { ctex } from "../bridge/paint";

const INK = "#1c1c22";
export type Coat = { back: string; belly: string; mask: string; bronze?: boolean };
export const AKITA: Coat = { back: "#d0803e", belly: "#fbf3e6", mask: "#fbf3e6" };
export const AKITA_OLD: Coat = { back: "#b89a7e", belly: "#ece6dc", mask: "#ece6dc" };
export const BRONZE: Coat = { back: "#8a6430", belly: "#a87c3e", mask: "#9a7036", bronze: true };
const shade = (hex: string, k: number) => { if (hex.startsWith("rgb")) return hex; const n = parseInt(hex.slice(1), 16); const h = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${h((n >> 16) & 255)}${h((n >> 8) & 255)}${h(n & 255)}`; };

/** Hachiko, an Akita in profile facing right on a 640 x 480 card.
 *  pose: "stand" | "walk" (ph = step phase) | "sit" | "lie" | "jump" (front paws up); mood: "happy" | "alert" | "sad" | "sleep";
 *  old = grey muzzle + slower; wag = tail swing (radians); look = head tilt (radians, + = up) */
export type Weather = { snow?: number; wet?: number; sweat?: number };
export const drawAkita = (p: Pen, c0: Coat, pose: "stand" | "walk" | "sit" | "lie" | "jump", ph: number, mood: "happy" | "alert" | "sad" | "sleep", old = false, wag = 0, look = 0, w: Weather = {}) => {
  const wet = w.wet ?? 0, c: Coat = wet > 0 && !c0.bronze ? { ...c0, back: shade(c0.back, 1 - 0.32 * wet), belly: shade(c0.belly, 1 - 0.22 * wet), mask: shade(c0.mask, 1 - 0.22 * wet) } : c0;
  const g = p.g, s = Math.sin(ph * Math.PI * 2), walk = pose === "walk";
  const ink = c.bronze ? "#3a2810" : INK, dark = shade(c.back, 0.78);
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = ink; g.lineWidth = 9;
  const leg = (x: number, y: number, a: number, col: string, len = 112) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.roundRect(-17, 0, 34, len, 15); g.fill(); g.stroke();
    g.fillStyle = c.belly; g.beginPath(); g.ellipse(5, len - 2, 24, 13, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const tail = (x: number, y: number) => { // the Akita's thick tail curled up over the back
    g.save(); g.translate(x, y); g.rotate(wag); g.fillStyle = c.back; g.beginPath(); g.moveTo(-10, 20); g.bezierCurveTo(-70, -10, -40, -110, 30, -90); g.bezierCurveTo(70, -80, 60, -30, 20, -36);
    g.bezierCurveTo(0, -40, -10, -10, 18, 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(-22, -50, 16, 26, -0.4, 0, 7); g.fill(); g.restore(); };
  const head = (hx: number, hy: number, a = 0) => {
    g.save(); g.translate(hx, hy); g.rotate(-look + a);
    g.fillStyle = c.back; g.beginPath(); g.ellipse(-36, 44, 58, 62, -0.5, 0, 7); g.fill();                 // thick neck ruff
    g.beginPath(); g.ellipse(0, 0, 78, 68, 0, 0, 7); g.fill(); g.stroke();
    for (const [ex, er] of [[-42, -0.18], [6, 0.18]] as [number, number][]) { g.save(); g.translate(ex, -52); g.rotate(er + (mood === "sad" ? 0.35 : 0)); g.fillStyle = c.back; g.beginPath(); g.moveTo(-24, 12); g.quadraticCurveTo(-6, -44, 0, -46); g.quadraticCurveTo(6, -44, 24, 12); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = c.bronze ? c.mask : "#f0b8a8"; g.beginPath(); g.moveTo(-10, 6); g.lineTo(0, -26); g.lineTo(10, 6); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = c.mask; g.beginPath(); g.ellipse(26, 18, 56, 44, 0.1, 0, 7); g.fill();                          // white urajiro
    g.fillStyle = old && !c.bronze ? "#e6e6e6" : c.belly; g.beginPath(); g.ellipse(64, 24, 46, 30, 0.08, 0, 7); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.ellipse(104, 14, 15, 12, 0, 0, 7); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(100, 38); g.quadraticCurveTo(70, 52, 44, 38); g.stroke();
    if (mood === "happy" && !c.bronze) { g.fillStyle = "#ef6f8a"; g.beginPath(); g.ellipse(62, 58, 13, 21, 0.2, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
    if (c.bronze || mood === "sleep") { g.lineWidth = 6; g.beginPath(); g.arc(22, -8, 11, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); }
    else {
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(22, -10, 15, 15, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = "#3a2414"; g.beginPath(); g.arc(26, -9, 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(29, -13, 3, 0, 7); g.fill();
      g.lineWidth = 7; g.beginPath(); if (mood === "sad") { g.moveTo(6, -22); g.lineTo(40, -32); } else { g.moveTo(6, -32); g.quadraticCurveTo(22, -40, 40, -32); } g.stroke();
      if (mood === "sad") { g.fillStyle = "rgba(122,192,255,0.95)"; g.beginPath(); g.ellipse(28, 14, 5, 10, 0, 0, 7); g.fill(); } }
    g.restore(); };
  if (pose === "sit") {
    leg(400, 250, -0.02, dark, 120);                                                        // far front leg
    g.fillStyle = c.back; g.beginPath(); g.ellipse(270, 300, 100, 80, 0, 0, 7); g.fill(); g.stroke(); // haunch
    tail(200, 250);
    g.save(); g.translate(350, 230); g.rotate(-0.85); g.fillStyle = c.back; g.beginPath(); g.ellipse(0, 0, 130, 70, 0, 0, 7); g.fill(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(10, 40, 110, 30, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(0, 0, 130, 70, 0, 0, 7); g.stroke(); g.restore();
    g.fillStyle = dark; g.beginPath(); g.ellipse(250, 366, 70, 22, 0, 0, 7); g.fill(); g.stroke();   // hind paw
    leg(430, 250, 0.03, c.back, 122);
    head(470, 112 + Math.sin(ph * Math.PI * 2) * 2);
  } else if (pose === "lie") {
    g.fillStyle = dark; g.beginPath(); g.ellipse(470, 392, 70, 20, 0, 0, 7); g.fill(); g.stroke();
    tail(170, 340);
    g.fillStyle = c.back; g.beginPath(); g.ellipse(310, 340, 170, 62, 0, 0, 7); g.fill(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(320, 370, 150, 26, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(310, 340, 170, 62, 0, 0, 7); g.stroke();
    g.fillStyle = c.back; g.beginPath(); g.ellipse(500, 396, 80, 22, 0, 0, 7); g.fill(); g.stroke();
    head(500, 330, 0.25);
  } else if (pose === "jump") {
    leg(250, 300, 0.05, dark); tail(170, 240);
    g.save(); g.translate(330, 230); g.rotate(-0.7); g.fillStyle = c.back; g.beginPath(); g.ellipse(0, 0, 150, 68, 0, 0, 7); g.fill(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(10, 36, 130, 30, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(0, 0, 150, 68, 0, 0, 7); g.stroke(); g.restore();
    leg(270, 300, -0.05, c.back); leg(420, 150, -1.9, dark, 100); leg(440, 160, -2.2, c.back, 104);
    head(470, 60);
  } else {
    const bob = walk ? Math.abs(s) * (old ? 6 : 10) : 0, amp = old ? 0.3 : 0.5;
    leg(220, 290 - bob, walk ? -amp * s : 0.05, dark); leg(420, 290 - bob, walk ? amp * s : -0.05, dark);
    tail(190, 220 - bob);
    g.save(); g.translate(320, 240 - bob); g.fillStyle = c.back; g.beginPath(); g.ellipse(0, 0, 160, 74, 0, 0, 7); g.fill(); g.fillStyle = c.belly; g.beginPath(); g.ellipse(10, 40, 140, 32, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(0, 0, 160, 74, 0, 0, 7); g.stroke(); g.restore();
    leg(250, 290 - bob, walk ? amp * s : -0.05, c.back); leg(450, 290 - bob, walk ? -amp * s : 0.05, c.back);
    head(500, 160 - bob + (old ? 14 : 0), old ? 0.12 : 0);
  }
  // weather: snow piling on the head/back/ears, rain soaking (drips + streaks), summer sweat drops
  const hxy: [number, number] = pose === "sit" ? [470, 112] : pose === "lie" ? [500, 330] : pose === "jump" ? [470, 60] : [500, 160];
  if ((w.snow ?? 0) > 0) { const k = w.snow!; g.fillStyle = "#ffffff"; g.strokeStyle = "rgba(150,170,200,0.9)"; g.lineWidth = 4;
    const cap = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx * (0.4 + 0.6 * k), ry * (0.4 + 0.6 * k), 0, Math.PI, 0); g.fill(); g.stroke(); };
    cap(hxy[0] - 4, hxy[1] - 56, 62, 26); cap(hxy[0] - 46, hxy[1] - 92, 18, 10); cap(hxy[0] + 8, hxy[1] - 92, 18, 10);
    if (pose === "sit") { cap(330, 150, 60, 22); cap(270, 230, 90, 24); cap(250, 352, 70, 14); } else if (pose === "lie") { cap(310, 286, 150, 26); } else { cap(320, 172, 150, 28); }
    for (let k2 = 0; k2 < Math.round(26 * k); k2++) { g.beginPath(); g.arc(180 + ((k2 * 97) % 380), 150 + ((k2 * 61) % 220), 5, 0, 7); g.fill(); } }
  if (wet > 0) { g.strokeStyle = `rgba(200,225,255,${0.75 * wet})`; g.lineWidth = 4;
    for (let k2 = 0; k2 < 26; k2++) { const x = 190 + ((k2 * 83) % 360), y = 120 + ((k2 * 47) % 220); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 26); g.stroke(); }
    g.fillStyle = `rgba(200,225,255,${0.9 * wet})`; for (let k2 = 0; k2 < 8; k2++) { const x = 220 + ((k2 * 59) % 300), y = 330 + ((k2 * 31) % 60) + ((ph * 200 + k2 * 40) % 40); g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(hxy[0] + 70, hxy[1] + 62 + ((ph * 160) % 30), 5, 9, 0, 0, 7); g.fill(); }
  if ((w.sweat ?? 0) > 0) { g.fillStyle = "#bfe6ff"; g.strokeStyle = "#2a6ab0"; g.lineWidth = 4;
    for (const [dx, dy] of [[-30, -70], [40, -78], [-60, -30]] as [number, number][]) { const yy = hxy[1] + dy + ((ph * 90 + dx) % 24); g.beginPath(); g.moveTo(hxy[0] + dx, yy - 16); g.quadraticCurveTo(hxy[0] + dx + 12, yy + 4, hxy[0] + dx, yy + 8); g.quadraticCurveTo(hxy[0] + dx - 12, yy + 4, hxy[0] + dx, yy - 16); g.fill(); g.stroke(); } }
  if (c.bronze) { g.globalCompositeOperation = "source-atop"; const gr = g.createLinearGradient(0, 0, 640, 480); gr.addColorStop(0, "rgba(255,230,160,0.35)"); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(40,30,10,0.3)"); g.fillStyle = gr; g.fillRect(0, 0, 640, 480); g.globalCompositeOperation = "source-over"; }
  g.restore();
};

const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"];
/** Professor Hidesaburo Ueno: dark three-piece suit, grey hair, moustache, round glasses */
export const UENO: Outfit = { jacket: "#2a2a32", pants: "#2a2a32", boots: "#151515", hat: "hair", hair: "#8a8a8a", moustache: "#3a3030", skin: "#efc8a2", buttons: "#c9ccd2", build: "adult" };
export const UENO_BRONZE: Outfit = { jacket: "#7a5628", pants: "#6e4c22", boots: "#5a3e1c", hat: "hair", hair: "#6a4a20", moustache: "#5a3e1c", skin: "#a87c3e", buttons: "#c8a050", build: "adult" };
export const WORKER: Outfit = { jacket: "#1e2a4a", pants: "#1e2a4a", boots: "#111", hat: "cap", cap: "#141c34", skin: "#e8bf9c", buttons: "#d9b44a", moustache: "#2a2020", build: "stout" };
export const STUDENT = (i: number): Outfit => ({ jacket: "#1c1c24", pants: "#1c1c24", boots: "#111", hat: "cap", cap: "#121218", skin: SK[i % 5], buttons: "#d9b44a", build: "kid" });
export const COMMUTER = (i: number): Outfit => ({ jacket: ["#4a3a2e", "#2e3440", "#5a4a3a", "#3a4a3a", "#6a5a48", "#2a2a30", "#7a5a5a"][i % 7], pants: ["#2a2a30", "#3a3a40", "#4a3e32"][i % 3], boots: "#1a1a1a",
  hat: i % 3 === 0 ? "tophat" : i % 3 === 1 ? "cap" : i % 5 === 2 ? "bonnet" : "hair", cap: ["#3a3028", "#2a2a2a", "#5a4a38"][i % 3], hair: ["#1c1410", "#2a1c14", "#3a2a1c"][i % 3], skin: SK[i % 5], moustache: i % 4 === 1 ? "#2a2020" : undefined, build: i % 5 === 3 ? "stout" : "adult" });
export const glasses = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(258, 300, 26, 0, 7); g.arc(342, 300, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(284, 298); g.lineTo(316, 298); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(250, 292, 8, 0, 7); g.arc(334, 292, 8, 0, 7); g.fill(); g.restore(); };
export const book = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x - 50, y - 60); g.fillStyle = "#6a2a22"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(-60, -40, 120, 80); g.strokeRect(-60, -40, 120, 80); g.fillStyle = "#f4ecd8"; g.fillRect(-54, -34, 108, 68); g.fillStyle = "#8a8070"; for (let k = 0; k < 4; k++) { g.fillRect(-46, -24 + k * 14, 40, 4); g.fillRect(6, -24 + k * 14, 40, 4); } g.restore(); };
export const broom = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.strokeStyle = "#7a5636"; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 30, y - 120); g.lineTo(x + 60, y + 200); g.stroke(); g.fillStyle = "#c8a050"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 30, y + 190); g.lineTo(x + 110, y + 170); g.lineTo(x + 120, y + 260); g.lineTo(x + 30, y + 270); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const chalk = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(x + 10, y - 40, 14, 40); g.strokeRect(x + 10, y - 40, 14, 40); g.restore(); };
export const paper = (p: Pen) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.translate(x - 70, y - 70); g.rotate(-0.08); g.fillStyle = "#eee6d2"; g.strokeStyle = INK; g.lineWidth = 6; g.fillRect(-90, -70, 180, 140); g.strokeRect(-90, -70, 180, 140);
  g.fillStyle = INK; g.fillRect(-76, -58, 152, 14); g.fillStyle = "#8a8070"; for (let k = 0; k < 6; k++) g.fillRect(-76, -34 + k * 14, k % 2 ? 70 : 152, 5); g.fillStyle = "#b0805a"; g.fillRect(6, -30, 70, 50); g.restore(); };
export const tear = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "rgba(122,192,255,0.95)"; g.strokeStyle = "#2a5a9a"; g.lineWidth = 3; for (const x of [262, 338]) { g.beginPath(); g.ellipse(x, 340, 7, 13, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); };

/** the newspaper close-up (1932) */
export const newsTex = (dogDraw: (g: CanvasRenderingContext2D) => void) => ctex("hc_news", 1024, 1280, (g, r) => {
  g.fillStyle = "#eee4cc"; g.fillRect(0, 0, 1024, 1280); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(90,70,40,${r() * 0.07})`; g.fillRect(r() * 1024, r() * 1280, 3, 3); }
  g.fillStyle = "#1c1c22"; g.font = "900 96px Georgia, serif"; g.textAlign = "center"; g.fillText("TOKYO DAILY NEWS", 512, 120); g.fillRect(40, 140, 944, 8); g.font = "700 30px Georgia, serif"; g.fillText("OCTOBER 4, 1932", 512, 186); g.fillRect(40, 204, 944, 4);
  g.font = "900 78px Georgia, serif"; g.fillText("THE FAITHFUL DOG", 512, 300); g.fillText("WHO STILL WAITS", 512, 384);
  g.save(); g.translate(300, 430); g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 424, 330); g.strokeStyle = "#1c1c22"; g.lineWidth = 6; g.strokeRect(0, 0, 424, 330); g.translate(212 - 160, 40); g.scale(0.5, 0.5); dogDraw(g); g.restore();
  g.font = "italic 30px Georgia, serif"; g.fillText("Every evening at Shibuya Station...", 512, 810);
  g.fillStyle = "#6a6458"; for (let col = 0; col < 3; col++) for (let k = 0; k < 12; k++) g.fillRect(60 + col * 310, 860 + k * 30, k % 4 === 3 ? 160 : 280, 10);
});
export const signTex = () => ctex("hc_sign", 1024, 256, (g) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#2a2a30"; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 240);
  g.fillStyle = "#1c1c22"; g.font = "900 120px serif"; g.textAlign = "center"; g.fillText("渋谷", 300, 160); g.font = "900 84px Georgia, serif"; g.fillText("SHIBUYA", 700, 156); g.fillStyle = "#c83a2e"; g.fillRect(40, 196, 944, 14); });
export const plaqueTex = (txt: string, sub: string) => ctex("hc_plq_" + txt, 512, 256, (g) => { g.fillStyle = "#6a4a20"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#c8a050"; g.lineWidth = 12; g.strokeRect(12, 12, 488, 232);
  g.fillStyle = "#e8c878"; g.font = "900 64px Georgia, serif"; g.textAlign = "center"; g.fillText(txt, 256, 122); g.font = "700 30px Georgia, serif"; g.fillText(sub, 256, 186); });

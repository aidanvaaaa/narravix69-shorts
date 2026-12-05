// "Donnie Brasco": Brooklyn at night, 1976-81 (the street, the lounge with its back room, the social club), the FBI
// office.  Same rendering and character standard as Tulip Mania (lens pass, ink outlines, glow sprites).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pen, bodyFront, Expr, Outfit, setStyle, INK } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle } from "../lamp/ltoon";
import { skyDome, setSky } from "../ladder/lparts";
import { ctex } from "../bridge/paint";
import { hh } from "../tulip/tparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, placeOf, TOWN, OFFICE, INSIDE, DOF, endOf, clamp01, smooth } from "./bstory";
import { nycBuilding, barRoom, fbiOffice, street, cobraLamp, car, hydrant, phoneBooth, newsstand, trashCan, manhole, Store, stringLights, italyArch, tricolorAwning, cafeTable, subway, streetSign, manhattan, waterTower, laundryLine, fruitStand, planter, mailbox, parkingMeter, billboard } from "./bparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit" | "fall"; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; pose?: Pz; roll?: number; scale?: number; mirror?: boolean; noShadow?: boolean };

// ---------------- the cast (Brooklyn, 1976-81) ----------------
const DONNIE: Outfit = { jacket: "#3a3a46", pattern: "stripes", patternCol: "#5e5e70", lapels: true, shirt: "#e8dcc4", chain: true, pocket: "#c8302a", pants: "#2e2e38", boots: "#141014", hat: "hair", hair: "#141010", hairStyle: "pompadour", moustache: "#141010", stache: "walrus", brows: "bushy", browCol: "#141010", skin: "#e8c09a", build: "tall", menace: true, scars: ["eyeL", "cheekR"] };
const PISTONE: Outfit = { jacket: "#3a4048", lapels: true, shirt: "#f4f4f0", tie: "#2a2a5a", pants: "#3a4048", boots: "#141014", hat: "hair", hair: "#141010", moustache: "#141010", stache: "walrus", brows: "bushy", browCol: "#141010", skin: "#e8c09a", build: "tall" };
const LEFTY: Outfit = { jacket: "#7a6a4a", pattern: "plaid", patternCol: "#3a2a1a", lapels: true, shirt: "#f4ecd8", tie: "#5a2a1a", pants: "#4a3a2a", boots: "#2a1a10", hat: "fedora", cap: "#4a3a2a", glasses: "square", brows: "thin", browCol: "#6a6a6a", skin: "#e8c8a8", build: "lanky", menace: true, scars: ["brow"] };
const SONNY: Outfit = { jacket: "#16161a", lapels: true, shirt: "#e8e0d0", tie: "#8a1a2a", vest: "#26262c", chain: true, pocket: "#e8e0d0", pants: "#16161a", boots: "#0e0e10", hat: "hair", hair: "#0a0a0c", hairStyle: "pompadour", brows: "bushy", browCol: "#0a0a0c", skin: "#e0b48a", build: "round", menace: true, scars: ["eyeR", "cheekL"], wounds: ["cut"] };
/** the crew: New York Italian mobsters, 1970s: fedoras, pinstripes, tuxedos, vests, big bellies, thick moustaches, a monocle */
const WISE = (i: number): Outfit => { const k = i % 8;
  const suits = ["#1e2a4a", "#2a2a2e", "#5a4a3a", "#3a3a46", "#16161a", "#4a2a2a", "#2e3a2e", "#6a6a72"];
  const tux = k === 4;
  return { jacket: suits[k], pattern: tux ? undefined : k % 2 === 0 ? "stripes" : undefined, patternCol: "#8a8aa0", lapels: true, shirt: tux ? "#ffffff" : ["#f4f0e6", "#c8d8f0", "#f4e0c8", "#ffffff"][k % 4],
    tie: tux || k === 6 ? undefined : ["#8a1a2a", "#c8a040", "#2a4a8a", "#6a1a3a", "", "#1a1a1a", "", "#3a6a3a"][k], bowtie: tux ? "#0a0a0c" : k === 6 ? "#8a1a2a" : undefined, vest: k === 1 || k === 5 || k === 7 ? suits[k] : undefined, pocket: k % 3 === 0 ? "#f4f0e6" : k % 3 === 1 ? "#c8302a" : undefined,
    chain: k === 2 || k === 5, pants: suits[k], boots: "#0e0c0e", hat: k === 4 || k === 6 ? "hair" : "fedora", cap: ["#2a2a30", "#3a2a20", "#e8e0d0", "#5a4a3a", "", "#1a1a1e", "", "#4a4a52"][k] || "#2a2a30",
    hair: ["#141010", "#3a2414", "#6a6a6a", "#0a0a0c"][k % 4], hairStyle: k === 4 ? "pompadour" : k === 6 ? "bald" : undefined,
    moustache: k === 3 || k === 7 ? undefined : ["#141010", "#3a2414", "#6a6a6a", "", "#0a0a0c", "#3a2414", "#2a1a10", ""][k] || undefined, stache: (["walrus", "handlebar", "walrus", "pencil", "pencil", "handlebar", "walrus", "walrus"] as const)[k],
    beard: k === 5 ? "#3a2414" : undefined, beardStyle: "goatee", glasses: k === 1 ? "monocle" : k === 3 ? "shades" : k === 7 ? "shades" : undefined, brows: (["bushy", "thin", "uni", "bushy", "slit", "bushy", "uni", "thin"] as const)[k],
    skin: ["#e8c09a", "#e0b48a", "#f0c8a0", "#d8a878"][k % 4], build: (["round", "lanky", "big", "tiny", "tall", "round", "lanky", "big"] as const)[k], menace: true,
    scars: ([["eyeR"], ["cheekL"], [], ["cheekR", "lip"], ["eyeL"], ["brow"], ["eyeR", "cheekL"], ["lip"]] as Outfit["scars"][])[k],
    wounds: ([[], [], ["plaster", "blackL"], [], ["cut"], ["plasterCheek"], [], ["plaster"]] as Outfit["wounds"][])[k] }; };
const FBI = (i: number): Outfit => ({ jacket: "#2a2e38", lapels: true, shirt: "#f4f4f0", tie: ["#1a1a2a", "#5a1a1a"][i % 2], pants: "#2a2e38", boots: "#141014", hat: "hair", hair: ["#3a2a1a", "#8a6a3a"][i % 2], glasses: i % 2 ? "square" : undefined, skin: ["#f0c8a0", "#e0b48a"][i % 2], build: i % 2 ? "stout" : "lanky" });
const BARTENDER: Outfit = { jacket: "#f4f4ec", vest: "#2a2a2a", bowtie: "#8a1a2a",  pants: "#1a1a1a", boots: "#141014", hat: "hair", hair: "#3a2a1a", hairStyle: "bald", moustache: "#3a2a1a", stache: "handlebar", skin: "#f0c8a0", build: "round" };
const COP = (i: number): Outfit => ({ jacket: "#1e2a4a", pants: "#1e2a4a", boots: "#0e0e10", hat: "cap", cap: "#1e2a4a", medal: "#d8c060", buttons: "#d8c060", belt: "#141014", moustache: i % 2 ? "#3a2414" : undefined, skin: ["#f0c8a0", "#e0b48a"][i % 2], build: (["big", "tall", "round", "lanky"] as const)[i % 4] });
const PASSER = (i: number): Outfit => i % 3 === 1 ? { jacket: ["#c8603a", "#3a6a8a", "#8a3a6a"][i % 3], dress: ["#c8603a", "#3a6a8a", "#8a3a6a"][i % 3], pants: "#2a2a2a", boots: "#2a1a10", hat: "hair", hair: ["#8a4a22", "#1c1410", "#c8862a"][i % 3], hairStyle: "afro", skin: ["#f0c8a0", "#8a5a3a", "#e0b48a"][i % 3], build: "thin" }
  : { jacket: ["#6a5a3a", "#3a3a4a", "#7a3a2a"][i % 3], lapels: true, shirt: "#e8dcc4", pants: ["#5a4a3a", "#2a2a30"][i % 2], boots: "#1a1410", hat: "hair", hair: ["#3a2414", "#1a1410", "#8a6a3a"][i % 3], hairStyle: (["afro", "curls", "pompadour"] as const)[i % 3], moustache: i % 2 ? "#3a2414" : undefined, skin: ["#e0b48a", "#8a5a3a", "#f0c8a0"][i % 3], build: (["adult", "lanky", "stout"] as const)[i % 3] };

// ---------------- painted cards ----------------
const outline = (g: CanvasRenderingContext2D, w = 8) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const TXT = (word: string, col = "#ffe8c0") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = 150; g.font = `900 ${fs}px Georgia, serif`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px Georgia, serif`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = "rgba(14,8,20,0.95)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const GLOWT = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,230,170,1)"); gr.addColorStop(0.25, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const COLGLOW = (col: string) => (p: Pen) => { const g = p.g, c = new THREE.Color(col), rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${rgb},0.95)`); gr.addColorStop(0.3, `rgba(${rgb},0.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const SMOKE = (p: Pen) => { const g = p.g; for (let k = 0; k < 9; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, "rgba(220,220,230,0.4)"); gr.addColorStop(1, "rgba(220,220,230,0)"); g.save(); g.translate(128 + (hh(k, 1) - 0.5) * 120, 128 + (hh(k, 2) - 0.5) * 120); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); g.restore(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(10,6,20,0.55)"); gr.addColorStop(1, "rgba(10,6,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOTE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.35, "rgba(255,226,170,0.5)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const BADGE = (p: Pen) => { const g = p.g; g.save(); g.translate(128, 128); g.fillStyle = "#e8c050"; g.beginPath(); for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 70 : 104; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); outline(g, 8);
  g.fillStyle = "#2a3a7a"; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); outline(g, 5); g.fillStyle = "#f4e8c0"; g.font = "900 38px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FBI", 0, 2); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(-40, -50, 20, 8, -0.6, 0, 7); g.fill(); g.restore(); };
const IDCARD = (p: Pen) => { const g = p.g; g.fillStyle = "#f2ead6"; g.beginPath(); g.roundRect(14, 40, 484, 300, 22); g.fill(); outline(g, 9); g.fillStyle = "#2a4a8a"; g.fillRect(14, 40, 484, 60); g.fillStyle = "#f4f0e2"; g.font = "900 34px Georgia, serif"; g.textAlign = "left"; g.fillText("DRIVER LICENSE  1976", 34, 82);
  g.fillStyle = "#c8b898"; g.fillRect(40, 124, 150, 190); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(40, 124, 150, 190); g.fillStyle = "#e8c09a"; g.beginPath(); g.ellipse(115, 200, 46, 52, 0, 0, 7); g.fill(); g.fillStyle = "#1a1410"; g.beginPath(); g.ellipse(115, 160, 50, 26, 0, Math.PI, 0); g.fill(); g.fillRect(90, 222, 50, 9); g.fillStyle = "#3a2418"; g.fillRect(56, 262, 118, 52);
  g.fillStyle = "#1c1226"; g.font = "900 46px Georgia, serif"; g.fillText("DONNIE", 214, 170); g.fillText("BRASCO", 214, 222); g.font = "700 24px Georgia, serif"; g.fillStyle = "#5a4a3a"; g.fillText("BROOKLYN, N.Y.", 214, 264); g.fillText("No. 14-2207-76", 214, 296); };
const JEWEL = (k: number) => (p: Pen) => { const g = p.g; const col = ["#bce8ff", "#ff6a8a", "#8affb0", "#ffe07a"][k % 4]; g.save(); g.translate(64, 64); g.fillStyle = col; g.beginPath(); g.moveTo(-40, -14); g.lineTo(-22, -36); g.lineTo(22, -36); g.lineTo(40, -14); g.lineTo(0, 40); g.closePath(); g.fill(); outline(g, 6);
  g.strokeStyle = "rgba(20,10,30,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, -14); g.lineTo(40, -14); g.moveTo(-22, -36); g.lineTo(-10, -14); g.lineTo(0, 40); g.lineTo(10, -14); g.lineTo(22, -36); g.stroke(); g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(-14, -24, 9, 4, -0.5, 0, 7); g.fill(); g.restore(); };
const ENVELOPE = (p: Pen) => { const g = p.g; g.fillStyle = "#d8c8a0"; g.beginPath(); g.rect(20, 60, 216, 140); g.fill(); outline(g, 7); g.beginPath(); g.moveTo(20, 60); g.lineTo(128, 140); g.lineTo(236, 60); outline(g, 6); g.fillStyle = "#6a9a5a"; g.fillRect(150, 44, 70, 30); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(150, 44, 70, 30); };
const PHOTO = (who: "rival" | "fbi") => (p: Pen) => { const g = p.g; g.fillStyle = "#f4f0e6"; g.fillRect(20, 20, 216, 236); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(20, 20, 216, 236); g.fillStyle = "#3a3a4a"; g.fillRect(36, 36, 184, 170);
  const head = (x: number, y: number, hair: string, s = 1) => { g.fillStyle = "#e8c09a"; g.beginPath(); g.ellipse(x, y, 22 * s, 25 * s, 0, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - 12 * s, 24 * s, 13 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = "#2a2e38"; g.fillRect(x - 26 * s, y + 24 * s, 52 * s, 60 * s); };
  if (who === "rival") { head(128, 110, "#0a0a0c", 1.6); g.strokeStyle = "#e8202a"; g.lineWidth = 12; g.beginPath(); g.moveTo(60, 60); g.lineTo(196, 190); g.moveTo(196, 60); g.lineTo(60, 190); g.stroke(); }
  else { head(76, 120, "#8a6a3a"); head(128, 112, "#1a1410"); head(180, 120, "#3a2a1a"); g.fillStyle = "#1a1410"; g.fillRect(116, 128, 24, 6); }
  g.fillStyle = "#1c1226"; g.font = "700 26px Georgia, serif"; g.textAlign = "center"; g.fillText(who === "rival" ? "?" : "F.B.I.", 128, 240); };
const NEWSPAPER = (p: Pen) => { const g = p.g; g.fillStyle = "#e8e2d0"; g.fillRect(10, 20, 492, 300); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(10, 20, 492, 300); g.fillStyle = "#1c1226"; g.font = "900 28px Georgia, serif"; g.textAlign = "center"; g.fillText("THE DAILY NEWS", 256, 56); g.fillRect(24, 66, 464, 3);
  g.font = "900 54px Georgia, serif"; g.fillText("MOB CAPTAIN", 256, 124); g.fillText("MISSING", 256, 180); g.fillStyle = "#5a5a6a"; g.fillRect(30, 200, 170, 108); for (let k = 0; k < 7; k++) { g.fillStyle = "#6a6a72"; g.fillRect(220, 206 + k * 15, 260 - (k % 3) * 30, 6); } };
const CASH = (p: Pen) => { const g = p.g; for (let k = 0; k < 3; k++) { g.save(); g.translate(128 + (k - 1) * 30, 140 - k * 18); g.rotate((k - 1) * 0.12); g.fillStyle = "#7aaa6a"; g.fillRect(-90, -40, 180, 80); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(-90, -40, 180, 80);
  g.fillStyle = "#e8e0b8"; g.fillRect(-14, -40, 28, 80); g.strokeRect(-14, -40, 28, 80); g.fillStyle = "#2a4a2a"; g.font = "900 34px Georgia, serif"; g.textAlign = "center"; g.fillText("$", -50, 12); g.fillText("$", 50, 12); g.restore(); } };
const RAT = (p: Pen) => { const g = p.g; g.fillStyle = "#8a8a94"; g.beginPath(); g.ellipse(120, 150, 80, 50, 0, 0, 7); g.fill(); outline(g, 8); g.beginPath(); g.ellipse(200, 130, 42, 34, -0.3, 0, 7); g.fill(); outline(g, 8);
  g.fillStyle = "#f4a8b0"; g.beginPath(); g.arc(190, 96, 18, 0, 7); g.fill(); outline(g, 6); g.fillStyle = INK; g.beginPath(); g.arc(214, 122, 6, 0, 7); g.fill(); g.beginPath(); g.arc(238, 138, 7, 0, 7); g.fill();
  g.strokeStyle = "#e8909a"; g.lineWidth = 8; g.beginPath(); g.moveTo(42, 160); g.quadraticCurveTo(0, 200, 30, 236); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(236, 140); g.lineTo(256, 140 + s * 14); g.stroke(); } };
const CALENDAR = (m: number) => (p: Pen) => { const g = p.g; g.fillStyle = "#f4f0e6"; g.fillRect(28, 20, 200, 216); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(28, 20, 200, 216); g.fillStyle = "#c8202a"; g.fillRect(28, 20, 200, 56); g.strokeRect(28, 20, 200, 56);
  g.fillStyle = "#ffffff"; g.font = "900 32px Georgia, serif"; g.textAlign = "center"; g.fillText(["SEPT", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR", "APR"][m % 8], 128, 60); g.fillStyle = "#1c1226"; g.font = "900 84px Georgia, serif"; g.fillText(String(1 + ((m * 7) % 28)), 128, 170); };
const RULES = (p: Pen) => { const g = p.g; g.fillStyle = "#f2e6c4"; g.fillRect(30, 20, 196, 236); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(30, 20, 196, 236); g.fillStyle = "#1c1226"; g.font = "900 34px Georgia, serif"; g.textAlign = "center"; g.fillText("RULES", 128, 62);
  for (let k = 0; k < 5; k++) { g.font = "700 26px Georgia, serif"; g.textAlign = "left"; g.fillText(`${k + 1}.`, 48, 104 + k * 32); g.fillRect(86, 96 + k * 32, 110 - (k % 2) * 24, 5); } };
const CUFFS = (p: Pen) => { const g = p.g; g.strokeStyle = "#c8ccd4"; g.lineWidth = 12; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 128, 36, 0, 7); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(116, 128); g.lineTo(140, 128); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 128, 43, 0, 7); g.stroke(); } };
const SWEAT = (p: Pen) => { const g = p.g; g.fillStyle = "#9ad8ff"; g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(56, 40, 32, 58); g.quadraticCurveTo(8, 40, 32, 6); g.fill(); outline(g, 5); };
const STREAK = (col: string) => (p: Pen) => { const g = p.g, c = new THREE.Color(col), rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`; const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, `rgba(${rgb},0)`); gx.addColorStop(0.5, `rgba(${rgb},0.9)`); gx.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = gy; g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.45)"; for (let y = 10; y < 256; y += 16) g.fillRect(0, y, 64, 5); g.globalCompositeOperation = "source-over"; };

type MD = { top: string; hor: string; moon: string; moonI: number; hemi: number; hemiSky: string; hemiGnd: string; dir: V3; ch: V3; fog: [number, number]; fogC: string };
const NIGHT: MD = { top: "#1e3274", hor: "#7a62a8", moon: "#c8d4ff", moonI: 2.1, hemi: 1.75, hemiSky: "#8a8ae0", hemiGnd: "#5a4658", dir: [0.4, 0.62, 0.6], ch: [1.02, 0.98, 1.06], fog: [50, 320], fogC: "#5a4a90" };
const INSIDE_MD: MD = { ...NIGHT, moonI: 0.15, hemi: 1.05, hemiSky: "#ffc890", hemiGnd: "#4a2a1a", ch: [1.08, 0.98, 0.9], fog: [30, 200], fogC: "#2a1a14" };
const OFFICE_MD: MD = { ...NIGHT, moonI: 0.2, hemi: 1.15, hemiSky: "#e8f0ff", hemiGnd: "#7a7a6a", ch: [1.02, 1.02, 1.0], fog: [30, 200], fogC: "#3a3e48" };

export class BWorld {
  root = new THREE.Group();
  focusDist = 5; blur = 0; motion: [number, number] = [0, 0];
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private moon: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private pts: THREE.PointLight[] = [];
  private sky: THREE.Mesh; private sets: Record<string, THREE.Group> = {}; private v = new THREE.Vector3();
  private lampsW: [V3, string][] = []; private stars!: THREE.Points; private loungeNeon!: THREE.Mesh; private fbiCar!: THREE.Object3D; private cab!: THREE.Object3D; private police: THREE.Object3D[] = []; private van!: THREE.Object3D;

  constructor() {
    setStyle({ outline: 1.55, limbs: 1.15, head: 1.03 });
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#6a6ac8", "#3a2a3a", 1.0);
    this.moon = new THREE.DirectionalLight("#b0c0ff", 1.4); this.moon.castShadow = true; this.moon.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.moon, this.moon.target);
    for (let k = 0; k < 4; k++) { const p = new THREE.PointLight("#ffb466", 0, 14, 1.5); R.add(p); this.pts.push(p); }
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    const set = (name: string, o: V3) => { const g = new THREE.Group(); g.position.set(...o); R.add(g); this.sets[name] = g; return g; };
    const add = (g: THREE.Group, ob: THREE.Object3D, x: number, y: number, z: number, ry = 0, s = 1) => { ob.position.set(x, y, z); ob.rotation.y = ry; ob.scale.setScalar(s); g.add(ob); return ob; };
    const glowList: V3[] = [], lampGlow: V3[] = [], neonGlow: [V3, string][] = [], bulbList: V3[] = [];
    const collect = (ob: THREE.Object3D, into = glowList) => { ob.updateMatrixWorld(true); for (const l of (ob.userData.lights as V3[] | undefined) ?? []) { const v = new THREE.Vector3(...l).applyMatrix4(ob.matrixWorld); into.push([v.x, v.y, v.z]); }
      const n = ob.userData.neon as [number[], string] | undefined; if (n) { const v = new THREE.Vector3(...(n[0] as [number, number, number])).applyMatrix4(ob.matrixWorld); neonGlow.push([[v.x, v.y, v.z + 0.4], n[1]]); } };

    // ================= the street =================
    { const g = set("TOWN", TOWN);
      g.add(street(-70, 80));
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: "#3a3844" })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
      // north side (fronts face +z at z = -7.2)
      const north: [number, number, boolean, Store | null, any?][] = [[8, 5, false, null], [6, 4, true, null], [8, 5, false, { sign: "PIZZERIA", col: "#ff5a3a", awning: ["#1e8a4a", "#c8202a"] }], [6, 4, true, null], [10, 3, false, { sign: "LOUNGE", col: "#ff4ab0" }, { bar: true, d: 12.4 }],
        [7, 5, false, { sign: "SALUMERIA", col: "#ffd04a", awning: ["#1e8a4a", "#c8202a"] }], [6, 4, true, null], [7, 3, false, { sign: "SOCIAL CLUB", col: "#5aff8a", dark: true }], [8, 6, false, { sign: "HOTEL", col: "#ff3a3a", vertical: true }], [6, 4, true, null], [8, 5, false, null], [6, 4, true, null]];
      let x = -33; north.forEach(([w, fl, br, st, op], k) => { const b = nycBuilding(10 + k, w, fl, br, st, op ?? {}); add(g, b, x + w / 2, 0, -7.2); collect(b); if (k % 3 === 1) add(g, waterTower(), x + w / 2 + 0.8, fl * 3.1 + (br ? 1.4 : 0), -12.5); if (st?.sign === "LOUNGE") { this.loungeNeon = b.children.find((c) => (c as THREE.Mesh).isMesh && ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).map && (c as THREE.Mesh).geometry.type === "PlaneGeometry") as THREE.Mesh;
          const room = barRoom(); b.add(room); collect(room); } x += w; });
      // south side (fronts face -z at z = 7.2)
      const south: [number, number, boolean, Store | null][] = [[8, 5, false, { sign: "CAFFÈ", col: "#ffd04a", awning: ["#1e8a4a", "#c8202a"] }], [6, 4, true, null], [7, 5, false, null], [6, 4, true, null], [8, 6, false, { sign: "TRATTORIA", col: "#ff7a3a", awning: ["#1e8a4a", "#c8202a"] }], [6, 4, true, null], [8, 5, false, null], [6, 4, true, null], [8, 5, false, { sign: "PASTICCERIA", col: "#ff8ad0", awning: ["#1e8a4a", "#c8202a"] }], [6, 4, true, null], [8, 5, false, null], [6, 4, true, null]];
      x = -33; south.forEach(([w, fl, br, st], k) => { const b = nycBuilding(40 + k, w, fl, br, st); add(g, b, x + w / 2, 0, 7.2, Math.PI); collect(b); if (k % 3 === 0) add(g, waterTower(), x + w / 2 - 0.6, fl * 3.1 + (br ? 1.4 : 0), 12.5); x += w; });
      // the far ends of the street: more blocks
      for (let k = 0; k < 10; k++) { const b = nycBuilding(70 + k, 8, 5 + (k % 3), k % 2 === 0, null, { litK: 0.4 }); add(g, b, k < 5 ? -48 - (k % 5) * 0.1 : 62, 0, -26 + (k % 5) * 13, k < 5 ? Math.PI / 2 : -Math.PI / 2); collect(b); }
      g.add(manhattan());
      // Little Italy: string lights over the street, the arch, the awnings, café tables, a subway entrance, the street sign, cabs
      { const sl = stringLights(-30, 30, 5); g.add(sl); bulbList.push(...(sl.userData.bulbs as V3[])); }
      for (const ax of [-14, 27]) { const ar = italyArch(); add(g, ar, ax, 0, 0); (ar.userData.bulbs as V3[]).forEach((b) => bulbList.push([b[0] + ax, b[1], b[2]])); }
      for (const [sx, sz, w, ry] of [[-15, -7.2, 7.2, 0], [8.5, -7.2, 6.2, 0], [-29, 7.2, 7.2, Math.PI], [-2, 7.2, 7.2, Math.PI], [26, 7.2, 7.2, Math.PI]] as [number, number, number, number][]) add(g, tricolorAwning(w), sx - 0.6 * (ry ? -1 : 1), 0, sz, ry);
      for (const [tx, tz] of [[-3.6, 5.6], [-1.2, 5.7], [1.2, 5.6]] as [number, number][]) { const ct = cafeTable(); add(g, ct, tx, 0.16, tz); collect(ct); }
      { const sw = subway(); add(g, sw, 31.5, 0.16, 5.5, Math.PI / 2); collect(sw); } add(g, streetSign("MULBERRY ST"), 23.6, 0.16, -4.6);
      for (const [cx, cz] of [[-20, -3.0], [17.5, 3.0], [-16, 3.0]] as [number, number][]) add(g, car("#f2c23a", true), cx, 0, cz, cz > 0 ? Math.PI : 0);
      for (const [lx, lz, ry] of [[-24, -4.5, 0], [-8, -4.5, 0], [8, -4.5, 0], [24, -4.5, 0], [-16, 4.5, Math.PI], [0, 4.5, Math.PI], [16, 4.5, Math.PI]] as [number, number, number][]) { const lp = cobraLamp(); add(g, lp, lx, 0, lz, ry); collect(lp, lampGlow); const v = new THREE.Vector3(0, 7.4, 2.7).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); this.lampsW.push([[lx + v.x, 7.2, lz + v.z], "#ffb466"]); }
      // parked cars
      for (const [cx, cz, col] of [[-14, -3.0, "#6a2a1a"], [9.5, -3.0, "#2a4a3a"], [-24, 3.0, "#c8b89a"], [11, 3.0, "#3a3a5a"], [26, 3.0, "#8a6a2a"], [30, -3.0, "#5a1a2a"]] as [number, number, string][]) add(g, car(col), cx, 0, cz, cz > 0 ? Math.PI : 0);
      this.cab = add(g, car("#f2c23a", true), 30, 0, 1.6, Math.PI); this.fbiCar = add(g, car("#55607a"), 40, 0, -1.6, Math.PI);
      for (let k = 0; k < 2; k++) { const pc = car("#e8e8e0"); const b = new THREE.Group(); const r = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: "#ff2030" })), bl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: "#2a5aff" }));
        r.position.set(0, 1.64, -0.3); bl.position.set(0, 1.64, 0.3); pc.add(r, bl); b.add(pc); this.police.push(add(g, b, -6 + k * 7.5, 0, 1.8, k ? Math.PI : 0)); }
      { const vb = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.4, 2.1), new THREE.MeshLambertMaterial({ color: "#2a3a6a" })); body.position.set(0, 1.5, 0); body.castShadow = true; vb.add(body);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.3, 2.12), new THREE.MeshLambertMaterial({ color: "#e8e8e0" })); stripe.position.set(0, 1.4, 0); vb.add(stripe); for (const x of [-1.7, 1.7]) for (const z of [-1.0, 1.0]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12), new THREE.MeshLambertMaterial({ color: "#141418" })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.4, z); vb.add(w); }
        this.van = add(g, vb, 2.5, 0, 2.2); }
      add(g, hydrant(), 9.6, 0.16, -4.6); add(g, hydrant(), -20.5, 0.16, 4.7); add(g, phoneBooth(), 13.6, 0.16, -5.0); add(g, newsstand(), -11.6, 0.16, 5.6, Math.PI); for (const [tx, tz] of [[-6.4, -4.6], [16.2, -4.7], [-3, 4.7], [19.5, -4.6]] as [number, number][]) add(g, trashCan(), tx, 0.16, tz);
      // more street life: laundry across the street, fruit stands, planters, a mailbox, parking meters, rooftop billboards
      for (const [lx, ly, sd] of [[-25, 9.6, 3], [-8.5, 10.4, 7], [11.5, 9.2, 11], [21, 10.8, 5]] as [number, number, number][]) add(g, laundryLine(14.4, sd), lx, ly, 0);
      add(g, fruitStand(), -11.2, 0.16, -5.9); add(g, fruitStand(), 14.6, 0.16, 5.9, Math.PI);
      for (const [px, pz] of [[-4.6, -6.85], [4.6, -6.85], [-9.2, -6.85], [-6.2, 6.85], [6.4, 6.85], [-22, 6.85], [19.4, -6.85]] as [number, number][]) add(g, planter(), px, 0.16, pz);
      add(g, mailbox(), 5.9, 0.16, -4.85); add(g, mailbox(), -17.5, 0.16, 4.85, Math.PI);
      for (let mx = -30; mx <= 30; mx += 6.5) { if (Math.abs(mx + 0.5) < 3.5) continue; add(g, parkingMeter(), mx, 0.16, -4.55); add(g, parkingMeter(), mx + 3, 0.16, 4.55, Math.PI); }
      { const b1 = billboard("CAFFÈ ROMA", "THE TASTE OF NAPLES", "#c8282a", "#fff4d8"); add(g, b1, -21, 22, -13); collect(b1);
        const b2 = billboard("OLIO D'ORO", "PURE OLIVE OIL SINCE 1921", "#1e6a3a", "#ffe8a0"); add(g, b2, 9, 23.5, -13); collect(b2);
        const b3 = billboard("BROOKLYN BEER", "COLD AS THE WINTER", "#1e2a6a", "#ffd860"); add(g, b3, -4, 23, 13, Math.PI); collect(b3); }
      for (const [mx, mz] of [[-8, 1.4], [11, -1.2], [-26, -0.8]] as [number, number][]) { const m = manhole(); m.position.x = mx; m.position.z = mz; g.add(m); }
      // wet-street reflections under every neon sign and streetlight (one additive mesh)
      { const byCol: Record<string, THREE.BufferGeometry[]> = {}; for (const [p, col] of [...neonGlow, ...lampGlow.map((l) => [l, "#ffc070"] as [V3, string])]) { const pg = new THREE.PlaneGeometry(0.5 + hh(p[0], 1) * 0.3, 4.2); pg.rotateX(-Math.PI / 2); pg.translate(p[0], 0.02, p[2] < 0 ? -1.8 : 1.8); (byCol[col] ??= []).push(pg); }
        for (const [col, gs] of Object.entries(byCol)) { const sm = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshBasicMaterial({ map: ctex("b_streak" + col, 64, 256, (c) => STREAK(col)({ g: c } as unknown as Pen)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); sm.layers.set(NOINK); g.add(sm); } }
      neonGlow.forEach(([p, col]) => this.lampsW.push([p, col]));
    }
    // ================= the FBI office =================
    { const g = set("OFFICE", OFFICE); const of = fbiOffice(); g.add(of); collect(of); }
    // glow sprites (one additive Points cloud per colour) and stars
    const glowTex = ctex("b_glow", 128, 128, (c) => GLOWT({ g: c } as unknown as Pen));
    const mkPts = (list: V3[], size: number, col: string, op = 1) => { if (!list.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(list.flat(), 3));
      const pp = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col, opacity: op })); pp.layers.set(NOINK); pp.frustumCulled = false; R.add(pp); };
    mkPts(glowList, 1.4, "#ffb050", 0.5); mkPts(lampGlow, 4.0, "#ffc070", 0.85); mkPts(bulbList, 0.7, "#ffd890", 0.8);
    const byNeon: Record<string, V3[]> = {}; neonGlow.forEach(([p, c]) => (byNeon[c] ??= []).push(p)); for (const [c, l] of Object.entries(byNeon)) mkPts(l, 4.2, c, 0.7);
    { const st: V3[] = []; for (let k = 0; k < 400; k++) { const a = hh(k, 1) * Math.PI * 2, e = 0.15 + hh(k, 2) * 1.2; st.push([Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600]); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(st.flat(), 3)); this.stars = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, size: 4, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#e8eeff", fog: false })); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0, E = endOf(id);
    const c = camAt(f), sh = shakeAt(f);
    const hk = [1, 7, 26].includes(id) ? 0.4 : 1;
    const hx = (Math.sin(t * 0.83) * 0.6 + Math.sin(t * 1.91 + 1) * 0.4) * 0.01 * hk, hy = (Math.sin(t * 1.17 + 2) * 0.6 + Math.sin(t * 2.3) * 0.4) * 0.008 * hk;
    const close = id === 4 ? 0.3 : 1;
    cam.position.set(c.pos[0] + (sh + hx) * close, c.pos[1] + (sh * 0.6 + hy) * close, c.pos[2] + sh * 0.3 * close); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    this.focusDist = cam.position.distanceTo(focus); this.blur = DOF[id] ?? 0;
    { const c0 = camAt(Math.max(0, f - 1)); const d0 = new THREE.Vector3(...c0.look).sub(new THREE.Vector3(...c0.pos)).normalize(), d1 = new THREE.Vector3(...c.look).sub(new THREE.Vector3(...c.pos)).normalize();
      const px = (d0.angleTo(d1) / ((c.fov * Math.PI) / 180)) * 1920; const same = shotAt(Math.max(0, f - 1)).id === id;
      if (same && px > 30 && id !== 1 && id !== 26) { const p0 = new THREE.Vector3().copy(cam.position).add(d0).project(cam); this.motion = [-p0.x * 540 * 0.6, -p0.y * 960 * 0.6]; } else this.motion = [0, 0]; }
    const place = placeOf(id), inside = INSIDE.includes(id);
    this.sets.TOWN.visible = place === TOWN; this.sets.OFFICE.visible = place === OFFICE;
    const md = place === OFFICE ? OFFICE_MD : inside ? INSIDE_MD : NIGHT, sunDir = new THREE.Vector3(...md.dir).normalize();
    setSky(this.sky, md.top, md.hor, "#000000", sunDir); this.sky.position.copy(cam.position); this.stars.position.copy(cam.position); this.stars.visible = !inside;
    scene.background = new THREE.Color(md.hor); scene.fog = new THREE.Fog(md.fogC, md.fog[0], md.fog[1]);
    this.hemi.intensity = md.hemi; this.hemi.color.set(md.hemiSky); this.hemi.groundColor.set(md.hemiGnd); this.moon.color.set(md.moon); this.moon.intensity = md.moonI;
    this.moon.position.copy(focus).addScaledVector(sunDir, 70); this.moon.target.position.copy(focus);
    const wide = [1, 2, 26].includes(id); const scam = this.moon.shadow.camera; const sb = wide ? 45 : 14;
    scam.left = -sb; scam.right = sb; scam.top = sb; scam.bottom = -sb; scam.near = 1; scam.far = 240; scam.updateProjectionMatrix(); this.moon.shadow.bias = -0.0004; this.moon.shadow.normalBias = 0.02;
    TONE.uSat.value = 1.1; CHAR.uCharTint.value.set(...md.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    // practical lights
    const PL: [V3, number, string][] = [];
    const neonOn = !(id === 25 && t > KW.forgot - 0.2) && !(id === 22 && Math.sin(t * 23) > 0.6);
    if (place === OFFICE) PL.push([[OFFICE[0], 2.9, -2], 9, "#eef4ff"], [[OFFICE[0] + 0.55, 1.1, -2.6], 4, "#ffd890"], [[OFFICE[0] - 2, 2.9, 1.5], 6, "#eef4ff"], [[OFFICE[0] + 2, 2.9, 1.5], 6, "#eef4ff"]);
    else if (inside && [10, 11, 13, 15, 16, 17, 21, 23].includes(id)) PL.push([[0, 2.3, -17.3], 12, "#ffc070"], [[2.0, 2.2, -15.0], 4, "#ff9a60"], [[-2.9, 2.5, -12.4], 5, "#ffd090"], [[0, 2.5, -12.2], 4, "#ffd090"]);
    else if (inside) PL.push([[-2.9, 2.5, -9.8], 7, "#ffd090"], [[-2.9, 2.5, -11.8], 7, "#ffd090"], [[0, 2.5, -11.6], 6, "#ffd090"], [[3.9, 2.2, -8.6], 5, "#ff6ab0"]);
    else { const cands = this.lampsW.filter((l) => neonOn || l[1] !== "#ff4ab0").sort((a, b) => focus.distanceTo(this.v.set(...a[0])) - focus.distanceTo(this.v.set(...b[0]))).slice(0, 4); cands.forEach(([p, col]) => PL.push([p, col === "#ffb466" ? 14 : 7, col])); }
    if (id === 24) { const blink = Math.floor(t * 5) % 2; PL[2] = [[-6, 1.9, 1.8], 10, blink ? "#ff2030" : "#2a5aff"]; PL[3] = [[1.5, 1.9, 1.8], 10, blink ? "#2a5aff" : "#ff2030"]; }
    this.pts.forEach((p, k) => { const e = PL[k]; if (!e) { p.intensity = 0; return; } p.position.set(...e[0]); p.intensity = e[1] * 1.35; p.color.set(e[2]); p.distance = inside ? 9 : 16; });
    if (this.loungeNeon) (this.loungeNeon.material as THREE.MeshBasicMaterial).opacity = neonOn ? 1 : 0.15;
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- moving vehicles ----
    this.cab.position.x = id === 2 ? 30 - (t - T0) * 6 : 30; this.cab.position.z = -1.8; this.cab.visible = id === 2 || id === 1;
    { const arrive = KW.fbi2 + 0.3, u = id === 18 ? t : 0; let fx = 40; if (id === 18) fx = t < arrive ? 0.2 + (arrive - t) ** 2 * 9 : t < KW.out + 0.15 ? 0.2 : 0.2 - (t - KW.out - 0.15) ** 2 * 7; this.fbiCar.position.x = fx; this.fbiCar.visible = id === 18; void u; }
    this.police.forEach((p) => { p.visible = id === 24; }); this.van.visible = id === 24;

    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 16), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, roll: opt.roll ?? Math.sin(t * 1.0 + opt.seed * 2.1) * 0.012, scale: opt.scale });
      if (!opt.noShadow) fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.18, z + 0.02], w: 0.8 * (opt.scale ?? 1), h: 0.32 * (opt.scale ?? 1), soft: true, yaw: true });
    };
    const text = (w: string, p: V3, t0: number, size: number, col = "#ffe8c0", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.22); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, col), at: [p[0], p[1] + u * size * 0.02, p[2]], w: size * (0.82 + 0.18 * a), h: size * 0.5 * (0.82 + 0.18 * a) }); };
    const card = (key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, extra: Partial<FxCard> = {}) => fxc.push({ key, cw, ch, draw, at, w, h, ...extra });
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; card("spk", 128, 128, drawSparkle, p, size * (0.5 + 0.5 * Math.min(1, u * 3)), size * (0.5 + 0.5 * Math.min(1, u * 3)), { rot: u * 1.5 }); };
    const motes = (base: V3, spread: number, n: number, op = 0.5, sz0 = 0.03) => { for (let k = 0; k < n; k++) { const u = (t * 0.05 + hh(k, 21)) % 1; const sz = sz0 + hh(k, 24) * sz0;
      card("mote", 64, 64, MOTE, [base[0] + (hh(k, 22) - 0.5) * spread + Math.sin(t * 0.4 + k) * spread * 0.05, base[1] + (u - 0.5) * spread * 0.5, base[2] + (hh(k, 23) - 0.5) * spread * 0.6], sz, sz, { soft: true, op: op * Math.sin(u * Math.PI) }); } };
    const smoke = (p: V3, n = 3, s0 = 0.6, op = 0.35) => { for (let k = 0; k < n; k++) { const u = (t * 0.25 + k / n) % 1; card("smoke", 256, 256, SMOKE, [p[0] + Math.sin(t * 0.7 + k) * 0.15, p[1] + u * 1.4, p[2]], s0 * (0.5 + u), s0 * (0.5 + u), { soft: true, op: op * Math.sin(u * Math.PI) }); } };
    const steam = (p: V3) => { for (let k = 0; k < 5; k++) { const u = (t * 0.3 + k / 5) % 1; card("steam", 256, 256, SMOKE, [p[0] + Math.sin(t + k) * 0.3, p[1] + u * 3.2, p[2]], 1.2 + u * 2.4, 1.2 + u * 2.4, { soft: true, op: 0.45 * Math.sin(u * Math.PI) }); } };
    const passers = (n: number, z0: number, z1: number, spd = 1, seed = 0) => { for (let k = 0; k < n; k++) { const dir = (k + seed) % 2 ? 1 : -1, x = ((((t - T0) * spd * dir + hh(k + seed, 71) * 40) % 40) + 40) % 40 - 20, z = z0 + hh(k + seed, 72) * (z1 - z0); if (cam.position.distanceTo(this.v.set(x, 1.2, z)) < 5 || Math.abs(x - focus.x) < 1.6) continue;
      person("ps" + ((k + seed) % 10), PASSER(k + seed), x, z, (k % 3 ? "neutral" : "smile") as Expr, { seed: 300 + k + seed, mode: "stroll", phase: t * 0.8 + k * 0.3, mirror: dir < 0, y: 0.16 }); } };
    const seat = (n: string, o: Outfit, x: number, z: number, e: Expr, seed: number, extra: Partial<PO> = {}) => person(n, o, x, z, e, { seed, mode: "sit", y: 0.45, noShadow: true, ...extra });
    const SW = 0.16; // sidewalk height
    const steamAll = () => { steam([-8, 0, 1.4]); steam([11, 0, -1.2]); };

    // ================= the shots =================
    if (id === 1 || id === 25 || id === 26) { // outside the lounge: Donnie (and the wiseguys) / Lefty alone at the end
      if (id === 1) { person("donnie", DONNIE, -0.9, -5.6, t > KW.fbi - 0.1 ? "grin" : "smile", { seed: 1, y: SW, headTilt: 0 });
        person("w0", WISE(0), -2.3, -6.1, "laugh", { seed: 201, y: SW }); person("w1", WISE(1), 0.6, -6.3, "grin", { seed: 202, y: SW, mirror: true, pose: { l: [0.5, -0.1, true] } });
        if (t > KW.fbi - 0.1) { card("badge", 256, 256, BADGE, [-0.15, 1.35, -5.2], 0.42, 0.42); sparkle([-0.1, 1.5, -5.1], 0.3, KW.fbi); } text("FBI AGENT", [-0.9, 2.55, -5.5], KW.fbi - 0.05, 1.1, "#ffd860", 1.7);
        passers(6, -6.4, -4.4, 0.9); steamAll(); }
      else { person("lefty", LEFTY, -0.9, -5.6, id === 25 ? "sad" : "neutral", { seed: 3, y: SW, headTilt: -4 }); smoke([-0.6, 1.75, -5.5], 3, 0.35, 0.3);
        if (id === 26) text("SIX YEARS", [-0.9, 2.62, -5.3], KW.almost - 0.05, 1.1, "#ffd860", 1.8); steamAll(); passers(3, 4.6, 6.2, 0.7, 4); }
    } else if (id === 2) { // New York, 1976
      passers(10, -6.6, -4.4, 1.0); passers(6, 4.4, 6.6, 0.8, 5); steamAll();
      text("NEW YORK", [-4.5, 6.0, 0.2], KW.york - 0.1, 5, "#ffd860", 2.4); text("1976", [-4.5, 4.2, 0.2], KW.y1976 - 0.05, 3.4, "#ffffff", 1.6);
    } else if (id === 3 || id === 4 || id === 5) { // the FBI office
      const X = OFFICE[0];
      if (id === 3) { person("pistone", PISTONE, X + 0.25, -3.1, t > KW.name - 0.2 ? "nervous" : "neutral", { seed: 2, headTilt: 0 }); person("boss", FBI(0), X + 1.35, -2.95, "stern", { seed: 210, mirror: true, pose: t > KW.name - 0.4 ? { l: [0.5, 0.05, true] } : undefined });
        person("ag1", FBI(1), X - 3.1, 0.2, "neutral", { seed: 211 }); if (t > KW.name - 0.3) card("idcard", 512, 360, IDCARD, [X + 0.85, 1.25, -2.75], 0.3, 0.21);
        text("JOE PISTONE", [X + 0.3, 2.55, -3.0], KW.pistone - 0.1, 1.5, "#ffd860", 1.6); }
      else if (id === 4) { const u = smooth(clamp01((t - T0 + 0.1) / 0.4)); card("idcard", 512, 360, IDCARD, [X - 0.05, 0.86, -2.02], 0.36 * u, 0.25 * u); text("DONNIE BRASCO", [X - 0.05, 1.03, -2.0], KW.donnie - 0.08, 0.26, "#ffd860", 1.4);
        if (t > KW.jewel - 0.1) { for (let k = 0; k < 8; k++) { const a = hh(k, 81) * Math.PI * 2, r = 0.12 + hh(k, 82) * 0.18, u2 = smooth(clamp01((t - KW.jewel + 0.1 - k * 0.05) / 0.3)); card("jw" + (k % 4), 128, 128, JEWEL(k), [X - 0.05 + Math.cos(a) * r * 0.8, 0.82 + u2 * 0.02, -2.0 + Math.sin(a) * r * 0.4 + 0.08], 0.06 * u2, 0.06 * u2); sparkle([X - 0.05 + Math.cos(a) * r * 0.8, 0.86, -1.95 + Math.sin(a) * r * 0.4], 0.04, KW.jewel + k * 0.06); }
          text("JEWEL THIEF", [X - 0.05, 1.03, -2.0], KW.jewel - 0.05, 0.24, "#bce8ff", 1.2); } }
      else { const drop = smooth(clamp01((t - KW.badge + 0.2) / 0.5)); if (t < KW.backup - 0.15) { card("badge", 256, 256, BADGE, [X + 0.15, 1.1 - drop * 0.32, -2.3], 0.22, 0.22, { op: 1 - drop * 0.6 }); text("NO BADGE.", [X + 0.1, 1.38, -2.3], KW.badge - 0.1, 0.5, "#ffffff", 0.9); }
        else { text("NO BACKUP.", [X - 2.4, 1.85, 0.6], KW.backup - 0.05, 1.2, "#ffffff", 1.2); } }
    } else if (id === 6) { // alone on the sidewalk
      person("donnie", DONNIE, 3.8 - (t - T0) * 1.1, -5.4, "neutral", { seed: 1, y: SW, mode: "stroll", phase: t * 0.9, mirror: true });
      passers(4, 4.6, 6.4, 0.8, 2); steamAll(); text("A FAKE ID", [2.6, 2.6, -5.6], KW.fake - 0.05, 1.5, "#ffd860", 1.5);
    } else if ([7, 8, 9, 14].includes(id)) { // the lounge bar
      person("bartender", BARTENDER, -3.75, -11.0, "neutral", { seed: 4, pose: { r: [0.4, 0.2, true] } });
      const lefty = id === 8 ? t > KW.lefty - 0.25 : true, wing = id === 8 && t > KW.wing - 0.15;
      if (id !== 9) { seat("donnie", DONNIE, -2.0, -11.75, id === 7 ? "neutral" : id === 14 ? "nervous" : wing ? "smile" : "neutral", 1);
        if (lefty && (id === 8 || id === 14)) seat("lefty", LEFTY, -2.0, -10.9, id === 14 ? "stern" : wing ? "grin" : "smile", 3, { pose: wing ? { r: [-0.5, -0.1, true] } : id === 14 ? { r: [0.5, -0.7, true] } : undefined, mirror: true }); }
      if (id === 7) { for (let k = 0; k < 2; k++) seat("pat" + k, WISE(k + 6), -2.0, [-13.45, -14.3][k], "neutral", 220 + k); const m = Math.floor((t - KW.months + 0.6) * 4); if (t > KW.months - 0.6) card("cal" + (m % 8), 256, 256, CALENDAR(m), [-1.4, 2.05, -11.6], 0.5, 0.5); }
      if (id === 8) { text("LEFTY RUGGIERO", [-1.9, 2.25, -11.3], KW.lefty - 0.1, 1.0, "#ffd860", 2.0); for (let k = 0; k < 2; k++) seat("pat" + k, WISE(k + 6), -2.0, [-13.45, -14.3][k], "neutral", 220 + k); }
      if (id === 14) { const u = smooth(clamp01((t - KW.rules + 0.3) / 0.3)); card("rules", 256, 256, RULES, [-1.75, 1.85, -11.3], 0.42 * u, 0.42 * u); text("THE RULES", [-1.9, 2.3, -11.3], KW.rules - 0.05, 0.85, "#ffd860", 1.2); }
      if (id === 9) { person("lefty", LEFTY, 2.0, -9.5, "grin", { seed: 3, pose: { r: [0.6, -0.2, true] }, mirror: true }); person("donnie", DONNIE, 2.4, -8.5, "smile", { seed: 1 });
        seat("w2", WISE(2), 3.7, -8.75, "neutral", 230, { y: 0.4 }); seat("w3", WISE(3), 3.7, -10.05, "stern", 231, { y: 0.4, mirror: true }); text("VOUCHES", [2.4, 2.45, -9.2], KW.vouches - 0.05, 1.3, "#ffd860", 1.4); }
      smoke([-2.4, 1.6, -10.6], 2, 0.5, 0.2); motes([-1.5, 1.8, -11], 4, 14, 0.4, 0.02);
    } else if ([10, 11, 13, 15, 16, 17, 21, 23].includes(id)) { // the back room
      const ring = (k: number): V3 => { const a = (k / 5) * Math.PI * 2 + 0.4; return [Math.sin(a) * 1.25, 0, -10.1 - 7.2 + Math.cos(a) * 1.25]; };
      if (id !== 21) { // the crew around the table
        for (let k = 0; k < 5; k++) { const [x, , z] = ring(k); if (z > -16.6) continue; if (id === 11 && x < 0) continue; if ((id === 15 || id === 16) && k === 2) continue;
          const who = k === 2 ? (id === 13 || id === 23 ? "sonny" : "w" + k) : "w" + k; const o = who === "sonny" ? SONNY : WISE(k + 1);
          seat(who, o, x, z, id === 10 ? "stern" : id === 13 ? (k % 2 ? "smile" : "neutral") : id === 23 ? "stern" : "neutral", 240 + k, { mirror: x > 0 }); } }
      if (id === 10) { person("lefty", LEFTY, 1.0, -17.0, "nervous", { seed: 3 }); if (t > KW.rat - 0.15) { card("rat", 256, 256, RAT, [-0.1, 1.05, -16.9], 0.4, 0.4); text("A RAT?", [0, 1.95, -16.6], KW.rat - 0.08, 1.0, "#ff6a5a", 1.0); } }
      if (id === 11) { person("lefty", LEFTY, -2.6, -17.0, t > KW.life - 0.1 ? "pained" : "stern", { seed: 3, headTilt: 0 }); text("HIS LIFE", [-2.55, 2.15, -16.9], KW.life - 0.1, 0.7, "#ff6a5a", 1.2); }
      if (id === 13) { person("donnie", DONNIE, 2.0, -17.6, "smile", { seed: 1 }); person("lefty", LEFTY, 2.6, -18.2, "grin", { seed: 3, mirror: true }); text("THE BOSSES", [0, 2.2, -17.2], KW.bosses - 0.05, 1.5, "#ffd860", 1.2); }
      if (id === 15) { person("sonny", SONNY, 0.7, -18.5, "grin", { seed: 5, pose: { r: [0.6, -0.15, true] }, headTilt: 0 }); text("SONNY BLACK", [0.7, 2.25, -18.2], KW.sonny - 0.08, 1.0, "#ffd860", 1.7); text("A MEMBER", [0.7, 2.25, -18.2], KW.member - 0.08, 1.0, "#ffd860", 1.2); }
      if (id === 16 || id === 17) { if (id === 16) person("sonny", SONNY, 0.9, -18.4, "stern", { seed: 5, pose: { r: [-0.4, 0.05, true] } }); person("donnie", DONNIE, -1.0, -16.9, id === 17 ? "nervous" : "neutral", { seed: 1, headTilt: 0 });
        if (id === 16 && t > KW.job - 0.3) card("env", 256, 256, ENVELOPE, [-0.4, 0.95, -17.0], 0.32, 0.32);
        if (id === 17) { card("rival", 256, 276, PHOTO("rival"), [-0.42, 1.42, -16.55], 0.22, 0.24, { rot: -0.08 }); text("KILL A RIVAL", [-0.7, 1.9, -16.75], KW.kill - 0.06, 0.5, "#ff4a4a", 1.4); card("sw", 64, 64, SWEAT, [-0.78, 1.82, -16.8], 0.06, 0.06); } }
      if (id === 21) { smoke([0.5, 0.85, -16.5], 3, 0.4, 0.35); text("WEEKS LATER", [0, 1.95, -17.2], KW.weeks - 0.05, 1.2, "#ffffff", 0.95); text("VANISHED", [0, 1.95, -17.2], KW.vanished - 0.05, 1.25, "#ffd860", 1.2); }
      if (id === 23) { card("photo", 256, 276, PHOTO("fbi"), [0, 0.84, -17.25], 0.32, 0.34, { rot: 0.1 }); for (let k = 0; k < 3; k++) card("cash", 256, 256, CASH, [-0.5 + k * 0.5, 0.86, -17.0 - (k % 2) * 0.3], 0.34, 0.34);
        text("$500,000", [0.05, 1.35, -17.0], KW.half - 0.05, 0.5, "#7aff8a", 2.6); }
      if (id !== 15) smoke([0.4, 0.9, -17.4], 2, 0.4, 0.25); motes([0, 1.9, -17], 3, 10, 0.35, 0.02);
    } else if (id === 12) { // Donnie climbs (low angle by the social club)
      person("donnie", DONNIE, 21.2, -5.6, "grin", { seed: 1, y: SW, mode: "stroll", phase: t * 0.9, headTilt: 0 }); person("w4", WISE(4), 20.0, -6.4, "neutral", { seed: 204, y: SW }); person("w5", WISE(5), 22.4, -6.5, "neutral", { seed: 205, y: SW, mirror: true });
      text("CLIMBS", [21.2, 3.0, -5.8], KW.climbs - 0.05, 1.6, "#ffd860", 1.2);
    } else if (id === 18) { // the FBI pulls him out
      if (t < KW.out - 0.05) { const w = smooth(clamp01((t - KW.fbi2 - 0.1) / 0.7)); person("donnie", DONNIE, 1.2 - w * 0.7, -4.6 + w * 1.7, "nervous", { seed: 1, y: SW * (1 - w), mode: w > 0 && w < 1 ? "stroll" : "stand", phase: t * 1.2 }); }
      text("FBI", [0.6, 2.5, -2.4], KW.fbi2 - 0.05, 1.4, "#ffd860", 1.4); passers(3, -6.6, -5.0, 0.8, 6);
    } else if (id === 19 || id === 20) { // the agents tell Sonny
      person("sonny", SONNY, 0.4, -6.6, id === 20 ? "shock" : t > KW.really - 0.1 ? "shock" : "stern", { seed: 5, y: SW, headTilt: 0 });
      if (id === 19) { person("fbiA", FBI(0), 2.4, -5.3, "stern", { seed: 210, y: SW, mirror: true, pose: { l: [0.55, -0.1, true] } }); person("fbiB", FBI(1), 3.2, -5.6, "stern", { seed: 211, y: SW, mirror: true });
        if (t > KW.tell - 0.2) card("photoF", 256, 276, PHOTO("fbi"), [2.3, 1.55, -5.1], 0.34, 0.36); text("HE WAS FBI", [1.5, 2.55, -5.8], KW.really - 0.1, 1.3, "#ffd860", 1.4); }
      else { text("NO WAY", [0.4, 2.2, -6.5], KW.believe - 0.1, 0.55, "#ffffff", 1.0); card("sw", 64, 64, SWEAT, [0.62, 1.98, -6.4], 0.06, 0.06); }
      card("neonglow", 128, 128, COLGLOW("#ff4ab0"), [1.0, 3.0, -6.8], 2.4, 2.4, { soft: true, op: 0.4 });
    } else if (id === 22) { // the newspaper on the wet street
      card("news", 512, 340, NEWSPAPER, [-0.6, 0.06 + Math.sin(t * 2) * 0.02, -3.4], 0.7, 0.46, { rot: Math.sin(t * 1.3) * 0.05 }); steamAll();
    } else if (id === 24) { // a hundred mobsters to prison
      for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.1, z = -4.2 - (k % 2) * 0.4; person("pm" + k, WISE(k + 1), x, z, k % 2 ? "sad" : "stern", { seed: 260 + k, y: SW, pose: { l: [-0.3, 0.35, false], r: [-0.3, 0.35, false] } }); person("cop" + k, COP(k), x + 0.55, z - 0.3, "stern", { seed: 270 + k, y: SW, mirror: true });
        card("cuff", 256, 256, CUFFS, [x, 1.05, z + 0.12], 0.16, 0.16); }
      const blink = Math.floor(t * 5) % 2; card("pg1", 128, 128, COLGLOW(blink ? "#ff2030" : "#2a5aff"), [-6, 1.7, 1.8], 2.2, 2.2, { soft: true, op: 0.8 }); card("pg2", 128, 128, COLGLOW(blink ? "#2a5aff" : "#ff2030"), [1.5, 1.7, 1.8], 2.2, 2.2, { soft: true, op: 0.8 });
      text("100+ TO PRISON", [0, 2.7, -3.0], KW.hundred - 0.05, 2.3, "#ffd860", 2.2);
    }

    // ---- cards -> meshes ----
    let ai = 0;
    for (const p of cards) {
      const a = this.actor(ai++), d = cam.position.distanceTo(this.v.set(p.at[0], p.at[1] + 1.2, p.at[2]));
      const [w, h, k] = tier(d);
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(...p.at);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), p.roll ?? 0);
      const s2 = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -s2 : s2, s2, s2); a.mesh.castShadow = true;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of fxc) {
      if (p.w <= 0.0005) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.soft.opacity = p.op ?? 1; e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
      if (p.yaw) { e2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), 0); if (p.key === "shadow") e2.mesh.rotation.set(-Math.PI / 2, 0, 0); }
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1); e2.mesh.castShadow = false;
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    void E; void SCENES;
    return focus;
  }
}

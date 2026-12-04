// "Tulip Mania": the canal town at night (square, canal, quays, tavern with a real room, bakery, weaver, flower shop,
// cheese shop, the canal mansion, the clock tower), the moonlit tulip field.  Cast in 1630s Dutch dress: ruffs,
// wide-brim buckle hats, striped doublets.  Lighting: moonlight + warm lamps/windows (glow sprites) + snow in February.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pen, bodyFront, Expr, Outfit, setStyle, INK } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle } from "../lamp/ltoon";
import { skyDome, setSky } from "../ladder/lparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, placeOf, TOWN, FIELD, INSIDE, SNOW, DOF, endOf, clamp01, smooth } from "./tstory";
import { dutchHouse, tavernRoom, chalkTex, clockTower, canal, ground, lampPost, tree, boat, barrel, crate, stall, scale, miniHouse, heroTulip, tulipField, windmill, soilCut, Build, lam, ink, hh, Gable, Shop } from "./tparts";
import { ctex } from "../bridge/paint";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit" | "fall"; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; pose?: Pz; roll?: number; scale?: number; mirror?: boolean; noShadow?: boolean };

// ---------------- the cast (1630s Holland) ----------------
const TRADER: Outfit = { jacket: "#7a1a3a", pattern: "stripes", patternCol: "#e8c45a", pants: "#2a2030", boots: "#1e1418", ruff: true, hat: "brimhat", cap: "#1e1a26", moustache: "#3a2414", stache: "handlebar",
  beard: "#3a2414", beardStyle: "goatee", belt: "#c8a040", buttons: "#e8c45a", cape: "#2a1a3a", skin: "#f0c8a0", brows: "thin", build: "tall" };
const RICH: Outfit = { jacket: "#2a3a5a", pants: "#2a2a30", boots: "#1e1418", vest: "#e8dcc4", chain: true, ruff: true, hat: "brimhat", cap: "#3a2a1a", moustache: "#8a8a8a", stache: "walrus", medal: "#e8c45a", skin: "#f4d0b0", brows: "bushy", browCol: "#8a8a8a", build: "round" };
const BAKER: Outfit = { jacket: "#f4efe6", pants: "#6a4a2a", boots: "#3a2414", vest: "#ffffff", hat: "cap", cap: "#f8f4ec", moustache: "#3a2414", stache: "walrus", brows: "bushy", skin: "#f0c0a0", build: "round", scarf: "#c8302a" };
const WEAVER: Outfit = { jacket: "#2a5a9a", dress: "#2a5a9a", pattern: "dots", patternCol: "#f6e2a0", pants: "#2a2a3a", boots: "#4a2e1a", hat: "bonnet", scarf: "#f4efe2", hair: "#c8862a", hairStyle: "ponytail", skin: "#f4d0b0", build: "thin" };
const SWEEP: Outfit = { jacket: "#2a2a30", pants: "#1e1e24", boots: "#1a1416", hat: "tophat", scarf: "#c8302a", suspenders: "#8a2a2a", beard: "#3a3a3a", beardStyle: "stubble", skin: "#e0b48a", brows: "uni", build: "lanky" };
const SELLER: Outfit = { jacket: "#5a4a3a", pants: "#3a3030", boots: "#2a1a10", ruff: true, hat: "brimhat", cap: "#5a4030", glasses: "round", moustache: "#5a3420", stache: "pencil", brows: "thin", skin: "#f0c8a0", build: "thin" };
const AUCTION: Outfit = { jacket: "#8a1a2a", pattern: "zigzag", patternCol: "#e8c45a", pants: "#2a2020", boots: "#1e1418", chain: true, ruff: true, hat: "brimhat", cap: "#1e1a26", beard: "#5a3420", beardStyle: "full", moustache: "#5a3420", stache: "walrus", brows: "bushy", skin: "#f0c0a0", build: "stout" };
const KEEPER: Outfit = { jacket: "#6a4a2a", pants: "#3a2a1a", boots: "#2a1a10", vest: "#e8e0d0", hat: "hair", hair: "#2a1c14", hairStyle: "bald", beard: "#2a1c14", beardStyle: "chops", brows: "bushy", skin: "#e0b48a", build: "big" };
const SCHOLAR = (i: number): Outfit => ({ jacket: ["#1e1e3a", "#3a1e1e"][i % 2], pants: "#2a2a2a", boots: "#2a1a10", dress: ["#1e1e3a", "#3a1e1e"][i % 2], ruff: true, hat: i % 2 ? "brimhat" : "cap", cap: "#1a1a1a", skin: ["#f0c8a0", "#e0b48a"][i % 2],
  beard: ["#d8d8d8", "#5a3420"][i % 2], beardStyle: i % 2 ? "forked" : "wizard", glasses: i % 2 ? "monocle" : "round", brows: "long", browCol: i % 2 ? undefined : "#d8d8d8", build: i % 2 ? "thin" : "lanky" });
const COLS = ["#7a1a3a", "#2a4a7a", "#2a6a4a", "#8a5a1a", "#5a2a6a", "#1e2a3a", "#8a2a1a", "#3a5a5a"];
const TOWNIE = (i: number): Outfit => i % 3 === 1 ? // women: dresses, aprons, bonnets
  { jacket: COLS[i % 8], dress: COLS[i % 8], pants: "#2a2a2a", boots: "#3a2414", hat: i % 2 ? "bonnet" : "hair", hair: ["#5a3420", "#1c1410", "#c8862a", "#8a4a22"][i % 4], hairStyle: i % 4 ? "ponytail" : undefined,
    scarf: "#f4efe2", ruff: i % 5 === 0, pattern: i % 4 === 2 ? "dots" : undefined, patternCol: "#f6e2a0", skin: ["#f0c8a0", "#e0b48a", "#f4d0b0", "#d8a878"][i % 4], build: (["thin", "adult", "round", "tall", "tiny"] as const)[i % 5] }
  : { jacket: COLS[(i * 3) % 8], pants: ["#2a2a30", "#3a2a1a", "#2a3040"][i % 3], boots: "#1e1418", ruff: i % 2 === 0, scarf: i % 2 ? "#e8e2d6" : undefined, hat: i % 4 === 3 ? "tophat" : i % 4 === 2 ? "hair" : "brimhat", cap: ["#1e1a26", "#3a2a1a", "#2a3a2a", "#4a1a2a"][(i >> 1) % 4],
    hair: ["#3a2414", "#1c1410", "#c8862a", "#8a8a8a"][(i >> 1) % 4], hairStyle: (["curls", "spiky", undefined, "bald", "pompadour"] as const)[(i >> 1) % 5], beard: i % 5 === 2 ? "#5a3420" : i % 5 === 4 ? "#8a8a8a" : undefined, beardStyle: (["full", "goatee", "chops", "forked"] as const)[(i >> 1) % 4],
    moustache: i % 4 === 0 ? "#3a2414" : undefined, stache: (["handlebar", "walrus", "pencil"] as const)[i % 3], vest: i % 3 === 0 ? "#c8a060" : undefined, belt: "#3a2414", buttons: "#e8c45a", glasses: i % 7 === 3 ? "round" : undefined,
    skin: ["#f0c8a0", "#e0b48a", "#f4d0b0", "#d8a878"][(i >> 1) % 4], pattern: i % 6 === 4 ? "stripes" : i % 9 === 5 ? "plaid" : undefined, patternCol: "#e8c45a", build: (["adult", "stout", "lanky", "big", "tall", "round", "thin", "tiny"] as const)[(i >> 1) % 8] };

// ---------------- painted cards ----------------
const TXT = (word: string, col = "#ffe8c0") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = 150; g.font = `900 ${fs}px Georgia, serif`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px Georgia, serif`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = "rgba(20,10,24,0.95)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const GLOWT = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,230,170,1)"); gr.addColorStop(0.25, "rgba(255,190,110,0.55)"); gr.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOTE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.35, "rgba(255,226,170,0.55)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(10,6,20,0.55)"); gr.addColorStop(1, "rgba(10,6,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOON = (p: Pen) => { const g = p.g; const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(220,230,255,0.55)"); gr.addColorStop(1, "rgba(220,230,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f6f2e0"; g.beginPath(); g.arc(128, 128, 52, 0, 7); g.fill(); g.fillStyle = "rgba(180,180,170,0.55)"; for (const [x, y, r] of [[110, 112, 10], [148, 140, 13], [122, 150, 7], [140, 104, 5]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const outline = (g: CanvasRenderingContext2D, w = 8) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
const OX = (p: Pen) => { const g = p.g; g.fillStyle = "#8a5a32"; g.beginPath(); g.ellipse(290, 200, 190, 95, 0, 0, 7); g.fill(); outline(g, 10);
  for (const x of [150, 210, 360, 420]) { g.fillStyle = "#6a4224"; g.fillRect(x, 270, 34, 110); g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(x, 270, 34, 110); g.fillStyle = INK; g.fillRect(x - 3, 368, 40, 16); }
  g.fillStyle = "#f4ead8"; g.beginPath(); g.ellipse(300, 150, 70, 40, 0.1, 0, 7); g.fill(); g.fillStyle = "#8a5a32"; g.beginPath(); g.ellipse(500, 170, 72, 64, 0, 0, 7); g.fill(); outline(g, 10);
  g.fillStyle = "#e8b090"; g.beginPath(); g.ellipse(540, 200, 40, 30, 0, 0, 7); g.fill(); outline(g, 7); g.fillStyle = INK; g.beginPath(); g.arc(530, 200, 5, 0, 7); g.arc(552, 200, 5, 0, 7); g.fill(); g.beginPath(); g.arc(495, 150, 8, 0, 7); g.fill();
  g.fillStyle = "#f4ead8"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(480 + s * 30, 115); g.quadraticCurveTo(480 + s * 80, 90, 480 + s * 70, 60); g.quadraticCurveTo(480 + s * 55, 95, 480 + s * 20, 112); g.fill(); outline(g, 6); }
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(100, 180); g.quadraticCurveTo(70, 240, 90, 300); g.stroke(); };
const PIG = (p: Pen) => { const g = p.g; g.fillStyle = "#f4a8b0"; g.beginPath(); g.ellipse(250, 180, 160, 100, 0, 0, 7); g.fill(); outline(g, 10);
  for (const x of [150, 200, 300, 350]) { g.fillStyle = "#e8909a"; g.fillRect(x, 250, 30, 60); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(x, 250, 30, 60); }
  g.fillStyle = "#f8b8c0"; g.beginPath(); g.ellipse(400, 150, 50, 42, 0, 0, 7); g.fill(); outline(g, 8); g.fillStyle = INK; g.beginPath(); g.arc(392, 150, 5, 0, 7); g.arc(410, 150, 5, 0, 7); g.fill(); g.beginPath(); g.arc(360, 110, 7, 0, 7); g.fill();
  g.fillStyle = "#f4a8b0"; g.beginPath(); g.moveTo(330, 90); g.lineTo(355, 50); g.lineTo(370, 95); g.fill(); outline(g, 6); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(85, 160, 18, 0, 5); g.stroke(); };
const SHEEP = (p: Pen) => { const g = p.g; g.fillStyle = "#f4f0e6"; for (const [x, y, r] of [[180, 180, 70], [260, 150, 80], [340, 180, 70], [220, 230, 60], [310, 230, 60], [130, 210, 50], [380, 220, 50]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); outline(g, 9); g.fillStyle = "#f4f0e6"; g.beginPath(); g.arc(x, y, r - 4, 0, 7); g.fill(); }
  for (const x of [190, 240, 300, 350]) { g.fillStyle = INK; g.fillRect(x, 270, 22, 70); } g.fillStyle = "#2a2430"; g.beginPath(); g.ellipse(440, 160, 46, 56, 0.2, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(450, 150, 9, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(452, 152, 4.5, 0, 7); g.fill(); };
const MUG = (p: Pen) => { const g = p.g; g.fillStyle = "#a8aab0"; g.fillRect(60, 70, 120, 160); g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(60, 70, 120, 160); g.beginPath(); g.arc(190, 150, 34, -1.3, 1.3); g.stroke();
  g.fillStyle = "#fff4dc"; g.beginPath(); g.ellipse(120, 70, 74, 30, 0, 0, 7); g.fill(); outline(g, 8); g.fillStyle = "#e8b040"; g.fillRect(64, 100, 112, 10); };
const BREAD = (p: Pen) => { const g = p.g; g.fillStyle = "#d89a4a"; g.beginPath(); g.ellipse(128, 128, 100, 56, -0.2, 0, 7); g.fill(); outline(g, 8); g.strokeStyle = "#8a5420"; g.lineWidth = 6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(70 + k * 36, 100 + k * 8); g.lineTo(90 + k * 36, 150 + k * 4); g.stroke(); } };
const YARN = (p: Pen) => { const g = p.g; g.fillStyle = "#c8304a"; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.fill(); outline(g, 8); g.strokeStyle = "#e8607a"; g.lineWidth = 5; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(128, 128, 86, 24 + Math.abs(k) * 10, k * 0.45, 0, 7); g.stroke(); }
  g.strokeStyle = "#c8304a"; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 180); g.quadraticCurveTo(240, 230, 210, 250); g.stroke(); };
const BRUSH = (p: Pen) => { const g = p.g; g.fillStyle = "#6a4426"; g.fillRect(118, 60, 20, 190); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(118, 60, 20, 190);
  g.fillStyle = "#1e1a20"; for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; g.beginPath(); g.ellipse(128 + Math.cos(a) * 44, 50 + Math.sin(a) * 44, 22, 6, a, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 50, 30, 0, 7); g.fill(); };
const CONTRACT = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#f2e2b8"; g.beginPath(); g.moveTo(30, 20); g.lineTo(226, 30); g.lineTo(220, 300); g.lineTo(36, 290); g.closePath(); g.fill(); outline(g, 7);
  g.fillStyle = "#3a2414"; for (let k = 0; k < 7; k++) g.fillRect(56, 60 + k * 26, 140 - (k % 3) * 24, 5); g.strokeStyle = "#c8203a"; g.lineWidth = 5; g.beginPath(); g.moveTo(150, 250); g.quadraticCurveTo(140, 230, 150, 214); g.quadraticCurveTo(162, 230, 150, 250); g.stroke();
  g.fillStyle = "#c8202a"; g.beginPath(); g.arc(80, 252, 18, 0, 7); g.fill(); g.restore(); };
const BULB = (p: Pen) => { const g = p.g; g.strokeStyle = "#d8c8a0"; g.lineWidth = 4; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(128 + k * 6, 200); g.quadraticCurveTo(128 + k * 14, 225, 128 + k * 18, 250); g.stroke(); }
  g.fillStyle = "#c8a070"; g.beginPath(); g.moveTo(128, 50); g.bezierCurveTo(200, 110, 200, 200, 128, 205); g.bezierCurveTo(56, 200, 56, 110, 128, 50); g.fill(); outline(g, 8);
  g.strokeStyle = "rgba(120,70,40,0.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 60); g.quadraticCurveTo(150, 130, 132, 200); g.stroke(); g.fillStyle = "#6aa04a"; g.beginPath(); g.moveTo(122, 58); g.quadraticCurveTo(128, 20, 140, 10); g.quadraticCurveTo(136, 40, 134, 60); g.fill(); outline(g, 5); };
const COIN = (p: Pen) => { const g = p.g; g.fillStyle = "#f2c23a"; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); outline(g, 7); g.strokeStyle = "#b8862a"; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(48, 44, 14, 6, -0.6, 0, 7); g.fill(); };
const QMARK = (p: Pen) => { const g = p.g; g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(128, 118, 110, 90, 0, 0, 7); g.fill(); outline(g, 8); for (const [x, y, r] of [[60, 220, 16], [36, 246, 9]] as [number, number, number][]) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); outline(g, 6); }
  g.setLineDash([10, 9]); g.strokeStyle = "#c8203a"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 175); g.lineTo(128, 120); g.moveTo(128, 120); g.bezierCurveTo(90, 120, 96, 60, 128, 52); g.bezierCurveTo(160, 60, 166, 120, 128, 120); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#1c1226"; g.font = "900 90px Georgia, serif"; g.textAlign = "center"; g.fillText("?", 190, 150); };
const VIRUS = (k: number) => (p: Pen) => { const g = p.g; const col = ["#7ac83a", "#b84ad8", "#e8603a"][k % 3]; g.save(); g.translate(64, 64);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(Math.cos(a) * 54, Math.sin(a) * 54, 8, 0, 7); g.fill(); outline(g, 4); }
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); outline(g, 7); g.fillStyle = INK; g.beginPath(); g.arc(-10, -4, 5, 0, 7); g.arc(10, -4, 5, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.arc(0, 8, 9, 0.2, Math.PI - 0.2); g.stroke(); g.restore(); };
const SNOWF = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(240,245,255,0.7)"); gr.addColorStop(1, "rgba(240,245,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); };
const SWEAT = (p: Pen) => { const g = p.g; g.fillStyle = "#9ad8ff"; g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(56, 40, 32, 58); g.quadraticCurveTo(8, 40, 32, 6); g.fill(); outline(g, 5); };
const GAVEL = (p: Pen) => { const g = p.g; g.save(); g.translate(128, 128); g.rotate(-0.6); g.fillStyle = "#6a3a20"; g.fillRect(-8, -10, 16, 120); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(-8, -10, 16, 120); g.fillStyle = "#8a4a28"; g.fillRect(-55, -55, 110, 46); g.strokeRect(-55, -55, 110, 46); g.restore(); };
const STREAK = (p: Pen) => { const g = p.g, gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(255,200,120,0)"); gx.addColorStop(0.5, "rgba(255,200,120,0.9)"); gx.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = gy; g.fillRect(0, 0, 64, 256); g.globalCompositeOperation = "source-over";
  g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,0.5)"; for (let y = 10; y < 256; y += 18) g.fillRect(0, y, 64, 6); g.globalCompositeOperation = "source-over"; };
const WIND = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(220,230,255,0.75)"; g.lineWidth = 6; g.lineCap = "round"; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(10, 40 + k * 40); g.bezierCurveTo(80, 20 + k * 40, 160, 70 + k * 40, 230, 30 + k * 40); g.stroke(); } };
const SPLASH = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(200,220,255,0.9)"; for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; g.beginPath(); g.ellipse(64 + Math.cos(a) * 40, 90 + Math.sin(a) * 50, 7, 14, a + Math.PI / 2, 0, 7); g.fill(); } g.fillStyle = "rgba(200,220,255,0.5)"; g.beginPath(); g.ellipse(64, 100, 50, 12, 0, 0, 7); g.fill(); };

type MD = { top: string; hor: string; moon: string; moonI: number; hemi: number; hemiSky: string; hemiGnd: string; dir: V3; ch: V3; fog: [number, number]; fogC: string };
const NIGHT: MD = { top: "#122a6a", hor: "#4a5aa8", moon: "#b8c8ff", moonI: 1.7, hemi: 1.15, hemiSky: "#7a8ad8", hemiGnd: "#3a3040", dir: [-0.45, 0.62, 0.55], ch: [1.02, 1.0, 1.06], fog: [45, 280], fogC: "#3a4a8a" };
const INSIDE_MD: MD = { ...NIGHT, moonI: 0.2, hemi: 0.55, hemiSky: "#ffcf98", hemiGnd: "#4a2a1a", ch: [1.08, 0.97, 0.88], fog: [30, 200], fogC: "#2a1a14" };
const FIELD_MD: MD = { ...NIGHT, top: "#12286a", hor: "#5a6ab0", moonI: 1.8, hemi: 1.2, dir: [0.35, 0.5, -0.8], fog: [25, 220], fogC: "#4a5a9a" };
const SNOW_MD: MD = { ...NIGHT, hor: "#6a7ab0", fogC: "#5a68a0", fog: [22, 170], hemi: 1.25 };

export class TWorld {
  root = new THREE.Group();
  focusDist = 5; blur = 0; motion: [number, number] = [0, 0];
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private moon: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private pts: THREE.PointLight[] = [];
  private sky: THREE.Mesh; private sets: Record<string, THREE.Group> = {}; private v = new THREE.Vector3();
  private lampsW: V3[] = []; private glows!: THREE.Points; private stars!: THREE.Points; private snow!: THREE.Points; private snowPos!: Float32Array;
  private sc!: { g: THREE.Group; beam: THREE.Group; pans: THREE.Group[] }; private hero!: ReturnType<typeof heroTulip>; private heroMats: THREE.MeshLambertMaterial[] = []; private heroBase: THREE.Color[] = [];
  private chalk!: THREE.Mesh; private hub!: THREE.Group; private prevCam: { pos: THREE.Vector3; q: THREE.Quaternion } | null = null; private podium!: THREE.Object3D;
  private barter: Record<string, THREE.Object3D> = {}; private stall2!: THREE.Object3D; private caseG!: THREE.Group; private ladder!: THREE.Object3D; private studyDesk!: THREE.Object3D;

  constructor() {
    setStyle({ outline: 1.55, limbs: 1.15, head: 1.03 });
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#5a6ab8", "#2a2030", 0.7);
    this.moon = new THREE.DirectionalLight("#a8baff", 1.1); this.moon.castShadow = true; this.moon.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.moon, this.moon.target);
    for (let k = 0; k < 4; k++) { const p = new THREE.PointLight("#ffb466", 0, 14, 1.5); R.add(p); this.pts.push(p); }
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    const set = (name: string, o: V3) => { const g = new THREE.Group(); g.position.set(...o); R.add(g); this.sets[name] = g; return g; };
    const add = (g: THREE.Group, ob: THREE.Object3D, x: number, y: number, z: number, ry = 0, s = 1) => { ob.position.set(x, y, z); ob.rotation.y = ry; ob.scale.setScalar(s); g.add(ob); return ob; };
    const glowList: V3[] = [], lampGlow: V3[] = [];
    const collect = (ob: THREE.Object3D, into = glowList) => { ob.updateMatrixWorld(true); const ls = (ob.userData.lights as V3[] | undefined) ?? []; for (const l of ls) { const v = new THREE.Vector3(...l).applyMatrix4(ob.matrixWorld); into.push([v.x, v.y, v.z]); } };

    // ================= TOWN =================
    { const g = set("TOWN", TOWN);
      g.add(ground(-44, 44, -18, 44));
      g.add(canal(-48, 48, -18, 8, -7));
      // row A across the canal (fronts face +z at z = -27.5), with the mansion and a gap for the clock tower
      const rowA: [number, number, Gable, Shop, any?][] = [[4.6, 4, "step", null], [5.0, 4, "neck", null], [4.4, 3, "bell", null], [5.4, 5, "step", null], [4.2, 4, "spout", null], [4.8, 4, "neck", null], [9.0, 4, "bell", null, { stoneFront: "#e4dccb", litK: 0.85 }],
        [4.6, 4, "step", null], [4.6, 3, "neck", null], [0, 0, "step", null], [5.2, 4, "bell", null], [4.4, 4, "step", null], [5.0, 3, "neck", null]];
      let x = -30.6; rowA.forEach(([w, fl, gb, sh, op], k) => { if (w === 0) { x += 7; return; } const h = dutchHouse(40 + k, w, fl, gb, sh, op ?? {}); add(g, h, x + w / 2, 0, -27.5); collect(h); x += w + 0.02; });
      { const ct = clockTower(); add(g, ct, 19.5, 0, -31.2); collect(ct); }
      // left row B (fronts face +x at x = -14): house, bakery, weaver, TAVERN, house, house, house
      const rowB: [number, number, Gable, Shop][] = [[5, 4, "step", null], [5.2, 3, "neck", "bakery"], [4.6, 3, "bell", "weaver"], [8, 4, "step", "tavern"], [4.4, 4, "spout", null], [5, 4, "neck", null], [3.8, 3, "bell", null]];
      let z = 18; rowB.forEach(([w, fl, gb, sh], k) => { const h = dutchHouse(10 + k, w, fl, gb, sh === "weaver" ? null : sh); add(g, h, -14, 0, z - w / 2, Math.PI / 2); collect(h);
        if (sh === "tavern") { const room = tavernRoom(w); h.add(room); collect(room);
          this.chalk = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.55), new THREE.MeshBasicMaterial({ map: chalkTex(["100", "200", "400", "800"], 0) })); this.chalk.position.set(-w / 2 + 0.42, 2.05, -4.2); this.chalk.rotation.y = Math.PI / 2; h.add(this.chalk);
          const pd = new Build(); pd.mat("w", lam("#5a3420")).mat("c", lam("#8a2a2a")); pd.box("w", [-0.6, 0, -0.5], [0.6, 0.3, 0.5]); pd.box("w", [-0.35, 0.3, -0.25], [0.35, 1.1, 0.25]); pd.box("c", [-0.42, 1.1, -0.32], [0.42, 1.16, 0.32]);
          this.podium = pd.done(true); this.podium.position.set(0.0, 0, -7.2); h.add(this.podium); }
        z -= w + 0.02; });
      // right row C (fronts face -x at x = 14): house, FLOWER SHOP, house, CHEESE shop, house, house, house
      const rowC: [number, number, Gable, Shop][] = [[5.4, 4, "bell", null], [5.6, 3, "step", "flower"], [4.6, 4, "neck", null], [5.2, 3, "spout", "cheese"], [5, 4, "step", null], [4.4, 3, "bell", null], [3.8, 4, "neck", null]];
      z = 18; rowC.forEach(([w, fl, gb, sh], k) => { const h = dutchHouse(20 + k, w, fl, gb, sh); add(g, h, 14, 0, z - w / 2, -Math.PI / 2); collect(h); z -= w + 0.02; });
      // back row D (fronts face -z at z = 24)
      x = -14.5; [[5, 4, "neck"], [4.6, 4, "step"], [5.4, 3, "bell"], [4.8, 4, "spout"], [5, 4, "step"], [4.4, 3, "neck"]].forEach(([w, fl, gb], k) => { const h = dutchHouse(30 + k, w as number, fl as number, gb as Gable); add(g, h, x + (w as number) / 2, 0, 24, Math.PI); collect(h); x += (w as number) + 0.02; });
      // the city beyond (roofs on every side, cheaper houses)
      for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2, r = 46 + hh(k, 3) * 16, hx = Math.cos(a) * r, hz = Math.sin(a) * r - 4; if (hz < -30 && Math.abs(hx) < 40) continue;
        const h = dutchHouse(60 + k, 5 + hh(k, 1) * 1.5, 3 + (k % 2), (["step", "neck", "bell", "spout"] as Gable[])[k % 4], null, { simple: true, litK: 0.4 }); add(g, h, hx, 0, hz, -a - Math.PI / 2); collect(h); }
      // lamps, trees, boats, barrels, carts, stalls, the scale
      for (const [lx, lz] of [[-11, -16.6], [11, -16.6], [-7.5, 10.5], [7.5, 10.5], [-12.2, -4.8], [12.2, 4.2], [-11, -25.2], [3, -25.2]] as [number, number][]) { const lp = lampPost(); add(g, lp, lx, 0, lz); collect(lp, lampGlow); this.lampsW.push([lx, 3.5, lz]); }
      for (const [tx, tz, s] of [[-21, -16.8, 5.2], [20, -16.8, 5.4], [-24, -25.4, 5], [25, -25.4, 5.6]] as [number, number, number][]) add(g, tree(Math.round(tx), s), tx, 0, tz);
      add(g, boat("#2a4a6a"), -16, -0.85, -21.2, 0.1); add(g, boat("#7a2a2a"), 12, -0.85, -23.4, -0.15);
      for (const [bx, bz] of [[-12.6, 8.2], [12.3, -3.2], [-12.4, -10.4], [12.4, 12.6], [-12.6, 16.6]] as [number, number][]) add(g, barrel(), bx, 0, bz);
      for (const [cx, cz] of [[-12.5, -12.6], [12.4, -8.6], [-12.6, 2.4]] as [number, number][]) add(g, crate(), cx, 0, cz);
      { const st = stall("#c8304a", "#f4ece0"); add(g, st, 6.5, 0, -6, 0); const tf = tulipField(-1.45, 1.45, -0.42, 0.42, 4, 14, ["#e8203a", "#f2c23a", "#f070a0", "#f4f1ea", "#a83ad8"]); tf.position.set(6.5, 0.96, -6); tf.scale.setScalar(1.15); g.add(tf); }
      { const st = stall("#2a6ad0", "#f2c23a"); this.stall2 = add(g, st, -8.4, 0, 6.4, 0.5); }
      for (const [bx, bz] of [[9.6, -7.6]] as [number, number][]) { const bk = new Build(); bk.mat("t", lam("#7a6a5a")); bk.geo("t", new THREE.CylinderGeometry(0.28, 0.22, 0.5, 10), [0, 0.25, 0]); const bg = bk.done(true); add(g, bg, bx, 0, bz);
        const tf = tulipField(-0.18, 0.18, -0.18, 0.18, 3, 4, [["#e8203a", "#f2c23a", "#f070a0"][Math.round(bx) % 3]]); tf.position.set(bx, 0.32, bz); g.add(tf); }
      this.sc = scale(); add(g, this.sc.g, 0, 0, 4);
      { const pot = new Build(); pot.mat("t", lam("#b8603a")); pot.geo("t", new THREE.CylinderGeometry(0.16, 0.12, 0.26, 12), [0, 0.13, 0]); const pg = pot.done(true); pg.position.set(0, -1.09, 0); this.sc.pans[0].add(pg);
        const ht = heroTulip(); ht.g.position.set(0, -0.83, 0); ht.g.scale.setScalar(1.5); this.sc.pans[0].add(ht.g); const mh = miniHouse(); mh.scale.setScalar(0.1); mh.position.set(0, -1.09, 0.12); this.sc.pans[1].add(mh); }
      // the Semper Augustus glass case outside the flower shop
      { const cg = new THREE.Group(), b = new Build(); b.mat("w", lam("#3a2014")).mat("v", lam("#8a1a2a")).mat("g", lam("#d8a83a")); b.box("w", [-0.32, 0, -0.32], [0.32, 1.0, 0.32]); b.box("w", [-0.38, 0.95, -0.38], [0.38, 1.02, 0.38]); b.box("v", [-0.26, 1.02, -0.26], [0.26, 1.08, 0.26]);
        b.box("g", [-0.16, 0.55, 0.32], [0.16, 0.7, 0.34]); cg.add(b.done()); const ht = heroTulip(); ht.g.position.y = 1.08; cg.add(ht.g);
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.78, 24, 1, true), new THREE.MeshLambertMaterial({ color: "#cfe4ff", transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); glass.position.y = 1.47; cg.add(glass);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#cfe4ff", transparent: true, opacity: 0.2, depthWrite: false })); cap.position.y = 1.86; cg.add(cap);
        this.caseG = cg; add(g, cg, 12.5, 0, 9.5); }
      // the barter pile (shown in shots 13-14): crate + cushion + bulb + silver cup, wine barrels, cheese wheels, a bed
      { const b = new Build(); b.mat("w", lam("#9a6a3a")).mat("c", lam("#8a1a2a")).mat("bulb", lam("#c8a070")).mat("s", lam("#cfd4dc")); b.box("w", [-0.45, 0, -0.45], [0.45, 0.7, 0.45]); b.box("c", [-0.3, 0.7, -0.3], [0.3, 0.8, 0.3]);
        b.geo("bulb", new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.06, 0.01), new THREE.Vector2(0.075, 0.05), new THREE.Vector2(0.05, 0.11), new THREE.Vector2(0.012, 0.15), new THREE.Vector2(0.004, 0.17)], 12), [0, 0.8, 0]);
        const cup = add(g, (() => { const cb = new Build(); cb.mat("s", lam("#d8dce4")); cb.geo("s", new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.07, 0), new THREE.Vector2(0.07, 0.015), new THREE.Vector2(0.015, 0.03), new THREE.Vector2(0.015, 0.11), new THREE.Vector2(0.06, 0.14), new THREE.Vector2(0.075, 0.24), new THREE.Vector2(0.07, 0.25)], 16)); return cb.done(true); })(), -3.6, 0.7, -6.9);
        this.barter.cup = cup; this.barter.crate = add(g, b.done(true), -4, 0, -7);
        const wb = new THREE.Group(); const b1 = barrel(); b1.position.set(0, 0, 0); const b2 = barrel(); b2.position.set(0.8, 0, 0.2); wb.add(b1, b2); this.barter.wine = add(g, wb, -2.4, 0, -11.2);
        const ch = new Build(); ch.mat("y", lam("#f2c23a")).mat("r", lam("#c8302a")); for (let k = 0; k < 3; k++) { ch.geo("y", new THREE.CylinderGeometry(0.34, 0.34, 0.2, 18), [0, 0.1 + k * 0.21, 0]); ch.geo("r", new THREE.CylinderGeometry(0.345, 0.345, 0.03, 18), [0, 0.2 + k * 0.21, 0]); } this.barter.cheese = add(g, ch.done(true), -6.3, 0, -8.4);
        const bd = new Build(); bd.mat("w", lam("#6a3a20")).mat("m", lam("#f4efe6")).mat("r", lam("#9a2a3a")); bd.box("w", [-0.8, 0, -1.05], [0.8, 0.45, 1.05]); bd.box("w", [-0.8, 0, -1.1], [0.8, 1.15, -0.98]); bd.box("m", [-0.75, 0.45, -0.98], [0.75, 0.62, 1.0]); bd.box("r", [-0.78, 0.58, -0.2], [0.78, 0.66, 1.02]); bd.box("m", [-0.5, 0.62, -0.95], [0.5, 0.78, -0.55]);
        this.barter.bed = add(g, bd.done(true), -3.2, 0, -12.6, 0.35); }
      // the chimney sweep's ladder against the first house in row B
      { const b = new Build(); b.mat("w", lam("#8a5a32")); for (const s of [-1, 1]) b.box("w", [s * 0.25 - 0.04, 0, -0.04], [s * 0.25 + 0.04, 4.6, 0.04]); for (let k = 0; k < 13; k++) b.box("w", [-0.25, 0.3 + k * 0.34, -0.03], [0.25, 0.34 + k * 0.34, 0.03]);
        this.ladder = b.done(true); this.ladder.position.set(-13.3, 0, 14.0); this.ladder.rotation.set(0, Math.PI / 2, 0.2); g.add(this.ladder); }
      // the historians' desk by the quay lamp
      { const b = new Build(); b.mat("w", lam("#5a3420")).mat("b1", lam("#7a1a2a")).mat("b2", lam("#2a4a7a")).mat("p", lam("#f2e6c8")).mat("c", lam("#f4efe2")); b.box("w", [-0.6, 0.72, -0.38], [0.6, 0.78, 0.38]); for (const sx of [-0.52, 0.52]) for (const sz of [-0.3, 0.3]) b.box("w", [sx - 0.04, 0, sz - 0.04], [sx + 0.04, 0.72, sz + 0.04]);
        b.box("b1", [-0.45, 0.78, -0.2], [-0.15, 0.86, 0.15]); b.box("b2", [-0.42, 0.86, -0.18], [-0.18, 0.92, 0.12]); b.box("p", [0.0, 0.78, -0.15], [0.42, 0.8, 0.18]); b.geo("c", new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), [0.35, 0.87, -0.2]);
        this.studyDesk = b.done(true); this.studyDesk.position.set(-10.7, 0, -14.9); g.add(this.studyDesk); glowList.push([-10.35, 1.0, -15.1]); }
      // water streaks under lamps and lit windows across the canal (one additive mesh)
      { const geos: THREE.BufferGeometry[] = []; for (const [lx, , lz] of [...lampGlow.filter((l) => l[2] < -15), ...glowList.filter((l) => l[2] < -27 && l[2] > -28.2 && l[1] < 9)]) { const pg = new THREE.PlaneGeometry(0.28 + hh(lx, 1) * 0.2, 3.4); pg.rotateX(-Math.PI / 2); pg.translate(lx, -0.83, -23.6 + hh(lx, 2) * 0.6); geos.push(pg); }
        if (geos.length) { const mg = mergeGeometries(geos); const sm = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ map: ctex("t_streak", 64, 256, (c) => { const p = { g: c } as unknown as Pen; STREAK(p); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); sm.layers.set(NOINK); g.add(sm); } }
    }
    // ================= FIELD =================
    { const g = set("FIELD", FIELD);
      const gm = lam("#2e4a2a"); const plane = (x0: number, x1: number, z0: number, z1: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), gm); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); };
      plane(-300, 300, -300, 6); plane(-300, 300, 8.2, 300); plane(-300, 1.2, 6, 8.2); plane(4.8, 300, 6, 8.2);
      add(g, soilCut(), 3, 0, 6);
      const cols = ["#e8203a", "#f2c23a", "#f070a0", "#f4f1ea", "#e8603a", "#a83ad8"];
      g.add(tulipField(-30, 30, -40, -1.4, 34, 110, cols)); g.add(tulipField(-30, 0.6, 1.2, 5.6, 6, 60, cols)); g.add(tulipField(5.4, 30, 1.2, 5.6, 6, 50, cols));
      // dark furrows between colour bands
      const wm = windmill(); add(g, wm.g, -9, 0, -36, 0.4); this.hub = wm.hub; collect(wm.g);
      { const fh = dutchHouse(77, 6, 2, "step", null, { litK: 0.7, simple: true }); add(g, fh, 14, 0, -44, -0.3); collect(fh); }
      for (let k = 0; k < 7; k++) add(g, tree(k + 3, 5 + hh(k, 4) * 2), -40 + k * 13 + hh(k, 1) * 5, 0, -58 - hh(k, 2) * 6);
      this.hero = heroTulip(); add(g, this.hero.g, 0, 0, 0);
      this.hero.petals.forEach((p) => { const m = p.material as THREE.MeshLambertMaterial; this.heroMats.push(m); this.heroBase.push(m.color.clone()); });
    }
    // glows (one additive Points cloud for every lit window, lamp, candle) and stars
    const glowTex = ctex("t_glow", 128, 128, (c) => { const p = { g: c } as unknown as Pen; GLOWT(p); });
    const mkPts = (list: V3[], size: number, col: string, op = 1) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(list.flat(), 3));
      const m = new THREE.PointsMaterial({ map: glowTex, size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col, opacity: op }); const pp = new THREE.Points(geo, m); pp.layers.set(NOINK); pp.frustumCulled = false; R.add(pp); return pp; };
    this.glows = mkPts(glowList, 1.5, "#ffb050", 0.55); mkPts(lampGlow, 3.6, "#ffc070", 0.9);
    { const st: V3[] = []; for (let k = 0; k < 500; k++) { const a = hh(k, 1) * Math.PI * 2, e = 0.12 + hh(k, 2) * 1.2; st.push([Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600]); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(st.flat(), 3)); this.stars = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, size: 5, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#e8eeff", fog: false }));
      this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    { this.snowPos = new Float32Array(900 * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(this.snowPos, 3));
      this.snow = new THREE.Points(geo, new THREE.PointsMaterial({ map: ctex("t_snow", 32, 32, (c) => { SNOWF({ g: c } as unknown as Pen); }), size: 0.07, sizeAttenuation: true, transparent: true, depthWrite: false, color: "#ffffff" })); this.snow.layers.set(NOINK); this.snow.frustumCulled = false; R.add(this.snow); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0, E = endOf(id);
    const c = camAt(f), sh = shakeAt(f);
    const hk = [1, 6, 9, 10, 13, 14, 28].includes(id) ? 0.4 : 1;
    const hx = (Math.sin(t * 0.83) * 0.6 + Math.sin(t * 1.91 + 1) * 0.4) * 0.01 * hk, hy = (Math.sin(t * 1.17 + 2) * 0.6 + Math.sin(t * 2.3) * 0.4) * 0.008 * hk;
    const macro = [4, 23, 24, 25].includes(id) ? 0.15 : 1;
    cam.position.set(c.pos[0] + (sh + hx) * macro, c.pos[1] + (sh * 0.6 + hy) * macro, c.pos[2] + sh * 0.3 * macro); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = macro < 1 ? 0.01 : 0.05; cam.far = 900; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    this.focusDist = cam.position.distanceTo(focus); this.blur = DOF[id] ?? 0;
    // whip-pan motion blur: how far the look direction swept across the screen since the previous frame
    { const c0 = camAt(Math.max(0, f - 1)); const d0 = new THREE.Vector3(...c0.look).sub(new THREE.Vector3(...c0.pos)).normalize(), d1 = new THREE.Vector3(...c.look).sub(new THREE.Vector3(...c.pos)).normalize();
      const ang = d0.angleTo(d1), px = (ang / ((c.fov * Math.PI) / 180)) * 1920; const sameShot = shotAt(Math.max(0, f - 1)).id === id;
      if (sameShot && px > 30) { const p0 = new THREE.Vector3().copy(cam.position).add(d0).project(cam); this.motion = [-p0.x * 540 * 0.6, -p0.y * 960 * 0.6]; } else this.motion = [0, 0]; }
    const place = placeOf(id), inside = INSIDE.includes(id), snowy = SNOW.includes(id);
    this.sets.TOWN.visible = place === TOWN; this.sets.FIELD.visible = place === FIELD;
    const md = inside ? INSIDE_MD : place === FIELD ? FIELD_MD : snowy ? SNOW_MD : NIGHT, sunDir = new THREE.Vector3(...md.dir).normalize();
    setSky(this.sky, md.top, md.hor, "#000000", sunDir); this.sky.position.copy(cam.position); this.stars.position.copy(cam.position); this.stars.visible = !inside;
    scene.background = new THREE.Color(md.hor); scene.fog = new THREE.Fog(md.fogC, md.fog[0], md.fog[1]);
    this.hemi.intensity = md.hemi; this.hemi.color.set(md.hemiSky); this.hemi.groundColor.set(md.hemiGnd); this.moon.color.set(md.moon); this.moon.intensity = md.moonI;
    this.moon.position.copy(focus).addScaledVector(sunDir, 70); this.moon.target.position.copy(focus);
    const wide = [1, 2, 6, 16, 28].includes(id); const scam = this.moon.shadow.camera; const sb = wide ? 45 : place === FIELD && macro < 1 ? 3 : 14;
    scam.left = -sb; scam.right = sb; scam.top = sb; scam.bottom = -sb; scam.near = 1; scam.far = 240; scam.updateProjectionMatrix(); this.moon.shadow.bias = -0.0004; this.moon.shadow.normalBias = 0.02;
    TONE.uSat.value = 1.1; CHAR.uCharTint.value.set(...md.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    // warm point lights: inside = fire, lantern, two tables; outside = the four lamps nearest the subject; field = windmill + a soft moon-glow
    const PL: [V3, number, string][] = [];
    if (inside) PL.push([[-21.9, 0.7, -0.8], 16, "#ff9a40"], [[-18.63, 2.4, -0.8], 10, "#ffc070"], [[-17.0, 1.2, 0.8], 5, "#ffb060"], [[-20.2, 1.2, 0.6], 5, "#ffb060"]);
    else if (place === TOWN) { const lamps = [...this.lampsW, [-14.6, 1.8, 0.1] as V3, [13.4, 1.6, 9.8] as V3, [-13.4, 1.6, 10.4] as V3].sort((a, b) => focus.distanceTo(this.v.set(...a)) - focus.distanceTo(this.v.set(...b))).slice(0, 4); lamps.forEach((l) => PL.push([l, 9, "#ffb466"])); }
    else PL.push([[FIELD[0] - 9, 7, -32], 8, "#ffc070"], [[FIELD[0] + 3, 0.2, 8.4], id === 10 ? 5 : 0, "#ffd0a0"], [[FIELD[0] + 0.9, 1.0, 1.2], macro < 1 ? 2.2 : 0, "#ffd8a0"], [[FIELD[0], -10, 0], 0, "#000000"], [[FIELD[0], -10, 0], 0, "#000000"]);
    this.pts.forEach((p, k) => { const e = PL[k]; if (!e) { p.intensity = 0; return; } p.position.set(...e[0]); p.intensity = e[1]; p.color.set(e[2]); p.distance = inside ? 9 : 16; });
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);
    this.hub.rotation.z = -t * 0.35;
    // snow around the camera
    this.snow.visible = snowy; if (snowy) { for (let k = 0; k < 900; k++) { const sx = (hh(k, 1) - 0.5) * 30, sz = (hh(k, 2) - 0.5) * 30, sp = 0.5 + hh(k, 3) * 0.6, y = 12 - ((t * sp + hh(k, 4) * 12) % 12);
      this.snowPos[k * 3] = cam.position.x + sx + Math.sin(t * 0.8 + k) * 0.4; this.snowPos[k * 3 + 1] = y; this.snowPos[k * 3 + 2] = cam.position.z + sz + Math.cos(t * 0.6 + k) * 0.3; } (this.snow.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }

    // ---- moving set pieces ----
    { const tilt = id === 1 ? smooth(clamp01((t - KW.house + 0.08) / 0.35)) * 0.3 + (t < KW.house ? Math.sin(t * 3) * 0.03 : Math.sin((t - KW.house) * 9) * 0.04 * Math.exp(-(t - KW.house) * 2.5)) : 0.3 + Math.sin(t * 1.3) * 0.01;
      this.sc.beam.rotation.z = tilt; this.sc.pans.forEach((p) => { p.rotation.z = -tilt; }); }
    { // the hero tulip: bloom, wilt (shot 25), one petal falls on "sick"
      const wilt = id === 25 ? smooth(clamp01((t - KW.fought + 0.3) / (KW.sick - KW.fought + 0.4))) : 0, open = id === 4 ? smooth(clamp01((t - KW.flames + 0.3) / 1.2)) : id >= 23 && id <= 24 ? 1 : 0.4;
      this.hero.head.rotation.set(wilt * 1.25, 0, wilt * 0.2); this.hero.head.position.set(0, 0.55 - wilt * 0.05, wilt * 0.04);
      this.hero.petals.forEach((p, k) => { p.rotation.x = -0.03 - open * 0.12 + wilt * 0.25; const fall = id === 25 && k === 2 ? smooth(clamp01((t - KW.sick + 0.1) / 0.9)) : 0; p.position.y = -fall * 0.5; p.position.z = (k % 2 ? 0.018 : 0.03) + fall * 0.12; p.rotation.z = fall * 1.4;
        this.heroMats[k].color.copy(this.heroBase[k]).lerp(new THREE.Color("#7a6a4a"), wilt * 0.75); this.heroMats[k].emissive.copy(this.heroMats[k].color).multiplyScalar(0.16); }); }
    { // chalkboard prices
      const hi = t < KW.double - 0.05 ? 0 : t < KW.double2 - 0.05 ? 1 : t < KW.again ? 2 : 3; const crash = id >= 17;
      const m = this.chalk.material as THREE.MeshBasicMaterial; const tx = crash ? chalkTex(["100", "200", "400", "0"], 3) : chalkTex(["100", "200", "400", "800"], id === 15 ? hi : 0); if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } }
    { const pop = (k: string, t0: number) => { const o = this.barter[k]; const u = id === 13 || id === 14 ? smooth(clamp01((t - t0 + 0.12) / 0.3)) : id >= 15 ? 1 : 0; o.visible = u > 0.01; o.scale.setScalar(Math.max(0.01, u * (1 + Math.sin(clamp01((t - t0) / 0.4) * Math.PI) * 0.12))); };
      pop("crate", SCENES[12] - 1); pop("wine", KW.wine); pop("cheese", KW.cheese); pop("bed", KW.bed); pop("cup", KW.silver); }
    this.podium.visible = id >= 17 && id <= 20; this.stall2.visible = id !== 8; this.caseG.visible = id === 5 || id === 6;

    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 16), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, roll: opt.roll ?? Math.sin(t * 1.0 + opt.seed * 2.1) * 0.012, scale: opt.scale });
      if (!opt.noShadow) fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.02, z + 0.02], w: 0.8 * (opt.scale ?? 1), h: 0.32 * (opt.scale ?? 1), soft: true, yaw: true });
    };
    const text = (w: string, p: V3, t0: number, size: number, col = "#ffe8c0", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.22); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, col), at: [p[0], p[1] + u * size * 0.02, p[2]], w: size * (0.82 + 0.18 * a), h: size * 0.5 * (0.82 + 0.18 * a), op: Math.min(1, (hold - u) / 0.15) }); };
    const card = (key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, extra: Partial<FxCard> = {}) => fxc.push({ key, cw, ch, draw, at, w, h, ...extra });
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; card("spk", 128, 128, drawSparkle, p, size * (0.5 + 0.5 * Math.min(1, u * 3)), size * (0.5 + 0.5 * Math.min(1, u * 3)), { rot: u * 1.5 }); };
    const motes = (base: V3, spread: number, n: number, op = 0.6, sz0 = 0.035) => { for (let k = 0; k < n; k++) { const u = (t * 0.05 + hh(k, 21)) % 1; const sz = sz0 + hh(k, 24) * sz0;
      card("mote", 64, 64, MOTE, [base[0] + (hh(k, 22) - 0.5) * spread + Math.sin(t * 0.4 + k) * spread * 0.05, base[1] + (u - 0.5) * spread * 0.5, base[2] + (hh(k, 23) - 0.5) * spread * 0.6], sz, sz, { soft: true, op: op * Math.sin(u * Math.PI) }); } };
    const coins = (p: V3, t0: number, n = 8) => { const u = t - t0; if (u < 0 || u > 1.6) return; for (let k = 0; k < n; k++) { const a = hh(k, 31) * Math.PI * 2, v = 1.2 + hh(k, 32) * 1.2; card("coin", 128, 128, COIN, [p[0] + Math.cos(a) * v * u * 0.6, p[1] + v * u - 2.4 * u * u, p[2] + Math.sin(a) * v * u * 0.4], 0.16, 0.16, { rot: u * 8 + k }); } };
    const sweat = (p: V3, t0: number) => { if (t < t0) return; const u = ((t - t0) * 1.3) % 1; card("sweat", 64, 64, SWEAT, [p[0] + 0.22 + u * 0.1, p[1] - u * 0.22, p[2] + 0.05], 0.1, 0.1); };
    const X = TOWN[0], Fx0 = FIELD[0];
    const strollers = (n: number, z0: number, z1: number, spd = 0.9, seed = 0) => { for (let k = 0; k < n; k++) { const dir = (k + seed) % 2 ? 1 : -1, x = X + ((((t - T0) * spd * dir + hh(k + seed, 71) * 22) % 22) + 22) % 22 - 11, z = z0 + hh(k + seed, 72) * (z1 - z0);
      person("ws" + ((k + seed) % 14), TOWNIE(k + seed), x, z, (k % 3 ? "smile" : "neutral") as Expr, { seed: 100 + k + seed, mode: "stroll", phase: t * 0.8 + k * 0.3, mirror: dir < 0 }); } };

    // ================= the shots =================
    if (id === 1 || id === 27 || id === 28) { // the scale: one flower outweighs a house
      if (id === 27) person("trader", TRADER, X + 0.75, 4.9, "sad", { seed: 1, mode: "sit", y: 0.4, headTilt: -5 });
      strollers(6, -10, -2, 0.7);
      if (id === 1) { sparkle([X - 1.5, 2.3, 4.1], 0.5, KW.house + 0.1); text("MORE THAN A HOUSE", [X, 3.75, 4.4], KW.house - 0.08, 2.4, "#ffd860", 1.0); }
      if (id === 28) text("1637", [X + 2, 7.5, 6], KW.y1637b - 0.05, 5, "#ffd860", 1.6);
      motes([X, 2, 4.5], 5, 10, 0.5);
    } else if (id === 2) { // Holland, 1636: the canal at night
      strollers(5, -15.5, -13, 0.6, 3);
      text("HOLLAND", [X + 7, 7.2, -20.8], KW.holland - 0.05, 5.6, "#ffd860", 2.2); text("1636", [X + 7, 5.0, -20.8], KW.y1636 - 0.05, 3.8, "#ffffff", 1.8);
    } else if (id === 3 || id === 7) { // the tulip stall; everyone rushes in
      person("vendor", TOWNIE(4), X + 6.5, -7.1, "grin", { seed: 20, pose: { r: [0.6, -0.1, true] } });
      if (id === 3) { for (let k = 0; k < 3; k++) { const [bx, bz] = [[X + 5.5, -4.8], [X + 7.6, -4.9], [X + 8.5, -5.6]][k]; person("buy" + k, TOWNIE(k * 3 + 2), bx, bz, (["laugh", "grin", "smile", "laugh"] as Expr[])[k], { seed: 21 + k, pose: { r: [0.4, -0.35, true] }, mirror: k % 2 === 1 }); }
        strollers(6, -12, -9, 0.8, 7); sparkle([X + 6.5, 1.5, -5.6], 0.4, KW.hottest); }
      else { for (let k = 0; k < 16; k++) { const sx = X - 4 + hh(k, 81) * 9, sz = 8 + hh(k, 82) * 7, tx = X + 6 + (hh(k, 83) - 0.5) * 4, tz = -4.6 + (hh(k, 84) - 0.5) * 2; const d = Math.hypot(tx - sx, tz - sz), go = Math.min(d - 2.2, (t - T0 + 0.6) * 3.4);
          const x = sx + ((tx - sx) / d) * go, z = sz + ((tz - sz) / d) * go; person("run" + (k % 12), TOWNIE(k + 3), x, z, k % 3 ? "grin" : "laugh", { seed: 30 + k, mode: "march", phase: t * 2.6 + k * 0.4, pose: { l: [0.9, -0.4], r: [0.4, 0.3] }, mirror: tx < sx, roll: -0.08 }); } }
    } else if (id === 4 || id === 23 || id === 24 || id === 25) { // macro on the hero tulip in the moonlit field
      motes([Fx0, 0.65, 0.2], 1.4, 14, 0.7, id === 4 ? 0.01 : 0.008);
      if (id === 4) sparkle([Fx0 + 0.05, 0.7, 0.1], 0.035, KW.flames);
      if (id === 24 && t > KW.virus - 0.15) { for (let k = 0; k < 9; k++) { const a = hh(k, 91) * Math.PI * 2, r = 0.035 + hh(k, 92) * 0.05, u = smooth(clamp01((t - KW.virus + 0.15 - k * 0.05) / 0.3));
          card("vir" + (k % 3), 128, 128, VIRUS(k), [Fx0 + Math.cos(a) * r, 0.635 + (hh(k, 93) - 0.5) * 0.08 + Math.sin(t * 2 + k) * 0.003, 0.03 + Math.sin(a) * r * 0.5 + 0.02], 0.03 * u, 0.03 * u, { rot: Math.sin(t * 2 + k) * 0.3 }); }
        text("A VIRUS", [Fx0 + 0.03, 0.73, 0.1], KW.virus - 0.05, 0.13, "#9af06a", 0.9); }
      if (id === 23) text("THE TWIST?", [Fx0, 0.83, 0.15], KW.twist - 0.05, 0.36, "#ffd860", 0.9);
      if (id === 25 && t > KW.sick - 0.1) text("SICK", [Fx0 + 0.05, 0.75, 0.2], KW.sick - 0.08, 0.32, "#b8d070", 1.2);
    } else if (id === 5 || id === 6) { // the Semper Augustus in its glass case; whip to the mansion
      person("rich", RICH, id === 5 ? X + 13.15 : X + 12.4, id === 5 ? 9.95 : 8.7, id === 5 ? "smile_closed" : "grin", { seed: 40, pose: { r: [0.7, -0.15, true] } });
      if (id === 5) { text("SEMPER AUGUSTUS", [X + 12.0, 2.15, 9.75], KW.semper - 0.08, 0.95, "#ffd860", 2.0); sparkle([X + 12.5, 1.75, 9.7], 0.25, KW.augustus); motes([X + 12.5, 1.6, 9.6], 1.2, 8, 0.7, 0.012); }
      else { if (t > KW.priced) text("A MANSION", [X + 2.4, 5.4, -21.5], KW.mansion - 0.05, 3.4, "#ffd860", 2.0); strollers(4, -16.8, -15.5, 0.6, 9); }
    } else if (id === 8) { // bakers, weavers, chimney sweeps
      person("baker", BAKER, X - 12.7, 10.6, t < KW.weavers ? "laugh" : "smile", { seed: 50, pose: { r: [0.5, -0.1, true] }, mirror: true });
      card("bread", 256, 256, BREAD, [X - 12.45, 1.35, 10.1], 0.42, 0.42);
      person("weaver", WEAVER, X - 12.2, 5.6, "smile_closed", { seed: 51, pose: { l: [0.5, 0.0, true] }, mirror: true }); card("yarn", 256, 256, YARN, [X - 12.0, 1.15, 5.25], 0.28, 0.28);
      person("sweep", SWEEP, X - 12.6, 13.3, "grin", { seed: 52, pose: { r: [0.6, -0.5, true] }, mirror: true }); card("brush", 256, 256, BRUSH, [X - 12.35, 2.2, 13.05], 0.5, 0.5, { rot: -0.3 });
      for (let k = 0; k < 6; k++) { const u = ((t * 0.15 + hh(k, 61)) % 1); card("mote", 64, 64, MOTE, [X - 13.2 + Math.sin(t + k) * 0.2, 1 + u * 4, 13.8 + (hh(k, 62) - 0.5)], 0.05, 0.05, { soft: true, op: 0.5 * Math.sin(u * Math.PI) }); }
      text("BAKERS", [X - 12.4, 2.4, 10.1], KW.bakers - 0.05, 1.05, "#ffd860", KW.weavers - KW.bakers - 0.15); text("WEAVERS", [X - 12.2, 2.35, 5.4], KW.weavers - 0.05, 1.1, "#ffd860", KW.chimney - KW.weavers - 0.15); text("CHIMNEY SWEEPS", [X - 12.4, 3.4, 13.2], KW.chimney - 0.05, 1.8, "#ffd860", 1.2);
    } else if (id === 9 || id === 11 || id === 15 || (id >= 17 && id <= 20)) { // inside the tavern
      person("keeper", KEEPER, X - 19.4, -4.0, "smile", { seed: 60 });
      const seat = (n: string, o: Outfit, x: number, z: number, e: Expr, seed: number, extra: Partial<PO> = {}) => person(n, o, x, z, e, { seed, mode: "sit", y: 0.2, noShadow: true, ...extra });
      if (id === 9) { const shake = t > KW.trade - 0.1;
        person("trader", TRADER, X - 18.0, -0.95, shake ? "grin" : "smile", { seed: 1, pose: shake ? { r: [-0.35, 0.05, true] } : undefined, mirror: true });
        person("rich", RICH, X - 18.9, -2.4, shake ? "laugh" : "smile", { seed: 40, pose: shake ? { l: [-0.4, 0.05, true] } : undefined });
        coins([X - 18.45, 1.4, -1.6], KW.trade, 10); sparkle([X - 18.45, 1.3, -1.6], 0.4, KW.trade);
        for (let k = 0; k < 4; k++) seat("pat" + k, TOWNIE(k + 5), [X - 16.6, X - 17.4, X - 19.8, X - 20.6][k], [1.2, 0.4, 1.0, 0.2][k], k % 2 ? "laugh" : "smile", 70 + k, { mirror: k % 2 === 1 });
        text("TAVERNS", [X - 14.2, 3.4, 0.4], KW.taverns - 0.05, 2.0, "#ffd860", 1.0); }
      else if (id === 11) { person("trader2", TOWNIE(6), X - 18.0, 0.4, "nervous", { seed: 61, pose: { l: [0.2, 0.1, true], r: [0.2, 0.1, true] }, headTilt: 6 });
        card("contract", 256, 320, CONTRACT, [X - 17.85, 1.25, 0.25], 0.42, 0.52); if (t > KW.see - 0.2) card("qm", 256, 256, QMARK, [X - 17.7, 2.12, 0.15], 0.48, 0.48);
        for (let k = 0; k < 3; k++) seat("pat" + k, TOWNIE(k + 5), [X - 19.8, X - 20.6, X - 18.9][k], [1.0, 0.2, -1.6][k], "smile", 70 + k); }
      else if (id === 15) { const hi = t < KW.double ? 0 : t < KW.double2 ? 1 : 2;
        for (let k = 0; k < 4; k++) { const [px, pz] = [[X - 17.4, 1.5], [X - 18.4, 1.8], [X - 19.3, 1.5], [X - 16.6, 1.7]][k]; const cheer = hi > 0;
          person(k === 0 ? "trader" : "ch" + k, k === 0 ? TRADER : TOWNIE(k * 2 + 1), px, pz, cheer ? (k % 2 ? "laugh" : "grin") : "smile", { seed: k === 0 ? 1 : 80 + k, pose: cheer ? { l: [0.9, -0.75], r: [0.9, -0.75] } : undefined, y: cheer ? Math.abs(Math.sin(t * 7 + k)) * 0.08 : 0, mirror: k % 2 === 1 }); }
        coins([X - 18.2, 2.2, 1.9], KW.double, 10); coins([X - 18.2, 2.2, 1.9], KW.double2, 12); text("x2", [X - 18.0, 3.0, 2.4], KW.double - 0.05, 0.8, "#ffd860", 1.0); text("x2 AGAIN", [X - 18.0, 3.0, 2.4], KW.double2 - 0.05, 1.2, "#ffd860", 1.2); }
      else { // the auction (shots 17-20)
        const silent = t > KW.nobody - 0.1;
        person("auction", AUCTION, X - 21.7, -0.8, id === 20 ? "nervous" : silent ? "dazed" : id >= 18 ? "grin" : "smile", { seed: 90, y: 0.3, pose: id >= 18 ? { r: [0.55, -0.8, true], l: [0.4, 0.1, true] } : { l: [0.4, 0.1, true] }, headTilt: 0 });
        if (id >= 18) { card("bulb", 256, 256, BULB, [X - 21.58, 2.62, -0.62], 0.3, 0.3); card("gavel", 256, 256, GAVEL, [X - 21.8, 1.55, -1.05], 0.3, 0.3); }
        person("seller", SELLER, X - 21.0, -2.25, id === 20 ? "cry" : silent ? "nervous" : "smile", { seed: 91, headTilt: id === 20 ? -6 : undefined });
        if (id === 20) { sweat([X - 21.0, 1.75, -2.2], T0); sweat([X - 21.1, 1.7, -2.3], T0 + 0.4); }
        const crowd: [number, number][] = [[-16.6, 1.25], [-17.4, 1.25], [-16.6, 0.35], [-17.6, 0.3], [-17.7, -1.2], [-17.7, -2.2], [-19.1, -1.4], [-19.1, -2.3], [-19.5, 1.0], [-20.9, 0.9], [-15.6, -2.0], [-15.4, 1.9]];
        crowd.forEach(([cx, cz], k) => { const stand = k >= 10; const e: Expr = silent ? (k % 3 === 0 ? "nervous" : k % 3 === 1 ? "neutral" : "dazed") : k % 2 ? "smile" : "neutral";
          if (stand) person("cr" + k, TOWNIE(k + 9), X + cx, cz, e, { seed: 100 + k, look: silent ? (k % 2 ? 1 : -1) : 0 }); else seat("cr" + k, TOWNIE(k + 9), X + cx, cz, e, 100 + k, { look: silent ? ((k + Math.floor(t * 1.5)) % 2 ? 1 : -1) : 0, mirror: k % 2 === 1 }); });
        if (id === 19) text("NOBODY BIDS", [X - 17.8, 2.3, -0.4], KW.nobody - 0.08, 1.45, "#ffffff", 1.4);
        if (id === 20) text("NOT ONE.", [X - 20.95, 2.2, -2.1], KW.one - 0.1, 0.8, "#ffd860", 1.6); }
      motes([X - 18.5, 1.8, -0.8], 4, 16, 0.5, 0.025);
    } else if (id === 10) { // bulbs buried in the ground (the cutaway)
      motes([Fx0 + 3, 0.2, 7.0], 2.5, 10, 0.6, 0.015);
      text("STILL IN THE GROUND", [Fx0 + 3, 0.12, 6.6], KW.buried - 0.05, 0.95, "#ffd860", 1.6);
    } else if (id === 12) { // the wind trade: contracts swirl out of the window into the night
      for (let k = 0; k < 14; k++) { const u = ((t - T0) * (0.45 + hh(k, 41) * 0.3) + hh(k, 42) * 0.4); if (u < 0) continue; const x = X - 14.2 + u * 5.5, y = 1.8 + u * 2.6 + Math.sin(u * 6 + k) * 0.4, z = 0.1 + Math.sin(u * 4 + k * 1.7) * 1.4;
        card("contract", 256, 320, CONTRACT, [x, y, z], 0.32, 0.4, { rot: u * 5 + k, op: Math.min(1, (3 - u) * 2) }); }
      for (let k = 0; k < 3; k++) card("wind", 256, 160, WIND, [X - 11.8 + k * 0.6, 2.4 + k * 0.5, 0.8 - k * 0.6], 1.6, 1.0, { soft: true, op: 0.6 });
      text("THE WIND TRADE", [X - 11.2, 3.4, 1.2], KW.wind - 0.08, 2.0, "#ffd860", 1.9);
    } else if (id === 13 || id === 14) { // the barter: one bulb = oxen, pigs, sheep, wine, beer, cheese, a bed... and a silver cup
      const popC = (k: string, cw: number, ch: number, d: (p: Pen) => void, at: V3, w: number, h: number, t0: number) => { const u = smooth(clamp01((t - t0 + 0.1) / 0.3)); if (u <= 0) return; const b = 1 + Math.sin(clamp01((t - t0) / 0.4) * Math.PI) * 0.15; card(k, cw, ch, d, [at[0], at[1] + (h * u * b) / 2, at[2]], w * u * b, h * u * b, { yaw: true }); if (t - t0 < 1) sparkle([at[0], at[1] + h, at[2]], 0.5, t0); };
      popC("ox", 640, 420, OX, [X - 7.6, 0, -9.8], 2.6, 1.7, KW.oxen); popC("pig", 512, 340, PIG, [X - 1.0, 0, -9.4], 1.15, 0.76, KW.pigs); popC("pig", 512, 340, PIG, [X - 0.3, 0, -8.2], 1.0, 0.66, KW.pigs + 0.12);
      popC("sheep", 512, 360, SHEEP, [X - 6.0, 0, -11.6], 1.3, 0.9, KW.sheep); popC("sheep", 512, 360, SHEEP, [X - 5.0, 0, -12.6], 1.2, 0.84, KW.sheep + 0.1);
      if (t > KW.beer - 0.1) for (let k = 0; k < 2; k++) card("mug", 256, 256, MUG, [X - 2.4 + k * 0.8, 1.15, -11.2 + k * 0.2], 0.32, 0.32);
      for (const [k0, w] of [["oxen", "OXEN"], ["pigs", "PIGS"], ["sheep", "SHEEP"], ["wine", "WINE"], ["beer", "BEER"], ["cheese", "CHEESE"], ["bed", "A BED"]] as [keyof typeof KW, string][]) { const t0 = KW[k0], nxt = { oxen: KW.pigs, pigs: KW.sheep, sheep: KW.wine, wine: KW.beer, beer: KW.cheese, cheese: KW.bed, bed: KW.silver }[k0 as "oxen"] ?? t0 + 0.8;
        text(w, [X - 4.3, 2.45, -9.6], t0 - 0.05, 1.5, "#ffd860", nxt - t0 - 0.05); }
      if (t > KW.silver - 0.1) { sparkle([X - 3.55, 1.0, -6.8], 0.07, KW.silver); sparkle([X - 3.66, 0.9, -6.8], 0.05, KW.cup); text("A SILVER CUP", [X - 3.6, 1.2, -6.85], KW.silver - 0.05, 0.28, "#e8eef8", 1.4); }
      card("glowB", 128, 128, GLOWT, [X - 4, 0.95, -6.95], 0.5, 0.5, { soft: true, op: 0.5 });
      if (id === 13 && t < KW.oxen) text("ONE BULB", [X - 4.0, 1.22, -6.9], KW.bulb - 0.05, 0.62, "#ffd860", KW.oxen - KW.bulb);
      strollers(4, -16, -14, 0.5, 11);
    } else if (id === 16) { // February 1637, Haarlem: snow on the canal
      text("FEBRUARY 1637", [X + 6, 7.4, -22.0], KW.february - 0.05, 6, "#ffffff", 2.6); text("HAARLEM", [X + 6, 5.2, -22.0], KW.haarlem - 0.05, 4.6, "#ffd860", 1.4);
    } else if (id === 21) { // panic spreads overnight: people run through the snow, papers flying
      for (let k = 0; k < 12; k++) { const dir = k % 2 ? 1 : -1, x = X + ((((t - T0) * 3.2 * dir + hh(k, 101) * 18) % 18) + 18) % 18 - 9, z = -2 - hh(k, 102) * 9;
        person("pan" + k, TOWNIE(k + 2), x, z, (["shock", "cry", "pained", "shock"] as Expr[])[k % 4], { seed: 110 + k, mode: "march", phase: t * 3 + k, pose: { l: [0.8, -0.85], r: [0.8, -0.85] }, mirror: dir < 0, roll: dir * 0.1 }); }
      for (let k = 0; k < 10; k++) { const u = ((t - T0) * 0.6 + hh(k, 103)) % 1; card("contract", 256, 320, CONTRACT, [X - 4 + hh(k, 104) * 9 + u * 3, 0.5 + u * 3, -3 - hh(k, 105) * 6], 0.3, 0.38, { rot: u * 7 + k }); }
      text("PANIC", [X - 0.5, 3.0, -4.5], KW.panic - 0.05, 2.3, "#ff6a5a", 1.4);
    } else if (id === 22) { // worthless: bulbs into the canal
      person("thrower", TRADER, X + 0.5, -17.0, "cry", { seed: 1, pose: { r: [0.7, -0.8, true] } });
      person("sitter", TOWNIE(7), X - 1.3, -17.3, "sad", { seed: 120, mode: "sit", y: 0.1 });
      for (let k = 0; k < 7; k++) { const t0 = T0 + 0.25 + k * 0.38, u = t - t0; if (u < 0) continue; if (u < 0.75) { const s2 = u / 0.75; card("bulb", 256, 256, BULB, [X + 0.8 + s2 * 0.8, 2.3 + s2 * 1.2 - s2 * s2 * 3.6, -17.1 - s2 * 3.2], 0.24, 0.24, { rot: u * 9 }); }
        else if (u < 1.3) card("splash", 128, 128, SPLASH, [X + 1.6, -0.6, -20.3], 0.7 * (1 - (u - 0.75) / 0.55) + 0.3, 0.6, { op: 1 - (u - 0.75) / 0.55 }); }
      for (let k = 0; k < 6; k++) card("bulb", 256, 256, BULB, [X + 0.2 + hh(k, 111) * 3, -0.8, -21 - hh(k, 112) * 2.5], 0.2, 0.2, { rot: Math.sin(t + k) * 0.3, op: 0.7 });
      text("WORTHLESS", [X + 0.2, 2.9, -17.8], KW.worthless - 0.06, 2.2, "#ff6a5a", 1.4);
    } else if (id === 26) { // historians argue under the lamp
      const turn = Math.floor((t - T0) / 0.9) % 2;
      person("sch0", SCHOLAR(0), X - 11.4, -14.4, t > KW.ruined - 0.1 ? "sad" : turn ? "stern" : "nervous", { seed: 130, pose: turn ? { r: [0.6, -0.4, true] } : undefined, mirror: true });
      person("sch1", SCHOLAR(1), X - 9.9, -14.9, t > KW.ruined - 0.1 ? "sad" : turn ? "nervous" : "stern", { seed: 131, pose: turn ? undefined : { l: [0.6, -0.4, true] } });
      card("glowD", 128, 128, GLOWT, [X - 10.35, 1.0, -15.1], 0.6, 0.6, { soft: true, op: 0.8 });
      text("HOW MANY?", [X - 10.7, 2.35, -14.7], KW.argue - 0.05, 1.15, "#ffd860", 1.8);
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
    void E; void ink; void MOON;
    return focus;
  }
}

// "The King Who Broke Egypt": the desert with the Giza pyramids, the Sphinx and the Nile; Mali (mud-brick mosque, royal
// canopy, gold); Cairo (skyline, bazaar, money changer, price board, tea house); the Sultan's palace (golden statues,
// Anubis, the golden mask, a mummy in its sarcophagus).  Cast in period dress: Mansa Musa (crown, gold robes, red cape),
// the Mamluk Sultan and court in turbans, guards with spears, merchants, Mali courtiers, camels with gold.
import * as THREE from "three";
import { Pen, bodyFront, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle } from "../lamp/ltoon";
import { skyDome, setSky } from "../ladder/lparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, SHOT_MOOD, Mood, PLACE, DES, MALI, CAI, PAL, endOf, clamp01, lerp, smooth } from "./mstory";
import { desertGround, pyramid, sphinx, palm, nile, felucca, mudMosque, canopy, goldPile, baobab, cairoHouse, dome, minaret, stall, lotusColumn, goldStatue, anubis, goldMask,
  sarcophagus, hangLamp, wallHiero, obelisk, drawCamel, drawCoin, drawBar, drawPriceBoard, hh } from "./mparts";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; pose?: Pz; lean?: number; roll?: number; scale?: number; mirror?: boolean };

// ---------------- the cast ----------------
const MANSA: Outfit = { jacket: "#f2c23a", pants: "#7a4a1a", boots: "#e8b83a", dress: "#f2c23a", cape: "#c8261e", hat: "crown", skin: "#6a3c22", beard: "#1c1410", beardStyle: "full",
  moustache: "#1c1410", collarEgypt: false, medal: "#c8261e", chain: true, buttons: "#c8261e", brows: "bushy" };
const SULTAN: Outfit = { jacket: "#2a6a4a", pants: "#2a3a2a", boots: "#c8a040", dress: "#2a6a4a", vest: "#c8a040", hat: "turban", cap: "#f6f2e6", skin: "#c8946a", beard: "#1c1410", beardStyle: "full",
  moustache: "#1c1410", stache: "handlebar", brows: "bushy", chain: true };
const GUARD = (i: number): Outfit => ({ jacket: ["#3a4a8a", "#5a2a6a"][i % 2], pants: "#2a2a3a", boots: "#3a2414", vest: "#c8302a", hat: "turban", cap: ["#c8302a", "#f2c23a"][i % 2], spear: true,
  skin: ["#d8a878", "#c8946a"][i % 2], moustache: "#1c1410", stache: i % 2 ? "walrus" : "handlebar", brows: i % 2 ? "uni" : "slit", build: i % 2 ? "big" : "tall" });
const OFFICIAL = (i: number): Outfit => ({ jacket: ["#8a2a4a", "#2a5a8a", "#6a7a2a", "#a85a2a", "#4a3a7a", "#2a7a6a"][i % 6], pants: "#3a3a40", boots: "#5a3a1a",
  dress: i % 3 === 1 ? ["#8a2a4a", "#2a5a8a", "#6a7a2a", "#a85a2a", "#4a3a7a", "#2a7a6a"][i % 6] : undefined, vest: i % 3 === 0 ? "#e8c45a" : undefined, pattern: i % 4 === 2 ? "stripes" : undefined,
  hat: "turban", cap: ["#f6f2e6", "#e8d8b8", "#c8302a", "#2a4a8a", "#f6f2e6", "#e8b83a"][i % 6], skin: ["#d8a878", "#c8946a", "#e0b48a", "#b88458"][i % 4],
  beard: ["#1c1410", "#5a3a1a", "#c8c8c8", "#2a1c14"][i % 4], beardStyle: (["goatee", "full", "long", "chops", "forked", "full"] as const)[i % 6],
  moustache: i % 2 ? "#1c1410" : undefined, stache: i % 2 ? "pencil" : undefined, brows: (["bushy", "thin", "long", "slit"] as const)[i % 4],
  build: (["adult", "round", "lanky", "stout", "tall", "big"] as const)[i % 6] });
const MERCHANT = (i: number): Outfit => ({ jacket: ["#c8302a", "#2a8a4a", "#e8a020", "#2a6ad0", "#8a3aa8"][i % 5], pants: "#3a3a40", boots: "#5a3a1a", vest: ["#e8c45a", "#5a3a1a", "#f4f1ea"][i % 3],
  pattern: (["stripes", "dots", "zigzag", undefined, "plaid"] as const)[i % 5], patternCol: "#f6e2a0", hat: "turban", cap: ["#f6f2e6", "#e8a020", "#c8302a", "#2a6ad0"][i % 4],
  skin: ["#d8a878", "#c8946a", "#e0b48a"][i % 3], moustache: "#1c1410", stache: (["handlebar", "walrus", "whiskers", "pencil", "handlebar"] as const)[i % 5], beard: i % 2 ? "#2a1c14" : undefined, beardStyle: "goatee",
  build: (["round", "big", "adult", "lanky", "stout"] as const)[i % 5] });
const MALIAN = (i: number): Outfit => ({ jacket: ["#2a3a8a", "#f6f2e6", "#c8762a", "#1a6a5a", "#8a1a3a"][i % 5], pants: "#2a2a3a", boots: "#7a4a1a", dress: ["#2a3a8a", "#f6f2e6", "#c8762a", "#1a6a5a", "#8a1a3a"][i % 5],
  pattern: (["zigzag", "dots", undefined, "stripes", "zigzag"] as const)[i % 5], patternCol: "#f2c23a", hat: i % 2 ? "turban" : "hair", cap: "#f6f2e6", hair: "#1a1410",
  skin: ["#5a3420", "#6a3c22", "#4a2a18", "#7a4a2a"][i % 4], medal: i % 3 === 0 ? "#f2c23a" : undefined, build: (["adult", "tall", "stout", "thin", "adult"] as const)[i % 5] });
const ELDER = (i: number): Outfit => ({ jacket: ["#8a6a4a", "#4a5a7a", "#6a3a3a"][i % 3], pants: "#3a3a40", boots: "#5a3a1a", dress: ["#8a6a4a", "#4a5a7a", "#6a3a3a"][i % 3], hat: "turban", cap: ["#f6f2e6", "#e8d8b8", "#d8c098"][i % 3],
  skin: ["#d8a878", "#c8946a", "#e0b48a"][i % 3], beard: "#f0f0f0", beardStyle: (["long", "wizard", "full"] as const)[i % 3], moustache: "#f0f0f0", stache: "walrus", brows: "bushy", browCol: "#f0f0f0", build: (["round", "lanky", "stout"] as const)[i % 3] });
const KID: Outfit = { jacket: "#e8a020", pants: "#5a4a3a", boots: "#7a4a1a", hat: "hair", hair: "#1c1410", hairStyle: "spiky", skin: "#d8a878", build: "kid", pattern: "stripes", patternCol: "#f6f2e6" };

// ---------------- effect drawings ----------------
const TXT = (word: string, size = 150, col = "#ffffff", font = "Georgia, serif") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = size; g.font = `900 ${fs}px ${font}`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px ${font}`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,12,6,0.92)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,214,140,A)");
const SAND = (p: Pen) => { const g = p.g; for (let k = 0; k < 14; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70); gr.addColorStop(0, "rgba(230,196,140,0.6)"); gr.addColorStop(1, "rgba(230,196,140,0)"); g.save(); g.translate(128 + (hh(k, 1) - 0.5) * 150, 128 + (hh(k, 2) - 0.5) * 130); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.restore(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(40,24,10,0.5)"); gr.addColorStop(1, "rgba(40,24,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOTE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,200,0.95)"); gr.addColorStop(0.35, "rgba(255,226,170,0.5)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const BEAM = (p: Pen) => { const g = p.g, gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, "rgba(255,220,160,0)"); gx.addColorStop(0.5, "rgba(255,220,160,0.6)"); gx.addColorStop(1, "rgba(255,220,160,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 512); const gy = g.createLinearGradient(0, 0, 0, 512); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(0.15, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in"; g.fillStyle = gy; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = "source-over"; };
const SACK = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#c8a060"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 150, 80, 82, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#f2c23a"; g.beginPath(); g.ellipse(128, 86, 62, 22, 0, 0, 7); g.fill(); g.stroke(); for (let k = 0; k < 5; k++) { g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(90 + k * 19, 74 - (k % 2) * 8, 10, 0, 7); g.fill(); }
  g.strokeStyle = "#7a4a1a"; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 106); g.quadraticCurveTo(128, 122, 176, 106); g.stroke(); g.restore(); };
const SCALE = (tip: number) => (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = "#241726"; g.lineWidth = 8; g.fillStyle = "#c8902a";
  g.fillRect(118, 60, 20, 180); g.strokeRect(118, 60, 20, 180); g.fillRect(70, 230, 116, 18); g.strokeRect(70, 230, 116, 18);
  g.save(); g.translate(128, 60); g.rotate(tip); g.lineWidth = 9; g.beginPath(); g.moveTo(-100, 0); g.lineTo(100, 0); g.stroke();
  for (const [x, gold] of [[-100, true], [100, false]] as [number, boolean][]) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 30, 70); g.moveTo(x, 0); g.lineTo(x + 30, 70); g.stroke();
    g.save(); g.translate(x, 70); g.rotate(-tip); g.fillStyle = "#c8902a"; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 40, 10, 0, 0, Math.PI); g.fill(); g.stroke();
    g.fillStyle = gold ? "#f2c23a" : "#d8dce4"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(-14 + k * 14, -6 - (k % 2) * 5, 10, 5, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  g.restore(); g.restore(); };

export class MWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private sky: THREE.Mesh; private sets: Record<string, THREE.Group> = {}; private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a6a4a", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffc880", 0, 14, 1.4);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    const set = (name: string, o: V3) => { const g = new THREE.Group(); g.position.set(...o); R.add(g); this.sets[name] = g; return g; };
    const add = (g: THREE.Group, ob: THREE.Object3D, x: number, y: number, z: number, ry = 0, s = 1) => { ob.position.set(x, y, z); ob.rotation.y = ry; ob.scale.setScalar(s); g.add(ob); return ob; };
    const plane = (g: THREE.Group, w: number, d: number, col: string | THREE.Material, x = 0, z = 0, y = 0.01) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), typeof col === "string" ? new THREE.MeshLambertMaterial({ color: col }) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };

    // ---- the desert: Giza, the Sphinx, the Nile ----
    { const g = set("DES", DES); g.add(desertGround());
      add(g, pyramid(84), -30, 0, -120); add(g, pyramid(66), 36, 0, -165); add(g, pyramid(40), 4, 0, -215);
      for (let k = 0; k < 3; k++) add(g, pyramid(8, false), -62 + k * 12, 0, -70);
      add(g, sphinx(), 7, 0, -30, -0.35, 0.9);
      add(g, obelisk(9), -9, 0, -24); add(g, obelisk(9), 9.5, 0, -24);
      const nl = nile(420, 24); nl.position.set(62, 0, 30); g.add(nl);
      for (let k = 0; k < 6; k++) add(g, felucca(k), 58 + (k % 2) * 7, 0, -10 - k * 34, Math.PI * (k % 2));
      for (let k = 0; k < 16; k++) { const side = k % 2 ? 1 : -1; add(g, palm(k, 6 + hh(k, 3) * 3), side * (7 + hh(k, 1) * 9) + (side > 0 ? 34 : 0) * (k % 4 === 1 ? 1 : 0), 0, 6 - k * 6 - hh(k, 2) * 4); }
      for (let k = 0; k < 4; k++) add(g, palm(20 + k, 7), 47 + (k % 2) * 4, 0, 4 - k * 12); }
    // ---- Mali: the mosque, the canopy, the gold ----
    { const g = set("MALI", MALI); plane(g, 600, 600, "#c89058", 0, -100, 0);
      add(g, mudMosque(), 0, 0, -26);
      add(g, canopy("#d8302a"), 0, 0, -6);
      for (let k = 0; k < 10; k++) add(g, goldPile(k, 0.7 + hh(k, 2) * 0.6), (k % 2 ? 1 : -1) * (3.2 + (k >> 1) * 1.6), 0, -5 - (k % 3) * 2.4);
      for (let k = 0; k < 5; k++) add(g, baobab(k), (k % 2 ? 1 : -1) * (16 + k * 5), 0, -30 - k * 9);
      for (let k = 0; k < 8; k++) { const hut = new THREE.Group(); hut.add(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 12), new THREE.MeshLambertMaterial({ color: "#b8763e" }))); hut.children[0].position.y = 1.2;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.2, 12), new THREE.MeshLambertMaterial({ color: "#c8a060" })); roof.position.y = 3.4; hut.add(roof); add(g, hut, (k % 2 ? 1 : -1) * (24 + (k >> 1) * 6), 0, -10 - k * 4); } }
    // ---- Cairo: skyline + the bazaar ----
    { const g = set("CAI", CAI); plane(g, 600, 600, "#d8b888", 0, -100, 0);
      plane(g, 6.4, 40, new THREE.MeshLambertMaterial({ map: ctex("me_street", 64, 256, (c, r) => { c.fillStyle = "#c8a878"; c.fillRect(0, 0, 64, 256); for (let k = 0; k < 120; k++) { c.fillStyle = `rgba(120,90,60,${r() * 0.3})`; c.fillRect(r() * 64, r() * 256, 8, 6); } }) }), 0, -12, 0.02);
      for (let k = 0; k < 8; k++) for (const side of [-1, 1]) add(g, stall(k * 2 + (side > 0 ? 1 : 0), side), side * 3.4, 0, 1 - k * 3.2);
      for (let k = 0; k < 9; k++) for (const side of [-1, 1]) add(g, cairoHouse(k * 2 + (side > 0 ? 1 : 0), 5, 7 + ((k + side) % 3) * 2.5), side * 8, 0, 2 - k * 5.4);
      for (let k = 0; k < 40; k++) add(g, cairoHouse(k + 30, 6 + hh(k, 1) * 3, 6 + hh(k, 2) * 8), (hh(k, 3) - 0.5) * 120, 0, -40 - hh(k, 4) * 70);
      for (const [x, z, r] of [[-14, -60, 7], [12, -75, 9], [34, -55, 6], [-34, -85, 8]] as [number, number, number][]) add(g, dome(r), x, 6, z);
      for (const [x, z, h] of [[-22, -58, 30], [-6, -62, 26], [20, -70, 34], [42, -60, 24], [-40, -80, 28]] as [number, number, number][]) add(g, minaret(h), x, 0, z);
      add(g, pyramid(70), -60, 0, -300); add(g, pyramid(56), 10, 0, -340);
      const nl = nile(300, 26); nl.position.set(70, 0, 20); g.add(nl); for (let k = 0; k < 4; k++) add(g, felucca(k + 10), 66 + (k % 2) * 8, 0, -20 - k * 40);
      for (let k = 0; k < 6; k++) add(g, palm(40 + k, 6.5), (k % 2 ? 1 : -1) * 11, 0, -50 - k * 8);
      // money changer's table (scale drawn as a card), tea house cushions + low table
      { const tb = new THREE.Mesh(boxGeo(V(-0.6, 0, -0.4), V(0.6, 0.8, 0.4)), new THREE.MeshLambertMaterial({ color: "#6a4a2a" })); tb.position.set(3.2, 0, -7.5); tb.castShadow = true; g.add(tb); }
      { const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 16), new THREE.MeshLambertMaterial({ color: "#8a5a32" })); tt.position.set(0, 0.18, -19.5); g.add(tt);
        for (let k = 0; k < 4; k++) { const cs = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), new THREE.MeshLambertMaterial({ color: ["#c8302a", "#2a6ad0", "#e8a020", "#2a8a4a"][k] })); const a = (k / 4) * Math.PI * 2 + 0.4; cs.position.set(Math.cos(a) * 1.2, 0.09, -19.5 + Math.sin(a) * 1.2); g.add(cs); }
        for (let k = 0; k < 3; k++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 8), new THREE.MeshLambertMaterial({ color: "#f2c23a" })); cup.position.set(-0.2 + k * 0.2, 0.42, -19.5 + (k - 1) * 0.15); g.add(cup); }
        const pot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshLambertMaterial({ color: "#c8902a" })); pot.position.set(0.2, 0.47, -19.4); g.add(pot); } }
    // ---- the Sultan's palace ----
    { const g = set("PAL", PAL);
      plane(g, 14, 18, new THREE.MeshLambertMaterial({ map: (() => { const t = ctex("me_marble", 128, 128, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#e8dcc4" : "#b8946a"; c.fillRect(i * 32, j * 32, 32, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 6); return t; })() }), 0, -4, 0);
      plane(g, 2.6, 15, "#a81e24", 0, -3.5, 0.02);
      const wall = (w: number, h: number, x: number, z: number, ry: number) => { const base = new THREE.Mesh(new THREE.PlaneGeometry(w, 8), new THREE.MeshLambertMaterial({ color: "#d8c098" })); base.position.set(x, 4, z); base.rotation.y = ry; g.add(base);
        const hi = wallHiero(w, h); hi.position.set(x + (ry ? (ry > 0 ? 0.02 : -0.02) : 0), 1.6 + h / 2 - 0.4, z + (ry ? 0 : 0.02)); hi.rotation.y = ry; g.add(hi); };
      wall(14, 2.4, 0, -13, 0); wall(18, 2.4, -7, -4, Math.PI / 2); wall(18, 2.4, 7, -4, -Math.PI / 2);
      for (const z of [-1, -7, -10]) for (const x of [-3.6, 3.6]) add(g, lotusColumn(6.5), x, 0, z);
      { const d = new THREE.Mesh(boxGeo(V(-2.4, 0, -12.6), V(2.4, 0.6, -10.2)), new THREE.MeshLambertMaterial({ color: "#7a5a3a" })); d.receiveShadow = true; g.add(d); }
      { const gold = new THREE.MeshPhongMaterial({ color: "#f2c23a", emissive: "#5a3a00", shininess: 70 }); const th = new THREE.Group(); th.position.set(0, 0.6, -11.6); g.add(th);
        const back = new THREE.Mesh(boxGeo(V(-0.9, 0, -0.5), V(0.9, 2.8, -0.3)), gold); th.add(back); const seat = new THREE.Mesh(boxGeo(V(-0.9, 0, -0.5), V(0.9, 0.7, 0.4)), gold); th.add(seat);
        for (const sx of [-1, 1]) { const arm = new THREE.Mesh(boxGeo(V(sx * 0.9 - 0.12, 0.7, -0.5), V(sx * 0.9 + 0.12, 1.2, 0.4)), gold); th.add(arm); }
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), gold); disc.position.set(0, 2.4, -0.29); th.add(disc); }
      for (const sx of [-1, 1]) { add(g, goldStatue(), sx * 2.15, 0, -9.3, 0, 1.0); add(g, anubis(), sx * 3.0, 0, -11.9, 0, 1.0); add(g, goldStatue(), sx * 5.4, 0, -11.0, 0, 1.2); }
      add(g, goldMask(), -3.5, 0, -4.4, 0.6, 1.15); add(g, sarcophagus(), 5.0, 0, -4.4, -0.3, 1.25);
      for (const [x, z] of [[-2, -2], [2, -2], [-2, -7], [2, -7], [0, -10]]) add(g, hangLamp(), x, 7.4, z);
      for (let k = 0; k < 4; k++) add(g, goldPile(k + 30, 0.5), -6.0 + (k % 2) * 0.8, 0, -7 - k * 1.1);
      for (let k = 0; k < 4; k++) add(g, goldPile(k + 40, 0.5), 6.0 - (k % 2) * 0.8, 0, -7 - k * 1.1);
      // a window in the left wall that frames a minaret
      { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.8), new THREE.MeshBasicMaterial({ map: ctex("me_win", 128, 200, (c) => { const gr = c.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#7ab0e8"); gr.addColorStop(1, "#ffe0b0"); c.fillStyle = gr; c.fillRect(0, 0, 128, 200);
          c.fillStyle = "#e8d8b8"; c.fillRect(56, 40, 16, 160); c.fillRect(48, 90, 32, 8); c.beginPath(); c.arc(64, 40, 10, 0, 7); c.fill(); c.fillStyle = "#d8c098"; c.fillRect(0, 150, 128, 50); c.beginPath(); c.arc(30, 150, 22, Math.PI, 0); c.fill(); }) }));
        win.position.set(-6.98, 3.0, -3); win.rotation.y = Math.PI / 2; g.add(win); } }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0, E = endOf(id);
    const c = camAt(f), sh = shakeAt(f);
    const hk = id === 7 || id === 5 ? 0.5 : 1;
    const hx = (Math.sin(t * 0.83) * 0.6 + Math.sin(t * 1.91 + 1) * 0.4) * 0.012 * hk, hy = (Math.sin(t * 1.17 + 2) * 0.6 + Math.sin(t * 2.3) * 0.4) * 0.009 * hk;
    cam.position.set(c.pos[0] + sh + hx, c.pos[1] + sh * 0.6 + hy, c.pos[2] + sh * 0.3); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    const place = PLACE[id];
    for (const [k, g] of Object.entries(this.sets)) g.visible = (k === "DES" && place === DES) || (k === "MALI" && place === MALI) || (k === "CAI" && place === CAI) || (k === "PAL" && place === PAL);
    const MD: Record<Mood, { top: string; hor: string; sunC: string; sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3; fog: [number, number] }> = {
      day: { top: "#4a8ae0", hor: "#f8e4c4", sunC: "#fff0d0", sun: "#fff0d8", sunI: 2.5, hemi: 0.62, dir: [0.5, 0.7, 0.55], lit: [1.6, 1.48, 1.28], shade: [0.55, 0.5, 0.62], ch: [1.03, 1.0, 0.96], fog: [90, 700] },
      mali: { top: "#5a9ae0", hor: "#fce4c0", sunC: "#fff0d0", sun: "#fff0d8", sunI: 2.4, hemi: 0.62, dir: [-0.4, 0.7, 0.6], lit: [1.62, 1.48, 1.26], shade: [0.55, 0.5, 0.6], ch: [1.03, 1.0, 0.95], fog: [80, 600] },
      warm: { top: "#5a90d8", hor: "#ffdcb0", sunC: "#fff0d0", sun: "#ffe4b8", sunI: 2.3, hemi: 0.64, dir: [0.45, 0.65, 0.6], lit: [1.66, 1.46, 1.2], shade: [0.56, 0.5, 0.58], ch: [1.05, 1.0, 0.93], fog: [70, 600] },
      palace: { top: "#5a90d8", hor: "#ffdcb0", sunC: "#000000", sun: "#ffd8a0", sunI: 1.6, hemi: 0.7, dir: [-0.7, 0.55, 0.3], lit: [1.6, 1.42, 1.18], shade: [0.6, 0.52, 0.58], ch: [1.06, 1.0, 0.92], fog: [60, 400] },
      late: { top: "#6a80c8", hor: "#ffc890", sunC: "#ffd090", sun: "#ffd098", sunI: 2.1, hemi: 0.62, dir: [0.6, 0.45, 0.6], lit: [1.7, 1.4, 1.1], shade: [0.56, 0.48, 0.58], ch: [1.08, 0.98, 0.88], fog: [60, 560] },
      sunset: { top: "#5a4a98", hor: "#ff9a5a", sunC: "#ffb070", sun: "#ffb478", sunI: 2.2, hemi: 0.55, dir: [0.2, 0.22, -0.95], lit: [1.75, 1.3, 1.0], shade: [0.5, 0.42, 0.62], ch: [1.1, 0.95, 0.85], fog: [60, 520] },
    };
    const m0 = MD[SHOT_MOOD[id]], sunDir = new THREE.Vector3(...m0.dir).normalize();
    setSky(this.sky, m0.top, m0.hor, m0.sunC, sunDir); this.sky.position.copy(cam.position);
    scene.background = new THREE.Color(m0.hor); scene.fog = new THREE.Fog(m0.hor, m0.fog[0], m0.fog[1]);
    this.hemi.intensity = m0.hemi; this.hemi.color.set(m0.sun); this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI;
    this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    const wide = id === 3 || id === 4 || id === 5 || id === 7 || id === 18; const scam = this.sun.shadow.camera; const sb = wide ? 40 : 12;
    scam.left = -sb; scam.right = sb; scam.top = sb; scam.bottom = -sb; scam.near = 1; scam.far = 220; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(...m0.lit); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.04, 0.03, 0.05); TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.1;
    CHAR.uCharTint.value.set(...m0.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = place === PAL ? 2.2 : 0; this.lamp.position.set(PAL[0], 4.5, -5);
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 16), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.02, z + 0.02], w: 0.8 * (opt.scale ?? 1), h: 0.32 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffe8c0", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const coinRain = (cx: number, cz: number, n: number, t0: number, spread = 3, top = 4, sz = 0.16) => { if (t < t0) return; for (let k = 0; k < n; k++) { const u = ((t - t0) * 0.9 + hh(k, 31)) % 1;
      fxc.push({ key: "coin", cw: 128, ch: 128, draw: drawCoin, at: [cx + (hh(k, 32) - 0.5) * spread, top - u * top, cz + (hh(k, 33) - 0.5) * spread * 0.5], w: sz, h: sz * (0.4 + 0.6 * Math.abs(Math.cos(u * 12 + k))), rot: k }); } };
    const burst = (p: V3, t0: number, n = 12, sz = 0.14) => { const u = t - t0; if (u < 0 || u > 1.2) return; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, v = 1.6 + hh(k, 41) * 1.2;
      fxc.push({ key: "coin", cw: 128, ch: 128, draw: drawCoin, at: [p[0] + Math.cos(a) * v * u, p[1] + 2.2 * u - 4.5 * u * u + Math.sin(a) * 0.4 * u, p[2] + Math.sin(a) * 0.5 * u], w: sz, h: sz * (0.4 + 0.6 * Math.abs(Math.cos(u * 14 + k))), rot: k }); } };
    const sack = (p: V3, size = 0.45) => fxc.push({ key: "sack", cw: 256, ch: 256, draw: SACK, at: p, w: size, h: size, yaw: true });
    const camel = (x: number, z: number, ph: number, gold: boolean, size = 2.6, mirror = false) => fxc.push({ key: "camel" + (gold ? "G" : "") + q(ph, 8) + (mirror ? "m" : ""), cw: 600, ch: 420,
      draw: (p) => { if (mirror) { p.g.translate(600, 0); p.g.scale(-1, 1); } drawCamel(ph, gold)(p); }, at: [x, size * 0.7 * 0.5 - 0.02, z], w: size, h: size * 0.7, yaw: true });
    const motes = (base: V3, spread: number, n: number, op = 0.6) => { for (let k = 0; k < n; k++) { const u = (t * 0.05 + hh(k, 21)) % 1; const sz = 0.035 + hh(k, 24) * 0.04;
      fxc.push({ key: "mote", cw: 64, ch: 64, draw: MOTE, at: [base[0] + (hh(k, 22) - 0.5) * spread + Math.sin(t * 0.4 + k) * 0.15, base[1] + (u - 0.5) * 2.4, base[2] + (hh(k, 23) - 0.5) * spread * 0.6], w: sz, h: sz, soft: true, op: op * Math.sin(u * Math.PI) }); } };
    const beams = (pts: V3[], len: number, wd: number, rot: number, op: number) => pts.forEach((pp, k) => fxc.push({ key: "beam", cw: 128, ch: 512, draw: BEAM, at: pp, w: wd, h: len, rot: rot + k * 0.05, soft: true, op: op * (0.85 + 0.15 * Math.sin(t * 0.7 + k)) }));
    const sand = (p: V3, n: number, op: number, size = 3) => { for (let k = 0; k < n; k++) { const u = (t * 0.2 + hh(k, 3)) % 1; fxc.push({ key: "sand", cw: 256, ch: 256, draw: SAND, at: [p[0] + (hh(k, 1) - 0.5) * size * 3, p[1] + u * 1.2, p[2] + (hh(k, 2) - 0.5) * size], w: size * (0.8 + u * 0.6), h: size * 0.6 * (0.8 + u * 0.6), soft: true, op: op * (1 - u) }); } };
    const D = DES[0], Mx = MALI[0], C = CAI[0], P = PAL[0];
    const HOLD: Pz = { l: [-0.2, 0.45, true], r: [-0.2, 0.45, true] };
    const walkMansa = (x: number, z: number, ph: number, expr: Expr = "neutral", wave = false) => person("mansa", MANSA, x, z, expr, { seed: 7, mode: "march", phase: ph, pose: wave ? { r: [0.6, -0.55, true] } : undefined, headTilt: 0 });
    const caravan = (x0: number, z0: number, n: number, ph0: number, dx = 0, dz = -1.6, people = true) => { for (let k = 0; k < n; k++) {
      const x = x0 + dx * k + (k % 2 ? 0.7 : -0.7), z = z0 + dz * k;
      if (k % 3 === 2) camel(x + 0.4, z, ph0 + k * 0.17, true, 2.4, true); else if (people) person("cv" + (k % 6), MALIAN(k), x, z, "neutral", { seed: 20 + (k % 6), mode: "march", phase: ph0 + k * 0.23 }); } };

    // ================= the shots =================
    if (id === 1 || id === 19) { // HOOK / LOOP: Mansa Musa walks toward us in front of Giza
      const walk = id === 1 ? (t - T0) : 0;
      walkMansa(D, -1.0 + Math.min(walk, 6) * 0.08, t * 0.9, id === 1 && t > KW.broke - 0.1 && t < KW.broke + 1.0 ? "shock" : id === 19 ? "smile" : "neutral", id === 19 && t > KW.only - 0.2);
      caravan(D - 0.4, -3.6, 9, t * 0.9);
      if (id === 1) { text("1324", [D, 3.1, -3.5], 1.7, 2.0, "#ffd860", 1.8);
        if (t > KW.broke - 0.1) { coinRain(D, -1.6, 22, KW.broke - 0.1, 5, 4.5, 0.18); burst([D + 0.4, 1.2, -0.6], KW.broke, 16); }
        for (let k = 0; k < 4; k++) person("eg" + k, MERCHANT(k), D + (k < 2 ? -2.6 - k * 0.9 : 2.6 + (k - 2) * 0.9), -2.6 - (k % 2), t > KW.broke ? "shock" : "neutral", { seed: 60 + k, mirror: k >= 2 }); }
      sand([D, 0.1, -6], 3, 0.2, 4); motes([D, 1.6, -1], 5, 12, 0.5);
    } else if (id === 2) { // Mansa Musa, ruler of Mali, on his throne
      person("mansaS", MANSA, Mx, -5.25, "neutral", { seed: 7, mode: "sit", y: 0.95, headTilt: -2 });
      for (const sx of [-1, 1]) person("mg" + sx, { ...MALIAN(sx > 0 ? 1 : 3), spear: true, build: "tall" }, Mx + sx * 2.6, -5.0, "neutral", { seed: 30 + sx, mirror: sx > 0 });
      text("MANSA MUSA", [Mx, 4.2, -6.5], KW.mansa - 0.1, 3.2, "#ffd860", 4); text("KING OF MALI", [Mx, 3.4, -6.5], KW.mali - 0.1, 2.4, "#ffffff", 3);
      sparkle([Mx + 1.2, 1.6, -4.6], 0.3, KW.mansa + 0.3); fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [Mx, 2.2, -6.4], w: 3.4, h: 3.4, soft: true, op: 0.4 });
    } else if (id === 3) { // the richest empire in Africa: gold everywhere
      person("mansaS", MANSA, Mx, -5.25, "smile", { seed: 7, mode: "sit", y: 0.95 });
      for (let k = 0; k < 10; k++) { const x = Mx + (k % 2 ? 1 : -1) * (2 + (k >> 1) * 1.7), z = -2 - (k % 3) * 1.4; person("mc" + (k % 5), MALIAN(k), x, z, "smile", { seed: 40 + k, pose: HOLD, mirror: k % 2 === 1 }); sack([x, 1.1, z + 0.25], 0.42); }
      for (let k = 0; k < 6; k++) sparkle([Mx + (hh(k, 5) - 0.5) * 12, 1 + hh(k, 6) * 3, -6 - hh(k, 7) * 4], 0.5, KW.richest + k * 0.25);
      text("RICHEST", [Mx, 9.2, -14], KW.richest, 7.5, "#ffd860", 2.4); text("IN AFRICA", [Mx, 7.4, -14], KW.africa - 0.1, 6.0, "#ffffff", 1.2);
    } else if (id === 4 || id === 5) { // the caravan sets off / sixty thousand people
      const ph = t * 0.9;
      walkMansa(D + 0.4, 1.0 - (t - T0) * 0.4, ph);
      caravan(D - 0.3, -0.8 - (t - T0) * 0.4, id === 5 ? 18 : 12, ph);
      if (id === 4 || id === 5) { for (let r = 0; r < 6; r++) for (let k = 0; k < 9; k++) { const x = D + (k - 4) * 2.3 + (r % 2) * 1.1, z = -16 - r * 5.5 - (t - T0) * 0.4;
          person("crowd" + ((r * 9 + k) % 8), MALIAN(r * 9 + k), x, z, "neutral", { seed: 80 + ((r * 9 + k) % 8), mode: "march", phase: ph + k * 0.13 + r * 0.31 }); if ((r + k) % 4 === 0) camel(x + 1.1, z - 1, ph + k * 0.2, true, 2.4, true); }
        if (id === 5) text("60,000", [D, 6.5, -12], KW.sixty - 0.05, 10.0, "#ffd860", 2.2); }
      sand([D, 0.2, -10], 5, 0.28, 6);
    } else if (id === 6) { // camels loaded with gold
      for (let k = 0; k < 7; k++) camel(D + 4.5 - ((t - T0) * 1.0 + k * 2.2) % 15, -1.0 - (k % 3) * 1.5, t * 1.0 + k * 0.25, true, 2.9, true);
      for (let k = 0; k < 5; k++) person("cw" + k, MALIAN(k + 2), D + 3.6 - ((t - T0) * 1.0 + k * 2.9 + 1.1) % 15, 0.3 - (k % 2) * 2.6, "neutral", { seed: 90 + k, mode: "march", phase: t + k * 0.3 });
      for (let k = 0; k < 4; k++) sparkle([D - 1 + k * 1.2, 2.4 + (k % 2) * 0.3, -1.2], 0.25, KW.gold1 - 0.2 + k * 0.15);
      sand([D, 0.1, -2], 3, 0.25, 3);
    } else if (id === 7) { // Cairo
      caravan(C, 8, 10, t * 0.9, 0, -1.4); text("CAIRO", [C, 22, -10], KW.cairo - 0.2, 14, "#ffd860", 1.6);
    } else if (id >= 8 && id <= 11) { // the palace: the Sultan, the guards, kiss the ground, no, pray
      person("sultan", SULTAN, P, -11.2, id === 10 ? "shock" : "stern", { seed: 3, mode: "sit", y: 1.3, headTilt: 0 });
      const point = id === 9 && t > KW.kiss - 0.3;
      for (const sx of [-1, 1]) person("guard" + sx, GUARD(sx > 0 ? 1 : 0), P + sx * 1.15, -6.0, id === 10 ? "shock" : "stern", { seed: 10 + sx, mirror: sx > 0, pose: point && sx < 0 ? { r: [0.9, 1.1, true] } : undefined });
      for (let k = 0; k < 6; k++) person("off" + k, OFFICIAL(k), P + (k % 2 ? 1 : -1) * (2.2 + (k >> 1) * 0.9), -8.2 - (k >> 1) * 0.8, id === 10 ? "shock" : "neutral", { seed: 50 + k, mirror: k % 2 === 1 });
      const mz = id === 8 ? -2.0 - Math.min(1, (t - T0) / 1.6) * 2.4 : id === 11 ? -3.0 : -4.6;
      const shake = id === 10 ? Math.sin((t - T0) * 9) * 10 * Math.max(0, 1 - (t - T0) / 1.4) : undefined;
      person("mansa", MANSA, P + (id === 11 ? -2.2 : 0.05), mz, id === 10 ? "stern" : id === 11 ? "smile_closed" : "neutral", { seed: 7, mode: id === 8 && t - T0 < 1.6 ? "march" : "stand", phase: t * 0.9, headTilt: shake ?? 0 });
      if (point) text("KISS THE GROUND", [P, 2.45, -6.2], KW.kiss - 0.1, 1.8, "#ffffff", 1.8);
      if (id === 10) text("NO.", [P + 0.05, 1.0, -4.3], KW.no - 0.05, 0.42, "#ffd860", 1.6);
      if (id === 11) beams([[P - 4.6, 3.2, -3.0], [P - 3.8, 2.8, -3.3]], 5.5, 1.1, -0.9, 0.6);
      motes([P, 2.0, -5], 6, 14, 0.55);
    } else if (id === 12) { // gifts: every officer, every official, every man at court
      person("mansa", MANSA, P, -4.6, "grin", { seed: 7, pose: { r: [0.9, 0.3, true] } });
      person("sultan", SULTAN, P, -11.2, t > KW.every3 ? "shock" : "neutral", { seed: 3, mode: "sit", y: 1.3 });
      const got = (k: number) => [KW.every1, KW.every2, KW.every3, KW.every3 + 0.25, KW.every3 + 0.5, KW.every3 + 0.75][k] ?? KW.every3;
      for (let k = 0; k < 6; k++) { const x = P + (k % 2 ? 1 : -1) * (2.6 + (k >> 1) * 0.9), z = -6.0 - (k >> 1) * 0.9, has = t > got(k) - 0.1;
        person("off" + k, OFFICIAL(k), x, z, has ? "grin" : "neutral", { seed: 50 + k, mirror: k % 2 === 1, pose: has ? HOLD : undefined });
        if (has) { sack([x, 1.05, z + 0.3], 0.42); burst([x, 1.3, z + 0.3], got(k), 10, 0.12); sparkle([x + 0.3, 1.8, z + 0.3], 0.25, got(k)); } }
      for (const sx of [-1, 1]) person("guard" + sx, GUARD(sx > 0 ? 1 : 0), P + sx * 1.2, -8.6, t > KW.every3 ? "grin" : "stern", { seed: 10 + sx, mirror: sx > 0, pose: t > KW.court ? HOLD : undefined });
      if (t > KW.court) for (const sx of [-1, 1]) sack([P + sx * 1.2, 1.05, -8.3], 0.4);
      if (t > KW.every3) coinRain(P, -6, 26, KW.every3, 7, 6, 0.16);
      motes([P, 2.0, -5], 6, 12, 0.5);
    } else if (id === 13 || id === 15) { // the bazaar: merchants grinning / everyone has gold
      for (let k = 0; k < 8; k++) { const side = k % 2 ? 1 : -1, z = 0.6 - (k >> 1) * 3.2;
        person("mer" + k, MERCHANT(k), C + side * 2.6, z, id === 13 ? "grin" : k === 3 ? "dazed" : "smile", { seed: 70 + k, mirror: side > 0, pose: id === 15 || t > KW.fortunes ? HOLD : undefined });
        if (id === 15 || t > KW.fortunes + k * 0.1) sack([C + side * 2.6, 1.05, z + 0.3], 0.38);
        if (id === 13) coinRain(C + side * 2.9, z, 4, KW.fortunes + k * 0.1, 0.6, 1.8, 0.1); }
      if (id === 13) { for (let k = 0; k < 3; k++) person("cv" + k, MALIAN(k), C + (k - 1) * 0.9, -2.4 - k * 0.6, "smile", { seed: 20 + k, mode: "stroll", phase: t * 0.7 + k * 0.3 });
        person("mansa", MANSA, C + 0.2, -0.6, "smile", { seed: 7, mode: "stroll", phase: t * 0.6 }); text("FORTUNES", [C, 3.6, -6], KW.fortunes - 0.1, 3.0, "#ffd860", 2.0); }
      else { person("kid", KID, C - 0.55, -0.6, "laugh", { seed: 5, pose: { r: [0.7, -0.4, true] } }); fxc.push({ key: "bar", cw: 128, ch: 128, draw: drawBar, at: [C - 0.3, 1.25, -0.5], w: 0.3, h: 0.3 });
        for (let k = 0; k < 3; k++) person("eld" + k, ELDER(k), C - 0.5 + k * 0.85, -2.6 - k * 0.9, "smile", { seed: 100 + k, pose: HOLD });
        for (let k = 0; k < 3; k++) sack([C - 0.5 + k * 0.85, 1.0, -2.3 - k * 0.9], 0.34);
        if (t > KW.stops - 0.2) { const u = t - (KW.stops - 0.2); person("bored", MERCHANT(2), C - 2.2, -6.0, "neutral", { seed: 73, pose: { r: [0.9, -0.8, true] } });
          fxc.push({ key: "coin", cw: 128, ch: 128, draw: drawCoin, at: [C - 2.0 + u * 0.8, 2.1 + u * 1.6 - u * u * 3.2, -5.9], w: 0.16, h: 0.16 * Math.abs(Math.cos(u * 12)), rot: u * 6 }); }
        coinRain(C, -4, 12, T0, 6, 4, 0.12); }
      motes([C, 1.6, -4], 6, 12, 0.5);
    } else if (id === 14) { // that was the problem: the money changer's scale tips
      const tip = smooth((t - KW.problem + 0.3) / 0.6) * 0.32;
      fxc.push({ key: "scale" + q(tip, 40), cw: 256, ch: 256, draw: SCALE(tip), at: [C + 3.2, 1.25, -7.4], w: 0.9, h: 0.9 });
      person("changer", MERCHANT(3), C + 3.25, -8.1, t > KW.problem - 0.2 ? "nervous" : "neutral", { seed: 75 });
      fxc.push({ key: "coin", cw: 128, ch: 128, draw: drawCoin, at: [C + 2.95, 0.88, -7.3], w: 0.14, h: 0.14 });
    } else if (id === 16) { // the price fell, and stayed down
      const n = (t < KW.fell - 0.1 ? 0 : smooth((t - KW.fell + 0.1) / 0.5)) + (t < KW.stayed ? 0 : smooth((t - KW.stayed) / 0.8));
      fxc.push({ key: "board" + q(n, 20), cw: 512, ch: 384, draw: drawPriceBoard(n), at: [C - 3.0, 1.85, -12.2], w: 1.15, h: 0.86 });
      person("seller", MERCHANT(0), C - 2.05, -12.0, t > KW.fell ? "sad" : "neutral", { seed: 76, mirror: true });
    } else if (id === 17) { // twelve years later: old men at the tea house, still talking about him
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4;
        person("old" + k, ELDER(k), C + Math.cos(a) * 1.2, -19.5 + Math.sin(a) * 1.2, t > KW.generous - 0.2 ? (k % 2 ? "laugh" : "smile_closed") : k === 1 ? "grin" : "neutral",
          { seed: 110 + k, mode: "sit", y: 0.12, mirror: Math.cos(a) > 0, pose: k === 1 ? { r: [0.6 + 0.2 * Math.sin(t * 4), -0.2, true] } : undefined }); }
      text("12 YEARS LATER", [C, 2.7, -20.2], T0 + 0.05, 2.4, "#ffd860", 2.4);
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [C, 1.0, -19.9], w: 3.0, h: 2.0, soft: true, op: 0.35 });
    } else if (id === 18) { // one man went on a trip... over a decade to recover (sunset)
      caravan(D - 0.5, -8 - (t - T0) * 0.6, 12, t * 0.9);
      walkMansa(D + 0.5, -7.0 - (t - T0) * 0.6, t * 0.9);
      person("sweeper", MERCHANT(4), D - 1.4, 2.0, "sad", { seed: 77, pose: { l: [0.2, 0.9, true], r: [0.4, 0.9, true] } });
      for (let k = 0; k < 8; k++) fxc.push({ key: "coin", cw: 128, ch: 128, draw: drawCoin, at: [D - 1.0 + k * 0.25, 0.04, 2.3 + (k % 3) * 0.15], w: 0.12, h: 0.05, rot: 0 });
      sand([D, 0.1, -10], 4, 0.25, 6);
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
      if (p.w <= 0.001) continue;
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
    void SCENES; void clamp01; void lerp; void E;
    return focus;
  }
}

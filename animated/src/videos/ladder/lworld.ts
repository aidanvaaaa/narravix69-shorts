// "He Carved 6,000 Steps For The Woman He Loved": a painted Chinese mountain world (sky dome, misty karst peaks, the
// cliff with its carved staircase, a village with tiled roofs, lanterns and signs, rice terraces), the cave photo, and
// the bean-head cast standing on the ground with contact shadows; carving sparks, seasons, fireworks, hearts.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawHeart } from "../lamp/ltoon";
import { Assets } from "../germs/gassets";
import { tears } from "../wind/wparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, SHOT_BD, BD_CFG, Mood, CLIFF, VILLAGE, CAVE, PEAKS_C, SP, rampY, stepsAt, carveI, CARVE_I, LANDING_I, clamp01, lerp, smooth } from "./lstory";
import { skyDome, setSky, karstPeaks, cliff, cnHouse, terraces, well, paifang, toolRow, chisel, strawHat, hh, ZH, NSTEP } from "./lparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };

// ---- the cast ----
const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"];
const LIU_Y: Outfit = { jacket: "#3a5a8a", pants: "#2a2a34", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", skin: "#eec9a0", buttons: "#d8d0c0", build: "adult" };
const LIU_O: Outfit = { ...LIU_Y, jacket: "#4e5e70", pants: "#3a3a40", hair: "#d8d8d8", skin: "#e2b892" };
const XU_Y: Outfit = { jacket: "#c84a5a", pants: "#2a2a34", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", dress: "#c84a5a", skin: "#f0c8a0", buttons: "#f2c84a", build: "adult" };
const XU_O: Outfit = { ...XU_Y, jacket: "#8a5a6a", dress: "#8a5a6a", hair: "#efefef", skin: "#e6be98", build: "stout" };
const KID = (i: number): Outfit => ({ jacket: ["#e8a030", "#3fae6a", "#e87ab0", "#3a7ad8"][i % 4], pants: "#2a2a40", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", dress: i % 2 ? ["#3fae6a", "#e87ab0"][i % 2] : undefined, skin: SK[i % 5], build: "kid" });
const VIL = (i: number): Outfit => ({ jacket: ["#4a5a6a", "#6a4a3a", "#3a5a4a", "#5a5a7a", "#7a6a4a", "#2a3a5a"][i % 6], pants: ["#2a2a30", "#3a3a40", "#4a3e32"][i % 3], boots: "#1a1a1a", hat: "hair",
  hair: ["#1c1410", "#2a1c14", "#8a8a8a", "#d8d8d8"][i % 4], skin: SK[i % 5], dress: i % 3 === 2 ? ["#a83a3a", "#3a6a8a", "#6a4a7a"][i % 3] : undefined, build: i % 5 === 4 ? "stout" : "adult" });
const HIKER = (i: number): Outfit => ({ jacket: ["#e83a2a", "#f2b830", "#2a9ad8"][i % 3], pants: "#2a2a34", boots: "#5a3a26", hat: "cap", cap: ["#2a2a2a", "#e83a2a", "#f4f4f4"][i % 3], skin: SK[i % 5], build: "adult" });
const COUPLE = (i: number): Outfit => ({ jacket: ["#3a7ad8", "#e87ab0", "#2a2a34", "#f2c230", "#e8443a", "#3fae6a", "#f4f4f4", "#7b5ac9"][i % 8], pants: ["#2a2a40", "#1e1e24", "#3a3a4a"][i % 3], boots: "#f4f4f4",
  hat: "hair", hair: ["#1c1410", "#2a1c14", "#3a2a1c"][i % 3], dress: i % 2 ? ["#e87ab0", "#f2c230", "#e8443a", "#7b5ac9"][(i >> 1) % 4] : undefined, skin: SK[i % 5], build: "adult" });
const BRONZE: Outfit = { jacket: "#7a5628", pants: "#6e4c22", boots: "#5a3e1c", hat: "hair", hair: "#5a3e1c", skin: "#a87c3e", build: "adult" };
const BRONZE_W: Outfit = { ...BRONZE, dress: "#7a5628" };

// ---- painted fx ----
const TXT = (word: string, size = 150, col = "#ffffff", font = "Georgia, serif") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = size; g.font = `900 ${fs}px ${font}`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px ${font}`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,16,12,0.9)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const PETAL = (col: string) => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "rgba(90,60,40,0.4)"; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 10); g.bezierCurveTo(52, 18, 50, 46, 32, 56); g.bezierCurveTo(14, 46, 12, 18, 32, 10); g.fill(); g.stroke(); };
const SNOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,214,150,A)"), FIRE = GLOW("rgba(255,140,50,A)"), MOON = GLOW("rgba(200,215,255,A)");
const MIST = (p: Pen) => { const g = p.g; for (let k = 0; k < 10; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 90); gr.addColorStop(0, "rgba(245,248,248,0.5)"); gr.addColorStop(1, "rgba(245,248,248,0)"); g.save(); g.translate(30 + k * 50, 128 + Math.sin(k * 2.1) * 30); g.scale(1.6, 0.55); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fill(); g.restore(); } };
const SPARK = (p: Pen) => { const g = p.g; g.strokeStyle = "#ffe08a"; g.lineWidth = 5; g.lineCap = "round"; for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * hh(k, 1)), r0 = 8, r1 = 30 + hh(k, 2) * 30; g.beginPath(); g.moveTo(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0); g.lineTo(64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = "rgba(220,210,190,0.7)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(40 + hh(k, 3) * 48, 70 + hh(k, 4) * 30, 4 + hh(k, 5) * 6, 0, 7); g.fill(); } };
const FIREWORK = (col: string) => (p: Pen) => { const g = p.g; g.strokeStyle = col; g.lineCap = "round"; for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; g.lineWidth = 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116, 5, 0, 7); g.fill(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,10,0.5)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const LANTERN = (p: Pen) => { const g = p.g; g.fillStyle = "#ffd890"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.roundRect(34, 30, 60, 76, 14); g.fill(); g.stroke(); g.fillStyle = "#c83a20"; g.fillRect(30, 22, 68, 12); g.fillRect(30, 102, 68, 12); g.strokeStyle = "#241726"; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 22); g.stroke(); };
const BANNER = (p: Pen) => { const g = p.g; g.fillStyle = "#c8261e"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#f2c84a"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = "#f2c84a"; g.font = `900 78px ${ZH}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("最美爱情故事", 256, 66); };
const both = (...fs: ((p: Pen) => void)[]) => (p: Pen) => fs.forEach((f) => f(p));

export class LWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh; private sky: THREE.Mesh; private peaks: THREE.Group;
  private cl!: ReturnType<typeof cliff>; private v = new THREE.Vector3(); private gate!: THREE.Object3D; private tools!: THREE.Object3D; private plinths!: THREE.Group;

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#6a7a5a", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffb060", 0, 7, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.4, depthWrite: false })); this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    this.peaks = karstPeaks(5, 90, 130, 300); this.peaks.position.set(...PEAKS_C); this.peaks.traverse((o) => o.layers.set(NOINK)); R.add(this.peaks);
    const add = <T extends THREE.Object3D>(o: T, p?: V3, ry = 0) => { if (p) o.position.set(...p); o.rotation.y = ry; o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); R.add(o); return o; };
    // ---- the cliff + staircase, the gate, the bronze-statue plinths, the tools ----
    this.cl = cliff(); add(this.cl.g, CLIFF);
    this.gate = add(paifang(), [CLIFF[0] - 10.5, 0, -1.0]); this.tools = add(toolRow(), [CLIFF[0] - 11.0, 0, 0.6], 0.2);
    this.plinths = new THREE.Group(); R.add(this.plinths); for (const x of [-13.6, -7.4]) { const pl = new THREE.Mesh(boxGeo(V(-0.4, 0, -0.4), V(0.4, 0.6, 0.4)), new THREE.MeshLambertMaterial({ color: "#8a867a" })); pl.position.set(CLIFF[0] + x, 0, 0.2); this.plinths.add(pl); }
    // ---- the village: houses around a little square, a well, terraces falling away in front ----
    { const V0 = VILLAGE[0];
      ([[-6.2, -5, 0], [0, -5.4, 0], [6.2, -5, 0], [-9.6, 0.5, Math.PI / 2], [9.6, 0.5, -Math.PI / 2], [-12, -9, 0.2], [5, -11, -0.1], [-3, -12, 0]] as [number, number, number][]).forEach(([x, z, ry], i) => add(cnHouse(i), [V0 + x, 0, z], ry));
      add(well(), [V0 + 2.4, 0, -0.6]);
      const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), new THREE.MeshLambertMaterial({ map: (() => { const t = ctex("vl_sq", 256, 256, (c, r) => { c.fillStyle = "#9a8e78"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 22) { c.fillStyle = `rgba(${r() < 0.5 ? "60,52,40" : "190,180,160"},${0.15 + r() * 0.15})`; c.fillRect(x + (y % 32 ? 11 : 0), y, 20, 14); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t; })() }));
      sq.rotation.x = -Math.PI / 2; sq.position.set(V0, 0.005, -3); sq.receiveShadow = true; R.add(sq);
      add(new THREE.Mesh(boxGeo(V(-11, -12, -11), V(11, 0, 5)), new THREE.MeshLambertMaterial({ color: "#6a6252" })), [V0, -0.01, 0]);
      add(terraces(3), [V0, 0, 3.5]);
      // a string of red lanterns across the square
      const lan = new THREE.MeshLambertMaterial({ color: "#d42a20", emissive: "#7a1408" });
      for (let k = 0; k < 9; k++) { const x = -6 + k * 1.5, sag = Math.sin((k / 8) * Math.PI) * 0.5; const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8).scale(1, 0.85, 1), lan); l.position.set(V0 + x, 3.4 - sag, -2.2); R.add(l); }
      const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(V0 - 6.5, 3.6, -2.2), V(V0, 3.1, -2.2), V(V0 + 6.5, 3.6, -2.2)]), 20, 0.01, 4), new THREE.MeshBasicMaterial({ color: "#2a2a2a" })); R.add(wire); }
    // ---- the cave: a fire, an oil lamp, a straw bed, pots ----
    { const C0 = CAVE[0]; const stone = new THREE.MeshLambertMaterial({ color: "#6a6458" });
      for (let k = 0; k < 8; k++) add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), stone), [C0 + Math.cos(k / 8 * 6.28) * 0.35, 0.06, -0.6 + Math.sin(k / 8 * 6.28) * 0.35]);
      for (let k = 0; k < 4; k++) { const lg = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), new THREE.MeshLambertMaterial({ color: "#4a3020" })), [C0, 0.08, -0.6]); lg.rotation.set(Math.PI / 2, k * 0.8, 0); }
      add(new THREE.Mesh(boxGeo(V(-0.8, 0, -0.5), V(0.8, 0.2, 0.5)), new THREE.MeshLambertMaterial({ color: "#c8a85a" })), [C0 - 1.4, 0, -1.5]);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, 6.28, 0, Math.PI / 2).rotateX(Math.PI), new THREE.MeshLambertMaterial({ color: "#3a3430", side: THREE.DoubleSide })), [C0 + 1.0, 0.22, -1.4]); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh, c.pos[1] + sh * 0.6, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 800; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    const [bn, u0, tint, mood0] = SHOT_BD[id];
    // the seasons turn during "for over 50 years"
    const season = id === 15 ? Math.min(3, Math.floor(clamp01((t - T0) / (SCENES[15] - T0)) * 4)) : -1;
    const mood: Mood = season === 0 ? "spring" : season === 1 ? "day" : season === 2 ? "autumn" : season === 3 ? "winter" : mood0;
    { const c0 = camAt(Math.round((s.a + s.b) / 2)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue; m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang; (m.material as THREE.MeshBasicMaterial).color.set(tint); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); this.catcher.visible = bn !== ""; }
    const MD: Record<Mood, { top: string; hor: string; sunC: string; sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3; fog: [number, number] }> = {
      day: { top: "#6a9ad0", hor: "#dce8e4", sunC: "#fff0d0", sun: "#fff2e0", sunI: 2.2, hemi: 0.6, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.45, 1.32], shade: [0.5, 0.5, 0.6], ch: [1, 1, 1], fog: [70, 560] },
      mist: { top: "#a8b8c4", hor: "#eef0ec", sunC: "#fff8e8", sun: "#f4f0e8", sunI: 1.5, hemi: 0.7, dir: [-0.4, 0.7, 0.5], lit: [1.38, 1.38, 1.34], shade: [0.55, 0.56, 0.62], ch: [0.98, 0.98, 1.0], fog: [35, 360] },
      dawn: { top: "#8aa0c8", hor: "#f8d8c0", sunC: "#ffd8a0", sun: "#ffd8b0", sunI: 2.3, hemi: 0.75, dir: [0.6, 0.35, -0.6], lit: [1.5, 1.32, 1.18], shade: [0.5, 0.48, 0.6], ch: [1.04, 0.98, 0.94], fog: [35, 340] },
      night: { top: "#0e1630", hor: "#2a3458", sunC: "#000000", sun: "#a8b8f0", sunI: 0.7, hemi: 0.35, dir: [-0.5, 0.6, 0.4], lit: [0.8, 0.85, 1.1], shade: [0.2, 0.22, 0.36], ch: [0.72, 0.74, 0.94], fog: [30, 220] },
      dusk: { top: "#3a3a6a", hor: "#f0a070", sunC: "#ffb070", sun: "#ffb080", sunI: 1.4, hemi: 0.5, dir: [0.5, 0.25, -0.7], lit: [1.4, 1.1, 0.95], shade: [0.4, 0.34, 0.5], ch: [1.0, 0.88, 0.84], fog: [30, 240] },
      sunset: { top: "#5a6aa8", hor: "#ffc080", sunC: "#ffcf8a", sun: "#ffc080", sunI: 2.2, hemi: 0.55, dir: [0.55, 0.3, 0.6], lit: [1.7, 1.38, 1.05], shade: [0.55, 0.45, 0.56], ch: [1.08, 0.95, 0.84], fog: [60, 480] },
      cave: { top: "#000000", hor: "#000000", sunC: "#000000", sun: "#ffc890", sunI: 1.1, hemi: 0.45, dir: [0.3, 0.6, 0.6], lit: [1.3, 1.1, 0.9], shade: [0.36, 0.3, 0.32], ch: [0.96, 0.86, 0.76], fog: [100, 500] },
      spring: { top: "#7aa8d8", hor: "#f4e8ec", sunC: "#fff0e0", sun: "#fff2e8", sunI: 2.0, hemi: 0.65, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.44, 1.38], shade: [0.52, 0.5, 0.6], ch: [1, 1, 1], fog: [35, 260] },
      autumn: { top: "#7a98c0", hor: "#f0d8b0", sunC: "#ffd8a0", sun: "#ffd8a8", sunI: 2.0, hemi: 0.6, dir: [-0.4, 0.55, 0.5], lit: [1.6, 1.38, 1.1], shade: [0.5, 0.42, 0.45], ch: [1.05, 0.96, 0.86], fog: [35, 260] },
      winter: { top: "#9aaac0", hor: "#f0f2f4", sunC: "#ffffff", sun: "#e8f0ff", sunI: 1.4, hemi: 0.7, dir: [-0.3, 0.7, 0.5], lit: [1.4, 1.45, 1.55], shade: [0.55, 0.58, 0.7], ch: [0.96, 0.98, 1.04], fog: [20, 180] },
    };
    const m0 = MD[mood], sunDir = V(...m0.dir).normalize();
    setSky(this.sky, m0.top, m0.hor, m0.sunC, sunDir); this.sky.position.copy(cam.position); this.sky.visible = bn === ""; this.peaks.visible = bn === "";
    scene.background = new THREE.Color(m0.hor); scene.fog = bn === "" ? new THREE.Fog(m0.hor, m0.fog[0], m0.fog[1]) : null;
    this.hemi.intensity = m0.hemi; this.hemi.color.set(m0.sun); this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI;
    this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const wide = id === 1 || id === 15 || id === 17; const scam = this.sun.shadow.camera; scam.left = wide ? -22 : -8; scam.right = wide ? 22 : 8; scam.top = wide ? 22 : 8; scam.bottom = wide ? -22 : -8; scam.near = 1; scam.far = 160; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(...m0.lit); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.03, 0.03, 0.05); TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.05;
    CHAR.uCharTint.value.set(...m0.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = id === 10 ? 4 : id === 8 ? 2.5 : 0; if (id === 10) this.lamp.position.set(CAVE[0], 0.6, -0.6); if (id === 8) this.lamp.position.set(VILLAGE[0] + 0.2, 1.2, 3.0);
    // the staircase: only the steps carved so far
    this.cl.steps.count = Math.min(NSTEP, stepsAt(t, id)); this.cl.ramp.visible = id >= 9 && id <= 13; this.gate.visible = id >= 20; this.tools.visible = id === 18; this.plinths.visible = id === 21;
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => { if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.0 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose }); if (!opt.side) opt.over?.(p); };
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.01, z + 0.02], w: 0.75 * (opt.scale ?? 1), h: 0.3 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    const onStep = (name: string, o: Outfit, i: number, expr: Expr, opt: PO, dz = 0.15) => { const p = SP(i); person(name, o, p[0], p[2] + dz, expr, { ...opt, y: p[1] }); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const heart = (p: V3, t0: number, size = 0.2) => { const u = t - t0; if (u < 0) return; const k = (u % 2.4) / 2.4; fxc.push({ key: "heart", cw: 512, ch: 512, draw: drawHeart, at: [p[0] + Math.sin(u * 2) * 0.05, p[1] + k * 0.5, p[2]], w: size * (1 - k * 0.3), h: size * (1 - k * 0.3), soft: true, op: 1 - k }); };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffffff", hold = 2, font?: string) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col, font), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const particles = (kind: "petal" | "leaf" | "snow", cx: number, cy: number, cz: number, n = 30, spread = 6) => { for (let k = 0; k < n; k++) { const u = (t * (kind === "snow" ? 0.18 : 0.22) + hh(k, 3)) % 1;
      const col = kind === "petal" ? ["#f7c6d4", "#f4b2c4", "#ffe6ee"][k % 3] : ["#e88a2c", "#c8501e", "#f2b830"][k % 3];
      fxc.push({ key: kind === "snow" ? "snow" : "pet" + col, cw: 64, ch: 64, draw: kind === "snow" ? SNOW : PETAL(col), at: [cx - spread / 2 + hh(k, 1) * spread + Math.sin(u * 7 + k) * 0.4, cy + 3.5 - u * 4.5, cz - hh(k, 2) * 3 + 1], w: kind === "snow" ? 0.06 : 0.08, h: kind === "snow" ? 0.06 : 0.08, rot: u * 9 + k, soft: kind === "snow" }); } };
    const mist = (cx: number, cy: number, cz: number, n = 4, op = 0.55) => { for (let k = 0; k < n; k++) fxc.push({ key: "mist", cw: 512, ch: 256, draw: MIST, at: [cx + Math.sin(t * 0.05 + k) * 3 + (k - n / 2) * 7, cy + k * 1.2, cz - k * 6], w: 26, h: 9, soft: true, op }); };
    const swing = (rate = 2.6) => ((t * rate) % 1 < 0.45);
    const carving = (o: Outfit, i: number, name: string, extra?: (p: Pen) => void) => { const up = swing(); const sp = SP(Math.max(0, i - 1)), tp = SP(i);
      person(name, o, sp[0] - 0.05, sp[2] + 0.42, "neutral", { seed: 1, y: Math.max(0, sp[1] - 0.25), mode: "sit", pose: { l: [0.35, 0.45], r: [0.75, up ? -0.55 : 0.1] }, over: both(chisel, ...(extra ? [extra] : [])), overKey: "c" + up, headTilt: -3 });
      if (!up && (t * 2.6) % 1 < 0.6) fxc.push({ key: "spark", cw: 128, ch: 128, draw: SPARK, at: [tp[0], tp[1] + 0.05, tp[2] + 0.3], w: 0.32, h: 0.32, soft: true }); };
    const XU_HAPPY: Expr = "smile";

    const V0 = VILLAGE[0], C0 = CAVE[0];
    // ================= the shots =================
    if (id === 1 || (id === 22 && t >= KW.much - 0.15)) { // HOOK / LOOP: the old man carving; the old woman waits at the landing above
      carving(LIU_O, CARVE_I, "liuO");
      onStep("xuO", XU_O, LANDING_I, t > KW.woman - 0.2 || id === 22 ? "smile_closed" : XU_HAPPY, { seed: 2, mirror: true, pose: t > KW.woman - 0.2 ? { r: [-0.5, 0.3, true] } : undefined }, 0.2);
      if (id === 1 && t > KW.woman - 0.1) heart(SP(LANDING_I).map((v, i) => v + [0, 2.0, 0.3][i]) as V3, KW.woman, 0.3);
      mist(0, -6, 6, 5, 0.6); particles("petal", -2, 9, 0, 16, 10);
    } else if (id === 2) { // the 1950s, a tiny village in China
      for (let k = 0; k < 6; k++) { const x = V0 - 5 + ((t * 0.5 + k * 1.7) % 10), z = -1.5 - (k % 3) * 0.9; person("v" + k, VIL(k), x, z, "smile", { seed: 100 + k, side: true, mode: "march", phase: (t * 1.2 + k * 0.3) % 1, over: k % 2 ? undefined : undefined }); }
      text("1950s", [V0, 4.4, -1.5], T0 + 0.1, 2.0, "#ffe8c0", 3.0); mist(V0, -3, -20, 4, 0.4);
    } else if (id === 3) { // a teenage boy named Liu fell in love
      person("liuY", LIU_Y, V0 - 1.1, 0.4, t > KW.love - 0.2 ? "grin" : "smile", { seed: 1, look: 1, headTilt: 3 });
      person("xuY", XU_Y, V0 + 1.3, -0.3, "smile", { seed: 2, mirror: true, pose: { l: [-0.5, 0.45, true] } });
      if (t > KW.love - 0.1) { heart([V0 - 1.0, 2.05, 0.5], KW.love, 0.24); heart([V0 - 1.3, 1.9, 0.5], KW.love + 0.5, 0.18); }
    } else if (id === 4) { // her name was Xu
      person("xuY", XU_Y, V0 + 1.3, -0.3, "smile_closed", { seed: 2, mirror: true, pose: { l: [-0.5, 0.45, true] }, headTilt: 4 });
      sparkle([V0 + 1.7, 2.0, -0.2], 0.2, KW.xu);
    } else if (id === 5) { // ten years older, a widow, with four kids
      person("xuY", XU_Y, V0 + 1.3, -0.3, t > KW.widow - 0.2 ? "sad" : "smile", { seed: 2, mirror: true });
      for (let k = 0; k < 4; k++) { const show = smooth((t - (KW.kids - 0.6 + k * 0.12)) / 0.3); if (show <= 0) continue; person("kid" + k, KID(k), V0 + 0.35 + k * 0.6 - (k > 1 ? 0 : 0), 0.2 + (k % 2) * 0.25, "smile", { seed: 10 + k, scale: 0.55 + k * 0.08, hop: (1 - show) * 0.2 }); }
    } else if (id === 6) { // the whole village laughed at them
      person("liuY", LIU_Y, V0 - 0.45, -0.3, "sad", { seed: 1 }); person("xuY", XU_Y, V0 + 0.45, -0.3, "sad", { seed: 2, mirror: true });
      for (let k = 0; k < 7; k++) { const a = Math.PI * (0.15 + k * 0.12), r = 2.4 + (k % 2) * 0.4; const lt = (((t * 5 + k) % 1) < 0.5 ? "laugh" : "grin") as Expr;
        person("lv" + k, VIL(k + 2), V0 + Math.cos(a) * r * (k % 2 ? 1 : -1), -0.3 - Math.sin(a) * r * 0.5 - 0.6, lt, { seed: 120 + k, mirror: k % 2 === 1, pose: k % 3 === 0 ? { r: [1.3, -0.2] } : { l: [0.5, 0.25, true], r: [0.5, 0.25, true] }, headTilt: Math.sin(t * 12 + k) * 4 }); }
    } else if (id === 7) { // gossip: "a young man, with an older widow?" ...shameful
      if (t < KW.shameful - 0.62) { person("g1", VIL(3), V0 - 2.9, 0.0, "grin", { seed: 131, mirror: false, pose: { r: [0.45, -0.55] } }); person("g2", VIL(5), V0 - 2.2, -0.2, "laugh", { seed: 132, mirror: true, pose: { l: [0.5, 0.25, true], r: [0.5, 0.25, true] } }); }
      else { person("liuY", LIU_Y, V0 - 0.4, -0.3, "cry", { seed: 1, headTilt: -8, over: (p) => tears(p, (t * 0.8) % 1), overKey: "t" + q((t * 0.8) % 1, 8) }); person("xuY", XU_Y, V0 + 0.4, -0.3, "cry", { seed: 2, mirror: true, headTilt: -8, over: (p) => tears(p, (t * 0.8 + 0.5) % 1), overKey: "t" + q((t * 0.8 + 0.5) % 1, 8) }); }
    } else if (id === 8) { // so they ran away, together (night, a lantern, the kids)
      const u = clamp01((t - T0) / (SCENES[8] - T0)), z = lerp(-1.0, 3.2, u);
      person("liuY", LIU_Y, V0 - 0.3, z, "sad", { seed: 1, mode: "march", phase: (t * 1.2) % 1, pose: { l: [0.8, -0.1] } });
      person("xuY", XU_Y, V0 + 0.35, z - 0.1, "smile", { seed: 2, mode: "march", phase: (t * 1.2 + 0.5) % 1, mirror: true });
      for (let k = 0; k < 4; k++) person("kid" + k, KID(k), V0 + 0.9 + k * 0.4, z - 0.5 - k * 0.15, "neutral", { seed: 10 + k, mode: "march", phase: (t * 1.4 + k * 0.3) % 1, scale: 0.55 + k * 0.08 });
      fxc.push({ key: "lantern", cw: 128, ch: 128, draw: LANTERN, at: [V0 - 0.75, 1.15, z + 0.05], w: 0.28, h: 0.28, yaw: true }); fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [V0 - 0.75, 1.15, z + 0.1], w: 1.6, h: 1.6, soft: true, op: 0.7 });
      fxc.push({ key: "moon", cw: 256, ch: 256, draw: MOON, at: [V0 + 8, 14, -30], w: 6, h: 6, soft: true, op: 0.9 });
    } else if (id === 9) { // up a mountain, where nobody could judge them (dawn)
      const u = clamp01((t - T0) / 2.0); const xs = [-8.4, -8.0, -7.6, -7.2, -6.8, -6.5];
      [LIU_Y, XU_Y, KID(0), KID(1), KID(2), KID(3)].forEach((o, k) => { const x = xs[k] + u * 1.6; person("cl" + k, o, x, -2.35, k < 2 ? "smile" : "neutral", { seed: k === 0 ? 1 : k === 1 ? 2 : 10 + k, side: true, mode: "march", phase: (t * 1.1 + k * 0.25) % 1, y: rampY(x), scale: k < 2 ? 1 : 0.55 + k * 0.05, lean: -0.15 }); });
      mist(-4, -4, 4, 6, 0.65); fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [20, 10, -60], w: 30, h: 30, soft: true, op: 0.5 });
    } else if (id === 10) { // the cave: no electricity, no neighbours, just each other
      const close = t > KW.other - 0.4;
      person("liuY", LIU_Y, C0 - 0.38, -0.2, close ? "smile_closed" : "smile", { seed: 1, mode: "sit", pose: close ? { r: [-0.4, 0.2, true] } : undefined });
      person("xuY", XU_Y, C0 + 0.38, -0.2, close ? "smile_closed" : "smile", { seed: 2, mode: "sit", mirror: true, pose: close ? { l: [-0.4, 0.2, true] } : undefined });
      for (let k = 0; k < 4; k++) fxc.push({ key: "fl" + q((t * 2 + k * 0.25) % 1, 6), cw: 256, ch: 256, draw: GLOW("rgba(255,170,60,A)"), at: [C0 + (k - 1.5) * 0.08, 0.25 + Math.sin(t * 9 + k) * 0.04, -0.6], w: 0.5, h: 0.7, soft: true, op: 0.9 });
      fxc.push({ key: "fire", cw: 256, ch: 256, draw: FIRE, at: [C0, 0.5, -0.55], w: 2.6, h: 2.6, soft: true, op: 0.5 + 0.15 * Math.sin(t * 11) });
      if (close) heart([C0, 1.45, -0.15], KW.other, 0.22);
    } else if (id === 11) { // so steep... one day Xu slipped and got hurt
      const fall = smooth((t - (KW.slipped - 0.05)) / 0.35), walk = clamp01((t - T0) / (KW.slipped - T0)), x = lerp(-2.0, -3.0, walk);
      person("xuY", XU_Y, x, -2.35, fall > 0.4 ? "cry" : "nervous", { seed: 2, side: fall < 0.3, mode: fall < 0.3 ? "march" : "sit", phase: (t * 0.9) % 1, mirror: true, y: rampY(x) - fall * 0.1, roll: fall * 0.25, over: fall > 0.5 ? (p) => tears(p, (t * 0.9) % 1) : undefined, overKey: fall > 0.5 ? "t" + q((t * 0.9) % 1, 8) : "" });
      if (t > KW.hurt - 0.2) { const r2 = smooth((t - KW.hurt + 0.2) / 0.8); const lx = lerp(-1.0, -2.45, r2); person("liuY", LIU_Y, lx, -2.3, "shock", { seed: 1, side: r2 < 1, mode: r2 < 1 ? "march" : "stand", phase: (t * 2) % 1, mirror: true, y: rampY(lx) }); }
      mist(-3, -2, 0, 5, 0.6);
    } else if (id === 12) { // so Liu made her a promise
      person("xuY", XU_Y, -3.15, -2.35, "sad", { seed: 2, mode: "sit", y: rampY(-3.15) - 0.1, over: (p) => tears(p, 0.3), overKey: "t" });
      person("liuY", LIU_Y, -2.7, -2.25, t > KW.promise - 0.2 ? "smile" : "sad", { seed: 1, mirror: true, y: rampY(-2.7), pose: { l: [-0.6, 0.3, true] } });
      if (t > KW.promise) heart([-2.9, rampY(-2.9) + 1.7, -2.2], KW.promise, 0.18);
    } else if (id === 13) { // he picked up a chisel and started carving
      carving(LIU_Y, carveI(t, 13), "liuY", strawHat); if (t > KW.chisel - 0.2) sparkle([CLIFF[0] - 8.7, 0.9, -2.2], 0.15, KW.chisel);
    } else if (id === 14) { // one step, then another, every single day
      carving(LIU_Y, carveI(t, 14), "liuY14", strawHat);
      mist(0, -6, 6, 4, 0.5); particles("petal", SP(carveI(t, 14))[0], SP(carveI(t, 14))[1], -1, 14, 5);
    } else if (id === 15) { // for over 50 years: the seasons turn; he grows old
      const ci = carveI(t, 15), age = clamp01((t - T0) / (SCENES[15] - T0)); carving(age > 0.5 ? LIU_O : LIU_Y, ci, "liu15" + (age > 0.5 ? "o" : "y"), strawHat);
      const p = SP(ci); if (season === 0) particles("petal", p[0], p[1], 0, 40, 14); if (season === 2) particles("leaf", p[0], p[1], 0, 40, 14); if (season === 3) particles("snow", p[0], p[1], 0, 80, 16);
      text("50 YEARS", [CLIFF[0] - 1, 21, -1.5], T0 + 0.15, 7, "#ffe8c0", 2.0); mist(0, -6, 4, 5, 0.5);
    } else if (id === 16) { // in 2001, hikers found the old couple... couldn't believe it
      const u = smooth((t - T0) / 1.8);
      for (let k = 0; k < 3; k++) person("hk" + k, HIKER(k), CLIFF[0] - 4.6 - k * 0.55 - (1 - u) * 2, 0.9 + k * 0.35, t > KW.believe - 0.3 ? "shock" : "smile", { seed: 140 + k, side: u < 1, mode: u < 1 ? "march" : "stand", mirror: true, phase: (t * 1.3 + k * 0.3) % 1, pose: t > KW.believe ? { l: [0.4, -0.9, true], r: [0.4, -0.9, true] } : undefined });
      onStep("liuO", LIU_O, 3, "smile", { seed: 1, pose: { r: [1.2, -0.6] } }, 0.25); onStep("xuO", XU_O, 1, "smile_closed", { seed: 2, mirror: true }, 0.4);
      text("2001", [CLIFF[0] - 7.5, 3.4, -1.2], T0 + 0.1, 1.6, "#ffe8c0", 2.2);
    } else if (id === 17) { // 6,208 hand-carved steps, all the way down
      text("6,208", [CLIFF[0] + 6, 31, 2.0], KW["208"] - 0.5, 6.5, "#ffe8c0", 4.0); text("STEPS", [CLIFF[0] + 6, 28, 2.0], KW["208"] + 0.4, 4, "#ffffff", 3.2);
      mist(0, -10, 8, 6, 0.6); for (let k = 0; k < 10; k++) { const i = 20 + k * 16; onStep("sv" + k, k % 2 ? XU_O : LIU_O, i, "smile", { seed: k % 2 ? 2 : 1, mirror: k % 2 === 1 }, 0.2); if (k > 0) break; }
    } else if (id === 18) { // the worn-out tools... just so she'd never fall again
      if (t < KW.never - 0.4) sparkle([CLIFF[0] - 11, 0.35, 0.6], 0.25, KW.tools);
      else { const u = clamp01((t - (KW.never - 0.4)) / (SCENES[18] - KW.never + 0.4)), i2 = Math.round(24 - u * 3);
        onStep("liuO", LIU_O, i2, "smile", { seed: 1, pose: { l: [0.9, 0.0] } }, 0.15); onStep("xuO", XU_O, i2 - 2, "smile_closed", { seed: 2, mirror: true, pose: { r: [0.9, -0.1] } }, 0.25);
        heart(SP(i2 - 1).map((v, i) => v + [0, 1.9, 0.3][i]) as V3, KW.fall, 0.2); }
    } else if (id === 19) { // China named it the greatest love story of the year
      person("liuO", LIU_O, V0 - 0.4, -0.6, "grin", { seed: 1, pose: { r: [1.2, -0.7] } }); person("xuO", XU_O, V0 + 0.4, -0.6, "smile_closed", { seed: 2, mirror: true, pose: { l: [1.2, -0.7] } });
      for (let k = 0; k < 10; k++) { const a = Math.PI * (0.1 + k * 0.09), r = 2.4 + (k % 3) * 0.5; person("cr" + k, VIL(k), V0 + Math.cos(a) * r * (k % 2 ? 1 : -1), -1.0 - Math.sin(a) * r * 0.45, (((t * 4 + k) % 1) < 0.5 ? "grin" : "laugh") as Expr, { seed: 150 + k, mirror: k % 2 === 1, pose: { l: [1.1, -0.9], r: [1.1, -0.9] }, hop: Math.abs(Math.sin(t * 6 + k)) * 0.08 }); }
      fxc.push({ key: "banner", cw: 512, ch: 128, draw: BANNER, at: [V0, 3.5, -2.0], w: 3.2, h: 0.8, yaw: true });
      for (let k = 0; k < 6; k++) { const t0 = T0 + 0.3 + k * 0.45, u = t - t0; if (u < 0 || u > 1.4) continue; const col = ["#ff5a4a", "#ffd84a", "#6ad8ff", "#ff8ad8", "#8aff8a", "#ffffff"][k];
        fxc.push({ key: "fw" + col, cw: 256, ch: 256, draw: FIREWORK(col), at: [V0 - 6 + k * 2.4, 9 + (k % 3) * 2, -14], w: 2 + u * 4, h: 2 + u * 4, soft: true, op: 1 - u / 1.4 }); }
      particles("petal", V0, 0, -1, 30, 8);
    } else if (id === 20) { // couples climbing it hand in hand at sunset
      for (let k = 0; k < 7; k++) { const i = 6 + k * 7 + Math.floor((t - T0) * 1.2); onStep("cp" + k + "a", COUPLE(k * 2), i, "smile", { seed: 160 + k, side: true, mode: "march", phase: (t * 1.0 + k * 0.2) % 1 }, 0.05); onStep("cp" + k + "b", COUPLE(k * 2 + 1), i - 1, "smile_closed", { seed: 170 + k, side: true, mode: "march", phase: (t * 1.0 + k * 0.2 + 0.5) % 1 }, 0.4);
        if (k % 2 === 0) heart(SP(i).map((v, j) => v + [0, 2.0, 0.3][j]) as V3, T0 + k * 0.3, 0.16); }
      mist(0, -6, 8, 4, 0.45); particles("petal", -2, 4, 0, 30, 10);
    } else if (id === 21) { // they call it the Ladder of Love (the gate, the bronze couple)
      person("bm", BRONZE, CLIFF[0] - 13.6, 0.2, "smile_closed", { seed: 9, y: 0.6, blink: true, pose: { r: [0.9, -0.2] }, roll: 0 });
      person("bw", BRONZE_W, CLIFF[0] - 7.4, 0.2, "smile_closed", { seed: 9, y: 0.6, blink: true, mirror: true, pose: { l: [0.9, -0.2] }, roll: 0 });
      for (let k = 0; k < 4; k++) person("gv" + k, COUPLE(k + 3), CLIFF[0] - 11.4 + k * 0.6, 1.4 + (k % 2) * 0.4, "smile", { seed: 180 + k, mirror: k > 1 });
      text("爱情天梯", [CLIFF[0] - 10.5, 5.3, -0.6], KW.ladder - 0.3, 2.4, "#ffe08a", 2.6, ZH); text("LADDER OF LOVE", [CLIFF[0] - 10.5, 4.6, -0.6], KW.love2 - 0.2, 2.6, "#ffffff", 2.0);
      particles("petal", CLIFF[0] - 10.5, 1, 1, 30, 7);
    } else if (id === 22) { // because one man loved one woman so much (sunset, hand in hand)
      onStep("liuO", LIU_O, LANDING_I, "smile_closed", { seed: 1, pose: { l: [-0.4, 0.4, true] } }, 0.15); onStep("xuO", XU_O, LANDING_I, "smile_closed", { seed: 2, mirror: true, pose: { r: [-0.4, 0.4, true] } }, -0.05);
      const sp = SP(LANDING_I); sp[0] += 0.55; heart([sp[0] - 0.3, sp[1] + 1.95, sp[2] + 0.4], KW.loved, 0.26); heart([sp[0] - 0.7, sp[1] + 1.75, sp[2] + 0.4], KW.loved + 0.6, 0.18);
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [sp[0] + 3, sp[1] + 3, sp[2] - 6], w: 9, h: 9, soft: true, op: 0.55 }); particles("petal", sp[0], sp[1], 0, 26, 6); mist(0, -6, 8, 4, 0.45);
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
      if (p.w <= 0) continue;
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
    return focus;
  }
}

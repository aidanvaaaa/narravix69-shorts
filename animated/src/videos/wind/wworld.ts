// "The Phone That Calls Heaven": real photographed places (grounded 360 backdrops) + the built sets (the white phone
// booth, a Japanese town with ramen shops, lanterns and cherry blossoms, the hospital, the missing-persons wall, the
// ruins) and the bean-head cast standing on the ground with contact shadows; the earthquake, the wave, rain, petals.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, Expr, Outfit, fxPuff } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawHeart } from "../lamp/ltoon";
import { Assets } from "../germs/gassets";
import { shop, pole, wire, lanternString } from "../hachi/hjapan";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, SHOT_BD, BD_CFG, Mood, HILL, GARDEN, STREET, HOSP, HOME, BEACH, RUINS, HALL, GATE, BZ, clamp01, lerp, smooth } from "./wstory";
import { booth, sakura, grassDisc, stones, street, vending, gate, hospitalBed, monitor, monitorTex, photoTex, chabudai, boardTex, randoseru, drawTeddy, debris, waveMesh, setWave, handset, tears, glasses } from "./wparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; flip?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };

// ---- the cast ----
const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"];
export const ITARU: Outfit = { jacket: "#5e6b4e", pants: "#3a3a42", boots: "#2a2420", hat: "hair", hair: "#c4c4c4", skin: "#efc8a2", buttons: "#c8b88a", build: "adult" };
const COUSIN: Outfit = { jacket: "#a8c8e0", pants: "#a8c8e0", boots: "#f0f0f0", hat: "hair", hair: "#6a6a6a", skin: "#e8c0a0", buttons: "#ffffff", build: "adult" };
const OLDMAN: Outfit = { jacket: "#2e3440", pants: "#2a2a30", boots: "#151515", hat: "cap", cap: "#3a3028", skin: "#e8bf9c", moustache: "#d8d8d8", build: "adult" };
const WIFE: Outfit = { jacket: "#c87a8a", pants: "#5a4a5a", boots: "#3a2a2a", hat: "hair", hair: "#5a4a40", dress: "#d88a9a", skin: "#f0c8a8", build: "adult" };
const GRANDMA: Outfit = { jacket: "#6a4a7a", pants: "#3a3040", boots: "#2a2020", hat: "hair", hair: "#ececec", dress: "#7a5a8a", skin: "#ecc8a8", build: "stout" };
const BOY = (i: number): Outfit => ({ jacket: ["#3a7ad8", "#e8a030"][i % 2], pants: "#2a2a40", boots: "#f4f1ea", hat: "cap", cap: ["#e23a2a", "#2a8a4a"][i % 2], skin: SK[(i + 1) % 5], build: "kid" });
const CRYW: Outfit = { jacket: "#4a6a8a", pants: "#2a2a34", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", dress: "#4a6a8a", skin: "#f0c8a0", build: "adult" };
const YOUNG: Outfit = { jacket: "#8a3a2a", pants: "#2a3040", boots: "#e8e8e8", hat: "hair", hair: "#1c1410", skin: "#e8bf9c", build: "adult" };
const MOM: Outfit = { jacket: "#e87ab0", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#2a1c14", dress: "#e87ab0", skin: "#f5c9a0", build: "adult" };
const DAD: Outfit = { jacket: "#3b5b9a", pants: "#2b2f3a", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", skin: "#e8bf9c", buttons: "#d9dde0", build: "adult" };
const KIDP: Outfit = { jacket: "#f2c230", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: "#f5c9a0", build: "kid" };
const TOWN = (i: number): Outfit => ({ jacket: ["#4a5a6a", "#7a4a3a", "#3a5a4a", "#6a5a8a", "#8a7a5a", "#2a3a5a", "#9a5a6a", "#5a6a3a"][i % 8], pants: ["#2a2a30", "#3a3a40", "#4a3e32"][i % 3],
  boots: "#1a1a1a", hat: i % 4 === 1 ? "cap" : "hair", cap: ["#3a3028", "#2a2a2a", "#c83a2a"][i % 3], hair: ["#1c1410", "#2a1c14", "#8a8a8a", "#3a2a1c"][i % 4], skin: SK[i % 5],
  dress: i % 3 === 2 ? ["#d9a441", "#c25a7a", "#5a8fc2"][i % 3] : undefined, build: i % 7 === 3 ? "kid" : i % 5 === 4 ? "stout" : "adult" });

// ---- painted fx ----
const TXT = (word: string, size = 150, col = "#ffffff") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); g.font = `900 ${size}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,16,12,0.9)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const PETAL = (col: string) => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "rgba(150,70,90,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 10); g.bezierCurveTo(52, 18, 50, 46, 32, 56); g.bezierCurveTo(14, 46, 12, 18, 32, 10); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(30, 26, 5, 10, 0.2, 0, 7); g.fill(); };
const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,250,230,0.85)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,226,160,A)"), SOFTW = GLOW("rgba(235,245,255,A)");
const DROP = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(200,220,255,0.85)"; g.lineWidth = 6; g.beginPath(); g.moveTo(32, 0); g.lineTo(28, 64); g.stroke(); };
const SPLASH = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(210,230,255,0.9)"; g.lineWidth = 5; g.beginPath(); g.ellipse(64, 80, 50, 14, 0, 0, 7); g.stroke(); for (const [x, a] of [[40, -0.6], [64, 0], [88, 0.6]]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x + a * 30, 30); g.stroke(); } };
const SPRAY = (p: Pen) => { const g = p.g; for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(240,250,255,${0.3 + hh(k, 3) * 0.6})`; g.beginPath(); g.arc(128 + (hh(k, 1) - 0.5) * 220, 128 + (hh(k, 2) - 0.5) * 200, 6 + hh(k, 4) * 22, 0, 7); g.fill(); } };
const STREAK = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(200,225,255,0.8)"; g.lineWidth = 4; for (let k = 0; k < 8; k++) { const x = 20 + k * 30; g.beginPath(); g.moveTo(x, 10 + (k % 3) * 20); g.quadraticCurveTo(x + 4, 120, x - 2, 240); g.stroke(); g.beginPath(); g.ellipse(x - 2, 244, 5, 8, 0, 0, 7); g.stroke(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,10,0.5)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const NOTE = (p: Pen) => { const g = p.g; g.fillStyle = "#fffbe8"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#c8c0a8"; g.lineWidth = 2; for (let y = 40; y < 320; y += 26) { g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke(); }
  g.fillStyle = "#2a3a6a"; g.font = "700 26px 'IPAGothic', serif"; ["また会いたい", "ありがとう", "ずっと大好き", "元気でね"].forEach((s, i) => g.fillText(s, 24, 64 + i * 52)); };

export class WWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private booths: Record<string, ReturnType<typeof booth>> = {};
  private lanterns: THREE.Mesh[] = []; private lanBase = new Map<THREE.Mesh, THREE.Vector3>();
  private rain: THREE.LineSegments; private rainBase: Float32Array;
  private wave: THREE.Mesh; private flood: THREE.Mesh; private sea: THREE.Mesh;
  private props: Record<string, THREE.Object3D> = {};
  private mon!: { g: THREE.Group; scr: THREE.Mesh };
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffd8a0", 0, 6, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.4, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    const add = <T extends THREE.Object3D>(o: T, p?: V3, ry = 0) => { if (p) o.position.set(...p); o.rotation.y = ry; o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); R.add(o); return o; };
    const at = (o: V3, x: number, z: number, y = 0): V3 => [o[0] + x, y, o[2] + z];

    // ---- the two booths: on the sunset hill and in the garden over the sea ----
    for (const [k, o] of [["hill", HILL], ["garden", GARDEN]] as [string, V3][]) { const b = booth(); add(b.g, at(o, 0, BZ)); this.booths[k] = b; }
    { const gd = grassDisc(3.2); gd.position.set(HILL[0], 0.006, BZ + 0.4); R.add(gd); add(sakura(3, 0.8), at(HILL, 1.9, BZ - 1.4)); }
    { const gd = grassDisc(7); gd.position.set(GARDEN[0] + 0.8, 0.006, BZ + 1.2); R.add(gd);
      R.add(stones(V(GARDEN[0] + 3.4, 0, 3.4), V(GARDEN[0] + 0.25, 0, BZ + 0.75), 9));
      add(sakura(7, 1.0), at(GARDEN, -2.2, BZ - 1.2)); add(sakura(11, 0.75), at(GARDEN, 2.8, BZ - 2.4));
      const bench = new THREE.Group(); const wd = lam("ww_bench", () => ({ color: "#8a5a36" }));
      bench.add(new THREE.Mesh(boxGeo(V(-0.8, 0.42, -0.2), V(0.8, 0.47, 0.2)), wd)); for (const sx of [-0.7, 0.7]) bench.add(new THREE.Mesh(boxGeo(V(sx - 0.05, 0, -0.18), V(sx + 0.05, 0.42, 0.18)), wd));
      add(bench, at(GARDEN, -1.4, BZ + 1.0), 0.5); }
    // ---- the little town: wooden shops (a ramen shop first), lanterns, wires, cherry trees, vending machines ----
    { const S0 = STREET[0];
      for (let k = 0; k < 11; k++) { const a = shop(k, 2.4, false, this.lanterns); add(a, [S0 - 2.6, 0, -0.4 - k * 2.6], Math.PI / 2); const b = shop(k + 3, 2.4, false, this.lanterns); add(b, [S0 + 2.6, 0, -2.8 - k * 2.6], -Math.PI / 2); }
      for (let k = 0; k < 7; k++) R.add(lanternString(new THREE.Vector3(S0 - 2.2, 4.0, -1.5 - k * 3.6), new THREE.Vector3(S0 + 2.2, 4.0, -1.5 - k * 3.6), 9, false, this.lanterns));
      const pts: THREE.Vector3[] = []; for (let k = 0; k < 6; k++) { const pl = pole(); add(pl, [S0 + 2.05, 0, -1 - k * 5.5], Math.PI / 2); pts.push(new THREE.Vector3(S0 + 2.05, 6.42, -1 - k * 5.5)); }
      for (let k = 0; k < pts.length - 1; k++) for (const dz of [-0.8, 0.8]) R.add(wire(pts[k].clone().setZ(pts[k].z + dz), pts[k + 1].clone().setZ(pts[k + 1].z + dz), 0.45));
      add(sakura(21, 0.9), [S0 - 1.75, 0, -2.4]); add(sakura(23, 0.85), [S0 + 1.8, 0, -8.5]); add(sakura(29, 0.8), [S0 - 1.8, 0, -15]);
      this.props.vm = add(vending(0), [S0 + 1.75, 0, -4.0], -Math.PI / 2); add(vending(1), [S0 - 1.75, 0, -6.2], Math.PI / 2);
      { const st = street(46, 4.0); st.position.set(S0, 0, 0); R.add(st); }
      for (const ln of this.lanterns) this.lanBase.set(ln, ln.position.clone()); }
    // ---- the hospital room ----
    { add(hospitalBed(), at(HOSP, 0, -1.6)); this.mon = monitor(); add(this.mon.g, at(HOSP, -0.85, -2.3, 1.1));
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshBasicMaterial({ map: ctex("hs_win", 256, 320, (c) => { const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#b8d0e8"); gr.addColorStop(1, "#f4e8d8"); c.fillStyle = gr; c.fillRect(0, 0, 256, 320);
        c.fillStyle = "#f4b2c4"; for (let k = 0; k < 60; k++) { c.beginPath(); c.arc(20 + hh(k, 1) * 216, 180 + hh(k, 2) * 140, 10 + hh(k, 3) * 14, 0, 7); c.fill(); } c.strokeStyle = "#f4f4f4"; c.lineWidth = 14; c.strokeRect(0, 0, 256, 320); c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 320); c.moveTo(0, 160); c.lineTo(256, 160); c.stroke(); }) }));
      win.position.set(HOSP[0] + 0.9, 1.5, -2.95); win.layers.set(NOINK); R.add(win); }
    // ---- Itaru's room: the photo on the low table ----
    { add(chabudai(photoTex(COUSIN, "いとこ", "#d8e4ec", 3)), at(HOME, 0, -1.25));
      const mat = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), lam("hm_tatami", () => ({ map: ctex("hm_tat", 256, 256, (c, r) => { c.fillStyle = "#c8b878"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 3) { c.fillStyle = `rgba(120,100,50,${0.1 + r() * 0.15})`; c.fillRect(0, y, 256, 1); } c.fillStyle = "#3a4a2a"; c.fillRect(0, 0, 256, 8); c.fillRect(0, 124, 256, 8); }) })));
      mat.rotation.x = -Math.PI / 2; mat.position.set(HOME[0], 0.005, -1.4); mat.receiveShadow = true; R.add(mat); }
    // ---- the shore + the wave (shared: shore shot and the street) ----
    { this.sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshBasicMaterial({ color: "#3a5a6a", transparent: true, opacity: 0.0 })); this.sea.rotation.x = -Math.PI / 2; this.sea.visible = false; R.add(this.sea);
      this.wave = waveMesh(90); this.wave.layers.set(NOINK); this.wave.visible = false; R.add(this.wave);
      this.flood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#5a8090", transparent: true, opacity: 0.92, map: ctex("wv_flood", 256, 256, (c, r) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 256, 256);
        for (let k = 0; k < 400; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "90,120,130"},${r() * 0.5})`; c.beginPath(); c.ellipse(r() * 256, r() * 256, 4 + r() * 18, 2 + r() * 4, 0, 0, 7); c.fill(); } }) }));
      this.flood.rotation.x = -Math.PI / 2; this.flood.visible = false; R.add(this.flood); }
    // ---- after the wave: mud, debris, wrecked shops, a lantern in the mud ----
    { const R0 = RUINS[0]; { const st = street(40, 14, true); st.position.set(R0, 0, 0); R.add(st); }
      add(debris(5, 40, 4), [R0, 0, -2.4]); add(debris(9, 24, 3), [R0 + 2.5, 0, -5]); add(debris(13, 24, 3), [R0 - 3, 0, -4.5]);
      const w1 = shop(0, 2.4, false); add(w1, [R0 - 3.2, -0.3, -4.8], 0.6); w1.rotation.z = 0.35; w1.rotation.x = -0.2;
      const w2 = shop(4, 2.4, false); add(w2, [R0 + 3.4, -0.6, -6.2], -0.9); w2.rotation.z = -0.5;
      const pl = pole(); add(pl, [R0 + 1.6, 0, -3.6]); pl.rotation.z = 0.55;
      const ln = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12).scale(1, 1.35, 1), lam("rn_lan", () => ({ color: "#c8341e" }))); add(ln, [R0 - 0.5, 0.12, -1.0]); ln.rotation.z = 1.4;
      add(randoseru(), [R0 + 0.05, 0.0, -0.95], 0.4).rotation.x = -1.35; }
    // ---- the evacuation centre wall: the board + the three photos ----
    { const H0 = HALL[0], bd = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), lam("mb_boardM", () => ({ map: boardTex() }))); bd.position.set(H0, 1.5, -2.46); R.add(bd);
      ([[-0.6, MOM, "おかあさん", "#f4d8e0", 1.48], [0.0, DAD, "おとうさん", "#d8e0f0", 1.42], [0.6, KIDP, "ゆうと 7さい", "#f4ecc8", 1.5]] as [number, Outfit, string, string, number][]).forEach(([x, o, lb, bg, y], i) => {
        const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.506), lam("mb_ph" + i, () => ({ map: photoTex(o, lb, bg, 5 + i, "#f8f4ea") }))); ph.position.set(H0 + x, y, -2.44); ph.rotation.z = [0.05, -0.03, 0.04][i]; R.add(ph);
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), lam("mb_pin", () => ({ color: "#d83a2a" }))); pin.position.set(H0 + x, y + 0.22, -2.42); R.add(pin); });
      add(new THREE.Mesh(boxGeo(V(-1.4, 0, -0.3), V(1.4, 0.8, 0.3)), lam("mb_table", () => ({ color: "#8a6440" }))), [H0, 0, -2.0]);
      for (let k = 0; k < 5; k++) add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 10), lam("mb_cand", () => ({ color: "#f4ecd8", emissive: "#3a3020" }))), [H0 - 1.0 + k * 0.5, 0.8, -1.9]); }
    // ---- the garden gate with cherry trees ----
    { const gt = gate(); add(gt.g, at(GATE, 0, -1.5)); this.props.gateL = gt.leaves[0]; this.props.gateR = gt.leaves[1];
      add(sakura(31, 1.0), at(GATE, -2.6, -2.6)); add(sakura(37, 0.9), at(GATE, 2.7, -2.9)); R.add(stones(V(GATE[0], 0, 2.5), V(GATE[0], 0, -4.5), 9));
      const gd = grassDisc(6); gd.position.set(GATE[0], 0.006, -1); R.add(gd); }
    // ---- rain streaks that follow the camera ----
    { const N = 3500, rp = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (hh(i, 5) - 0.5) * 12, y = hh(i, 6) * 7, z = (hh(i, 7) - 0.5) * 12; rp.set([x, y, z, x - 0.02, y - 0.36, z], i * 6); }
      this.rainBase = rp.slice(); const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
      this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: "#c0cce0", transparent: true, opacity: 0.5, depthWrite: false })); this.rain.layers.set(NOINK); this.rain.frustumCulled = false; R.add(this.rain); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh, c.pos[1] + sh * 0.6, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + (id === 11 ? sh * 0.4 : 0));
    cam.fov = c.fov; cam.near = 0.03; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    const [bn, u0, tint, mood] = SHOT_BD[id];
    // the sun breaking through in shot 24, the town darkening as the wave comes in 13
    const sunK = id === 24 ? smooth((t - (KW.finally - 0.2)) / 1.6) : 0, darkK = id === 13 ? smooth((t - T0) / 2.0) * 0.35 : 0;
    { const c0 = camAt(Math.round((s.a + s.b) / 2)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang;
        const col = (m.material as THREE.MeshBasicMaterial).color; col.set(tint);
        if (id === 24) col.lerp(new THREE.Color("#ffe0b0"), sunK).multiplyScalar(0.8 + 0.25 * sunK);
        if (id === 3) col.multiplyScalar(1 - 0.35 * smooth((t - KW.cancer) / 1.2));
        if (id === 13) col.multiplyScalar(1 - darkK); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    const MD: Record<Mood, { sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3 }> = {
      sunset: { sun: "#ffb070", sunI: 2.4, hemi: 0.55, dir: [-0.3, 0.3, -0.8], lit: [1.75, 1.35, 1.0], shade: [0.52, 0.4, 0.58], ch: [1.1, 0.94, 0.82] },
      dusk: { sun: "#ff9070", sunI: 1.4, hemi: 0.45, dir: [-0.2, 0.2, -0.9], lit: [1.25, 0.95, 0.95], shade: [0.34, 0.3, 0.5], ch: [0.92, 0.78, 0.8] },
      day: { sun: "#fff2e0", sunI: 2.2, hemi: 0.6, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.44, 1.32], shade: [0.5, 0.48, 0.62], ch: [1, 1, 1] },
      gold: { sun: "#ffd890", sunI: 2.5, hemi: 0.65, dir: [-0.5, 0.45, 0.6], lit: [1.75, 1.48, 1.08], shade: [0.6, 0.5, 0.52], ch: [1.08, 0.98, 0.86] },
      grey: { sun: "#c8c8d8", sunI: 1.1, hemi: 0.5, dir: [-0.3, 0.8, 0.4], lit: [1.1, 1.1, 1.2], shade: [0.4, 0.4, 0.48], ch: [0.84, 0.84, 0.92] },
      rain: { sun: "#8a9ac0", sunI: 0.7, hemi: 0.45, dir: [-0.2, 0.9, 0.3], lit: [0.85, 0.9, 1.08], shade: [0.28, 0.32, 0.44], ch: [0.66, 0.7, 0.84] },
      storm: { sun: "#9aa8c0", sunI: 0.9, hemi: 0.45, dir: [-0.2, 0.8, 0.5], lit: [0.95, 1.0, 1.15], shade: [0.3, 0.33, 0.45], ch: [0.74, 0.78, 0.9] },
      ash: { sun: "#d8d4cc", sunI: 1.0, hemi: 0.5, dir: [-0.3, 0.8, 0.4], lit: [1.0, 0.98, 0.96], shade: [0.38, 0.37, 0.42], ch: [0.8, 0.8, 0.84] },
      indoor: { sun: "#ffe4c0", sunI: 1.5, hemi: 0.6, dir: [-0.4, 0.8, 0.5], lit: [1.5, 1.38, 1.2], shade: [0.5, 0.45, 0.52], ch: [1.02, 0.97, 0.92] },
      dim: { sun: "#ffc890", sunI: 1.0, hemi: 0.4, dir: [0.6, 0.5, 0.4], lit: [1.15, 0.98, 0.82], shade: [0.34, 0.3, 0.38], ch: [0.86, 0.8, 0.76] },
    };
    const m0 = MD[mood], dim = id === 3 ? 1 - 0.3 * smooth((t - KW.cancer) / 1.2) : id === 13 ? 1 - darkK : id === 24 ? 0.75 + 0.3 * sunK : 1;
    const sunDir = V(...m0.dir).normalize();
    this.hemi.intensity = m0.hemi * dim; this.hemi.color.set(m0.sun); this.hemi.groundColor.set("#6a6070");
    this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI * dim; this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -8; scam.right = 8; scam.top = 8; scam.bottom = -8; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(m0.lit[0] * dim, m0.lit[1] * dim, m0.lit[2] * dim); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.03, 0.03, 0.05);
    TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = id === 14 || id === 18 ? 0.7 : 1.05;
    CHAR.uCharTint.value.set(m0.ch[0] * dim, m0.ch[1] * dim, m0.ch[2] * dim); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = id === 4 ? 3 : id === 15 || id === 16 || id === 17 ? 1.5 : 0; if (id === 4) this.lamp.position.set(HOME[0] + 0.8, 1.4, -0.6); if (id >= 15 && id <= 17) this.lamp.position.set(HALL[0], 1.2, -1.6);
    scene.fog = id === 13 || id === 12 ? new THREE.Fog("#6a7484", 18, 90) : id === 23 || id === 18 ? new THREE.Fog("#5a6270", 8, 50) : null; scene.background = new THREE.Color("#101018");
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const drawPerson = (o: Outfit, expr: Expr, opt: PO, light: number, bl: boolean, ph: number, ht: number, pose?: Pz) => (p: Pen) => {
      if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.0 });
      else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
      if (!opt.side) opt.over?.(p); };
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 3;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      cards.push({ key, draw: drawPerson(o, expr, opt, light, bl, ph, ht, pose), at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.01, z + 0.02], w: 0.75 * (opt.scale ?? 1), h: 0.3 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    /** a see-through, glowing figure (the people who are gone) */
    const ghost = (name: string, o: Outfit, x: number, z: number, op: number, expr: Expr = "smile_closed", h = 1.75) => { if (op <= 0.01) return;
      fxc.push({ key: "gh_" + name + expr, cw: 600, ch: 1000, draw: (p) => { p.g.save(); bodyFront(p, o, { expr, mode: "stand", seed: 9, light: -2.2, facing: 0 }); p.g.globalCompositeOperation = "source-atop"; p.g.fillStyle = "rgba(255,240,215,0.45)"; p.g.fillRect(0, 0, 600, 1000); p.g.restore(); },
        at: [x, h / 2 - h * 0.025, z], w: h * 0.6, h, soft: true, yaw: true, op });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [x, h * 0.55, z - 0.05], w: h * 1.1, h: h * 1.3, soft: true, op: op * 0.55 }); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const heart = (p: V3, t0: number, size = 0.2) => { const u = t - t0; if (u < 0) return; const k = (u % 2.4) / 2.4; fxc.push({ key: "heart", cw: 512, ch: 512, draw: drawHeart, at: [p[0] + Math.sin(u * 2) * 0.05, p[1] + k * 0.5, p[2]], w: size * (1 - k * 0.3), h: size * (1 - k * 0.3), soft: true, op: 1 - k }); };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffffff", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const petals = (cx: number, cz: number, n = 22, up = false, spread = 3.6) => { for (let k = 0; k < n; k++) { const u = (t * (up ? 0.3 : 0.22) + hh(k, 3)) % 1, col = ["#f7c6d4", "#f4b2c4", "#ffe6ee"][k % 3];
      const y = up ? 0.4 + u * 6 : 3.0 - u * 3.0; fxc.push({ key: "pet" + col, cw: 64, ch: 64, draw: PETAL(col), at: [cx - spread / 2 + hh(k, 1) * spread + Math.sin(u * 7 + k) * 0.3 + (up ? u * 1.5 : u * 0.8), y, cz - hh(k, 2) * 2.4 + 0.6], w: 0.07, h: 0.07, rot: u * 9 + k }); } };
    const talk = (rate = 6.5) => ((t * rate + Math.sin(t * 2.3)) % 1 < 0.5 ? "relief_open" : "smile_closed") as Expr;
    const PHONE: Pz = { r: [0.55, -0.62] }, inBooth = (o: V3): [number, number] => [o[0], o[2] + BZ];

    // weather + water
    const rainOn = id === 18 || id === 23; this.rain.visible = rainOn;
    if (rainOn) { const pa = this.rain.geometry.attributes.position as THREE.BufferAttribute, a = pa.array as Float32Array, B = this.rainBase, cx = cam.position.x, cz = cam.position.z;
      for (let i = 0; i < a.length; i += 6) { const y = ((B[i + 1] - t * 9) % 7 + 7) % 7; a[i] = cx + B[i]; a[i + 1] = y; a[i + 2] = cz + B[i + 2]; a[i + 3] = cx + B[i + 3]; a[i + 4] = y - 0.36; a[i + 5] = cz + B[i + 5]; } pa.needsUpdate = true; }
    this.wave.visible = false; this.flood.visible = false; this.sea.visible = false;
    if (id === 12) { const k = smooth((t - T0 - 0.1) / (SCENES[12] - T0)); this.wave.visible = true; setWave(this.wave, BEACH[0], lerp(-150, -70, k), lerp(3, 16, Math.pow(k, 0.8)), t); }
    if (id === 13) { const k = clamp01((t - T0) / (KW.town + 0.6 - T0)); const z = lerp(-42, 6, Math.pow(k, 1.5)), H = lerp(8, 12, k); this.wave.visible = true; setWave(this.wave, STREET[0], z, H, t);
      this.flood.visible = true; this.flood.position.set(STREET[0], lerp(0.3, 1.6, k), z - 30); this.flood.scale.set(30, 60, 1); }
    // the booths: doors, handsets
    const bh = this.booths.hill, bg = this.booths.garden;
    for (const b of [bh, bg]) { b.door.rotation.y = 0; b.handset.visible = true; b.handset.position.set(0, 0.13, -0.02); b.handset.rotation.set(0, 0, 0); b.g.position.y = 0; }
    // lanterns: still, or swinging in the quake
    for (const ln of this.lanterns) { const b0 = this.lanBase.get(ln); if (!b0) continue; ln.position.copy(b0); ln.rotation.z = 0; }
    (this.props.vm as THREE.Object3D).rotation.set(0, -Math.PI / 2, 0); (this.props.vm as THREE.Object3D).position.y = 0;
    const H = HILL[0], G = GARDEN[0], ST = STREET[0];

    // ================= the shots =================
    if (id === 1 || id === 27) { // HOOK / ENDING: Itaru crying into the phone inside the booth on the hill at sunset
      const [x, z] = inBooth(HILL); bh.handset.visible = false;
      const crying = id === 1 ? true : t > KW.somewhere;
      person("itaru", ITARU, x, z, crying ? "pained" : "relief", { seed: 1, over: (p) => { glasses(p); handset(p); if (crying) tears(p, (t * 0.9) % 1); }, overKey: "gh" + (crying ? q((t * 0.9) % 1, 8) : ""), pose: PHONE, headTilt: -6 + Math.sin(t * 0.8) * 2 });
      petals(H, BZ, 26, id === 27 && t < SCENES[26] + 3);
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [H - 1.2, 1.9, BZ - 6], w: 5, h: 5, soft: true, op: 0.6 });
      if (id === 27 && t < SCENES[26] + 3.2) for (let k = 0; k < 6; k++) sparkle([H - 1 + k * 0.4, 2.6 + k * 0.5, -6 - k], 0.3, SCENES[26] + k * 0.35);
    } else if (id === 2) { // 2010: the town; Itaru walks toward us under the blossoms
      const u = clamp01((t - T0) / (SCENES[2] - T0));
      person("itaru", ITARU, ST + 0.3, lerp(-6.5, -1.2, u), "smile", { seed: 1, mode: "march", phase: (t * 1.2) % 1, over: glasses, overKey: "g" });
      for (let k = 0; k < 5; k++) { const x = ST - 1.4 + ((t * 0.5 + k * 0.6) % 3.0), z = -3.5 - k * 2.2; person("tw" + k, TOWN(k), k % 2 ? ST + 1.2 - ((t * 0.45 + k) % 2.6) : x, z, "smile", { seed: 200 + k, side: true, mode: "march", mirror: k % 2 === 1, phase: (t * 1.3 + k * 0.3) % 1 }); }
      petals(ST, -1.5, 30); text("2010", [ST, 2.6, -3.0], KW.y2010 - 0.05, 1.5, "#ffe8c0", 2.2);
    } else if (id === 3) { // the hospital: Itaru holds his cousin's hand... cancer
      const gone = t > KW.cancer + 0.5;
      person("cousin", COUSIN, HOSP[0] - 0.05, -2.2, gone ? "relief" : "smile_closed", { seed: 3, mode: "sit", y: 0.58, blink: gone ? true : undefined, headTilt: gone ? -10 : -4 });
      person("itaru", ITARU, HOSP[0] + 0.72, -1.55, t > KW.cancer ? "pained" : "smile", { seed: 1, over: (p) => { glasses(p); if (t > KW.cancer + 0.2) tears(p, (t * 0.8) % 1); }, overKey: "gt" + (t > KW.cancer + 0.2 ? q((t * 0.8) % 1, 8) : ""), pose: { l: [-0.9, 0.55, true] }, mirror: true, headTilt: -8 });
      (this.mon.scr.material as THREE.MeshBasicMaterial).map = monitorTex(gone, (t * 1.2) % 1);
    } else if (id === 4) { // he couldn't stop missing him: alone at the table with the photo
      person("itaru", ITARU, HOME[0], -1.85, "pained", { seed: 1, mode: "sit", over: (p) => { glasses(p); if (t > KW.missing - 0.3) tears(p, (t * 0.8) % 1); }, overKey: "gt" + (t > KW.missing - 0.3 ? q((t * 0.8) % 1, 8) : ""), headTilt: -12 });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [HOME[0] + 0.8, 1.3, -0.7], w: 1.4, h: 1.4, soft: true, op: 0.5 });
    } else if (id === 5) { // the booth arrives on the hill in his garden
      const drop = smooth((t - (KW.booth - 0.55)) / 0.5); bg.g.position.y = (1 - drop) * 3.2;
      if (t > KW.booth - 0.1 && t < KW.booth + 0.8) fxc.push({ key: "puff" + q(t - KW.booth, 10), cw: 600, ch: 1000, draw: (p) => fxPuff(p, clamp01((t - KW.booth + 0.1) / 0.9)), at: [G, 0.4, BZ + 0.5], w: 1.6, h: 1.4, soft: true });
      person("itaru", ITARU, G + 1.0, BZ + 0.6, t > KW.garden ? "smile" : "neutral", { seed: 1, over: glasses, overKey: "g", pose: t > KW.garden ? { r: [0.2, -0.85] } : undefined, mirror: true });
      petals(G, BZ, 18);
    } else if (id === 6) { // looking out over the ocean
      petals(G - 1, BZ - 2, 26, false, 5); fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [G - 0.8, 2.2, -12], w: 6, h: 6, soft: true, op: 0.4 });
    } else if (id === 7) { // the phone: connected to nothing
      sparkle([G + 0.2, 0.32, BZ - 0.28], 0.08, KW.anything - 0.2);
    } else if (id === 8) { // he picks it up and talks to his cousin anyway
      const up = t > KW.picked - 0.1; const [x, z] = inBooth(GARDEN); bg.handset.visible = !up;
      const smileK = t > KW.anyway - 0.2;
      person("itaru", ITARU, x, z, !up ? "neutral" : smileK ? "smile_closed" : talk(), { seed: 1, over: (p) => { glasses(p); if (up) handset(p); if (smileK) tears(p, 0.15); }, overKey: "g" + (up ? "h" : "") + (smileK ? "t" : ""), pose: up ? PHONE : undefined, headTilt: up ? -5 : 0 });
      if (smileK) { heart([x + 0.3, 1.9, z + 0.1], KW.anyway, 0.16); fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [x, 1.5, z - 0.2], w: 1.6, h: 1.6, soft: true, op: 0.4 * smooth((t - KW.anyway) / 0.6) }); }
    } else if (id === 9) { // the neighbours laugh: "A phone with no line?"
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false;
      person("itaru", ITARU, x, z, talk(), { seed: 1, over: (p) => { glasses(p); handset(p); }, overKey: "gh", pose: PHONE });
      const lt = ((t * 5) % 1 < 0.5 ? "laugh" : "grin") as Expr;
      person("n1", TOWN(1), G + 2.0, -0.6, lt, { seed: 211, pose: { r: [1.3, -0.25] }, headTilt: Math.sin(t * 12) * 4, mirror: true });
      person("n2", TOWN(5), G + 2.6, -0.95, t > KW.crazy - 0.1 ? "laugh" : "grin", { seed: 215, pose: { l: [0.5, 0.25, true], r: [0.5, 0.25, true] }, headTilt: Math.sin(t * 14 + 1) * 5, mirror: true });
    } else if (id === 10) { // one year later: the town, peaceful
      for (let k = 0; k < 6; k++) { const dir = k % 2 ? -1 : 1, x = ST + dir * (-1.6 + ((t * 0.5 + k * 0.7) % 3.2)); person("tw" + k, TOWN(k + 2), x, -2.5 - k * 1.6, "smile", { seed: 220 + k, side: true, mode: "march", mirror: dir < 0, phase: (t * 1.3 + k * 0.3) % 1 }); }
      person("kid", BOY(0), ST - 0.6, -1.8, "grin", { seed: 230, hop: Math.abs(Math.sin(t * 6)) * 0.12, pose: { l: [0.9, -0.6], r: [0.9, -0.6] } });
      petals(ST, -1.6, 30); text("2011", [ST, 2.7, -3.2], KW.year - 0.05, 1.5, "#ffe8c0", 1.9);
    } else if (id === 11) { // the earthquake hits
      const k = clamp01((t - (KW.earthquake - 0.05)) / 0.2);
      for (const ln of this.lanterns) { const b0 = this.lanBase.get(ln); if (!b0) continue; ln.position.x = b0.x + Math.sin(t * 17 + b0.z) * 0.08 * k; ln.rotation.z = Math.sin(t * 15 + b0.z * 2) * 0.5 * k; }
      const vm = this.props.vm as THREE.Object3D; vm.rotation.z = -smooth((t - (KW.hit - 0.1)) / 0.45) * 1.45;
      for (let i = 0; i < 4; i++) person("q" + i, TOWN(i + 2), ST - 1.1 + i * 0.75, -2.4 - (i % 2) * 0.8, k > 0.3 ? "shock" : "smile", { seed: 240 + i, mode: k > 0.5 && i % 2 ? "sit" : "stand", pose: k > 0.3 ? { l: [0.25, -1.0, true], r: [0.25, -1.0, true] } : undefined, mirror: i % 2 === 1, roll: Math.sin(t * 40 + i) * 0.05 * k });
      if (k > 0) for (let i = 0; i < 10; i++) { const u = ((t - KW.earthquake) * 1.6 + hh(i, 3)) % 1; fxc.push({ key: "dust", cw: 128, ch: 128, draw: FLASH, at: [ST - 2 + hh(i, 1) * 4, 4.2 - u * 4, -2 - hh(i, 2) * 6], w: 0.12, h: 0.12, soft: true, op: 0.5 }); }
    } else if (id === 12) { // then the tsunami: from the shore
      for (let k = 0; k < 6; k++) { const u = ((t * 0.7 + k / 6) % 1); fxc.push({ key: "spray", cw: 256, ch: 256, draw: SPRAY, at: [BEACH[0] - 20 + k * 8, lerp(6, 14, smooth((t - T0) / 1.5)), lerp(-148, -70, smooth((t - T0 - 0.1) / (SCENES[12] - T0))) + 2], w: 10, h: 6, soft: true, op: 0.55 + 0.2 * u }); }
    } else if (id === 13) { // thirty-foot waves crash into the town
      for (let k = 0; k < 7; k++) { const u = (t - T0 - k * 0.15) / 2.6; if (u < 0) continue; const z = lerp(-9 - k * 0.9, 2.5, Math.min(1, u));
        person("run" + k, TOWN(k + 4), ST - 1.3 + (k % 4) * 0.85, z, "shock", { seed: 260 + k, mode: "march", phase: (t * 2.4 + k * 0.3) % 1, pose: { l: [0.9, -0.5], r: [0.9, -0.5] }, lean: Math.sin(t * 9 + k) * 0.04 }); }
      const kz = clamp01((t - T0) / (KW.town + 0.6 - T0)), wz = lerp(-42, 6, Math.pow(kz, 1.5)), wh = lerp(8, 12, kz);
      for (let k = 0; k < 8; k++) fxc.push({ key: "spray", cw: 256, ch: 256, draw: SPRAY, at: [ST - 6 + k * 1.7, wh * 0.95, wz + wh * 0.25], w: 4, h: 3, soft: true, op: 0.7 });
    } else if (id === 14) { // in minutes, one out of every ten people... gone
      const fade = 1 - smooth((t - (KW.gone - 0.6)) / 1.1), show = smooth((t - (KW.ten - 0.4)) / 0.6);
      ghost("mom", MOM, RUINS[0] - 0.55, -2.1, show * fade); ghost("kid", KIDP, RUINS[0] + 0.0, -2.0, show * fade, "smile_closed", 1.3); ghost("dad", DAD, RUINS[0] + 0.55, -2.15, show * fade);
      if (t > KW.gone - 0.6) petals(RUINS[0], -1.6, 24, true, 1.6);
    } else if (id === 15 || id === 16 || id === 17) { // Moms. Dads. Kids. (photos on the wall)
      fxc.push({ key: "glow_c", cw: 256, ch: 256, draw: WARM, at: [HALL[0] + (id - 16) * 0.6, 1.0, -1.85], w: 1.2, h: 1.0, soft: true, op: 0.5 });
    } else if (id === 18) { // No goodbyes: a teddy beside the school bag, in the rain
      fxc.push({ key: "teddy", cw: 256, ch: 256, draw: drawTeddy, at: [RUINS[0] - 0.32, 0.17, -0.8], w: 0.34, h: 0.34, yaw: true });
      for (let k = 0; k < 10; k++) { const u = ((t * 3 + hh(k)) % 1); fxc.push({ key: "spl" + q(u, 4), cw: 128, ch: 128, draw: SPLASH, at: [RUINS[0] - 1 + hh(k, 1) * 2, 0.03, -0.3 - hh(k, 2) * 1.6], w: 0.14 * (0.5 + u), h: 0.14 * (0.5 + u), soft: true }); }
    } else if (id === 19) { // so Itaru opens his garden to everyone
      const op = smooth((t - (KW.opened - 0.3)) / 0.9); (this.props.gateL as THREE.Object3D).rotation.y = op * 1.6; (this.props.gateR as THREE.Object3D).rotation.y = -op * 1.6;
      const walk = smooth((t - (KW.everyone - 0.6)) / 1.6);
      person("itaru", ITARU, GATE[0] + 0.1, lerp(-2.4, -0.9, walk), "smile", { seed: 1, over: glasses, overKey: "g", mode: walk > 0 && walk < 1 ? "march" : "stand", phase: (t * 1.2) % 1, pose: op < 1 && t < KW.everyone ? { l: [1.1, 0.0], r: [1.1, 0.0] } : t > KW.everyone ? { l: [1.3, -0.35], r: [1.3, -0.35] } : undefined });
      petals(GATE[0], -1.4, 30); if (op > 0) fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [GATE[0], 1.4, -4], w: 4, h: 4, soft: true, op: 0.55 * op });
    } else if (id === 20) { // and they came
      for (let k = 0; k < 7; k++) { const u = clamp01((t - T0) / 2.2 - k * 0.04), d = k * 0.75 + (1 - u) * 1.4; const p = V(G + 0.35, 0, BZ + 0.9).lerp(V(G + 3.6, 0, 3.6), Math.min(1, d / 5.6));
        person("v" + k, TOWN(k + 9), p.x, p.z, k === 0 ? "pained" : "neutral", { seed: 300 + k, side: true, mode: u < 1 ? "march" : "stand", mirror: true, phase: (t * 1.1 + k * 0.3) % 1 }); }
      person("itaru", ITARU, G - 0.9, BZ + 0.7, "smile", { seed: 1, over: glasses, overKey: "g", pose: { r: [1.2, -0.2] } });
    } else if (id === 21) { // a man calling his wife who never came home
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false; const cry = t > KW.home - 0.2;
      person("old", OLDMAN, x, z, cry ? "pained" : talk(5), { seed: 31, over: (p) => { handset(p); if (cry) tears(p, (t * 0.9) % 1); }, overKey: "h" + (cry ? q((t * 0.9) % 1, 8) : ""), pose: PHONE, headTilt: -8 });
      const op = smooth((t - (KW.wife - 0.15)) / 0.6) * (1 - smooth((t - (KW.home + 0.3)) / 0.8));
      ghost("wife", WIFE, x - 0.55, z - 1.1, op * 0.8);
    } else if (id === 22) { // a grandma and her grandsons: talking to grandpa
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false; bg.door.rotation.y = -1.35; const happy = t > KW.grandpa - 0.2;
      person("boy", BOY(0), x - 0.05, z, happy ? "grin" : talk(7), { seed: 41, hop: 0.06 + Math.abs(Math.sin(t * 3)) * 0.02, over: handset, overKey: "h", pose: { r: [0.55, -0.55] } });
      person("gma", GRANDMA, x + 0.75, z + 0.85, happy ? "smile_closed" : "smile", { seed: 42, pose: { r: [-0.6, 0.3, true] }, over: (p) => { if (happy) tears(p, 0.2); }, overKey: happy ? "t" : "", mirror: true, headTilt: -8 });
      person("boy2", BOY(1), x + 1.25, z + 1.15, "smile", { seed: 43, mirror: true });
      if (happy) { heart([x, 1.55, z + 0.1], KW.grandpa, 0.16); heart([x + 0.6, 1.8, z + 0.8], KW.grandpa + 0.6, 0.14); }
    } else if (id === 23) { // some people just cry into the phone (rain on the glass)
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false;
      person("cw", CRYW, x, z, "pained", { seed: 51, over: (p) => { handset(p); tears(p, (t * 1.1) % 1); }, overKey: "h" + q((t * 1.1) % 1, 8), pose: PHONE, headTilt: -10 + Math.sin(t * 5) * 2, roll: Math.sin(t * 6) * 0.012 });
      for (let k = 0; k < 4; k++) fxc.push({ key: "streak", cw: 256, ch: 256, draw: STREAK, at: [x - 0.35 + k * 0.24, 1.3 + ((t * 0.3 + k * 0.27) % 1) * -0.1, z + 0.47], w: 0.3, h: 0.3, soft: true, op: 0.55 });
    } else if (id === 24) { // some finally say the words they never got to say
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false; const peace = t > KW.say - 0.2;
      person("ym", YOUNG, x, z, peace ? "smile_closed" : t > KW.words ? talk(6) : "pained", { seed: 61, over: (p) => { handset(p); tears(p, peace ? 0.2 : (t * 1.0) % 1); }, overKey: "h" + (peace ? "p" : q((t * 1.0) % 1, 8)), pose: PHONE, headTilt: peace ? 4 : -8, mirror: true });
      if (peace) { heart([x - 0.2, 1.9, z + 0.1], KW.say, 0.18); sparkle([x + 0.3, 2.0, z], 0.2, KW.say + 0.2); }
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [x + 1.2, 2.4, z - 3], w: 4, h: 4, soft: true, op: 0.6 * sunK });
    } else if (id === 25) { // more than thirty thousand people have made that call
      const [x, z] = inBooth(GARDEN); bg.handset.visible = false;
      person("in", TOWN(3), x, z, "pained", { seed: 70, over: handset, overKey: "h", pose: PHONE });
      for (let k = 0; k < 18; k++) { const u = k / 17, p = V(G + 0.6, 0, BZ + 1.0).lerp(V(G + 3.4, 0, 3.6), u); p.x += Math.sin(u * 7) * 0.5 - u * 1.4; p.z += u * 2.2;
        person("ql" + k, TOWN(k + 13), p.x, p.z, k % 4 === 0 ? "pained" : "neutral", { seed: 320 + k, side: true, mode: "stand", mirror: true }); }
      text("30,000+", [G + 0.8, 3.2, BZ - 0.5], KW.thousand - 0.25, 2.6, "#ffe8c0", 3.2); petals(G, BZ + 1, 20, false, 6);
    } else if (id === 26) { // nobody ever answers, but they still keep calling (the handset hanging, swinging)
      const b = bh; b.door.rotation.y = -0.6; b.handset.position.set(0.04, -0.42, 0.12); b.handset.rotation.set(Math.sin(t * 1.6) * 0.35, 0.2, 1.4 + Math.sin(t * 1.6) * 0.2);
      petals(H, BZ, 14);
      if (t > KW.keep - 0.3) person("next", OLDMAN, H + 1.0, BZ + 1.0, "pained", { seed: 31, mirror: true, mode: "march", phase: (t * 0.8) % 1, side: true });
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
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.soft.opacity = p.op ?? 1; e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
      if (p.yaw) { e2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), 0); if (p.key === "shadow") e2.mesh.rotation.set(-Math.PI / 2, 0, 0); }
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.flip ? -p.w : p.w, p.h, 1); e2.mesh.castShadow = false;
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}

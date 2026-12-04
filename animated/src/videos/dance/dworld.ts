// "The Dancing Plague of 1518": Strasbourg's market square (cathedral, half-timbered houses, the guildhall, the well,
// the stage), the mountain road with wagons, and the shrine chapel.  Cast in 1518 dress: Frau Troffea (blue dress,
// white bonnet), townsfolk, dancers, the council, doctors in long robes, musicians, strong men, the priest.
import * as THREE from "three";
import { Pen, bodyFront, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle } from "../lamp/ltoon";
import { skyDome, setSky } from "../ladder/lparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, SHOT_MOOD, Mood, PLACE, TOWN, MTN, endOf, clamp01, lerp, smooth } from "./dstory";
import { townGround, timberHouse, cathedral, well, guildhall, stage, barrel, cart, mtnGround, pine, peak, hill, shrine, wagon, drawHorse, drawDrum, drawPipe, drawLute, drawNote,
  drawShoeWorn, drawRedShoes, drawScroll, drawBread, drawBowl, drawSun, drawMoon, drawStar, drawSweat, drawHeat, drawVitus, hh } from "./dparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit" | "fall"; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; pose?: Pz; lean?: number; roll?: number; scale?: number; mirror?: boolean; noShadow?: boolean };

// ---------------- the cast ----------------
const TROFFEA = (red = false): Outfit => ({ jacket: "#3a5aa8", pants: "#2a2a3a", boots: red ? "#d8202a" : "#5a3a1a", dress: "#3a5aa8", hat: "bonnet", skin: "#f0c8a0", hair: "#7a4a22",
  scarf: "#f4efe2", brows: "thin", build: "thin" });
const DRESS = ["#c8302a", "#2a7a4a", "#d89a2a", "#7a3a8a", "#2a5a9a", "#a8502a", "#4a7a8a", "#b83a6a"];
const TOWNIE = (i: number): Outfit => i % 2 ? // women in dresses and bonnets / headscarves, men in tunics and caps
  { jacket: DRESS[i % 8], pants: "#3a3030", boots: "#5a3a1a", dress: DRESS[i % 8], hat: i % 4 === 1 ? "bonnet" : "hair", hair: ["#5a3420", "#1c1410", "#c8862a", "#8a4a22"][i % 4], hairStyle: i % 3 ? "ponytail" : undefined,
    scarf: i % 3 === 0 ? "#f4efe2" : undefined, skin: ["#f0c8a0", "#e0b48a", "#f4d0b0", "#d8a878"][i % 4], pattern: i % 5 === 2 ? "dots" : undefined, patternCol: "#f6e2a0", build: (["thin", "adult", "round", "tall", "tiny", "adult"] as const)[i % 6] }
  : { jacket: ["#6a4a2a", "#3a5a3a", "#8a2a2a", "#4a4a7a", "#a8782a", "#5a6a2a", "#2a4a6a", "#7a3a2a"][i % 8], pants: ["#3a3030", "#4a3a2a", "#2a3040"][i % 3], boots: "#4a2e1a",
    hat: i % 4 === 0 ? "cap" : "hair", cap: ["#c8302a", "#2a4a8a", "#3a5a2a", "#6a4a2a"][(i >> 1) % 4], hair: ["#3a2414", "#1c1410", "#c8862a", "#8a8a8a"][(i >> 1) % 4],
    hairStyle: (["curls", "spiky", undefined, "bald", "pompadour", undefined] as const)[(i >> 1) % 6], beard: i % 6 === 2 ? "#5a3420" : i % 6 === 4 ? "#8a8a8a" : undefined, beardStyle: (["full", "goatee", "chops"] as const)[(i >> 1) % 3],
    moustache: i % 8 === 6 ? "#3a2414" : undefined, stache: "walrus", vest: i % 3 === 0 ? "#c8a060" : undefined, belt: "#3a2414", skin: ["#f0c8a0", "#e0b48a", "#f4d0b0", "#d8a878"][(i >> 1) % 4],
    pattern: i % 10 === 4 ? "stripes" : undefined, patternCol: "#f2c23a", build: (["adult", "stout", "lanky", "big", "tall", "round", "kid", "thin"] as const)[(i >> 1) % 8] };
const COUNCIL = (i: number): Outfit => ({ jacket: ["#2a4a2a", "#5a1a2a"][i % 2], pants: "#2a2a2a", boots: "#2a1a10", dress: ["#2a4a2a", "#5a1a2a"][i % 2], vest: "#e8dcc4", chain: true, hat: "cap", cap: "#1a1a1a",
  skin: ["#f0c8a0", "#e0b48a"][i % 2], moustache: "#2a1c14", stache: i % 2 ? "handlebar" : "walrus", beard: i % 2 ? undefined : "#d8d8d8", beardStyle: "full", brows: "bushy", build: i % 2 ? "round" : "tall" });
const DOCTOR = (i: number): Outfit => ({ jacket: ["#7a1a2a", "#2a2a4a"][i % 2], pants: "#2a2a2a", boots: "#2a1a10", dress: ["#7a1a2a", "#2a2a4a"][i % 2], hat: "cap", cap: ["#1a1a1a", "#7a1a2a"][i % 2],
  skin: ["#f4d0b0", "#e0b48a"][i % 2], beard: ["#8a8a8a", "#3a2414"][i % 2], beardStyle: i % 2 ? "goatee" : "long", glasses: i % 2 ? undefined : "round", brows: i % 2 ? "slit" : "bushy", browCol: i % 2 ? undefined : "#8a8a8a",
  build: i % 2 ? "lanky" : "stout", scarf: "#e8dcc4" });
const MUSIC = (i: number): Outfit => ({ jacket: ["#e83a4a", "#f2c23a", "#2a8a4a"][i % 3], pants: ["#2a4a8a", "#c8302a", "#f2c23a"][i % 3], boots: "#3a2414", pattern: (["stripes", "zigzag", "dots"] as const)[i % 3],
  patternCol: ["#f2c23a", "#2a4a8a", "#f4efe2"][i % 3], hat: "cap", cap: ["#2a4a8a", "#c8302a", "#7a3a8a"][i % 3], skin: ["#f0c8a0", "#d8a878", "#e0b48a"][i % 3],
  moustache: i === 1 ? "#3a2414" : undefined, stache: "handlebar", hairStyle: "curls", build: (["round", "lanky", "adult"] as const)[i % 3] });
const STRONG = (i: number): Outfit => ({ jacket: ["#6a4a2a", "#5a3a2a", "#4a3a3a"][i % 3], pants: "#3a2a1a", boots: "#2a1a10", vest: "#8a5a32", hat: "hair", hair: "#1c1410", hairStyle: (["bald", "spiky", "bald"] as const)[i % 3],
  beard: "#2a1c14", beardStyle: (["stubble", "full", "chops"] as const)[i % 3], brows: "uni", skin: ["#e0b48a", "#d8a878", "#f0c8a0"][i % 3], build: "big" });
const PRIEST: Outfit = { jacket: "#6a4a2a", pants: "#4a3a2a", boots: "#3a2414", dress: "#6a4a2a", belt: "#e8d8b0", hat: "hair", hair: "#8a8a8a", hairStyle: "bald", skin: "#f0c8a0", brows: "bushy", browCol: "#8a8a8a", build: "round", chain: true };
const SCHOLAR = (i: number): Outfit => ({ jacket: ["#2a2a4a", "#4a2a2a"][i % 2], pants: "#2a2a2a", boots: "#2a1a10", dress: ["#2a2a4a", "#4a2a2a"][i % 2], hat: "cap", cap: "#1a1a1a", skin: ["#f0c8a0", "#e0b48a"][i % 2],
  beard: ["#d8d8d8", "#5a3420"][i % 2], beardStyle: i % 2 ? "forked" : "wizard", glasses: i % 2 ? "monocle" : "round", brows: "long", browCol: i % 2 ? undefined : "#d8d8d8", build: i % 2 ? "thin" : "lanky" });

// ---------------- effect drawings ----------------
const TXT = (word: string, size = 150, col = "#ffffff", font = "Georgia, serif") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = size; g.font = `900 ${fs}px ${font}`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px ${font}`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,12,6,0.92)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,214,140,A)");
const DUST = (p: Pen) => { const g = p.g; for (let k = 0; k < 12; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70); gr.addColorStop(0, "rgba(200,180,150,0.55)"); gr.addColorStop(1, "rgba(200,180,150,0)"); g.save(); g.translate(128 + (hh(k, 1) - 0.5) * 150, 128 + (hh(k, 2) - 0.5) * 120); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.restore(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(40,24,10,0.5)"); gr.addColorStop(1, "rgba(40,24,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOTE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,200,0.95)"); gr.addColorStop(0.35, "rgba(255,226,170,0.5)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const BEAM = (p: Pen) => { const g = p.g, gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, "rgba(255,220,160,0)"); gx.addColorStop(0.5, "rgba(255,220,160,0.6)"); gx.addColorStop(1, "rgba(255,220,160,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 512); const gy = g.createLinearGradient(0, 0, 0, 512); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(0.15, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in"; g.fillStyle = gy; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = "source-over"; };
const FLAME = (p: Pen) => { const g = p.g; g.save(); const gr = g.createRadialGradient(64, 80, 0, 64, 80, 60); gr.addColorStop(0, "rgba(255,230,150,1)"); gr.addColorStop(0.5, "rgba(255,170,60,0.6)"); gr.addColorStop(1, "rgba(255,140,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fff4c0"; g.beginPath(); g.moveTo(64, 40); g.quadraticCurveTo(80, 76, 64, 90); g.quadraticCurveTo(48, 76, 64, 40); g.fill(); g.restore(); };

type MD = { top: string; hor: string; sunC: string; sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3; fog: [number, number] };
const MOODS: Record<Exclude<Mood, "lapse">, MD> = {
  day: { top: "#4a8ae0", hor: "#e8eef4", sunC: "#fff0d0", sun: "#fff2dc", sunI: 2.5, hemi: 0.62, dir: [0.45, 0.72, 0.55], lit: [1.6, 1.5, 1.32], shade: [0.55, 0.52, 0.64], ch: [1.03, 1.0, 0.97], fog: [90, 600] },
  hot: { top: "#6a98d8", hor: "#ffe2b0", sunC: "#fff0c0", sun: "#ffe8b8", sunI: 2.8, hemi: 0.66, dir: [0.2, 0.9, 0.4], lit: [1.75, 1.5, 1.15], shade: [0.6, 0.5, 0.52], ch: [1.08, 1.0, 0.9], fog: [60, 450] },
  mtn: { top: "#3a80e0", hor: "#dceaf4", sunC: "#fff0d0", sun: "#fff2dc", sunI: 2.4, hemi: 0.64, dir: [-0.4, 0.7, 0.6], lit: [1.55, 1.52, 1.36], shade: [0.5, 0.54, 0.66], ch: [1.02, 1.0, 0.98], fog: [80, 520] },
  late: { top: "#6a80c8", hor: "#ffc890", sunC: "#ffd090", sun: "#ffd098", sunI: 2.1, hemi: 0.62, dir: [0.6, 0.4, 0.6], lit: [1.7, 1.4, 1.1], shade: [0.56, 0.48, 0.6], ch: [1.08, 0.98, 0.88], fog: [60, 500] },
  sunset: { top: "#5a4a98", hor: "#ff9a5a", sunC: "#ffb070", sun: "#ffb478", sunI: 2.2, hemi: 0.55, dir: [0.3, 0.22, 0.9], lit: [1.75, 1.3, 1.0], shade: [0.5, 0.42, 0.64], ch: [1.1, 0.95, 0.86], fog: [60, 480] },
  dusk: { top: "#24306a", hor: "#a87aa8", sunC: "#000000", sun: "#a8b0e0", sunI: 1.1, hemi: 0.55, dir: [-0.5, 0.5, 0.6], lit: [1.15, 1.18, 1.4], shade: [0.36, 0.36, 0.56], ch: [0.92, 0.94, 1.06], fog: [50, 420] },
};
const NIGHT: MD = { top: "#0e1640", hor: "#3a4a80", sunC: "#000000", sun: "#9aa8e0", sunI: 0.9, hemi: 0.5, dir: [-0.4, 0.6, 0.6], lit: [0.95, 1.05, 1.4], shade: [0.3, 0.32, 0.55], ch: [0.85, 0.9, 1.1], fog: [50, 400] };
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mixMood = (a: MD, b: MD, k: number): MD => ({ top: mixC(a.top, b.top, k), hor: mixC(a.hor, b.hor, k), sunC: mixC(a.sunC, b.sunC, k), sun: mixC(a.sun, b.sun, k), sunI: lerp(a.sunI, b.sunI, k), hemi: lerp(a.hemi, b.hemi, k),
  dir: mix3(a.dir, b.dir, k), lit: mix3(a.lit, b.lit, k), shade: mix3(a.shade, b.shade, k), ch: mix3(a.ch, b.ch, k), fog: [lerp(a.fog[0], b.fog[0], k), lerp(a.fog[1], b.fog[1], k)] });
/** the time-lapse night amount for shot 5: day -> night -> day */
export const nightK = (id: number, t: number) => { if (id !== 5) return 0; const u = clamp01((t - SCENES[4]) / (endOf(5) - SCENES[4])); return smooth(clamp01((u - 0.12) / 0.25)) * (1 - smooth(clamp01((u - 0.62) / 0.25))); };

export class DWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private sky: THREE.Mesh; private sets: Record<string, THREE.Group> = {}; private v = new THREE.Vector3();
  private doors: THREE.Object3D[] = []; private stageObj!: THREE.Object3D; private wagons: { g: THREE.Group; wheels: THREE.Object3D[] }[] = [];

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#7a6a5a", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffc880", 0, 10, 1.4);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    const set = (name: string, o: V3) => { const g = new THREE.Group(); g.position.set(...o); R.add(g); this.sets[name] = g; return g; };
    const add = (g: THREE.Group, ob: THREE.Object3D, x: number, y: number, z: number, ry = 0, s = 1) => { ob.position.set(x, y, z); ob.rotation.y = ry; ob.scale.setScalar(s); g.add(ob); return ob; };

    // ---- Strasbourg: the square ----
    { const g = set("TOWN", TOWN); g.add(townGround());
      add(g, cathedral(), 0, 0, -34, 0, 0.78);
      // left row (fronts face +x), right row (fronts face -x); Frau Troffea's house (with a door) sits at z = -4 on the left
      const zs = [8, 2.5, -4, -10, -15.5, -21, -26.5];
      zs.forEach((z, k) => { add(g, timberHouse(k === 2 ? 2 : k * 2 + 1 + (k % 2 ? 1 : 0), 5.2, 3 + (k % 2), 7), -12, 0, z, Math.PI / 2); });
      zs.forEach((z, k) => { if (z === -15.5 || z === -10) return; add(g, timberHouse(k * 2 + 5, 5.2, 3 + ((k + 1) % 2), 7), 12, 0, z, -Math.PI / 2); });
      { const gh = guildhall(); add(g, gh.g, 12.5, 0, -13, -Math.PI / 2); this.doors = gh.doors; }
      // houses behind the cathedral's shoulders and closing the square behind the camera
      for (const [x, z, s] of [[-16, -31, 3], [16, -31, 4], [-21, -31, 5], [21, -31, 6], [-26, -30, 7], [26, -30, 8]] as [number, number, number][]) add(g, timberHouse(s, 5.2, 3 + (s % 2), 7), x, 0, z);
      for (let k = 0; k < 6; k++) add(g, timberHouse(k + 11, 5.2, 3 + (k % 2), 7), -13 + k * 5.2, 0, 17, Math.PI);
      // the city beyond: roofs in every direction
      for (let k = 0; k < 36; k++) { const a = (k / 36) * Math.PI * 2, r = 40 + hh(k, 3) * 40, hx = Math.cos(a) * r, hz = -10 + Math.sin(a) * r; if (Math.abs(hx) < 16 && hz < -28) continue; add(g, timberHouse(k + 20, 5 + hh(k, 1) * 2, 3 + (k % 2), 6), hx, 0, hz, -a - Math.PI / 2); }
      add(g, well(), -5, 0, -18);
      this.stageObj = add(g, stage(), 5.5, 0, -14);
      for (const [x, z] of [[-10.6, 4.5], [-10.4, -12.6], [10.6, 5.0], [10.4, -22.0], [-10.5, -23.5]] as [number, number][]) add(g, barrel(), x, 0, z);
      add(g, cart(), -10.3, 0, 0.4, 0.3); add(g, cart(), 10.2, 0, -6.8, -0.4); }
    // ---- the mountain road and the shrine ----
    { const g = set("MTN", MTN); g.add(mtnGround());
      add(g, shrine(), 0, 0, -40);
      for (let k = 0; k < 26; k++) { const side = k % 2 ? 1 : -1; add(g, pine(k, 5 + hh(k, 2) * 4), side * (7 + hh(k, 1) * 14), 0, 14 - k * 2.8 - hh(k, 3) * 2); }
      for (let k = 0; k < 18; k++) add(g, pine(k + 40, 6 + hh(k, 5) * 3), (hh(k, 6) - 0.5) * 50, 0, -48 - hh(k, 7) * 20);
      for (let k = 0; k < 8; k++) add(g, hill(20 + hh(k, 1) * 20, 8 + hh(k, 2) * 10, ["#5a8a40", "#4a7a3a", "#6a9a48"][k % 3]), (k % 2 ? 1 : -1) * (35 + hh(k, 3) * 40), 0, -20 - k * 18);
      for (let k = 0; k < 9; k++) add(g, peak(60 + hh(k, 1) * 50, 30 + hh(k, 2) * 20), (k - 4) * 45 + hh(k, 3) * 20, 0, -170 - hh(k, 4) * 80);
      for (let k = 0; k < 3; k++) { const w = wagon(); add(g, w.g, 0, 0, 0); this.wagons.push(w); } }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0, E = endOf(id);
    const c = camAt(f), sh = shakeAt(f);
    const hk = id === 1 || id === 7 || id === 15 || id === 20 ? 0.5 : 1;
    const hx = (Math.sin(t * 0.83) * 0.6 + Math.sin(t * 1.91 + 1) * 0.4) * 0.012 * hk, hy = (Math.sin(t * 1.17 + 2) * 0.6 + Math.sin(t * 2.3) * 0.4) * 0.009 * hk;
    cam.position.set(c.pos[0] + sh + hx, c.pos[1] + sh * 0.6 + hy, c.pos[2] + sh * 0.3); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.look);
    const place = PLACE[id];
    this.sets.TOWN.visible = place === TOWN; this.sets.MTN.visible = place === MTN;
    const mood = SHOT_MOOD[id], nk = nightK(id, t);
    const m0 = mood === "lapse" ? mixMood(MOODS.day, NIGHT, nk) : MOODS[mood], sunDir = new THREE.Vector3(...m0.dir).normalize();
    setSky(this.sky, m0.top, m0.hor, m0.sunC, sunDir); this.sky.position.copy(cam.position);
    scene.background = new THREE.Color(m0.hor); scene.fog = new THREE.Fog(m0.hor, m0.fog[0], m0.fog[1]);
    this.hemi.intensity = m0.hemi; this.hemi.color.set(m0.sun); this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI;
    this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    const wide = id === 1 || id === 2 || id === 7 || id === 15 || id === 20; const scam = this.sun.shadow.camera; const sb = wide ? 40 : 14;
    scam.left = -sb; scam.right = sb; scam.top = sb; scam.bottom = -sb; scam.near = 1; scam.far = 220; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(...m0.lit); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.04, 0.03, 0.05); TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.1;
    CHAR.uCharTint.value.set(...m0.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = id === 16 || id === 17 ? 1.6 : 0; this.lamp.position.set(MTN[0], 1.4, -38.8);
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- moving set pieces ----
    const dOpen = smooth(clamp01((t - KW.open + 0.1) / 0.7)) * 1.35; const doorA = id < 12 ? 0 : id === 12 ? dOpen : 1.35;
    this.doors.forEach((d, k) => { d.rotation.y = (k === 0 ? -1 : 1) * doorA; });
    const stU = id < 12 ? 0 : id === 12 ? smooth(clamp01((t - KW.stage + 0.25) / 0.45)) : 1;
    this.stageObj.visible = stU > 0.001; this.stageObj.scale.set(1, Math.max(0.001, stU), 1);
    this.wagons.forEach((w, k) => { const go = id === 15 ? (t - T0) * 1.5 : 0; const z = id === 15 ? 3 + k * 7.5 - go : -31 + k * 0.1; const x = id === 15 ? 0 : (k - 1) * 3.4;
      w.g.visible = id === 15; w.g.position.set(x, 0, z); w.g.rotation.y = id === 16 ? (k - 1) * 0.5 : 0; w.wheels.forEach((wh) => { wh.rotation.x = -go / 0.55; }); });

    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 16), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      if (!opt.noShadow) fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, 0.02, z + 0.02], w: 0.8 * (opt.scale ?? 1), h: 0.32 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    /** a dancer: a 16-step cycle (so the textures repeat), arms flung up and out, bouncing and swaying.
     *  k = how wild (0 = still), spd = tempo; the bounce and sway live on the card, not in the texture */
    const dancer = (name: string, o: Outfit, x: number, z: number, expr: Expr, seed: number, k = 1, spd = 1, extra: Partial<PO> = {}) => {
      const step = Math.floor(t * 7 * spd + seed * 3.7) % 16, u = step / 16, sw = Math.sin(u * Math.PI * 2), cw = Math.cos(u * Math.PI * 2), style = seed % 3;
      const kk = q(k, 4);
      const pose: Pz = kk <= 0 ? {} : style === 0 ? { l: [0.9 + 0.3 * sw * kk, -0.5 - 0.5 * cw * kk], r: [0.9 - 0.3 * sw * kk, -0.5 + 0.5 * cw * kk] }
        : style === 1 ? { l: [1.4 * kk + 0.2, 0.1 - 0.4 * sw * kk], r: [0.5 + 0.4 * kk, -0.9 * kk + 0.2 * cw] }
        : { l: [0.4 + 0.5 * kk, -0.95 * kk + 0.25 * sw], r: [1.4 * kk + 0.2, 0.15 + 0.4 * sw * kk] };
      const bounce = Math.abs(Math.sin(u * Math.PI * 2)) * 0.08 * kk;
      person(name, o, x, z, expr, { seed, mode: kk > 0 ? "march" : "stand", phase: u * 2, pose: kk > 0 ? pose : undefined, blink: false, y: (extra.y ?? 0) + bounce, roll: sw * 0.12 * kk, headTilt: sw * 6 * kk, ...extra, ...{ y: (extra.y ?? 0) + bounce } });
    };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffe8c0", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const notes = (p: V3, n: number, t0: number, spread = 1.2) => { if (t < t0) return; for (let k = 0; k < n; k++) { const u = ((t - t0) * 0.5 + hh(k, 51)) % 1;
      fxc.push({ key: "note" + (k % 3), cw: 256, ch: 256, draw: drawNote(k % 3), at: [p[0] + (hh(k, 52) - 0.5) * spread + Math.sin(u * 6 + k) * 0.2, p[1] + u * 1.6, p[2] + (hh(k, 53) - 0.5) * 0.5], w: 0.34, h: 0.34, rot: Math.sin(u * 5 + k) * 0.3, op: Math.sin(u * Math.PI) }); } };
    const sweat = (p: V3, t0: number) => { const u = ((t - t0) * 1.3) % 1; if (t < t0) return; fxc.push({ key: "sweat", cw: 64, ch: 64, draw: drawSweat, at: [p[0] + 0.25 + u * 0.15, p[1] - u * 0.25, p[2] + 0.05], w: 0.12, h: 0.12 }); };
    const motes = (base: V3, spread: number, n: number, op = 0.6) => { for (let k = 0; k < n; k++) { const u = (t * 0.05 + hh(k, 21)) % 1; const sz = 0.035 + hh(k, 24) * 0.04;
      fxc.push({ key: "mote", cw: 64, ch: 64, draw: MOTE, at: [base[0] + (hh(k, 22) - 0.5) * spread + Math.sin(t * 0.4 + k) * 0.15, base[1] + (u - 0.5) * 2.4, base[2] + (hh(k, 23) - 0.5) * spread * 0.6], w: sz, h: sz, soft: true, op: op * Math.sin(u * Math.PI) }); } };
    const beams = (pts: V3[], len: number, wd: number, rot: number, op: number) => pts.forEach((pp, k) => fxc.push({ key: "beam", cw: 128, ch: 512, draw: BEAM, at: pp, w: wd, h: len, rot: rot + k * 0.05, soft: true, op: op * (0.85 + 0.15 * Math.sin(t * 0.7 + k)) }));
    const dust = (p: V3, t0: number, size = 3) => { const u = t - t0; if (u < 0 || u > 1.4) return; for (let k = 0; k < 4; k++) fxc.push({ key: "dust", cw: 256, ch: 256, draw: DUST, at: [p[0] + (k - 1.5) * size * 0.4, p[1] + u * 0.6, p[2] + 0.2], w: size * (0.6 + u), h: size * 0.6 * (0.6 + u), soft: true, op: 0.7 * (1 - u / 1.4) }); };
    const horse = (x: number, z: number, ph: number, size = 2.3) => fxc.push({ key: "horse" + q(ph % 1, 8), cw: 600, ch: 420, draw: drawHorse(ph), at: [x, size * 0.7 * 0.5 - 0.02, z], w: size, h: size * 0.7, yaw: true });
    const card = (key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, extra: Partial<FxCard> = {}) => fxc.push({ key, cw, ch, draw, at, w, h, ...extra });
    const X = TOWN[0], Mx = MTN[0];
    /** the crowd of dancers in the square: n of them, filling x [-8.5, 8.5], z [z0 .. z0 - depth], away from the stage/well */
    const crowd = (n: number, expr: (k: number) => Expr, k0 = 1, spd = 1, z0 = 2.4, depth = 24, skip?: (x: number, z: number) => boolean) => {
      for (let k = 0; k < n; k++) { const x = X + (hh(k, 61) - 0.5) * 17, z = z0 - hh(k, 62) * depth;
        if (Math.abs(x - X) < 0.9 && z > -2.6 && z < 0.4) continue;             // Frau Troffea's spot
        if (Math.hypot(x - (X - 5), z + 18) < 1.8) continue;                      // the well
        if (skip && skip(x, z)) continue;
        dancer("cr" + (k % 12), TOWNIE(k % 12), x, z, expr(k), (k % 12) + 30, k0, spd * (0.9 + hh(k % 12, 63) * 0.25), { mirror: k % 2 === 1 }); } };
    const offStage = (x: number, z: number) => x > X + 2.2 && x < X + 8.8 && z < -11.6 && z > -16.4;

    // ================= the shots =================
    if (id === 1 || id === 20) { // HOOK / LOOP: the square full of dancers, Frau Troffea front and centre
      dancer("troffea", TROFFEA(), X, -1.0, id === 1 && t > KW.stop - 0.1 ? "dazed" : "grin", 1, 1, 1);
      crowd(70, (k) => (k % 4 === 0 ? "dazed" : k % 4 === 1 ? "laugh" : k % 4 === 2 ? "grin" : "nervous"), 1, 1, 0.4, 22, offStage);
      if (id === 20) text("1518", [X, 6.0, -6], KW.y1518, 6.0, "#ffd860", 2.0);
      motes([X, 1.6, -1], 5, 10, 0.4);
    } else if (id === 2) { // Strasbourg. July. An ordinary market day.
      for (let k = 0; k < 18; k++) { const dir = k % 2 ? 1 : -1, x = X + (((t - T0) * 0.9 * dir + hh(k, 71) * 18) % 18 + 18) % 18 - 9, z = 4 - hh(k, 72) * 26;
        person("tw" + k, TOWNIE(k), x, z, k % 3 ? "smile" : "neutral", { seed: 100 + k, mode: "stroll", phase: t * 0.8 + k * 0.3, mirror: dir < 0 }); }
      text("STRASBOURG", [X, 26, -30], KW.strasbourg - 0.05, 22, "#ffd860", 2.4); text("JULY 1518", [X, 19.5, -30], KW.july - 0.05, 13, "#ffffff", 1.6);
    } else if (id === 3 || id === 4) { // Frau Troffea steps out of her door and starts to dance; the neighbours stare
      const out = t - (KW.steps - 0.2), xs = id === 3 ? X - 11.6 + clamp01(out / 1.6) * 2.1 : X - 9.5;
      const dancing = id === 4 || t > KW.dance - 0.1;
      if (id === 4 || out > 0) { if (dancing) dancer("troffea", TROFFEA(), xs, -4.0, id === 4 ? "smile_closed" : "grin", 1, id === 3 ? smooth(clamp01((t - KW.dance + 0.1) / 0.4)) : 1, 1);
        else person("troffea", TROFFEA(), xs, -4.0, "neutral", { seed: 1, mode: "stroll", phase: t * 0.9 }); }
      if (id === 3) text("FRAU TROFFEA", [X - 9.6, 2.5, -3.7], KW.troffea - 0.1, 1.3, "#ffd860", 2.0);
      const stare = id === 4 || t > KW.dance;
      for (let k = 0; k < 3; k++) { const [nx, nz] = [[X - 10.6, -6.6], [X - 10.9, -1.6], [X - 8.0, -7.4]][k];
        person("nb" + k, TOWNIE(k * 3 + 1), nx, nz, stare ? (["shock", "dazed", "nervous"] as const)[k] : "neutral", { seed: 110 + k, mirror: k === 1, look: stare ? (k === 1 ? 1 : -1) : 0 }); }
      if (id === 4) { text("NO MUSIC.", [X - 9.2, 2.35, -3.85], KW.music - 0.1, 1.05, "#ffffff", 0.95); text("NO REASON.", [X - 9.2, 2.35, -3.85], KW.reason - 0.1, 1.05, "#ffd860", 1.1); }
    } else if (id === 5) { // She dances for days (time-lapse)
      dancer("troffea", TROFFEA(), X, -6.0, nk > 0.5 ? "dazed" : "grin", 1, 1, 1.6);
      for (let k = 0; k < 8; k++) { const dir = k % 2 ? 1 : -1, x = X + ((((t - T0) * 7 * dir + hh(k, 81) * 22) % 22) + 22) % 22 - 11; person("lap" + k, TOWNIE(k + 4), x, -10 - (k % 4) * 1.6, "neutral", { seed: 120 + k, mode: "stroll", phase: t * 3 + k, mirror: dir < 0 }); }
      if (nk > 0.02) { card("moon", 256, 256, drawMoon, [X - 10, 26, -70], 9, 9, { soft: true, op: nk }); for (let k = 0; k < 24; k++) card("star", 64, 64, drawStar, [X + (hh(k, 91) - 0.5) * 90, 16 + hh(k, 92) * 30, -75], 1.2, 1.2, { soft: true, op: nk * (0.6 + 0.4 * Math.sin(t * 3 + k)) });
        for (const [lx, lz] of [[X - 1.6, -7.2], [X + 1.7, -7.0]] as [number, number][]) card("flame", 128, 128, FLAME, [lx, 1.3, lz], 0.6, 0.6, { soft: true, op: nk }); }
      text("FOR DAYS", [X, 2.9, -7.6], KW.days - 0.1, 1.5, "#ffd860", 1.6);
    } else if (id === 6) { // dozens join her
      dancer("troffea", TROFFEA(), X, -6.0, "dazed", 1, 1, 1.1);
      const n = 1 + Math.floor(smooth(clamp01((t - T0 + 0.2) / (KW.joined + 0.4 - T0))) * 26);
      for (let k = 0; k < n; k++) { const a = hh(k, 101) * Math.PI * 2, r = 1.4 + hh(k, 102) * 4.2, x = X + Math.cos(a) * r, z = -6.0 + Math.sin(a) * r * 0.9;
        if (z > -1.4) continue; const ta = T0 + (k / 26) * (KW.joined + 0.4 - T0);
        dancer("cr" + (k % 12), TOWNIE(k % 12), x, z, k % 3 ? "laugh" : "nervous", (k % 12) + 30, smooth(clamp01((t - ta) / 0.4)), 1, { mirror: k % 2 === 1 }); sparkle([x, 1.8, z + 0.2], 0.3, ta); }
      for (let k = 0; k < 4; k++) person("st" + k, TOWNIE(k + 13), X + (k < 2 ? -7 + k : 6 + k * 0.6), -3 - k * 2.5, "shock", { seed: 130 + k, mirror: k >= 2 });
      text("DOZENS", [X, 3.4, -9], KW.dozens - 0.1, 2.8, "#ffd860", 1.8);
    } else if (id === 7) { // hundreds
      dancer("troffea", TROFFEA(), X, -6.0, "dazed", 1, 1, 1.1);
      crowd(110, (k) => (k % 3 === 0 ? "dazed" : k % 3 === 1 ? "laugh" : "nervous"), 1, 1.1, 1.0, 24, (x, z) => Math.hypot(x - X, z + 6) < 0.8);
      text("HUNDREDS", [X, 7.0, -10], KW.hundreds - 0.05, 9.0, "#ffd860", 2.2);
    } else if (id === 8) { // shoes wear through, feet bleed (down at the cobbles)
      for (let k = 0; k < 7; k++) { const x = X + (k - 3) * 0.75 + (k % 2) * 0.2, z = -2.7 - (k % 3) * 1.1;
        dancer("cr" + (k % 12), TOWNIE(k + 2), x, z, t > KW.feet ? "pained" : "nervous", k + 32, 1, 1.2, { mirror: k % 2 === 1 }); }
      crowd(40, () => "pained", 1, 1.2, -4.5, 18);
      // a shoe flies off on "shoes" and lands, worn through, by the camera
      const u = t - KW.shoes + 0.1; if (u > 0) { const fl = clamp01(u / 0.55), x = X + 0.5 - fl * 0.55, y = 0.3 + Math.sin(fl * Math.PI) * 0.9, z = -2.8 + fl * 1.5;
        card("shoe", 256, 256, drawShoeWorn, [x, fl >= 1 ? 0.12 : y, z], 0.42, 0.42, { rot: fl >= 1 ? 0 : fl * 7 }); if (fl >= 1) dust([x, 0.1, z], KW.shoes + 0.45, 0.5); }
    } else if (id === 9) { // they beg for help, but their bodies won't stop
      const reach: Pz = { l: [0.3, -0.05, true], r: [0.3, -0.05, true] };
      for (let k = 0; k < 3; k++) { const [x, z] = [[X - 0.75, -0.8], [X + 0.05, -1.4], [X + 0.8, -0.6]][k];
        const begging = t > KW.beg - 0.1 && t < KW.stop2 - 0.1;
        if (begging && k !== 1) person("beg" + k, TOWNIE([1, 2, 5][k]), x, z, "cry", { seed: 140 + k, mode: "march", phase: t * 2.4, pose: reach, mirror: k === 2, y: Math.abs(Math.sin(t * 9 + k)) * 0.06, roll: Math.sin(t * 7 + k) * 0.08 });
        else dancer("beg" + k, TOWNIE([1, 2, 5][k]), x, z, t > KW.stop2 - 0.1 ? "pained" : "cry", 140 + k, 1, 1.3, { mirror: k === 2 }); }
      crowd(36, () => "pained", 1, 1.3, -3, 18);
    } else if (id === 10 || id === 11) { // the council calls the doctors before the cathedral: hot blood... the cure is more dancing
      const docUp = id === 11 && t > KW.more - 0.2;
      person("doc0", DOCTOR(0), X - 1.1, -26.0, docUp ? "grin" : id === 10 && t > KW.diagnosis ? "stern" : "neutral", { seed: 150, pose: docUp ? { r: [0.5, -0.75, true] } : id === 10 && t > KW.hot - 0.2 ? { r: [0.6, -0.2, true] } : undefined, headTilt: 0 });
      person("doc1", DOCTOR(1), X + 0.6, -27.4, docUp ? "laugh" : "neutral", { seed: 151, mirror: true });
      for (let k = 0; k < 2; k++) person("cou" + k, COUNCIL(k), X - 2.9 + k * 4.9, -27.8 - k * 0.3, id === 11 ? (k ? "shock" : "nervous") : "stern", { seed: 160 + k, mirror: k === 1 });
      dancer("pat", TOWNIE(3), X - 3.4, -29.0, "dazed", 33, 1, 1.0); dancer("pat2", TOWNIE(6), X + 2.6, -29.6, "dazed", 36, 1, 1.0);
      if (id === 10) { if (t > KW.leaders - 0.1) text("THE COUNCIL", [X - 0.5, 3.0, -28.4], KW.leaders - 0.1, 2.0, "#ffffff", 1.1);
        text("HOT BLOOD", [X - 0.9, 2.45, -26.4], KW.hot - 0.1, 1.5, "#ff5040", 1.9); if (t > KW.hot - 0.1) card("flame", 128, 128, FLAME, [X - 0.55, 2.0, -25.9], 0.35, 0.35, { soft: true }); }
      else { text("MORE DANCING", [X - 1.05, 2.2, -26.1], KW.more - 0.1, 0.78, "#ffd860", 1.8); if (t > KW.dancing2) notes([X - 1.1, 1.9, -25.8], 6, KW.dancing2, 1.4); sparkle([X - 0.75, 2.05, -25.8], 0.3, KW.more); }
    } else if (id === 12) { // guildhalls open, the stage goes up, musicians, strong men holding the dancers up
      if (t > KW.open + 0.3) for (let k = 0; k < 6; k++) { const u = clamp01((t - KW.open - 0.3 - k * 0.25) / 2.2); if (u <= 0) continue;
        dancer("gh" + k, TOWNIE(k + 6), X + 11.4 - u * 4.0 - (k % 2) * 0.6, -13.4 - (k % 3) * 0.6 + 0.6, "dazed", 36 + k, 1, 1.0, { mirror: true }); }
      if (t < KW.stage + 0.8) dust([X + 5.5, 0.4, -12.6], KW.stage - 0.2, 4);
      if (t > KW.musicians - 0.15) { const pop = (k: number) => smooth(clamp01((t - KW.musicians + 0.15 - k * 0.12) / 0.3));
        for (let k = 0; k < 3; k++) if (pop(k) > 0) person("mus" + k, MUSIC(k), X + 4.3 + k * 1.2, -14.5, "grin", { seed: 170 + k, y: 1.0 + Math.abs(Math.sin(t * 8 + k)) * 0.04, scale: pop(k), pose: k === 0 ? { l: [0.4, 0.3, true], r: [0.6, 0.15, true] } : k === 1 ? { l: [0.1, 0.1, true], r: [0.1, 0.25, true] } : { l: [0.0, 0.3, true], r: [0.5, 0.45, true] } });
        if (pop(0) > 0.5) { card("drum" + (Math.floor(t * 8) % 2), 256, 256, drawDrum(Math.floor(t * 8) % 2), [X + 4.3, 1.75, -14.25], 0.55, 0.55); card("pipe", 256, 256, drawPipe, [X + 5.55, 2.05, -14.25], 0.5, 0.5); card("lute", 256, 256, drawLute, [X + 6.7, 1.75, -14.25], 0.6, 0.6); notes([X + 5.5, 2.4, -14.2], 7, KW.musicians, 3); } }
      // strong men holding dancers up, in front of the stage
      for (let k = 0; k < 3; k++) { const x = X + 0.6 + k * 1.5, z = -10.6 - (k % 2) * 0.5, has = t > KW.strong - 0.1 + k * 0.15;
        dancer("held" + k, TOWNIE(k * 2 + 1), x, z, has ? "dazed" : "pained", 40 + k, has ? 0.5 : 1, 0.8, { mirror: k % 2 === 1, lean: has ? 0 : 0.12 });
        if (has) person("str" + k, STRONG(k), x + 0.55, z - 0.35, t > KW.hold ? "stern" : "grin", { seed: 180 + k, pose: { l: [-0.9, 0.35, true], r: [0.4, 0.4] }, mirror: false }); }
      crowd(26, () => "dazed", 1, 1.0, -2.0, 14, (x, z) => offStage(x, z) || x > X + 7 || (x > X - 0.4 && x < X + 5.6 && z < -9.4 && z > -12) || (x > X - 1.6 && x < X + 3.6 && z > -10));
    } else if (id === 13 || id === 14) { // worse, collapse in the heat / the council bans music
      const ban = id === 14, playing = !ban || t < KW.bans - 0.1;
      for (let k = 0; k < 3; k++) person("mus" + k, MUSIC(k), X + 4.3 + k * 1.2, -14.5, playing ? "laugh" : "shock", { seed: 170 + k, y: 1.0 + (playing ? Math.abs(Math.sin(t * 11 + k)) * 0.05 : 0), pose: playing ? (k === 0 ? { l: [0.4, 0.3, true], r: [0.6, 0.15, true] } : k === 1 ? { l: [0.1, 0.1, true], r: [0.1, 0.25, true] } : { l: [0.0, 0.3, true], r: [0.5, 0.45, true] }) : { l: [0.9, -0.6, true], r: [0.9, -0.6, true] } });
      if (playing) { card("drum" + (Math.floor(t * 11) % 2), 256, 256, drawDrum(Math.floor(t * 11) % 2), [X + 4.3, 1.75, -14.25], 0.55, 0.55); card("pipe", 256, 256, drawPipe, [X + 5.55, 2.05, -14.25], 0.5, 0.5); card("lute", 256, 256, drawLute, [X + 6.7, 1.75, -14.25], 0.6, 0.6); notes([X + 5.5, 2.4, -14.2], 10, T0, 3.4); }
      if (!ban) { // dancers in the heat: faster, sweating; on "collapsed" a few fall and lie still
        const sunU = clamp01((t - T0) / (E - T0)); card("sun", 256, 256, drawSun, [X + 8, 30, -60], 14 + sunU * 4, 14 + sunU * 4, { soft: true, op: 0.9 });
        for (let k = 0; k < 9; k++) { const x = X - 1.6 + (k % 5) * 1.25 + (k > 4 ? 0.6 : 0), z = -9.4 - (k > 4 ? 1.6 : 0) - (k % 2) * 0.4, down = k % 3 === 1 && t > KW.collapsed - 0.05 + (k % 4) * 0.08;
          if (down) { const u = smooth(clamp01((t - KW.collapsed + 0.05 - (k % 4) * 0.08) / 0.35)); person("down" + k, TOWNIE(k + 1), x, z, "dazed", { seed: 190 + k, mode: "fall", y: 0.06 * (1 - u), roll: (k % 2 ? 1 : -1) * 1.4 * u, noShadow: true }); dust([x, 0.15, z], KW.collapsed + (k % 4) * 0.08, 0.9); }
          else { dancer("hot" + k, TOWNIE(k + 1), x, z, t > KW.worse ? "pained" : "nervous", 50 + k, 1, 1.5, { mirror: k % 2 === 1 }); sweat([x, 1.75, z], T0 + k * 0.13); } }
        crowd(30, () => "pained", 1, 1.5, -4, 14, (x, z) => offStage(x, z) || (x > X - 2.4 && x < X + 4.6 && z < -8.6 && z > -11.8) || (x > X - 2.2 && x < X + 3.2 && z > -9));
        for (let k = 0; k < 4; k++) card("heat", 256, 256, drawHeat, [X - 3 + k * 2.4, 1.4, -13], 2.2, 2.2, { soft: true, op: 0.35 + 0.15 * Math.sin(t * 3 + k) }); }
      else { // the official unrolls the ban; the dancers falter
        const u = smooth(clamp01((t - T0 + 0.1) / 0.6)); person("cou0", COUNCIL(0), X + 3.8, -11.9, t > KW.bans ? "stern" : "neutral", { seed: 160, pose: { l: [0.7, 0.05, true], r: [0.7, 0.05, true] }, headTilt: 0 });
        card("scroll" + q(u, 10), 256, 320, drawScroll(q(u, 10)), [X + 4.55, 1.3, -11.6], 0.5, 0.62);
        for (let k = 0; k < 4; k++) dancer("hot" + k, TOWNIE(k + 1), X + 1.4 + k * 0.9, -12.8 - (k % 2) * 0.5, t > KW.music2 ? "dazed" : "pained", 50 + k, t > KW.music2 ? 0.25 : 1, 1.3, { mirror: k % 2 === 1 }); }
    } else if (id === 15) { // wagons up the mountain road
      this.wagons.forEach((w, k) => { const z = w.g.position.z, ph = (t - T0) * 1.4 + k * 0.3;
        horse(Mx + 0.0, z - 3.6, ph, 2.3);
        person("drv" + k, TOWNIE(k * 2), Mx - 0.4, z - 1.4, "neutral", { seed: 200 + k, mode: "sit", y: 0.85, noShadow: true });
        for (let j = 0; j < 3; j++) person("wd" + k + j, TOWNIE(k * 3 + j + 1), Mx + (j - 1) * 0.55, z + 0.4 + (j % 2) * 0.6, j === 1 ? "dazed" : "sad", { seed: 210 + k * 3 + j, mode: "sit", y: 0.85 + Math.abs(Math.sin(t * 5 + j + k)) * 0.03, noShadow: true, mirror: j === 2 }); });
      text("THE SHRINE", [Mx, 9.5, -40], KW.shrine - 0.05, 6, "#ffd860", 1.4);
      motes([Mx, 2, -6], 8, 10, 0.4);
    } else if (id === 16 || id === 17) { // red shoes and prayers at the shrine / slowly, it stops
      const red = t > KW.red - 0.1;
      card("vitus", 256, 420, drawVitus, [Mx + 2.0, 0.85, -39.7], 1.0, 1.65);
      card("glow", 256, 256, WARM, [Mx, 1.6, -39.4], 3.4, 3.4, { soft: true, op: 0.35 });
      for (const lx of [-1.4, 1.4]) card("flame", 128, 128, FLAME, [Mx + lx, 0.62, -39.35], 0.32, 0.32, { soft: true, op: 0.9 + 0.1 * Math.sin(t * 9 + lx) });
      if (id === 16) {
        person("priest", PRIEST, Mx, -38.6, t > KW.prayed - 0.2 ? "smile_closed" : "neutral", { seed: 220, pose: t > KW.prayed - 0.2 ? { l: [0.6, -0.75, true], r: [0.6, -0.75, true] } : { l: [0.3, 0.35, true], r: [0.6, 0.15, true] }, headTilt: 0 });
        for (let k = 0; k < 4; k++) { const [x, z] = [[Mx - 1.7, -36.9], [Mx - 0.7, -36.2], [Mx + 0.9, -36.3], [Mx + 1.9, -37.0]][k];
          const o = k === 1 ? TROFFEA(red) : { ...TOWNIE(k * 3 + 1), boots: red ? "#d8202a" : "#4a2e1a" };
          person("sh" + k, o, x, z, t > KW.prayed ? "relief" : "dazed", { seed: 230 + k, mode: "sit", y: 0.0, mirror: k >= 2 });
          if (red) { card("redshoes", 256, 256, drawRedShoes, [x + (k >= 2 ? -0.32 : 0.32), 0.14, z + 0.3], 0.34, 0.34); sparkle([x, 0.5, z + 0.35], 0.3, KW.red + k * 0.12); } }
        text("RED SHOES", [Mx, 2.6, -38.9], KW.red - 0.1, 1.6, "#ff4a4a", 1.3);
      } else { // she slows... and stops
        const k = 1 - smooth(clamp01((t - KW.slowly) / (KW.stops - KW.slowly)));
        if (t < KW.stops + 0.15) dancer("troffea", TROFFEA(true), Mx, -37.4, "dazed", 1, Math.max(0.25, k), 0.4 + 0.6 * k);
        else person("troffea", TROFFEA(true), Mx, -37.4, "relief", { seed: 1, headTilt: -4, blink: t > KW.stops + 0.6 && t < KW.stops + 1.4 });
        person("priest", PRIEST, Mx - 1.3, -38.5, "smile_closed", { seed: 220, pose: { l: [0.6, -0.75, true], r: [0.6, -0.75, true] }, headTilt: 0 });
        motes([Mx, 1.6, -37], 4, 12, 0.6); beams([[Mx + 2.4, 3.2, -37.6], [Mx + 1.8, 3.0, -37.9]], 5.5, 1.1, 0.8, 0.45); }
    } else if (id === 18) { // no one knows why: the empty square at dusk, one worn shoe
      card("shoe", 256, 256, drawShoeWorn, [X + 0.1, 0.13, -1.6], 0.42, 0.42, { yaw: true });
      for (let k = 0; k < 6; k++) { const u = ((t * 0.3 + hh(k, 111)) % 1); card("dust", 256, 256, DUST, [X - 4 + u * 8, 0.3, -6 - k * 2], 1.6, 1.0, { soft: true, op: 0.25 * Math.sin(u * Math.PI) }); }
      card("moon", 256, 256, drawMoon, [X + 8, 18, -60], 6, 6, { soft: true, op: 0.9 }); for (let k = 0; k < 18; k++) card("star", 64, 64, drawStar, [X + (hh(k, 91) - 0.5) * 70, 14 + hh(k, 92) * 22, -65], 1.0, 1.0, { soft: true, op: 0.5 + 0.4 * Math.sin(t * 3 + k) });
      text("WHY?", [X, 2.2, -8], KW.why - 0.1, 3.0, "#ffd860", 1.4);
    } else if (id === 19) { // the theories: panic after famine and disease... or moldy bread
      person("sch0", SCHOLAR(0), X - 1.05, -6.3, t > KW.moldy ? "shock" : "stern", { seed: 240, pose: t > KW.panic && t < KW.moldy ? { r: [0.5, -0.6, true] } : undefined, headTilt: 0 });
      person("sch1", SCHOLAR(1), X + 0.55, -6.7, t > KW.moldy ? "grin" : "nervous", { seed: 241, mirror: true, pose: t > KW.moldy - 0.2 ? { l: [0.5, -0.65, true] } : undefined });
      for (const lx of [X - 2.6, X + 2.4]) card("flame", 128, 128, FLAME, [lx, 1.6, -7.4], 0.5, 0.5, { soft: true, op: 0.9 });
      text("PANIC?", [X - 0.3, 3.1, -7.2], KW.panic - 0.1, 1.6, "#ffffff", KW.famine - KW.panic + 0.1);
      if (t > KW.famine - 0.1 && t < KW.moldy - 0.15) { card("bowl", 256, 256, drawBowl, [X - 1.0, 2.75, -7.0], 0.8, 0.8); text("FAMINE", [X - 1.0, 3.35, -7.1], KW.famine - 0.1, 1.2, "#ffd860", 1.8); }
      if (t > KW.disease - 0.1 && t < KW.moldy - 0.15) text("DISEASE", [X + 0.6, 3.35, -7.1], KW.disease - 0.1, 1.2, "#ff8a6a", 1.6);
      if (t > KW.moldy - 0.15) { const m = smooth(clamp01((t - KW.moldy) / 0.6)); card("bread" + q(m, 8), 256, 256, drawBread(q(m, 8)), [X - 0.3, 2.65, -7.0], 0.95, 0.95); text("MOLDY BREAD?", [X - 0.3, 3.3, -7.1], KW.bread - 0.1, 1.5, "#9ad860", 1.6); sparkle([X + 0.1, 2.9, -6.9], 0.3, KW.bread); }
      card("moon", 256, 256, drawMoon, [X + 8, 18, -60], 6, 6, { soft: true, op: 0.9 });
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
    void SCENES; void lerp;
    return focus;
  }
}

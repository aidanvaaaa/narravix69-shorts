// "The Man Who Sold the Eiffel Tower (Twice)": real photographed places (grounded 360 backdrops) + hero props the
// cast touches (desk, meeting table, suitcase of cash, a giant fishing hook) + the bean-head cast.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, fxPuff, Expr, Outfit, HANDS } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawSweat, drawHeart } from "../lamp/ltoon";
import { Assets, surf, prop } from "../germs/gassets";
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, TOWER, LOBBY, SUITE, HOME, HALL, STREET, STATION, POLICE, ease, clamp01, lerp } from "./estory";
import { LUSTIG, POISSON, WIFE, OFFICIAL, CITIZEN, POLICE as COP, monocle, paperTower, stamp, letters, envelope, cashFan, clipboard, blush, sparkleEyes } from "./eparts";
import { notepad, kepiBadge } from "../mona/mparts";

const L = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; back?: boolean };

const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,250,0.9)"); gr.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const SOFT_SHADOW = () => ctex("mona_softsh", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, "rgba(20,12,8,0.7)"); gr.addColorStop(0.6, "rgba(20,12,8,0.45)"); gr.addColorStop(1, "rgba(20,12,8,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export class EWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private suitcase: THREE.Group; private hook: THREE.Group; private hookLine: THREE.Mesh;
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; mm.fog = false; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.34, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);

    const b = new Batch();
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const P = (n: Parameters<typeof prop>[1], x: number, y: number, z: number, o: Parameters<typeof prop>[5] = {}) => { const g = prop(A, n, x, y, z, o); R.add(g); return g; };
    const gold = surf(A, "laminate_floor_02", 0, "#ffc94a", { nor: 1.6 }), goldD = surf(A, "laminate_floor_02", 0, "#d99a2a", { nor: 1.6 }), metal = lam("mn_metal", () => ({ color: "#8a8e96" }));
    const leather = surf(A, "laminate_floor_02", 0, "#b0743e", { nor: 0.8 }), wood = surf(A, "dark_paneled_wood", 0, "#c9a07a");
    void gold; void goldD;
    const paper = lam("ef_paper", () => ({ color: "#fbf6e6" }));
    // ---- the hotel lobby: an armchair, a palm, a little table ----
    { const [X] = LOBBY; P("ArmChair_01", X - 1.25, 0, -2.3, { h: 0.95, ry: 0.5 }); P("potted_plant_02", X + 1.3, 0, -2.4, { h: 1.4 }); P("side_table_01", X - 0.55, 0, -2.5, { h: 0.6 }); }
    // ---- the suite: the forging desk + the meeting table ----
    { const [X] = SUITE;
      P("drawer_cabinet", X + 2.4, 0, -2.75, { h: 0.82, ry: 0 }); box(paper, X + 2.05, 0.82, -2.75, X + 2.4, 0.86, -2.5); box(paper, X + 2.5, 0.82, -2.7, X + 2.78, 0.84, -2.48);
      P("dining_table", X, 0, -1.55, { h: 0.78, ry: Math.PI / 2 }); P("ArmChair_01", X, 0, -2.85, { h: 1.05, ry: 0 });
      P("Chandelier_01", X, 2.35, -1.55, { h: 0.9, shadow: false }); P("tea_set_01", X - 0.2, 0.78, -1.3, { h: 0.14, ry: 0.4 });
      for (const [x, z] of [[-0.3, -1.9], [0.25, -1.2], [-0.15, -0.9]] as [number, number][]) box(paper, X + x - 0.11, 0.78, z - 0.15, X + x + 0.11, 0.785, z + 0.15); }
    // ---- the Poissons' parlour ----
    { const [X] = HOME; P("sofa_02", X + 1.2, 0, -2.4, { h: 0.85, ry: -0.3 }); P("side_table_01", X - 1.0, 0, -2.2, { h: 0.6 }); P("tea_set_01", X - 1.0, 0.6, -2.2, { h: 0.12 }); }
    // ---- police headquarters: a desk with files ----
    { const [X] = POLICE; P("metal_office_desk", X + 0.15, 0, -2.6, { h: 0.78 }); box(paper, X - 0.2, 0.78, -2.6, X + 0.1, 0.86, -2.4); P("book_encyclopedia_set_01", X + 0.55, 0.78, -2.65, { h: 0.22 }); }
    // ---- the suitcase stuffed with cash (moves with Lustig at the station) ----
    { this.suitcase = new THREE.Group(); R.add(this.suitcase);
      const body = new THREE.Mesh(boxGeo(V(-0.32, 0, -0.1), V(0.32, 0.42, 0.1)), leather); body.castShadow = true; this.suitcase.add(body);
      for (const sx of [-0.18, 0.18]) { const s2 = new THREE.Mesh(boxGeo(V(sx - 0.02, -0.002, -0.105), V(sx + 0.02, 0.422, 0.105)), lam("ef_strap", () => ({ color: "#3a2414" }))); this.suitcase.add(s2); }
      const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 16, Math.PI), lam("ef_handle", () => ({ color: "#2a1a10" }))); hd.position.y = 0.42; this.suitcase.add(hd);
      const bill = lam("ef_bill", () => ({ color: "#9cc98a", side: THREE.DoubleSide }));
      for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.07), bill); m.position.set(-0.26 + k * 0.065, 0.2 + (k % 3) * 0.06, 0.11 + (k % 2) * 0.01); m.rotation.z = (k % 2 ? 1 : -1) * (0.3 + (k % 4) * 0.15); this.suitcase.add(m); }
      for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.07), bill); m.position.set(-0.2 + k * 0.1, 0.43, (k % 2 ? 0.03 : -0.03)); m.rotation.set(-1.2, 0, (k - 2) * 0.4); this.suitcase.add(m); } }
    // ---- the fishing hook that lands the fish (final gag) ----
    { this.hook = new THREE.Group(); R.add(this.hook);
      const steel = lam("ef_steel", () => ({ color: "#c9ccd2" }));
      const bend = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 24, Math.PI * 1.25), steel); bend.rotation.z = Math.PI * 0.9; bend.position.y = 0.0; this.hook.add(bend);
      const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), steel); shank.position.set(0.11, 0.2, 0); this.hook.add(shank);
      const barb = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 10), steel); barb.position.set(-0.1, 0.04, 0); barb.rotation.z = 0.4; this.hook.add(barb);
      const eye = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16), steel); eye.position.set(0.11, 0.44, 0); this.hook.add(eye);
      this.hookLine = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), lam("ef_line", () => ({ color: "#e8e8e8" }))); R.add(this.hookLine);
      this.hook.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); }
    b.build(R);
    R.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material instanceof THREE.ShadowMaterial) && !(m.material as THREE.MeshBasicMaterial).transparent) { m.receiveShadow = true; } });
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.3, c.pos[1] + sh * 0.2, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // ---- the real room for this shot, oriented so the chosen part of the photo sits behind the action ----
    { const [bn, u0, tint] = SHOT_BD[id]; const c0 = camAt(s.a), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang; (m.material as THREE.MeshBasicMaterial).color.set(tint ?? "#ffffff"); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    // ---- light: warm key from the windows, soft cool shade (night closet = dim and blue) ----
    const night = false;
    const sunDir = V(-0.55, 0.62, 0.56).normalize();
    this.hemi.intensity = night ? 0.25 : 0.55; this.hemi.color.set("#ffeedd"); this.hemi.groundColor.set("#8a80b0"); this.sun.color.set(night ? "#b8c4ff" : "#ffd9a8"); this.sun.intensity = night ? 0.9 : 2.3;
    this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -7; scam.right = 7; scam.top = 7; scam.bottom = -7; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(1.55, 1.42, 1.26); TONE.uShadeCol.value.set(0.52, 0.47, 0.62); TONE.uShadeLift.value.set(0.03, 0.03, 0.06);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.05;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    scene.fog = null; scene.background = new THREE.Color("#1a1a20");
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- cast helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.7 + opt.seed * 1.3) * 3.5;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}|${opt.back ? 1 : 0}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.2 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
        if (opt.back) backOfHead(p, o);
        if (!opt.side) opt.over?.(p); // overlays are drawn for the front view only
      };
      const sway = Math.sin(t * 1.25 + opt.seed * 2.1) * 0.012 + (opt.lean ?? 0);
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: sway });
    };
    const backOfHead = (p: Pen, o: Outfit) => { const g = p.g; g.save(); g.fillStyle = o.hair ?? ["#a0683a", "#d9b06a", "#b5562e", "#7a5232"][Math.abs((o.jacket.charCodeAt(2) + o.jacket.charCodeAt(4)) % 4)]; g.strokeStyle = "#1c1c22"; g.lineWidth = 10; g.beginPath(); g.arc(300, 309, 114, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(265, 255, 50, 30, -0.5, 0, 7); g.fill(); g.restore(); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 2; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 2 }); };
    const sweat = (p: V3, t0 = 0) => { if (t < t0) return; const u = ((t - t0) * 1.4) % 1; fxc.push({ key: "sweat", cw: 128, ch: 128, draw: drawSweat, at: [p[0], p[1] - u * 0.12, p[2]], w: 0.13, h: 0.13 }); };
    const heart = (p: V3, t0: number) => { const u = t - t0; if (u < 0) return; fxc.push({ key: "heart", cw: 128, ch: 128, draw: drawHeart, at: [p[0], p[1] + (u % 1.2) * 0.25, p[2]], w: 0.18, h: 0.18 }); };
    const puff = (p: V3, size: number, t0: number) => { const u = (t - t0) / 0.6; if (u > 0 && u < 1) fxc.push({ key: "puff" + q(u, 12), cw: 256, ch: 256, draw: (pp) => fxPuff(pp, u), at: [p[0], p[1] - u * 0.15, p[2]], w: size * (0.5 + u), h: size * (0.5 + u), soft: true }); };
    const flash = (p: V3, size: number) => fxc.push({ key: "flash", cw: 128, ch: 128, draw: FLASH, at: p, w: size, h: size, soft: true });
    const hop = (t0: number, h = 0.12) => { const u = (t - t0) / 0.42; if (u < -0.25 || u > 1) return 0; return u < 0 ? -0.03 * Math.sin(((u + 0.25) / 0.25) * Math.PI) : h * Math.sin(u * Math.PI) * (1 - u * 0.3); };
    const recoil = (t0: number, a = 0.12) => { const u = (t - t0) / 0.6; if (u < 0) return 0; return u > 1 ? a * 0.35 : a * Math.sin(u * Math.PI * 0.5) * (1 - 0.65 * Math.max(0, u - 0.5) * 2); };
    const osc = (sp: number, ph = 0) => (Math.sin(t * sp + ph) + 1) / 2;
    const mixP = (a: [number, number, boolean?], b: [number, number, boolean?], k: number): [number, number, boolean?] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < 0.5 ? a[2] : b[2]];
    const HANDS_UP: Pz = { l: [1.75, -0.8], r: [1.75, -0.8] }, HORROR: Pz = { l: [0.35, -0.55, true], r: [0.35, -0.55, true] }, CROSSED: Pz = { l: [-0.35, 0.62, true], r: [-0.35, 0.66, true] };
    const HIPS: Pz = { l: [1.3, 0.9, true], r: [1.3, 0.9, true] }, SHRUG: Pz = { l: [1.5, 0.05], r: [1.5, 0.05] }, CAMERA: Pz = { l: [0.3, -0.5, true], r: [0.45, -0.52, true] };
    const talking = () => QUOTES.some(([a, b2]) => t >= a && t <= b2) && MOUTH[Math.min(MOUTH.length - 1, f)] === "1";
    const inQuote = () => QUOTES.some(([a, b2]) => t >= a - 0.05 && t <= b2 + 0.1);
    /** walk from a to b across [t0, t1] (side view while moving) */
    const walkX = (x0: number, x1: number, t0: number, t1: number) => lerp(x0, x1, clamp01((t - t0) / (t1 - t0)));
    const T0 = s.t0;
    // ---- props per shot ----
    this.suitcase.visible = id === 15; this.hook.visible = false; this.hookLine.visible = false;
    const shake = (t0: number) => (t > t0 ? Math.sin(t * 22) * 0.06 : 0);
    const LO = (p: Pen) => monocle(p);
    const HS = (k: number): [number, number, boolean?] => [1.15, 0.22 + k, true];   // a handshake hand

    if (id === 1) { // HOOK: whip down to a man selling the Eiffel Tower (deal done, papers + cash change hands)
      person("lus", LUSTIG, TOWER[0] - 0.45, -1.9, "grin", { seed: 1, over: (p) => { LO(p); letters(p); }, overKey: "ml", pose: { r: HS(shake(0.5)), l: [0.4, 0.4] }, headTilt: 6 });
      person("poi", POISSON, TOWER[0] + 0.45, -1.9, "laugh", { seed: 2, over: (p) => { sparkleEyes(p); envelope(p, "r"); }, overKey: "se", pose: { l: HS(shake(0.5)), r: [0.6, 0.3] }, hop: Math.max(0, Math.sin(t * 9)) * 0.03 });
    } else if (id === 2) { // ...then he sold it again (another buyer; a wink to us)
      const wink = t > at("again") - 0.1;
      person("lus", LUSTIG, TOWER[0] - 0.45, -1.9, wink ? "grin" : "smile", { seed: 1, over: LO, overKey: "m", pose: { r: HS(shake(T0 + 0.2)), l: [0.4, 0.7, true] }, headTilt: wink ? 12 : 4, blink: wink && t < at("again") + 0.35 });
      person("b2", CITIZEN(5), TOWER[0] + 0.45, -1.9, "smile", { seed: 60, pose: { l: HS(shake(T0 + 0.2)), r: [1.3, 0.9, true] } });
    } else if (id === 3) { // his name was Victor Lustig (adjusts the monocle, tips the hat)
      person("lus", LUSTIG, LOBBY[0], -1.6, "grin", { seed: 1, over: LO, overKey: "m", pose: t > at("lustig") ? { r: [1.6, -0.75], l: [1.3, 0.9, true] } : { r: [0.55, -0.55, true], l: [1.3, 0.9, true] }, headTilt: 5, hop: hop(at("lustig"), 0.04) });
    } else if (id === 4) { // reading the paper: the tower is rusting... costing Paris a fortune
      const idea = t > at("fortune");
      person("lus", LUSTIG, LOBBY[0] - 0.1, -1.8, idea ? "grin" : t > at("rusting") ? "shock" : "stern", { seed: 1, over: (p) => { LO(p); paperTower(p); }, overKey: "mp", pose: { r: [0.75, 0.5], l: [0.75, 0.5] }, headTilt: idea ? 8 : 0, hop: hop(at("rusting"), 0.05) });
      if (idea) sparkle([LOBBY[0] + 0.15, 1.95, -1.7], 0.3, at("fortune"));
    } else if (id === 5) { // fake letters (stamp! stamp!) ... then the fancy suite, arms wide
      if (t < KW.rented - 0.1) person("lus", LUSTIG, SUITE[0] + 2.4, -3.15, "grin", { seed: 1, over: (p) => { LO(p); stamp(p); letters(p); }, overKey: "msl", pose: { r: mixP([1.0, 0.25], [1.0, 0.45], (Math.sin(t * 14) + 1) / 2), l: [0.6, 0.45] }, headTilt: Math.sin(t * 7) * 4 });
      else person("lus", LUSTIG, SUITE[0], -1.95, "laugh", { seed: 1, over: LO, overKey: "m", pose: HANDS_UP, hop: hop(KW.rented, 0.08), headTilt: Math.sin(t * 3) * 6 });
    } else if (id === 6 || id === 7) { // the secret meeting: Lustig at the head of the table, six dealers around it
      const qq = inQuote(), gasp = id === 7 && t > at("tell") - 0.1;
      person("lus", LUSTIG, SUITE[0], -2.5, qq ? (talking() ? "grin" : "smile") : "smile", { seed: 1, over: LO, overKey: "m", lean: id === 7 ? 0.05 : 0,
        pose: t > at("tell") - 0.2 ? { r: [0.15, -0.62, true], l: [0.9, 0.3] } : qq ? { r: mixP([1.2, -0.2], [1.1, 0.1], osc(6)), l: [0.9, 0.35] } : { r: [0.9, 0.35], l: [0.9, 0.35] }, headTilt: qq ? Math.sin(t * 4) * 5 : 3 });
      const D: [number, number, number][] = [[-0.92, -2.1, 0], [-0.98, -1.45, 1], [-1.02, -0.8, 2], [0.92, -2.1, 3], [0.97, -1.55, 4]];
      for (const [x, z, k] of D) person("dl" + k, CITIZEN(k + 1), SUITE[0] + x, z, gasp ? "shock" : id === 6 && t < at("secret") ? "neutral" : "nervous", { seed: 50 + k, pose: gasp ? HORROR : undefined, hop: gasp ? hop(at("tell") + k * 0.05, 0.06) : 0, headTilt: (hh(k) - 0.5) * 14 });
      person("poi", POISSON, SUITE[0] + 1.0, -0.95, gasp ? "laugh" : "smile", { seed: 2, over: gasp ? sparkleEyes : undefined, overKey: gasp ? "se" : "", pose: gasp ? { l: [0.4, 0.62, true], r: [0.4, 0.66, true] } : undefined });
      if (id === 6) for (let k = 0; k < 2; k++) { const u = clamp01((t - T0 - k * 0.4) / 1.4); if (u < 1) person("arr" + k, CITIZEN(7 + k), lerp(SUITE[0] + 2.6, SUITE[0] + 1.4, u), -0.2 - k * 0.5, "neutral", { seed: 58 + k, side: true, mode: "march", mirror: true, phase: (t * 1.3) % 1 }); }
    } else if (id === 8) { // André Poisson wanted it badly
      person("poi", POISSON, SUITE[0] + 1.0, -0.95, t > at("badly") ? "laugh" : "grin", { seed: 2, over: sparkleEyes, overKey: "se", pose: { l: mixP([0.35, 0.6, true], [0.45, 0.55, true], osc(14)), r: mixP([0.45, 0.55, true], [0.35, 0.6, true], osc(14)) }, hop: Math.max(0, Math.sin(t * 8)) * 0.03 });
      sparkle([SUITE[0] + 1.2, 1.85, -1.05], 0.25, at("poisson"));
    } else if (id === 9) { // his wife wasn't buying it: "A secret government sale? In a hotel room? Sure."
      const qq = inQuote(), sure = t > at("sure") - 0.1;
      person("wife", WIFE, HOME[0] - 0.25, -1.6, sure ? "smile" : qq ? (talking() ? "laugh" : "stern") : "stern", { seed: 3, pose: CROSSED, headTilt: sure ? -12 : qq ? Math.sin(t * 5) * 4 : -4, blink: sure && t < at("sure") + 0.5, hop: hop(at("sure"), 0.04) });
      person("poi", POISSON, HOME[0] + 0.7, -2.0, "nervous", { seed: 2, pose: { l: [0.3, 0.75, true], r: [0.3, 0.75, true] }, headTilt: -8 });
      if (sure) sweat([HOME[0] + 0.92, 1.72, -1.9], at("sure"));
    } else if (id === 10) { // so Lustig did something genius
      person("lus", LUSTIG, HALL[0] - 0.45, -1.9, "grin", { seed: 1, over: LO, overKey: "m", pose: { l: mixP([0.3, 0.55, true], [0.4, 0.5, true], osc(12)), r: mixP([0.4, 0.5, true], [0.3, 0.55, true], osc(12)) }, headTilt: 10 });
      sparkle([HALL[0] - 0.15, 1.9, -1.8], 0.28, at("genius"));
    } else if (id === 11) { // he leaned in... and quietly asked for a bribe
      const br = t > at("bribe") - 0.05;
      person("lus", LUSTIG, HALL[0] - 0.3, -1.9, "smile", { seed: 1, over: LO, overKey: "m", lean: t > at("leaned") ? -0.12 : 0, pose: t > at("quietly") - 0.1 ? { r: [0.2, -0.5, true], l: [0.9, 0.4] } : CROSSED, headTilt: -10 });
      person("poi", POISSON, HALL[0] + 0.5, -1.9, br ? "shock" : "neutral", { seed: 2, hop: hop(at("bribe"), 0.08), lean: br ? recoil(at("bribe"), 0.1) : 0 });
    } else if (id === 12) { // officials took bribes (behind their backs)... but a con man would never ask
      if (t < KW.con - 0.12) {
        const give = t > at("knew"), took = t > at("took");
        person("o1", OFFICIAL(0), STREET[0] - 0.45, -2.0, took ? "grin" : "stern", { seed: 61, over: took ? (p) => envelope(p, "l") : undefined, overKey: took ? "env" : "", pose: took ? { l: [0.5, 0.55, true] } : { l: [1.1, 0.3] }, headTilt: took ? 8 : -4 });
        person("c1", CITIZEN(3), STREET[0] + 0.45, -2.0, "nervous", { seed: 62, over: !took ? (p) => envelope(p, "r") : undefined, overKey: !took ? "env" : "", pose: give && !took ? { r: [1.1, 0.25] } : undefined });
        person("o2", OFFICIAL(1), STREET[0] - 1.4, -3.0, "whistle", { seed: 63, over: (p) => envelope(p, "r"), overKey: "env", pose: { r: [-0.2, 0.75, true] }, headTilt: Math.sin(t * 2) * 5 });
      } else person("lus", LUSTIG, STREET[0] + 2.4, -1.6, "smile", { seed: 1, over: LO, overKey: "m", pose: { r: mixP([1.4, -0.65], [1.25, -0.7], osc(16)), l: [1.3, 0.9, true] }, headTilt: Math.sin(t * 10) * 8 });
    } else if (id === 13) { // so the bribe made it look real
      const handed = t > at("real") - 0.2;
      person("poi", POISSON, HALL[0] + 0.42, -1.9, "relief", { seed: 2, over: !handed ? (p) => envelope(p, "l") : undefined, overKey: !handed ? "env" : "", pose: !handed ? { l: [1.15, 0.25] } : HIPS, headTilt: Math.sin(t * 6) * 6 });
      person("lus", LUSTIG, HALL[0] - 0.42, -1.9, handed ? "grin" : "smile", { seed: 1, over: handed ? (p) => { LO(p); envelope(p, "r"); } : LO, overKey: handed ? "me" : "m", pose: handed ? { r: [0.5, 0.5, true] } : { r: [1.0, 0.3] } });
    } else if (id === 14) { // Poisson paid for the tower, paid the bribe
      const p2 = t > at("paid2") - 0.1;
      person("poi", POISSON, SUITE[0] + 0.45, -0.75, "smile", { seed: 2, over: (p) => { if (p2) cashFan(p); else envelope(p, "l"); }, overKey: p2 ? "cash" : "env", pose: p2 ? { r: [1.15, 0.2] } : { l: [1.15, 0.2] } });
      person("lus", LUSTIG, SUITE[0] - 0.45, -0.8, "grin", { seed: 1, over: LO, overKey: "m", pose: { r: [1.1, 0.25], l: [0.4, 0.7, true] }, headTilt: 6 });
    } else if (id === 15) { // a train to Vienna with a suitcase full of cash
      const stop = at("suitcase"), u = clamp01((t - T0) / (stop - T0)), x = lerp(STATION[0] + 0.9, STATION[0] - 0.45, u), walking = u < 1;
      person("lus", LUSTIG, x, -2.0, walking ? "whistle" : "grin", { seed: 1, side: walking, mode: walking ? "march" : "stand", mirror: true, phase: (t * 1.3) % 1, over: LO, overKey: "m", pose: walking ? undefined : { r: [1.6, -0.75], l: [1.2, 0.35] }, hop: hop(at("cash"), 0.06) });
      this.suitcase.position.set(x + (walking ? -0.05 : 0.42), 0.02 + (walking ? Math.abs(Math.sin(t * 8)) * 0.03 : 0), -1.85); this.suitcase.rotation.set(0, walking ? Math.PI / 2 : 0.2, walking ? Math.sin(t * 8) * 0.06 : 0);
      if (t > at("cash")) sparkle([x + 0.45, 0.7, -1.75], 0.3, at("cash"));
    } else if (id === 16) { // so embarrassed he never told the police
      const pol = t > at("never2") - 0.2;
      person("poi", POISSON, TOWER[0], -1.8, pol ? "whistle" : "pained", { seed: 2, over: (p) => { blush(p); if (pol) clipboard(p); }, overKey: pol ? "bc" : "b", pose: pol ? { l: [0.5, 0.55, true], r: [0.3, 0.75, true] } : HORROR, headTilt: pol ? Math.sin(t * 3) * 6 : -6 });
      if (pol) person("cop", COP(0), lerp(TOWER[0] - 2.2, TOWER[0] + 2.4, clamp01((t - at("never2") + 0.2) / 2.2)), -3.0, "neutral", { seed: 30, side: true, mode: "march", phase: (t * 1.1) % 1 });
      sweat([TOWER[0] + 0.22, 1.72, -1.7], T0 + 0.3);
    } else if (id === 17) { // months later: back in Paris, sold it again
      const u = clamp01((t - T0) / (at("came") - T0 + 0.6)), walking = u < 1;
      person("lus", LUSTIG, lerp(TOWER[0] - 2.0, TOWER[0] - 0.45, u), -1.9, walking ? "whistle" : "grin", { seed: 1, side: walking, mode: walking ? "march" : "stand", phase: (t * 1.3) % 1, over: LO, overKey: "m", pose: walking ? undefined : { r: HS(shake(at("sold2"))), l: [0.4, 0.7, true] } });
      person("b3", CITIZEN(9), TOWER[0] + 0.45, -1.9, t > at("sold2") ? "laugh" : "smile", { seed: 64, over: (p) => envelope(p, "r"), overKey: "env", pose: { l: HS(walking ? 0 : shake(at("sold2"))), r: [0.7, 0.3] } });
    } else if (id === 18) { // the buyer went straight to the police
      person("b3", CITIZEN(9), POLICE[0] - 0.45, -1.8, "pained", { seed: 64, pose: { r: mixP([2.1, 0.1], [2.2, 0.25], osc(10)), l: [1.3, 0.9, true] }, hop: Math.max(0, Math.sin(t * 9)) * 0.05 + hop(at("straight"), 0.1) });
      person("cop", COP(1), POLICE[0] + 0.5, -1.95, "shock", { seed: 31, over: (p) => { kepiBadge(p); notepad(p); }, overKey: "kn", pose: { l: [0.7, 0.3], r: [0.6, 0.45, true] }, hop: hop(at("police2"), 0.06) });
    } else if (id === 19) { // ...but Lustig was already gone (an empty suite; a puff where he stood)
      puff([SUITE[0], 1.4, -2.5], 1.2, T0 + 0.05); puff([SUITE[0] + 0.1, 0.9, -2.45], 0.8, T0 + 0.18);
      const burst = clamp01((t - T0) / 0.5);
      person("c1", COP(2), lerp(SUITE[0] - 1.6, SUITE[0] - 0.6, burst), -1.0, t > at("gone") ? "shock" : "stern", { seed: 32, side: burst < 1, mode: burst < 1 ? "march" : "stand", phase: (t * 2) % 1, over: kepiBadge, overKey: "k", pose: burst >= 1 ? SHRUG : undefined, hop: hop(at("gone"), 0.06) });
      person("c2", COP(3), lerp(SUITE[0] + 1.7, SUITE[0] + 0.65, burst), -1.1, "nervous", { seed: 33, side: burst < 1, mode: burst < 1 ? "march" : "stand", mirror: true, phase: (t * 2) % 1, over: kepiBadge, overKey: "k", headTilt: Math.sin(t * 4) * 10 });
    } else if (id === 20) { // his wife was right the whole time
      person("wife", WIFE, HOME[0] - 0.25, -1.6, "grin", { seed: 3, pose: CROSSED, headTilt: -10 + Math.sin(t * 2) * 3, y: Math.abs(Math.sin(t * 7)) * 0.015 });
      person("poi", POISSON, HOME[0] + 0.7, -2.0, "pained", { seed: 2, over: blush, overKey: "b", pose: { l: [0.3, 0.75, true], r: [0.3, 0.75, true] }, headTilt: -14 });
    } else if (id === 21) { // "Poisson" means fish... and he took the bait
      const fish = t > at("fish") - 0.3, yank = ease(t, at("took2") + 0.05, at("took2") + 0.7);
      const py = yank * 5.5, hx = TOWER[0] + 0.05, hz = -1.75;
      person("poi", POISSON, TOWER[0], -1.8, yank > 0 ? "shock" : fish ? "nervous" : "smile", { seed: 2, y: py, pose: yank > 0 ? HANDS_UP : { l: [0.4, 0.7, true], r: [0.4, 0.7, true] }, headTilt: fish && yank === 0 ? 12 : 0, lean: yank > 0 ? Math.sin(t * 14) * 0.08 : 0 });
      if (fish) { const dn = ease(t, at("fish") - 0.3, at("fish") + 0.35), hy = lerp(7.5, 1.12, dn) + py;
        this.hook.visible = true; this.hook.position.set(hx + Math.sin(t * 3) * 0.02 * (1 - yank), hy, hz + 0.12); this.hook.rotation.set(0, 0, Math.sin(t * 2.5) * 0.12 * (1 - yank));
        this.hookLine.visible = true; const top = 12; this.hookLine.position.set(hx + 0.11, (hy + 0.44 + top) / 2, hz + 0.12); this.hookLine.scale.set(1, top - hy - 0.44, 1); }
      if (yank > 0) puff([TOWER[0], 0.15, -1.7], 0.8, at("took2") + 0.05);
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
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
      e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); e2.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    void HANDS;
    return focus;
  }
}

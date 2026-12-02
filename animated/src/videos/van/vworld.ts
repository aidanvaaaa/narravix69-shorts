// "What If You Turned Into Your Mom's Minivan?": real photographed places (driveway, school lot, downtown) + transforming
// 3D vehicle robots, a brick wall that explodes, concrete spray, flying juice boxes / cone / snacks, foam, a cheering crowd.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, fxPuff, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawSweat } from "../lamp/ltoon";
import { Assets } from "../germs/gassets";
import { FPS, KW, V3, shotAt, camAt, shakeAt, MOUTH, SHOT_BD, BD_CFG, DARK, DRIVE, LOT, CITY, POS, clamp01, lerp, smooth } from "./vstory";
import { YOU, FRIEND, BULLY, MOM, CROWD, mug } from "./vparts";
import { Bot, Face } from "./vbots";

const L = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };

const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,250,230,0.9)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const FIRE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,210,1)"); gr.addColorStop(0.3, "rgba(255,190,60,0.95)"); gr.addColorStop(0.65, "rgba(230,90,20,0.7)"); gr.addColorStop(1, "rgba(120,30,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const CONC = (p: Pen) => { const g = p.g; g.fillStyle = "#9a968e"; g.strokeStyle = "#3a3832"; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, r = 22 + ((k * 37) % 9); g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(24, 24, 7, 0, 7); g.fill(); };
const FOAM = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(255,255,255,0.95)"; g.strokeStyle = "rgba(160,190,210,0.9)"; g.lineWidth = 4; for (const [x, y, r] of [[30, 34, 18], [46, 28, 14], [20, 22, 12], [40, 44, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } };
const CRUMB = (p: Pen) => { const g = p.g; g.fillStyle = "#e8a83a"; g.strokeStyle = "#5a3a12"; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 30); g.lineTo(28, 8); g.lineTo(54, 22); g.lineTo(40, 54); g.closePath(); g.fill(); g.stroke(); };
const CONF = (c: string) => (p: Pen) => { const g = p.g; g.fillStyle = c; g.fillRect(20, 8, 24, 48); };
const BOOM_TXT = (word: string, col: string) => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); g.rotate(-0.1); g.font = "900 130px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 22; g.strokeStyle = "#1c1c22"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };

export class VWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private van: Bot; private sports: Bot; private truck: Bot; private mixer: Bot;
  private bricks: { m: THREE.Mesh; p: THREE.Vector3; v: THREE.Vector3; r: THREE.Vector3 }[] = [];
  private puddle: THREE.Mesh; private splats: THREE.Mesh[] = []; private items: Record<string, THREE.Object3D[]> = {};
  private carFaces: Map<Bot, THREE.Mesh> = new Map();
  private v = new THREE.Vector3(); private v2 = new THREE.Vector3();

  constructor(A: Assets) {
    void A;
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.4, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    // ---- the four robots ----
    this.van = new Bot("van", "#d9c8a0", 1.0, "kid", "#f0c8a0", "#5a3a22");
    this.sports = new Bot("sports", "#d42a1e", 0.95, "cool", "#c99067", "#1c1410");
    this.truck = new Bot("monster", "#5a2a8a", 1.3, "bully", "#f2c9a6", "#c8a050");
    this.mixer = new Bot("mixer", "#e0702a", 1.75);
    for (const b of [this.van, this.sports, this.truck, this.mixer]) R.add(b.g);
    // your face on the windshield in car mode (Ricks-style: you ARE the minivan)
    for (const [b, y, z, look] of [[this.van, 1.38, 1.12, "kid"], [this.sports, 1.2, 0.98, "cool"], [this.truck, 2.13, 1.12, "bully"]] as [Bot, number, number, string][]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.position.set(0, y, z); m.rotation.x = -0.55; m.renderOrder = 4; b.body.add(m); this.carFaces.set(b, m); void look; }
    // ---- the brick wall the mixer smashes through ----
    { const brick = lam("vw_brick", () => ({ color: "#a8543a" })), brick2 = lam("vw_brick2", () => ({ color: "#8a4430" }));
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const m = new THREE.Mesh(boxGeo(V(-0.4, -0.22, -0.25), V(0.4, 0.22, 0.25)), (r + c) % 3 ? brick : brick2); m.castShadow = true;
        const p = new THREE.Vector3(CITY[0] + POS.wall[0] - 3.6 + c * 0.82 + (r % 2) * 0.41, 0.22 + r * 0.45, POS.wall[2]); m.position.copy(p); R.add(m);
        const dx = p.x - (CITY[0] + POS.wall[0]); this.bricks.push({ m, p, v: new THREE.Vector3(dx * 1.8 + (hh(r, c) - 0.5) * 3, 2 + hh(c, r) * 5, 6 + hh(r * 3, c) * 8), r: new THREE.Vector3(hh(r, c + 9) * 9, hh(c, r + 4) * 9, 0) }); } }
    // ---- wet concrete: a puddle under the monster truck, splats on the street ----
    { const cm = lam("vw_conc", () => ({ color: "#8e8a82" }));
      this.puddle = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 1, 32), cm); this.puddle.position.set(CITY[0] + POS.truckB[0], 0, POS.truckB[2]); this.puddle.receiveShadow = true; R.add(this.puddle);
      for (let k = 0; k < 14; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.35 + hh(k) * 0.4, 14), cm); s.rotation.x = -Math.PI / 2; s.position.set(CITY[0] - 3 + hh(k, 1) * 6.5, 0.012 + k * 0.0005, -2 - hh(k, 2) * 6); s.visible = false; R.add(s); this.splats.push(s); } }
    // ---- everything mom packed: juice boxes, a traffic cone, snack bags, a fire extinguisher ----
    { const mk = (k: string, n: number, f: (i: number) => THREE.Object3D) => { this.items[k] = []; for (let i = 0; i < n; i++) { const o = f(i); o.visible = false; o.traverse((c) => ((c as THREE.Mesh).castShadow = true)); R.add(o); this.items[k].push(o); } };
      mk("juice", 8, (i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(boxGeo(V(-0.11, -0.16, -0.06), V(0.11, 0.16, 0.06)), lam("vw_juice" + (i % 3), () => ({ color: ["#3aa84a", "#e84a3a", "#e8a83a"][i % 3] }))));
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), lam("vw_juiceL", () => ({ map: ctex("vw_juicet", 128, 128, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.fillStyle = "#e84a3a"; c.beginPath(); c.arc(64, 64, 40, 0, 7); c.fill(); c.fillStyle = "#3aa84a"; c.fillRect(60, 10, 8, 26); }) }))); fr.position.z = 0.062; g.add(fr);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), lam("vw_straw", () => ({ color: "#f2f2f2" }))); st.position.set(0.05, 0.22, 0); st.rotation.z = 0.2; g.add(st); g.scale.setScalar(1.6); return g; });
      mk("cone", 1, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 20), lam("vw_cone", () => ({ color: "#ff6a1a" })))); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 20), lam("vw_coneW", () => ({ color: "#f2f2f2" }))); b2.position.y = 0.0; g.add(b2);
        const base = new THREE.Mesh(boxGeo(V(-0.34, -0.42, -0.34), V(0.34, -0.36, 0.34)), lam("vw_coneB", () => ({ color: "#2a2a2a" }))); g.add(base); g.scale.setScalar(1.6); return g; });
      mk("snack", 5, (i) => { const g = new THREE.Group(); const geo = new THREE.SphereGeometry(0.3, 16, 10); geo.scale(1, 1.3, 0.45); g.add(new THREE.Mesh(geo, lam("vw_snack" + (i % 2), () => ({ color: i % 2 ? "#e8c83a" : "#3a6ad8" })))); g.scale.setScalar(1.5); return g; });
      mk("ext", 1, () => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 18), lam("vw_ext", () => ({ color: "#d81e1e" }))); g.add(body);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.12, 12), lam("vw_extT", () => ({ color: "#2a2a2a" }))); top.position.y = 0.33; g.add(top);
        const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), lam("vw_extH", () => ({ color: "#1a1a1a" }))); hose.position.set(0.08, 0.38, 0.12); hose.rotation.x = 1.1; g.add(hose); g.scale.setScalar(1.3); return g; }); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.4, c.pos[1] + sh * 0.3, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.5);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // ---- darkness rolling in over the city ----
    const dk = id === 11 ? smooth((t - (KW.sky - 0.4)) / 0.9) : DARK[id] ?? 0;
    { const [bn, u0, tint] = SHOT_BD[id];
      const c0 = camAt(Math.round((s.a + s.b) / 2)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang;
        const col = (m.material as THREE.MeshBasicMaterial).color; col.set(tint ?? "#ffffff"); col.multiplyScalar(1 - 0.5 * dk); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    const city = id >= 11 && id <= 22, dusk = id <= 10;
    const sunDir = dusk ? V(-0.6, 0.42, 0.5).normalize() : V(-0.45, 0.7, 0.55).normalize();
    this.hemi.intensity = 0.55 * (1 - 0.35 * dk); this.hemi.color.set(dusk ? "#ffe2c4" : "#eef0ff"); this.hemi.groundColor.set("#8a80a0");
    this.sun.color.set(dusk ? "#ffc890" : dk > 0.5 ? "#c8c4e0" : "#fff2e0"); this.sun.intensity = (dusk ? 2.4 : 2.2) * (1 - 0.45 * dk);
    this.sun.position.copy(focus).addScaledVector(sunDir, 50); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -10; scam.right = 10; scam.top = 10; scam.bottom = -10; scam.near = 1; scam.far = 140; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    if (dusk) { TONE.uLitCol.value.set(1.6, 1.36, 1.12); TONE.uShadeCol.value.set(0.52, 0.42, 0.6); }
    else { TONE.uLitCol.value.set(1.5 - 0.35 * dk, 1.44 - 0.35 * dk, 1.32 - 0.25 * dk); TONE.uShadeCol.value.set(0.48 - 0.12 * dk, 0.47 - 0.12 * dk, 0.6 - 0.1 * dk); }
    TONE.uShadeLift.value.set(0.03, 0.03, 0.06); TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.1;
    const ct = dusk ? [1.04, 0.95, 0.88] : [1 - 0.25 * dk, 1 - 0.25 * dk, 1 - 0.15 * dk];
    CHAR.uCharTint.value.set(ct[0], ct[1], ct[2]); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    scene.fog = null; scene.background = new THREE.Color("#101018");
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- cast + fx helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.7 + opt.seed * 1.3) * 3.5;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.2 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
        if (!opt.side) opt.over?.(p);
      };
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.25 + opt.seed * 2.1) * 0.012 + (opt.lean ?? 0)), scale: opt.scale });
    };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 2; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 2 }); };
    const sweat = (p: V3, t0 = 0) => { if (t < t0) return; const u = ((t - t0) * 1.4) % 1; fxc.push({ key: "sweat", cw: 128, ch: 128, draw: drawSweat, at: [p[0], p[1] - u * 0.15, p[2]], w: 0.22, h: 0.22 }); };
    const puff = (p: V3, size: number, t0: number, dur = 0.6) => { const u = (t - t0) / dur; if (u > 0 && u < 1) fxc.push({ key: "puff" + q(u, 12), cw: 256, ch: 256, draw: (pp) => fxPuff(pp, u), at: [p[0], p[1] + u * 0.2, p[2]], w: size * (0.5 + u), h: size * (0.5 + u), soft: true }); };
    const flash = (p: V3, size: number) => fxc.push({ key: "flash", cw: 128, ch: 128, draw: FLASH, at: p, w: size, h: size, soft: true });
    const boom = (p: V3, t0: number, size = 1.6) => { const u = (t - t0) / 0.5; if (u < 0 || u > 1.8) return; if (u < 1) fxc.push({ key: "fire" + q(u, 8), cw: 256, ch: 256, draw: FIRE, at: [p[0], p[1] + u * 0.4, p[2]], w: size * (0.4 + u), h: size * (0.4 + u), soft: true });
      puff([p[0], p[1] + 0.4, p[2]], size * 1.3, t0 + 0.1, 1.3); for (let k = 0; k < 8; k++) { const a = hh(k, t0 * 10) * 6.28, v = u * (0.8 + hh(k, 3)) * size * 0.6; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: [p[0] + Math.cos(a) * v, p[1] + Math.abs(Math.sin(a)) * v * 1.2 - u * u * 0.4, p[2]], w: 0.18, h: 0.18, rot: u * 4 }); } };
    const word = (w: string, col: string, p: V3, t0: number, size = 1.6) => { const u = (t - t0) / 0.7; if (u < 0 || u > 1) return; const k = u < 0.15 ? u / 0.15 : 1; fxc.push({ key: "w_" + w, cw: 512, ch: 256, draw: BOOM_TXT(w, col), at: [p[0], p[1] + u * 0.2, p[2]], w: size * (0.6 + 0.5 * k), h: size * 0.5 * (0.6 + 0.5 * k), rot: -0.05 }); };
    const hop = (t0: number, h = 0.12) => { const u = (t - t0) / 0.42; if (u < -0.25 || u > 1) return 0; return u < 0 ? -0.03 * Math.sin(((u + 0.25) / 0.25) * Math.PI) : h * Math.sin(u * Math.PI) * (1 - u * 0.3); };
    const mouth = () => MOUTH[Math.min(MOUTH.length - 1, f)] === "1";
    const wp = (o: THREE.Object3D): V3 => { o.updateWorldMatrix(true, false); o.getWorldPosition(this.v); return [this.v.x, this.v.y, this.v.z]; };
    const arc = (a: V3, b2: V3, u: number, h: number): V3 => [lerp(a[0], b2[0], u), lerp(a[1], b2[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b2[2], u)];
    const toCam = (x: number, z: number) => Math.atan2(cam.position.x - x, cam.position.z - z);
    const face = (b: Bot, e: Face) => { b.setFace(e); const cf = this.carFaces.get(b); if (cf && b.face) (cf.material as THREE.MeshBasicMaterial).map = (b.face.material as THREE.MeshBasicMaterial).map; };
    const place = (b: Bot, p: V3, yaw: number, u: number, o: Parameters<Bot["pose"]>[1] = {}, y = 0) => { b.g.visible = true; b.g.position.set(p[0], p[1] + y, p[2]); b.g.rotation.y = yaw; b.pose(u, o); const cf = this.carFaces.get(b); if (cf) cf.visible = u < 0.2; };
    for (const b of [this.van, this.sports, this.truck, this.mixer]) b.g.visible = false;
    const CX = CITY[0], LX = LOT[0]; void hop;
    const Cp = (p: V3, dy = 0): V3 => [CX + p[0], p[1] + dy, p[2]];

    // ================= persistent battle state (any frame stands alone) =================
    const statueK = clamp01((t - KW.turned) / 0.5), sinkK = smooth((t - (KW.stuck - 0.2)) / 1.4), mixFreeze = smooth((t - KW.sets) / (KW.solid - KW.sets + 0.2));
    const mixerZ = id < 12 ? POS.wall[2] - 2 : id === 12 ? lerp(POS.wall[2] - 1.5, POS.mixer[2], smooth((t - (KW.smashes - 0.5)) / 1.6)) : POS.mixer[2];
    const mixP: V3 = [CX + POS.mixer[0], 0, mixerZ], mixYaw = -0.62;
    const puddleOn = t > KW.everywhere - 0.2;
    this.puddle.visible = city && puddleOn || id >= 23; this.puddle.scale.set(1, 0.05 + 0.6 * sinkK, 1); this.puddle.position.y = (0.05 + 0.6 * sinkK) / 2;
    this.splats.forEach((sp, k) => { sp.visible = (id >= 13 && id <= 24) && t > KW.spraying + k * 0.09; });
    // the wall
    { const ts = KW.smashes - 0.1; for (const b2 of this.bricks) { const dt = Math.max(0, t - ts); const vis = id >= 11 && id <= 22; b2.m.visible = vis;
        if (!vis) continue; if (t < ts) { b2.m.position.copy(b2.p); b2.m.rotation.set(0, 0, 0); continue; }
        const y = Math.max(0.22, b2.p.y + b2.v.y * dt - 4.9 * dt * dt); b2.m.position.set(b2.p.x + b2.v.x * Math.min(dt, 1.2) * 0.6, y, b2.p.z + b2.v.z * Math.min(dt, 1.2) * 0.6); b2.m.rotation.set(b2.r.x * Math.min(dt, 0.9), b2.r.y * Math.min(dt, 0.9), 0); } }
    for (const k of Object.keys(this.items)) for (const o of this.items[k]) o.visible = false;

    // ================= the shots =================
    if (id === 1) { // slap the van -> FLASH -> sucked into it
      const tS = 0.32, u = clamp01((t - tS) / 0.55);
      place(this.van, [DRIVE[0], 0, -2.4], 0.95, 0); face(this.van, t > tS + 0.6 ? "shock" : "neutral");
      if (u < 1) person("you", YOU, DRIVE[0] - 0.55 + u * 0.4, -1.05 - u * 0.6, t > tS ? "shock" : "neutral", { seed: 5, pose: t > tS - 0.25 ? { r: [1.45, -0.4] } : undefined, scale: 0.92 * (1 - u * 0.95), roll: u * 5 });
      if (t > tS && t < tS + 0.12) flash([DRIVE[0] - 0.2, 1.1, -1.4], 3);
      sparkle([DRIVE[0] - 0.3, 1.3, -1.3], 0.5, tS); sparkle([DRIVE[0] + 0.3, 1.7, -1.6], 0.35, tS + 0.15); puff([DRIVE[0] - 0.2, 0.9, -1.3], 1.0, tS + 0.35);
      this.van.g.position.y = Math.max(0, Math.sin((t - tS) * 30) * 0.03 * clamp01(1 - (t - tS) / 1.2));
      if (t > KW.touched - 0.25) word("ZAP!", "#ffd23a", [DRIVE[0], 2.2, -2.0], KW.touched - 0.25, 1.4);
    } else if (id === 2) { // your face on the windshield, mom waves from the porch
      place(this.van, [DRIVE[0], 0, -2.4], 0.95, 0); face(this.van, t > KW.minivan - 0.2 ? "sad" : "shock");
      person("mom", MOM, DRIVE[0] + 1.75, -4.0, "grin", { seed: 9, over: mug, overKey: "mug", pose: { r: [1.6 + Math.sin(t * 9) * 0.25, -0.8] } });
      if (t > KW.minivan - 0.2) sweat([DRIVE[0] + 0.55, 1.95, -1.7], KW.minivan - 0.2);
    } else if (id === 3) { // everyone else got lucky
      place(this.van, [LX, 0, -3], 0.0, 0); face(this.van, "sad");
      place(this.sports, [LX - 3, 0, -3], 0.7, 0); face(this.sports, "cool"); place(this.truck, [LX + 3.2, 0, -3.5], -0.6, 0); face(this.truck, "smug");
      const tS = KW.lucky - 0.25;
      if (t < tS + 0.5) { person("fr", FRIEND, LX - 2.0, -1.8, "grin", { seed: 11, pose: { l: [1.4, -0.3] }, scale: 0.92 * (t > tS ? 1 - clamp01((t - tS) / 0.5) : 1) }); person("bu", BULLY, LX + 2.1, -2.2, "smile", { seed: 12, mirror: true, pose: { l: [1.4, -0.3] }, scale: 1.0 * (t > tS ? 1 - clamp01((t - tS) / 0.5) : 1) }); }
      if (t > tS && t < tS + 0.12) { flash([LX - 2.3, 1.2, -2], 2.5); flash([LX + 2.4, 1.2, -2.4], 2.5); }
      sparkle([LX - 2.6, 1.5, -2.4], 0.5, tS); sparkle([LX + 2.8, 1.7, -2.8], 0.5, tS + 0.05);
    } else if (id === 4) { // best friend: SPORTS CAR robot
      const u = smooth((t - (KW.sports - 0.25)) / 1.1);
      place(this.sports, [LX - 3, 0, -3], lerp(0.7, toCam(LX - 3, -3), u), u, { flex: smooth((t - KW.car - 0.1) / 0.3) }); face(this.sports, "cool");
      if (u > 0.05 && u < 0.95) for (let k = 0; k < 3; k++) sparkle([LX - 3 + (hh(k, q(t, 8)) - 0.5) * 1.6, 0.8 + hh(k + 3, q(t, 8)) * 2.0, -2.5], 0.35, q(t, 8) - 0.05);
      place(this.van, [LX, 0, -3], 0.0, 0); face(this.van, "shock");
    } else if (id === 5) { // the bully: MONSTER TRUCK robot (stomp)
      const u = smooth((t - (KW.monster - 0.3)) / 1.1);
      place(this.truck, [LX + 3.2, 0, -3.5], lerp(-0.6, toCam(LX + 3.2, -3.5), u), u, { flex: smooth((t - KW.truck - 0.2) / 0.3) }); face(this.truck, u > 0.8 ? "smug" : "angry");
      if (t > KW.truck + 0.1) { puff([LX + 3.2, 0.3, -2.8], 3, KW.truck + 0.1, 0.9); word("STOMP!", "#ff8a2a", [LX + 3.2, 4.4, -3.0], KW.truck + 0.1, 2.0); }
      if (u > 0.05 && u < 0.95) for (let k = 0; k < 3; k++) sparkle([LX + 3.2 + (hh(k, q(t, 8)) - 0.5) * 2, 1 + hh(k + 3, q(t, 8)) * 2.5, -2.8], 0.45, q(t, 8) - 0.05);
      place(this.sports, [LX - 3, 0, -3], toCam(LX - 3, -3), 1, { flex: 1 }); face(this.sports, "cool");
    } else if (id === 6) { // YOU transform (fast orbit, sparks)
      const u = smooth((t - (T0 + 0.05)) / 0.95);
      place(this.van, [LX, 0, -3], lerp(0.0, toCam(LX, -3), u), u); face(this.van, u > 0.7 ? "brave" : "shock");
      for (let k = 0; k < 4; k++) sparkle([LX + (hh(k, q(t, 10)) - 0.5) * 1.6, 0.6 + hh(k + 3, q(t, 10)) * 2.4, -2.4], 0.4, q(t, 10) - 0.05);
      if (t - T0 < 0.1) flash([LX, 1.5, -2.5], 3);
    } else if (id === 7 || id === 8) { // the beige minivan robot: cupholder chest + honor student sticker
      place(this.van, [LX, 0, -3], 0, 1, { armsUp: id === 7 ? 0.25 * smooth((t - T0) / 0.5) : 0 });
      face(this.van, id === 7 ? (t > KW.cup ? "grin" : "brave") : t > KW.student + 0.1 ? "sad" : "neutral");
      if (id === 7 && t > KW.cup) sparkle([LX + 0.2, 2.2, -2.55], 0.25, KW.cup);
      if (id === 8 && t > KW.student + 0.15) sweat([LX + 0.32, 3.25, -2.65], KW.student + 0.15);
    } else if (id === 9 || id === 10) { // the bully laughs so hard he falls over; then taunts from the ground
      const fall = id === 9 ? smooth((t - (KW.falls - 0.15)) / 0.4) : 1;
      place(this.truck, [LX + 3.2, 0, -3.5], toCam(LX + 3.2, -3.5) * 0.6, 1, { armsUp: id === 9 ? 0.15 + 0.1 * Math.sin(t * 20) : 0, point: id === 10 ? 1 : 0, tip: -fall * (id === 10 ? 1.25 : 1.45) });
      face(this.truck, id === 9 ? "laugh" : mouth() ? (t % 0.4 < 0.2 ? "talk" : "laugh") : "smug");
      if (id === 9 && t > KW.over - 0.1) { puff([LX + 1.6, 0.3, -3.5], 3.2, KW.over - 0.1, 1.0); word("THUD!", "#ffd23a", [LX + 2.0, 1.8, -3.0], KW.over - 0.05, 1.8); }
      if (id === 9) { place(this.van, [LX, 0, -3], 0.2, 1); face(this.van, "sad"); }
    } else if (city) { // ---------- downtown ----------
      const vanYaw = id === 19 || id === 20 || id === 22 ? 2.3 : 0.55, door = id === 18 ? 0.12 : id >= 19 && id <= 22 ? smooth((t - (KW.open - 0.35)) / 0.4) : 0;
      const holdK = id >= 21 ? smooth((t - (KW.fire - 0.1)) / 0.3) : 0;
      place(this.van, Cp(POS.van), vanYaw, 1, { door, hold: holdK, armsUp: 0 });
      this.van.head.rotation.x = id === 11 ? -0.45 * dk : 0;
      face(this.van, id === 11 ? "shock" : id <= 15 ? (id === 14 || id === 15 ? "shock" : "brave") : id === 16 ? "brave" : id === 17 ? "smug" : id === 18 ? "grin" : id >= 19 ? "angry" : "brave");
      // sports car: charges in... statue
      const runU = smooth((t - (KW.charges - 0.2)) / (KW.turned - KW.charges + 0.2));
      const sp: V3 = id < 14 ? Cp(POS.sportsA) : [lerp(CX + POS.sportsA[0], CX + POS.sportsB[0], runU), 0, lerp(POS.sportsA[2], POS.sportsB[2], runU)];
      place(this.sports, sp, id < 14 ? 0.45 : 2.0, 1, { run: id >= 14 && statueK < 0.05 ? (t * 2.4) % 1 : id >= 14 ? 0.18 : undefined, lean: id >= 14 ? -0.15 : 0, punch: id >= 14 ? 0.4 : 0 });
      this.sports.setConcrete(id >= 14 ? statueK : 0); this.sports.head.rotation.x = id === 11 ? -0.45 * dk : 0;
      face(this.sports, id === 11 ? "shock" : id >= 14 && statueK > 0.3 ? "shock" : id >= 13 ? "angry" : "cool");
      // monster truck: jumps on him... stuck in wet cement up to his wheels
      const jU = clamp01((t - (KW.jumps - 0.1)) / 0.85), landed = id > 15 || (id === 15 && jU >= 1);
      const tp: V3 = id < 15 ? Cp(POS.truckA) : landed ? Cp(POS.truckB, -0.9 * sinkK) : arc(Cp(POS.truckA), Cp(POS.truckB), jU, 4.2);
      place(this.truck, tp, id < 15 ? 0.6 : landed ? lerp(Math.PI / 2, -0.3, clamp01((t - KW.jumps - 0.9) / 0.4)) : Math.PI / 2, 1, { armsUp: id === 15 && !landed ? 0.9 : landed ? 0.35 + 0.15 * Math.sin(t * 6) * (1 - sinkK) : 0, walk: undefined });
      this.truck.head.rotation.x = id === 11 ? -0.45 * dk : 0;
      face(this.truck, id === 11 ? "shock" : id === 15 && !landed ? "angry" : landed ? (sinkK > 0.5 ? "sad" : "shock") : "smug");
      if (id === 15 && jU >= 1 && t < KW.jumps + 1.6) { puff(Cp(POS.truckB, 0.3), 3.4, KW.jumps + 0.75, 1.0); word("SPLAT!", "#c8c4bc", Cp(POS.truckB, 3.6), KW.jumps + 0.75, 2.0); }
      // the cement mixer
      const freezeK = id >= 22 ? mixFreeze : 0, sprayOn = (id === 13 || id === 14) || (id === 15 && t < KW.stuck);
      if (id >= 12) place(this.mixer, mixP, mixYaw, 1, { walk: id === 12 && t < KW.smashes + 1.3 ? (t * 1.1) % 1 : undefined, point: sprayOn ? 0.9 : id >= 19 ? 0.3 * (1 - freezeK) : 0, drum: freezeK > 0 ? KW.sets * 3 + (1 - freezeK) * (t - KW.sets) * 1.5 : t * 3, lean: id >= 19 && id <= 20 ? -0.08 * Math.abs(Math.sin(t * 14)) : 0 });
      this.mixer.setConcrete(freezeK);
      if (id === 12 && t > KW.smashes - 0.1) { boom(Cp(POS.wall, 2.2), KW.smashes - 0.1, 4.5); boom(Cp([POS.wall[0] - 2, 0, POS.wall[2] + 0.5], 1.0), KW.smashes + 0.15, 3); word("CRASH!", "#ff6a2a", Cp([POS.wall[0], 0, POS.wall[2] + 2], 6.6), KW.smashes, 3.4); }
      if (id === 12 && t > KW.smashes + 0.6) for (let k = 0; k < 3; k++) { const tk = KW.smashes + 0.6 + k * 0.55; if (t > tk) puff([mixP[0] + (k % 2 ? 0.9 : -0.9), 0.3, mixP[2] + 0.6], 2.4, tk, 0.8); }
      // concrete spray from the chute
      if (sprayOn) { const tip = wp(this.mixer.chuteTip); for (let k = 0; k < 14; k++) { const u = ((t * 1.6 + k / 14) % 1); const tgt: V3 = id === 14 && t > KW.turned - 0.3 ? [sp[0], 1.4, sp[2]] : [CX - 2.5 + hh(k, 4) * 5.5, 0.05, -2.4 - hh(k, 7) * 5];
          const p = arc(tip, tgt, u, 1.2); fxc.push({ key: "conc", cw: 64, ch: 64, draw: CONC, at: p, w: 0.36, h: 0.36, rot: u * 6 + k }); } }
      if (id === 14 && t > KW.turned && t < KW.turned + 0.6) { puff([sp[0], 1.6, sp[2] + 0.4], 2.2, KW.turned, 0.6); word("FREEZE!", "#c8c4bc", [sp[0], 3.5, sp[2] + 0.5], KW.turned + 0.05, 1.8); }
      // what mom packed: juice boxes, cone, snacks, extinguisher, foam
      const door0 = wp(this.van.doorR!), chest: V3 = [mixP[0] - 0.4, 3.4, mixP[2] + 0.8], headP: V3 = [mixP[0], 5.4, mixP[2]];
      if (id === 18) { const it = this.items.juice[0]; it.visible = true; const u = smooth((t - (KW.packed - 0.15)) / 0.35); it.position.set(door0[0] + 0.25 + u * 0.35, door0[1] + 0.1 + Math.sin(u * Math.PI) * 0.5, door0[2] + 0.3 + u * 0.3); it.rotation.set(u * 4, u * 3, 0);
        const sn = this.items.snack[0]; sn.visible = true; sn.position.set(door0[0] + 0.2, door0[1] - 0.15, door0[2] + 0.15); }
      if (id === 19 || id === 20) for (let k = 0; k < 8; k++) { const t0 = KW.juice - 0.35 + k * 0.16, u = clamp01((t - t0) / 0.55); if (t < t0) continue; const it = this.items.juice[k];
        if (u < 1) { it.visible = true; it.position.set(...arc(door0, [chest[0] + (hh(k) - 0.5) * 1.2, chest[1] + (hh(k, 2) - 0.5) * 1.2, chest[2]], u, 1.5)); it.rotation.set(u * 9 + k, u * 7, u * 3); }
        else if (t < t0 + 0.7) { puff([chest[0] + (hh(k) - 0.5) * 1.2, chest[1] + (hh(k, 2) - 0.5) * 1.2, chest[2] + 0.3], 1.0, t0 + 0.55, 0.45); if (k % 3 === 0) word("BONK!", "#3aa84a", [chest[0] + 0.6, chest[1] + 1.0, chest[2] + 0.6], t0 + 0.55, 1.3); } }
      if (id >= 20) { const t0 = KW.cone - 0.45, u = clamp01((t - t0) / 0.6); const cone = this.items.cone[0];
        if (t > t0) { cone.visible = true; if (u < 1) { cone.position.set(...arc(door0, [headP[0], headP[1] + 0.9, headP[2]], u, 2.2)); cone.rotation.set(u * 8, 0, u * 4); } else { cone.position.set(headP[0], headP[1] + 0.95, headP[2]); cone.rotation.set(0, 0, 0.12); }
          if (id === 20 && u >= 1 && t < t0 + 1.2) word("DING!", "#ff6a1a", [headP[0] + 0.8, headP[1] + 1.8, headP[2] + 0.6], t0 + 0.6, 1.5); } }
      if (id === 20) for (let k = 0; k < 5; k++) { const t0 = KW.snacks - 0.5 + k * 0.13, u = clamp01((t - t0) / 0.55); if (t < t0) continue; const it = this.items.snack[k];
        if (u < 1) { it.visible = true; it.position.set(...arc(door0, [chest[0] + (hh(k, 5) - 0.5) * 1.6, chest[1] + 0.6 + (hh(k, 6) - 0.5), chest[2]], u, 1.8)); it.rotation.set(u * 6, u * 5, 0); }
        else if (t < t0 + 0.8) { const pp: V3 = [chest[0] + (hh(k, 5) - 0.5) * 1.6, chest[1] + 0.6 + (hh(k, 6) - 0.5), chest[2] + 0.3]; puff(pp, 1.4, t0 + 0.55, 0.5);
          for (let j = 0; j < 6; j++) { const v = (t - t0 - 0.55) * 2.4; const a = hh(j, k) * 6.28; fxc.push({ key: "crumb", cw: 64, ch: 64, draw: CRUMB, at: [pp[0] + Math.cos(a) * v, pp[1] + Math.sin(a) * v - v * v * 0.6, pp[2]], w: 0.18, h: 0.18, rot: v * 5 + j }); } } }
      if (id >= 21) { const ext = this.items.ext[0], hand = wp(this.van.handR); ext.visible = true; ext.position.set(hand[0], hand[1] + 0.25, hand[2]); ext.rotation.set(0.3, vanYaw, 0);
        const foamOn = (id === 21 && t > KW.extinguisher + 0.2) || (id === 22 && t < KW.sets + 0.6); const drumP: V3 = [mixP[0] + 0.6, 4.1, mixP[2] - 1.0];
        if (foamOn) { const nz: V3 = [hand[0] + 0.25, hand[1] + 0.6, hand[2] - 0.25]; for (let k = 0; k < 18; k++) { const u = ((t * 2.0 + k / 18) % 1); const p = arc(nz, [drumP[0] + (hh(k) - 0.5) * 1.4, drumP[1] + (hh(k, 2) - 0.5) * 1.2, drumP[2]], u, 0.6);
            fxc.push({ key: "foam", cw: 64, ch: 64, draw: FOAM, at: p, w: 0.25 + u * 0.55, h: 0.25 + u * 0.55, rot: k, soft: false }); } }
        if (id === 22 && t > KW.clogs) { for (let k = 0; k < 4; k++) puff([drumP[0] + (hh(k) - 0.5) * 1.6, drumP[1] + 0.4, drumP[2] + 0.4], 1.6, KW.clogs + k * 0.25, 0.9); }
        if (id === 22 && t > KW.freezes - 0.1) { boom([mixP[0], 2.5, mixP[2] + 1.2], KW.freezes - 0.1, 3.0); word("FROZEN!", "#c8c4bc", [mixP[0], 6.8, mixP[2] + 1.5], KW.freezes, 3.0); } }
      if (id === 22 && t > KW.solid) { sparkle(Cp([POS.van[0], 0, POS.van[2] + 0.3], 3.3), 0.6, KW.solid); }
      if (id === 13 && t > KW.spraying) word("SPLOOSH!", "#c8c4bc", [CX - 0.5, 3.6, -4], KW.spraying + 0.2, 2.2);
    }
    if (id === 23 || id === 24) { // the city cheers; then the ride home
      const freeze = 1; this.mixer.setConcrete(freeze); this.sports.setConcrete(1);
      place(this.mixer, mixP, mixYaw, 1, { point: 0.3, drum: KW.sets * 3 }); place(this.sports, Cp(POS.sportsB), 2.0, 1, { run: 0.18, lean: -0.15, punch: 0.4 }); face(this.sports, "shock");
      const cone = this.items.cone[0]; cone.visible = true; cone.position.set(mixP[0], 5.4 + 0.95, mixP[2]); cone.rotation.set(0, 0, 0.12);
      place(this.truck, Cp(POS.truckB, -0.9), -0.3, 1, { armsUp: 0.2 }); face(this.truck, "sad");
      if (id === 23) {
        place(this.van, Cp([0, 0, -4]), 0, 1, { armsUp: 0.9 + 0.1 * Math.sin(t * 10), door: 1 }, Math.abs(Math.sin(t * 7)) * 0.12); face(this.van, "laugh");
        const crowd: [number, number][] = [[-1.5, -1.2], [-0.9, -0.6], [-0.3, -1.4], [0.4, -0.7], [1.0, -1.3], [1.6, -0.8], [-1.9, -2.0], [1.9, -1.9], [-0.6, -2.1], [0.8, -2.2]];
        crowd.forEach(([x, z], k) => person("cr" + k, k === 4 ? MOM : CROWD(k), CX + x, z, k % 3 ? "laugh" : "grin", { seed: 200 + k, mirror: k % 2 === 1, pose: { l: [1.75, -0.8], r: [1.75, -0.8] }, hop: Math.abs(Math.sin(t * 8 + k)) * 0.14, scale: k === 4 ? 1 : 0.95 }));
        const cols = ["#ff3a3a", "#ffd23a", "#3ad86a", "#3a8aff", "#ff6ad8"];
        for (let k = 0; k < 30; k++) { const u = ((t - T0) * 0.5 + hh(k)) % 1; fxc.push({ key: "conf" + (k % 5), cw: 64, ch: 64, draw: CONF(cols[k % 5]), at: [CX - 2.4 + hh(k, 1) * 4.8 + Math.sin(u * 8 + k) * 0.2, 4.2 - u * 4.2, -0.5 - hh(k, 2) * 3], w: 0.14, h: 0.14, rot: u * 9 + k }); }
        if (t > KW.cheers) word("YAAAY!", "#ffd23a", [CX, 4.6, -3], KW.cheers, 2.4);
      } else { // the van turns back into a car, pulls up, slides the door open for him
        const back = smooth((t - (T0 + 0.6)) / 1.4), drive = smooth((t - (T0 + 1.6)) / 1.2);
        const vp: V3 = [lerp(CX + POS.van[0], CX - 1.7, drive), 0, lerp(POS.van[2], -6.6, drive)];
        place(this.van, vp, lerp(0.55, Math.PI / 2, back), 1 - back); face(this.van, back > 0.5 ? "grin" : "smug");
        if (back > 0.3 && back < 0.97) for (let k = 0; k < 3; k++) sparkle([vp[0] + (hh(k, q(t, 10)) - 0.5) * 1.6, 0.6 + hh(k + 3, q(t, 10)) * 2.2, vp[2] + 0.5], 0.4, q(t, 10) - 0.05);
        if (this.van.doorL && back > 0.98) { const op = smooth((t - KW.ride + 0.4) / 0.5); this.van.doorL.position.z -= op * 0.85; this.van.doorL.position.x -= op * 0.06; }
        if (t > KW.home) sparkle([vp[0], 1.9, vp[2] + 0.9], 0.4, KW.home);
        sweat(Cp(POS.truckB, 3.2), T0);
      }
    }

    // ---- cards -> meshes ----
    let ai = 0;
    for (const p of cards) {
      const a = this.actor(ai++), d = cam.position.distanceTo(this.v2.set(p.at[0], p.at[1] + 1.2, p.at[2]));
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
    return focus;
  }
}

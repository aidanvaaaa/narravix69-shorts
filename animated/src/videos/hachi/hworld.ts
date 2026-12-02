// "The Dog Who Waited": real photographed places (grounded 360 backdrops) + a 1920s train, the station sign, benches,
// statues and pedestals; Hachiko as a hand-painted Akita card standing ON the ground with a contact shadow; weather
// (snow piling on him, pouring rain with lightning, scorching heat), the time-lapse, and the golden reunion.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawHeart } from "../lamp/ltoon";
import { Assets } from "../germs/gassets";
import { FPS, KW, V3, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, Mood, PLAT, HALL, STREET, CLASS, HOME, NIGHT, SNOWP, CAMPUS, DESK, TRAIN_Z, clamp01, lerp, smooth } from "./hstory";
import { shop, pole, wire, lanternString, rickshaw, torii, toro, canopy, posterBoard, trainCar } from "./hjapan";
import { drawAkita, AKITA, AKITA_OLD, BRONZE, Coat, Weather, UENO, UENO_BRONZE, WORKER, STUDENT, COMMUTER, glasses, book, broom, chalk, paper, tear, newsTex, signTex, plaqueTex } from "./hparts";

const L = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; flip?: boolean };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };
type DogO = { pose?: "stand" | "walk" | "sit" | "lie" | "jump"; mood?: "happy" | "alert" | "sad" | "sleep"; old?: boolean; coat?: Coat; faceLeft?: boolean; ph?: number; wag?: number; look?: number; w?: Weather; scale?: number; y?: number };

const TXT = (word: string, size = 150, col = "#ffffff") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); g.font = `900 ${size}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,16,12,0.9)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const PETAL = (col: string) => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "rgba(90,40,40,0.6)"; g.lineWidth = 3; g.beginPath(); g.ellipse(32, 32, 20, 11, 0.6, 0, 7); g.fill(); g.stroke(); };
const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,250,230,0.85)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const GLOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,236,170,0.95)"); gr.addColorStop(0.4, "rgba(255,210,120,0.5)"); gr.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const BOLT = (seed: number) => (p: Pen) => { const g = p.g; let x = 128, y = 0; g.strokeStyle = "rgba(220,235,255,1)"; g.lineWidth = 10; g.shadowColor = "#bcd8ff"; g.shadowBlur = 24; g.beginPath(); g.moveTo(x, y);
  for (let k = 0; k < 9; k++) { x += (hh(k, seed) - 0.5) * 70; y += 56; g.lineTo(x, y); } g.stroke(); g.lineWidth = 4; g.stroke(); };
const DROP = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(200,220,255,0.85)"; g.lineWidth = 6; g.beginPath(); g.moveTo(32, 0); g.lineTo(28, 64); g.stroke(); };
const SPLASH = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(210,230,255,0.9)"; g.lineWidth = 5; g.beginPath(); g.ellipse(64, 80, 50, 14, 0, 0, 7); g.stroke(); for (const [x, a] of [[40, -0.6], [64, 0], [88, 0.6]]) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x + a * 30, 30); g.stroke(); } };
const HAZE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.2, "rgba(255,230,150,0.85)"); gr.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const CLOTH = (p: Pen) => { const g = p.g; g.fillStyle = "#e8e2d6"; g.strokeStyle = "#1c1c22"; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 500); g.quadraticCurveTo(20, 200, 128, 30); g.quadraticCurveTo(236, 200, 216, 500); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(120,110,100,0.6)"; g.lineWidth = 5; for (const x of [90, 128, 166]) { g.beginPath(); g.moveTo(x, 90); g.quadraticCurveTo(x + 10, 300, x - 6, 490); g.stroke(); } };

export class HWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private train!: THREE.Group; private doors: THREE.Mesh[][] = []; private lanterns: THREE.Mesh[] = []; private snow2!: THREE.Points; private snow2Base!: Float32Array;
  private snow: THREE.Points; private rain: THREE.LineSegments; private snowBase: Float32Array; private rainBase: Float32Array;
  private props: Record<string, THREE.Object3D> = {};
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffc070", 0, 7, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.42, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    const add = (o: THREE.Object3D) => { o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); R.add(o); return o; };
    // ---- a detailed 1920s electric train (three hollow cars with lit interiors) ----
    { const tr = new THREE.Group(); this.train = tr; R.add(tr);
      for (let c = 0; c < 3; c++) { const car = trainCar(c === 0); car.g.position.x = c * 10.6; tr.add(car.g); this.doors.push(car.doors);
        if (c < 2) { const cp = new THREE.Mesh(boxGeo(V(5.0, 0.6, -0.5), V(5.6, 2.3, 0.5)), lam("hw_bellows", () => ({ color: "#1c1c1c" }))); car.g.add(cp); } } }
    // ---- Tokyo, 1925: shopfronts, poles + wires, lantern strings, the platform canopy, a rickshaw, a torii ----
    { const row = (x0: number, z: number, n: number, ry: number, night: boolean, seed: number, step = 2.7) => { const out: THREE.Group[] = [];
        for (let k = 0; k < n; k++) { const sg = shop(seed + k, 2.4, night, this.lanterns); const d = k * step;
          if (ry === 0) sg.position.set(x0 + d, 0, z); else sg.position.set(x0, 0, z - d); sg.rotation.y = ry; R.add(sg); out.push(sg); } return out; };
      const P0 = PLAT[0], S0 = STREET[0], N0 = NIGHT[0];
      // the platform: shops across the tracks, poles with wires, lantern strings, canopy over Hachiko's spot
      row(P0 - 10.8, -7.0, 9, 0, false, 0); row(HALL[0] - 10.8, -7.4, 9, 0, false, 3);
      for (const base of [P0, HALL[0]]) { const zz = base === P0 ? -5.7 : -6.0, pts: THREE.Vector3[] = [];
        for (let k = -2; k <= 2; k++) { const pl = pole(); pl.position.set(base + k * 6, 0, zz); R.add(pl); pts.push(new THREE.Vector3(base + k * 6, 6.42, zz)); }
        for (let k = 0; k < pts.length - 1; k++) { for (const dx of [-0.8, 0.8]) R.add(wire(pts[k].clone().setX(pts[k].x + dx), pts[k + 1].clone().setX(pts[k + 1].x + dx), 0.45)); }
        const cn = canopy(9); cn.position.set(base, 0, -1.75); R.add(cn);
        for (const [x, txt, col] of [[-1.5, "渋谷", "#c8341e"], [1.5, "東京", "#1e4a8a"]] as [number, string, string][]) { const pb = posterBoard(txt, col); pb.position.set(base + x * 2.9, 1.6, -1.66); R.add(pb); } }
      R.add(lanternString(new THREE.Vector3(P0 - 4.5, 3.05, -1.5), new THREE.Vector3(P0 + 4.5, 3.05, -1.5), 12, false, this.lanterns));
      R.add(lanternString(new THREE.Vector3(HALL[0] - 4.5, 3.05, -1.5), new THREE.Vector3(HALL[0] + 4.5, 3.05, -1.5), 12, false, this.lanterns));
      // the 1925 street: shops on both sides, lanterns across, poles, a rickshaw
      row(S0 - 2.6, -0.4, 7, Math.PI / 2, false, 1, 2.6); row(S0 + 2.6, -1.6, 7, -Math.PI / 2, false, 4, 2.6);
      for (let k = 0; k < 5; k++) R.add(lanternString(new THREE.Vector3(S0 - 2.2, 4.0, -1.5 - k * 3), new THREE.Vector3(S0 + 2.2, 4.0, -1.5 - k * 3), 9, false, this.lanterns));
      for (let k = 0; k < 3; k++) { const pl = pole(); pl.position.set(S0 + 2.0, 0, -3 - k * 5); pl.rotation.y = Math.PI / 2; R.add(pl); }
      const rk = rickshaw(); rk.position.set(S0 + 0.95, 0, -5.2); rk.rotation.y = 2.3; R.add(rk);
      // the night street where he lies down: shops with glowing lanterns
      row(N0 - 2.0, -0.2, 3, Math.PI / 2, true, 2, 2.6); row(N0 - 2.6, -5.2, 3, 0, true, 5);
      R.add(lanternString(new THREE.Vector3(N0 - 1.9, 3.6, -1.0), new THREE.Vector3(N0 + 2.5, 3.4, -3.4), 10, true, this.lanterns));
      // the snowy shrine: a torii and stone lanterns
      const tg = torii(); tg.position.set(SNOWP[0] - 0.5, 0, -6.5); R.add(tg);
      for (const [x, z] of [[1.2, -2.6], [-1.3, -3.4]]) { const tl = toro(false); tl.position.set(SNOWP[0] + x, 0, z); R.add(tl); } }
    // ---- the Shibuya sign + a bench + a street lamp on the platform / in the hall ----
    { const sign = (x: number, z: number, ry: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const post = lam("hw_post", () => ({ color: "#3a3a40" }));
        g.add(new THREE.Mesh(boxGeo(V(-1.05, 0, -0.04), V(-0.97, 2.1, 0.04)), post)); g.add(new THREE.Mesh(boxGeo(V(0.97, 0, -0.04), V(1.05, 2.1, 0.04)), post));
        const s2 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.52), lam("hw_signM", () => ({ map: signTex() }))); s2.position.y = 2.05; s2.position.z = 0.05; g.add(s2); return add(g); };
      sign(PLAT[0] - 3.1, -2.45, 0.3); sign(HALL[0] - 3.1, -2.45, 0.3);
      const bench = (x: number, z: number, ry: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const w = lam("hw_bench", () => ({ color: "#8a5a36" })), ir = lam("hw_iron", () => ({ color: "#2a2a2e" }));
        g.add(new THREE.Mesh(boxGeo(V(-0.9, 0.42, -0.22), V(0.9, 0.47, 0.22)), w)); g.add(new THREE.Mesh(boxGeo(V(-0.9, 0.55, -0.25), V(0.9, 0.85, -0.2)), w));
        for (const sx of [-0.8, 0.8]) g.add(new THREE.Mesh(boxGeo(V(sx - 0.04, 0, -0.22), V(sx + 0.04, 0.85, 0.2)), ir)); return add(g); };
      bench(PLAT[0] + 1.6, -2.2, -0.2); bench(HALL[0] + 1.9, -1.6, -0.3);
      const lampPost = (x: number, z: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); const ir = lam("hw_iron", () => ({ color: "#2a2a2e" }));
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 10), ir)).position.y = 1.6; const lan = new THREE.Mesh(boxGeo(V(-0.18, 3.1, -0.18), V(0.18, 3.55, 0.18)), new THREE.MeshBasicMaterial({ color: "#ffd890" })); g.add(lan);
        g.add(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 4), ir)).position.y = 3.66; return add(g); };
      this.props.lampN = lampPost(NIGHT[0] + 0.7, -2.0); this.props.lampS = lampPost(SNOWP[0] - 1.0, -2.6); }
    // ---- lecture room: blackboard, lectern ----
    { const bb = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.3), lam("hw_bb", () => ({ map: ctex("hw_bbt", 1024, 448, (g) => { g.fillStyle = "#24382c"; g.fillRect(0, 0, 1024, 448); g.strokeStyle = "#7a5636"; g.lineWidth = 30; g.strokeRect(0, 0, 1024, 448);
        g.strokeStyle = "rgba(240,240,230,0.85)"; g.lineWidth = 5; g.font = "48px Georgia, serif"; g.fillStyle = "rgba(240,240,230,0.85)"; g.fillText("Agricultural Engineering", 60, 100); g.fillText("Soil + Water = ?", 60, 190);
        g.beginPath(); g.moveTo(560, 330); g.lineTo(760, 180); g.lineTo(940, 330); g.closePath(); g.stroke(); }) })));
      bb.position.set(CLASS[0], 1.55, -2.85); R.add(bb);
      add(new THREE.Mesh(boxGeo(V(CLASS[0] + 0.7, 0, -2.25), V(CLASS[0] + 1.3, 1.05, -1.85)), lam("hw_lect", () => ({ color: "#6a4224" })))); }
    // ---- pedestal for the 1934 statue (on the platform) and the 2015 statue (campus) ----
    { const stone = lam("hw_stone", () => ({ color: "#8a8680" })), stone2 = lam("hw_stone2", () => ({ color: "#a8a49c" }));
      const ped = (x: number, z: number, w: number, h: number, plq: [string, string]) => { const g = new THREE.Group(); g.position.set(x, 0, z);
        g.add(new THREE.Mesh(boxGeo(V(-w / 2 - 0.08, 0, -0.38), V(w / 2 + 0.08, 0.12, 0.38)), stone2)); g.add(new THREE.Mesh(boxGeo(V(-w / 2, 0.12, -0.32), V(w / 2, h, 0.32)), stone));
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), lam("hw_plq" + plq[0], () => ({ map: plaqueTex(plq[0], plq[1]) }))); pl.position.set(0, h * 0.55, 0.325); g.add(pl); return add(g); };
      this.props.ped1 = ped(PLAT[0] + 0.55, -2.0, 0.9, 1.0, ["HACHIKO", "1934"]); this.props.ped2 = ped(CAMPUS[0], -2.1, 1.7, 0.9, ["HACHI & UENO", "2015"]); }
    // ---- the newspaper on a desk ----
    { add(new THREE.Mesh(boxGeo(V(DESK[0] - 1.2, 0, -1.2), V(DESK[0] + 1.2, 0.75, 0.6)), lam("hw_desk", () => ({ color: "#6a4224" }))));
      const np = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), new THREE.MeshLambertMaterial({ map: newsTex((g) => drawAkita({ g } as unknown as Pen, { back: "#6a6a6a", belly: "#e8e8e8", mask: "#e8e8e8" }, "sit", 0, "alert")) }));
      np.rotation.x = -Math.PI / 2; np.rotation.z = 0.06; np.position.set(DESK[0], 0.752, -0.3); np.layers.set(NOINK); R.add(np); }
    // ---- weather: snow (points) and rain (streaks) that follow the camera ----
    { const N = 5000, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (hh(i) - 0.5) * 14; pos[i * 3 + 1] = hh(i, 1) * 7; pos[i * 3 + 2] = (hh(i, 2) - 0.5) * 14; }
      this.snowBase = pos.slice(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const st = ctex("hw_flake", 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
      this.snow = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.05, map: st, transparent: true, depthWrite: false, color: "#ffffff" })); this.snow.layers.set(NOINK); this.snow.frustumCulled = false; R.add(this.snow);
      const N2 = 900, p2 = new Float32Array(N2 * 3); for (let i = 0; i < N2; i++) { p2[i * 3] = (hh(i, 11) - 0.5) * 9; p2[i * 3 + 1] = hh(i, 12) * 6; p2[i * 3 + 2] = (hh(i, 13) - 0.5) * 9; }
      this.snow2Base = p2.slice(); const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(p2, 3));
      this.snow2 = new THREE.Points(g2, new THREE.PointsMaterial({ size: 0.16, map: st, transparent: true, opacity: 0.85, depthWrite: false, color: "#ffffff" })); this.snow2.layers.set(NOINK); this.snow2.frustumCulled = false; R.add(this.snow2);
      const M = 4000, rp = new Float32Array(M * 6); for (let i = 0; i < M; i++) { const x = (hh(i, 5) - 0.5) * 12, y = hh(i, 6) * 7, z = (hh(i, 7) - 0.5) * 12; rp.set([x, y, z, x - 0.02, y - 0.38, z], i * 6); }
      this.rainBase = rp.slice(); const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
      this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: "#b8c8e0", transparent: true, opacity: 0.55, depthWrite: false })); this.rain.layers.set(NOINK); this.rain.frustumCulled = false; R.add(this.rain); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh, c.pos[1] + sh * 0.6, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 300; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    const [bn0, u00, tint0, mood] = SHOT_BD[id];
    const street22 = id === 22 && t >= KW.japan - 0.3;
    const bn = street22 ? "cobblestone_parish_road" : bn0, u0 = street22 ? 0.65 : u00, tint = street22 ? "#e8c89a" : tint0;
    // lightning in the rain shot
    const bolt = id === 14 ? Math.max(0, 1 - Math.abs(t - (T0 + 0.18)) * 9) + Math.max(0, 1 - Math.abs(t - (T0 + 0.5)) * 12) * 0.7 : 0;
    // time-lapse light cycling in shot 19
    const tl = id === 19 ? (Math.sin((t - T0) * 9) * 0.5 + 0.5) : 0;
    { const c0 = street22 ? camAt(Math.round((KW.japan + 0.5) * FPS)) : id === 22 ? camAt(s.a + 3) : camAt(Math.round((s.a + s.b) / 2)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang;
        const col = (m.material as THREE.MeshBasicMaterial).color; col.set(tint);
        if (bolt > 0) col.lerp(new THREE.Color("#e8f0ff"), bolt * 0.85);
        if (id === 19) col.multiplyScalar(0.55 + 0.55 * tl);
        if (id === 24) col.multiplyScalar(1 - 0.45 * smooth((t - (KW.still2 - 0.3)) / 1.5));
        if (id === 8) col.multiplyScalar(1 - 0.4 * smooth((t - T0) / 1.6)); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    const M: Record<Mood, { sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3 }> = {
      dusk: { sun: "#ffb070", sunI: 2.3, hemi: 0.5, dir: [-0.7, 0.32, 0.4], lit: [1.7, 1.32, 1.0], shade: [0.5, 0.38, 0.56], ch: [1.08, 0.92, 0.8] },
      day: { sun: "#fff2e0", sunI: 2.3, hemi: 0.55, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.44, 1.32], shade: [0.5, 0.48, 0.62], ch: [1, 1, 1] },
      snow: { sun: "#dfe8ff", sunI: 1.6, hemi: 0.7, dir: [-0.3, 0.8, 0.5], lit: [1.25, 1.35, 1.55], shade: [0.55, 0.6, 0.78], ch: [0.92, 0.96, 1.08] },
      rain: { sun: "#8a9ac0", sunI: 0.7, hemi: 0.4, dir: [-0.2, 0.9, 0.3], lit: [0.8, 0.88, 1.08], shade: [0.26, 0.3, 0.42], ch: [0.62, 0.68, 0.82] },
      heat: { sun: "#ffd48a", sunI: 3.2, hemi: 0.7, dir: [-0.3, 0.9, 0.4], lit: [1.9, 1.55, 1.05], shade: [0.62, 0.48, 0.42], ch: [1.12, 0.98, 0.82] },
      night: { sun: "#8a9ad8", sunI: 0.5, hemi: 0.3, dir: [0.4, 0.7, 0.4], lit: [0.8, 0.84, 1.1], shade: [0.2, 0.22, 0.36], ch: [0.7, 0.72, 0.9] },
      sepia: { sun: "#ffe0b0", sunI: 2.0, hemi: 0.55, dir: [-0.5, 0.6, 0.5], lit: [1.5, 1.32, 1.05], shade: [0.5, 0.42, 0.4], ch: [1.05, 0.95, 0.82] },
      gold: { sun: "#ffd890", sunI: 2.6, hemi: 0.7, dir: [-0.5, 0.45, 0.6], lit: [1.8, 1.5, 1.08], shade: [0.62, 0.5, 0.5], ch: [1.1, 0.98, 0.84] },
      indoor: { sun: "#ffe4c0", sunI: 1.5, hemi: 0.55, dir: [-0.4, 0.8, 0.5], lit: [1.5, 1.35, 1.15], shade: [0.48, 0.42, 0.5], ch: [1.02, 0.96, 0.9] },
      grey: { sun: "#c8c8d8", sunI: 1.1, hemi: 0.45, dir: [-0.3, 0.8, 0.4], lit: [1.1, 1.1, 1.2], shade: [0.38, 0.38, 0.46], ch: [0.82, 0.82, 0.9] },
    };
    const m0 = M[mood], dim = id === 24 ? 1 - 0.4 * smooth((t - (KW.still2 - 0.3)) / 1.5) : id === 19 ? 0.65 + 0.45 * tl : 1;
    const sunDir = V(...m0.dir).normalize();
    this.hemi.intensity = m0.hemi * dim + bolt * 1.5; this.hemi.color.set(m0.sun); this.hemi.groundColor.set("#6a6070");
    this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI * dim + bolt * 3; this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -7; scam.right = 7; scam.top = 7; scam.bottom = -7; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(m0.lit[0] * dim, m0.lit[1] * dim, m0.lit[2] * dim); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.03, 0.03, 0.05);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = id === 2 ? 0.75 : id === 11 || id === 7 ? 0.85 : 1.05;
    CHAR.uCharTint.value.set(m0.ch[0] * dim + bolt * 0.4, m0.ch[1] * dim + bolt * 0.4, m0.ch[2] * dim + bolt * 0.5); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    this.lamp.intensity = id === 24 ? 6 * dim : id === 13 ? 3 : 0; if (id === 24) this.lamp.position.set(NIGHT[0] + 0.7, 3.2, -1.9); if (id === 13) this.lamp.position.set(SNOWP[0] - 1.0, 3.2, -2.5);
    scene.fog = id === 14 ? new THREE.Fog("#2a3240", 6, 40) : id === 13 ? new THREE.Fog("#c8d4e8", 10, 60) : null; scene.background = new THREE.Color("#101018");
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 3;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.0 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
        if (!opt.side) opt.over?.(p);
      };
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
    };
    /** Hachiko: a 640x480 painted card standing on the ground (yaw-only billboard) with a soft contact shadow */
    const dog = (name: string, x: number, z: number, o: DogO) => {
      const pose = o.pose ?? "sit", md = o.mood ?? "alert", coat = o.coat ?? (o.old ? AKITA_OLD : AKITA), ph = q(o.ph ?? 0, 16), wag = q(o.wag ?? 0, 20), lk = q(o.look ?? 0, 20), w = o.w ?? {};
      const key = `dog|${name}|${pose}|${md}|${o.old ? 1 : 0}|${coat.back}|${ph}|${wag}|${lk}|${q(w.snow ?? 0, 10)}|${q(w.wet ?? 0, 10)}|${q(w.sweat ?? 0, 10)}`;
      const sc = o.scale ?? 1, W = 1.3 * sc, H = 0.975 * sc;
      const foot = { sit: 0.815, stand: 0.868, walk: 0.868, lie: 0.875, jump: 0.86 }[pose];
      fxc.push({ key, cw: 640, ch: 480, draw: (p) => drawAkita(p, coat, pose, ph, md, !!o.old, wag, lk, w), at: [x, (o.y ?? 0) + H / 2 - (1 - foot) * H, z], w: W, h: H, yaw: true, flip: !!o.faceLeft });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (o.y ?? 0) + 0.012, z + 0.02], w: W * 0.8, h: 0.42 * sc, rot: 0, soft: true, yaw: true });
    };
    const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,10,0.55)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const heart = (p: V3, t0: number, size = 0.2) => { const u = t - t0; if (u < 0) return; const k = (u % 2.2) / 2.2; fxc.push({ key: "heart", cw: 512, ch: 512, draw: drawHeart, at: [p[0] + Math.sin(u * 2) * 0.05, p[1] + k * 0.6, p[2]], w: size * (1 - k * 0.3), h: size * (1 - k * 0.3) }); };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffffff", hold = 2) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col), at: [p[0], p[1] + u * 0.05, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const flash = (p: V3, size: number) => fxc.push({ key: "flash", cw: 128, ch: 128, draw: FLASH, at: p, w: size, h: size, soft: true });
    const mouth = () => MOUTH[Math.min(MOUTH.length - 1, f)] === "1";
    const inQuote = () => QUOTES.some(([a, b2]) => t >= a - 0.05 && t <= b2 + 0.1);
    const petals = (cx: number, z0: number, col: string, n = 18, t0 = T0) => { for (let k = 0; k < n; k++) { const u = ((t - t0) * 0.35 + hh(k, 3)) % 1; fxc.push({ key: "pet" + col, cw: 64, ch: 64, draw: PETAL(col), at: [cx - 1.8 + hh(k, 1) * 3.6 + Math.sin(u * 7 + k) * 0.25, 2.8 - u * 2.8, z0 - hh(k, 2) * 2], w: 0.09, h: 0.09, rot: u * 8 + k }); } };
    const walkers = (cx: number, z: number, n: number, dir: number, speed: number, t0 = T0, seed = 0) => { for (let k = 0; k < n; k++) { const x = cx + dir * (-3.2 + ((t - t0) * speed + k * (6.4 / n)) % 6.4);
        person("w" + seed + k, COMMUTER(k + seed), x, z - (k % 2) * 0.6, "neutral", { seed: 300 + k + seed, side: true, mode: "march", mirror: dir < 0, phase: (t * 1.4 + k * 0.37) % 1 }); } };

    // weather systems
    const snowOn = id === 13 || id === 24 || (id === 19 && t > KW.nine - 0.3), rainOn = id === 14;
    this.snow.visible = snowOn; this.snow2.visible = snowOn; this.rain.visible = rainOn;
    if (snowOn) { const pa = this.snow.geometry.attributes.position as THREE.BufferAttribute, a = pa.array as Float32Array, B = this.snowBase, cx = focus.x, cz = focus.z, sp = id === 24 ? 0.25 : 0.7;
      for (let i = 0; i < a.length; i += 3) { a[i] = cx + B[i] + Math.sin(t * 0.8 + i) * 0.15; a[i + 1] = ((B[i + 1] - t * sp) % 7 + 7) % 7; a[i + 2] = cz + B[i + 2]; } pa.needsUpdate = true;
      (this.snow.material as THREE.PointsMaterial).size = id === 24 ? 0.04 : 0.055;
      const p2 = this.snow2.geometry.attributes.position as THREE.BufferAttribute, a2 = p2.array as Float32Array, B2 = this.snow2Base;
      for (let i = 0; i < a2.length; i += 3) { a2[i] = cx + B2[i] + Math.sin(t * 0.6 + i * 0.37) * 0.35; a2[i + 1] = ((B2[i + 1] - t * sp * 0.6) % 6 + 6) % 6; a2[i + 2] = cz + B2[i + 2] + Math.cos(t * 0.5 + i) * 0.2; } p2.needsUpdate = true;
      (this.snow2.material as THREE.PointsMaterial).size = id === 24 ? 0.1 : 0.16;
      // a few big soft flakes drifting right past the lens
      for (let k = 0; k < 7; k++) { const u = ((t * 0.18 + hh(k, 40)) % 1); const fwd = this.v.set(0, 0, -1).applyQuaternion(cam.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
        const d = 0.55 + hh(k, 41) * 0.5, p = cam.position.clone().addScaledVector(fwd, d).addScaledVector(rt, (hh(k, 42) - 0.5) * d * 0.8 + Math.sin(t + k) * 0.03); p.y += (0.5 - u) * d * 1.2;
        fxc.push({ key: "bokeh", cw: 128, ch: 128, draw: FLASH, at: [p.x, p.y, p.z], w: 0.05 + hh(k, 43) * 0.04, h: 0.05 + hh(k, 43) * 0.04, soft: true }); } }
    if (rainOn) { const pa = this.rain.geometry.attributes.position as THREE.BufferAttribute, a = pa.array as Float32Array, B = this.rainBase, cx = focus.x, cz = focus.z;
      for (let i = 0; i < a.length; i += 6) { const y = ((B[i + 1] - t * 9) % 7 + 7) % 7; a[i] = cx + B[i]; a[i + 1] = y; a[i + 2] = cz + B[i + 2]; a[i + 3] = cx + B[i + 3]; a[i + 4] = y - 0.38; a[i + 5] = cz + B[i + 5]; } pa.needsUpdate = true; }
    // the train
    const tr = this.train; tr.visible = false; let doorK = 0;
    const trainAt = (x: number, ox: number, door: number) => { tr.visible = true; tr.position.set(ox + x, 0, TRAIN_Z); doorK = door; };
    if (id === 1) trainAt(lerp(-6, -32, smooth((t - 0.3) / 4.5) ** 1.4), PLAT[0], 0);
    if (id === 4) trainAt(3.2, HALL[0], 1);
    if (id === 5) trainAt(0.9, HALL[0], 1 - clamp01((t - (KW.kneels + 1.0)) / 0.5) * 0);
    if (id === 10) trainAt(lerp(22, -0.5, smooth((t - T0) / 1.3)), HALL[0], clamp01((t - T0 - 1.35) / 0.4));
    if (id === 11) trainAt(lerp(-0.5, -18, smooth((t - T0 - 0.9) / 1.6) ** 1.6), HALL[0], 1 - clamp01((t - T0 - 0.2) / 0.5));
    if (id === 21) trainAt(-0.5, HALL[0], 1);
    this.doors.forEach((ds) => { ds[0].position.x = -0.5 - doorK * 0.95; ds[1].position.x = 0.5 + doorK * 0.95; });
    const insideSeated = () => { if (!tr.visible) return; for (let c = 0; c < 3; c++) for (const [sx, k] of [[-3.2, 0], [2.6, 1]] as [number, number][]) { const x = tr.position.x + c * 10.6 + sx;
        if (Math.abs(x - cam.position.x) > 9) continue; person("ps" + c + k, COMMUTER(c * 2 + k + 4), x, TRAIN_Z - 0.82, "neutral", { seed: 400 + c * 2 + k, mode: "sit", y: 0.42, scale: 0.95 }); } };
    this.props.ped1.visible = id === 23; this.props.ped2.visible = id === 25 || id === 26;

    // ================= the shots =================
    const P = PLAT[0], H = HALL[0];
    insideSeated();
    if (id === 1) { // HOOK: alone at sunset, the train leaving empty
      dog("hachi", P - 0.1, -1.7, { pose: "sit", mood: "sad", faceLeft: true, look: 0.15, wag: Math.sin(t * 1.5) * 0.05 });
      petals(P, -1.2, "#e8a070", 6, 0);
    } else if (id === 2) { // 1925, Tokyo
      walkers(STREET[0], -1.6, 5, 1, 0.9, T0, 0); walkers(STREET[0], -2.8, 4, -1, 0.8, T0, 7);
      text("1925", [STREET[0], 2.5, -2.5], KW.y1925 - 0.1, 1.6, "#ffe8c0", 2.6);
    } else if (id === 3) { // a fluffy Akita
      dog("hachi", P, -1.6, { pose: "sit", mood: "happy", look: 0.1 + Math.sin(t * 2) * 0.04, wag: Math.sin(t * 9) * 0.3 });
      sparkle([P + 0.35, 1.05, -1.5], 0.18, KW.fluffy); sparkle([P - 0.2, 0.95, -1.5], 0.14, KW.akita);
    } else if (id === 4) { // waiting at Shibuya Station... Professor Ueno on the train, reading
      dog("hachi", H - 0.2, -1.8, { pose: "sit", mood: "happy", wag: Math.sin(t * 7) * 0.25, look: 0.1 });
      walkers(H, -2.6, 3, -1, 0.7, T0, 3);
      if (t > KW.professor - 0.2) person("ueno", UENO, H + 3.2, TRAIN_Z + 0.35, "smile", { seed: 1, y: 0.4, over: (p) => { glasses(p); book(p); }, overKey: "gb", pose: { r: [0.9, 0.5] }, headTilt: -6 });
    } else if (id === 5) { // steps off the train... kneels down to hug him
      const out = smooth((t - (KW.steps - 0.2)) / 0.9), kneel = t > KW.kneels - 0.1;
      const ux = lerp(H + 0.9, H + 0.32, out), uz = lerp(TRAIN_Z + 0.35, -2.1, out), uy = uz < TRAIN_Z + 1.42 ? 0.4 : 0;
      person("ueno", UENO, ux, uz, kneel ? "grin" : "smile", { seed: 1, y: uy, over: kneel || out <= 0 || out >= 1 ? glasses : undefined, overKey: "g", mode: !kneel && out < 1 && out > 0 ? "march" : "stand", side: !kneel && out > 0 && out < 1, mirror: true, phase: (t * 1.3) % 1, pose: kneel ? { l: [0.9, 0.15], r: [0.9, 0.15] } : undefined, lean: kneel ? 0.12 : 0, headTilt: kneel ? -12 : undefined });
      const jump = t > KW.kneels + 0.1;
      dog("hachi", H - 0.15, -1.95, { pose: jump ? "jump" : "stand", mood: "happy", wag: Math.sin(t * 12) * 0.35, look: jump ? 0.25 : 0.05 });
      if (t > KW.hug - 0.2) { heart([H + 0.1, 1.2, -1.9], KW.hug - 0.2, 0.22); heart([H - 0.15, 1.1, -1.9], KW.hug + 0.5, 0.16); }
    } else if (id === 6 || id === 7) { // the lecture... Ueno collapses
      const C = CLASS[0], fall = id === 7 ? smooth((t - (KW.collapses - 0.05)) / 0.45) : 0;
      person("ueno", UENO, C + 0.1 - fall * 0.2, -2.15, fall > 0.2 ? "shock" : mouth() ? "relief_open" : "smile", { seed: 1, over: (p) => { glasses(p); if (fall < 0.3) chalk(p); }, overKey: fall < 0.3 ? "gc" : "g", pose: fall > 0 ? undefined : { r: [1.45, -0.6] }, roll: fall * 1.45, y: fall * 0.05 });
      for (let k = 0; k < 3; k++) person("st" + k, STUDENT(k), C + [-1.5, 1.2, 1.7][k], [-1.7, -1.6, -2.1][k], id === 7 && t > KW.collapses + 0.1 ? "shock" : "neutral", { seed: 20 + k, side: true, mirror: k === 2, mode: id === 7 && t > KW.collapses + 0.15 ? "stand" : "sit", y: 0 });
      if (id === 7 && t > KW.collapses + 0.2) fxc.push({ key: "chalk", cw: 64, ch: 64, draw: (p) => { p.g.fillStyle = "#fff"; p.g.fillRect(24, 10, 16, 44); }, at: [C - 0.1, Math.max(0.05, 1.2 - (t - KW.collapses - 0.2) * 3), -2.0], w: 0.08, h: 0.08, rot: t * 6 });
    } else if (id === 8) { // never comes home: by the front door, the light fading
      dog("hachi", HOME[0] - 0.15, -1.6, { pose: "sit", mood: t > KW.home - 0.1 ? "sad" : "alert", faceLeft: true, wag: Math.sin(t * 5) * 0.2 * (1 - clamp01((t - T0) / 1.5)), look: 0.1 });
    } else if (id === 9) { // that evening, Hachiko waits (hopeful)
      dog("hachi", P, -1.7, { pose: "sit", mood: "alert", wag: Math.sin(t * 6) * 0.22, look: 0.12 });
    } else if (id === 10) { // the train arrives, everyone gets off
      dog("hachi", H - 0.6, -1.7, { pose: "sit", mood: "happy", wag: Math.sin(t * 9) * 0.3, look: 0.15 });
      const t0 = T0 + 1.5; for (let k = 0; k < 6; k++) { const u = (t - t0 - k * 0.22) / 1.6; if (u < 0 || u > 1) continue;
        const oz = lerp(TRAIN_Z + 0.3, -1.2 - (k % 2) * 0.5, u), ox = u < 0.3 ? H - 0.5 + (k % 3) * 0.3 : lerp(H - 0.5 + (k % 3) * 0.3, H + 2.6 + k * 0.2, (u - 0.3) / 0.7);
        person("off" + k, COMMUTER(k + 2), ox, oz, "neutral", { seed: 40 + k, side: u >= 0.3, mode: "march", phase: (t * 1.5 + k * 0.3) % 1, y: oz < TRAIN_Z + 1.42 ? 0.4 : 0 }); }
    } else if (id === 11) { // everyone... except him
      dog("hachi", H - 0.1, -1.7, { pose: "sit", mood: "sad", wag: 0, look: 0.2 });
    } else if (id === 12) { // the next day, and the next
      const u = smooth((t - T0) / 1.4);
      dog("hachi", lerp(P + 2.2, P, u), -1.7, { pose: u < 1 ? "walk" : "sit", mood: "alert", ph: (t * 1.6) % 1, faceLeft: true, wag: Math.sin(t * 5) * 0.15 });
      text(t < KW.next2 ? "DAY 2" : "DAY 3", [P, 2.2, -2.2], t < KW.next2 ? KW.next - 0.1 : KW.next2 - 0.1, 0.9, "#ffffff", 1.2);
    } else if (id === 13) { // through snow: snow everywhere, piling on his head and back
      const k = clamp01((t - T0 + 0.6) / 1.4);
      dog("hachi", SNOWP[0], -1.6, { pose: "sit", mood: "sad", w: { snow: k }, look: 0.08 });
      fxc.push({ key: "breath", cw: 128, ch: 128, draw: FLASH, at: [SNOWP[0] + 0.65, 0.85 + ((t * 2) % 1) * 0.1, -1.55], w: 0.25 + ((t * 2) % 1) * 0.2, h: 0.18, soft: true });
    } else if (id === 14) { // through rain: dark, pouring, lightning, soaked
      dog("hachi", P, -1.6, { pose: "sit", mood: "sad", w: { wet: 1 }, ph: (t * 2) % 1, look: 0.05 });
      if (bolt > 0.2) fxc.push({ key: "bolt" + (t < T0 + 0.35 ? 1 : 2), cw: 256, ch: 512, draw: BOLT(t < T0 + 0.35 ? 1 : 2), at: [P - 1.4 + (t < T0 + 0.35 ? 0 : 2.6), 5.5, -9], w: 2.6, h: 5.2, soft: true });
      for (let k = 0; k < 10; k++) { const u = ((t * 3 + hh(k)) % 1); fxc.push({ key: "spl" + q(u, 4), cw: 128, ch: 128, draw: SPLASH, at: [P - 1.2 + hh(k, 1) * 2.4, 0.04, -1.0 - hh(k, 2) * 1.6], w: 0.18 * (0.5 + u), h: 0.18 * (0.5 + u), soft: true }); }
      for (let k = 0; k < 12; k++) { const u = ((t * 5 + hh(k, 9)) % 1); fxc.push({ key: "drop", cw: 64, ch: 64, draw: DROP, at: [P - 0.5 + hh(k, 4) * 1.0, 1.4 - u * 1.4, -1.45], w: 0.05, h: 0.1 }); }
    } else if (id === 15) { // through summer heat: scorching, sweating, panting
      dog("hachi", P, -1.6, { pose: "sit", mood: "happy", w: { sweat: 1 }, ph: (t * 2.5) % 1, look: 0.0, wag: Math.sin(t * 3) * 0.05 });
      fxc.push({ key: "haze", cw: 256, ch: 256, draw: HAZE, at: [P - 2.5, 4.2, -6], w: 3.6, h: 3.6, soft: true });
      for (let k = 0; k < 6; k++) { const u = ((t * 0.8 + k / 6) % 1); fxc.push({ key: "heat", cw: 128, ch: 128, draw: GLOW, at: [P - 1.5 + k * 0.6, 0.15 + u * 0.8, -2.2], w: 0.6, h: 0.2, soft: true }); }
    } else if (id === 16) { // station workers chase him off
      const u = smooth((t - T0 - 0.2) / 1.6);
      dog("hachi", lerp(H + 0.2, H - 2.4, u), -1.7, { pose: "walk", mood: "sad", ph: (t * 2.6) % 1, faceLeft: true });
      person("wk", WORKER, lerp(H + 1.4, H - 0.9, u), -1.9, "stern", { seed: 60, over: broom, overKey: "br", pose: { r: [1.1 + Math.sin(t * 10) * 0.3, -0.4] } });
    } else if (id === 17) { // people laugh at him: "Go home, dog. He's not coming back."
      dog("hachi", H - 0.35, -1.6, { pose: "sit", mood: "sad", look: 0.05 });
      const talk = inQuote() && mouth();
      person("m1", COMMUTER(0), H + 0.35, -2.0, talk ? ("laugh" as Expr) : "grin", { seed: 70, pose: { r: [1.4, -0.2] }, headTilt: Math.sin(t * 12) * 4, mirror: true });
      person("m2", COMMUTER(4), H + 0.85, -2.3, "laugh" as Expr, { seed: 71, pose: { l: [0.6, 0.3, true], r: [0.6, 0.3, true] }, headTilt: Math.sin(t * 14 + 1) * 5, mirror: true });
    } else if (id === 18) { // but Hachiko doesn't listen
      const u = smooth((t - T0) / 1.0);
      dog("hachi", lerp(P - 1.5, P, u), -1.65, { pose: u < 1 ? "walk" : "sit", mood: "alert", ph: (t * 1.5) % 1, look: u >= 1 ? 0.12 : 0 });
    } else if (id === 19) { // one year, five years, nine years (time-lapse)
      const old = t > KW.nine - 0.2;
      dog("hachi", P, -1.7, { pose: "sit", mood: old ? "sad" : "alert", old, look: 0.1, w: old ? { snow: 0.6 } : {} });
      walkers(P, -2.6, 6, 1, 6, T0, 11); walkers(P, -1.0, 4, -1, 7, T0, 21);
      if (t < KW.five) petals(P, -1.2, "#f6b8c8", 22); else if (t < KW.nine) petals(P, -1.2, "#d8742a", 22);
      text("1926", [P, 2.3, -2.2], KW.one - 0.1, 1.1, "#ffffff", KW.five - KW.one); text("1930", [P, 2.3, -2.2], KW.five - 0.1, 1.1, "#ffffff", KW.nine - KW.five); text("1934", [P, 2.3, -2.2], KW.nine - 0.1, 1.1, "#ffffff", 3);
    } else if (id === 20) { // his fur turns grey, his legs get weak
      const u = smooth((t - T0) / 2.0);
      dog("hachi", lerp(P + 1.6, P, u), -1.65, { pose: u < 1 ? "walk" : "sit", mood: "sad", old: true, ph: (t * 0.8) % 1, faceLeft: true, look: -0.05 });
    } else if (id === 21) { // searching every face
      for (let k = 0; k < 6; k++) { const u = (t - T0 - k * 0.6) / 1.8; if (u < 0 || u > 1) continue; person("f" + k, COMMUTER(k + 5), lerp(H - 1.6, H + 1.8, u), -2.2 + (k % 2) * 0.25, "neutral", { seed: 80 + k, side: true, mode: "march", phase: (t * 1.4 + k * 0.3) % 1 }); }
      const lk = Math.sin(t * 1.6) * 0.15 + 0.15;
      dog("hachi", H - 0.1, -1.55, { pose: "sit", mood: t > KW.face - 0.2 ? "sad" : "alert", old: true, look: lk });
    } else if (id === 22) { // the newspaper... all of Japan falls in love with him
      if (t > KW.japan - 0.3) { for (let k = 0; k < 4; k++) person("rd" + k, COMMUTER(k + 1), STREET[0] - 0.8 + k * 0.55, -2.0 - (k % 2) * 0.4, k % 2 ? "pained" : "smile", { seed: 90 + k, over: (p) => { paper(p); tear(p); }, overKey: "pt", pose: { r: [0.9, 0.4] }, mirror: k % 2 === 1 });
        heart([STREET[0] - 0.5, 1.9, -1.9], KW.japan, 0.22); heart([STREET[0] + 0.4, 2.0, -2.0], KW.love, 0.2); heart([STREET[0], 2.2, -2.2], KW.love + 0.6, 0.18); }
    } else if (id === 23) { // a statue right where he waits... and he's there to see it
      const reveal = smooth((t - (KW.statue - 0.1)) / 0.8);
      dog("statue", P + 0.55, -2.0, { pose: "sit", coat: BRONZE, y: 1.0, faceLeft: false, scale: 1.05 });
      if (reveal < 1) fxc.push({ key: "cloth", cw: 256, ch: 512, draw: CLOTH, at: [P + 0.55, 1.0 + 0.7 + reveal * 1.6, -1.95], w: 1.3, h: 1.6, yaw: true });
      dog("hachi", P - 0.35, -1.55, { pose: "sit", mood: t > KW.hachiko3 ? "happy" : "alert", old: true, look: 0.3, wag: Math.sin(t * 4) * 0.12 });
      for (let k = 0; k < 4; k++) person("cr" + k, COMMUTER(k + 3), P - 1.3 + k * 0.9, -3.0 - (k % 2) * 0.3, "smile", { seed: 100 + k, pose: { l: [0.6 + Math.abs(Math.sin(t * 8 + k)) * 0.3, 0.3], r: [0.6 + Math.abs(Math.sin(t * 8 + k + 1)) * 0.3, 0.3] } });
      if (reveal > 0.9) { petals(P, -1.4, "#f6b8c8", 16); if (Math.floor(t * 2.3) % 3 === 0 && (t * 2.3) % 1 < 0.15) flash([P - 1.0, 1.7, -2.8], 0.8); sparkle([P + 0.8, 2.0, -1.9], 0.25, KW.statue + 0.7); }
    } else if (id === 24) { // passes away on the streets of Shibuya... still waiting
      const sleep = t > KW.still2 - 0.1;
      dog("hachi", NIGHT[0], -1.6, { pose: "lie", mood: sleep ? "sleep" : "sad", old: true, w: { snow: clamp01((t - T0) / 4) * 0.5 }, wag: sleep ? 0 : Math.sin(t * 2) * 0.06 });
      fxc.push({ key: "glow", cw: 256, ch: 256, draw: GLOW, at: [NIGHT[0] + 0.7, 3.3, -1.95], w: 1.4, h: 1.4, soft: true });
    } else if (id === 25 || id === 26) { // 80 years later: the reunion statue... then they come alive
      const C = CAMPUS[0], drop = id === 26 ? smooth((t - T0 - 0.05) / 0.6) : 0, alive = id === 26 ? smooth((t - (KW.jumping + 0.45)) / 0.6) : 0;
      if (id === 25) { fxc.push({ key: "cloth2", cw: 256, ch: 512, draw: CLOTH, at: [C, 0.9 + 1.1, -2.05], w: 2.0, h: 2.3, yaw: true });
        for (let k = 0; k < 5; k++) person("cc" + k, COMMUTER(k + 8), C - 1.6 + k * 0.8, -0.9 - (k % 2) * 0.4, "smile", { seed: 120 + k, side: true, mirror: k > 2 }); }
      else {
        if (drop < 1) fxc.push({ key: "cloth2", cw: 256, ch: 512, draw: CLOTH, at: [C, 0.9 + 1.1 + drop * 2.5, -2.05], w: 2.0, h: 2.3, yaw: true });
        if (alive < 0.5) { // bronze: Ueno reaching down, Hachi jumping up
          person("uenoB", UENO_BRONZE, C + 0.3, -2.15, "smile", { seed: 1, y: 0.9, blink: false, over: glasses, overKey: "g", pose: { l: [0.9, 0.15], r: [0.9, 0.15] }, headTilt: -10, mirror: true });
          dog("hachiB", C - 0.3, -2.0, { pose: "jump", coat: BRONZE, y: 0.9, scale: 0.85 });
        } else { // alive again, golden light: Ueno kneels and hugs him
          person("uenoL", UENO, C + 0.25, -2.1, "grin", { seed: 1, y: 0.9, over: glasses, overKey: "g", lean: 0.12, pose: { l: [0.9, 0.15], r: [0.9, 0.15] }, headTilt: -8 + Math.sin(t * 3) * 2, mirror: true });
          dog("hachiL", C - 0.28, -1.95, { pose: "jump", mood: "happy", y: 0.9, scale: 0.85, wag: Math.sin(t * 12) * 0.35, look: 0.25 });
          heart([C, 2.2, -1.9], KW.jumping + 0.7, 0.24); heart([C - 0.3, 2.0, -1.9], KW.greet + 0.2, 0.18); heart([C + 0.3, 2.1, -1.9], KW.him2 + 0.3, 0.2);
        }
        if (alive > 0 && alive < 1) flash([C, 1.6, -1.8], 3.0 * Math.sin(alive * Math.PI));
        if (t > KW.jumping + 0.3) { fxc.push({ key: "glow", cw: 256, ch: 256, draw: GLOW, at: [C, 1.7, -2.3], w: 3.6, h: 3.6, soft: true }); sparkle([C - 0.6, 2.3, -1.9], 0.25, KW.jumping + 0.6); sparkle([C + 0.7, 2.5, -1.9], 0.2, KW.greet); }
        petals(C, -1.4, "#ffd8a0", 14, T0);
      }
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
      const e2 = this.fx(fi++), big = p.cw >= 640;
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); void big;
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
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

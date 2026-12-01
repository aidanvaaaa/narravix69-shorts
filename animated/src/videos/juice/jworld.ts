// "The Man Who Thought Lemon Juice Made Him Invisible": real photographed places (grounded 360 backdrops) + hero
// props the cast touches (teller counter, security cameras, lemons, the news screen, the lecture screen) + the bean-head cast.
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
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, BANK, COPS, KITCHEN, VAULT, NEWS, INTERRO, HALL, SECCAM, ease, clamp01, lerp } from "./jstory";
import { WHEELER, COP, DUNNING, ANCHOR, TELLER, TOURIST, juiceFace, lemon, instantCam, photoCard, moneyBag, glasses, newspaper, bulb, cctvTex, curveTex } from "./jparts";

const L = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; back?: boolean };

const DROP = (p: Pen) => { const g = p.g; g.fillStyle = "#ffe03a"; g.strokeStyle = "#1c1c22"; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 40, 32, 58); g.quadraticCurveTo(6, 40, 32, 4); g.fill(); g.stroke(); };
const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,250,0.9)"); gr.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const SOFT_SHADOW = () => ctex("mona_softsh", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, "rgba(20,12,8,0.7)"); gr.addColorStop(0.6, "rgba(20,12,8,0.45)"); gr.addColorStop(1, "rgba(20,12,8,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export class JWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private secLed: THREE.Mesh[] = [];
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
    void gold; void goldD; void ease;
    const paper = lam("jw_paper", () => ({ color: "#fbf6e6" })), dark = lam("jw_dark", () => ({ color: "#26282e" })), led = new THREE.MeshBasicMaterial({ color: "#ff3030" });
    /** a ceiling-hung security camera at x,y,z looking toward +z (slightly down) */
    const secCam = (x: number, y: number, z: number, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; R.add(g);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), metal); pole.position.y = 0.6; g.add(pole);
      const body = new THREE.Mesh(boxGeo(V(-0.09, -0.08, -0.22), V(0.09, 0.08, 0.12)), lam("jw_cam", () => ({ color: "#e8e8ea" }))); body.rotation.x = 0.35; body.castShadow = true; g.add(body);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), dark); lens.rotation.x = Math.PI / 2 + 0.35; lens.position.set(0, -0.045, 0.13); g.add(lens);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), led); l.position.set(0.06, 0.04, 0.12); g.add(l); this.secLed.push(l); return g; };
    const screen = (tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; R.add(g);
      const fr = new THREE.Mesh(boxGeo(V(-w / 2 - 0.05, -h / 2 - 0.05, -0.06), V(w / 2 + 0.05, h / 2 + 0.05, 0)), dark); fr.castShadow = true; g.add(fr);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); sc.position.z = 0.005; sc.layers.set(NOINK); g.add(sc); return g; };
    // ---- the bank lobby: teller counter with glass, two security cameras, a queue rope ----
    { const [X] = BANK;
      box(surf(A, "dark_paneled_wood", 0, "#d9b48a"), X - 1.9, 0, -3.0, X + 1.9, 1.1, -2.7, 0.8); box(surf(A, "marble_tiles", 0, "#f4f0e8"), X - 1.95, 1.1, -3.05, X + 1.95, 1.16, -2.62, 1.0);
      { const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.8), new THREE.MeshBasicMaterial({ color: "#dff2ff", transparent: true, opacity: 0.16, depthWrite: false })); gl.position.set(X, 1.56, -2.86); R.add(gl);
        for (let k = 0; k <= 4; k++) box(metal, X - 1.9 + k * 0.95 - 0.015, 1.16, -2.88, X - 1.9 + k * 0.95 + 0.015, 1.96, -2.84); box(metal, X - 1.9, 1.94, -2.88, X + 1.9, 1.97, -2.84); }
      secCam(SECCAM[0], SECCAM[1], SECCAM[2], 0); secCam(X - 1.6, 2.5, -1.4, 0.7);
      const gold2 = lam("jw_brass", () => ({ color: "#d9a520" }));
      for (const sx of [-1.4, -0.3]) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 10).translate(X + sx, 0.475, 0.2), gold2); b.add(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 16).translate(X + sx, 0.02, 0.2), gold2); }
      { const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(X - 1.4, 0.9, 0.2), V(X - 0.85, 0.62, 0.2), V(X - 0.3, 0.9, 0.2)), 20, 0.022, 8), lam("jw_rope", () => ({ color: "#1f3a7a" }))); R.add(rope); } }
    // ---- the robbery squad's office: a desk, coffee, a box of donuts ----
    { const [X] = COPS; P("metal_office_desk", X, 0, -2.55, { h: 0.78 }); box(paper, X - 0.5, 0.78, -2.6, X - 0.2, 0.84, -2.4);
      for (const dx of [0.2, 0.45]) b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 14).translate(X + dx, 0.835, -2.45), lam("jw_mug" + dx, () => ({ color: dx > 0.3 ? "#e2453c" : "#f4f4f4" })));
      box(lam("jw_donutbox", () => ({ color: "#f2e0c0" })), X - 0.1, 0.78, -2.75, X + 0.25, 0.83, -2.5);
      for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.018, 8, 16), lam("jw_donut" + (k % 2), () => ({ color: k % 2 ? "#e87ab0" : "#7a4a2a" }))); d.rotation.x = Math.PI / 2; d.position.set(X - 0.04 + (k % 2) * 0.12, 0.85, -2.7 + Math.floor(k / 2) * 0.12); R.add(d); } }
    // ---- the kitchen: a little table with a bowl of lemons ----
    { const [X] = KITCHEN; P("side_table_01", X + 0.75, 0, -1.6, { h: 0.72 });
      b.add(new THREE.SphereGeometry(0.16, 16, 10).scale(1, 0.45, 1).translate(X + 0.75, 0.76, -1.6), lam("jw_bowl", () => ({ color: "#3b7dd8" })));
      const lm = lam("jw_lemon", () => ({ color: "#ffd83a" }));
      for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.05, 12, 8).scale(1.25, 1, 1).translate(X + 0.68 + (k % 3) * 0.07, 0.82 + Math.floor(k / 3) * 0.04, -1.63 + (k % 2) * 0.06), lm);
      for (let k = 0; k < 3; k++) { const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.25, 1, 1), lm); h2.rotation.x = Math.PI; h2.position.set(X + 0.55 + k * 0.1, 0.78 + 0.04, -1.42); R.add(h2); } }
    // ---- the second bank: a cash cart ----
    { const [X] = VAULT; secCam(X + 0.6, 2.5, -2.4, 0);
      box(metal, X + 0.7, 0.3, -2.6, X + 1.5, 0.34, -2.1); for (const [dx, dz] of [[0.75, -2.55], [1.45, -2.55], [0.75, -2.15], [1.45, -2.15]]) box(metal, X + dx - 0.015, 0, dz - 0.015, X + dx + 0.015, 0.3, dz + 0.015);
      const cash = lam("jw_cash", () => ({ color: "#8fbf7a" })); for (let k = 0; k < 12; k++) box(cash, X + 0.75 + (k % 4) * 0.18, 0.34 + Math.floor(k / 4) * 0.07, -2.5 + (k % 2) * 0.17, X + 0.9 + (k % 4) * 0.18, 0.4 + Math.floor(k / 4) * 0.07, -2.38 + (k % 2) * 0.17); }
    // ---- the news studio: anchor desk + the big screen with the security footage ----
    { const [X] = NEWS; box(lam("jw_newsdesk", () => ({ color: "#2f5ab8" })), X - 1.2, 0, -2.2, X - 0.1, 0.78, -1.75); box(lam("jw_newstop", () => ({ color: "#e8ecf2" })), X - 1.25, 0.78, -2.25, X - 0.05, 0.82, -1.7);
      screen(cctvTex(), 1.6, 1.2, X + 0.75, 1.75, -2.6); box(dark, X + 0.7, 0, -2.7, X + 0.8, 1.15, -2.62); }
    // ---- the interview room: a table and a TV cart playing the tape ----
    { const [X] = INTERRO; P("metal_office_desk", X, 0, -2.6, { h: 0.76 });
      box(dark, X + 0.85, 0, -2.4, X + 1.45, 0.75, -2.0); screen(cctvTex(), 0.62, 0.47, X + 1.15, 1.02, -2.2, -0.35); box(lam("jw_tvbody", () => ({ color: "#3a3a40" })), X + 0.82, 0.75, -2.42, X + 1.48, 1.3, -2.1); }
    // ---- the lecture hall: the screen with the curve + a podium ----
    { const [X] = HALL; screen(curveTex(), 2.2, 1.375, X - 0.75, 1.9, -2.9); box(dark, X - 0.8, 0, -2.98, X - 0.7, 1.2, -2.92);
      box(surf(A, "dark_paneled_wood", 0, "#c9a07a"), X + 0.45, 0, -2.4, X + 1.0, 1.1, -2.0, 0.6); box(lam("jw_podtop", () => ({ color: "#5a3a22" })), X + 0.4, 1.1, -2.45, X + 1.05, 1.15, -1.95); }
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
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang; (m.material as THREE.MeshBasicMaterial).color.set(tint ?? "#ffffff").multiplyScalar(n === "blinds" ? 1.4 : 1); }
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
    for (const l of this.secLed) l.visible = Math.floor(t * 2) % 2 === 0;   // the REC light blinks
    const JF = (p: Pen) => juiceFace(p);
    const lookUp = -10;

    if (id === 1 || id === 17) { // HOOK / END: no mask, a face full of lemon juice, grinning right into the security camera
      const fam = id === 17 && t > at("famous2") - 0.15;
      person("wh", WHEELER, BANK[0], -1.25, fam ? "laugh" : "grin", { seed: 1, over: JF, overKey: "jf", pose: t > at("smiled") - 0.2 || id === 17 ? { r: mixP([1.55, -0.75], [1.4, -0.8], osc(10)), l: [1.3, 0.9, true] } : { l: [1.3, 0.9, true], r: [1.3, 0.9, true] }, headTilt: lookUp, hop: id === 1 ? hop(at("cameras"), 0.05) : 0 });
      if (id === 1 && t > 1.2) person("tl", TELLER, BANK[0] + 0.9, -3.25, "shock", { seed: 40, pose: HORROR });
      if (fam) for (let k = 0; k < 6; k++) if (hh(f * 7 + k, 3) > 0.7) flash([BANK[0] - 1.4 + hh(k, f) * 2.8, 1.2 + hh(k, f + 1) * 1.2, -0.4 + hh(k, f + 2) * 0.8], 0.6);
    } else if (id === 2 || id === 16) { // the police can't stop laughing
      const C: [number, number, number][] = [[-0.62, -1.9, 0], [0.15, -2.15, 1], [0.82, -1.85, 2]];
      for (const [x, z, k] of C) person("cop" + k, COP(k), COPS[0] + x, z, "laugh", { seed: 30 + k, pose: k === 1 ? { l: [0.4, 0.66, true], r: [0.4, 0.62, true] } : k === 0 ? { r: mixP([1.2, 0.3], [1.1, 0.55], osc(12)), l: [0.4, 0.66, true] } : { l: [0.3, -0.55, true], r: [0.4, 0.66, true] },
        headTilt: Math.sin(t * 14 + k) * 6 - 6, hop: Math.max(0, Math.sin(t * 12 + k * 2)) * 0.035, lean: Math.sin(t * 7 + k) * 0.05 });
    } else if (id === 3) { // McArthur Wheeler and his secret weapon
      const lm = t > at("lemon") - 0.2;
      person("wh", WHEELER, KITCHEN[0], -1.7, lm ? "grin" : "smile", { seed: 1, over: lm ? (p) => lemon(p, "r") : undefined, overKey: lm ? "lm" : "", pose: lm ? { r: [1.6, -0.75], l: [1.3, 0.9, true] } : { l: [0.4, 0.66, true], r: [0.4, 0.62, true] }, hop: hop(at("lemon"), 0.06) });
      sparkle([KITCHEN[0] + 0.35, 2.05, -1.6], 0.3, at("lemon"));
    } else if (id === 4) { // invisible ink... so rub it on your face
      const rub = t > at("rub") - 0.1, ok = t > at("see") - 0.2;
      person("wh", WHEELER, KITCHEN[0], -1.7, ok ? "grin" : rub ? "smile_closed" : "smile", { seed: 1, over: (p) => { if (rub) JF(p); lemon(p, "r", rub ? osc(16) : 0); }, overKey: rub ? "jl" + q(osc(16), 3) : "l",
        pose: ok ? { r: [1.6, -0.75], l: [1.3, 0.9, true] } : rub ? { r: mixP([0.45, -0.58, true], [0.35, -0.48, true], osc(16)), l: [1.3, 0.9, true] } : { r: [0.9, 0.2], l: [0.9, 0.35] }, headTilt: rub && !ok ? 8 : 0 });
    } else if (id === 5) { // he wasn't stupid: he tested it first
      person("wh", WHEELER, KITCHEN[0], -1.7, t > at("tested") ? "grin" : "stern", { seed: 1, over: JF, overKey: "jf", pose: { r: mixP([0.75, -0.72, true], [0.8, -0.7, true], osc(10)), l: [1.3, 0.9, true] }, headTilt: 8 });
    } else if (id === 6) { // covered in juice, grabs the instant camera, SNAP
      const cam2 = t > at("grabbed") - 0.1, snap = at("snapped") + 0.05;
      person("wh", WHEELER, KITCHEN[0], -1.7, t > snap ? "smile_closed" : cam2 ? "grin" : "pained", { seed: 1, over: (p) => { JF(p); if (cam2) instantCam(p, "r"); else { lemon(p, "r", osc(18)); lemon(p, "l", osc(18, 1)); } }, overKey: cam2 ? "jc" : "jll" + q(osc(18), 3),
        pose: cam2 ? { r: [1.0, -0.62], l: [1.3, 0.9, true] } : HORROR, headTilt: cam2 ? 6 : Math.sin(t * 9) * 5 });
      if (t > snap && t < snap + 0.18) flash([KITCHEN[0] + 0.3, 1.75, -1.5], 1.6);
      if (!cam2) for (let k = 0; k < 3; k++) { const u = ((t * 2.2 + k * 0.33) % 1); fxc.push({ key: "drop", cw: 64, ch: 64, draw: DROP, at: [KITCHEN[0] - 0.12 + k * 0.12, 1.3 - u * 0.5, -1.62], w: 0.06, h: 0.08 }); }
    } else if (id === 7) { // the photo... no face in it. PROOF.
      const pr = t > at("proof") - 0.1;
      person("wh", WHEELER, KITCHEN[0] + 0.1, -1.7, pr ? "laugh" : t > at("face2") ? "shock" : "neutral", { seed: 1, over: (p) => { JF(p); photoCard(p, "r"); }, overKey: "jp", pose: pr ? { r: [1.6, -0.7], l: [1.75, -0.8] } : { r: [0.9, -0.3], l: [1.3, 0.9, true] }, hop: hop(at("proof"), 0.1) });
      sparkle([KITCHEN[0] + 0.45, 2.0, -1.6], 0.32, at("proof"));
    } else if (id === 8) { // into the bank: eyes burning... squinting... smiling at every camera
      const stop = at("squinting"), u = clamp01((t - T0) / (stop - T0)), walking = u < 1, sm = t > at("smiled2") - 0.1;
      person("wh", WHEELER, lerp(BANK[0] + 0.95, BANK[0] - 0.15, u), -1.8, sm ? "grin" : walking ? "pained" : "smile_closed", { seed: 1, side: walking, mode: walking ? "march" : "stand", mirror: true, phase: (t * 1.1) % 1, over: JF, overKey: "jf",
        pose: sm ? { r: mixP([1.55, -0.75], [1.4, -0.8], osc(10)), l: [1.3, 0.9, true] } : walking ? undefined : { r: [0.35, -0.5, true], l: [1.3, 0.9, true] }, headTilt: sm ? lookUp : 0 });
      person("tl", TELLER, BANK[0] + 0.7, -3.25, sm ? "shock" : "neutral", { seed: 40, pose: sm ? HORROR : undefined });
      if (!sm && t > at("burning") - 0.2) sweat([BANK[0] + 0.1 + lerp(1.1, 0, u), 1.6, -1.7], at("burning"));
    } else if (id === 9) { // a second bank: same smile
      person("wh", WHEELER, VAULT[0], -1.8, "grin", { seed: 1, over: (p) => { JF(p); moneyBag(p); }, overKey: "jm", pose: { r: [1.55, -0.75], l: [0.6, 0.45] }, headTilt: lookUp, hop: hop(at("smile"), 0.06) });
      sparkle([VAULT[0] + 0.35, 1.95, -1.7], 0.3, at("smile"));
    } else if (id === 10) { // the news: the footage, crystal clear
      person("anc", ANCHOR, NEWS[0] - 0.65, -2.45, t > at("crystal") ? "shock" : "smile", { seed: 41, pose: t > at("footage") - 0.2 ? { r: [2.2, 0.0], l: [0.9, 0.5] } : { l: [0.9, 0.5], r: [0.9, 0.5] }, headTilt: 6 });
    } else if (id === 11) { // police show him the tapes: total shock
      const sh2 = t > at("shock") - 0.15;
      person("wh", WHEELER, INTERRO[0] - 0.45, -1.85, sh2 ? "shock" : "smile", { seed: 1, pose: sh2 ? HORROR : { l: [1.3, 0.9, true], r: [1.3, 0.9, true] }, hop: hop(at("shock"), 0.1), lean: sh2 ? recoil(at("shock"), 0.1) : 0 });
      person("cop", COP(1), INTERRO[0] + 0.55, -2.3, "stern", { seed: 31, pose: { r: [2.2, 0.15], l: [1.3, 0.9, true] }, headTilt: -6 });
    } else if (id === 12) { // "But I wore the juice!"
      person("wh", WHEELER, INTERRO[0] - 0.45, -1.85, inQuote() ? (talking() ? "shock" : "pained") : "pained", { seed: 1, pose: HANDS_UP, headTilt: Math.sin(t * 6) * 6, hop: hop(at("wore"), 0.08), blink: false });
    } else if (id === 13) { // You see... he probably aimed it at the ceiling
      const up = t > at("aimed") - 0.15, snap = at("ceiling");
      person("wh", WHEELER, KITCHEN[0], -1.7, up ? "smile_closed" : "smile", { seed: 1, over: (p) => { JF(p); instantCam(p, "r"); }, overKey: "jc", pose: up ? { r: [1.75, -0.85] , l: [1.3, 0.9, true] } : { r: [1.0, -0.62], l: [1.3, 0.9, true] }, headTilt: up ? 10 : 0 });
      if (t > snap && t < snap + 0.18) flash([KITCHEN[0] + 0.35, 2.55, -1.6], 1.4);
    } else if (id === 14) { // Professor Dunning reads about him... wonders
      const idea = t > at("clueless2") - 0.1;
      person("dun", DUNNING, HALL[0], -1.7, idea ? "grin" : t > at("wondered") ? "stern" : "neutral", { seed: 42, over: (p) => { glasses(p); if (!idea) newspaper(p); else bulb(p); }, overKey: idea ? "gb" : "gn",
        pose: idea ? { r: [1.6, -0.7], l: [1.3, 0.9, true] } : t > at("wondered") ? { r: [0.75, 0.5], l: [0.3, -0.42, true] } : { r: [0.75, 0.5], l: [0.75, 0.5] }, headTilt: t > at("wondered") && !idea ? 10 : 0, hop: hop(at("clueless2"), 0.08) });
      if (idea) sparkle([HALL[0] + 0.05, 2.25, -1.6], 0.35, at("clueless2"));
    } else if (id === 15) { // the study: one of the most famous ideas in psychology (applause)
      const clap = t > at("famous") - 0.2;
      person("dun", DUNNING, HALL[0] + 0.15, -2.35, clap ? "laugh" : "smile", { seed: 42, over: glasses, overKey: "g", pose: { r: [2.2, -0.2], l: [1.3, 0.9, true] }, hop: hop(at("effect"), 0.06) });
      for (let k = 0; k < 4; k++) { const x = HALL[0] - 2.05 + k * 0.45, z = -1.15 + (k % 2) * 0.4;
        person("st" + k, TOURIST(k + 2), x, z, "laugh", { seed: 90 + k, back: true, pose: clap ? { l: [0.35 + 0.25 * osc(14, k), 0.4, true], r: [0.35 + 0.25 * osc(14, k), 0.4, true] } : undefined, headTilt: 0 }); }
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

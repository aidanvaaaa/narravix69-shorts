// "The Dog Nobody Wanted": real photographed snowfields, forests and rooms (grounded 360 backdrops), a driving blizzard,
// the dog team (2D huskies like the cast), the sled, the frozen sea that cracks apart, Balto's statue.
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
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, STORM, TEAM, teamLead, teamDir, TOWN, HOSP, FIELD, TRAIL, HOUSE, ICE, SHORE, HILL, PARK, ease, clamp01, lerp } from "./tstory";
import { BD_SPLIT, PLANE, ROOM } from "./tstory";
import { SEPPALA, MUSHER, SICKKID, DOCTOR, NEWSBOY, TOURIST, furHood, serumBox, newspaperBalto, camFlash, drawDog, drawShard, crackTex, DogCoat, TOGO_COAT, BALTO_COAT, COATS, BRONZE } from "./tparts";

const L = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; back?: boolean };

// (DROP unused here)
const DROP = (p: Pen) => { const g = p.g; g.fillStyle = "#ffe03a"; g.strokeStyle = "#1c1c22"; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 40, 32, 58); g.quadraticCurveTo(6, 40, 32, 4); g.fill(); g.stroke(); };
const FLASH = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,250,0.9)"); gr.addColorStop(1, "rgba(255,255,240,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const SOFT_SHADOW = () => ctex("mona_softsh", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, "rgba(20,12,8,0.7)"); gr.addColorStop(0.6, "rgba(20,12,8,0.45)"); gr.addColorStop(1, "rgba(20,12,8,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export class TWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private snow!: THREE.Points; private snowBase!: Float32Array; private blobs: THREE.Mesh[] = []; private sled!: THREE.Group; private gang!: THREE.Mesh;
  private trails: THREE.Mesh[] = [];
  private slabs: { m: THREE.Mesh; x: number; z: number; dx: number; dz: number; r: number }[] = []; private crack!: THREE.Mesh; private glass!: THREE.Mesh; private bds2: THREE.Mesh[] = [];
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; mm.fog = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.34, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);

    const b = new Batch();
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const P = (n: Parameters<typeof prop>[1], x: number, y: number, z: number, o: Parameters<typeof prop>[5] = {}) => { const g = prop(A, n, x, y, z, o); R.add(g); return g; };
    const gold = surf(A, "laminate_floor_02", 0, "#ffc94a", { nor: 1.6 }), goldD = surf(A, "laminate_floor_02", 0, "#d99a2a", { nor: 1.6 }), metal = lam("mn_metal", () => ({ color: "#8a8e96" }));
    const leather = surf(A, "laminate_floor_02", 0, "#b0743e", { nor: 0.8 }), wood = surf(A, "dark_paneled_wood", 0, "#c9a07a");
    void gold; void goldD; void ease;
    const white = lam("tw_white", () => ({ color: "#f2f4f6" })), wood2 = surf(A, "laminate_floor_02", 0, "#b98a5a", { nor: 0.8 }), red = lam("tw_red", () => ({ color: "#c83a2e" }));
    // ---- driving snow: points around the camera, moved by the wind each frame ----
    { const N = 6000, pos = new Float32Array(N * 3); this.snowBase = new Float32Array(N * 3);
      for (let k = 0; k < N; k++) { this.snowBase[k * 3] = (hh(k, 1) - 0.5) * 16; this.snowBase[k * 3 + 1] = hh(k, 2) * 7; this.snowBase[k * 3 + 2] = (hh(k, 3) - 0.5) * 16; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const st = ctex("togo_flake", 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
      this.snow = new THREE.Points(g, new THREE.PointsMaterial({ map: st, size: 0.05, transparent: true, depthWrite: false, sizeAttenuation: true, fog: false, opacity: 0.9 })); this.snow.frustumCulled = false; this.snow.layers.set(NOINK); R.add(this.snow); }
    // ---- tracks in the snow: runner lines + paw prints (team), small paw prints (puppy) ----
    { const mk = (key: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => { const tx = ctex(key, 256, 256, draw).clone(); tx.needsUpdate = true; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.85 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.visible = false; R.add(m); this.trails.push(m); };
      const paw = (g: CanvasRenderingContext2D, x: number, y: number, s2: number) => { g.beginPath(); g.ellipse(x, y, 6 * s2, 7 * s2, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-6, -9], [-2, -12], [2, -12], [6, -9]]) { g.beginPath(); g.arc(x + dx * s2, y + dy * s2, 2.4 * s2, 0, 7); g.fill(); } };
      mk("togo_trackTeam", (g, r) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "rgba(120,140,170,0.55)"; g.fillRect(0, 70, 256, 7); g.fillRect(0, 179, 256, 7);
        g.fillStyle = "rgba(110,130,160,0.5)"; for (let k = 0; k < 26; k++) paw(g, r() * 256, 95 + r() * 66, 1.0); });
      mk("togo_trackPup", (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "rgba(110,130,160,0.6)"; for (let k = 0; k < 6; k++) { g.save(); g.translate(20 + k * 42, k % 2 ? 100 : 156); g.rotate(Math.PI / 2); paw(g, 0, 0, 1.3); g.restore(); } }); }
    // ---- soft blob shadows under the dogs ----
    for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.45), new THREE.MeshBasicMaterial({ map: SOFT_SHADOW(), transparent: true, depthWrite: false, opacity: 0.5 })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; R.add(m); this.blobs.push(m); }
    // ---- the sled (basket, runners, handlebar, the serum crate) + the gangline ----
    { this.sled = new THREE.Group(); R.add(this.sled); const add = (m: THREE.Mesh) => { m.castShadow = true; this.sled.add(m); return m; };
      for (const sx of [-0.28, 0.28]) { add(new THREE.Mesh(boxGeo(V(sx - 0.02, 0.0, -0.75), V(sx + 0.02, 0.04, 0.55)), wood2)); add(new THREE.Mesh(boxGeo(V(sx - 0.02, 0.04, -0.7), V(sx + 0.02, 0.45, -0.66)), wood2)); add(new THREE.Mesh(boxGeo(V(sx - 0.02, 0.04, 0.3), V(sx + 0.02, 0.45, 0.34)), wood2));
        add(new THREE.Mesh(boxGeo(V(sx - 0.02, 0.45, -0.72), V(sx + 0.02, 1.0, -0.68)), wood2)); }
      add(new THREE.Mesh(boxGeo(V(-0.3, 0.98, -0.72), V(0.3, 1.02, -0.68)), wood2)); add(new THREE.Mesh(boxGeo(V(-0.3, 0.3, -0.7), V(0.3, 0.34, 0.34)), wood2));
      for (let k = 0; k < 5; k++) add(new THREE.Mesh(boxGeo(V(-0.3, 0.34, -0.6 + k * 0.22), V(0.3, 0.36, -0.52 + k * 0.22)), wood2));
      const crate = add(new THREE.Mesh(boxGeo(V(-0.2, 0.36, -0.25), V(0.2, 0.62, 0.15)), lam("tw_crate", () => ({ color: "#c8a070" })))); void crate;
      add(new THREE.Mesh(boxGeo(V(-0.04, 0.36, -0.26), V(0.04, 0.63, 0.16)), red)); add(new THREE.Mesh(boxGeo(V(-0.21, 0.46, -0.26), V(0.21, 0.52, 0.16)), red));
      add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16, Math.PI), wood2)).position.set(0, 0.04, 0.55);
      this.gang = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), lam("tw_rope", () => ({ color: "#6a4a2a" }))); R.add(this.gang); }
    // ---- the hospital: three little beds ----
    { const [X] = HOSP; for (const [x, z] of [[-1.15, -2.0], [0.0, -2.2], [1.15, -2.0]] as [number, number][]) {
        box(white, X + x - 0.42, 0, z - 0.9, X + x + 0.42, 0.42, z + 0.9); box(lam("tw_matt", () => ({ color: "#ffffff" })), X + x - 0.4, 0.42, z - 0.88, X + x + 0.4, 0.55, z + 0.88);
        box(lam("tw_blanket" + x, () => ({ color: x < 0 ? "#7fa7d9" : x > 0 ? "#e8a0b0" : "#9ad0a0" })), X + x - 0.42, 0.5, z - 0.1, X + x + 0.42, 0.6, z + 0.9);
        box(metal, X + x - 0.44, 0, z - 0.95, X + x + 0.44, 0.95, z - 0.9); } }
    // ---- the frozen plane ----
    { const [X] = PLANE, pl = new THREE.Group(); pl.position.set(X, 0, -1.6); pl.rotation.y = 0.5; R.add(pl); const red2 = lam("tw_plane", () => ({ color: "#a83a2e" })), snowC = lam("tw_snowcap", () => ({ color: "#ffffff" }));
      const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g, m); me.castShadow = true; pl.add(me); return me; };
      add(boxGeo(V(-1.6, 0.55, -0.32), V(1.4, 1.15, 0.32)), red2); add(boxGeo(V(-0.6, 1.55, -2.3), V(0.3, 1.62, 2.3)), red2); add(boxGeo(V(-0.6, 0.6, -2.1), V(0.3, 0.66, 2.1)), red2);
      add(boxGeo(V(-0.6, 1.62, -2.3), V(0.3, 1.72, 2.3)), snowC); add(boxGeo(V(-1.6, 1.15, -0.32), V(0.0, 1.25, 0.32)), snowC);
      for (const z of [-1.6, 1.6]) for (const x of [-0.5, 0.2]) add(boxGeo(V(x - 0.02, 0.66, z - 0.02), V(x + 0.02, 1.55, z + 0.02)), metal);
      add(boxGeo(V(-1.75, 0.8, -0.04), V(-1.4, 1.5, 0.04)), red2); add(boxGeo(V(-1.75, 0.95, -0.8), V(-1.45, 1.0, 0.8)), red2);
      add(boxGeo(V(1.4, 0.75, -0.08), V(1.48, 1.0, 0.08)), metal); add(boxGeo(V(1.48, 0.86, -0.85), V(1.52, 0.92, 0.85)), lam("tw_prop", () => ({ color: "#5a3a22" })));
      for (const z of [-0.5, 0.5]) { const w = add(new THREE.TorusGeometry(0.22, 0.07, 8, 16), metal); w.position.set(0.6, 0.22, z); add(new THREE.SphereGeometry(0.4, 12, 8).scale(1.2, 0.55, 1), snowC).position.set(0.6, 0.05, z); }
      const ice = lam("tw_icicle", () => ({ color: "#dff2ff" })); for (let k = 0; k < 14; k++) { const c = add(new THREE.ConeGeometry(0.03, 0.18 + hh(k) * 0.15, 6), ice); c.rotation.x = Math.PI; c.position.set(-0.55 + hh(k, 2) * 0.8, 1.5 - 0.1, -2.2 + k * 0.32); } }
    // ---- the cabin (outside, in the snow): log wall, a window Togo bursts out of, snow on the roof ----
    { const [X] = HOUSE, wx = X, wy = 1.1, wz = -2.4;
      const logs = surf(A, "wood_planks_dirt", 0, "#9a6a42", { nor: 1.2 }), trim = surf(A, "laminate_floor_02", 0, "#7a4a2a"), snowM = lam("tw_snowcap2", () => ({ color: "#f6f8fb" }));
      box(logs, wx - 2.4, 0, wz - 0.35, wx - 0.55, 2.7, wz, 0.9); box(logs, wx + 0.55, 0, wz - 0.35, wx + 2.4, 2.7, wz, 0.9);
      box(logs, wx - 0.55, 0, wz - 0.35, wx + 0.55, wy - 0.6, wz, 0.9); box(logs, wx - 0.55, wy + 0.6, wz - 0.35, wx + 0.55, 2.7, wz, 0.9);
      for (let k = 0; k < 11; k++) { const y = 0.12 + k * 0.245; const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.9, 10), logs); lg.rotation.z = Math.PI / 2; lg.position.set(wx, y, wz + 0.02); lg.castShadow = true;
        if (y > wy - 0.62 && y < wy + 0.62) { const l1 = lg.clone(); l1.scale.y = 0.38; l1.position.x = wx - 1.48; R.add(l1); const l2 = lg.clone(); l2.scale.y = 0.38; l2.position.x = wx + 1.48; R.add(l2); } else R.add(lg); }
      box(trim, wx - 0.62, wy - 0.68, wz - 0.05, wx + 0.62, wy - 0.56, wz + 0.2); box(trim, wx - 0.62, wy + 0.56, wz - 0.05, wx + 0.62, wy + 0.68, wz + 0.14); box(trim, wx - 0.62, wy - 0.6, wz - 0.05, wx - 0.52, wy + 0.6, wz + 0.14); box(trim, wx + 0.52, wy - 0.6, wz - 0.05, wx + 0.62, wy + 0.6, wz + 0.14);
      box(trim, wx - 0.02, wy - 0.56, wz - 0.03, wx + 0.02, wy + 0.56, wz + 0.05); box(trim, wx - 0.52, wy - 0.02, wz - 0.03, wx + 0.52, wy + 0.02, wz + 0.05);
      box(snowM, wx - 0.64, wy - 0.56, wz + 0.02, wx + 0.64, wy - 0.5, wz + 0.24);
      this.glass = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.12), new THREE.MeshBasicMaterial({ color: "#cfe6f8", transparent: true, opacity: 0.35, depthWrite: false })); this.glass.position.set(wx, wy, wz + 0.01); R.add(this.glass);
      const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.12), new THREE.MeshBasicMaterial({ color: "#f2b860" })); inside.position.set(wx, wy, wz - 0.3); R.add(inside);   // warm lamplight inside
      box(trim, wx - 2.6, 2.7, wz - 1.2, wx + 2.6, 2.82, wz + 0.5); box(snowM, wx - 2.65, 2.82, wz - 1.2, wx + 2.65, 3.02, wz + 0.55);
      for (let k = 0; k < 9; k++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16 + hh(k, 7) * 0.2, 6), lam("tw_icicle", () => ({ color: "#dff2ff" }))); ic.rotation.x = Math.PI; ic.position.set(wx - 2.3 + k * 0.58, 2.6, wz + 0.48); R.add(ic); }
      for (const [x, sz] of [[-1.6, 0.55], [1.4, 0.7], [2.3, 0.5]] as [number, number][]) { const m = new THREE.Mesh(new THREE.SphereGeometry(sz, 14, 8).scale(1.6, 0.45, 1), snowM); m.position.set(wx + x, 0, wz + 0.3); R.add(m); }
      P("wooden_crate_01", wx - 1.15, 0, wz + 0.45, { h: 0.5, ry: 0.4 }); }

    // ---- the frozen sea's crack (decal) ----
    { this.crack = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false })); this.crack.rotation.x = -Math.PI / 2; this.crack.renderOrder = 3; this.crack.visible = false; R.add(this.crack); }
    // ---- the shore: black water under a sheet of ice slabs that will crack apart ----
    { const [X] = SHORE; const water = new THREE.Mesh(new THREE.PlaneGeometry(44, 34), lam("tw_water", () => ({ color: "#0e2433" }))); water.rotation.x = -Math.PI / 2; water.position.set(X, 0.005, -17); R.add(water);
      const snowTop = ctex("togo_snowtop", 256, 256, (g, r) => { g.fillStyle = "#f4f8fc"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "200,215,235" : "255,255,255"},${0.25 + r() * 0.4})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); } });
      snowTop.wrapS = snowTop.wrapT = THREE.RepeatWrapping;
      const topM = lam("tw_floeTop", () => ({ map: snowTop })), sideM = lam("tw_floeSide", () => ({ color: "#7fb4d8" }));
      const NI = 9, NJ = 7, cell = 3.0, node = (i: number, j: number): [number, number] => [X - 13 + i * cell + (i > 0 && i < NI ? (hh(i * 13 + j, 1) - 0.5) * 1.6 : 0), -3.6 - j * cell + (j > 0 ? (hh(i * 7 + j * 3, 2) - 0.5) * 1.6 : 0)];
      for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
        const q2 = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)], cx = q2.reduce((a2, p2) => a2 + p2[0], 0) / 4, cz = q2.reduce((a2, p2) => a2 + p2[1], 0) / 4;
        const sh = new THREE.Shape(q2.map(([x2, z2]) => new THREE.Vector2(x2 - cx, -(z2 - cz))));
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.05, bevelSegments: 1 }); g.rotateX(-Math.PI / 2);
        const uv = g.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 2.5, uv.getY(k) / 2.5);
        const m = new THREE.Mesh(g, [topM, sideM]); m.castShadow = true; m.receiveShadow = true; m.position.set(cx, -0.08, cz); R.add(m);
        const dx = cx - X, dz = cz + 8; const n = Math.hypot(dx, dz) || 1; this.slabs.push({ m, x: cx, z: cz, dx: dx / n, dz: dz / n - 0.5, r: (hh(i, j) - 0.5) * 0.6 }); } }
    // ---- Central Park: Balto's statue (granite pedestal + plaque) ----
    { const [X] = PARK; box(surf(A, "marble_tiles", 0, "#9a9aa0", { nor: 0.8 }), X - 0.6, 0, -2.3, X + 0.6, 1.0, -1.7, 0.6); box(surf(A, "marble_tiles", 0, "#86868c", { nor: 0.8 }), X - 0.7, 0, -2.4, X + 0.7, 0.15, -1.6, 0.6);
      const pl = ctex("togo_plaque", 256, 96, (g) => { g.fillStyle = "#6a5a2a"; g.fillRect(0, 0, 256, 96); g.strokeStyle = "#d9b44a"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 84); g.fillStyle = "#e8d080"; g.font = "900 46px Georgia, serif"; g.textAlign = "center"; g.fillText("BALTO", 128, 64); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), lam("tw_plaque", () => ({ map: pl }))); m.position.set(X, 0.6, -1.695); R.add(m); }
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
    { let [bn, u0, tint] = SHOT_BD[id]; let sa = s.t0, sb = s.b / FPS;
      const sp = BD_SPLIT[id]; if (sp) { if (t >= sp[0]) { sa = sp[0]; [bn, u0, tint] = [sp[1], sp[2], sp[3]]; } else sb = sp[0]; }
      if (id === 10) { if (t >= KW.wind - 0.12) sa = KW.wind - 0.12; else sb = KW.wind - 0.12; }
      if (id === 12) { const cuts = [KW.screamed - 0.18, KW.pulling - 0.45]; for (const c2 of cuts) { if (t >= c2) sa = c2; else { sb = Math.min(sb, c2); break; } } }
      const c0 = camAt(Math.round(((sa + sb) / 2) * FPS)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang; (m.material as THREE.MeshBasicMaterial).color.set(tint ?? "#ffffff").multiplyScalar(n === "blinds" ? 1.4 : n === "fireplace" ? 1.9 : 1); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    // ---- light: warm key from the windows, soft cool shade (night closet = dim and blue) ----
    const night = false; const [snowAmt, fogAmt] = STORM[id] ?? [0, 0];
    const sunDir = V(-0.55, 0.62, 0.56).normalize();
    this.hemi.intensity = night ? 0.25 : 0.55; this.hemi.color.set("#ffeedd"); this.hemi.groundColor.set("#8a80b0"); this.sun.color.set(fogAmt > 0.3 ? "#dfe8ff" : id === 15 || id === 19 ? "#ffcf98" : "#fff0dc"); this.sun.intensity = fogAmt > 0.3 ? 1.4 : 2.3;
    this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -7; scam.right = 7; scam.top = 7; scam.bottom = -7; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(1.55, 1.42, 1.26); TONE.uShadeCol.value.set(0.52, 0.47, 0.62); TONE.uShadeLift.value.set(0.03, 0.03, 0.06);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.05;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    scene.fog = fogAmt > 0 ? new THREE.Fog("#dfe6ee", 1.5, lerp(70, 7, fogAmt)) : null; scene.background = new THREE.Color("#1a1a20");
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
    // the blizzard: snow streams past the lens
    { const pa = this.snow.geometry.attributes.position as THREE.BufferAttribute, arr = pa.array as Float32Array, N = arr.length / 3, wind = 3 + snowAmt * 9, fall = 1.2 + snowAmt * 1.5;
      const showN = Math.floor(N * snowAmt); this.snow.visible = snowAmt > 0; (this.snow.material as THREE.PointsMaterial).size = 0.035 + snowAmt * 0.03;
      const wrap = (v: number, w: number) => ((v % w) + w) % w - w / 2;
      for (let k = 0; k < N; k++) { if (k >= showN) { arr[k * 3 + 1] = -100; continue; }
        arr[k * 3] = cam.position.x + wrap(this.snowBase[k * 3] - wind * t, 16); arr[k * 3 + 1] = ((this.snowBase[k * 3 + 1] - fall * t) % 7 + 7) % 7; arr[k * 3 + 2] = cam.position.z + wrap(this.snowBase[k * 3 + 2] + Math.sin(t * 0.7 + k) * 0.4, 16); }
      pa.needsUpdate = true; }
    const camRight = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    let bi = 0;
    /** a dog (fx card) standing on the ground at x,z, facing direction dir (world xz) or facing right on screen */
    const dog = (key: string, c: DogCoat, x: number, z: number, o: { run?: boolean; ph?: number; mood?: "brave" | "happy" | "sad" | "alert"; old?: boolean; frost?: number; pup?: boolean; scale?: number; dir?: V3; faceLeft?: boolean; y?: number; hop?: number }) => {
      const sc = o.scale ?? 1, W = 1.25 * sc, H = 0.94 * sc, ph = q(o.ph ?? 0, 10), mood = o.mood ?? "alert";
      const left = o.dir ? o.dir[0] * camRight.x + o.dir[2] * camRight.z < 0 : !!o.faceLeft;
      fxc.push({ key: `dog|${key}|${o.run ? 1 : 0}|${ph}|${mood}|${o.old ? 1 : 0}|${q(o.frost ?? 0, 2)}|${o.pup ? 1 : 0}`, cw: 640, ch: 480, draw: (pp) => drawDog(pp, c, ph, !!o.run, mood, !!o.old, o.frost ?? 0, !!o.pup), at: [x, (o.y ?? 0) + H / 2 - H * 50 / 480 + (o.hop ?? 0), z], w: left ? -W : W, h: H });
      if (bi < this.blobs.length && (o.y ?? 0) < 0.3) { const b2 = this.blobs[bi++]; b2.visible = true; b2.position.set(x, 0.012, z); b2.scale.set(W * 0.75, W * 0.75, 1); b2.rotation.z = 0; }
    };
    /** the whole team: Togo in the lead, three pairs behind, the sled and the musher on the runners */
    const team = (id2: number, opt: { musher?: Outfit; mushKey?: string; frost?: number; old?: boolean; moodLead?: "brave" | "happy" | "sad" | "alert"; run?: boolean; seppExpr?: Expr; seppPose?: Pz; overM?: (p: Pen) => void } = {}) => {
      const p = teamLead(id2, t), d = teamDir(id2), sx = -d[2], sz = d[0], run = opt.run ?? true;
      dog("togo", TOGO_COAT, p[0], p[2], { run, ph: (t * 2.6) % 1, mood: opt.moodLead ?? "brave", old: opt.old ?? true, frost: opt.frost, dir: d });
      for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const off = 0.85 * (k + 1), x = p[0] - d[0] * off + sx * sd * 0.3, z = p[2] - d[2] * off + sz * sd * 0.3;
        dog("t" + k + sd, COATS[(k * 2 + (sd > 0 ? 1 : 0)) % COATS.length], x, z, { run, ph: (t * 2.6 + k * 0.23 + (sd > 0 ? 0.5 : 0)) % 1, mood: "brave", frost: opt.frost, dir: d }); }
      const sledC = [p[0] - d[0] * 3.25, 0, p[2] - d[2] * 3.25];
      { const T2 = TEAM[id2]; const st: V3 = [T2.p0[0] - d[0] * 3.9, 0, T2.p0[2] - d[2] * 3.9]; const far: V3 = [st[0] - d[0] * 40, 0, st[2] - d[2] * 40]; trail(0, far, [p[0] - d[0] * 0.2, 0, p[2] - d[2] * 0.2], 1.0); }
      this.sled.visible = true; this.sled.position.set(sledC[0], 0, sledC[2]); this.sled.rotation.set(0, Math.atan2(d[0], d[2]), run ? Math.sin(t * 9) * 0.02 : 0);
      const front: V3 = [sledC[0] + d[0] * 0.55, 0.42, sledC[2] + d[2] * 0.55], tip: V3 = [p[0], 0.42, p[2]];
      this.gang.visible = true; const len = Math.hypot(tip[0] - front[0], tip[2] - front[2]); this.gang.position.set((front[0] + tip[0]) / 2, 0.42, (front[2] + tip[2]) / 2); this.gang.scale.set(1, len, 1); this.gang.rotation.set(Math.PI / 2, 0, 0); this.gang.rotation.set(0, 0, 0); this.gang.lookAt(tip[0], 0.42, tip[2]); this.gang.rotateX(Math.PI / 2);
      const mx = p[0] - d[0] * 3.95, mz = p[2] - d[2] * 3.95, leftM = d[0] * camRight.x + d[2] * camRight.z < 0;
      person(opt.mushKey ?? "sepp", opt.musher ?? SEPPALA, mx, mz, opt.seppExpr ?? "stern", { seed: 1, mirror: leftM, y: 0.04, over: opt.overM ?? ((pp) => furHood(pp, opt.frost ?? 0)), overKey: "fh" + q(opt.frost ?? 0, 2), pose: opt.seppPose ?? { l: [0.9, 0.55], r: [0.9, 0.55] }, lean: run ? 0.06 : 0, headTilt: run ? Math.sin(t * 9) * 3 : undefined });
    };
    this.sled.visible = false; this.gang.visible = false; this.crack.visible = false; this.glass.visible = true;
    for (const tr of this.trails) tr.visible = false;
    const trail = (k: number, a: V3, b2: V3, w: number) => { const m = this.trails[k], len = Math.hypot(b2[0] - a[0], b2[2] - a[2]); if (len < 0.05) return;
      m.visible = true; m.position.set((a[0] + b2[0]) / 2, 0.01, (a[2] + b2[2]) / 2); m.rotation.set(-Math.PI / 2, 0, -Math.atan2(b2[2] - a[2], b2[0] - a[0])); m.scale.set(len, w, 1);
      (m.material as THREE.MeshBasicMaterial).map!.repeat.set(len / (w * 1.0), 1); };
    for (const sl of this.slabs) { sl.m.position.set(sl.x, -0.08, sl.z); sl.m.rotation.set(0, 0, 0); sl.m.visible = id === 13 || id === 14; }
    const HOOD = (pp: Pen) => furHood(pp, 0);

    if (id === 1) { // HOOK: the team bursts out of the whiteout straight at us
      team(1, { frost: 0.8, moodLead: "brave", seppExpr: "stern" });
    } else if (id === 2 || id === 16) { // the sick kids (and later, saved)
      const ok = id === 16;
      [[-1.15, -1.75], [0.0, -1.95], [1.15, -1.75]].forEach(([x, z], k) => person("kid" + k, SICKKID(k), HOSP[0] + x, z, ok ? (k === 1 ? "laugh" : "grin") : (t + k * 0.7) % 2 < 0.4 ? "pained" : "nervous", { seed: 50 + k, mode: "sit", y: 0.47, pose: ok ? { l: [1.75, -0.8], r: [1.75, -0.8] } : { l: [0.4, 0.62, true], r: [0.35, -0.5, true] }, hop: ok ? Math.max(0, Math.sin(t * 8 + k)) * 0.04 : 0, headTilt: ok ? Math.sin(t * 5 + k) * 6 : -6 }));
      person("doc", DOCTOR, HOSP[0] + 0.62, -1.2, ok ? "laugh" : t > at("away") - 0.2 ? "pained" : "nervous", { seed: 60, over: ok ? serumBox : undefined, overKey: ok ? "sb" : "", pose: ok ? { r: [1.6, -0.75], l: [1.3, 0.9, true] } : { l: [0.4, 0.62, true], r: [0.35, -0.5, true] }, headTilt: !ok && t > at("away") - 0.2 ? Math.sin(t * 7) * 8 : 0 });
      if (ok) for (let k = 0; k < 3; k++) heart([HOSP[0] - 1.15 + k * 1.15, 1.75, -1.6], at("stopped") - 0.3 + k * 0.15);
    } else if (id === 3) { // flying was too risky in that cold
      person("pilot", MUSHER(3), PLANE[0] + 1.25, 0.9, "pained", { seed: 61, pose: { l: [-0.35, 0.62, true], r: [-0.35, 0.66, true] }, headTilt: t > at("risky") ? Math.sin(t * 7) * 8 : 0, lean: Math.sin(t * 30) * 0.02, over: HOOD, overKey: "h" });
    } else if (id === 4) { // by dog sled: twenty teams, a relay
      team(4, { musher: MUSHER(2), mushKey: "m2", old: false, moodLead: "happy" });
      const handed = t > at("relay");
      person("m4", MUSHER(0), TRAIL[0] + 1.2, -1.5, handed ? "grin" : "stern", { seed: 62, over: (pp) => { furHood(pp); if (!handed) serumBox(pp); }, overKey: handed ? "h" : "hs", pose: handed ? { r: [1.6, -0.75], l: [1.3, 0.9, true] } : { r: [1.4, 0.0], l: [0.9, 0.5] } });
    } else if (id === 5) { // Leonhard Seppala... and Togo
      person("sepp", SEPPALA, TRAIL[0] - 0.3, -1.65, "smile", { seed: 1, over: HOOD, overKey: "h", pose: { l: [1.3, 0.9, true], r: [1.2, 0.55] } });
      dog("togo", TOGO_COAT, TRAIL[0] + 0.45, -1.55, { mood: t > at("togo") ? "happy" : "alert", old: true, faceLeft: true });
      sparkle([TRAIL[0] + 0.55, 1.15, -1.45], 0.3, at("togo"));
    } else if (id === 6) { // Togo was small
      dog("big1", COATS[3], TRAIL[0] - 0.75, -1.75, { scale: 1.3, mood: "alert" }); dog("big2", COATS[1], TRAIL[0] + 0.85, -1.85, { scale: 1.3, mood: "alert", faceLeft: true });
      dog("togo", TOGO_COAT, TRAIL[0] + 0.05, -1.45, { scale: 0.72, mood: "brave", old: true, hop: Math.max(0, Math.sin(t * 6)) * 0.03 });
    } else if (id === 7) { // a puppy so wild his owner gave him away
      const gave = t > at("gave") - 0.1;
      person("sepp", SEPPALA, ROOM[0] - 0.55, -1.6, gave ? "nervous" : "pained", { seed: 1, pose: gave ? { r: [1.3, 0.2], l: [1.3, 0.9, true] } : HORROR, headTilt: Math.sin(t * 5) * 6 });
      person("nb", MUSHER(1), ROOM[0] + 0.6, -1.7, gave ? "smile" : "neutral", { seed: 63, pose: gave ? { l: [0.9, 0.45], r: [0.9, 0.45] } : undefined });
      const px = gave ? lerp(ROOM[0] + 0.05, ROOM[0] + 0.45, clamp01((t - at("gave")) / 0.4)) : ROOM[0] + 0.05 + Math.sin(t * 5) * 0.35, hopY = Math.abs(Math.sin(t * 9)) * (gave ? 0.02 : 0.22);
      dog("pup", TOGO_COAT, px, -1.15, { pup: true, scale: 0.55, mood: "happy", run: !gave, ph: (t * 3) % 1, faceLeft: Math.cos(t * 5) < 0, hop: hopY });
    } else if (id === 8) { // People laughed: "That dog? Pulling a sled?"
      const qq = inQuote();
      [[-0.55, -2.0], [0.02, -2.3], [0.58, -2.0]].forEach(([x, z], k) => person("lp" + k, MUSHER(k + 1), TOWN[0] + x, z, k === 1 && qq ? (talking() ? "laugh" : "grin") : "laugh", { seed: 64 + k, over: HOOD, overKey: "h", pose: k === 1 ? { r: [1.3, 0.55], l: [0.4, 0.62, true] } : { l: [0.4, 0.66, true], r: [0.4, 0.62, true] }, hop: Math.max(0, Math.sin(t * 11 + k * 2)) * 0.03, headTilt: Math.sin(t * 13 + k) * 6 - 4 }));
      dog("pup", TOGO_COAT, TOWN[0] + 0.15, -1.15, { pup: true, scale: 0.55, mood: "sad" });
    } else if (id === 9) { // through the glass window... and miles back home
      if (t < KW.ran - 0.12) {
        const u = clamp01((t - at("glass") + 0.12) / 0.8), wx = HOUSE[0];
        this.glass.visible = t < at("glass");
        const x = lerp(wx - 0.05, wx + 0.35, u), z = lerp(-2.55, -0.9, u), y = u < 0.08 ? 0.85 : 0.85 * (1 - u) + Math.sin(u * Math.PI) * 0.55, land = u >= 1;
        if (t > at("jumped") - 0.3) dog("pup", TOGO_COAT, x, z, { pup: true, scale: 0.6, mood: "brave", run: u > 0, ph: (t * 3) % 1, faceLeft: false, y: land ? 0 : y });
        if (land) trail(1, [wx + 0.35, 0, -0.9], [x + 0.01, 0, z], 0.35);
        if (t > at("glass")) { const v = t - at("glass"); for (let k = 0; k < 14; k++) fxc.push({ key: "shard", cw: 64, ch: 64, draw: drawShard, at: [wx + (hh(k) - 0.5) * 0.8 + (hh(k, 1) - 0.5) * v * 2.4, 1.1 + (hh(k, 5) - 0.5) * 0.6 + v * (1.4 - v * 5) * (0.4 + hh(k, 2)), -2.3 + v * (1.8 + hh(k, 3) * 2.2)], w: 0.13, h: 0.13, rot: v * 9 * (hh(k, 4) - 0.5) }); }
        if (t > at("glass") && t < at("glass") + 0.5) puff([wx, 1.0, -2.0], 0.9, at("glass"));
      } else { const x = lerp(TRAIL[0] + 1.6, TRAIL[0] - 2.2, clamp01((t - KW.ran) / 1.4)); dog("pup", TOGO_COAT, x, -1.8, { pup: true, scale: 0.55, mood: "brave", run: true, ph: (t * 3.2) % 1, faceLeft: true }); trail(1, [TRAIL[0] + 3.5, 0, -1.8], [x + 0.15, 0, -1.8], 0.32); }
    } else if (id === 10) { // twelve years old, staring into a blizzard... wind chill 85 below
      team(10, { frost: 1, moodLead: "brave", seppExpr: t > at("wind") ? "pained" : "stern" });
    } else if (id === 11) { // straight across the frozen sea... if the ice broke, they were gone
      team(11, { frost: 0.7, moodLead: "brave" });
      if (t > at("broke") - 0.1) { const p = teamLead(11, at("broke") - 0.1); this.crack.visible = true; this.crack.position.set(p[0] + 0.3, 0.015, p[2] + 0.8); const g2 = clamp01((t - at("broke") + 0.1) / 0.5); this.crack.scale.set(1 + g2 * 3.5, 1 + g2 * 3.5, 1); (this.crack.material as THREE.MeshBasicMaterial).opacity = 0.9; }
    } else if (id === 12) { // the ice groaned / the wind screamed / Togo kept pulling
      team(12, { frost: 1, moodLead: "brave", seppExpr: t > KW.screamed - 0.2 && t < KW.pulling - 0.45 ? "shock" : "stern", seppPose: t > KW.screamed - 0.2 && t < KW.pulling - 0.45 ? { l: [0.4, -0.5, true], r: [0.9, 0.55] } : undefined });
      if (t < KW.screamed - 0.18) { this.crack.visible = true; this.crack.position.set(ICE[0] + 0.25, 0.015, -1.15); const g2 = clamp01((t - T0) / 0.9); this.crack.scale.set(0.4 + g2 * 2.4, 0.4 + g2 * 2.4, 1); }
    } else if (id === 13) { // they made it to shore
      const stopped = t > at("shore") + 0.3;
      team(13, { frost: 0.4, run: !stopped, moodLead: stopped ? "happy" : "brave", seppExpr: stopped ? "laugh" : "stern", seppPose: stopped ? { l: [1.75, -0.8], r: [1.75, -0.8] } : undefined });
    } else if (id === 14) { // the ice they crossed cracks apart and drifts out to sea
      const cr = clamp01((t - at("cracked")) / 2.6), dr = cr * cr;
      for (const sl of this.slabs) { sl.m.position.set(sl.x + sl.dx * dr * 4.5, -0.08 - dr * 0.06 * (1 + sl.r) + Math.sin(t * 2 + sl.r * 9) * 0.02 * dr, sl.z + sl.dz * dr * 5.5 - dr * 4.0); sl.m.rotation.set(sl.r * dr * 0.25 + Math.sin(t * 1.7 + sl.r * 7) * 0.03 * dr, sl.r * dr * 1.8, -sl.r * dr * 0.18); }
      const sh2 = t > at("cracked") - 0.1;
      person("sepp", SEPPALA, SHORE[0] - 0.22, 0.45, sh2 ? "shock" : "relief", { seed: 1, over: (pp) => furHood(pp, 0.3), overKey: "fh", pose: sh2 ? HORROR : { l: [1.3, 0.9, true], r: [1.3, 0.9, true] }, hop: hop(at("cracked"), 0.08) });
      dog("togo", TOGO_COAT, SHORE[0] + 0.5, 0.3, { mood: sh2 ? "alert" : "happy", old: true, frost: 0.3, faceLeft: true });
    } else if (id === 15) { // 260 miles: the long run at sunrise
      team(15, { moodLead: "happy", old: true, seppExpr: "grin" });
    } else if (id === 17) { // the statue in Central Park... went to Balto
      dog("statue", BRONZE, PARK[0], -2.0, { y: 1.0, scale: 1.05, mood: "alert", faceLeft: false });
      for (let k = 0; k < 3; k++) person("tour" + k, TOURIST(k + 3), PARK[0] + (k - 1) * 1.6, -0.5 + (k % 2) * 0.3, "grin", { seed: 70 + k, back: true, over: camFlash, overKey: "cf", pose: { r: [1.0, -0.85], l: [0.4, 0.66, true] } });
      if (hh(f, 3) > 0.82) flash([PARK[0] - 1.25 + Math.floor(hh(f, 4) * 3) * 1.25, 2.05, -0.5], 0.5);
      if (t > at("balto")) dog("togo", TOGO_COAT, PARK[0] + 1.25, -1.6, { mood: "sad", old: true, faceLeft: true, scale: 0.9 });
    } else if (id === 18) { // the newspapers made him the hero
      person("nb", NEWSBOY, TOWN[0] - 0.42, -1.6, "laugh", { seed: 72, over: newspaperBalto, overKey: "np", pose: { r: mixP([1.6, -0.75], [1.3, -0.5], osc(12)), l: [0.9, 0.2] }, hop: Math.max(0, Math.sin(t * 9)) * 0.05 });
      dog("balto", BALTO_COAT, TOWN[0] + 0.35, -1.7, { mood: "happy", faceLeft: true, hop: hop(at("hero"), 0.08) });
      person("ph", MUSHER(2), TOWN[0] + 1.15, -2.3, "grin", { seed: 73, over: camFlash, overKey: "cf", pose: { r: [1.0, -0.85], l: [0.4, 0.66, true] } });
      if (hh(f, 5) > 0.8) flash([TOWN[0] + 1.3, 2.0, -2.2], 0.6);
    } else if (id === 19) { // every musher knew the truth... the dog nobody wanted saved them all
      person("sepp", SEPPALA, HILL[0] - 0.35, -1.75, "smile_closed", { seed: 1, over: HOOD, overKey: "h", pose: { l: [1.3, 0.9, true], r: [1.25, 0.6] }, headTilt: 10 });
      person("mA", MUSHER(1), HILL[0] - 1.35, -2.6, "smile", { seed: 74, over: HOOD, overKey: "h", headTilt: Math.sin(t * 3) * 6 }); person("mB", MUSHER(3), HILL[0] + 1.3, -2.7, "smile", { seed: 75, over: HOOD, overKey: "h", headTilt: Math.sin(t * 3 + 1) * 6 });
      dog("togo", TOGO_COAT, HILL[0] + 0.32, -1.62, { mood: t > at("truth") ? "happy" : "brave", old: true, faceLeft: true, hop: t > at("truth") ? Math.max(0, Math.sin(t * 8)) * 0.03 : 0 });
      if (t > at("truth") - 0.4) { const u = clamp01((t - at("truth") + 0.4) / 0.8);
        person("k1", SICKKID(0), lerp(HILL[0] + 2.2, HILL[0] + 0.82, u), -1.45, "laugh", { seed: 51, side: u < 1, mode: u < 1 ? "march" : "stand", mirror: true, phase: (t * 2) % 1, pose: u >= 1 ? { l: [1.1, 0.35], r: [0.6, 0.3] } : undefined, hop: u >= 1 ? Math.max(0, Math.sin(t * 7)) * 0.03 : 0 });
        person("k2", SICKKID(2), lerp(HILL[0] + 2.6, HILL[0] + 1.12, u), -2.0, "grin", { seed: 52, side: u < 1, mode: u < 1 ? "march" : "stand", mirror: true, phase: (t * 2 + 0.3) % 1, pose: u >= 1 ? { l: [1.2, 0.3], r: [0.5, 0.4] } : undefined });
        for (let k = 0; k < 3; k++) heart([HILL[0] + 0.4 + k * 0.35, 1.15 + k * 0.1, -1.5], at("truth") + 0.4 + k * 0.25); }
      sparkle([HILL[0] + 0.45, 1.1, -1.5], 0.35, at("saved"));
    }
    for (let i = bi; i < this.blobs.length; i++) this.blobs[i].visible = false;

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

// "The Thief Who Made the Mona Lisa Famous": real photographed rooms (grounded 360 backdrops) + hero props the
// cast touches (the Salon Carré wall and its paintings, the trunk, brooms, suitcases, an easel) + the bean-head cast.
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
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, GAL, STREET, CLOSET, STATION, STUDIO, APT, PIAZZA, WALL_Z, MONA, ease, clamp01, lerp } from "./mstory";
import { VINCENZO, DIRECTOR, GUARD, POLICE, PICASSO, DEALER, CITIZEN, TOURIST, bulge, kepiBadge, stripes, brush, notepad, whistleProp, hammer, boxOfStuff, newspaper, camPhone, magnifier, dealerSpecs, handcuffs, monaTex, artTex, damaskTex } from "./mparts";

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
const cubistTex = () => ctex("mona_cubist", 384, 512, (g, r) => { g.fillStyle = "#c9b48a"; g.fillRect(0, 0, 384, 512);
  for (let k = 0; k < 28; k++) { g.fillStyle = ["#6a5a3a", "#3a4a5a", "#a08a5a", "#2a2a2a", "#c9a66a", "#5a6a7a"][k % 6]; g.globalAlpha = 0.85; g.beginPath(); const x = r() * 384, y = r() * 512; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 200, y + r() * 120); g.lineTo(x + (r() - 0.5) * 160, y - r() * 140); g.closePath(); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = "#1c1c22"; g.lineWidth = 4; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(r() * 384, r() * 512); g.lineTo(r() * 384, r() * 512); g.stroke(); } });

export class MWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private mona: THREE.Group; private aptMona: THREE.Group; private heldMona: THREE.Group; private lid: THREE.Group; private hooks: THREE.Group; private openCase: THREE.Group;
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
    /** a framed painting (canvas + gilded frame), facing +z, centred at x,y on a wall at z */
    const framed = (parent: THREE.Object3D, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, fw = 0.09) => {
      const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("mn_canvas" + tex.uuid, () => ({ map: tex }))); c.position.z = 0.035; g.add(c);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + fw * 2 + 0.22, h + fw * 2 + 0.22), new THREE.MeshBasicMaterial({ map: SOFT_SHADOW(), transparent: true, depthWrite: false, opacity: 0.55 })); sh.position.set(0.05, -0.06, -0.01); g.add(sh);
      const fb = (x0: number, y0: number, x1: number, y1: number) => { const m = new THREE.Mesh(boxGeo(V(x0, y0, 0), V(x1, y1, 0.07)), gold); m.castShadow = true; g.add(m);
        const m2 = new THREE.Mesh(boxGeo(V(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25, 0.07), V(x1 - (x1 - x0) * 0.25, y1 - (y1 - y0) * 0.25, 0.085)), goldD); g.add(m2); };
      fb(-w / 2 - fw, -h / 2 - fw, w / 2 + fw, -h / 2); fb(-w / 2 - fw, h / 2, w / 2 + fw, h / 2 + fw); fb(-w / 2 - fw, -h / 2, -w / 2, h / 2); fb(w / 2, -h / 2, w / 2 + fw, h / 2);
      return g;
    };
    const monaGroup = (parent: THREE.Object3D, withCase: boolean) => {
      const g = new THREE.Group(); parent.add(g); framed(g, monaTex(), 0.6, 0.9, 0, 0, 0, 0.08);
      if (withCase) { const gl = new THREE.Mesh(boxGeo(V(-0.42, -0.57, 0), V(0.42, 0.57, 0.2)), new THREE.MeshBasicMaterial({ color: "#dff2ff", transparent: true, opacity: 0.1, depthWrite: false })); g.add(gl);
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo(V(-0.42, -0.57, 0), V(0.42, 0.57, 0.2))), new THREE.LineBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.55 })); g.add(edge); }
      return g;
    };

    // ================= the Salon Carré (photo: old_room) =================
    { const [X, , Z] = GAL;
      void damaskTex; void wood;
      // salon-style hang around her (big canvases, gilded frames)
      const hang: [number, number, number, number, number][] = [[-1.55, 1.75, 1.3, 1.0, 0], [-1.55, 3.1, 1.1, 0.8, 1], [1.6, 1.8, 1.2, 1.4, 2], [1.6, 3.2, 1.3, 0.8, 3], [-3.3, 2.2, 1.6, 2.2, 4], [3.4, 2.3, 1.7, 2.0, 5], [0, 3.05, 1.5, 0.9, 6], [-4.9, 1.9, 0.9, 1.2, 7], [4.95, 1.9, 0.9, 1.2, 8]];
      for (const [x, y, w, h, k] of hang) framed(R, artTex(k), w, h, X + x, y, WALL_Z + 0.02);
      this.mona = monaGroup(R, true); this.mona.position.set(...MONA);
      this.hooks = new THREE.Group(); R.add(this.hooks);
      { const ghost = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.08), new THREE.MeshBasicMaterial({ color: "#fff4e0", transparent: true, opacity: 0.22, depthWrite: false })); ghost.position.set(MONA[0], MONA[1], WALL_Z + 0.015); this.hooks.add(ghost); }
      for (const [hx, hy] of [[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), lam("mn_hook", () => ({ color: "#2b2b30" }))); m.position.set(MONA[0] + hx, MONA[1] + hy, WALL_Z + 0.04); this.hooks.add(m); }
      // museum bench (velvet top)
      box(wood, X - 2.3, 0, Z - 1.25, X - 1.1, 0.42, Z - 0.85, 0.6); box(surf(A, "velour_velvet", 0, "#a03040", { nor: 0.6 }), X - 2.32, 0.42, Z - 1.27, X - 1.08, 0.5, Z - 0.83, 0.6);
      // velvet rope + brass stanchions in front of her
      for (const sx of [-0.75, 0.75]) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 10).translate(X + sx, 0.475, WALL_Z + 0.75), gold); b.add(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 16).translate(X + sx, 0.02, WALL_Z + 0.75), gold); b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(X + sx, 0.97, WALL_Z + 0.75), gold); }
      { const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(X - 0.75, 0.9, WALL_Z + 0.75), V(X, 0.62, WALL_Z + 0.75), V(X + 0.75, 0.9, WALL_Z + 0.75)), 20, 0.022, 8), lam("mn_rope", () => ({ color: "#a0202c" }))); rope.castShadow = true; R.add(rope); }
    }
    // ================= the supply closet (photo: creepy_bathroom) =================
    { const [X, , Z] = CLOSET;
      for (let k = 0; k < 5; k++) { const x = X - 0.75 + k * 0.32 + (k > 1 ? 0.55 : 0), lean = (k % 2 ? 1 : -1) * 0.18;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 8), wood); st.position.set(x, 0.85, Z - 2.0); st.rotation.z = lean; st.castShadow = true; R.add(st);
        const br = new THREE.Mesh(boxGeo(V(-0.13, 0, -0.04), V(0.13, 0.16, 0.04)), lam("mn_bristle", () => ({ color: "#c9a85a" }))); br.position.set(x + Math.sin(lean) * 0.72, 0.0, Z - 2.0); br.rotation.z = lean * 0.3; R.add(br); }
      for (const [x, z] of [[-0.95, -1.2], [0.85, -1.4]]) { b.add(new THREE.CylinderGeometry(0.17, 0.14, 0.3, 16, 1, true).translate(X + x, 0.15, Z + z), metal); b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16).translate(X + x, 0.02, Z + z), metal); }
      P("wooden_crate_01", X + 1.0, 0, Z - 2.2, { h: 0.55, ry: 0.3 }); P("wooden_crate_01", X + 1.05, 0.55, Z - 2.15, { h: 0.45, ry: -0.2 }); P("steel_frame_shelves_02", X - 1.2, 0, Z - 2.6, { h: 2.1 });
      P("wicker_basket_01", X - 0.6, 0, Z - 2.3, { h: 0.4 });
    }
    // ================= the station (photo: dresden_station_night) =================
    { const [X, , Z] = STATION;
      const case_ = (x: number, z: number, w: number, h: number, d: number, ry: number, col: string) => { const g = new THREE.Group(); g.position.set(X + x, 0, Z + z); g.rotation.y = ry; R.add(g);
        const m = new THREE.Mesh(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)), surf(A, "laminate_floor_02", 0, col, { nor: 0.8 })); m.castShadow = true; g.add(m);
        for (const sx of [-0.3, 0.3]) { const s = new THREE.Mesh(boxGeo(V(sx * w - 0.02, -0.002, -d / 2 - 0.005), V(sx * w + 0.02, h + 0.004, d / 2 + 0.005)), lam("mn_strap", () => ({ color: "#3a2414" }))); g.add(s); } return g; };
      case_(-1.4, -2.3, 0.7, 0.45, 0.4, 0.3, "#b0743e"); case_(1.3, -2.6, 0.6, 0.5, 0.35, -0.4, "#8a5a34"); case_(1.35, -2.6, 0.5, 0.3, 0.3, -0.4, "#c08850").position.y = 0.5; case_(-1.2, -1.2, 0.55, 0.35, 0.35, 1.2, "#9a6040");
      // the one being searched: base + an open lid
      const base = case_(-0.15, -1.55, 0.75, 0.22, 0.45, 0.15, "#b0743e"); void base;
      this.openCase = new THREE.Group(); this.openCase.position.set(X - 0.15, 0.22, Z - 1.55 - 0.22); this.openCase.rotation.y = 0.15; R.add(this.openCase);
      const lid = new THREE.Mesh(boxGeo(V(-0.375, 0, -0.04), V(0.375, 0.45, 0)), leather); lid.rotation.x = -0.35; lid.castShadow = true; this.openCase.add(lid);
      for (let k = 0; k < 4; k++) b.add(boxGeo(V(X - 0.42 + k * 0.17, 0.2, Z - 1.68 + (k % 2) * 0.1), V(X - 0.3 + k * 0.17, 0.26, Z - 1.5 + (k % 2) * 0.1)), lam("mn_cloth" + k, () => ({ color: ["#e8e0d0", "#8a3a3a", "#3a5a8a", "#d9c070"][k] })));
    }
    // ================= Picasso's studio (photo: artist_workshop) =================
    { const [X, , Z] = STUDIO;
      const ex = X + 0.95, ez = Z - 2.15;
      for (const [dx, a] of [[-0.3, 0.12], [0.3, -0.12]]) { const lg = new THREE.Mesh(boxGeo(V(-0.025, 0, -0.025), V(0.025, 1.8, 0.025)), wood); lg.position.set(ex + dx, 0, ez); lg.rotation.z = a; lg.castShadow = true; R.add(lg); }
      { const lg = new THREE.Mesh(boxGeo(V(-0.025, 0, -0.025), V(0.025, 1.7, 0.025)), wood); lg.position.set(ex, 0, ez - 0.45); lg.rotation.x = -0.25; R.add(lg); }
      box(wood, ex - 0.4, 0.78, ez - 0.02, ex + 0.4, 0.83, ez + 0.08);
      const cv = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.88), lam("mn_cubist", () => ({ map: cubistTex() }))); cv.position.set(ex, 1.27, ez + 0.06); cv.rotation.x = -0.1; R.add(cv);
      P("side_table_01", X - 1.25, 0, Z - 2.2, { h: 0.55 });
    }
    // ================= Vincenzo's room (photo: lythwood_room) =================
    { const [X, , Z] = APT, tz = Z - 1.65;
      const trunkM = surf(A, "laminate_floor_02", 0, "#b97c48", { nor: 1.2 });
      box(trunkM, X - 0.5, 0, tz - 0.3, X + 0.5, 0.42, tz + 0.3, 0.6);
      for (const sx of [-0.3, 0.3]) box(metal, X + sx - 0.025, 0, tz - 0.31, X + sx + 0.025, 0.43, tz + 0.31);
      box(metal, X - 0.06, 0.3, tz + 0.3, X + 0.06, 0.4, tz + 0.32);
      this.lid = new THREE.Group(); this.lid.position.set(X, 0.42, tz - 0.3); R.add(this.lid);
      { const m = new THREE.Mesh(boxGeo(V(-0.5, 0, 0), V(0.5, 0.1, 0.6)), trunkM); m.castShadow = true; this.lid.add(m);
        for (const sx of [-0.3, 0.3]) { const s = new THREE.Mesh(boxGeo(V(sx - 0.025, -0.001, -0.005), V(sx + 0.025, 0.102, 0.605)), metal); this.lid.add(s); } }
      this.aptMona = monaGroup(R, false); this.aptMona.position.set(X, 0.3, tz); this.aptMona.rotation.x = -0.35; this.aptMona.scale.setScalar(0.92);
    }
    // ================= the piazza (photo: quattro_canti) =================
    this.heldMona = monaGroup(R, false); this.heldMona.scale.setScalar(0.85);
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
    const night = id === 5;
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
    const VIN_O = (p: Pen) => bulge(p);
    const T0 = s.t0;
    const G = GAL;

    // ---- props per shot ----
    const monaOnWall = !(id === 9 || id === 17 || (id >= 10 && id <= 15) || id === 18 || id === 19 || (id === 7 && t > at("lifted")) || id === 8 || id === 13);
    this.mona.visible = monaOnWall || id === 7; this.hooks.visible = true; this.mona.position.set(...MONA); this.mona.rotation.set(0, 0, 0);
    this.aptMona.visible = id === 14; this.heldMona.visible = id === 18; this.lid.rotation.x = 0;
    this.openCase.rotation.x = 0;

    if (id === 1) { // HOOK: the painting nobody cared about; visitors stroll right past (one yawns)
      const ph = (t * 1.1) % 1;
      person("v0", CITIZEN(0), walkX(G[0] - 2.4, G[0] + 1.9, 0, 3.0), -1.55, "neutral", { seed: 70, side: true, mode: "march", phase: ph, overKey: "" });
      person("v1", CITIZEN(1), walkX(G[0] + 2.2, G[0] - 1.2, 0.2, 3.0), -1.15, "stern", { seed: 71, side: true, mode: "march", phase: (ph + 0.5) % 1, mirror: true });
      person("v2", CITIZEN(4), G[0] - 1.25, -2.05, t > 1.3 && t < 2.4 ? "relief_open" : "dazed", { seed: 72, pose: t > 1.3 && t < 2.4 ? { r: [0.3, -0.55, true] } : HIPS, headTilt: -8 });
    } else if (id === 2) { // the street: the handyman strolls at us whistling, lump under his smock
      const z = lerp(-3.4, -1.55, clamp01((t - T0) / (KW.shirt - T0 + 0.4)));
      person("vin", VINCENZO, STREET[0] + 0.05, z, t > at("shirt") ? "grin" : "whistle", { seed: 1, mode: "stroll", phase: (t * 1.4) % 1, over: VIN_O, overKey: "bulge", look: t > at("walked") && t < at("shirt") ? (Math.sin(t * 3) > 0 ? 1 : -1) : 0, pose: { l: [0.2, 0.62, true], r: [0.2, 0.66, true] } });
      person("p0", CITIZEN(2), walkX(STREET[0] - 3.5, STREET[0] + 3, T0, T0 + 3.4), -5.2, "neutral", { seed: 73, side: true, mode: "march", phase: (t * 1.2) % 1 });
    } else if (id === 3) { // the director brags (lip-synced quote)
      const qq = inQuote(), brag = t > at("bragged");
      person("dir", DIRECTOR, G[0] - 0.95, -2.45, qq ? (talking() ? "laugh" : "grin") : t > at("impossible") ? "laugh" : brag ? "smile" : "stern", { seed: 2,
        pose: qq ? (t > at("towers") - 0.2 ? { l: [-0.35, 0.62, true], r: [2.0, -0.7] } : { l: [-0.35, 0.62, true], r: mixP([1.4, 0.1], [1.2, 0.35], osc(7)) }) : CROSSED,
        headTilt: qq ? Math.sin(t * 4) * 5 : t > at("impossible") ? -8 + Math.sin(t * 15) * 4 : -3, lean: brag && !qq ? -0.05 : 0, hop: hop(at("impossible"), 0.06) + (t > at("impossible") && !qq ? Math.max(0, Math.sin(t * 15)) * 0.02 : 0) });
    } else if (id === 4) { // Vincenzo knew better: fits the glass case, winks, taps the glass
      const kb = t > at("better");
      person("vin", VINCENZO, G[0] + 0.78, -2.55, kb ? "grin" : "stern", { seed: 1, over: hammer, overKey: "ham",
        pose: t > at("glass") - 0.1 ? { r: [-0.2, 0.0], l: [0.4, 0.7, true] } : t > at("there") - 0.1 ? { r: [2.2, 0.2], l: [0.4, 0.7, true] } : { r: mixP([1.2, -0.4], [1.1, -0.1], osc(14)), l: [0.4, 0.7, true] }, headTilt: kb && t < at("there") ? 8 : undefined, hop: hop(at("better"), 0.05) });
      sparkle([MONA[0] + 0.32, MONA[1] + 0.42, MONA[2] + 0.22], 0.3, at("glass")); sparkle([MONA[0] - 0.3, MONA[1] - 0.3, MONA[2] + 0.22], 0.22, at("glass") + 0.25);
    } else if (id === 5) { // Sunday night: wedged in the supply closet among the brooms
      person("vin", VINCENZO, CLOSET[0] + 0.02, -1.6, t > at("closet") ? "nervous" : "stern", { seed: 1, pose: { l: [0.2, 0.62, true], r: [0.3, -0.55, true] }, look: Math.sin(t * 2.2) > 0 ? 1 : -1, headTilt: Math.sin(t * 2.2) * 6 });
      sweat([CLOSET[0] + 0.24, 1.72, -1.5], T0 + 0.6);
    } else if (id === 6) { // Monday: museum closed; he tiptoes out
      const x = walkX(G[0] - 1.9, G[0] - 0.1, T0, T0 + 1.7);
      person("vin", VINCENZO, x, -1.75, "smile", { seed: 1, side: true, mode: "march", phase: (t * 0.9) % 1, lean: 0.1, y: Math.abs(Math.sin(t * 5.6)) * 0.03 });
    } else if (id === 7) { // smock on... lifts her off the wall
      const lift = ease(t, at("lifted"), at("lifted") + 0.6);
      person("vin", VINCENZO, G[0] + 0.62, -2.6, t > at("lifted") ? "grin" : "stern", { seed: 1, pose: lift > 0 ? { l: [0.9, -0.1], r: [-0.1, -0.15] } : t > at("smock") ? HANDS_UP : { l: [0.4, 0.7, true], r: [1.2, 0.3] }, hop: hop(at("lifted") - 0.1, 0.05) });
      if (lift > 0) { this.mona.position.set(lerp(MONA[0], G[0] + 0.45, lift), lerp(MONA[1], 1.3, lift) + Math.sin(lift * Math.PI) * 0.12, lerp(MONA[2], -2.32, lift)); this.mona.rotation.z = Math.sin(lift * Math.PI) * 0.12; }
      puff([MONA[0], MONA[1] + 0.3, MONA[2] + 0.2], 0.6, at("lifted") + 0.1);
    } else if (id === 8) { // ...and out the front door, tipping his cap to a guard
      const x = walkX(STREET[0] + 1.2, STREET[0] - 1.7, T0, T0 + 1.6);
      person("vin", VINCENZO, x, -1.9, "whistle", { seed: 1, side: true, mode: "march", phase: (t * 1.3) % 1, mirror: true, over: undefined });
      person("gd", GUARD(0), STREET[0] - 0.85, -2.7, "smile", { seed: 20, over: kepiBadge, overKey: "k", pose: t > at("door") - 0.3 ? { r: [1.5, -0.75] } : HIPS, headTilt: Math.sin(t * 6) * 4 });
    } else if (id === 9) { // nobody noticed: bare hooks, guards strolling past
      if (t <= at("guards")) person("g1", GUARD(1), walkX(G[0] - 2.2, G[0] + 0.35, T0, at("day")), -2.35, "whistle", { seed: 21, side: true, mode: "march", phase: (t * 1.0) % 1, over: kepiBadge, overKey: "k" });
      if (t > at("day") - 0.3) person("g2", GUARD(2), walkX(G[0] - 2.0, G[0] - 0.38, at("day") - 0.3, at("guards")), -2.45, t > at("picture") ? "grin" : "neutral", { seed: 22, over: kepiBadge, overKey: "k", pose: t > at("picture") - 0.25 ? CAMERA : undefined });
      if (t > at("guards")) person("g1b", GUARD(1), G[0] + 0.35, -2.35, "grin", { seed: 21, over: kepiBadge, overKey: "k", headTilt: Math.sin(t * 8) * 6, pose: HIPS });
    } else if (id === 10) { // Paris goes crazy: running crowd, a newsboy shouting
      for (let k = 0; k < 7; k++) { const dir = k % 2 ? -1 : 1, sp = 1.6 + hh(k, 3) * 0.8, x0 = -3.8 * dir + (hh(k, 4) - 0.5) * 2, z = -2.2 - k * 0.45;
        person("run" + (k % 4), CITIZEN(k + 3), STREET[0] + x0 + dir * sp * (t - T0), z, "shock", { seed: 80 + (k % 4), side: true, mode: "march", phase: (t * 2.2 + k * 0.3) % 1, mirror: dir < 0, overKey: "" }); }
      person("news", CITIZEN(0), STREET[0] - 0.1, -1.55, "laugh", { seed: 85, over: newspaper, overKey: "np", pose: { r: mixP([1.6, -0.75], [1.2, -0.5], osc(12)), l: [0.9, 0.2] }, hop: Math.max(0, Math.sin(t * 9)) * 0.06 });
    } else if (id === 11) { // police search the trains
      this.openCase.rotation.x = -0.15 + Math.sin(t * 3) * 0.05;
      person("pol1", POLICE(0), STATION[0] - 0.35, -1.05, "stern", { seed: 30, over: (p) => { kepiBadge(p); magnifier(p); }, overKey: "pm", lean: 0.12, pose: { r: mixP([0.7, 0.4], [1.0, 0.25], osc(5)), l: [0.4, 0.7, true] }, headTilt: 12 });
      person("pol2", POLICE(1), STATION[0] + 0.85, -2.3, t > at("ships") - 0.2 ? "whistle" : "stern", { seed: 31, over: (p) => { kepiBadge(p); if (t > at("ships") - 0.2) whistleProp(p); }, overKey: t > at("ships") - 0.2 ? "pw" : "p", pose: { r: [1.75, -0.8], l: [1.3, 0.9, true] }, hop: hop(at("ships"), 0.05) });
      person("pas1", CITIZEN(5), STATION[0] - 1.45, -2.6, "stern", { seed: 86, pose: HIPS, headTilt: -10 });
      person("pas2", CITIZEN(7), STATION[0] + 1.55, -3.2, "nervous", { seed: 87, pose: CROSSED });
    } else if (id === 12) { // they even questioned Picasso
      const pic = t > at("picasso");
      person("pic", PICASSO, STUDIO[0] + 0.3, -1.95, pic ? "nervous" : "stern", { seed: 40, over: (p) => { stripes(p); if (!pic) brush(p); }, overKey: pic ? "s" : "sb", pose: pic ? SHRUG : { r: mixP([1.7, -0.3], [1.9, -0.45], osc(9)), l: [0.4, 0.7, true] }, hop: hop(at("picasso"), 0.06), headTilt: pic ? 10 : undefined });
      person("cop", POLICE(2), STUDIO[0] - 0.75, -1.7, "stern", { seed: 32, over: (p) => { kepiBadge(p); notepad(p); }, overKey: "pn", pose: { l: [0.7, 0.3], r: t > at("questioned") - 0.2 ? [2.2, 0.15] : [0.6, 0.5, true] }, lean: 0.05 });
    } else if (id === 13) { // the director loses his job: carries his box out
      const x = walkX(G[0] - 1.3, G[0] + 0.1, T0, T0 + 1.5);
      person("dir", DIRECTOR, x, -1.9, t > at("job") ? "pained" : "nervous", { seed: 2, over: boxOfStuff, overKey: "box", pose: { l: [0.65, 0.78, true], r: [0.65, 0.78, true] }, y: Math.abs(Math.sin(t * 6)) * 0.02, headTilt: -10 });
      person("gx", GUARD(3), G[0] - 1.7, -2.4, "stern", { seed: 23, over: kepiBadge, overKey: "k", pose: { r: [2.3, 0.15], l: [1.3, 0.9, true] } });
    } else if (id === 14) { // the trunk: she's been inside for two years
      const open = ease(t, at("hidden") - 0.2, at("trunk") + 0.1); this.lid.rotation.x = -open * 1.7;
      this.aptMona.position.set(APT[0], 0.3 + open * 0.42, APT[2] - 1.65 + open * 0.1);
      person("vin", VINCENZO, APT[0] + 0.05, -2.25, open > 0.5 ? "smile_closed" : "smile", { seed: 1, pose: open > 0.5 ? { l: [0.5, 0.75, true], r: [0.5, 0.75, true] } : { l: [0.9, 0.4], r: [0.9, 0.4] }, lean: 0.06, headTilt: open > 0.5 ? 10 : 0 });
      sparkle([APT[0] + 0.3, 1.1, APT[2] - 1.5], 0.3, at("trunk")); if (t > at("years") - 0.4) heart([APT[0] + 0.25, 1.85, APT[2] - 2.1], at("years") - 0.4);
    } else if (id === 15) { // police at the door; he sits on the trunk, whistling
      const gone = clamp01((t - at("never") - 0.2) / 0.7);
      person("vin", VINCENZO, APT[0], -1.6, t > at("never") ? "grin" : "whistle", { seed: 1, mode: "sit", y: 0.42, pose: { l: [0.9, 0.55, true], r: [0.9, 0.55, true] }, headTilt: Math.sin(t * 3) * 6 });
      if (t < at("never") + 0.9) person("pol", POLICE(3), APT[0] - 1.05 - gone * 1.6, -1.25, t > at("never") ? "stern" : "nervous", { seed: 33, side: gone > 0, mode: gone > 0 ? "march" : "stand", phase: (t * 1.4) % 1, mirror: gone > 0, over: gone > 0 ? kepiBadge : (p) => { kepiBadge(p); magnifier(p); }, overKey: gone > 0 ? "k" : "km", lean: gone > 0 ? 0 : 0.1, pose: gone > 0 ? undefined : { r: mixP([1.0, 0.0], [1.3, -0.3], osc(4)), l: [0.4, 0.7, true] } });
      sweat([APT[0] + 0.22, 1.62, -1.5], T0 + 0.3);
    } else if (id === 16) { // "You see": before, nobody cared (yawns, someone asleep on the bench)
      person("y0", CITIZEN(6), G[0] + 1.25, -2.0, t % 2.4 < 1.0 ? "relief_open" : "dazed", { seed: 74, pose: t % 2.4 < 1.0 ? { r: [0.3, -0.55, true], l: [1.3, 0.9, true] } : HIPS });
      person("y1", CITIZEN(8), G[0] - 1.7, -1.05, "dazed", { seed: 75, mode: "sit", y: 0.42, headTilt: 22 + Math.sin(t * 1.5) * 3, blink: true });
      person("y2", CITIZEN(9), walkX(G[0] + 2.4, G[0] - 2.4, T0, T0 + 3.1), -1.25, "neutral", { seed: 76, side: true, mode: "march", phase: (t * 1.1) % 1, mirror: true });
    } else if (id === 17) { // the reopening: thousands staring at the empty wall (we are the wall)
      const lt = light2D(false);
      for (let row = 0; row < 6; row++) for (let k = 0; k < 7; k++) { const x = G[0] - 2.4 + k * 0.8 + (row % 2) * 0.4 + (hh(row * 9 + k) - 0.5) * 0.2, z = -0.75 + row * 0.75;
        const vv = (row * 7 + k) % 12, o = CITIZEN(vv), ex: Expr = row < 2 ? (vv % 3 === 0 ? "shock" : "nervous") : (["shock", "dazed", "nervous"] as Expr[])[vv % 3];
        const ht = q((hh(vv, 2) - 0.5) * 16, 1);
        cards.push({ key: `crowd${vv}|${ex}|${ht}|${lt.toFixed(2)}`, draw: (pp: Pen) => bodyFront(pp, o, { phase: 0, expr: ex, mode: "stand", blink: false, light: lt, seed: 100 + vv, headTilt: ht, facing: 0, pose: vv % 4 === 1 ? HORROR : vv % 4 === 2 ? { l: [0.25, 0.95, true], r: [0.3, 0.98, true] } : undefined }), at: [x, hop(at("thousands") + row * 0.07, 0.04), z], roll: 0 }); }
    } else if (id === 18) { // Italy, 1913: the sale... the cuffs
      const cg = t > at("caught"), home = ease(t, at("home") - 0.2, at("home") + 0.4);
      const vx = PIAZZA[0] - 0.4, vz = -1.9;
      person("vin", VINCENZO, vx, vz, cg ? "shock" : "grin", { seed: 1, over: cg ? handcuffs : undefined, overKey: cg ? "hc" : "", pose: cg ? HANDS_UP : { l: [0.5, 0.35], r: [0.5, 0.35] }, hop: hop(at("caught"), 0.1), lean: cg ? recoil(at("caught"), -0.1) : 0 });
      person("dealer", DEALER, PIAZZA[0] + 0.7, -1.8, cg ? "grin" : "smile", { seed: 45, over: dealerSpecs, overKey: "ds", pose: cg ? { r: [2.2, 0.15], l: [1.3, 0.9, true] } : { r: [0.4, -0.5, true], l: [1.3, 0.9, true] }, lean: cg ? 0 : -0.06 });
      const rush = clamp01((t - at("caught") + 0.5) / 0.5);
      if (t > at("caught") - 0.5) { person("pA", POLICE(0), lerp(PIAZZA[0] - 2.6, vx - 0.7, rush), -1.75, "stern", { seed: 30, side: rush < 1, mode: rush < 1 ? "march" : "stand", phase: (t * 2.4) % 1, over: kepiBadge, overKey: "k", pose: rush >= 1 ? { r: [1.0, 0.0] } : undefined });
        person("pB", POLICE(1), lerp(PIAZZA[0] + 2.7, vx + 0.55 + home * 1.5, rush), -2.25, "stern", { seed: 31, side: rush < 1 || home > 0, mode: rush < 1 || home > 0 ? "march" : "stand", mirror: true, phase: (t * 2.4) % 1, over: kepiBadge, overKey: "k" }); }
      // the painting: in Vincenzo's hands... taken by the second policeman... off home
      const hold = (x: number, z: number): V3 => { const d = this.v.set(cam.position.x - x, 0, cam.position.z - z).normalize(); return [x + d.x * 0.2 + 0.34, 0.86, z + d.z * 0.2]; }; // held at his side, below the face
      const pV = hold(vx, vz), pB = hold(vx + 0.55 + home * 1.5, -2.25), kk = ease(t, at("caught") + 0.1, at("caught") + 0.5);
      const pp = cg ? [lerp(pV[0], pB[0], kk), lerp(pV[1], pB[1], kk), lerp(pV[2], pB[2], kk)] as V3 : pV;
      this.heldMona.position.set(...pp); this.heldMona.lookAt(cam.position.x, pp[1], cam.position.z); this.heldMona.rotateZ(cg ? Math.sin(t * 9) * 0.05 : 0);
    } else if (id === 19) { // the director said she could never be stolen... HE WAS WRONG
      const wr = t > at("wrong") - 0.05;
      person("dir", DIRECTOR, G[0] - 0.95, -2.45, wr ? "shock" : t > at("stolen") - 0.2 ? "laugh" : "smile", { seed: 2, blink: wr ? false : undefined, pose: wr ? HORROR : CROSSED, hop: hop(at("wrong"), 0.1), lean: wr ? recoil(at("wrong"), 0.1) : -0.04, headTilt: wr ? 0 : -6 + (t > at("stolen") - 0.2 ? Math.sin(t * 15) * 4 : 0) });
      if (wr) sweat([G[0] - 0.73, 1.72, -2.35], at("wrong"));
    } else if (id === 20) { // today: a sea of phones and flashes in front of her
      const lt = light2D(false);
      for (let row = 0; row < 4; row++) for (let k = 0; k < 7; k++) { const x = G[0] - 2.5 + k * 0.82 + (row % 2) * 0.41 + (hh(row * 5 + k, 9) - 0.5) * 0.25, z = -1.3 + row * 0.55;
        if (Math.abs(x - G[0]) < 0.5 && row < 3) continue;
        const vv = (row * 7 + k) % 12, o = TOURIST(vv), up = vv % 3 !== 2;
        cards.push({ key: `tour${vv}|${up ? 1 : 0}|${lt.toFixed(2)}`, draw: (pp: Pen) => { bodyFront(pp, o, { phase: 0, expr: "neutral", mode: "stand", blink: false, light: lt, seed: 120 + vv, headTilt: 0, facing: 0, pose: up ? { r: [1.2, -0.9], l: [0.3, 0.7, true] } : undefined }); backOfHead(pp, o); if (up) camPhone(pp); }, at: [x, 0, z], roll: 0 });
        if (up && hh(f * 3 + row * 7 + k, 5) > 0.93) flash([x + 0.28, 2.05, z + 0.05], 0.55); }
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

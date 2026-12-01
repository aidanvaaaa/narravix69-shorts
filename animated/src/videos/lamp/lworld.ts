// "The Lamp Returner" world: a cozy, prop-packed home-goods store (checkout counter, register, aisles of products,
// a lamp display, hanging signs, a staff pillar with calendar / poster / clock), the break room with the betting-pool
// whiteboard, and the parking lot outside. The cast is posed per frame from lstory.ts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxPuff, fxContact, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { cloudHD, CLOUD_DAY, ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS, LOOK } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { carParts, CAR_COLS } from "../tsunami/tdetail";
import { storeFloorTex, lotAsphaltTex, sidewalkTex, brickTex, awningTex, windowPostersTex, alienTvTex } from "./ltex";
import {
  LAMP_MAN, KYLE, BRENDA, MANAGER, DANA, DANA_BOSS, SHOPPER, JERRY, tinfoil, glasses, nameTag, curls, ponytail, drawCash, drawHeart, drawText, drawSpeech, drawSweat, drawSparkle,
  signTex, boardTex, calendarTex, posterTex, productTex, floorTex, wallTex, asphaltTex,
} from "./ltoon";
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, SCENES, CASHIER, CUSTOMER, LAMP_ON, OUTLET, BREAK, manWalk, lotWalk, manPhase, lotPhase, ease, clamp01, lerp, lerp3 } from "./lstory";

const L = { ...LIGHTS.day, fog: "#dfe8f2", fogNear: 60, fogFar: 400 };
const srgb = (hex: string, out: THREE.Color) => out.set(hex).convertLinearToSRGB();
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
  /** screen-locked: x,y in -1..1 of the frame, width as a fraction of the frame width */ hud?: { sx: number; sy: number; fw: number } };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit" | "fall"; side?: boolean; mirror?: boolean; phase?: number; wave?: number; tilt?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; scale?: number; over?: (p: Pen) => void; overKey?: string };

/** a floor lamp-ish table lamp: base, pole, socket, shade (shade can be lifted off) */
const makeLamp = (shadeCol: string, bulb = false) => {
  const g = new THREE.Group(), b = new Batch();
  const brass = lam("lp_brass", () => ({ color: "#c9a24a" })), shadeM = lam("lp_shade" + shadeCol, () => ({ color: shadeCol, side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 20).translate(0, 0.02, 0), brass);
  b.add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8).translate(0, 0.29, 0), brass);
  b.add(new THREE.CylinderGeometry(0.03, 0.025, 0.06, 12).translate(0, 0.56, 0), lam("lp_socket", () => ({ color: "#3a3a40" })));
  if (bulb) b.add(new THREE.SphereGeometry(0.045, 12, 8).translate(0, 0.62, 0), lam("lp_bulb", () => ({ color: "#fff6d8" })));
  b.build(g);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.24, 24, 1, true), shadeM); shade.position.y = 0.58; shade.castShadow = true; g.add(shade);
  (g as any).shade = shade;
  return g;
};

export class LWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private fill: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
  private lamp: THREE.Group; private deskLamp: THREE.Group; private dutyLamps: THREE.Group[] = [];
  private drawer: THREE.Mesh; private plug: THREE.Group; private cal: THREE.Mesh;
  private calTex: Record<string, THREE.Texture> = {};
  private board: THREE.Mesh; private boardTex: THREE.Texture;
  private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.PointLight("#ffe2b0", 0, 8, 1.6);
    R.add(this.hemi, this.sun, this.sun.target, this.fill);

    const r = (() => { let s = 11; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    const b = new Batch();
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const plane = (key: string, map: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0, unlit = true) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlit ? new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, transparent: false }) : lam(key, () => ({ map, side: THREE.DoubleSide })));
      m.position.set(x, y, z); m.rotation.y = ry; R.add(m); return m;
    };
    const floor = lam("lp_floorM", () => ({ map: storeFloorTex() })), wallA = lam("lp_wallA", () => ({ map: wallTex("#f3ead6", "#5f9e8f") }));
    const wallB = lam("lp_wallB", () => ({ map: wallTex("#e9f0f2", "#c8322e") })), ceil = lam("lp_ceil", () => ({ color: "#f4f1ea" }));
    const white = lam("lp_white", () => ({ color: "#f4f1ea" })), dark = lam("lp_dark", () => ({ color: "#2b2f3a" })), metal = lam("lp_metal", () => ({ color: "#a9adb5" }));
    const wood = lam("lp_wood", () => ({ color: "#b8875a" })), woodD = lam("lp_woodD", () => ({ color: "#7a5636" })), red = lam("lp_red", () => ({ color: "#c8322e" }));
    const shelfM = lam("lp_shelf", () => ({ color: "#e8e2d6" })), glass = new THREE.MeshLambertMaterial({ color: "#bfe3ef", transparent: true, opacity: 0.35 });
    const counterM = lam("lp_counter", () => ({ color: "#3d6e8f" })), topM = lam("lp_top", () => ({ color: "#f2efe6" }));
    const panel = new THREE.MeshBasicMaterial({ color: "#fffaf0" });

    // ================= the store: x -9..9, z -14..6, ceiling 4.2 =================
    box(floor, -9, -0.02, -14, 9, 0, 6, 2.4);
    box(ceil, -9, 4.2, -14, 9, 4.3, 6);
    box(wallA, -9.1, 0, -14, -9, 4.2, 6, 1); box(wallA, 9, 0, -14, 9.1, 4.2, 6, 1); box(wallB, -9, 0, -14.1, 9, 4.2, -14, 1);
    // front wall with the glass door gap (x -3.6..-1.4) and a big window (x 1..8)
    box(wallA, -9, 0, 6, -3.6, 4.2, 6.1, 1); box(wallA, -1.4, 0, 6, 1, 4.2, 6.1, 1); box(wallA, 8, 0, 6, 9, 4.2, 6.1, 1);
    box(wallA, -3.6, 2.7, 6, -1.4, 4.2, 6.1, 1); box(wallA, 1, 0, 6, 8, 0.9, 6.1, 1); box(wallA, 1, 3.0, 6, 8, 4.2, 6.1, 1);
    for (const x of [-3.6, -2.5, -1.4]) box(metal, x - 0.04, 0, 5.98, x + 0.04, 2.7, 6.12);
    box(metal, -3.6, 2.62, 5.98, -1.4, 2.7, 6.12);
    const doorG = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.62), glass); doorG.position.set(-2.5, 1.31, 6.05); R.add(doorG);
    const winG = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.1), glass); winG.position.set(4.5, 1.95, 6.05); R.add(winG);
    // ceiling light panels in rows + hanging signs
    for (let x = -6; x <= 6; x += 4) for (let z = -12; z <= 4; z += 4) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), panel); m.position.set(x, 4.16, z); m.layers.set(NOINK); R.add(m); }
    const hang = (key: string, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0) => {
      plane(key, tex, w, h, x, y, z, ry); plane(key + "b", tex, w, h, x, y, z - 0.01, ry + Math.PI);
      for (const dx of [-w / 2 + 0.1, w / 2 - 0.1]) b.add(new THREE.CylinderGeometry(0.008, 0.008, 4.2 - y - h / 2, 4).translate(x + dx * Math.cos(ry), (4.2 + y + h / 2) / 2, z - dx * Math.sin(ry)), dark);
    };
    hang("lp_sRet", signTex("lp_sRetT", [["RETURNS", 92]], "#c8322e", "#ffffff", "#ffffff"), 1.8, 0.6, 0.1, 3.1, -0.1);
    hang("lp_sLight", signTex("lp_sLightT", [["LIGHTING", 84]], "#f2c230", "#1c1c22", "#1c1c22"), 1.8, 0.6, 7.2, 3.2, -4.5, -Math.PI / 2);
    hang("lp_sHome", signTex("lp_sHomeT", [["HOME DECOR", 70]], "#3fae6a", "#ffffff", "#ffffff"), 1.8, 0.6, -4.5, 3.2, -7);
    hang("lp_sSale", signTex("lp_sSaleT", [["SALE", 120]], "#ffe066", "#c8322e", "#c8322e"), 1.2, 0.6, -6.5, 3.0, 2.5);
    // back wall decor
    plane("lp_brand", signTex("lp_brandT", [["BRIGHT HOME", 86], ["since 1987", 40, "#c8322e"]], "#ffffff", "#1c1c22", "#c8322e", 768, 256), 4.5, 1.5, 0, 3.0, -13.95);

    // ---- checkout counter + register + clutter ----
    box(counterM, -1.4, 0, -0.35, 1.6, 0.92, 0.35); box(topM, -1.45, 0.92, -0.4, 1.65, 0.95, 0.4);
    box(red, -1.4, 0.1, 0.351, 1.6, 0.18, 0.36);
    plane("lp_noRec", signTex("lp_noRecT", [["NO RECEIPT", 46], ["NO RETURN", 46]], "#ffffff", "#c8322e"), 0.55, 0.28, 0.9, 0.62, 0.37);
    // register
    box(dark, 0.78, 0.95, -0.25, 1.22, 1.05, 0.08); box(lam("lp_regKeys", () => ({ color: "#d9dde3" })), 0.82, 1.05, -0.2, 1.18, 1.09, 0.05);
    box(dark, 0.9, 1.05, -0.25, 1.1, 1.1, -0.15); box(dark, 0.95, 1.1, -0.22, 1.05, 1.3, -0.18);
    plane("lp_regScr", signTex("lp_regScrT", [["$0.00", 90, "#7cff9a"]], "#0f2a1a", "#7cff9a", "#0f2a1a"), 0.26, 0.15, 1.0, 1.36, -0.19, 0);
    box(dark, 0.94, 1.3, -0.22, 1.06, 1.31, -0.17);
    this.drawer = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.3), lam("lp_drawer", () => ({ color: "#3a3f4c" })));
    this.drawer.position.set(1.0, 0.9, -0.2); R.add(this.drawer);
    const cash = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), new THREE.MeshBasicMaterial({ map: ctex("lp_cashT", 256, 160, (g) => {
      g.fillStyle = "#2b2f3a"; g.fillRect(0, 0, 256, 160); for (let k = 0; k < 4; k++) { g.fillStyle = ["#7fc47a", "#7fc47a", "#c9c2b4", "#e8c45a"][k]; g.fillRect(8 + k * 62, 10, 54, 140); g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(8 + k * 62, 60, 54, 6); }
    }) })); cash.rotation.x = -Math.PI / 2; cash.position.y = 0.041; this.drawer.add(cash);
    // card reader, candy rack, bag hooks, a cup of pens, a bell, a little plant
    box(dark, 0.45, 0.95, 0.12, 0.6, 1.0, 0.3); box(lam("lp_scr2", () => ({ color: "#6ad0ff" })), 0.47, 1.0, 0.18, 0.58, 1.01, 0.28);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(lam("lp_candy" + ((i + j) % 4), () => ({ color: ["#e2453c", "#f2c230", "#3b7dd8", "#e87ab0"][(i + j) % 4] })), 1.7 + j * 0.15, 0.2 + i * 0.22, 0.05, 1.82 + j * 0.15, 0.36 + i * 0.22, 0.3);
    box(shelfM, 1.66, 0, 0.0, 2.15, 1.1, 0.35);
    b.add(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 12).translate(-1.0, 1.0, -0.2), red);
    for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 5).translate(-1.0 + (k - 1.5) * 0.012, 1.07, -0.2), [red, dark, metal, wood][k]);
    b.add(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(-1.2, 0.95, 0.15), metal);
    b.add(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 10).translate(1.45, 1.0, -0.25), lam("lp_pot", () => ({ color: "#d9773a" })));
    b.add(new THREE.SphereGeometry(0.09, 10, 8).translate(1.45, 1.12, -0.25), lam("lp_leaf", () => ({ color: "#3f8a3a" })));
    // receipt spike with a pile of receipts (the 46 previous returns)
    b.add(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 4).translate(-0.05, 1.05, 0.15), metal);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10).translate(-0.05, 0.955, 0.15), dark);
    for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.14), lam("lp_rcpt", () => ({ color: "#fbfaf4", side: THREE.DoubleSide }))); m.rotation.set(-Math.PI / 2, 0, r() * 6); m.position.set(-0.05, 0.965 + k * 0.007, 0.15); R.add(m); }
    // outlet + plug on the counter's back face (cashier side)
    box(white, OUTLET[0] - 0.05, OUTLET[1] - 0.07, OUTLET[2] - 0.005, OUTLET[0] + 0.05, OUTLET[1] + 0.07, OUTLET[2] + 0.01);
    for (const dy of [-0.03, 0.03]) for (const dx of [-0.012, 0.012]) box(dark, OUTLET[0] + dx - 0.003, OUTLET[1] + dy - 0.01, OUTLET[2] - 0.008, OUTLET[0] + dx + 0.003, OUTLET[1] + dy + 0.01, OUTLET[2] - 0.004);
    this.plug = new THREE.Group(); { const pb = new Batch(); pb.add(boxGeo(V(-0.025, -0.03, -0.06), V(0.025, 0.03, 0)), lam("lp_plug", () => ({ color: "#f4f1ea" }))); pb.add(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6).rotateX(Math.PI / 2).translate(0, 0, -0.31), dark); pb.build(this.plug); }
    R.add(this.plug);

    // ---- the staff pillar behind the counter: calendar, poster, clock, phone ----
    box(wallB, -2.0, 0, -2.3, 2.6, 2.7, -2.2, 1);
    this.calTex = { MONDAY: calendarTex("MONDAY", "1"), TUESDAY: calendarTex("TUESDAY", "2"), WEEK: calendarTex("WEEK", "47"), DONE: calendarTex("WEEK", "48") };
    this.cal = plane("lp_cal", this.calTex.MONDAY, 0.42, 0.52, -1.1, 1.75, -2.18);
    plane("lp_poster", posterTex("KYLE"), 0.5, 0.62, 1.4, 1.7, -2.18);
    plane("lp_staff", signTex("lp_staffT", [["STAFF ONLY", 60]], "#2b2f3a", "#ffe066", "#ffe066"), 0.7, 0.3, 0.3, 2.35, -2.18);
    { const c = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ map: ctex("lp_clock", 256, 256, (g) => {
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#1c1c22"; g.lineWidth = 14; g.stroke();
      for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; g.fillStyle = "#1c1c22"; g.fillRect(124 + Math.cos(a) * 96, 124 + Math.sin(a) * 96, 8, 8); }
      g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(180, 150); g.stroke();
    }) })); c.position.set(0.3, 1.85, -2.18); R.add(c); }
    box(dark, -0.3, 1.1, -2.2, -0.12, 1.4, -2.12);
    // ---- story details behind the cashier (seen in every staff close-up) ----
    plane("lp_days", ctex("lp_daysT", 512, 300, (g) => {
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 512, 300); g.strokeStyle = "#1c1c22"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 288);
      g.fillStyle = "#1c1c22"; g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.fillText("DAYS WITHOUT A", 256, 62); g.fillText("LAMP RETURN", 256, 108);
      g.fillStyle = "#ffffff"; g.fillRect(186, 130, 140, 140); g.strokeRect(186, 130, 140, 140); g.fillStyle = "#c8322e"; g.font = "900 120px Arial Black, Arial"; g.fillText("0", 256, 245);
    }), 0.5, 0.29, -0.5, 2.08, -2.18);
    plane("lp_tally", ctex("lp_tallyT", 384, 480, (g, r) => {
      g.fillStyle = "#fdfbe8"; g.fillRect(0, 0, 384, 480); g.strokeStyle = "#9ec3e6"; g.lineWidth = 2; for (let y = 90; y < 480; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(384, y); g.stroke(); }
      g.fillStyle = "#c8322e"; g.font = "bold 40px Comic Sans MS, Arial"; g.textAlign = "center"; g.fillText("LAMP GUY", 192, 60);
      g.strokeStyle = "#1c1c22"; g.lineWidth = 5; g.lineCap = "round";
      for (let k = 0; k < 46; k++) { const grp = Math.floor(k / 5), i = k % 5, gx = 30 + (grp % 3) * 115, gy = 110 + Math.floor(grp / 3) * 80;
        if (i < 4) { g.beginPath(); g.moveTo(gx + i * 18 + r() * 3, gy); g.lineTo(gx + i * 18 + r() * 3, gy + 56); g.stroke(); } else { g.beginPath(); g.moveTo(gx - 8, gy + 50); g.lineTo(gx + 72, gy + 6); g.stroke(); } }
      g.fillStyle = "#e8c45a"; g.fillRect(150, -6, 84, 28);
    }), 0.34, 0.42, 0.85, 1.22, -2.18);
    const sticky = (key: string, txt2: string[], col: string, x: number, y: number, z: number, rz: number, ry = 0) => {
      const m = plane(key, ctex(key + "T", 160, 160, (g) => { g.fillStyle = col; g.fillRect(0, 0, 160, 160); g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, 0, 160, 22);
        g.fillStyle = "#1c1c22"; g.font = "bold 30px Comic Sans MS, Arial"; g.textAlign = "center"; txt2.forEach((l, i) => g.fillText(l, 80, 64 + i * 36)); }), 0.11, 0.11, x, y, z, ry);
      m.rotation.z = rz; return m;
    };
    sticky("lp_st1", ["CHECK", "THE", "LAMP?"], "#fff176", -0.28, 1.6, -2.17, 0.12);
    sticky("lp_st2", ["KYLE:", "FIX", "SCANNER"], "#ff9ec7", -0.12, 1.52, -2.17, -0.08);
    sticky("lp_st3", ["DON'T", "ASK"], "#a7e3ff", -0.32, 1.47, -2.17, -0.15);
    sticky("lp_st4", ["OUTLET", "OK ✓"], "#fff176", OUTLET[0] + 0.14, OUTLET[1] + 0.06, OUTLET[2] - 0.012, 0.1, Math.PI);
    // team photo frame
    plane("lp_team", ctex("lp_teamT", 320, 240, (g) => {
      g.fillStyle = "#7a5636"; g.fillRect(0, 0, 320, 240); g.fillStyle = "#cfe8f5"; g.fillRect(16, 16, 288, 208);
      const sk = ["#f5d2b0", "#c99067", "#d6a47e", "#e8bf9c"]; for (let k = 0; k < 4; k++) { g.fillStyle = "#c8322e"; g.beginPath(); g.ellipse(64 + k * 64, 205, 26, 40, 0, 0, 7); g.fill();
        g.fillStyle = sk[k]; g.beginPath(); g.arc(64 + k * 64, 140, 24, 0, 7); g.fill(); g.fillStyle = "#1c1c22"; g.fillRect(56 + k * 64, 136, 4, 4); g.fillRect(68 + k * 64, 136, 4, 4); g.fillRect(58 + k * 64, 150, 12, 3); }
      g.fillStyle = "#1c1c22"; g.font = "bold 26px Comic Sans MS, Arial"; g.textAlign = "center"; g.fillText("TEAM BRIGHT", 160, 52);
    }), 0.42, 0.32, -1.62, 1.62, -2.18);
    // bunting across the top of the staff wall
    for (let k = 0; k < 15; k++) { const x = -1.9 + k * 0.31, sag = 0.08 * Math.sin((k / 14) * Math.PI);
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 3), lam("lp_flag" + (k % 5), () => ({ color: ["#e2453c", "#f2c230", "#3b7dd8", "#3fae6a", "#e87ab0"][k % 5] })));
      m.rotation.set(Math.PI, 0, 0); m.scale.z = 0.12; m.position.set(x, 2.55 - sag, -2.15); R.add(m); }
    b.add(new THREE.CylinderGeometry(0.004, 0.004, 4.7, 4).rotateZ(Math.PI / 2).translate(0.27, 2.62, -2.15), dark);
    // wall shelf: binders, a radio, a mug of pens, a stack of paper bags
    box(woodD, -1.95, 1.02, -2.2, -0.75, 1.05, -1.98);
    for (let k = 0; k < 6; k++) box(lam("lp_binder" + (k % 4), () => ({ color: ["#3b7dd8", "#c8322e", "#3fae6a", "#f2c230"][k % 4] })), -1.9 + k * 0.07, 1.05, -2.17, -1.84 + k * 0.07, 1.33 - (k % 2) * 0.03, -2.02);
    box(lam("lp_radio", () => ({ color: "#5a5f6a" })), -1.3, 1.05, -2.16, -1.0, 1.22, -2.04); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 16).rotateX(Math.PI / 2).translate(-1.21, 1.13, -2.035), dark);
    b.add(new THREE.CylinderGeometry(0.003, 0.003, 0.3, 4).rotateZ(0.5).translate(-1.05, 1.32, -2.1), metal);
    for (let k = 0; k < 6; k++) box(lam("lp_bag", () => ({ color: "#c9a77a" })), 1.75 - k * 0.004, 0.0 + k * 0.03, -1.95, 2.25 - k * 0.004, 0.028 + k * 0.03, -1.6);
    // power cord: plug -> lamp, up the back of the counter
    { const cm = lam("lp_cord", () => ({ color: "#2b2b30" }));
      const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(OUTLET[0], OUTLET[1], OUTLET[2] - 0.07), V(OUTLET[0] + 0.05, 0.3, OUTLET[2] - 0.2), V(OUTLET[0] + 0.2, 0.62, OUTLET[2] - 0.12), V(LAMP_ON[0] + 0.05, 0.93, LAMP_ON[2] - 0.38), V(LAMP_ON[0], 0.96, LAMP_ON[2] - 0.05)]), 40, 0.007, 6), cm);
      R.add(cord); }
    // ---- warm pendant lamps over the counter (real light, cosy pools of warm colour) ----
    for (const px of [-0.6, 0.95]) {
      b.add(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 4).translate(px, 3.5, -0.15), dark);
      b.add(new THREE.CylinderGeometry(0.06, 0.24, 0.2, 24, 1, true).translate(px, 2.72, -0.15), lam("lp_pend", () => ({ color: "#2f6b5a", side: THREE.DoubleSide })));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff1c4" })); bulb.position.set(px, 2.64, -0.15); bulb.layers.set(NOINK); R.add(bulb);
      const pl = new THREE.PointLight("#ffcf8a", 1.3, 5, 1.4); pl.position.set(px, 2.55, -0.15); R.add(pl);
    }
    // ---- the store front side (behind the man in his close-ups): sale banner, balloons, gumball machine ----
    plane("lp_sale", signTex("lp_saleT", [["LAMP SALE!", 120], ["no refunds* (*lol)", 44, "#1c1c22"]], "#f2c230", "#c8322e", "#c8322e", 1024, 300), 3.0, 0.88, -0.6, 3.05, 4.4, Math.PI, false);
    for (let k = 0; k < 5; k++) { const bx = 1.0 + k * 0.22, by = 2.35 + (k % 2) * 0.22;
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), lam("lp_ball" + (k % 4), () => ({ color: ["#e2453c", "#3b7dd8", "#f2c230", "#e87ab0"][k % 4] }))); bl.scale.y = 1.18; bl.position.set(bx, by, 4.0); R.add(bl);
      b.add(new THREE.CylinderGeometry(0.003, 0.003, by - 1.0, 3).translate(bx, (by + 1.0) / 2 - 0.08, 4.0), white); }
    box(red, 1.15, 0.9, 3.95, 1.95, 1.0, 4.15);
    b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 16).translate(-1.9, 0.45, 3.3), red);
    { const gl2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), new THREE.MeshLambertMaterial({ color: "#dff2ff", transparent: true, opacity: 0.45 })); gl2.position.set(-1.9, 1.15, 3.3); R.add(gl2);
      for (let k = 0; k < 40; k++) { const a1 = r() * 6.28, a2 = r() * 3.14, rr = r() * 0.2; b.add(new THREE.SphereGeometry(0.035, 6, 5).translate(-1.9 + Math.cos(a1) * Math.sin(a2) * rr, 1.08 + Math.cos(a2) * rr * 0.7, 3.3 + Math.sin(a1) * Math.sin(a2) * rr), lam("lp_gum" + (k % 5), () => ({ color: ["#e2453c", "#f2c230", "#3b7dd8", "#3fae6a", "#ffffff"][k % 5] }))); } }
    // ---- aisles: two double-sided shelving units + end caps ----
    const prods = [0, 1, 2, 3, 4, 5].map((k) => productTex(k));
    for (const sx of [-6, -3]) {
      box(shelfM, sx - 0.45, 0, -12, sx + 0.45, 0.12, -3.2); box(shelfM, sx - 0.06, 0, -12, sx + 0.06, 2.1, -3.2);
      for (let lv = 0; lv < 4; lv++) {
        box(shelfM, sx - 0.45, 0.45 + lv * 0.45, -12, sx + 0.45, 0.48 + lv * 0.45, -3.2);
        for (let seg = 0; seg < 8; seg++) for (const side of [-1, 1]) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.4), lam("lp_prodM" + ((seg + lv) % 6), () => ({ map: prods[(seg + lv) % 6] })));
          m.position.set(sx + side * 0.36, 0.13 + 0.2 + lv * 0.45, -11.4 + seg * 1.1); m.rotation.y = side * Math.PI / 2; R.add(m);
        }
      }
      // end cap facing the counter: a pyramid of boxes
      for (let k = 0; k < 6; k++) box(lam("lp_cap" + (k % 3), () => ({ color: ["#f2c230", "#3b7dd8", "#e2453c"][k % 3] })), sx - 0.4 + (k % 3) * 0.27, Math.floor(k / 3) * 0.3, -3.15, sx - 0.15 + (k % 3) * 0.27, 0.28 + Math.floor(k / 3) * 0.3, -2.9);
    }
    // ---- the lamp display along the right wall ----
    box(woodD, 8.2, 0, -8.5, 8.95, 0.5, -1.5); box(woodD, 8.2, 1.2, -8.5, 8.95, 1.25, -1.5); box(woodD, 8.85, 0, -8.5, 8.95, 2.2, -1.5);
    const shades = ["#f2c230", "#e87ab0", "#3b7dd8", "#f4f1ea", "#3fae6a", "#e2453c", "#7b5ac9", "#f08a2c"];
    for (let k = 0; k < 10; k++) { const l = makeLamp(shades[k % 8], true); l.position.set(8.55, k % 2 ? 1.25 : 0.5, -8.1 + (k >> 1) * 1.45 + (k % 2) * 0.5); R.add(l); }
    // ---- v3: life on the shop floor ----
    const decal = (key: string, tex: THREE.Texture, w: number, d: number, x: number, z: number, rz = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.rotation.x = -Math.PI / 2; m.rotation.z = rz; m.position.set(x, 0.006, z); R.add(m); return m; };
    decal("lp3_mat", signTex("lp3_matT", [["WELCOME", 90, "#e8dcc4"]], "#3a3d45", "#e8dcc4", "#2b2e35", 768, 320), 2.0, 0.9, -2.5, 5.35);
    decal("lp3_matO", signTex("lp3_matOT", [["HELLO", 90, "#e8dcc4"]], "#5a3a2a", "#e8dcc4", "#3a2418", 768, 320), 1.8, 0.8, -2.5, 6.85);
    for (let k = 0; k < 3; k++) decal("lp3_arrow" + k, signTex("lp3_arrowT", [["RETURNS →", 70]], "#f2c230", "#1c1c22", "#1c1c22", 512, 160), 0.9, 0.3, -1.9 + k * 0.55, 4.6 - k * 1.05, Math.PI / 2 + 0.55);
    decal("lp3_receipt", signTex("lp3_rcT", [["REFUND", 40], ["LAMP  $24.99", 30], ["x47", 46, "#c8322e"]], "#ffffff", "#1c1c22", "#ffffff", 256, 384), 0.12, 0.2, 0.55, 1.75, 0.6);
    // a display table of lamps that all work (glowing) right behind the customer spot
    box(woodD, 0.35, 0, 3.35, 1.95, 0.72, 3.95); box(wood, 0.3, 0.72, 3.3, 2.0, 0.78, 4.0);
    {
      ["#3b7dd8", "#e87ab0", "#3fae6a", "#f08a2c"].forEach((c, k) => { const l = makeLamp(c, true); l.scale.setScalar(0.8); l.position.set(0.55 + k * 0.45, 0.78, 3.65); R.add(l);
 });
      const pl = new THREE.PointLight("#ffd79a", 1.0, 3.5, 1.5); pl.position.set(1.15, 1.6, 3.65); R.add(pl); }
    plane("lp3_tested", signTex("lp3_testedT", [["ALL LAMPS", 64], ["TESTED ✓", 64, "#3fae6a"]], "#ffffff", "#1c1c22", "#3fae6a", 512, 256), 0.5, 0.25, 1.15, 0.92, 3.3, Math.PI);
    // electronics corner (front-left): TV cabinet + TVs showing aliens, a roll of tinfoil, a hanging sign
    box(woodD, -8.95, 0, 1.9, -8.25, 0.85, 4.7);
    for (let k = 0; k < 3; k++) { const z = 2.35 + k * 0.95; box(dark, -8.85, 0.85, z - 0.42, -8.65, 1.5, z + 0.42);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.56), new THREE.MeshBasicMaterial({ map: alienTvTex(k) })); scr.position.set(-8.64, 1.175, z); scr.rotation.y = Math.PI / 2; scr.layers.set(NOINK); R.add(scr); }
    { box(dark, -8.98, 1.75, 2.6, -8.92, 2.55, 4.1); const big = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.74), new THREE.MeshBasicMaterial({ map: alienTvTex(2) })); big.position.set(-8.91, 2.15, 3.35); big.rotation.y = Math.PI / 2; big.layers.set(NOINK); R.add(big); }
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 14).rotateX(Math.PI / 2).translate(-8.4, 0.92, 4.45), metal);
    hang("lp3_sElec", signTex("lp3_sElecT", [["ELECTRONICS", 64]], "#3b7dd8", "#ffffff", "#ffffff"), 1.8, 0.5, -7.6, 3.2, 3.3, Math.PI / 2);
    // a few floor items: potted plants, a cart, a basket stack, a "wet floor" sign
    for (const [x, z] of [[-8.4, 5.4], [8.4, 5.4], [-8.4, -13.4]] as const) { b.add(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 14).translate(x, 0.25, z), lam("lp_pot", () => ({ color: "#d9773a" }))); b.add(new THREE.SphereGeometry(0.5, 12, 10).translate(x, 0.95, z), lam("lp_leaf", () => ({ color: "#3f8a3a" }))); }
    for (let k = 0; k < 5; k++) box(red, -0.6 - 0.02 * k, 0.05 + k * 0.08, 3.8, 0.0 - 0.02 * k, 0.12 + k * 0.08, 4.25);
    box(lam("lp_wet", () => ({ color: "#f2c230" })), 3.2, 0, 2.6, 3.6, 0.7, 2.64);

    // ================= the break room: x 40..46, z -3..3 =================
    const BX = BREAK[0];
    box(lam("lp_bfloor", () => ({ color: "#b9b2a4" })), BX - 3, -0.02, -3, BX + 3, 0, 3); box(ceil, BX - 3, 3.0, -3, BX + 3, 3.1, 3);
    const bw = lam("lp_bwall", () => ({ map: wallTex("#e6efe0", "#8fa88a") }));
    box(bw, BX - 3.1, 0, -3, BX - 3, 3, 3, 1); box(bw, BX + 3, 0, -3, BX + 3.1, 3, 3, 1); box(bw, BX - 3, 0, -3.1, BX + 3, 3, -3, 1); box(bw, BX - 3, 0, 3, BX + 3, 3, 3.1, 1);
    { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.5), panel); m.position.set(BX, 2.96, 0); m.layers.set(NOINK); R.add(m); }
    this.boardTex = boardTex(46);
    this.board = plane("lp_board", this.boardTex, 2.0, 1.33, BX, 1.65, -2.98);
    box(metal, BX - 1.05, 0.95, -2.99, BX + 1.05, 0.99, -2.9);
    // table + chairs + coffee + the cash jar
    box(wood, BX - 0.9, 0.72, -0.5, BX + 0.9, 0.76, 0.5); for (const [dx, dz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) box(woodD, BX + dx - 0.03, 0, dz - 0.03, BX + dx + 0.03, 0.72, dz + 0.03);
    for (const dx of [-1.3, 1.3]) { box(lam("lp_chair", () => ({ color: "#3b7dd8" })), BX + dx - 0.22, 0.45, -0.22, BX + dx + 0.22, 0.5, 0.22); box(lam("lp_chair", () => ({ color: "#3b7dd8" })), BX + dx + Math.sign(dx) * 0.2, 0.5, -0.22, BX + dx + Math.sign(dx) * 0.24, 0.95, 0.22); }
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 18), new THREE.MeshLambertMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.5 })); jar.position.set(BX - 0.1, 0.88, -0.1); R.add(jar);
    for (let k = 0; k < 6; k++) box(lam("lp_bill", () => ({ color: "#7fc47a" })), BX - 0.17 + (k % 3) * 0.05, 0.77 + Math.floor(k / 3) * 0.05, -0.15, BX - 0.13 + (k % 3) * 0.05, 0.82 + Math.floor(k / 3) * 0.05, -0.05);
    b.add(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10).translate(BX + 0.4, 0.81, 0.1), lam("lp_mug", () => ({ color: "#f4f1ea" })));
    b.add(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10).translate(BX - 0.5, 0.81, 0.15), red);
    box(lam("lp_donutbox", () => ({ color: "#f2a2c0" })), BX + 0.05, 0.76, 0.1, BX + 0.35, 0.82, 0.4);
    // fridge, counter with coffee maker, vending machine, notice board
    box(lam("lp_fridge", () => ({ color: "#e9ecef" })), BX + 2.2, 0, -2.9, BX + 2.95, 1.9, -2.2); box(dark, BX + 2.25, 1.0, -2.21, BX + 2.3, 1.5, -2.19);
    box(wood, BX - 2.95, 0, -2.9, BX - 1.6, 0.9, -2.3); box(dark, BX - 2.6, 0.9, -2.8, BX - 2.3, 1.25, -2.5); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12).translate(BX - 2.45, 0.99, -2.42), lam("lp_pot2", () => ({ color: "#4a2a1a" })));
    box(lam("lp_vend", () => ({ color: "#c8322e" })), BX - 2.95, 0, 1.6, BX - 2.25, 1.9, 2.4);
    plane("lp_bposter", posterTex("BRENDA"), 0.5, 0.62, BX + 1.7, 1.7, -2.98);
    plane("lp_rules", signTex("lp_rulesT", [["CLEAN UP", 50], ["AFTER", 50], ["YOURSELF", 50]], "#ffffff", "#1c1c22", "#3b7dd8"), 0.6, 0.3, BX - 1.8, 1.85, -2.98);
    // Dana's desk lamp (final shot) + a MANAGER plaque on the table
    this.deskLamp = makeLamp("#f2c230"); this.deskLamp.position.set(BX + 0.55, 0.76, 0.2); R.add(this.deskLamp);
    plane("lp_plaque", signTex("lp_plaqueT", [["MANAGER", 60], ["DANA", 70, "#c8322e"]], "#f2e6c8", "#1c1c22", "#7a5636"), 0.36, 0.18, BX + 0.15, 0.85, 0.42, 0);
    plane("lp_dnf", signTex("lp_dnfT", [["DO NOT", 70], ["FIX", 90, "#c8322e"]], "#ffffff", "#1c1c22", "#1c1c22"), 0.16, 0.08, BX + 0.55, 0.82, 0.36, 0);

    // ================= outside: facade, sign, awning, parking lot =================
    // v3 exterior: brick + stucco facade with real openings, striped awnings, marquee sign, sidewalk life, painted lot
    const brick = lam("lp3_brickM", () => ({ map: brickTex() })), stucco = lam("lp3_stucco", () => ({ color: "#efe3c8" })), trim = lam("lp3_trim", () => ({ color: "#2f6b5a" }));
    // brick lower storey (gaps for the door x -3.6..-1.4 and the window x 1..8)
    box(brick, -14, 0, 6.1, -3.6, 3.0, 6.3, 1.6); box(brick, -1.4, 0, 6.1, 1, 3.0, 6.3, 1.6); box(brick, 8, 0, 6.1, 14, 3.0, 6.3, 1.6);
    box(brick, 1, 0, 6.1, 8, 0.9, 6.3, 1.6); box(brick, -3.6, 2.7, 6.1, -1.4, 3.0, 6.3, 1.6);
    // pilasters
    for (const x of [-13.8, -9.2, -4.0, 1.2, 8.2, 13.6]) box(lam("lp3_pil", () => ({ color: "#9c4632" })), x - 0.22, 0, 6.1, x + 0.22, 3.05, 6.45);
    // stucco upper storey, cornice, cap
    box(stucco, -14, 3.0, 6.1, 14, 5.6, 6.3); box(trim, -14.2, 3.0, 6.25, 14.2, 3.15, 6.45);
    box(stucco, -14.3, 5.55, 6.0, 14.3, 5.75, 6.6); box(trim, -14.35, 5.75, 5.95, 14.35, 5.85, 6.65);
    for (let k = 0; k < 28; k++) box(stucco, -13.9 + k * 1.0, 5.3, 6.3, -13.75 + k * 1.0, 5.55, 6.42); // dentils
    // window mullions, sill, posters on the glass
    for (const x of [1, 3.33, 5.66, 8]) box(trim, x - 0.05, 0.9, 6.28, x + 0.05, 3.0, 6.36);
    box(trim, 1, 0.86, 6.25, 8, 0.94, 6.45); box(trim, 1, 2.96, 6.28, 8, 3.02, 6.36);
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 2.0), new THREE.MeshBasicMaterial({ map: windowPostersTex(), transparent: true, depthWrite: false })); m.position.set(4.5, 1.95, 6.34); R.add(m); }
    // door frame + "WELCOME" decal
    for (const x of [-3.6, -1.4]) box(trim, x - 0.07, 0, 6.28, x + 0.07, 2.75, 6.38); box(trim, -3.65, 2.65, 6.28, -1.35, 2.78, 6.38);
    plane("lp3_welc", signTex("lp3_welcT", [["WELCOME!", 80], ["automatic doors (mostly)", 34, "#c8322e"]], "#ffffff", "#1c1c22", "#2f6b5a", 512, 192), 1.1, 0.4, -2.5, 1.55, 6.33);
    // striped awnings (sloped canopy + scalloped valance)
    const awnM = lam("lp3_awnM", () => ({ map: awningTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    for (const [cx, w] of [[4.5, 7.6], [-2.5, 3.0]] as [number, number][]) {
      const top = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.15), awnM); top.rotation.x = -1.15; top.position.set(cx, 3.0, 6.85); R.add(top);
      const val = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.32), awnM); val.position.set(cx, 2.62, 7.37); R.add(val);
      for (const dx of [-w / 2 + 0.1, w / 2 - 0.1]) b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 5).rotateX(1.1).translate(cx + dx, 2.95, 6.9), dark);
    }
    // marquee sign: dark backing + the sign + a ring of warm bulbs
    box(lam("lp3_signBack", () => ({ color: "#7d1c18" })), -4.9, 3.35, 6.3, 4.9, 5.25, 6.5);
    plane("lp_bigsign", signTex("lp_bigsignT", [["BRIGHT HOME", 110]], "#c8322e", "#ffffff", "#ffffff", 1024, 192), 9, 1.6, 0, 4.3, 6.52);
    { const bm = new THREE.MeshBasicMaterial({ color: "#fff3c2" });
      for (let k = 0; k < 46; k++) { const u = k / 46, per = 2 * (9.5 + 1.75); let d = u * per, x: number, y: number;
        if (d < 9.5) { x = -4.75 + d; y = 5.17; } else if ((d -= 9.5) < 1.75) { x = 4.75; y = 5.17 - d; } else if ((d -= 1.75) < 9.5) { x = 4.75 - d; y = 3.42; } else { d -= 9.5; x = -4.75; y = 3.42 + d; }
        const bl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), bm); bl.position.set(x, y, 6.55); bl.layers.set(NOINK); R.add(bl); } }
    plane("lp_open", signTex("lp_openT", [["OPEN", 110, "#ff4a4a"]], "#1c1c22", "#ff4a4a", "#ff4a4a"), 0.8, 0.4, -0.75, 2.2, 6.34);
    // wall sconces by the door
    for (const x of [-4.1, -0.9]) { box(dark, x - 0.06, 2.05, 6.3, x + 0.06, 2.2, 6.42); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe9a8" })); sc.position.set(x, 2.3, 6.45); sc.layers.set(NOINK); R.add(sc); }
    // sidewalk slab + painted curb
    box(lam("lp3_sideM", () => ({ map: sidewalkTex() })), -14, 0, 6.3, 14, 0.15, 8.9, 1.5);
    box(lam("lp3_curbY", () => ({ color: "#e8c22e" })), -14, 0, 8.9, 14, 0.15, 9.05);
    // the lot: properly tiled asphalt (4 m per repeat)
    { const t = lotAsphaltTex(); t.repeat.set(30, 20); const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), lam("lp_lot", () => ({ map: t }))); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.01, 46.3); m.receiveShadow = true; R.add(m); }
    const paint = (w: number, d: number, x: number, z: number, col = "#f4f1e6", ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88 })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, 0.004, z); R.add(m); return m; };
    for (let k = 0; k < 10; k++) { paint(0.12, 4.8, -13.55 + k * 3.1, 15); paint(0.12, 4.8, -13.55 + k * 3.1, 22); }
    for (let k = 0; k < 5; k++) paint(0.32, 2.8, -3.4 + k * 0.45, 10.5, "#f4f1e6"); // crosswalk to the door
    paint(0.2, 1.4, 3.0, 11.4); { const ah = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.45, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(0, 0.7)])), new THREE.MeshBasicMaterial({ color: "#f4f1e6" })); ah.rotation.x = -Math.PI / 2; ah.rotation.z = Math.PI; ah.position.set(3.0, 0.005, 10.7); R.add(ah); }
    paint(14, 0.3, -4, 9.3, "#d23a30"); // fire lane
    // bollards, planters with shrubs, bench, trash can, ice chest, cart corral, sandwich board
    const yel = lam("lp3_yel", () => ({ color: "#f2c230" })), green = lam("lp3_bush", () => ({ color: "#4f9a46" })), greenD = lam("lp3_bushD", () => ({ color: "#3b7a37" }));
    for (const x of [-4.4, -3.2, -1.8, -0.6]) { b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 12).translate(x, 0.62, 8.55), yel); b.add(new THREE.SphereGeometry(0.11, 12, 6, 0, 6.3, 0, 1.6).translate(x, 1.1, 8.55), yel); box(dark, x - 0.115, 0.85, 8.44, x + 0.115, 0.9, 8.66); }
    for (const x of [-6.2, 0.2, 9.4, -11]) { box(lam("lp3_planter", () => ({ color: "#8a6a4e" })), x - 0.55, 0.15, 6.55, x + 0.55, 0.75, 7.25);
      for (let k = 0; k < 5; k++) b.add(new THREE.IcosahedronGeometry(0.28 + r() * 0.1, 1).translate(x - 0.35 + k * 0.18, 0.95 + r() * 0.15, 6.9 + (r() - 0.5) * 0.2), k % 2 ? green : greenD);
      for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.05, 6, 5).translate(x - 0.3 + k * 0.3, 1.15 + r() * 0.1, 7.05), lam("lp3_flower" + (k % 3), () => ({ color: ["#e85a8a", "#f2c230", "#ffffff"][k % 3] }))); }
    box(woodD, 10.6, 0.15, 7.5, 12.4, 0.2, 7.95); for (let k = 0; k < 3; k++) box(wood, 10.6, 0.48 + k * 0.01, 7.45 + k * 0.17, 12.4, 0.52 + k * 0.01, 7.6 + k * 0.17); box(wood, 10.6, 0.6, 7.95, 12.4, 1.0, 8.02);
    for (const x of [10.7, 12.3]) box(dark, x - 0.04, 0.15, 7.45, x + 0.04, 0.5, 8.0);
    b.add(new THREE.CylinderGeometry(0.3, 0.27, 0.95, 16).translate(-5.1, 0.62, 8.35), lam("lp3_trash", () => ({ color: "#2f6b5a" }))); b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 16).translate(-5.1, 1.12, 8.35), dark);
    box(white, -8.4, 0.15, 6.5, -6.9, 1.35, 7.25); plane("lp3_ice", signTex("lp3_iceT", [["ICE", 120, "#3b7dd8"]], "#ffffff", "#3b7dd8", "#3b7dd8", 512, 192), 1.2, 0.45, -7.65, 0.95, 7.26);
    // cart corral with carts
    box(metal, 5.0, 0.15, 7.1, 8.4, 0.2, 7.15); box(metal, 5.0, 0.15, 8.2, 8.4, 0.2, 8.25); box(red, 4.95, 0.15, 7.1, 5.05, 1.0, 8.25);
    plane("lp3_cartS", signTex("lp3_cartST", [["CART", 70], ["RETURN", 60]], "#c8322e", "#ffffff", "#ffffff", 512, 256), 0.6, 0.3, 5.0, 1.2, 7.7, Math.PI / 2);
    for (let k = 0; k < 4; k++) { const cx = 5.6 + k * 0.32;
      box(metal, cx - 0.04, 0.45, 7.25, cx + 0.42, 0.95, 8.05); box(red, cx + 0.4, 0.95, 7.25, cx + 0.46, 1.0, 8.05);
      for (const wz of [7.3, 8.0]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 8).rotateZ(Math.PI / 2).translate(cx + 0.2, 0.2, wz), dark); }
    { const sb = signTex("lp3_sandT", [["LAMPS!", 90], ["returns?", 40, "#1c1c22"], ["ask for KYLE", 44, "#c8322e"]], "#fffaf0", "#c8322e", "#1c1c22", 512, 640);
      const p1 = plane("lp3_sand1", sb, 0.62, 0.8, -0.3, 0.6, 8.25, 0); p1.rotation.x = -0.18; const p2 = plane("lp3_sand2", sb, 0.62, 0.8, -0.3, 0.6, 7.95, Math.PI); p2.rotation.x = 0.18; }
    // trees in lot islands
    for (const [tx, tz] of [[-13.5, 18.5], [13.5, 18.5], [-2.5, 26.5]] as [number, number][]) { box(lam("lp3_island", () => ({ color: "#bdb7aa" })), tx - 1.0, 0, tz - 1.0, tx + 1.0, 0.16, tz + 1.0); b.add(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 8).translate(tx, 1.2, tz), woodD);
      for (let k = 0; k < 5; k++) b.add(new THREE.IcosahedronGeometry(0.9 + r() * 0.4, 1).translate(tx + (r() - 0.5) * 1.2, 2.9 + r() * 0.8, tz + (r() - 0.5) * 1.2), k % 2 ? green : greenD); }
    for (let k = 0; k < 9; k++) carParts(CAR_COLS[k % CAR_COLS.length], b, new THREE.Matrix4().compose(V(-12 + k * 3.1, 0, 15 + (k % 2) * 7), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (k % 2 ? 0 : Math.PI) + (r() - 0.5) * 0.2), V(1, 1, 1)));
    for (const x of [-10, 10]) { b.add(new THREE.CylinderGeometry(0.07, 0.07, 5, 8).translate(x, 2.5, 19), dark); box(dark, x - 0.5, 4.95, 18.9, x + 0.5, 5.05, 19.1); }
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshBasicMaterial({ map: cloudHD(k + 3, CLOUD_DAY), transparent: true, depthWrite: false, fog: false })); c.position.set(-60 + k * 60, 40 + k * 6, 200); c.lookAt(0, 30, 0); c.layers.set(NOINK); R.add(c); }
    b.build(R);

    // ---- the hero lamp (moves per shot) + lamp-duty lamps ----
    this.lamp = makeLamp("#f2c230"); R.add(this.lamp);
    for (let k = 0; k < 2; k++) { const l = makeLamp(k ? "#e87ab0" : "#3b7dd8"); R.add(l); this.dutyLamps.push(l); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.3, c.pos[1] + sh * 0.2, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    const outside = id === 1 || id === 26, night = false;
    const sunDir = (outside ? V(-0.45, 0.65, 0.6) : V(0.35, 0.85, 0.45)).normalize();
    this.hemi.intensity = outside ? L.hemiI : 0.75; this.sun.color.set(outside ? L.sunCol : "#fff3e0"); this.sun.intensity = outside ? L.sunI : 1.7;
    const RR = outside ? 25 : 8; this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -RR; scam.right = RR; scam.top = RR; scam.bottom = -RR; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.fill.position.set(focus.x, 3.2, focus.z + 1.5); this.fill.intensity = outside ? 0 : 0.9;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(L.shade[0] * 1.25, L.shade[1] * 1.22, L.shade[2] * 1.15); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK.day.bounce); TONE.uSat.value = 1.12;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms; LOOK.day.sky.c.forEach((hx, i) => srgb(hx, su["c" + i].value));
    const e = LOOK.day.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.fog.color.set(L.fog); scene.fog = this.fog; scene.background = null;
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- props per shot ----
    const lampAt = (p: V3, ry = 0, shadeUp = 0, vis = true) => { this.lamp.visible = vis; this.lamp.position.set(...p); this.lamp.rotation.set(0, ry, 0); (this.lamp as any).shade.position.y = 0.58 + shadeUp; (this.lamp as any).shade.rotation.z = shadeUp * 0.6; };
    const carry = (m: V3, side = 1): V3 => [m[0] + right.x * 0.28 * side - 0.0, 0.52, m[2] + right.z * 0.28 * side + 0.12];
    this.drawer.position.z = -0.2 - (id === 6 ? 0.28 * ease(t, at("refund") - 0.15, at("refund") + 0.05) : id === 7 ? 0.28 : 0);
    this.plug.visible = id >= 15 && id <= 19;
    { const k = id === 15 ? ease(t, at("plugs") - 0.4, at("plugs")) : 1; this.plug.position.set(OUTLET[0], OUTLET[1] + 0.0, OUTLET[2] - 0.065 - 0.22 * (1 - k)); }
    (this.cal.material as THREE.MeshBasicMaterial).map = id >= 24 ? this.calTex.DONE : id >= 13 ? this.calTex.WEEK : id >= 8 ? this.calTex.TUESDAY : this.calTex.MONDAY;
    this.dutyLamps.forEach((l) => (l.visible = false));

    // ---- cast ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), wv = opt.wave === undefined ? undefined : q(opt.wave, 6);
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${wv}|${q(opt.tilt ?? 0, 1)}|${q(opt.headTilt ?? 0, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.2 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, wave: wv, tilt: opt.tilt, headTilt: opt.headTilt, look: opt.look, facing: 0 });
        opt.over?.(p);
      };
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, scale: opt.scale });
      if ((opt.y ?? 0) < 0.1) fxc.push({ key: "blob", cw: 128, ch: 128, draw: (p) => fxContact(p, "#6a6470"), at: [x, 0.012, z], w: 0.8, h: 0.5, flat: true });
    };
    // pop-up words and speech bubbles are locked to the screen (upper part of the frame, stacked), so they are
    // always fully visible whatever the camera does; the camera only has to frame people and props.
    let hudN = 0;
    const txt = (key: string, s2: string, _p: V3, _w: number, col = "#ffffff", rot = -0.06, t0 = -1) => {
      const u = t0 < 0 ? 1 : clamp01((t - t0) * 6); if (u <= 0) return;
      const fw = Math.min(0.9, Math.max(0.34, 0.26 + 0.062 * s2.length)) * (0.7 + 0.3 * u);
      fxc.push({ key: "tx" + key, cw: 512, ch: 256, draw: (pp) => drawText(pp, s2, col, rot, s2.length > 7 ? 70 : 100), at: [0, 0, 0], w: 1, h: 1, hud: { sx: 0, sy: 0.6 - 0.26 * hudN++, fw } });
    };
    const speech = (key: string, s2: string, _p: V3, _w: number, t0 = -1) => {
      if (t0 >= 0 && t < t0) return; const ml = Math.max(...s2.split("\n").map((l) => l.length));
      fxc.push({ key: "sp" + key, cw: 512, ch: 256, draw: (pp) => drawSpeech(pp, s2, ml > 14 ? 40 : 54), at: [0, 0, 0], w: 1, h: 1, hud: { sx: 0.04, sy: 0.56 - 0.3 * hudN++, fw: 0.82 } });
    };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 2; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.sin(u * 3)), h: size * (0.5 + 0.5 * Math.sin(u * 3)), rot: u }); };
    const burst = (p: V3, size: number, t0: number) => { const u = (t - t0) / 0.4; if (u > 0 && u < 1) fxc.push({ key: "burst" + q(u, 12), cw: 512, ch: 512, draw: (pp) => { pp.g.scale(512 / 600, 512 / 600); fxBurst(pp, q(u, 12)); }, at: p, w: size, h: size }); };
    const sweat = (p: V3, t0 = 0) => { const u = ((t - t0) * 1.4) % 1; fxc.push({ key: "sweat", cw: 128, ch: 128, draw: drawSweat, at: [p[0], p[1] - 0.12 * u, p[2]], w: 0.07, h: 0.07 }); };
    const KYLE_O = (p: Pen) => nameTag(p, "KYLE"), BREN_O = (p: Pen) => { curls(p, BRENDA.hair!); nameTag(p, "BRENDA"); };
    const DANA_O = (p: Pen) => { ponytail(p, DANA.hair!); nameTag(p, "DANA", "#fff6c8"); }, MAN_O = (p: Pen) => glasses(p), MGR_O = (p: Pen) => { glasses(p, 316); nameTag(p, "MGR", "#ffffff", 476); };
    const shoppers = (n: number, expr: Expr = "neutral") => { for (let i = 0; i < n; i++) person("sh" + i, SHOPPER(i), [-4.5, 6.2, -1.6, 4.4, -7.5, 2.6][i], [-4.6, -3.2, 3.4, -0.8, 1.6, -6.4][i], expr, { seed: 60 + i, mirror: i % 2 === 1 }); };
    const JERRY_O = (p: Pen) => { tinfoil(p); nameTag(p, "JERRY", "#dbe8ff"); };
    const staffBehind = (expr: Expr) => { person("kyle", KYLE, -1.1, -1.55, expr, { seed: 11, over: KYLE_O, overKey: "k" }); person("bren", BRENDA, 1.35, -1.6, expr, { seed: 12, over: BREN_O, overKey: "b" }); };

    const T0 = s.t0;
    this.lamp.visible = true; lampAt(LAMP_ON);
    if (id === 1) { // parking lot: he marches in with the lamp
      const m = lotWalk(t);
      person("man", LAMP_MAN, m[0], m[2], "neutral", { seed: 3, side: true, mode: "march", phase: lotPhase(t), mirror: true, over: undefined });
      lampAt(carry(m, -1), 0.3);
      txt("x47", "x47", [m[0] - 0.9, 2.35, m[2]], 1.0, "#ffe066", -0.1, at("forty"));
    } else if (id === 2) { // top-down: lamp + receipts
      txt("47", "47 TIMES", [LAMP_ON[0] + 0.05, 1.45, LAMP_ON[2] + 0.2], 0.5, "#ffe066", 0.2);
    } else if (id === 3) { // he walks in, MONDAY
      const m = manWalk(t, T0 - 1.6, SCENES[4] + 0.2), walking = t < SCENES[4] + 0.2;
      person("man", LAMP_MAN, m[0], m[2], "neutral", { seed: 3, side: walking, mode: walking ? "march" : "stand", phase: manPhase(t, T0 - 1.6, SCENES[4] + 0.2), over: walking ? undefined : MAN_O, overKey: "m" });
      lampAt(carry(m, 1), 0.3); shoppers(4);
      person("kyle", KYLE, CASHIER[0], CASHIER[2], "neutral", { seed: 11, over: KYLE_O, overKey: "k" });
      txt("mon", "MONDAY", [m[0] + 0.35, 2.0, m[2] - 0.4], 0.9, "#ffffff", -0.08, T0);
    } else if (id === 4) { // over Kyle's shoulder: lamp lands on the counter
      person("kyle", KYLE, 0.5, -1.3, "neutral", { seed: 11, over: KYLE_O, overKey: "k" });
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "neutral", { seed: 3, wave: 0.25, over: MAN_O, overKey: "m" });
      const k = ease(t, at("counter") - 0.5, at("counter")); lampAt(lerp3([LAMP_ON[0] + 0.05, 1.3, LAMP_ON[2] + 0.5], LAMP_ON, k));
      burst([LAMP_ON[0], 1.0, LAMP_ON[2] + 0.1], 0.45, at("counter"));
      shoppers(3);
    } else if (id === 5) { // "It doesn't work."
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "neutral", { seed: 3, over: MAN_O, overKey: "m" });
      speech("work", "It doesn't work.", [CUSTOMER[0] - 0.55, 1.8, CUSTOMER[2] - 0.15], 0.6, at("work") - 0.6);
      staffBehind("neutral");
    } else if (id === 6) { // the drawer pops, cash
      person("kyle", KYLE, 0.7, -0.95, t > at("refund") ? "smile" : "neutral", { seed: 11, over: KYLE_O, overKey: "k", look: 1 });
      burst([1.0, 1.0, -0.4], 0.35, at("refund"));
      txt("ref", "FULL REFUND", [0.95, 1.32, -0.3], 0.55, "#7fe07f", 0.1, at("refund"));
    } else if (id === 7) { // Kyle hands it over
      person("kyle", KYLE, CASHIER[0], CASHIER[2], "neutral", { seed: 11, over: (p) => { KYLE_O(p); drawCash(p, 2); }, overKey: "kc", wave: 0.55 });
      speech("noq", "No questions.", [CASHIER[0] + 0.45, 1.8, CASHIER[2] + 0.15], 0.5, at("questions") - 0.3);
    } else if (id === 8) { // Tuesday: he buys it back
      person("kyle", KYLE, CASHIER[0], CASHIER[2], t > at("back") ? "shock" : "neutral", { seed: 11, over: KYLE_O, overKey: "k", blink: t > at("back") ? false : undefined });
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], t > at("back") ? "smile" : "neutral", { seed: 3, over: (p) => { MAN_O(p); drawCash(p, 1); }, overKey: "mc", wave: 0.4 });
      lampAt(lerp3(LAMP_ON, [LAMP_ON[0] + 0.1, 0.95, LAMP_ON[2] + 0.45], ease(t, at("back") - 0.3, at("back") + 0.3)));
      txt("tue", "TUESDAY", [0.0, 1.95, 0.3], 0.75, "#ffffff", -0.1, at("tuesday"));
    } else if (id >= 9 && id <= 11) { // the break room
      const BX = BREAK[0];
      const kEx: Expr = id === 10 ? "smile" : "neutral", bEx: Expr = id === 11 ? "smile_closed" : "neutral";
      const kx = id === 9 ? BX - 0.75 : BX - 1.35, bx = id === 9 ? BX + 0.8 : BX + 1.35, kz = id === 9 ? -0.2 : -0.75;
      person("kyle", KYLE, kx, kz, kEx, { seed: 11, over: KYLE_O, overKey: "k", wave: id === 10 ? q(0.65 + 0.15 * Math.sin(t * 12), 6) : undefined, headTilt: id === 10 ? 6 : 0 });
      person("bren", BRENDA, bx, kz, bEx, { seed: 12, over: BREN_O, overKey: "b", headTilt: id === 11 ? q(8 * Math.sin(t * 2), 1) : 0 });
      person("mgr", MANAGER, BX + 1.95, -2.0, "nervous", { seed: 13, over: MGR_O, overKey: "g" });
      if (id === 9) txt("pool", "$$$", [BX - 0.1, 1.15, 0.0], 0.45, "#7fe07f", 0.05, at("pool"));
      if (id === 10) speech("crazy", "He's crazy.", [BX - 1.0, 2.0, -0.6], 0.6, at("crazy") - 0.3);
      if (id === 11) { for (let k = 0; k < 4; k++) { const u = ((t - T0) * 0.8 + k * 0.25) % 1; fxc.push({ key: "heart", cw: 512, ch: 300, draw: drawHeart, at: [BX + 1.2 + 0.25 * Math.sin(k * 2 + t * 2), 1.75 + 0.6 * u, -0.7], w: 0.18, h: 0.105 }); } }
    } else if (id === 12) { // NEW: Jerry from electronics, tinfoil hat, TVs full of aliens behind him
      const al = t > at("alien") - 0.05;
      person("jerry", JERRY, -7.7, 3.25, al ? "shock" : "stern", { seed: 21, over: JERRY_O, overKey: "j", headTilt: al ? 6 : -4, blink: al ? false : undefined });
      txt("alien", "ALIEN?!", [-7.5, 1.8, 3.58], 0.3, "#7be05a", 0.12, at("alien"));
    } else if (id === 13) { // WEEK 47, backlit entrance
      const m = manWalk(t, T0 - 1.6, SCENES[13] + 1.0);
      person("man", LAMP_MAN, m[0], m[2], "neutral", { seed: 3, mode: "march", phase: manPhase(t, T0 - 1.6, SCENES[13] + 1.0), over: MAN_O, overKey: "m" });
      lampAt(carry(m, 1), 0.3);
      txt("w47", "WEEK 47", [m[0] + 0.1, 2.35, m[2] + 0.4], 1.1, "#ffe066", 0.08, T0);
    } else if (id === 14) { // Dana
      person("dana", DANA, CASHIER[0], CASHIER[2], "neutral", { seed: 14, over: DANA_O, overKey: "d" });
      { const e: Expr = t > at("nobody") ? "shock" : "neutral"; person("kyle", KYLE, -0.55, -1.6, e, { seed: 11, over: KYLE_O, overKey: "k", blink: e === "shock" ? false : undefined }); person("bren", BRENDA, 0.78, -1.65, e, { seed: 12, over: BREN_O, overKey: "b", blink: e === "shock" ? false : undefined }); }
      txt("new", "NEW", [CASHIER[0] + 0.35, 1.95, CASHIER[2]], 0.35, "#ffe066", 0.15, at("dana"));
    } else if (id === 15) { // the plug
      burst([OUTLET[0], OUTLET[1], OUTLET[2] - 0.05], 0.18, at("plugs"));
    } else if (id === 16) { // nothing
      person("dana", DANA, CASHIER[0], CASHIER[2], "neutral", { seed: 14, over: DANA_O, overKey: "d" });
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "neutral", { seed: 3, over: MAN_O, overKey: "m", mirror: true });
      txt("click", "*click*", [LAMP_ON[0] - 0.02, 1.8, LAMP_ON[2] + 0.1], 0.22, "#ffffff", -0.05, at("nothing") - 0.4);
      txt("noth", "NOTHING.", [0.0, 1.85, -0.6], 0.5, "#9aa0a8", 0.05, at("nothing"));
    } else if (id === 17) { // shade off, no bulb
      lampAt(LAMP_ON, 0, 0.35 * ease(t, at("shade") - 0.4, at("shade")));
      txt("q", "?!", [LAMP_ON[0] + 0.12, 1.75, LAMP_ON[2] - 0.05], 0.22, "#ffe066", 0, at("bulb"));
      txt("nob", "NO BULB", [LAMP_ON[0] + 0.0, 1.62, LAMP_ON[2] + 0.04], 0.2, "#ff6a5a", 0.15, at("bulb") + 0.1);
    } else if (id === 18) { // stare-down profile
      lampAt(LAMP_ON, 0, 0.35);
      person("dana", DANA, 0.15, -0.42, "stern", { seed: 14, side: true, over: undefined });
      person("man", LAMP_MAN, 0.15, 0.5, "neutral", { seed: 3, side: true, mirror: true });
    } else if (id === 19) { // Dana: "Sir. This lamp has never worked."
      person("dana", DANA, CASHIER[0], CASHIER[2], "neutral", { seed: 14, over: DANA_O, overKey: "d" });
      speech("sir", "Sir. This lamp\nhas never worked.", [0.15, 1.97, CASHIER[2] - 0.5], 0.62, at("sir") - 0.2);
    } else if (id === 20) { // silence
      lampAt(LAMP_ON, 0, 0.35);
      person("dana", DANA, CASHIER[0], CASHIER[2], "neutral", { seed: 14, over: DANA_O, overKey: "d" });
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "neutral", { seed: 3, over: MAN_O, overKey: "m", mirror: true });
      staffBehind("shock"); shoppers(6, "shock");
      txt("cri", "*cricket*", [2.2, 2.6, 0.5], 0.8, "#ffffff", -0.05, T0 + 0.3);
    } else if (id === 21) { // the man smiles
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "smile", { seed: 3, over: MAN_O, overKey: "m" });
    } else if (id === 22) { // OWNER tag
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "smile", { seed: 3, wave: 0.7, over: (p) => { MAN_O(p); const g = p.g; g.fillStyle = "#f2c230"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.roundRect(372, 150, 170, 74, 10); g.fill(); g.stroke(); g.fillStyle = "#241726"; g.font = "900 40px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("OWNER", 457, 190); }, overKey: "mo" });
      sparkle([CUSTOMER[0] - 0.55, 1.95, CUSTOMER[2] - 0.15], 0.25, at("tag"));
      speech("fin", "Finally.", [CUSTOMER[0] + 0.25, 1.95, CUSTOMER[2] - 0.15], 0.5, at("finally") - 0.2);
    } else if (id === 23) { // hero shot
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], "smile", { seed: 3, over: (p) => { MAN_O(p); nameTag(p, "OWNER", "#f2c230"); }, overKey: "mt" });
      person("kyle", KYLE, -0.55, -1.2, "shock", { seed: 11, over: KYLE_O, overKey: "k", blink: false });
      person("bren", BRENDA, 0.75, -1.25, "shock", { seed: 12, over: BREN_O, overKey: "b", blink: false });
      txt("own", "THE OWNER", [CUSTOMER[0] - 0.1, 2.15, CUSTOMER[2]], 1.0, "#ffe066", -0.05, at("owner"));
    } else if (id === 24) { // 47 weeks of returns
      const wk = [1, 9, 17, 25, 33, 41, 46][Math.min(6, Math.floor((t - T0) * 3.2))];
      const off = ((t - T0) * 3.2) % 1;
      person("man", LAMP_MAN, CUSTOMER[0] - 0.15, CUSTOMER[2], wk % 2 ? "neutral" : "smile", { seed: 3, over: MAN_O, overKey: "m", wave: off < 0.5 ? 0.3 : undefined });
      person("kyle", KYLE, 0.5, -1.3, wk > 30 ? "stern" : "neutral", { seed: 11, over: KYLE_O, overKey: "k" });
      lampAt([LAMP_ON[0] - 0.35 + 0.22 * Math.sin(off * Math.PI), 0.95, LAMP_ON[2]]);
      txt("wk" + wk, "WEEK " + wk, [0.2, 2.0, 0.15], 0.7, "#ffffff", 0.05);
    } else if (id === 25) { // promoted
      person("dana", DANA_BOSS, CASHIER[0], CASHIER[2], "smile", { seed: 14, over: (p) => { ponytail(p, DANA.hair!); nameTag(p, "MANAGER", "#f2c230"); }, overKey: "db" });
      for (let k = 0; k < 18; k++) { const u = ((t - T0) * 0.7 + hh(k, 2)) % 1; fxc.push({ key: "conf" + (k % 5), cw: 64, ch: 64, draw: (p) => { p.g.fillStyle = ["#e2453c", "#f2c230", "#3b7dd8", "#3fae6a", "#e87ab0"][k % 5]; p.g.fillRect(8, 20, 48, 24); }, at: [CASHIER[0] - 0.8 + hh(k, 1) * 1.6, 2.4 - u * 1.8, CASHIER[2] + 0.4 + hh(k, 3) * 0.4], w: 0.06, h: 0.06, rot: t * 3 + k }); }
      txt("prom", "PROMOTED", [CASHIER[0], 1.86, CASHIER[2] + 0.2], 0.8, "#ffe066", -0.06, at("promoted"));
    } else if (id === 26) { // lamp duty in the parking lot
      person("jerry", JERRY, 3.35, 11.6, "stern", { seed: 21, over: JERRY_O, overKey: "j", headTilt: 14 });
      this.lamp.visible = false;
      person("kyle", KYLE, 1.4, 10.0, "nervous", { seed: 11, over: KYLE_O, overKey: "k" });
      person("bren", BRENDA, 2.4, 10.2, "nervous", { seed: 12, over: BREN_O, overKey: "b" });
      this.dutyLamps[0].visible = this.dutyLamps[1].visible = true;
      this.dutyLamps[0].position.set(1.4 + right.x * 0.3, 0.52, 10.15); this.dutyLamps[1].position.set(2.4 - right.x * 0.3, 0.52, 10.35);
      txt("duty", "LAMP DUTY", [1.9, 1.95, 10.1], 0.8, "#ffffff", -0.05, at("duty"));
    } else if (id === 27) { // still no bulb
      this.lamp.visible = false;
      const BX = BREAK[0];
      txt("click2", "*click*", [BX + 0.3, 1.14, 0.8], 0.2, "#ffffff", 0.05, at("still") - 0.3);
      txt("still", "STILL NO BULB", [BX + 0.28, 1.38, 0.62], 0.2, "#ffe066", -0.05, at("still") + 0.3);
    }
    if (id === 18 || id === 20) this.lamp.visible = true;

    // ---- cards -> meshes ----
    let ai = 0;
    for (const p of cards) {
      const a = this.actor(ai++), d = cam.position.distanceTo(this.v.set(p.at[0], p.at[1] + 1.2, p.at[2]));
      const [w, h, k] = tier(d);
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(...p.at);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), p.roll ?? 0);
      const s2 = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -s2 : s2, s2, s2); a.mesh.castShadow = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of fxc) {
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(...p.at);
      if (p.hud) { // place just in front of the lens at a fixed spot of the frame
        const D = 0.2, hh2 = D * Math.tan((cam.fov * Math.PI) / 360), hw2 = hh2 * cam.aspect;
        const fwd = this.v.set(0, 0, -1).applyQuaternion(cam.quaternion);
        const pos = cam.position.clone().addScaledVector(fwd, D)
          .addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), p.hud.sx * hw2)
          .addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), p.hud.sy * hh2);
        e2.mesh.position.copy(pos); e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0);
        const W2 = p.hud.fw * 2 * hw2; e2.mesh.scale.set(W2, W2 * (p.ch / p.cw), 1); e2.mesh.renderOrder = 20; continue;
      }
      e2.mesh.renderOrder = 0;
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}

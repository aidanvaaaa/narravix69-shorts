// "60 Seconds to Tsunami" world: a beach city (beach, promenade, Beach Blvd, Main St, blocks, skyline), the ocean that
// pulls back a mile, the wave, the flood, cars, and a big crowd of toon people, all posed per frame from tstory.ts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxPuff, fxSplash, fxContact, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { cloudHD, CLOUD_DAY, ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS, LOOK } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { facadeTex, storeTex, smashedTex, asphaltTex, sidewalkTex, sandTex, waterTex, streakTex, frondTex, carParts, CAR_COLS, palm, streetLamp, umbrella } from "./tdetail";
import { crowdOutfit, TV_MAN, GRANDMA, SURFER, LIFEGUARD, drawTV, drawBox, drawBoard, drawFish, drawShout, drawSpeech, shopSign, warnSign, drawFishGasp, drawShell, drawCrab, drawWeed, drawOtter, drawOctopus, BIG_GUY, drawChips, MUM, drawBelly } from "./ttoon";
import {
  FPS, KW, V3, at, shotAt, camAt, shakeAt, worldT, shoreZ, waveZ, waveH, floodFront, floodY, crashA, crashB, crashC, tvMan, granZ, RUN_V, SCENES,
  ease, smooth, clamp01, lerp, lerp3,
} from "./tstory";

const L = { ...LIGHTS.day, fog: "#cfe0f2", fogNear: 160, fogFar: 1700 };
const srgb = (hex: string, out: THREE.Color) => out.set(hex).convertLinearToSRGB();
const tier = (d: number): [number, number, number] => (d < 2.4 ? [1800, 3000, 3.0] : d < 5 ? [1080, 1800, 1.8] : d < 14 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const SHOUTS = ["AAAH!", "RUN!", "HELP!", "AAAH!", "MOVE!", "NOOO!"];
const SHOUT_COLS = ["#ffe066", "#ffffff", "#ff8a7a", "#ffe066", "#9fe3ff", "#ffffff"];

type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };

/** right side front block: [x0, z0, x1, z1, height, sign] (Main St runs along z at x -8..8; beach is z < 0) */
const BLOCKS: [number, number, number, number, number, string, string, string][] = [
  [12, 26, 34, 44, 22, "HOTEL", "#1d3f6e", "#f2c230"], [12, 44, 34, 60, 18, "ELECTRONICS", "#e2453c", "#ffffff"], [12, 60, 34, 86, 26, "PIZZA", "#3fae6a", "#ffffff"],
  [-34, 26, -12, 48, 20, "SURF SHOP", "#2fb5b0", "#ffffff"], [-34, 48, -12, 70, 24, "CAFE", "#6b4a2e", "#f4e3c0"], [-34, 70, -12, 86, 16, "BANK", "#2b2f3a", "#e8c45a"],
];
export const ROOF_R = 22, ROOF_L = 20;

export class TWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
  private ocean: THREE.Mesh; private foam: THREE.Mesh;
  private wave: THREE.Mesh; private waveGeo: THREE.PlaneGeometry;
  private flood: THREE.Mesh; private siren: THREE.Mesh;
  private cars: THREE.Group[] = [];
  private clouds: THREE.Mesh[] = [];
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1900, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);

    const r = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    const b = new Batch(), far = new Batch();
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bb = b) => bb.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const sand = lam("ts_sandM", () => ({ map: sandTex(false) })), wet = lam("ts_wetM", () => ({ map: sandTex(true) }));
    const road = lam("ts_roadM", () => ({ map: asphaltTex(false) })), main = lam("ts_mainM", () => ({ map: asphaltTex(true) })), walk = lam("ts_walkM", () => ({ map: sidewalkTex() }));
    const concrete = lam("ts_conc", () => ({ color: "#c9c2b4" })), roofM = lam("ts_roofM", () => ({ color: "#7a7672" })), white = lam("ts_white", () => ({ color: "#f2efe6" }));
    const facs = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => lam("ts_facM" + k, () => ({ map: facadeTex(k) })));
    const store = lam("ts_storeM", () => ({ map: storeTex() })), smashed = lam("ts_smashedM", () => ({ map: smashedTex() }));
    const metal = lam("ts_metal", () => ({ color: "#8a8f99" })), dark = lam("ts_darkM", () => ({ color: "#2b2f3a" })), red = lam("ts_red", () => ({ color: "#d8322f" }));
    const wood = lam("ts_wood", () => ({ color: "#b08a5a" })), yellow = lam("ts_yellow", () => ({ color: "#f2c230" }));
    const frond = lam("ts_frondM", () => ({ map: frondTex(), alphaTest: 0.4, side: THREE.DoubleSide }));

    // ---- ground: wet seabed (exposed when the sea pulls back), beach, promenade, Beach Blvd, Main St + sidewalks ----
    box(wet, -700, -0.4, -1300, 700, -0.05, -80, 8);
    box(sand, -700, -0.4, -80, 700, 0.0, 0, 6);
    box(concrete, -700, -0.2, 0, 700, 0.12, 9, 4);
    box(road, -700, -0.2, 9, 700, 0.02, 24, 8);
    box(walk, -700, -0.2, 24, -12, 0.14, 26, 4); box(walk, 12, -0.2, 24, 700, 0.14, 26, 4);
    box(main, -8, -0.2, 24, 8, 0.02, 420, 16);
    box(walk, -12, -0.2, 26, -8, 0.14, 420, 4); box(walk, 8, -0.2, 26, 12, 0.14, 420, 4);
    for (let x = -7; x < 7; x += 1.2) box(white, x, 0.021, 20.5, x + 0.6, 0.03, 23.5); // crosswalk
    for (let z = 10; z < 23; z += 1.2) box(white, -11.5, 0.021, z, -8.5, 0.03, z + 0.6);
    // ---- blocks along Main St (front blocks have storefronts and signs) ----
    BLOCKS.forEach(([x0, z0, x1, z1, h, sign, bg, fg], i) => {
      box(facs[i % 8], x0, 0, z0, x1, h, z1, 8); box(roofM, x0 - 0.2, h, z0 - 0.2, x1 + 0.2, h + 0.5, z1 + 0.2); // parapet
      const sx = x0 > 0 ? x0 - 0.02 : x1 + 0.02;
      const shop = i === 1 ? smashed : store;
      box(shop, Math.min(sx, sx + (x0 > 0 ? -0.3 : 0.3)), 0, z0 + 0.8, Math.max(sx, sx + (x0 > 0 ? -0.3 : 0.3)), 4, z1 - 0.8, 0);
      box(lam("ts_awn" + i, () => ({ color: bg })), Math.min(sx, sx + (x0 > 0 ? -1.4 : 1.4)), 4.0, z0 + 0.8, Math.max(sx, sx + (x0 > 0 ? -1.4 : 1.4)), 4.25, z1 - 0.8, 0);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(10, z1 - z0 - 3), 1.6), lam("ts_signM" + i, () => ({ map: shopSign(sign, bg, fg) })));
      sg.position.set(sx + (x0 > 0 ? -0.35 : 0.35), 5.4, (z0 + z1) / 2); sg.rotation.y = x0 > 0 ? -Math.PI / 2 : Math.PI / 2; R.add(sg);
      // beach-facing side also gets a storefront on the first block
      if (z0 === 26) box(store, x0 + 1, 0, z0 - 0.32, x1 - 1, 4, z0 - 0.02, 0);
      // rooftop clutter: AC units, a water tower, an antenna
      for (let k = 0; k < 3; k++) { const ax = x0 + 3 + r() * (x1 - x0 - 6), az = z0 + 3 + r() * (z1 - z0 - 6); box(metal, ax - 1, h + 0.5, az - 0.8, ax + 1, h + 1.6, az + 0.8); }
      if (i % 2 === 0) { const wx = (x0 + x1) / 2 + 4, wz = (z0 + z1) / 2 + 2; b.add(new THREE.CylinderGeometry(1.6, 1.6, 3.2, 14).translate(wx, h + 3.6, wz), wood); b.add(new THREE.ConeGeometry(1.8, 1.2, 14).translate(wx, h + 5.8, wz), dark);
        for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) b.add(new THREE.CylinderGeometry(0.08, 0.08, 2, 6).translate(wx + dx, h + 1.5, wz + dz), dark); }
      // fire escape zig-zags on the street face
      for (let fy = 7; fy < h - 1; fy += 3.2) box(dark, Math.min(sx, sx + (x0 > 0 ? -1.1 : 1.1)), fy, z0 + 4, Math.max(sx, sx + (x0 > 0 ? -1.1 : 1.1)), fy + 0.1, z0 + 9);
    });
    // more blocks up the street, the beachfront wall of buildings, and the skyline beyond (no shadows)
    for (const side of [-1, 1]) {
      for (let z = 94; z < 420; z += 66) for (let k = 0; k < 2; k++) {
        const z0 = z + k * 31, h = 26 + r() * 40 + (z > 200 ? 30 : 0);
        box(facs[Math.floor(r() * 8)], side > 0 ? 12 : -34, 0, z0, side > 0 ? 34 : -12, h, z0 + 29, 8, far); box(roofM, side > 0 ? 11.8 : -34.2, h, z0 - 0.2, side > 0 ? 34.2 : -11.8, h + 0.5, z0 + 29.2, 0, far);
        box(store, side > 0 ? 11.7 : -12.3, 0, z0 + 1, side > 0 ? 12 : -12, 4, z0 + 28, 0, far);
      }
      for (let x = 40; x < 520; x += 24) { const h = 14 + r() * 34; box(facs[Math.floor(r() * 8)], side * x - 10, 0, 26, side * x + 10, h, 26 + 16 + r() * 10, 8, far); }
    }
    for (let i = 0; i < 260; i++) {
      const x = (r() - 0.5) * 900, z = 120 + r() * 700; if (Math.abs(x) < 40 && z < 430) continue;
      const centre = Math.exp(-((x / 260) ** 2)) * Math.exp(-(((z - 450) / 300) ** 2)), h = 30 + r() * 50 + centre * 160, w = 14 + r() * 16;
      box(facs[i % 8], x - w / 2, 0, z - w / 2, x + w / 2, h, z + w / 2, 10, far);
      if (h > 140 && r() < 0.5) box(white, x - 0.6, h, z - 0.6, x + 0.6, h + 26, z + 0.6, 0, far);
    }
    // ---- promenade & beach props: palms, lamps, benches, lifeguard tower, umbrellas, towels, the siren pole ----
    for (let x = -300; x <= 300; x += 16) if (Math.abs(x) > 9) palm(b, x, 4.5, 8 + r() * 3, r, frond);
    for (let x = -296; x <= 296; x += 32) streetLamp(b, x, 8.6, 1);
    for (let z = 34; z < 400; z += 22) { streetLamp(b, 8.6, z, -1); streetLamp(b, -8.6, z, 1); }
    for (let x = -60; x <= 60; x += 12) { box(wood, x - 1, 0.45, 2.0, x + 1, 0.55, 2.6); box(dark, x - 0.9, 0.12, 2.1, x - 0.8, 0.45, 2.5); box(dark, x + 0.8, 0.12, 2.1, x + 0.9, 0.45, 2.5); }
    box(wood, -12.6, 0, -32.6, -12.3, 2.5, -32.3); box(wood, -10.3, 0, -32.6, -10.0, 2.5, -32.3); box(wood, -12.6, 0, -30.3, -12.3, 2.5, -30.0); box(wood, -10.3, 0, -30.3, -10.0, 2.5, -30.0);
    box(white, -12.8, 2.5, -32.8, -9.8, 4.6, -29.8); box(red, -13.0, 4.6, -33.0, -9.6, 4.9, -29.6); box(lam("ts_lg", () => ({ color: "#e2453c" })), -12.2, 3.2, -29.79, -10.4, 3.9, -29.75);
    const umbCols = ["#e2453c", "#f2c230", "#3b7dd8", "#3fae6a", "#e87ab0", "#f08a2c"];
    for (let i = 0; i < 26; i++) { const x = -40 + (i % 13) * 6.5 + r() * 2, z = -14 - Math.floor(i / 13) * 14 - r() * 6; umbrella(b, x, z, umbCols[i % 6]);
      box(lam("ts_towel" + (i % 6), () => ({ color: umbCols[(i + 2) % 6] })), x + 0.4, 0.01, z + 0.6, x + 1.2, 0.03, z + 2.4); }
    b.add(new THREE.CylinderGeometry(0.12, 0.15, 9, 8).translate(4, 4.5, -4), metal);
    box(yellow, 3.4, 8.2, -4.6, 4.6, 9.0, -3.4); box(dark, 3.6, 8.3, -3.42, 4.4, 8.9, -3.38);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), lam("ts_warnM", () => ({ map: warnSign() }))); ws.position.set(4, 3.0, -3.84); R.add(ws);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6).translate(4, 1.1, -3.9), metal);
    // street furniture: hydrants, bins, traffic lights at the corner
    for (const [x, z] of [[9.2, 30], [-9.2, 52], [9.2, 78], [-9.2, 100]]) { b.add(new THREE.CylinderGeometry(0.18, 0.2, 0.7, 10).translate(x, 0.5, z), red); b.add(new THREE.SphereGeometry(0.19, 10, 6).translate(x, 0.85, z), red); }
    for (const [x, z] of [[10.8, 36], [-10.8, 40], [10.8, 66], [-10.8, 76]]) b.add(new THREE.CylinderGeometry(0.3, 0.26, 0.95, 10).translate(x, 0.6, z), lam("ts_bin", () => ({ color: "#3f6b4a" })));
    for (const [x, z, s] of [[8.4, 24.4, -1], [-8.4, 24.4, 1]] as const) {
      b.add(new THREE.CylinderGeometry(0.1, 0.1, 6, 8).translate(x, 3, z), dark); box(dark, Math.min(x, x + s * 4), 5.8, z - 0.08, Math.max(x, x + s * 4), 5.95, z + 0.08);
      box(dark, x + s * 3.6 - 0.25, 4.7, z - 0.25, x + s * 3.6 + 0.25, 5.8, z + 0.25);
      for (const [k, c] of [[0, "#d8322f"], [1, "#f2c230"], [2, "#3fae6a"]] as const) b.add(new THREE.SphereGeometry(0.1, 8, 6).translate(x + s * 3.6, 5.6 - k * 0.32, z - 0.27), lam("ts_tl" + k, () => ({ color: c })));
    }
    // stranded fishing boat + rocks + seaweed on the exposed seabed
    box(lam("ts_hull", () => ({ color: "#f4f1ea" })), -24, -0.1, -244, -15, 1.6, -240, 0); box(lam("ts_hull2", () => ({ color: "#2f6fb0" })), -24, -0.1, -244.05, -15, 0.6, -239.95, 0);
    box(wood, -22, 1.6, -243.5, -18, 3.1, -240.5, 0); b.add(new THREE.CylinderGeometry(0.08, 0.08, 6, 6).translate(-19.5, 4.5, -242), wood);
    for (let i = 0; i < 40; i++) b.add(new THREE.DodecahedronGeometry(0.4 + r() * 1.4, 0).translate((r() - 0.5) * 200, -0.1, -100 - r() * 500), lam("ts_rock", () => ({ color: "#6f6a62" })));
    // ---- the traffic jam on Main St (static) + parked cars ----
    for (let k = 0; k < 24; k++) {
      const lane = k % 2 ? -3.6 : 3.6, z = 102 + Math.floor(k / 2) * 6.4 + r() * 0.8, m = new THREE.Matrix4().compose(V(lane + (r() - 0.5) * 0.6, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2 + (r() - 0.5) * 0.25), V(1, 1, 1));
      carParts(CAR_COLS[k % CAR_COLS.length], b, m);
    }
    for (const [x, z, ry] of [[-6.6, 40, Math.PI / 2], [-6.6, 62, Math.PI / 2], [6.6, 70, -Math.PI / 2], [-20, 11.5, 0], [26, 11.5, Math.PI], [-6.6, 84, Math.PI / 2 + 0.3]] as const)
      carParts(CAR_COLS[Math.floor(r() * CAR_COLS.length)], b, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(1, 1, 1)));
    b.build(R); far.build(R, false);

    // ---- moving cars for the crash ----
    for (const col of ["#3b7dd8", "#e2453c", "#f2c230"]) { const cb = new Batch(), g = new THREE.Group(); carParts(col, cb, new THREE.Matrix4()); cb.build(g); this.cars.push(g); R.add(g); }
    // ---- ocean, shoreline foam, the wave, the flood ----
    const wt = waterTex(); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(60, 45);
    this.ocean = new THREE.Mesh(new THREE.PlaneGeometry(4000, 3000), new THREE.MeshBasicMaterial({ map: wt, color: "#d8eef8" }));
    this.ocean.rotation.x = -Math.PI / 2; R.add(this.ocean);
    this.foam = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4), new THREE.MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.8, depthWrite: false }));
    this.foam.rotation.x = -Math.PI / 2; R.add(this.foam);
    this.waveGeo = new THREE.PlaneGeometry(2600, 1, 90, 34);
    const cols: number[] = []; const pos = this.waveGeo.attributes.position;
    const ramp = [[0, "#173f58"], [0.45, "#2a7aa0"], [0.78, "#58b2cc"], [0.9, "#bfe9f2"], [1, "#ffffff"]] as const;
    for (let i = 0; i < pos.count; i++) {
      const v = pos.getY(i) + 0.5; let c = new THREE.Color(ramp[0][1]);
      for (let k = 1; k < ramp.length; k++) if (v <= ramp[k][0]) { c = new THREE.Color(ramp[k - 1][1]).lerp(new THREE.Color(ramp[k][1]), (v - ramp[k - 1][0]) / (ramp[k][0] - ramp[k - 1][0])); break; }
      cols.push(c.r, c.g, c.b);
    }
    this.waveGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    (this.waveGeo as any).userData.v0 = Float32Array.from(pos.array as Float32Array);
    const st = streakTex(); st.wrapS = THREE.RepeatWrapping; st.repeat.set(26, 1);
    this.wave = new THREE.Mesh(this.waveGeo, new THREE.MeshBasicMaterial({ vertexColors: true, map: st, side: THREE.DoubleSide }));
    this.wave.frustumCulled = false; R.add(this.wave);
    const ft = waterTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(14, 14);
    this.flood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ft, color: "#b9d9e6", transparent: true, opacity: 0.9 }));
    this.flood.rotation.x = -Math.PI / 2; R.add(this.flood);
    this.siren = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff2a1a" })); this.siren.position.set(4, 9.35, -4); this.siren.layers.set(NOINK); R.add(this.siren);
    // a few soft clouds
    const cm = [0, 1, 2, 3].map((k) => cloudHD(k + 20, CLOUD_DAY));
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cm[i % 4], transparent: true, depthWrite: false, fog: false }));
      const w = 90 + hh(i, 3) * 120; m.position.set((hh(i, 1) - 0.5) * 1600, 180 + hh(i, 2) * 220, i % 2 ? -1200 - hh(i, 4) * 300 : 900 + hh(i, 4) * 400);
      m.scale.set(w, w / 2.2, 1); m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, te = worldT(t, id);
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.3, c.pos[1] + sh * 0.2, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.05);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // light: sunny afternoon; the sky dims a little as the wave rises
    const dim = 1 - 0.25 * ease(te, KW.wall, KW.slams) + 0.25 * ease(te, KW.slams + 1, KW.knee + 1);
    const sunDir = V(-0.35, 0.72, 0.6).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI; this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const RR = 45; this.sun.position.copy(focus).addScaledVector(sunDir, 120); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -RR; sc.right = RR; sc.top = RR; sc.bottom = -RR; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    TONE.uLitCol.value.set(L.lit[0] * dim, L.lit[1] * dim, L.lit[2] * (0.9 + 0.1 * dim)); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK.day.bounce); TONE.uSat.value = 1.08;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms; LOOK.day.sky.c.forEach((h, i) => srgb(h, su["c" + i].value));
    if (dim < 1) for (let i = 0; i < 5; i++) su["c" + i].value.lerp(new THREE.Color("#5d6f86"), (1 - dim) * 1.6);
    const e = LOOK.day.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position);
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- sea, wave, flood ----
    const hook = id === 1, sz = hook ? -150 - 6 * t : shoreZ(te), wz = hook ? -150 - 6 * t : waveZ(te), wh = hook ? 58 + 2 * t : waveH(te);
    this.ocean.position.set(0, 0.03, sz - 1500); this.foam.position.set(0, 0.05, sz + 1);
    this.wave.visible = wh > 0.5;
    if (this.wave.visible) {
      const P = this.waveGeo.attributes.position as THREE.BufferAttribute, v0 = (this.waveGeo as any).userData.v0 as Float32Array;
      for (let i = 0; i < P.count; i++) {
        const x = v0[i * 3], v = v0[i * 3 + 1] + 0.5;
        const H = wh * (1 + 0.1 * Math.sin(x / 70 + te * 0.8) + 0.06 * Math.sin(x / 23 - te * 1.7));
        const lip = v > 0.82 ? (v - 0.82) / 0.18 : 0;
        const y = H * (v < 0.9 ? v : 0.9 + (v - 0.9) * 0.4) - lip * lip * H * 0.08;
        const z = wz + H * (0.42 * v * v + 0.25 * lip * lip);
        P.setXYZ(i, x + cam.position.x * 0, y - 0.3, z);
      }
      P.needsUpdate = true;
    }
    const fy = floodY(te), ff = floodFront(te);
    this.flood.visible = fy > -0.5 && !hook;
    if (this.flood.visible) { this.flood.position.set(0, fy, (-95 + ff) / 2); this.flood.scale.set(160, ff + 95, 1); }
    this.siren.visible = te > KW.sirens - 0.1 && te < KW.slams && Math.sin(te * 14) > 0;

    // ---- crash cars ----
    const place = (g: THREE.Group, s: { p: V3; ry: number }) => { g.position.set(...s.p); g.rotation.set(0, s.ry, 0); };
    if (te >= 18) { place(this.cars[0], crashA(te)); place(this.cars[1], crashB(te)); place(this.cars[2], crashC(te)); }
    else { place(this.cars[0], { p: [-60, 0, 14], ry: 0 }); place(this.cars[1], { p: [1.6, 0, 140], ry: Math.PI / 2 }); place(this.cars[2], { p: [1.7, 0, 150], ry: Math.PI / 2 }); }
    if (hook || te > KW.slams + 2) { place(this.cars[0], { p: [2.6, 0, 15.6], ry: 0.75 }); place(this.cars[1], { p: [2.4, 0, 18.6], ry: Math.PI / 2 - 0.4 }); place(this.cars[2], { p: [1.7, 0, 23.2], ry: Math.PI / 2 }); }

    // ---- cast ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    type PO = { side?: boolean; mirror?: boolean; mode?: "march" | "stand" | "stroll" | "sit" | "fall"; phase?: number; wave?: number; tilt?: number; headTilt?: number; y?: number; seed: number; blink?: boolean; prop?: (p: Pen, side: boolean) => void; propKey?: string; scale?: number };
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 16), wv = opt.wave === undefined ? undefined : q(opt.wave, 6);
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${wv}|${q(opt.tilt ?? 0, 1)}|${q(opt.headTilt ?? 0, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.propKey ?? ""}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.25 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, wave: wv, tilt: opt.tilt, headTilt: opt.headTilt, facing: 0 });
        opt.prop?.(p, !!opt.side);
      };
      cards.push({ key, draw, at: [x, opt.y ?? 0, z], mirror, scale: opt.scale });
      if ((opt.y ?? 0) < 0.2 && fy < 0) fxc.push({ key: "blob", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5a5560"), at: [x, (opt.y ?? 0) + 0.15, z], w: 0.9, h: 0.6, flat: true });
    };
    /** a person running in direction (dx, dz): side view, mirrored to face the way they run on screen */
    const runner = (i: number, o: Outfit, x: number, z: number, dx: number, dz: number, expr: Expr, y = 0, extra: Partial<PO> = {}) =>
      person("c" + i, o, x, z, expr, { side: true, mode: "march", phase: (t * 2.4 + hh(i, 9)) % 1, mirror: dx * right.x + dz * right.z < 0, seed: 40 + i, y, ...extra });
    const shout = (i: number, x: number, y: number, z: number, every = 1.6) => {
      const u = ((t + hh(i, 21) * every) % every) / every; if (u > 0.55) return;
      const k = (i + Math.floor((t + hh(i, 21) * every) / every)) % SHOUTS.length;
      fxc.push({ key: "sh" + k, cw: 512, ch: 256, draw: (p) => drawShout(p, SHOUTS[k], SHOUT_COLS[k], hh(k, 3) * 0.3 - 0.15), at: [x, y + 0.3 * u, z], w: 1.1, h: 0.55 });
    };
    const puff = (x: number, y: number, z: number, t0: number, size = 2.2, period = 0.9) => {
      if (te < t0) return; const u = ((te - t0) % period) / period;
      fxc.push({ key: "puff" + q(u, 10), cw: 512, ch: 512, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxPuff(p, q(u, 10)); }, at: [x, y + u * 2.5, z], w: size * (0.6 + u), h: size * (0.6 + u), soft: true });
    };
    const ROOFTOP = (n: number, expr: Expr, look = false) => {
      for (let i = 0; i < n; i++) {
        const left = i % 2 === 1, k = Math.floor(i / 2);
        const x = left ? -13.2 - (k % 3) * 0.9 : 13.2 + (k % 3) * 0.9, z = 27.5 + (k * 2.3) % 44 + hh(i, 5) * 0.8, y = (left ? ROOF_L : ROOF_R) + 0.5;
        if (left && z > 85) continue;
        person("r" + i, crowdOutfit(i + 7), x, z, i % 5 === 0 && !look ? "nervous" : expr, { seed: 60 + i, y, wave: !look && i % 4 === 0 ? q(0.5 + 0.5 * Math.sin(t * 6 + i), 4) : undefined });
      }
    };
    const floaters = () => { // rubber duck, beach ball, flip-flops bobbing in the flood
      const yy = fy + 0.04 + 0.03 * Math.sin(te * 3);
      fxc.push({ key: "duck", cw: 256, ch: 256, draw: (p) => { p.ol = 8; p.ell(128, 160, 70, 50, "#f2c230"); p.ell(170, 100, 40, 38, "#f2c230"); p.poly([[200, 100], [240, 110], [200, 120]], "#f08a2c", 6); p.dot(178, 92, 7); p.ol = 12; }, at: [1.2, yy + 0.12, 25.5], w: 0.35, h: 0.35 });
      const fph = q((te * 0.5) % 1, 6);
      fxc.push({ key: "otF" + fph, cw: 400, ch: 400, draw: (p) => drawOtter(p, true, fph), at: [3.4, yy + 0.15, 26.4], w: 0.8, h: 0.8 });
      for (let k = 0; k < 3; k++) fxc.push({ key: "weedF", cw: 400, ch: 400, draw: (p) => drawWeed(p, 1), at: [-4 + k * 3.1, yy + 0.03, 24 + k * 1.7], w: 1.0, h: 0.8, flat: true, rot: k });
      fxc.push({ key: "ball", cw: 256, ch: 256, draw: (p) => { p.ol = 8; p.ell(128, 128, 110, 110, "#ffffff"); p.poly([[128, 18], [70, 128], [128, 238]], "#e2453c", 0); p.poly([[128, 18], [186, 128], [128, 238]], "#3b7dd8", 0); p.ol = 12; }, at: [-2.5, yy + 0.2, 27.2], w: 0.45, h: 0.45 });
    };

    if (id === 1) { // HOOK: the wave over the beach, the crowd sprinting at the lens
      for (let i = 0; i < 34; i++) {
        const x = -7.5 + hh(i, 1) * 15, z = 18 + hh(i, 2) * 34 + t * 2.2;
        if (z > c.pos[2] - 4) continue;
        runner(i, crowdOutfit(i), x, z, 0, 1, i % 4 === 0 ? "nervous" : "shock");
        if (i % 3 === 0) shout(i, x, 2.6, z);
      }
      puff(2.0, 1.2, 16.5, 0, 3.0);
    } else if (id === 2) { // sunny beach, sirens, nobody moves
      const spots: [number, number, "sit" | "stand"][] = [[-8, -18, "sit"], [-3.5, -22, "sit"], [1.5, -16, "stand"], [6, -20, "sit"], [9, -13, "stand"], [-11, -12, "stand"], [3.5, -28, "sit"], [-6, -30, "stand"], [12, -26, "sit"], [-1, -10, "stand"]];
      spots.forEach(([x, z, m], i) => person("b" + i, crowdOutfit(i + 30), x, z, i === 4 && te > at("drill") ? "grin" : te > at("sirens") && i % 3 === 0 ? "neutral" : "smile", { seed: 80 + i, mode: m }));
      person("lg", LIFEGUARD, -11.2, -29.6, "neutral", { seed: 90, y: 2.5 });
      if (te > at("drill") - 0.1) fxc.push({ key: "drill", cw: 512, ch: 256, draw: (p) => drawSpeech(p, "IT'S A DRILL"), at: [9.6, 3.0, -13], w: 1.8, h: 0.9 });
      if (te > at("sirens") && Math.sin(te * 14) > 0) fxc.push({ key: "wail", cw: 512, ch: 256, draw: (p) => drawShout(p, "WEEOOO", "#ff8a7a", 0.1), at: [4.3, 10.5, -4], w: 2.6, h: 1.3 });
    } else if (id === 3) { // the surfer and the vanishing ocean
      const shock = t > at("gone");
      person("surf", SURFER, 10, -78, shock ? "shock" : "neutral", { seed: 91, prop: (p) => drawBoard(p), propKey: "board", blink: shock ? false : undefined });
      for (let i = 0; i < 4; i++) person("b" + i, crowdOutfit(i + 30), -6 + i * 7, -50 - i * 3, shock ? "shock" : "neutral", { seed: 80 + i });
    } else if (id === 4) { // a mile of seabed; then fish flopping
      const FC = ["#8fb4c8", "#c8b48f", "#a8c88f", "#c88fa8", "#8fc8b8", "#e0a060", "#b0a0d8"];
      if (t < at("fish")) {
        for (let i = 0; i < 12; i++) person("b" + i, crowdOutfit(i + 30), -14 + i * 2.6, -74 + hh(i, 3) * 3, i % 2 ? "shock" : "nervous", { seed: 80 + i, wave: i % 3 === 0 ? 1 : undefined });
        // the exposed seabed is littered with sea life: weed beds, shells, starfish, flopping fish, otters
        for (let k = 0; k < 90; k++) {
          const x = (hh(k, 31) - 0.5) * 120, z = -92 - hh(k, 32) * 200, kind = k % 5, sz = 1.4 + hh(k, 33) * 2.2;
          if (kind === 0 || kind === 1) fxc.push({ key: "weed" + (k % 4), cw: 400, ch: 400, draw: (p) => drawWeed(p, k % 4), at: [x, sz * 0.45, z], w: sz * 1.3, h: sz });
          else if (kind === 2) fxc.push({ key: "shell" + (k % 3), cw: 400, ch: 400, draw: (p) => drawShell(p, k % 3), at: [x, 0.4, z], w: 1.0, h: 1.0 });
          else { const ph = q(Math.sin(te * 8 + k), 4); fxc.push({ key: "fishW" + (k % 7) + "_" + ph, cw: 400, ch: 200, draw: (p) => drawFish(p, ph, FC[k % 7]), at: [x, 0.35 + Math.max(0, Math.sin(te * 6 + k)) * 0.5, z], w: 1.4, h: 0.7, rot: ph * 0.3 }); }
        }
        for (let k = 0; k < 3; k++) fxc.push({ key: "otter", cw: 400, ch: 400, draw: (p) => drawOtter(p), at: [-20 + k * 16, 1.2, -96 - k * 4], w: 2.4, h: 2.4 });
      } else {
        // close on the sand: gasping fish, a crab, shells, an octopus and one very confused otter
        for (let i = 0; i < 7; i++) {
          const ph = q(Math.sin(te * 9 + i * 1.7), 4), hop = Math.max(0, Math.sin(te * 6 + i)) * 0.18, open = Math.sin(te * 7 + i * 2.1) > 0;
          fxc.push({ key: "fishG" + i + "_" + ph + (open ? "o" : "c"), cw: 400, ch: 200, draw: (p) => drawFishGasp(p, ph, open, FC[i]), at: [-1.2 + i * 0.4, 0.12 + hop, -119.6 - hh(i, 2) * 1.6], w: 0.42, h: 0.21, rot: ph * 0.3 });
        }
        for (const [x, z, k] of [[-1.5, -118.9, 0], [0.75, -118.5, 1], [1.55, -120.6, 2], [-0.35, -118.3, 3], [-2.2, -121.2, 4], [2.2, -122.4, 5]] as const)
          fxc.push({ key: "shell" + (k % 3) + "c", cw: 400, ch: 400, draw: (p) => drawShell(p, k), at: [x, 0.09, z], w: 0.18, h: 0.18 });
        const cph = q((te * 3) % 1, 6); fxc.push({ key: "crab" + cph, cw: 400, ch: 400, draw: (p) => drawCrab(p, cph), at: [0.4 - (te - at("fish")) * 0.35, 0.11, -118.9], w: 0.24, h: 0.24 });
        const oph = q((te * 1.2) % 1, 6); fxc.push({ key: "octo" + oph, cw: 400, ch: 400, draw: (p) => drawOctopus(p, oph), at: [-1.9, 0.23, -121.6], w: 0.46, h: 0.46 });
        fxc.push({ key: "otter", cw: 400, ch: 400, draw: (p) => drawOtter(p), at: [1.75, 0.36, -122.1], w: 0.72, h: 0.72 });
        if (te > at("fish") + 0.5) fxc.push({ key: "otq", cw: 512, ch: 256, draw: (p) => drawShout(p, "?!", "#ffe066", 0), at: [1.75, 0.85, -122.1], w: 0.4, h: 0.2 });
        for (const [x, z, k] of [[-2.6, -123.4, 0], [2.9, -124, 1], [-0.7, -123, 2], [0.9, -124.5, 3]] as const)
          fxc.push({ key: "weed" + k, cw: 400, ch: 400, draw: (p) => drawWeed(p, k), at: [x, 0.32, z], w: 0.8, h: 0.66 });
      }
    } else if (id === 5) { // the city panics
      if (t < at("panics")) { // one guy is unbothered
        const munch = q(Math.max(0, Math.sin(te * 5)), 4);
        person("big", BIG_GUY, 8.5, 30, "neutral", { seed: 99, prop: (p) => drawChips(p, munch), propKey: "chips" + munch, blink: (te % 1.3) < 0.25 });
        if (te > SCENES[4] + 0.35) fxc.push({ key: "ehh", cw: 512, ch: 256, draw: (p) => drawSpeech(p, "ehh..."), at: [9.15, 2.35, 30], w: 1.1, h: 0.55 });
      } else {
        const zm = 40.5 + (t - at("panics")) * 3.4;
        person("mum", MUM, 1.7, zm, "shock", { seed: 97, mode: "march", phase: (t * 2.6) % 1, prop: (p) => drawBelly(p), propKey: "belly", blink: false });
        fxc.push({ key: "mumS", cw: 512, ch: 256, draw: (p) => drawShout(p, "AAAAH!", "#ff8ab8", -0.1), at: [1.6, 2.35 + 0.05 * Math.sin(te * 20), zm], w: 1.3, h: 0.65 });
      }
      for (let i = 0; i < 40; i++) {
        const x0 = -9 + hh(i, 1) * 18, z0 = 4 + hh(i, 2) * 30;
        if (t < at("panics")) person("p" + i, crowdOutfit(i), x0, z0, i % 4 ? "neutral" : "nervous", { seed: 40 + i, mode: i % 6 === 0 ? "stroll" : "stand", phase: (t * 0.8 + hh(i, 4)) % 1 });
        else {
          const z = z0 + (t - at("panics")) * (RUN_V + hh(i, 3) * 1.5); if (z > c.pos[2] - 3) continue;
          if (i % 9 === 4) person("p" + i, crowdOutfit(i), x0, z - 1, "shock", { seed: 40 + i, mode: "fall" });
          else runner(i, crowdOutfit(i), x0, z, hh(i, 6) * 0.4 - 0.2, 1, "shock");
          if (i % 3 === 0) shout(i, x0, 2.6, z);
        }
      }
    } else if (id === 6) { // cars crash into cars
      if (te > at("crash")) {
        const u = (te - at("crash")) / 0.5; if (u < 1) fxc.push({ key: "bang" + q(u, 12), cw: 512, ch: 512, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxBurst(p, q(u, 12)); }, at: [0.2, 1.2, 15.8], w: 4, h: 4 });
        if (te > at("crash") + 0.1) fxc.push({ key: "crashT", cw: 512, ch: 256, draw: (p) => drawShout(p, "CRASH!", "#ffffff", -0.12), at: [-0.5, 3.4, 16], w: 3.2, h: 1.6 });
        puff(0.6, 1.0, 16, at("crash") + 0.1, 2.4); puff(1.8, 1.0, 21.5, at("crash") + 0.85, 2.0, 1.1);
      }
      for (let i = 0; i < 10; i++) { const z = 26 + hh(i, 2) * 10 + (t - SCENES[5]) * RUN_V, x = 9.5 + hh(i, 1) * 2 * (i % 2 ? 1 : -1) * 0.6 - (i % 2 ? 0 : 19); runner(i, crowdOutfit(i), x, z, 0, 1, "shock"); }
    } else if (id === 7) { // the TV man (+ other looters)
      const m = tvMan(t), front = t > at("did") - 0.15 && t < at("pay") + 0.5;
      if (front) person("tv", TV_MAN, m[0], m[2], "grin", { seed: 95, prop: (p) => drawTV(p, false), propKey: "tvF", mode: "march", phase: (t * 2.6) % 1 });
      else runner(95, TV_MAN, m[0], m[2], m[0] < 10.2 ? 0 : -1, 1, "grin", 0, { prop: (p, sd) => drawTV(p, sd), propKey: "tvS" });
      runner(96, crowdOutfit(50), 13 - Math.min(2.5, (t - 21.8) * 3), 50.5 + Math.max(0, t - 22.4) * 4.2, -0.3, 1, "grin", 0, { prop: (p, sd) => drawBox(p, sd), propKey: "box" });
      runner(97, crowdOutfit(51), 11.5, 41 + (t - SCENES[6]) * 4.6, 0, 1, "nervous", 0, { prop: (p, sd) => drawBox(p, sd), propKey: "box" });
      for (let i = 0; i < 8; i++) runner(i, crowdOutfit(i), -6 + hh(i, 1) * 12, 30 + hh(i, 2) * 16 + (t - SCENES[6]) * RUN_V, 0, 1, "shock");
    } else if (id === 8) { // grandma outruns them all
      const gz = granZ(t);
      for (let i = 0; i < 18; i++) {
        const z = 60 + (t - SCENES[7]) * RUN_V + (hh(i, 2) - 0.3) * 10, x = -6 + hh(i, 1) * 12; if (Math.abs(x - 0) < 0.1) continue;
        runner(i, crowdOutfit(i), x, z, 0, 1, i % 3 ? "shock" : "nervous");
        if (i % 4 === 0) shout(i, x, 2.6, z, 1.9);
      }
      runner(98, GRANDMA, 2.6, gz, 0, 1, "grin", 0, { phase: (t * 3.6) % 1 });
      if (t > at("outrunning")) fxc.push({ key: "zoom", cw: 512, ch: 256, draw: (p) => drawShout(p, "ZOOM!", "#e87ab0", -0.1), at: [2.4, 2.9, gz - 1.2], w: 1.6, h: 0.8 });
    } else if (id === 9) { // over the car roofs
      for (let i = 0; i < 14; i++) {
        const z = 150 + ((t - SCENES[8]) * 4.4 + hh(i, 2) * 30) % 40, x = (i % 2 ? -3.6 : 3.6) + (hh(i, 1) - 0.5) * 0.6;
        const hop = Math.abs(Math.sin((z / 6.4) * Math.PI)) * 0.35;
        runner(i, crowdOutfit(i), x, z, 0, 1, i % 3 ? "shock" : "grin", 1.52 + hop);
        if (i % 4 === 0) shout(i, x, 4.1, z, 1.7);
      }
      for (let i = 14; i < 22; i++) runner(i, crowdOutfit(i), (hh(i, 1) - 0.5) * 2, 150 + hh(i, 2) * 40 + (t - SCENES[8]) * 2.6, 0, 1, "shock");
      for (const [j, k] of [[9, 0], [10, 1], [11, 2]] as const) { // kids stuck inside the cars, banging on the windows
        const z = 102 + j * 6.4 + 0.4, bang = q(0.5 + 0.5 * Math.sin(te * 9 + k * 2), 4), o: Outfit = { ...crowdOutfit(70 + k), build: "kid", hat: "hair" };
        person("kid" + k, o, 3.6, z, "shock", { seed: 70 + k, y: 0.15, wave: bang, blink: false });
        if (((te + k * 0.4) % 1.2) < 0.7) fxc.push({ key: "help", cw: 512, ch: 256, draw: (p) => drawShout(p, "HELP!", "#ffffff", 0.06), at: [3.6, 2.15, z], w: 1.0, h: 0.5 });
      }
      if (Math.sin(te * 10) > 0.6) fxc.push({ key: "honk", cw: 512, ch: 256, draw: (p) => drawShout(p, "HONK!", "#ffffff", 0.08), at: [-3.6, 2.6, 168], w: 1.6, h: 0.8 });
    } else if (id === 10) { // the wall of water
      for (let i = 0; i < 22; i++) person("w" + i, crowdOutfit(i), -7 + hh(i, 1) * 14, 62 + hh(i, 2) * 34, te > at("rises") ? "shock" : "nervous", { seed: 40 + i, blink: false });
    } else if (id === 11) { // the rooftops
      ROOFTOP(30, "shock");
      for (let i = 0; i < 6; i++) runner(i, crowdOutfit(i), -6 + i * 2.4, 40 + (t - SCENES[10]) * 5, 0, 1, "shock");
    } else if (id === 12) {
      if (t < at("two")) person("r0", crowdOutfit(7), 15.5, 30.5, "shock", { seed: 60, y: ROOF_R + 0.5, blink: false });
      else ROOFTOP(12, "shock");
    } else if (id === 13) {
      if (t < at("knee")) {
        ROOFTOP(16, "shock");
        const u = (te - KW.slams) / 1.6;
        if (u > 0 && u < 1) for (let k = 0; k < 9; k++) fxc.push({ key: "spl" + q(u, 12), cw: 512, ch: 512, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxSplash(p, q(u, 12)); }, at: [-60 + k * 15, 4 + 22 * u, -88 + k % 2 * 6], w: 26 + 30 * u, h: 26 + 30 * u, soft: false });
      } else floaters();
      if (fy > 0) for (let k = 0; k < 24; k++) fxc.push({ key: "foam", cw: 128, ch: 128, draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, at: [-24 + k * 2, fy + 0.25, ff], w: 3, h: 1.2, soft: true });
    } else if (id === 14) { // everyone stares down
      ROOFTOP(36, "neutral", true); floaters();
    } else if (id === 15) { // the man wades back for his TV
      const z = lerp(52.5, 48.2, ease(t, SCENES[14], at("gone2")));
      person("tv", TV_MAN, 10.1, z, t > at("gone2") ? "shock" : "nervous", { seed: 95, mode: t < at("gone2") ? "stroll" : "stand", phase: (t * 1.4) % 1, y: -0.35 });
      floaters();
      if (t > at("gone2") + 0.1) fxc.push({ key: "q", cw: 512, ch: 256, draw: (p) => drawShout(p, "?!", "#ffe066", 0), at: [10.1, 2.4, z], w: 1.0, h: 0.5 });
    } else if (id === 16) { // grandma took it
      person("gran", GRANDMA, -16, 31.6, "grin", { seed: 98, y: ROOF_L + 0.5, prop: (p) => drawTV(p, false, true), propKey: "tvUp", wave: undefined });
      person("r1", crowdOutfit(12), -17.4, 33.2, "neutral", { seed: 61, y: ROOF_L + 0.5 });
      person("r2", crowdOutfit(13), -14.6, 30.4, "shock", { seed: 62, y: ROOF_L + 0.5 });
    }

    // ---- cards -> meshes ----
    let ai = 0;
    for (const p of cards) {
      const a = this.actor(ai++), d = cam.position.distanceTo(this.v.set(p.at[0], p.at[1] + 1, p.at[2]));
      const [w, h, k] = tier(d);
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(...p.at);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), p.roll ?? 0);
      const s2 = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -s2 : s2, s2, s2); a.mesh.castShadow = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of fxc) {
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(...p.at);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}

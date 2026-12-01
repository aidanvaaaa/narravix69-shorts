// "The Doctor Who Drank a Cup of Germs" world: a sunny hospital wing (ward + lab + pig pen + whiteboard),
// Barry's kitchen and the prize stage. Warm low sun against cool purple-blue shadows (Ricks look).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxPuff, fxContact, Expr, Outfit } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { cloudHD, CLOUD_DAY, ctex } from "../bridge/paint";
import { Assets, surf, prop } from "./gassets";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS, LOOK } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { SHOPPER, drawText, drawSpeech, drawSweat, drawSparkle, drawHeart, signTex, wallTex } from "../lamp/ltoon";
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, SCENES, MOUTH, QUOTES, BED_X, BED_Z, BARRY_LAB, BOSS_LAB, BOARD, PEN, HOME, STAGE, ease, clamp01, lerp, lerp3 } from "./gstory";
import { BARRY, BOSS, TECH, MOM, PRESENTER, PATIENT, DOC, stetho, tag, specs, cup, greenFace, medal, pillBottle, chili, clipboard, curlsHair,
  drawScope, drawSplinter, drawStomach, drawStink, drawCricket, windowTex, stressPosterTex, binSignTex, pigSignTex, boardStateTex, curtainTex, prizeBannerTex, strawTex, kitchenFloorTex, makePig, woodFloorTex, twoToneTex, drawPig } from "./gparts";

const L = { ...LIGHTS.day, fog: "#dfe8f2", fogNear: 60, fogFar: 400 };
const srgb = (hex: string, out: THREE.Color) => out.set(hex).convertLinearToSRGB();
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** backdrop photos: capture height h (m), projection radius r (m), and u = which column of the photo goes behind the action */
const BD_CFG: Record<string, { h: number; r: number; tint?: string }> = {
  hospital_room_2: { h: 1.75, r: 14 }, hospital_room: { h: 1.75, r: 12 }, hayloft: { h: 1.8, r: 16 }, kiara_interior: { h: 1.7, r: 12 }, music_hall_01: { h: 1.9, r: 22 },
};
/** per shot: which photographed room, and which part of it sits behind the action */
const SHOT_BD: Record<number, [string, number]> = {
  1: ["hospital_room_2", 0.5], 2: ["hospital_room_2", 0.9], 3: ["hospital_room_2", 0.36], 4: ["hospital_room_2", 0.62], 5: ["hospital_room_2", 0.44], 6: ["hayloft", 0.82], 7: ["hayloft", 0.38],
  8: ["hospital_room_2", 0.52], 9: ["kiara_interior", 0.9], 10: ["hospital_room_2", 0.92], 11: ["hospital_room_2", 0.37], 12: ["hospital_room_2", 0.88], 13: ["hospital_room_2", 0.62], 14: ["music_hall_01", 0.0],
};
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
  /** screen-locked: x,y in -1..1 of the frame, width as a fraction of the frame width */ hud?: { sx: number; sy: number; fw: number } };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit" | "fall"; side?: boolean; mirror?: boolean; phase?: number; wave?: number; tilt?: number; headTilt?: number; y?: number; blink?: boolean; look?: number; scale?: number; over?: (p: Pen) => void; overKey?: string;
  /** IK hand targets (acting) */ pose?: { l?: [number, number, boolean?]; r?: [number, number, boolean?] }; /** reaction hop height (m) */ hop?: number; /** body lean (rad) */ lean?: number };

/** a floor lamp-ish table lamp: base, pole, socket, shade (shade can be lifted off) */

export class GWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private fill: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
  private pigs: THREE.Group[] = []; private dish!: THREE.Mesh; private glowDish!: THREE.Mesh; private board!: THREE.Mesh; private spot!: THREE.SpotLight; private beam!: THREE.Mesh; private flashes: THREE.Mesh[] = [];
  private v = new THREE.Vector3();
  private shell!: THREE.Group;
  private bds: Record<string, THREE.Mesh> = {}; private catcher!: THREE.Mesh;
  private seats: { x: number; y: number; z: number; v: number }[] = [];

  constructor(A: Assets) {
    const R = this.root;
    // "shell" = the hand-built walls/floors/ceilings: hidden now that every location is a real photographed 360 room
    // (grounded backdrop). Hero props that the cast touches stay as real 3D objects on top of the photo floor.
    const SHELL = new THREE.Group(); SHELL.visible = false; R.add(SHELL); this.shell = SHELL;
    let RR: THREE.Object3D = R;
    // real photographed 360 rooms, projected onto a ground so the cast can stand in them (one per location)
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      (m.material as THREE.MeshBasicMaterial).depthWrite = true; (m.material as THREE.MeshBasicMaterial).fog = false; (m.material as THREE.MeshBasicMaterial).color.set(cfg.tint ?? "#ffffff");
      m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.32, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    const P = (n: Parameters<typeof prop>[1], x: number, y: number, z: number, o: Parameters<typeof prop>[5] = {}) => { const g = prop(A, n, x, y, z, o); RR.add(g); return g; };
    /** a hanging drape with real folds (velvet), facing +z, centred at x,y,z */
    const drape = (w: number, h: number, x: number, y: number, z: number, folds: number, amp: number, tint = "#ffffff") => {
      const g = new THREE.PlaneGeometry(w, h, folds * 10, 1), pa = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < pa.count; i++) { const u = pa.getX(i) / w + 0.5; pa.setZ(i, amp * Math.sin(u * folds * Math.PI * 2) + amp * 0.35 * Math.sin(u * folds * 4.7)); uv.setXY(i, uv.getX(i) * w / 1.2, uv.getY(i) * h / 1.2); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, surf(A, "velour_velvet", 0, tint, { side: THREE.DoubleSide, nor: 0.6 })); m.position.set(x, y, z); m.receiveShadow = true; RR.add(m); return m;
    };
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
    const b = new Batch(), bs = new Batch(); let B = b;
    const S = () => { B = bs; RR = SHELL; }, H = () => { B = b; RR = R; };
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => B.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const plane = (key: string, map: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0, unlit = true) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlit ? new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, transparent: false }) : lam(key, () => ({ map, side: THREE.DoubleSide })));
      m.position.set(x, y, z); m.rotation.y = ry; RR.add(m); return m;
    };
    const white = lam("lp_white", () => ({ color: "#f4f1ea" })), dark = lam("lp_dark", () => ({ color: "#2b2f3a" })), metal = lam("lp_metal", () => ({ color: "#a9adb5" }));
    const wood = lam("lp_wood", () => ({ color: "#b8875a" })), woodD = lam("lp_woodD", () => ({ color: "#7a5636" })), red = lam("lp_red", () => ({ color: "#c8322e" }));
    const shelfM = lam("lp_shelf", () => ({ color: "#e8e2d6" })), glass = new THREE.MeshLambertMaterial({ color: "#bfe3ef", transparent: true, opacity: 0.35 });
    const counterM = lam("lp_counter", () => ({ color: "#3d6e8f" })), topM = lam("lp_top", () => ({ color: "#f2efe6" }));
    const panel = new THREE.MeshBasicMaterial({ color: "#fffaf0" });
    const glowM = new THREE.MeshBasicMaterial({ color: "#fff6d8" });
    const pastel = (k: number) => lam("gm_pastel" + k, () => ({ color: ["#6f97cf", "#7fa9d6", "#5f8cc4", "#8bb3dc", "#6a93c9"][k % 5] }));
    S();
    // ================= hospital wing: x -12..14, z -5..5, ceiling 3.4 =================
    box(surf(A, "interior_tiles", 0, "#fff1de"), -12, -0.02, -5, -0.6, 0, 5, 1.3); box(surf(A, "floor_tiles_06", 0, "#f6f8fc"), -0.6, -0.02, -5, 14, 0, 5, 1.6);
    const wallW = lam("gm_wallW", () => ({ map: wallTex("#4fb3a0", "#f29a4a") })), wallL = lam("gm_wallL", () => ({ map: wallTex("#6f9be6", "#f2c230") }));
    // real hospital walls: glazed tile wainscot, a wooden rail, painted plaster above (ward = mint, lab = sky blue)
    const rail = surf(A, "laminate_floor_02", 0, "#d9a46a");
    const wallSet = (lowT: string, upT: string, x0: number, z0: number, x1: number, z1: number) => {
      box(surf(A, "long_white_tiles", 0, lowT), x0, 0, z0, x1, 1.1, z1, 0.9); box(rail, x0 - 0.02, 1.1, z0 - 0.02, x1 + 0.02, 1.17, z1 + 0.02, 1.2);
      box(surf(A, "painted_plaster_wall", 0, upT), x0, 1.17, z0, x1, 3.4, z1, 2.2); box(lam("gm_skirt", () => ({ color: "#5b4636" })), x0 - 0.015, 0, z0 - 0.015, x1 + 0.015, 0.1, z1 + 0.015); };
    const WARD_LO = "#a6dccb", WARD_UP = "#8fd1bd", LAB_LO = "#b3cdf2", LAB_UP = "#95b7ee";
    wallSet(WARD_LO, WARD_UP, -12, -5.05, -0.6, -4.95); wallSet(LAB_LO, LAB_UP, -0.6, -5.05, 14, -4.95);
    wallSet(WARD_LO, WARD_UP, -12.1, -5, -12.0, 5); wallSet(LAB_LO, LAB_UP, 14.0, -5, 14.1, 5);
    { const ct = ctex("gm_ceilT", 256, 256, (g) => { g.fillStyle = "#fbf4e8"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,130,110,${0.05 + Math.random() * 0.06})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } g.strokeStyle = "#d9cbb6"; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); }).clone();
      ct.needsUpdate = true; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(21, 8);
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(26.2, 10), new THREE.MeshBasicMaterial({ color: "#fff2df", map: ct, side: THREE.DoubleSide })); cm.rotation.x = Math.PI / 2; cm.position.set(1, 3.4, 0); RR.add(cm); }
    for (let x = -10; x <= 12; x += 3.2) for (const z of [-2.8, 1.2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ color: "#fffbef" })); m.rotation.x = Math.PI / 2; m.position.set(x, 3.39, z); m.layers.set(NOINK); RR.add(m); }
    
    // windows along the back wall: warm late-afternoon light outside
    for (const x of [-9.15, -6.65, -4.15, 2.0, 5.6, 9.2]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ map: windowTex() })); w.position.set(x, 2.15, -4.93); w.layers.set(NOINK); RR.add(w);
      box(white, x - 0.8, 1.5, -4.95, x + 0.8, 1.56, -4.85); box(white, x - 0.8, 2.75, -4.95, x + 0.8, 2.8, -4.88); box(white, x - 0.03, 1.55, -4.94, x + 0.03, 2.76, -4.9);
      box(white, x - 0.8, 1.55, -4.94, x - 0.75, 2.76, -4.9); box(white, x + 0.75, 1.55, -4.94, x + 0.8, 2.76, -4.9);
    }
    { const beamTex = ctex("gm_beamT", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,180,90,0.42)"); gr.addColorStop(1, "rgba(255,180,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });
      for (const x of [-9.15, -6.65, -4.15, 2.0, 5.6, 9.2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.6), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.32 }));
        m.position.set(x + 0.9, 1.3, -3.0); m.rotation.set(-1.0, 0.35, 0); m.layers.set(NOINK); RR.add(m); } }
    H();
    // ---- the ward: 4 beds with curtains, side tables, IV stands, charts ----
    BED_X.forEach((x, i) => {
      box(metal, x - 0.5, 0.0, -4.85, x - 0.46, 1.1, -4.8); box(metal, x + 0.46, 0.0, -4.85, x + 0.5, 1.1, -4.8); box(metal, x - 0.5, 0.95, -4.85, x + 0.5, 1.0, -4.8);
      box(metal, x - 0.5, 0.25, -4.8, x + 0.5, 0.32, -2.5); for (const dx of [-0.48, 0.48]) for (const z of [-4.75, -2.55]) box(metal, x + dx - 0.02, 0, z - 0.02, x + dx + 0.02, 0.3, z + 0.02);
      box(white, x - 0.46, 0.32, -4.78, x + 0.46, 0.5, -2.52);                                   // mattress
      box(white, x - 0.36, 0.5, -4.72, x + 0.36, 0.62, -4.38);                                   // pillow
      box(pastel(i), x - 0.48, 0.48, -3.3, x + 0.48, 0.66, -2.48);                               // blanket over the legs
      box(metal, x + 0.47, 0.5, -2.52, x + 0.5, 0.95, -2.48); box(white, x + 0.3, 0.62, -2.48, x + 0.62, 0.86, -2.46); // chart at the foot
      P("drawer_cabinet", x + 0.8, 0, -4.5, { h: 0.7 }); if (i % 2 === 0) P("medical_box", x + 0.9, 0.7, -4.45, { h: 0.12, ry: 0.4 });
      B.add(new THREE.CylinderGeometry(0.04, 0.035, 0.12, 10).translate(x + 0.7, 0.76, -4.5), glass);
      B.add(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10).translate(x + 0.88, 0.77, -4.55), pastel(i + 2));

    });
    S();
    plane("gm_stressP", stressPosterTex(), 0.75, 1.0, -11.0, 1.95, -4.92); plane("gm_stressP2", stressPosterTex(), 0.6, 0.8, -1.6, 1.9, -4.92);
    plane("gm_wardSign", signTex("gm_wardSignT", [["WARD 3", 90]], "#2f6b5a", "#ffffff", "#ffffff", 512, 192), 1.1, 0.4, -6.6, 3.05, -4.92);
    P("potted_plant_02", -11.5, 0, 3.5, { h: 1.3 }); P("potted_plant_04", -1.05, 0, -4.45, { h: 1.15 }); P("potted_plant_02", 13.4, 0, 3.6, { h: 1.3, ry: 1 }); P("potted_plant_04", -11.55, 0, -4.4, { h: 1.1 });
    P("wall_clock", -11.0, 2.62, -4.93, { h: 0.42, shadow: false }); P("wheelchair_01", -6.45, 0, -4.15, { h: 0.95, ry: 0.35 });
    H();
    // ---- whiteboard between ward and lab ----
    box(lam("gm_boardFrame", () => ({ color: "#9aa3ad" })), BOARD[0] - 1.0, BOARD[1] - 0.66, -4.95, BOARD[0] + 1.0, BOARD[1] + 0.66, -4.9);
    this.board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshBasicMaterial({ map: boardStateTex(0) })); this.board.position.set(BOARD[0], BOARD[1], -4.89); this.board.layers.set(NOINK); RR.add(this.board);
    box(metal, BOARD[0] - 0.9, BOARD[1] - 0.72, -4.9, BOARD[0] + 0.9, BOARD[1] - 0.68, -4.8);
    for (const sx of [-1, 1]) { box(metal, BOARD[0] + sx * 0.98 - 0.025, 0, -4.95, BOARD[0] + sx * 0.98 + 0.025, BOARD[1] + 0.6, -4.9); box(metal, BOARD[0] + sx * 0.98 - 0.03, 0, -5.25, BOARD[0] + sx * 0.98 + 0.03, 0.04, -4.6); }
    // ---- the lab: bench, microscope, dishes, beakers, sample rack (100), incubator, trash, shelves ----
    const benchTop = surf(A, "terrazzo_tiles", 0, "#d8dde2"), cab = surf(A, "white_planks_clean", 0, "#dde5ea");
    void cab; void benchTop;
    for (const x of [2.6, 5.0, 7.4]) P("metal_office_desk", x, 0, -4.45, { h: 0.96 });                          // real lab benches
    for (const x of [1.75, 2.4, 3.05, 6.75, 7.4, 8.05]) P("steel_frame_shelves_02", x, 0, -5.3, { h: 2.14 });   // shelving behind them
    // microscope
    P("vintage_microscope", 3.2, 0.96, -4.4, { h: 0.5, ry: Math.PI * 0.5 }); P("chemistry_set", 2.05, 0.96, -4.5, { h: 0.34 }); P("bunsen_burner", 4.15, 0.96, -4.55, { h: 0.2 });
    P("industrial_microscope", 7.95, 0.96, -4.55, { h: 0.45, ry: -0.4 }); P("book_encyclopedia_set_01", 6.15, 2.09, -4.83, { h: 0.26, shadow: false });
    // petri dishes, beakers with coloured liquids, flasks
    for (let k = 0; k < 8; k++) B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 16).translate(4.6 + (k % 4) * 0.16, 0.97, -4.45 + Math.floor(k / 4) * 0.16), glass);
    for (let k = 0; k < 5; k++) { const x = 6.6 + k * 0.28; B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14).translate(x, 1.06, -4.5), glass);
      B.add(new THREE.CylinderGeometry(0.055, 0.055, 0.1 + (k % 3) * 0.04, 14).translate(x, 1.0 + (k % 3) * 0.02, -4.5), lam("gm_liq" + k, () => ({ color: ["#7fbf3a", "#e87ab0", "#3b7dd8", "#f2c230", "#e2453c"][k] }))); }
    // the sample rack: 100 tubes
    box(lam("gm_rack", () => ({ color: "#4f8fe0" })), 5.35, 0.96, -4.7, 6.35, 1.02, -4.2);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) B.add(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6).translate(5.4 + i * 0.1, 1.08, -4.66 + j * 0.05), lam("gm_tube" + ((i + j) % 3), () => ({ color: ["#f29aa8", "#fbe3a0", "#cfe9f2"][(i + j) % 3] })));
    plane("gm_100", signTex("gm_100T", [["100", 110]], "#ffffff", "#c8322e", "#c8322e", 256, 160), 0.3, 0.19, 5.85, 1.18, -4.15);
    // incubator + trash bin with its sign
    box(lam("gm_incub", () => ({ color: "#9b7ad8" })), 8.5, 0, -4.9, 9.4, 1.6, -4.1); box(glass, 8.6, 0.5, -4.1, 9.3, 1.4, -4.08);
    plane("gm_incT", signTex("gm_incTT", [["INCUBATOR", 60]], "#ffffff", "#1c1c22", "#3b7dd8", 512, 128), 0.8, 0.2, 8.95, 1.5, -4.08);
    B.add(new THREE.CylinderGeometry(0.24, 0.21, 0.6, 16).translate(7.0, 0.3, -3.25), lam("gm_bin", () => ({ color: "#c8322e" })));
    plane("gm_binS", binSignTex(), 0.5, 0.25, 7.0, 0.72, -3.0);
    S();
    // shelves of bottles + a GERMS? poster + lab sign
    box(woodD, 3.6, 2.05, -4.95, 6.6, 2.09, -4.7); for (let k = 0; k < 5; k++) B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.22 + (k % 2) * 0.06, 12).translate(3.9 + k * 0.6, 2.2, -4.82), lam("gm_bottle" + (k % 4), () => ({ color: ["#ff9a3c", "#ffffff", "#ffc23d", "#e85a8a"][k % 4] })));
    plane("gm_labSign", signTex("gm_labSignT", [["LAB", 110]], "#3b7dd8", "#ffffff", "#ffffff", 512, 192), 1.0, 0.38, 5.0, 3.05, -4.92);
    H();
    // ---- the pig pen (lab corner): straw, fence, trough, sign, 3 pigs ----
    { S(); box(surf(A, "dirt_floor", 0, "#f0d2a0"), PEN[0] - 1.7, 0, PEN[2] - 1.6, PEN[0] + 1.7, 0.012, PEN[2] + 1.6, 1.1); H();
      { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), lam("gm_strawM", () => ({ map: strawTex(), transparent: true, opacity: 0.85 }))); s.rotation.x = -Math.PI / 2; s.position.set(PEN[0] - 0.5, 0.016, PEN[2] - 0.6); RR.add(s); }
      const fence = surf(A, "wood_planks_dirt", 0, "#ffe2c0");
      P("wooden_crate_01", PEN[0] + 1.15, 0.012, PEN[2] + 0.95, { h: 0.55, ry: 0.3 });
      for (let k = 0; k <= 8; k++) { const x = PEN[0] - 1.7 + k * 0.425; box(fence, x - 0.04, 0, PEN[2] + 1.55, x + 0.04, 0.85, PEN[2] + 1.63); }
      for (let k = 0; k <= 7; k++) { const z = PEN[2] - 1.6 + k * 0.45; box(fence, PEN[0] - 1.74, 0, z - 0.04, PEN[0] - 1.66, 0.85, z + 0.04); }
      for (const y of [0.35, 0.7]) { box(fence, PEN[0] - 1.7, y, PEN[2] + 1.56, PEN[0] + 1.7, y + 0.06, PEN[2] + 1.62); box(fence, PEN[0] - 1.73, y, PEN[2] - 1.6, PEN[0] - 1.67, y + 0.06, PEN[2] + 1.6); }
      box(woodD, PEN[0] + 0.4, 0, PEN[2] - 1.4, PEN[0] + 1.4, 0.25, PEN[2] - 1.1); box(lam("gm_slop", () => ({ color: "#9a7a3a" })), PEN[0] + 0.45, 0.2, PEN[2] - 1.36, PEN[0] + 1.35, 0.24, PEN[2] - 1.14);
      plane("gm_pigS", pigSignTex(), 0.8, 0.4, PEN[0] - 1.1, 0.58, PEN[2] + 1.66);
      for (let k = 0; k < 3; k++) { const pg = makePig(k); pg.position.set(PEN[0] - 0.8 + k * 0.85, 0, PEN[2] - 0.3 + (k % 2) * 0.6); pg.rotation.y = [0.6, -0.4, 2.4][k]; RR.add(pg); this.pigs.push(pg); } }
    // the dish that gets tossed + the slow dish that finally glows
    this.dish = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), glass); RR.add(this.dish);
    this.glowDish = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 16), new THREE.MeshBasicMaterial({ color: "#b8f06a" })); this.glowDish.position.set(6.3, 0.975, -4.2); this.glowDish.layers.set(NOINK); RR.add(this.glowDish);

    S();
    // ================= Barry's kitchen: x 37..45, z -3..3 =================
    { const X = HOME[0];
      box(surf(A, "herringbone_parquet", 0, "#f6dcbc"), X - 4, -0.02, -3, X + 4, 0, 3, 1.5);
      const kw = surf(A, "plastered_wall_02", 0, "#f6d28a");
      box(kw, X - 4, 0, -3.15, X + 4, 3.0, -3, 2); box(kw, X - 4.15, 0, -3, X - 4, 3.0, 3, 2); box(kw, X + 4, 0, -3, X + 4.15, 3.0, 3, 2);
      { const cm = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ color: "#f7ead6", side: THREE.DoubleSide })); cm.rotation.x = Math.PI / 2; cm.position.set(X, 3.0, 0); RR.add(cm); }
      const kcab = surf(A, "laminate_floor_02", 0, "#ffe6c8");
      box(kcab, X - 2.6, 0, -3, X + 1.0, 0.9, -2.4, 0.8);
      for (let k = 0; k <= 6; k++) { const xx = X - 2.6 + k * 0.6; box(lam("gm_seam", () => ({ color: "#5a3e2a" })), xx - 0.008, 0.06, -2.4, xx + 0.008, 0.86, -2.385);
        if (k < 6) box(metal, xx + 0.26, 0.7, -2.39, xx + 0.34, 0.72, -2.36); } box(surf(A, "marble_tiles", 0, "#ffffff"), X - 2.65, 0.9, -3.02, X + 1.05, 0.96, -2.35, 1.4);
      for (const [a0, a1] of [[-3.9, -2.0], [-0.4, 1.0]]) { box(kcab, X + a0, 1.6, -3, X + a1, 2.4, -2.65, 0.8);
        for (let xx = a0 + 0.475; xx < a1 - 0.1; xx += 0.475) box(lam("gm_seam", () => ({ color: "#5a3e2a" })), X + xx - 0.008, 1.64, -2.65, X + xx + 0.008, 2.36, -2.635); } box(surf(A, "rounded_square_tiled_wall", 0, "#e2f1f8"), X - 3.9, 0.9, -3.0, X + 1.0, 1.6, -2.985, 0.7);
      P("electric_stove", X - 3.25, 0, -2.66, { h: 0.95 }); P("vintage_microwave", X + 0.45, 0.96, -2.72, { h: 0.32 }); P("vintage_electric_kettle", X - 2.25, 0.96, -2.7, { h: 0.24, ry: 0.5 });
      P("potted_plant_04", X + 3.65, 0, -2.5, { h: 1.15 }); P("tea_set_01", X + 2.75, 0.76, 0.2, { h: 0.14, ry: 0.4 });
      box(metal, X - 1.6, 0.9, -2.9, X - 0.8, 0.94, -2.5); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8).translate(X - 1.2, 1.12, -2.9), metal);
      box(white, X + 1.3, 0, -3, X + 2.1, 1.9, -2.3); box(metal, X + 1.95, 0.9, -2.31, X + 1.99, 1.4, -2.28);    // fridge
      const kwin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshBasicMaterial({ map: windowTex() })); kwin.position.set(X - 1.2, 1.95, -2.99); kwin.layers.set(NOINK); RR.add(kwin);
      for (const dx of [-0.85, 0.45]) box(lam("gm_kcurt", () => ({ color: "#f29aa8" })), X - 1.2 + dx, 1.4, -2.98, X - 1.2 + dx + 0.4, 2.5, -2.95);
      P("dining_table", X + 3.0, 0, -0.1, { h: 0.76, ry: Math.PI / 2 }); P("dining_chair_02", X + 3.0, 0, 0.85, { h: 0.95, ry: Math.PI }); P("dining_chair_02", X + 3.0, 0, -1.05, { h: 0.95 });
      B.add(new THREE.SphereGeometry(0.16, 16, 10).scale(1, 0.5, 1).translate(X + 3.0, 0.8, -0.3), lam("gm_bowl", () => ({ color: "#f2c230" })));
      for (let k = 0; k < 3; k++) B.add(new THREE.SphereGeometry(0.06, 10, 8).translate(X + 2.95 + k * 0.06, 0.88, -0.3 + (k % 2) * 0.05), lam("gm_fruit" + k, () => ({ color: ["#e2453c", "#3fae6a", "#f08a2c"][k] })));
      plane("gm_photo", signTex("gm_photoT", [["#1 SON", 80]], "#ffffff", "#c8322e", "#7a5636", 384, 256), 0.6, 0.4, X + 2.9, 1.8, -2.98);
      H(); B.add(new THREE.CylinderGeometry(0.2, 0.17, 0.35, 16, 1, true).translate(X - 0.4, 0.175, -1.25), lam("gm_bucket", () => ({ color: "#3b7dd8", side: THREE.DoubleSide })));
      B.add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 16).translate(X - 0.4, 0.06, -1.25), lam("gm_bucketIn", () => ({ color: "#2f5fb3" })));
    }

    // ================= the prize stage: x 74..86, z -4..7 (a dark hall) =================
    { const X = STAGE[0];
      S(); box(surf(A, "velour_velvet", 0, "#9a4a58", { nor: 0.4 }), X - 9, -0.02, -4, X + 9, 0, 12.4, 2.0); H();                // red carpet hall
      box(surf(A, "laminate_floor_02", 0, "#d7a274"), X - 5, 0, -4, X + 5, 0.6, 0.4, 1.6); box(surf(A, "dark_paneled_wood", 0, "#ffffff"), X - 5, 0, 0.38, X + 5, 0.55, 0.42, 0.9);
      box(lam("gm_stageEdge", () => ({ color: "#f2c230" })), X - 5, 0.55, 0.38, X + 5, 0.6, 0.44);
      S(); drape(12, 6, X, 3, -4.14, 30, 0.09); drape(12.4, 0.9, X, 4.05, -3.78, 44, 0.05, "#e8d0d0");
      for (const sx of [-1, 1]) drape(1.7, 6, X + sx * 4.6, 3, -3.35, 5, 0.14);
      plane("gm_prizeB", prizeBannerTex(), 4.4, 1.1, X, 3.05, -3.95); H();
      box(surf(A, "dark_paneled_wood", 0, "#ffffff"), X + 1.2, 0.6, -2.2, X + 1.9, 1.75, -1.7, 0.6); box(lam("gm_podTop", () => ({ color: "#f2c230" })), X + 1.15, 1.75, -2.25, X + 1.95, 1.8, -1.65);
      // a packed, tiered theatre of red velvet seats; the audience (bean-head cards, everyone dressed up) is added per frame
      const seatM = surf(A, "velour_velvet", 0, "#ffb070", { nor: 0.8 }), tierM = surf(A, "velour_velvet", 0, "#c0504a", { nor: 0.4 }), goldM = lam("gm_gold", () => ({ color: "#d9a520" }));
      for (let row = 0; row < 9; row++) { const z = 2.0 + row * 1.0, y0 = row * 0.22; box(tierM, X - 8.5, 0, z - 0.5, X + 8.5, y0 + 0.02, z + 0.5, 1.5);
        for (let k = 0; k < 15; k++) { const x = X - 7.0 + k * 1.0 + (row % 2) * 0.5;
          box(seatM, x - 0.3, y0 + 0.4, z - 0.1, x + 0.3, y0 + 0.5, z + 0.32, 0.6); box(seatM, x - 0.3, y0 + 0.45, z + 0.3, x + 0.3, y0 + 1.15, z + 0.4, 0.6);
          box(goldM, x - 0.34, y0 + 0.02, z + 0.0, x - 0.3, y0 + 0.7, z + 0.36);
          if (row === 0 && k === 4) continue; this.seats.push({ x: x + (r() - 0.5) * 0.06, y: y0, z, v: Math.floor(r() * 1000) }); } }
      // the theatre shell: dark walls + ceiling with a few warm wall sconces
      { S(); const dk = new THREE.MeshBasicMaterial({ color: "#050407", side: THREE.DoubleSide });
        box(dk, X - 9.2, 0, -4.2, X - 9.0, 8, 12.6); box(dk, X + 9.0, 0, -4.2, X + 9.2, 8, 12.6); box(dk, X - 9.2, 0, 12.4, X + 9.2, 8, 12.6); box(dk, X - 9.2, 5.9, -4.45, X + 9.2, 8.05, -4.25);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 17), new THREE.MeshBasicMaterial({ color: "#1c1428", side: THREE.DoubleSide })); cl.rotation.x = Math.PI / 2; cl.position.set(X, 8, 4.2); RR.add(cl);
        for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const sc = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffcf7a" })); sc.position.set(X + sx * 8.95, 3.2, 1.0 + k * 3.0); sc.layers.set(NOINK); RR.add(sc); } }
      H();
      // the microphone stand at centre stage
      B.add(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16).translate(X + 0.3, 0.62, STAGE[2] + 0.45), dark);
      B.add(new THREE.CylinderGeometry(0.016, 0.016, 1.2, 8).translate(X + 0.3, 1.2, STAGE[2] + 0.45), metal);
      B.add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8).rotateX(-0.9).rotateY(0.5).translate(X + 0.27, 1.8, STAGE[2] + 0.33), metal);
      B.add(new THREE.CylinderGeometry(0.035, 0.03, 0.13, 12).rotateX(-0.9).translate(X + 0.22, 1.84, STAGE[2] + 0.22), dark);
      B.add(new THREE.SphereGeometry(0.042, 12, 8).translate(X + 0.2, 1.88, STAGE[2] + 0.17), lam("gm_micHead", () => ({ color: "#5a5f6a" })));
      // marquee bulbs along the stage edge + gold proscenium
      for (let k = 0; k < 24; k++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: "#fff3c2" })); bl.position.set(X - 4.8 + k * 0.42, 0.62, 0.46); bl.layers.set(NOINK); RR.add(bl); }
      S(); for (const sx of [-1, 1]) box(lam("gm_gold", () => ({ color: "#d9a520" })), X + sx * 6.2 - 0.25, 0, -4.0, X + sx * 6.2 + 0.25, 6.2, -3.6);
      box(lam("gm_gold", () => ({ color: "#d9a520" })), X - 6.4, 5.6, -4.0, X + 6.4, 6.2, -3.6); H();
      // camera flashes popping in the crowd
      for (let k = 0; k < 16; k++) { const fl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        const row = k % 8; fl.position.set(X - 6.5 + ((k * 5) % 14), row * 0.22 + 1.45, 2.0 + row * 1.0 - 0.15); fl.layers.set(NOINK); fl.visible = false; RR.add(fl); this.flashes.push(fl); }
      this.spot = new THREE.SpotLight("#fff1d0", 0, 18, 0.38, 0.5, 1.2); this.spot.position.set(X, 7.5, 3.0); this.spot.target.position.set(X, 0.6, -1.5); RR.add(this.spot, this.spot.target);
      this.beam = new THREE.Mesh(new THREE.ConeGeometry(1.25, 6.8, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3d6", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
      this.beam.position.set(X, 4.0, 0.7); this.beam.rotation.x = 0.66; this.beam.layers.set(NOINK); RR.add(this.beam);
    }
    b.build(R); bs.build(SHELL);

  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.3, c.pos[1] + sh * 0.2, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    { const [bn, u0a] = SHOT_BD[id] ?? ["hospital_room", 0.2]; const u0 = id === 14 && t >= KW.nobel - 0.12 ? 0.5 : u0a;
      const c0 = camAt(s.a), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * u0 - Math.PI - ang; }
      this.catcher.position.set(c0.pos[0], id === 14 && t >= KW.nobel - 0.12 ? 0.603 : 0.003, c0.pos[2]); }
    const outside = false, night = false, hall = id === 14;
    const sunDir = (id === 9 ? V(0.15, 0.45, 1) : V(-0.62, 0.42, 0.66)).normalize(); // kitchen: sun pours in through the open front // warm, low, late-afternoon sun
    this.hemi.intensity = hall ? 0.35 : 0.5; this.hemi.color.set("#ffe7c8"); this.hemi.groundColor.set("#7f78c8"); this.sun.color.set("#ffc890"); this.sun.intensity = hall ? 1.0 : 2.5;
    const RR = outside ? 25 : 8; this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -RR; scam.right = RR; scam.top = RR; scam.bottom = -RR; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.fill.position.set(focus.x, 3.2, focus.z + 1.5); this.fill.intensity = hall ? 0 : 0.7;
    TONE.uLitCol.value.set(1.62, 1.44, 1.2); TONE.uShadeCol.value.set(0.4, 0.34, 0.6); TONE.uShadeLift.value.set(0.035, 0.03, 0.09); // warm light, purple-blue shade (never black)
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK.day.bounce); TONE.uSat.value = 1.15;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms; LOOK.day.sky.c.forEach((hx, i) => srgb(hx, su["c" + i].value));
    const e = LOOK.day.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.fog.color.set(L.fog); scene.fog = this.fog; scene.background = null;
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- cast ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), wv = opt.wave === undefined ? undefined : q(opt.wave, 6);
      // idle life: nobody is ever frozen - a slow breathing head sway unless the shot drives the head itself
      const ht = opt.headTilt ?? Math.sin(t * 1.7 + opt.seed * 1.3) * 3.5;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${wv}|${q(opt.tilt ?? 0, 1)}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => {
        if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.2 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, wave: wv, tilt: opt.tilt, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
        opt.over?.(p);
      };
      const sway = Math.sin(t * 1.25 + opt.seed * 2.1) * 0.012 + (opt.lean ?? 0);
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, scale: opt.scale, roll: sway });
    };
    // pop-up words / bubbles / illustration cards are locked to the screen (upper part), always fully visible
    let hudN = 0;
    // Ricks style: no pop-up words or speech bubbles on screen - only the 1-2 word captions (added in the mix)
    const txt = (_k: string, _s: string, _c = "", _r = 0, _t0 = -1) => {}; const _txtOld = (key: string, s2: string, col = "#ffffff", rot = -0.06, t0 = -1) => {
      const u = t0 < 0 ? 1 : clamp01((t - t0) * 6); if (u <= 0) return;
      const fw = Math.min(0.9, Math.max(0.34, 0.26 + 0.062 * s2.length)) * (0.7 + 0.3 * u);
      fxc.push({ key: "tx" + key, cw: 512, ch: 256, draw: (pp) => drawText(pp, s2, col, rot, s2.length > 7 ? 70 : 100), at: [0, 0, 0], w: 1, h: 1, hud: { sx: 0, sy: 0.62 - 0.26 * hudN++, fw } });
    };
    const speech = (_k: string, _s: string, _t0 = -1) => {}; const _speechOld = (key: string, s2: string, t0 = -1) => {
      if (t0 >= 0 && t < t0) return; const ml = Math.max(...s2.split("\n").map((l) => l.length));
      fxc.push({ key: "sp" + key, cw: 512, ch: 256, draw: (pp) => drawSpeech(pp, s2, ml > 14 ? 40 : 54), at: [0, 0, 0], w: 1, h: 1, hud: { sx: 0.04, sy: 0.58 - 0.3 * hudN++, fw: 0.86 } });
    };
    /** a big screen-locked illustration (512x512), centred a bit above the middle */
    const card = (key: string, draw: (p: Pen) => void, t0: number, t1 = 1e9, fw = 0.72, sy = 0.12, sx = 0) => {
      if (t < t0 || t > t1) return; const u = clamp01((t - t0) * 5);
      fxc.push({ key: "cd" + key, cw: 512, ch: 512, draw, at: [0, 0, 0], w: 1, h: 1, rot: 0, hud: { sx, sy, fw: fw * (0.6 + 0.4 * u) } });
    };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 2; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 2 }); };
    const burst = (p: V3, size: number, t0: number) => { const u = (t - t0) / 0.4; if (u > 0 && u < 1) fxc.push({ key: "burst" + q(u, 12), cw: 512, ch: 512, draw: (pp) => fxBurst(pp, u), at: p, w: size * (0.6 + u), h: size * (0.6 + u) }); };
    const sweat = (p: V3, t0 = 0) => { const u = ((t - t0) * 1.4) % 1; fxc.push({ key: "sweat", cw: 128, ch: 128, draw: drawSweat, at: [p[0], p[1] - u * 0.12, p[2]], w: 0.13, h: 0.13 }); };
    const heart = (p: V3, t0: number) => { const u = t - t0; if (u < 0) return; fxc.push({ key: "heart", cw: 128, ch: 128, draw: drawHeart, at: [p[0], p[1] + (u % 1.2) * 0.25, p[2]], w: 0.18, h: 0.18 }); };
    const stink = (p: V3, t0: number) => { if (t < t0) return; const ph = q((t * 0.6) % 1, 16); fxc.push({ key: "stink" + ph, cw: 512, ch: 256, draw: (pp) => drawStink(pp, ph), at: p, w: 0.7, h: 0.35, soft: true }); };
    const puff = (p: V3, size: number, t0: number, col = "#9ad04a") => { const u = (t - t0) / 0.6; if (u > 0 && u < 1) fxc.push({ key: "puff" + col + q(u, 12), cw: 256, ch: 256, draw: (pp) => fxPuff(pp, u), at: [p[0], p[1] - u * 0.15, p[2]], w: size * (0.5 + u), h: size * (0.5 + u) }); };

    const BARRY_O = (p: Pen) => { stetho(p); tag(p, "BARRY"); };
    const BOSS_O = (p: Pen) => { specs(p); tag(p, "CHIEF", "#fff3c4"); clipboard(p); };
    const DOC_O = (p: Pen) => tag(p, "DR.", "#dbe8ff");
    const T0 = s.t0;
    // props per shot
    this.pigs.forEach((pg, k) => { pg.visible = false; pg.position.y = 0;
      // hand-drawn cartoon pigs trotting about (Ricks draws animals in the same 2D ink style as the people)
      const ph = q((t * 2.4 + k * 0.37) % 1, 8), happy = id >= 6 && t > at("fine"), hopY = happy ? Math.max(0, Math.sin(t * 9 + k * 2)) * 0.08 : 0;
      fxc.push({ key: `pig${ph}${happy ? 1 : 0}`, cw: 512, ch: 384, draw: (pp) => drawPig(pp, ph, happy), at: [pg.position.x + Math.sin(t * 0.9 + k * 2.1) * 0.22, 0.26 + hopY, pg.position.z], w: (k === 1 ? -1 : 1) * 0.95, h: 0.71 }); });
    this.dish.visible = false; this.glowDish.visible = id >= 5;
    (this.glowDish.material as THREE.MeshBasicMaterial).color.set(id === 5 && t < at("slow") ? "#cfe9f2" : "#b8f06a");
    (this.board.material as THREE.MeshBasicMaterial).map = boardStateTex(id >= 11 ? (t >= at("germ3") || id > 11 ? 2 : 1) : 0);
    let nFlash = 0;
    this.flashes.forEach((fl, k) => { const on = id === 14 && hh(f * 7 + k * 13, k) > 0.9; fl.visible = on; if (on) { nFlash++; fl.quaternion.copy(cam.quaternion); fl.scale.setScalar(1 + hh(f, k) * 0.8); } });
    this.spot.intensity = id === 14 ? 10 + nFlash * 2.5 : 0; this.beam.visible = id === 14;
    // ---- acting helpers ----
    type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
    const mixP = (a: [number, number, boolean?], b: [number, number, boolean?], k: number): [number, number, boolean?] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < 0.5 ? a[2] : b[2]];
    /** a hop with anticipation: dips first, then pops up, settles (metres) */
    const hop = (t0: number, h = 0.12) => { const u = (t - t0) / 0.42; if (u < -0.25 || u > 1) return 0; return u < 0 ? -0.03 * Math.sin(((u + 0.25) / 0.25) * Math.PI) : h * Math.sin(u * Math.PI) * (1 - u * 0.3); };
    /** recoil lean that overshoots and settles */
    const recoil = (t0: number, a = 0.12) => { const u = (t - t0) / 0.6; if (u < 0) return 0; return u > 1 ? a * 0.35 : a * Math.sin(u * Math.PI * 0.5) * (1 - 0.65 * Math.max(0, u - 0.5) * 2); };
    const osc = (sp: number, ph = 0) => (Math.sin(t * sp + ph) + 1) / 2;
    const clap = (seed: number, sp = 13): Pz => { const c = osc(sp, seed); return { l: [0.2 + 0.45 * c, 0.42, true], r: [0.2 + 0.45 * c, 0.42, true] }; };
    const HANDS_UP: Pz = { l: [1.75, -0.8], r: [1.75, -0.8] };
    const HORROR: Pz = { l: [0.35, -0.55, true], r: [0.35, -0.55, true] };
    const CLUTCH: Pz = { l: [0.25, 0.95, true], r: [0.25, 1.0, true] };
    const talking = (k: number) => QUOTES.some(([a, b]) => t >= a && t <= b) && MOUTH[Math.min(MOUTH.length - 1, f)] === "1";
    const inQuote = () => QUOTES.some(([a, b]) => t >= a - 0.05 && t <= b + 0.1);

    if (id === 1) { // hook: Barry studies the cup... raises it... IT WORKED
      const k = ease(t, at("germs") - 0.55, at("germs") + 0.05);
      const w = t > at("worked");
      person("barry", BARRY, BARRY_LAB[0], BARRY_LAB[2], w ? "grin" : "stern", { seed: 1, over: (p) => { BARRY_O(p); cup(p, 0); }, overKey: "c",
        pose: { r: mixP([0.55, 0.62, true], [0.45, -0.22, true], k), l: w ? mixP([0.6, 0.9], [1.7, -0.75], ease(t, at("worked") - 0.1, at("worked") + 0.15)) : undefined }, hop: hop(at("worked"), 0.1), headTilt: k > 0.5 && !w ? -6 : undefined });
      const sh1 = t > at("germs");
      person("tech", TECH, 8.0, -3.1, sh1 ? "shock" : "neutral", { seed: 5, blink: sh1 ? false : undefined, pose: sh1 ? HORROR : { l: [0.4, 0.7, true], r: [0.4, 0.7, true] }, hop: hop(at("germs") + 0.05, 0.1), lean: recoil(at("germs"), 0.1) });
      txt("germs", "GERMS?!", "#9ad04a", -0.06, at("germs"));
      txt("worked", "IT WORKED.", "#ffffff", 0.05, at("worked"));
    } else if (id === 2) { // the ward: worry, spicy food, acid
      BED_X.forEach((x, i) => {
        let ex: Expr = "nervous", pz: Pz | undefined, hp = 0, ln = Math.sin(t * 2.2 + i) * 0.03, ov: ((p: Pen) => void) | undefined, ok = "";
        if (i === 0) { pz = { l: [0.55, -0.62, true], r: [0.55, -0.62, true] }; ln = Math.sin(t * 3) * 0.05; }                      // head in hands, rocking
        if (i === 1) { const bite = ease(t, at("spicy") - 0.5, at("spicy") - 0.1); ov = (p) => chili(p); ok = "chili";
          pz = t > at("spicy") + 0.1 ? { r: [0.4, 0.2, true], l: mixP([1.3, -0.6], [1.5, -0.3], osc(22)) } : { r: mixP([0.6, 0.5, true], [0.25, -0.3, true], bite) };
          if (t > at("spicy") + 0.1) { ex = "shock"; hp = hop(at("spicy") + 0.1, 0.09); } }
        if (i === 2) { pz = CLUTCH; ex = t > at("acid") ? "dazed" : "nervous"; ln = 0.06 + Math.sin(t * 2.5) * 0.03; }
        if (i === 3) { pz = CLUTCH; ln = -0.05; }
        person("pt" + i, PATIENT(i), x, BED_Z, ex, { seed: 30 + i, mode: "sit", y: 0.42 + hp, pose: pz, lean: ln, over: ov, overKey: ok } as PO);
      });
      person("doc1", DOC(0), -11.2, -1.0, "stern", { seed: 40, over: (p) => { DOC_O(p); clipboard(p); }, overKey: "dc", pose: { l: [0.45, 0.6, true], r: [1.25, -0.45 + 0.12 * osc(9)] }, headTilt: Math.sin(t * 5) * 7 });
      person("doc2", DOC(1), -1.7, -1.9, "grin", { seed: 41, over: DOC_O, overKey: "d", pose: { r: [2.2, 0.25] }, headTilt: Math.sin(t * 5 + 1) * 7 });
      sweat([BED_X[0] + 0.25, 1.75, BED_Z + 0.1], T0); sweat([BED_X[3] + 0.25, 1.75, BED_Z + 0.1], T0 + 0.3);
      puff([BED_X[1] + 0.1, 1.85, BED_Z + 0.2], 0.5, at("spicy") + 0.1);
      txt("stress", "STRESS", "#ffffff", -0.06, at("stress")); txt("spicy", "SPICY FOOD", "#ff7a4a", 0.04, at("spicy")); txt("acid", "ACID", "#9ad04a", -0.04, at("acid"));
    } else if (id === 3) { // the microscope: lean in... 100 patients... the corkscrew germ
      const shock = t > at("corkscrew");
      person("barry", BARRY, 3.3, -3.25, shock ? "shock" : "stern", { seed: 1, over: BARRY_O, overKey: "b", blink: shock ? false : undefined,
        pose: shock ? { l: [1.6, -0.4], r: [1.6, -0.4] } : t > at("hundred") ? { l: [0.7, 0.75, true], r: [1.15, -0.55 + 0.05 * osc(18)] } : { l: [0.75, 0.7, true], r: [0.75, 0.7, true] },
        headTilt: shock ? 0 : -10, lean: shock ? -recoil(at("corkscrew"), 0.1) : -0.04, hop: hop(at("corkscrew"), 0.1) });
      txt("hund", "100 PATIENTS", "#ffffff", -0.05, at("hundred"));
      const ph = q((t * 0.5) % 1, 24); card("scope" + ph, (p) => drawScope(p, ph), at("corkscrew") - 0.1, 1e9, 0.5, -0.1, 0.36);
    } else if (id === 4) { // the mocker: slaps his knee laughing, then lectures (lip-synced)
      const q1 = inQuote(), slap = osc(16);
      person("boss", BOSS, BOSS_LAB[0], BOSS_LAB[2], q1 ? (talking(0) ? "laugh" : "grin") : "laugh", { seed: 2, over: BOSS_O, overKey: "x",
        pose: q1 ? { l: [0.45, 0.6, true], r: mixP([1.5, 0.15], [1.25, 0.4], osc(7)) } : { l: [0.45, 0.6, true], r: mixP([1.0, 1.35], [1.0, 0.45], slap) },
        headTilt: q1 ? Math.sin(t * 4) * 5 : -8 + Math.sin(t * 16) * 5, lean: q1 ? 0.02 : -0.06, hop: q1 ? 0 : Math.max(0, Math.sin(t * 16)) * 0.025 });
      person("barry", BARRY, 3.4, -3.2, "neutral", { seed: 1, over: BARRY_O, overKey: "b", pose: { l: [-0.45, 0.78, true], r: [-0.45, 0.82, true] } });
      speech("boss1", "\"Germs? In stomach acid?\nNothing can live in there.\"", at("germs2") - 0.15);
    } else if (id === 5) { // the dishes: NOTHING... tossed after 2 days... his germ was just slow
      const throwK = ease(t, at("two") - 0.35, at("two") + 0.05), after = ease(t, at("two") + 0.05, at("two") + 0.4);
      person("tech", TECH, 7.6, -3.45, "stern", { seed: 5, pose: { r: t < at("two") + 0.05 ? mixP([0.5, 0.6, true], [1.1, -0.55], throwK) : mixP([1.1, -0.55], [0.9, 0.35], after), l: [0.4, 0.7, true] } });
      const sl = t > at("slow");
      person("barry", BARRY, 6.0, -2.7, sl ? "grin" : t > at("nothing2") ? "nervous" : "stern", { seed: 1, over: BARRY_O, overKey: "b",
        pose: sl ? { l: [2.3, 0.35], r: [1.6, -0.7] } : t > at("nothing2") && t < at("two") ? { l: [1.5, 0.05], r: [1.5, 0.05] } : undefined, hop: hop(at("slow"), 0.1), headTilt: t > at("nothing2") && t < at("two") ? 10 : undefined });
      { const u = clamp01((t - at("two") + 0.05) / 0.6); if (u > 0 && u < 1) { this.dish.visible = true; this.dish.position.set(lerp(7.3, 7.0, u), 1.45 + Math.sin(u * Math.PI) * 0.45 - u * 0.95, lerp(-3.4, -3.25, u)); this.dish.rotation.set(u * 9, 0, u * 5); } }
      if (sl) sparkle([6.3, 1.15, -4.1], 0.35, at("slow"));
      txt("noth", "NOTHING.", "#ffffff", 0.05, at("nothing2")); txt("2d", "2 DAYS", "#ff6a5a", -0.06, at("two")); txt("slow", "...JUST SLOW", "#b8f06a", 0.04, at("slow"));
    } else if (id === 6) { // the pigs were totally fine (Barry's clipboard sags)
      const fine = t > at("fine");
      person("barry", BARRY, 10.2, -1.0, fine ? "dazed" : "stern", { seed: 1, over: (p) => { BARRY_O(p); clipboard(p); }, overKey: "bc",
        pose: fine ? { l: mixP([0.45, 0.6, true], [0.7, 1.1, true], ease(t, at("fine"), at("fine") + 0.5)) } : { l: [0.45, 0.6, true], r: [0.35, 0.55 + 0.05 * osc(20), true] }, lean: fine ? 0.06 : 0 });
      this.pigs.forEach((pg, k) => heart([pg.position.x, 1.0, pg.position.z], at("fine") + k * 0.2));
      txt("fine", "TOTALLY FINE", "#f5a8b8", -0.05, at("fine"));
    } else if (id === 7) { // mocker #2: hands on hips, smug, gestures at the pigs (lip-synced)
      const q2 = inQuote();
      person("boss", BOSS, 10.1, -1.6, q2 && talking(1) ? "laugh" : "grin", { seed: 2, over: BOSS_O, overKey: "x",
        pose: t > at("opinion") - 0.9 && t < at("opinion") + 0.2 ? { l: [1.3, 0.9, true], r: [2.3, 0.35] } : { l: [1.3, 0.9, true], r: [1.3, 0.9, true] }, headTilt: Math.sin(t * 4) * 6, lean: -0.03 });
      speech("boss2", "\"Maybe ask the pigs\nfor a second opinion.\"", T0 + 0.1);
    } else if (id === 8) { // he drinks it: cup up, head back, glug... colleagues freak out
      const up = ease(t, at("drank") - 0.75, at("drank") - 0.25), down = ease(t, at("drank") + 0.45, at("drank") + 0.8);
      const tip = clamp01((t - at("drank") + 0.3) / 0.45) * (1 - down);
      const drunk = t > at("drank") + 0.45;
      person("barry", BARRY, BARRY_LAB[0], BARRY_LAB[2], drunk ? "dazed" : "stern", { seed: 1, over: (p) => { BARRY_O(p); cup(p, tip); }, overKey: "c" + q(tip, 6),
        pose: { r: mixP(mixP([0.55, 0.62, true], [0.15, -0.5, true], up), [0.7, 0.75, true], down), l: drunk ? [0.3, 0.95, true] : undefined },
        headTilt: up > 0.5 && !drunk ? -16 : drunk ? Math.sin(t * 6) * 9 : undefined, lean: drunk ? Math.sin(t * 3) * 0.06 : 0 });
      const e: Expr = t > at("drank") ? "shock" : "neutral";
      [[2.1, -3.95], [5.0, -4.0], [6.0, -3.5]].forEach(([x, z], k) => person("dc" + k, DOC(k), x, z, e, { seed: 50 + k, over: DOC_O, overKey: "d", blink: e === "shock" ? false : undefined,
        pose: t > at("drank") + k * 0.08 ? HORROR : undefined, hop: hop(at("drank") + k * 0.08, 0.1), lean: recoil(at("drank") + k * 0.08, k % 2 ? -0.1 : 0.1) }));
      txt("gulp", "*GULP*", "#9ad04a", -0.08, at("drank"));
    } else if (id === 9) { // home: hunched over the bucket; mom recoils from the breath
      const heave = t > at("throwing") && t < at("throwing") + 1.4 ? Math.max(0, Math.sin((t - at("throwing")) * 9)) : 0;
      person("barry", BARRY, HOME[0] - 0.4, -1.75, "dazed", { seed: 1, over: (p) => greenFace(p), overKey: "g", pose: CLUTCH, headTilt: 12 + heave * 10, hop: -heave * 0.04, lean: 0.04 });
      const br = t > at("breath");
      person("mom", MOM, HOME[0] + 1.3, -0.9, br ? "shock" : "nervous", { seed: 6, over: (p) => curlsHair(p, MOM.hair!), overKey: "m",
        pose: br ? { r: [0.05, -0.62, true], l: mixP([1.3, -0.6], [1.6, -0.25], osc(20)) } : { l: [0.4, 0.55, true], r: [0.4, 0.55, true] }, hop: hop(at("breath"), 0.08), lean: br ? recoil(at("breath"), -0.14) : 0 });
      puff([HOME[0] - 0.4, 1.0, -1.35], 0.5, at("throwing")); puff([HOME[0] - 0.35, 0.9, -1.35], 0.4, at("throwing") + 0.7);
      stink([HOME[0] - 0.1, 1.95, -1.55], at("breath") - 0.2);
      txt("blegh", "BLEGH!", "#9ad04a", -0.08, at("throwing")); txt("stinky", "TERRIBLE BREATH", "#ffffff", 0.05, at("terrible"));
    } else if (id === 10) { // everyone thinks he's lost it: whispering, pointing, laughing
      BED_X.forEach((x, i) => person("pt" + i, PATIENT(i), x, BED_Z, "stern", { seed: 30 + i, mode: "sit", y: 0.42, headTilt: 10 * (i % 2 ? 1 : -1), pose: { r: [0.25, -0.45, true] } } as PO));
      [[-5.0, -0.6], [-4.3, -0.9], [-2.4, -0.5]].forEach(([x, z], k) => person("dw" + k, DOC(k + 1), x, z, k === 1 ? "laugh" : "stern", { seed: 60 + k, over: DOC_O, overKey: "d", headTilt: k === 0 ? 14 : -14,
        pose: k === 1 ? { r: [2.3, 0.1] } : { r: [0.22, -0.5, true] } }));
      person("boss", BOSS, -3.4, -1.3, "laugh", { seed: 2, over: BOSS_O, overKey: "x", headTilt: -8 + Math.sin(t * 14) * 5, pose: { l: [0.45, 0.6, true], r: mixP([1.0, 1.35], [1.0, 0.45], osc(16)) }, hop: Math.max(0, Math.sin(t * 16)) * 0.02 });
      person("barry", BARRY, -1.2, 0.6, "relief", { seed: 1, over: BARRY_O, overKey: "b", pose: { l: [1.45, 0.0], r: [1.45, 0.0] } });
      txt("lost", "LOST IT?!", "#ffffff", -0.05, at("lost"));
    } else if (id === 11) { // "You see": Barry at the whiteboard, pointing, then the "aha"
      const aha = t > at("germ3") - 0.1;
      person("barry", BARRY, BOARD[0] - 1.25, -4.1, "grin", { seed: 1, over: BARRY_O, overKey: "b",
        pose: aha ? { r: [1.5, -0.85], l: [2.3, -0.3] } : { l: [2.4, -0.25 + 0.08 * osc(6)], r: mixP([0.9, 0.2], [1.3, -0.1], osc(5)) }, hop: hop(at("germ3") - 0.1, 0.08) });
      card("spl" + (t > at("pull") ? 2 : t > at("bandage") ? 1 : 0), (p) => drawSplinter(p, t > at("pull") ? 2 : t > at("bandage") ? 1 : 0), at("splinter"), at("germ3") - 0.1, 0.52, 0.3, 0.2);
      card("stom", drawStomach, at("germ3") - 0.1, 1e9, 0.52, 0.3, 0.2);
    } else if (id === 12) { // healed: patients pop up cheering one after another; Barry rattles the pill bottle
      BED_X.forEach((x, i) => { const go = at("pills") - 0.3 + i * 0.22, ch = t > go;
        person("pt" + i, PATIENT(i), x, BED_Z, ch ? "laugh" : "neutral", { seed: 30 + i, mode: "sit", y: 0.42 + hop(go, 0.12), pose: ch ? HANDS_UP : undefined, lean: ch ? Math.sin(t * 5 + i) * 0.04 : 0 } as PO); });
      person("barry", BARRY, -6.6, -1.4, "grin", { seed: 1, over: (p) => { BARRY_O(p); pillBottle(p); }, overKey: "bp", pose: { r: mixP([0.95, 0.05], [0.95, -0.25], osc(26)) } });
      BED_X.forEach((x, i) => sparkle([x, 1.9, BED_Z + 0.2], 0.35, at("pills") - 0.3 + i * 0.22));
      txt("healed", "HEALED", "#b8f06a", -0.05, at("healed"));
    } else if (id === 13) { // his boss stopped laughing: the clipboard slowly sinks, the face falls
      const fall = ease(t, at("stopped"), at("stopped") + 1.0);
      person("boss", BOSS, BOSS_LAB[0], BOSS_LAB[2], fall > 0.3 ? "nervous" : "stern", { seed: 2, over: BOSS_O, overKey: "x", pose: { l: mixP([0.45, 0.6, true], [0.7, 1.15, true], fall) }, headTilt: -4 * fall, lean: 0.02 * fall });
      if (t > at("stopped") + 0.3) sweat([BOSS_LAB[0] + 0.22, 1.72, BOSS_LAB[2] + 0.12], at("stopped"));
      
    } else if (id === 14) { // the prize: medal up, applause, the boss claps... reluctantly
      const big = t > at("drinking") - 0.1;
      person("barry", BARRY, STAGE[0], STAGE[2], "grin", { seed: 1, y: STAGE[1] + hop(at("drinking") - 0.1, 0.14), over: (p) => { stetho(p); medal(p); }, overKey: "med",
        pose: big ? HANDS_UP : { r: [1.6, -0.65 + 0.06 * osc(4)] } });
      person("pres", PRESENTER, STAGE[0] + 1.6, STAGE[2] - 0.2, "grin", { seed: 7, y: STAGE[1], pose: clap(7) });
      person("boss", BOSS, STAGE[0] - 3.0, 2.0, "nervous", { seed: 2, mode: "sit", y: 0.42, over: BOSS_O, overKey: "x", pose: clap(2, 4) } as PO);
      // the packed audience: everyone dressed up, clapping and cheering (12 looks x 3 clap phases share their textures)
      const lt = light2D(false), SK = ["#f2c9a6", "#c99067", "#e8bf9c", "#8d5a3b", "#f0c8a0", "#d6a47e"], HR = ["#2a2a2a", "#b5762e", "#6b4423", "#d9c27a", "#3a2418", "#9a9a9a"];
      const GOWN = ["#c8322e", "#e8c35a", "#3b5bd8", "#e87ab0", "#7b5ac9", "#2f9a7a"], SUIT = ["#1f2230", "#2a2a3a", "#33264a", "#1c2a44"];
      for (const st of this.seats) {
        const vv = st.v % 12, man = vv % 2 === 0, cp = Math.floor((((t * 3.2 + (st.v % 97) * 0.173) % 1) + 1) % 1 * 3);
        const o: Outfit = man ? { jacket: SUIT[vv % 4], pants: SUIT[vv % 4], boots: "#111111", buttons: "#f4f1ea", hair: HR[vv % 6], skin: SK[(vv * 5) % 6], build: "adult" }
          : { jacket: GOWN[vv % 6], pants: GOWN[vv % 6], dress: GOWN[vv % 6], boots: "#222222", hair: HR[(vv + 3) % 6], skin: SK[(vv * 7 + 1) % 6], build: "adult" };
        const ex: Expr = (["laugh", "grin", "laugh", "relief"] as Expr[])[vv % 4], c = cp / 2;
        const pose = { l: [0.2 + 0.45 * c, 0.42, true] as [number, number, boolean], r: [0.2 + 0.45 * c, 0.42, true] as [number, number, boolean] };
        cards.push({ key: `aud${vv}|${cp}|${lt.toFixed(2)}`, draw: (pp: Pen) => bodyFront(pp, o, { phase: 0, expr: ex, mode: "sit", blink: false, light: lt, seed: 100 + vv, headTilt: (vv % 3 - 1) * 6, facing: 0, pose }), at: [st.x, st.y + 0.42, st.z], roll: 0 });
      }
      txt("nobel", "NOBEL PRIZE", "#f2c230", -0.05, at("nobel"));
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

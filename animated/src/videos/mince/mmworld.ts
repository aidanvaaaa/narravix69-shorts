// "The Dead Man Who Fooled Hitler": real photographed places (grounded 360 backdrops) + built sets: a moonlit sea with a
// submarine, a lamp-lit London office, the committee room, a Spanish beach, a Sicilian beach with sandbags, a cellar,
// a French road full of tanks, Greek ruins, and macro desk close-ups of Major Martin's fake life.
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
import { FPS, KW, V3, at, shotAt, camAt, shakeAt, MOUTH, QUOTES, SHOT_BD, BD_CFG, NIGHT, LAMP, OFFICE, WAR, SEA, BEACH, SICILY, CELLAR, ROAD, GREECE, DESK, WATER_Y, DECK_Y, clamp01, lerp, smooth } from "./mmstory";
import { MONTAGU, CHOLM, ADMIRAL, GENERAL, MARTIN, MARTIN_PLAIN, SAILOR, GERMAN, GSOLDIER, TOMMY, SPY, FISHER, OFFICIAL, badgeGold, badgeEagle, braid, helmetGerman, helmetBrodie, palor, lifeJacket,
  briefcase, folder, stampProp, binoculars, pointer, pen, lantern, rodLetter, camProp, envelopeProp, telegramProp, bulb, mapTex, arrowTex, ringTex, idTex, loveTex, photoTex, ticketTex, receiptTex, letterTex, telegramTex } from "./mmparts";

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
const DROP = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(235,245,255,0.95)"; g.strokeStyle = "#1c2a3a"; g.lineWidth = 4; g.beginPath(); g.ellipse(32, 36, 14, 18, 0, 0, 7); g.fill(); g.stroke(); };
const NO_STAMP = (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); g.rotate(-0.12); g.strokeStyle = "#d42a22"; g.lineWidth = 18; g.strokeRect(-200, -90, 400, 180); g.fillStyle = "#d42a22"; g.font = "900 150px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NO", 0, 8); g.restore(); };
const ZZZ = (p: Pen) => { const g = p.g; g.fillStyle = "#ffffff"; g.strokeStyle = "#1c1c22"; g.lineWidth = 8; g.font = "900 90px Arial Black, Arial"; g.textAlign = "center"; g.strokeText("Z", 64, 100); g.fillText("Z", 64, 100); };
const PAPER = (p: Pen) => { const g = p.g; g.fillStyle = "#fffbe8"; g.strokeStyle = "#1c1c22"; g.lineWidth = 5; g.fillRect(14, 8, 100, 112); g.strokeRect(14, 8, 100, 112); g.fillStyle = "#9a9080"; for (let k = 0; k < 5; k++) g.fillRect(28, 26 + k * 18, 72, 5); };
const wordTex = (key: string, word: string, col = "#c8201a") => ctex(key, 768, 192, (g) => { g.clearRect(0, 0, 768, 192); g.save(); g.translate(384, 96); g.rotate(-0.04); g.strokeStyle = col; g.lineWidth = 12; g.strokeRect(-360, -80, 720, 160);
  g.fillStyle = col; g.font = "900 108px Courier New, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); });
const SOFT = () => ctex("mm_soft", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, "rgba(10,8,6,0.65)"); gr.addColorStop(1, "rgba(10,8,6,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export class MWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight; private moon: THREE.PointLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private ocean!: THREE.Mesh; private oceanBase!: Float32Array; private glitter!: THREE.Mesh;
  private sky!: THREE.Mesh; private moonM!: THREE.Mesh; private coast!: THREE.Mesh; private sub!: THREE.Group; private boatSpy!: THREE.Group; private boatFish!: THREE.Group; private craft!: THREE.Group; private ramp!: THREE.Group;
  private tanks: THREE.Group[] = []; private wheels: THREE.Mesh[] = []; private parked!: THREE.Group; private weed!: THREE.Mesh;
  private arrow!: THREE.Mesh; private target!: THREE.Mesh; private mapBoard!: THREE.Group;
  private ins: Record<string, THREE.Object3D> = {};
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffb860", 0, 6, 1.6); this.moon = new THREE.PointLight("#9ab8ff", 0, 30, 1.0);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp, this.moon);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; mm.fog = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.36, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);

    const b = new Batch();
    const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), m);
    const P = (n: Parameters<typeof prop>[1], x: number, y: number, z: number, o: Parameters<typeof prop>[5] = {}) => { const g = prop(A, n, x, y, z, o); R.add(g); return g; };
    const wood = surf(A, "dark_paneled_wood", 0, "#b08a62", { nor: 0.8 }), woodD = surf(A, "laminate_floor_02", 0, "#7a5034", { nor: 0.8 }), metal = lam("mm_metal", () => ({ color: "#8a8e96" }));
    const subM = lam("mm_sub", () => ({ color: "#56606c" })), subD = lam("mm_subD", () => ({ color: "#262a30" })), grey = lam("mm_grey", () => ({ color: "#6a6e72" }));
    const field = lam("mm_feld", () => ({ color: "#5d6448" })), fieldD = lam("mm_feldD", () => ({ color: "#3e4232" })), track = lam("mm_track", () => ({ color: "#2a2a2a" }));
    const sand = lam("mm_sand", () => ({ color: "#c8b48a" })), sandD = lam("mm_sandD", () => ({ color: "#a89470" }));
    const plane = (tex: THREE.Texture, w: number, h: number, name: string) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(name, () => ({ map: tex, transparent: true, alphaTest: 0.05 })));

    // ---- the sea: a wide rolling ocean (vertex waves) and a moonlit glitter path ----
    { const g = new THREE.PlaneGeometry(260, 260, 150, 150); g.rotateX(-Math.PI / 2); this.oceanBase = (g.attributes.position.array as Float32Array).slice();
      this.ocean = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: "#123050", specular: "#c8d8ff", shininess: 45, flatShading: true }));
      this.ocean.position.set(SEA[0], WATER_Y, -40); this.ocean.receiveShadow = true; this.ocean.layers.set(NOINK); R.add(this.ocean);
      const gt = ctex("mm_glitter", 256, 1024, (c, r) => { c.clearRect(0, 0, 256, 1024); for (let k = 0; k < 1400; k++) { const y = r() * 1024, w = 128 * (0.15 + 0.85 * (y / 1024)), x = 128 + (r() - 0.5) * 2 * w * r();
        c.fillStyle = `rgba(220,232,255,${0.15 + r() * 0.55})`; c.fillRect(x, y, 2 + r() * 10 * (y / 1024 + 0.3), 1 + r() * 2); } });
      this.glitter = new THREE.Mesh(new THREE.PlaneGeometry(10, 90), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
      this.glitter.rotation.x = -Math.PI / 2; this.glitter.layers.set(NOINK); this.glitter.renderOrder = 3; R.add(this.glitter); }
    // ---- the night sky: deep blue dome with stars, a glowing full moon, the dark Spanish coast with a few lights ----
    { const st = ctex("mm_sky", 2048, 1024, (c, r) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#03060f"); gr.addColorStop(0.6, "#0e1834"); gr.addColorStop(1, "#2a3c66"); c.fillStyle = gr; c.fillRect(0, 0, 2048, 512);
        c.fillStyle = "#2a3c66"; c.fillRect(0, 512, 2048, 512);
        for (let k = 0; k < 2600; k++) { const y = Math.pow(r(), 1.6) * 470, a = 0.3 + r() * 0.7; c.fillStyle = `rgba(255,255,${220 + Math.floor(r() * 35)},${a * (1 - y / 520)})`; const sz = r() < 0.03 ? 2.4 : r() < 0.2 ? 1.6 : 1; c.fillRect(r() * 2048, y, sz, sz); } });
      this.sky = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 24), new THREE.MeshBasicMaterial({ map: st, side: THREE.BackSide, fog: false, depthWrite: false })); this.sky.layers.set(NOINK); this.sky.renderOrder = -2; R.add(this.sky);
      const mt = ctex("mm_moon", 512, 512, (c) => { const gr = c.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, "rgba(255,252,235,1)"); gr.addColorStop(0.17, "rgba(250,246,226,1)"); gr.addColorStop(0.19, "rgba(200,215,255,0.55)"); gr.addColorStop(0.45, "rgba(120,150,220,0.16)"); gr.addColorStop(1, "rgba(60,80,160,0)"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
        c.fillStyle = "rgba(190,190,180,0.35)"; for (const [x, y, rr] of [[230, 240, 18], [280, 270, 12], [250, 290, 9], [275, 225, 8]]) { c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); } });
      this.moonM = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: mt, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); this.moonM.layers.set(NOINK); this.moonM.renderOrder = -1; R.add(this.moonM);
      const ct = ctex("mm_coast", 4096, 256, (c, r) => { c.clearRect(0, 0, 4096, 256); c.fillStyle = "#070b16"; c.beginPath(); c.moveTo(0, 256); let h = 200;
        for (let x = 0; x <= 4096; x += 16) { h += (r() - 0.5) * 18; h = Math.max(120, Math.min(236, h)); c.lineTo(x, h); } c.lineTo(4096, 256); c.closePath(); c.fill();
        for (let k = 0; k < 90; k++) { c.fillStyle = `rgba(255,${190 + Math.floor(r() * 50)},120,${0.5 + r() * 0.5})`; c.fillRect(1500 + r() * 1400, 236 + r() * 14, 3, 3); } });
      this.coast = new THREE.Mesh(new THREE.CylinderGeometry(160, 160, 14, 96, 1, true), new THREE.MeshBasicMaterial({ map: ct, side: THREE.BackSide, transparent: true, alphaTest: 0.1, fog: false })); this.coast.layers.set(NOINK); R.add(this.coast); }
    // ---- HMS Seraph: a long dark hull riding low, a deck, the conning tower, rails ----
    { const s = new THREE.Group(); this.sub = s; R.add(s); const add = (g2: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g2, m); me.castShadow = true; me.receiveShadow = true; s.add(me); return me; };
      const hull = add(new THREE.CapsuleGeometry(0.95, 14, 8, 24), subM); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.85); hull.position.y = -0.45;
      add(boxGeo(V(-7, DECK_Y - 0.06, -0.65), V(7, DECK_Y, 0.65)), subD);
      for (let k = -13; k <= 13; k++) add(boxGeo(V(k * 0.5 - 0.02, DECK_Y, -0.64), V(k * 0.5 + 0.02, DECK_Y + 0.008, 0.64)), grey);
      add(boxGeo(V(1.2, DECK_Y, -0.5), V(3.6, DECK_Y + 2.1, 0.5)), subM); add(boxGeo(V(1.0, DECK_Y + 2.05, -0.56), V(3.8, DECK_Y + 2.2, 0.56)), subD);
      add(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8), grey).position.set(2.9, DECK_Y + 3.0, 0); add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), grey).position.set(2.4, DECK_Y + 2.8, 0);
      add(new THREE.CylinderGeometry(0.12, 0.14, 0.7, 12), subD).position.set(-5.2, DECK_Y + 0.35, 0.1);   // deck gun
      { const gun = add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 10), subD); gun.rotation.z = Math.PI / 2 - 0.15; gun.position.set(-4.6, DECK_Y + 0.75, 0.1); }
      const nm = ctex("mm_p219", 256, 96, (c) => { c.clearRect(0, 0, 256, 96); c.fillStyle = "#e8e8e8"; c.font = "900 70px Arial"; c.textAlign = "center"; c.fillText("P219", 128, 74); });
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.38), new THREE.MeshBasicMaterial({ map: nm, transparent: true })); tag.position.set(2.4, DECK_Y + 1.3, 0.505); s.add(tag);
      for (const z of [-0.6, 0.6]) for (let k = -4; k <= 4; k++) add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), grey).position.set(-2.2 + k * 0.5 - 1.2, DECK_Y + 0.25, z);
      for (const z of [-0.6, 0.6]) { const r = add(new THREE.CylinderGeometry(0.015, 0.015, 4.0, 6), grey); r.rotation.z = Math.PI / 2; r.position.set(-3.4, DECK_Y + 0.5, z); }
      // the canister the body travelled in (open)
      add(new THREE.CylinderGeometry(0.28, 0.28, 1.9, 16), lam("mm_can", () => ({ color: "#7a7e84" }))).rotation.set(0, 0, Math.PI / 2); s.children[s.children.length - 1].position.set(-4.6, DECK_Y + 0.28, -0.3); }
    // ---- London office: a wooden desk under an oil lamp, books, a clock, the radio ----
    { const [X] = OFFICE; P("WoodenTable_01", X, 0, -1.3, { h: 0.76 }); P("vintage_oil_lamp", X + 0.5, 0.76, -1.45, { h: 0.42 }); P("stationery_supplies", X - 0.15, 0.76, -1.25, { h: 0.1, ry: 0.3 });
      P("mantel_clock_01", X + 0.15, 0.76, -1.6, { h: 0.24 }); P("vintage_radio_transceiver", X - 0.55, 0.76, -1.45, { h: 0.3, ry: 0.4 }); P("WoodenChair_01", X + 0.05, 0, -1.95, { h: 0.95, ry: Math.PI });
      P("wooden_bookshelf_worn", X - 1.5, 0, -2.4, { h: 1.9, ry: 0.25 }); P("book_encyclopedia_set_01", X - 0.35, 0.76, -1.65, { h: 0.2 });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), lam("mm_rug", () => ({ map: ctex("mm_rugt", 512, 352, (g, r) => { g.fillStyle = "#6a1e22"; g.fillRect(0, 0, 512, 352); g.strokeStyle = "#d9b44a"; g.lineWidth = 10; g.strokeRect(20, 20, 472, 312); g.strokeStyle = "#2a1a3a"; g.lineWidth = 6; g.strokeRect(44, 44, 424, 264);
        for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 352, 3, 3); } }) })));
      rug.rotation.x = -Math.PI / 2; rug.position.set(X, 0.006, -1.2); rug.receiveShadow = true; R.add(rug); }
    // ---- the committee / war room: a map of the Mediterranean on an easel + a long table ----
    { const [X] = WAR; const mb = new THREE.Group(); this.mapBoard = mb; mb.position.set(X + 0.3, 0, -2.5); R.add(mb);
      const mp = plane(mapTex(), 1.6, 1.6, "mm_mapM"); mp.position.set(0, 1.55, 0.03); mb.add(mp);
      const fr = (x0: number, y0: number, x1: number, y1: number) => { const me = new THREE.Mesh(boxGeo(V(x0, y0, -0.03), V(x1, y1, 0.05)), woodD); me.castShadow = true; mb.add(me); };
      fr(-0.86, 0.71, 0.86, 0.75); fr(-0.86, 2.35, 0.86, 2.39); fr(-0.86, 0.71, -0.82, 2.39); fr(0.82, 0.71, 0.86, 2.39);
      for (const x of [-0.6, 0.6]) { const leg = new THREE.Mesh(boxGeo(V(x - 0.03, 0, -0.05), V(x + 0.03, 0.75, 0.01)), woodD); mb.add(leg); }
      this.arrow = plane(arrowTex("mm_arrowR", "#d42a22"), 1, 0.5, "mm_arrowM"); this.arrow.position.set(0, 1.55, 0.05); mb.add(this.arrow);
      this.target = plane(ringTex(), 0.36, 0.36, "mm_ringM"); this.target.position.set(0.21, 1.34, 0.055); mb.add(this.target);
      P("WoodenTable_01", X, 0, -1.25, { h: 0.76, s: 1 }); P("WoodenChair_01", X, 0, -1.85, { h: 0.95, ry: Math.PI }); P("vintage_oil_lamp", X - 0.55, 0.76, -1.35, { h: 0.36 });
      P("stationery_supplies", X + 0.45, 0.76, -1.2, { h: 0.1 }); }
    // ---- Huelva beach: two beached fishing boats (one hides the spy) ----
    { const boat = (x: number, z: number, ry: number, col: string) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, ry, 0.08); R.add(g);
        const hullG = new THREE.SphereGeometry(0.5, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hullG.scale(2.6, 0.75, 1);
        const hull = new THREE.Mesh(hullG, lam("mm_boat" + col, () => ({ color: col, side: THREE.DoubleSide }))); hull.position.y = 0.36; hull.castShadow = true; g.add(hull);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 40), woodD); rim.rotation.x = Math.PI / 2; rim.scale.set(2.6, 1, 1); rim.position.y = 0.36; g.add(rim);
        for (const sx of [-0.35, 0.3]) { const seat = new THREE.Mesh(boxGeo(V(sx - 0.1, 0.24, -0.42), V(sx + 0.1, 0.28, 0.42)), woodD); g.add(seat); }
        const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 6), woodD); oar.rotation.set(0.2, 0, Math.PI / 2 - 0.2); oar.position.set(0.1, 0.42, 0.55); g.add(oar); return g; };
      this.boatSpy = boat(BEACH[0] + 0.15, -1.25, 0.25, "#3a6a8a"); this.boatFish = boat(BEACH[0] - 0.25, -2.6, -0.5, "#a8452e"); }
    // ---- Sicily: a sandbag wall, a gun, ammo crates (and later: the landing craft) ----
    { const [X] = SICILY; const bag = new THREE.CapsuleGeometry(0.13, 0.32, 4, 10); bag.rotateZ(Math.PI / 2); bag.scale(1, 0.7, 1);
      for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(bag, k % 2 ? sand : sandD); m.position.set(X - 1.75 + k * 0.44 + (row % 2) * 0.22, 0.1 + row * 0.18, -1.15 + (hh(k, row) - 0.5) * 0.04); m.rotation.y = (hh(k, row + 3) - 0.5) * 0.2; m.castShadow = true; R.add(m); }
      P("cannon_01", X + 1.0, 0, -2.0, { h: 0.9, ry: -0.6 }); P("ammo_box", X - 1.3, 0, -1.7, { h: 0.3 }); P("wooden_military_crate", X - 0.9, 0, -2.2, { h: 0.45, ry: 0.4 });
      const c = new THREE.Group(); this.craft = c; R.add(c); const add = (g2: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g2, m); me.castShadow = true; c.add(me); return me; };
      add(boxGeo(V(-1.2, 0, -4.2), V(1.2, 1.1, 0)), grey); add(boxGeo(V(-1.25, 1.1, -4.2), V(-1.0, 1.35, 0)), subD); add(boxGeo(V(1.0, 1.1, -4.2), V(1.25, 1.35, 0)), subD);
      const rp = new THREE.Group(); this.ramp = rp; c.add(rp); const rm = new THREE.Mesh(boxGeo(V(-1.1, 0, -0.06), V(1.1, 1.3, 0.06)), metal); rm.castShadow = true; rp.add(rm); }
    // ---- the cellar: a table, an oil lamp, the letter (macro) ----
    { const [X] = CELLAR; P("WoodenTable_01", X, 0, -1.3, { h: 0.76 }); P("Lantern_01", X + 0.5, 0.76, -1.45, { h: 0.34 }); P("WoodenChair_01", X - 0.1, 0, -1.9, { h: 0.95, ry: Math.PI });
      P("old_military_crate", X - 1.4, 0, -2.2, { h: 0.6, ry: 0.3 }); P("wooden_barrels_01", X + 1.6, 0, -2.4, { h: 1.0 });
      const lt = plane(letterTex(), 0.5, 0.66, "mm_letterM"); lt.rotation.x = -Math.PI / 2; lt.position.set(X, 0.768, -1.3); R.add(lt); this.ins.letter = lt;
      for (const [k, w, y] of [["gr", "GREECE", -1.328], ["sa", "SARDINIA", -1.239]] as [string, string, number][]) {
        const m = plane(wordTex("mm_w_" + k, w), 0.4, 0.1, "mm_wM" + k); m.rotation.x = -Math.PI / 2; m.position.set(X - 0.02, 0.772, y); m.renderOrder = 4; R.add(m); this.ins[k] = m; } }
    // ---- the road in France: a column of tanks ----
    { const mkTank = () => { const g = new THREE.Group(); const add = (g2: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g2, m); me.castShadow = true; g.add(me); return me; };
        add(boxGeo(V(-0.8, 0.35, -1.35), V(0.8, 0.95, 1.35)), field); add(boxGeo(V(-0.85, 0.85, -1.4), V(0.85, 0.95, 1.4)), fieldD);
        for (const sx of [-1, 1]) { add(boxGeo(V(sx * 0.8 - (sx > 0 ? 0 : 0.32), 0.05, -1.45), V(sx * 0.8 + (sx > 0 ? 0.32 : 0), 0.6, 1.45)), track);
          for (let k = 0; k < 6; k++) { const w = add(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 14), lam("mm_wheel", () => ({ color: "#3a3a36" }))); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.96, 0.28, -1.15 + k * 0.46); this.wheels.push(w); } }
        const tur = add(new THREE.CylinderGeometry(0.55, 0.62, 0.45, 16), field); tur.position.set(0, 1.18, -0.1);
        const gun = add(new THREE.CylinderGeometry(0.06, 0.07, 1.8, 10), fieldD); gun.rotation.x = Math.PI / 2; gun.position.set(0, 1.2, 1.0);
        add(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), fieldD).position.set(-0.15, 1.45, -0.25);
        const cr = ctex("mm_cross", 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#ffffff"; c.fillRect(34, 10, 60, 108); c.fillRect(10, 34, 108, 60); c.fillStyle = "#111"; c.fillRect(48, 10, 32, 108); c.fillRect(10, 48, 108, 32); });
        for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: cr, transparent: true })); m.position.set(sx * 0.805, 0.65, 0.2); m.rotation.y = sx * Math.PI / 2; g.add(m); }
        R.add(g); return g; };
      for (let k = 0; k < 6; k++) this.tanks.push(mkTank());
      this.parked = mkTank(); this.parked.position.set(GREECE[0] + 2.0, 0, -3.4); this.parked.rotation.y = -0.6;
      const sg = ctex("mm_sign", 256, 96, (c) => { c.fillStyle = "#f2ecd8"; c.fillRect(0, 0, 256, 96); c.strokeStyle = "#1c1c22"; c.lineWidth = 8; c.strokeRect(4, 4, 248, 88); c.fillStyle = "#1c1c22"; c.font = "900 48px Arial"; c.textAlign = "center"; c.fillText("GREECE →", 128, 66); });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.26), lam("mm_signM", () => ({ map: sg }))); sign.position.set(ROAD[0] + 1.2, 1.25, -2.0); sign.rotation.y = -0.5; R.add(sign);
      box(woodD, ROAD[0] + 1.17, 0, -2.04, ROAD[0] + 1.23, 1.15, -1.98); }
    // ---- Greece: crates to sit on, the parked tank, a rolling tumbleweed ----
    { const [X] = GREECE; P("wooden_military_crate", X - 0.6, 0, -1.7, { h: 0.45 }); P("wooden_military_crate", X + 0.55, 0, -1.9, { h: 0.45, ry: 0.5 }); P("ammo_box", X + 1.1, 0, -1.5, { h: 0.3 });
      this.weed = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshLambertMaterial({ color: "#9a7a4a", wireframe: true })); R.add(this.weed); }
    // ---- the desk (close-ups): big wooden top, a lamp, the briefcase + handcuff, the fake life ----
    { const [X] = DESK; box(wood, X - 1.2, 0, -1.0, X + 1.2, 0.75, 0.6); P("vintage_oil_lamp", X - 0.55, 0.75, -0.6, { h: 0.42 }); P("mantel_clock_01", X + 0.55, 0.75, -0.7, { h: 0.24 });
      const bc = P("vintage_suitcase", X + 0.22, 0.75, -0.42, { h: 0.26, ry: -0.35, tint: "#7a4a2c" }); this.ins.case = bc;
      // the wrist (khaki sleeve + hand) and the cuff
      const arm = new THREE.Group(); arm.position.set(X - 0.02, 0.8, -0.02); arm.rotation.y = 0.35; R.add(arm); this.ins.arm = arm;
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.7, 14), lam("mm_sleeve", () => ({ color: "#7a6a4a" }))); sl.rotation.z = Math.PI / 2; sl.position.x = -0.35; sl.castShadow = true; arm.add(sl);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 10).scale(1.3, 0.8, 1.0), lam("mm_hand", () => ({ color: "#e6d2c0" }))); hand.position.x = 0.04; arm.add(hand);
      const steel = new THREE.MeshPhongMaterial({ color: "#7a8088", specular: "#ffffff", shininess: 80 });
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 8, 28), steel); cuff.rotation.y = Math.PI / 2; cuff.castShadow = true; R.add(cuff); this.ins.cuff = cuff;
      const links: THREE.Mesh[] = []; for (let k = 0; k < 12; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0035, 6, 12), steel); l.rotation.set(0, k % 2 ? Math.PI / 2 : 0, 0); R.add(l); links.push(l); }
      this.ins.links = new THREE.Group(); (this.ins.links as THREE.Group).userData.links = links;
      const mk = (k: string, tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); R.add(m); this.ins[k] = m; return m; };
      mk("id", idTex(), 0.36, 0.24); mk("love1", loveTex(), 0.22, 0.28); mk("love2", loveTex(), 0.22, 0.28); mk("photo", photoTex(), 0.16, 0.2); mk("tk1", ticketTex(0), 0.26, 0.11); mk("tk2", ticketTex(1), 0.26, 0.11); mk("rc", receiptTex(), 0.18, 0.24);
      const rb = new THREE.Group(); R.add(rb); this.ins.ringbox = rb; const velvet = lam("mm_velvet", () => ({ color: "#6a1a2a" }));
      const base = new THREE.Mesh(boxGeo(V(-0.05, 0, -0.05), V(0.05, 0.05, 0.05)), velvet); base.castShadow = true; rb.add(base);
      const lid = new THREE.Group(); lid.position.set(0, 0.05, -0.05); rb.add(lid); const lm = new THREE.Mesh(boxGeo(V(-0.05, 0, 0), V(0.05, 0.035, 0.1)), velvet); lm.castShadow = true; lid.add(lm); rb.userData.lid = lid;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 10, 28), new THREE.MeshPhongMaterial({ color: "#e8c050", specular: "#ffffff", shininess: 90 })); ring.position.set(0, 0.07, 0); rb.add(ring);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.01, 0), new THREE.MeshPhongMaterial({ color: "#e8f4ff", specular: "#ffffff", shininess: 120, emissive: "#405060" })); gem.position.set(0, 0.093, 0); rb.add(gem);
      const tg = mk("tele", telegramTex(), 0.4, 0.27); tg.position.set(9999, 0, 0); }
    b.build(R);
    R.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material instanceof THREE.ShadowMaterial) && !(m.material as THREE.MeshBasicMaterial).transparent) { m.receiveShadow = true; } });
    void HANDS; void SOFT;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh * 0.3, c.pos[1] + sh * 0.2, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = 0.02; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // ---- the real place for this shot, oriented so the chosen part of the photo sits behind the action ----
    { const [bn, u0, tint] = SHOT_BD[id];
      const c0 = camAt(Math.round(((s.a + s.b) / 2))), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang; (m.material as THREE.MeshBasicMaterial).color.set(tint ?? "#ffffff"); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); }
    // ---- light: moonlight at sea, warm lamplight indoors at night, sun outside ----
    const night = !!NIGHT[id], lampOn = !!LAMP[id], seaShot = id === 1 || id === 15 || id === 16;
    const sunDir = night ? V(0.02, 0.32, -0.95).normalize() : V(-0.55, 0.62, 0.56).normalize();
    this.hemi.intensity = night ? 0.35 : lampOn ? 0.32 : 0.55; this.hemi.color.set(night ? "#8aa0d8" : lampOn ? "#ffd9b0" : "#ffeedd"); this.hemi.groundColor.set(night ? "#1a2240" : "#8a80b0");
    this.sun.color.set(night ? "#b8ccff" : lampOn ? "#ffd8a8" : id === 7 || id === 17 ? "#ffd2a0" : "#fff0dc"); this.sun.intensity = night ? 1.2 : lampOn ? 1.0 : 2.3;
    this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; scam.left = -7; scam.right = 7; scam.top = 7; scam.bottom = -7; scam.near = 1; scam.far = 120; scam.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    const lampPos: Record<number, V3> = { 4: [OFFICE[0] + 0.5, 1.15, -1.4], 5: [OFFICE[0] + 0.5, 1.15, -1.4], 10: [OFFICE[0] + 0.5, 1.15, -1.4], 24: [OFFICE[0] + 0.5, 1.15, -1.4], 6: [DESK[0] - 0.5, 1.15, -0.55], 11: [DESK[0] - 0.5, 1.15, -0.55], 12: [DESK[0] - 0.5, 1.15, -0.55], 13: [DESK[0] - 0.5, 1.15, -0.55], 14: [DESK[0] - 0.5, 1.15, -0.55], 18: [CELLAR[0] + 0.5, 1.15, -1.4], 19: [CELLAR[0] + 0.5, 1.15, -1.4], 20: [CELLAR[0] + 0.5, 1.15, -1.4] };
    const lp = lampPos[id]; this.lamp.intensity = lp ? (id === 6 ? 6 : id >= 11 && id <= 14 ? 10 : 6.5) * (1 + Math.sin(t * 13) * 0.03) : 0; if (lp) this.lamp.position.set(...lp);
    this.moon.intensity = 0; this.moon.position.set(SEA[0] - 4, 8, -30);
    if (night) { TONE.uLitCol.value.set(0.82, 0.95, 1.3); TONE.uShadeCol.value.set(0.2, 0.26, 0.46); TONE.uShadeLift.value.set(0.02, 0.03, 0.07); }
    else if (lampOn) { TONE.uLitCol.value.set(1.65, 1.32, 0.98); TONE.uShadeCol.value.set(0.42, 0.32, 0.36); TONE.uShadeLift.value.set(0.04, 0.025, 0.03); }
    else { TONE.uLitCol.value.set(1.55, 1.42, 1.26); TONE.uShadeCol.value.set(0.52, 0.47, 0.62); TONE.uShadeLift.value.set(0.03, 0.03, 0.06); }
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.08;
    const ct = night ? [0.62, 0.72, 0.98] : lampOn ? [1.06, 0.9, 0.74] : L.charTint;
    CHAR.uCharTint.value.set(ct[0], ct[1], ct[2]); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    scene.fog = seaShot ? new THREE.Fog("#22345c", 25, 150) : null; scene.background = new THREE.Color("#101018");
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- cast helpers ----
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
      const sway = opt.roll ?? (Math.sin(t * 1.25 + opt.seed * 2.1) * 0.012 + (opt.lean ?? 0));
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: sway, scale: opt.scale });
    };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 2; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 2 }); };
    const sweat = (p: V3, t0 = 0) => { if (t < t0) return; const u = ((t - t0) * 1.4) % 1; fxc.push({ key: "sweat", cw: 128, ch: 128, draw: drawSweat, at: [p[0], p[1] - u * 0.12, p[2]], w: 0.13, h: 0.13 }); };
    const heart = (p: V3, t0: number) => { const u = t - t0; if (u < 0) return; fxc.push({ key: "heart", cw: 128, ch: 128, draw: drawHeart, at: [p[0], p[1] + (u % 1.2) * 0.25, p[2]], w: 0.16, h: 0.16 }); };
    const puff = (p: V3, size: number, t0: number, dur = 0.6) => { const u = (t - t0) / dur; if (u > 0 && u < 1) fxc.push({ key: "puff" + q(u, 12), cw: 256, ch: 256, draw: (pp) => fxPuff(pp, u), at: [p[0], p[1] + u * 0.1, p[2]], w: size * (0.5 + u), h: size * (0.5 + u), soft: true }); };
    const flash = (p: V3, size: number) => fxc.push({ key: "flash", cw: 128, ch: 128, draw: FLASH, at: p, w: size, h: size, soft: true });
    const boom = (p: V3, t0: number, size = 1.6) => { const u = (t - t0) / 0.5; if (u < 0 || u > 1.6) return; if (u < 1) fxc.push({ key: "fire" + q(u, 8), cw: 256, ch: 256, draw: FIRE, at: [p[0], p[1] + u * 0.3, p[2]], w: size * (0.4 + u), h: size * (0.4 + u), soft: true });
      puff([p[0], p[1] + 0.3, p[2]], size * 1.2, t0 + 0.1, 1.2); for (let k = 0; k < 6; k++) { const a = hh(k, t0 * 10) * 6.28, v = u * (0.6 + hh(k, 3)); fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: [p[0] + Math.cos(a) * v, p[1] + Math.abs(Math.sin(a)) * v * 1.2 - u * u * 0.3, p[2]], w: 0.12, h: 0.12, rot: u * 4 }); } };
    const splash = (p: V3, t0: number, size = 1) => { const u = (t - t0); if (u < 0 || u > 1.2) return;
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + hh(k) * 0.4, sp = (0.6 + hh(k, 2) * 0.9) * size, vy = (1.8 + hh(k, 4) * 1.6) * size;
        const x = p[0] + Math.cos(a) * sp * u, z = p[2] + Math.sin(a) * sp * u * 0.6, y = p[1] + vy * u - 4.9 * u * u; if (y > p[1] - 0.05) fxc.push({ key: "drop", cw: 64, ch: 64, draw: DROP, at: [x, y, z], w: 0.07 * size, h: 0.09 * size }); }
      puff(p, 1.1 * size, t0, 0.9); };
    const paperFly = (p: V3, t0: number, n = 8) => { const u = t - t0; if (u < 0 || u > 2.4) return; for (let k = 0; k < n; k++) { const uu = (u + hh(k) * 0.6) % 1.2; fxc.push({ key: "paper", cw: 128, ch: 128, draw: PAPER, at: [p[0] + (hh(k, 1) - 0.5) * 1.6 + Math.sin(uu * 5 + k) * 0.1, p[1] + 0.9 - uu * 0.9, p[2] + (hh(k, 2) - 0.5) * 0.6], w: 0.16, h: 0.16, rot: uu * 6 * (hh(k, 3) - 0.5) }); } };
    const hop = (t0: number, h = 0.12) => { const u = (t - t0) / 0.42; if (u < -0.25 || u > 1) return 0; return u < 0 ? -0.03 * Math.sin(((u + 0.25) / 0.25) * Math.PI) : h * Math.sin(u * Math.PI) * (1 - u * 0.3); };
    const mouth = () => MOUTH[Math.min(MOUTH.length - 1, f)] === "1";
    const inQuote = () => QUOTES.some(([a, b2]) => t >= a - 0.05 && t <= b2 + 0.1);
    const ex = (on: Expr, off: Expr): Expr => (mouth() ? on : off);
    const HANDS_UP: Pz = { l: [1.75, -0.8], r: [1.75, -0.8] }, CROSSED: Pz = { l: [-0.35, 0.62, true], r: [-0.35, 0.66, true] }, HIPS: Pz = { l: [1.3, 0.9, true], r: [1.3, 0.9, true] };
    const SALUTE: Pz = { r: [1.2, -1.6, true] }, POINT: Pz = { r: [1.55, -0.3] }, HOLD: Pz = { l: [0.9, 0.45], r: [0.9, 0.45] }, BELLY: Pz = { l: [0.6, 0.3, true], r: [0.6, 0.3, true] };
    const over = (...fs: ((p: Pen) => void)[]) => (p: Pen) => { for (const fn of fs) fn(p); };
    const BRIT = badgeGold, GER = badgeEagle;
    const seaY = (x: number, z: number) => WATER_Y + Math.sin(x * 0.6 + t * 1.2) * 0.06 + Math.sin(z * 0.9 - t * 1.6) * 0.04;

    // ---- per-frame props ----
    { const vis = seaShot; this.ocean.visible = vis; this.glitter.visible = vis;
      if (vis) { const pa = this.ocean.geometry.attributes.position as THREE.BufferAttribute, arr = pa.array as Float32Array, B = this.oceanBase, ox = this.ocean.position.x, oz = this.ocean.position.z;
        for (let k = 0; k < arr.length; k += 3) { const x = B[k] + ox, z = B[k + 2] + oz; arr[k + 1] = Math.sin(x * 0.6 + t * 1.2) * 0.06 + Math.sin(z * 0.9 - t * 1.6) * 0.04 + Math.sin((x + z) * 2.1 + t * 2.4) * 0.015; }
        pa.needsUpdate = true; this.ocean.geometry.computeVertexNormals();
        const mx = SEA[0] + 2, mz = -130, ang2 = Math.atan2(mx - cam.position.x, -(mz - cam.position.z));
        this.glitter.position.set(lerp(cam.position.x, mx, 0.45), WATER_Y + 0.07, lerp(cam.position.z, mz, 0.45)); this.glitter.rotation.set(-Math.PI / 2, 0, -ang2); this.glitter.scale.set(1, 1.3, 1); }
      this.sky.visible = vis; this.moonM.visible = vis; this.coast.visible = vis;
      if (vis) { this.sky.position.copy(cam.position); this.coast.position.set(cam.position.x, 4, cam.position.z); this.moonM.position.set(SEA[0] + 2, 27, -130); this.moonM.lookAt(cam.position); } }
    // submarine: surfaces in shot 15, rides the swell elsewhere
    { const rise = id === 15 ? smooth(clamp01((t - T0) / 1.8)) : 1; this.sub.visible = seaShot; this.sub.position.set(SEA[0] + 1.3, lerp(-1.6, 0, rise) + Math.sin(t * 1.2) * 0.03, -2.2); this.sub.rotation.set(Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 1.1) * 0.01);
      if (id === 15 && t - T0 < 2.4) for (let k = 0; k < 5; k++) puff([SEA[0] + 0.5 + k * 1.4, 0.2, -1.5 + (hh(k) - 0.5) * 0.5], 1.4, T0 + 0.3 + k * 0.25, 1.1); }
    this.boatSpy.visible = id === 7; this.boatFish.visible = id === 17 || id === 7;
    this.craft.visible = id === 22; if (id === 22) { const u = smooth(clamp01((t - T0) / 0.5)); this.craft.position.set(SICILY[0] + 30 - 0.2, 0, -5.2 + u * 0.4); this.ramp.rotation.x = lerp(0, -1.35, smooth(clamp01((t - T0 - 0.2) / 0.35))); this.ramp.position.set(0, 0, 0.0); }
    // tanks rolling down the road (and the parked one in Greece)
    { const roll = id === 21; this.tanks.forEach((tk, k) => { tk.visible = roll; if (!roll) return; const z = -12 + k * -6.5 + (t - T0) * 5.5; tk.position.set(ROAD[0] - 1.4 + (k % 2) * 0.2, Math.abs(Math.sin(t * 9 + k)) * 0.015, z); tk.rotation.set(0, 0, Math.sin(t * 7 + k) * 0.01);
        if (z > -18) puff([tk.position.x + 0.3, 0.3, z - 1.6], 1.6, T0 + Math.floor((t - T0) * 4) / 4 + k * 0.05, 0.25); });
      for (const w of this.wheels) w.rotation.x = -t * 18;
      this.parked.visible = id === 23; }
    this.weed.visible = id === 23; if (id === 23) { const u = (t - T0) / 1.9; this.weed.position.set(GREECE[0] + 2.2 - u * 4.2, 0.22 + Math.abs(Math.sin(u * 14)) * 0.12, -1.25); this.weed.rotation.z = u * 20; }
    // the map arrow to Sicily (and on to Greece / Sardinia later: no - the map is the Allies')
    { const u = id === 2 ? smooth(clamp01((t - (KW.sicily - 0.5)) / 0.55)) : 0; this.arrow.visible = id === 2 && u > 0.01; this.target.visible = id === 2 && t > KW.sicily;
      this.arrow.scale.set(0.36 * u + 0.001, 0.14, 1); this.arrow.rotation.z = Math.PI / 2; this.arrow.position.set(0.2, 0.95 + 0.18 * u, 0.05);
      this.target.scale.setScalar(1 + Math.sin(t * 8) * 0.06); }
    // the cellar letter + the stamped words
    { const ltOn = id === 19; (this.ins.letter as THREE.Mesh).visible = ltOn; const gr = this.ins.gr as THREE.Mesh, sa = this.ins.sa as THREE.Mesh;
      const sg = ltOn ? clamp01((t - at("greece")) / 0.12) : 0, ss = ltOn ? clamp01((t - at("sardinia")) / 0.12) : 0;
      gr.visible = sg > 0; sa.visible = ss > 0; gr.scale.setScalar(lerp(2.2, 1, smooth(sg))); sa.scale.setScalar(lerp(2.2, 1, smooth(ss))); }
    // the desk close-ups
    { const D = DESK[0], show = (k: string, on: boolean) => { this.ins[k].visible = on; return on; };
      const slideIn = (k: string, x: number, z: number, ry: number, t0: number, from: V3 = [0.6, 0.25, 0.4]) => { const o = this.ins[k], u = smooth(clamp01((t - t0) / 0.32)); o.position.set(D + x + from[0] * (1 - u), 0.752 + 0.002 * (["id", "love1", "love2", "photo", "tk1", "tk2", "rc"].indexOf(k) + 1) + from[1] * (1 - u), z + from[2] * (1 - u)); o.rotation.set(-Math.PI / 2, 0, ry + (1 - u) * 0.8); };
      const deskShot = id >= 11 && id <= 14;
      show("case", id === 6 || id === 14); show("arm", id === 6); show("cuff", id === 6);
      if (show("id", deskShot)) slideIn("id", 0.0, -0.18, 0.06, KW.name - 0.25);
      if (show("love1", deskShot && t > KW.love - 0.3)) slideIn("love1", -0.3, -0.25, -0.2, KW.love - 0.15, [-0.6, 0.25, 0.3]);
      if (show("love2", deskShot && t > KW.love - 0.1)) slideIn("love2", -0.22, -0.12, 0.12, KW.love + 0.12, [-0.6, 0.25, 0.4]);
      if (show("photo", deskShot && t > KW.fiancee - 0.3)) slideIn("photo", -0.06, -0.05, -0.1, KW.fiancee - 0.15, [-0.4, 0.3, 0.5]);
      if (show("tk1", deskShot && t > KW.theater - 0.25)) slideIn("tk1", 0.2, -0.22, 0.3, KW.theater - 0.12, [0.5, 0.3, -0.2]);
      if (show("tk2", deskShot && t > KW.theater - 0.1)) slideIn("tk2", 0.17, -0.3, -0.1, KW.stubs - 0.15, [0.5, 0.3, -0.3]);
      if (show("rc", deskShot && t > KW.receipt - 0.3)) slideIn("rc", 0.2, -0.05, -0.15, KW.receipt - 0.2, [0.5, 0.3, 0.3]);
      const rb = this.ins.ringbox as THREE.Group; rb.visible = id === 14; rb.position.set(D + 0.0, 0.752, -0.12); rb.rotation.y = 0.25;
      (rb.userData.lid as THREE.Group).rotation.x = -lerp(0, 1.9, smooth(clamp01((t - KW.ring + 0.35) / 0.3)));
      if (id === 14 && t > KW.ring - 0.1) { sparkle([D, 0.86, -0.1], 0.12, KW.ring - 0.05); sparkle([D + 0.03, 0.9, -0.12], 0.08, KW.ring + 0.25); }
      if (id === 6) { // the cuff swings in and snaps shut on the wrist; chain runs to the briefcase handle
        const u = smooth(clamp01((t - (KW.wrist - 0.45)) / 0.4)), cf = this.ins.cuff as THREE.Mesh, wx = D - 0.07, wy = 0.8, wz = 0.0;
        cf.position.set(lerp(wx + 0.03, wx, u), lerp(wy + 0.09, wy, u), lerp(wz - 0.05, wz, u)); cf.rotation.set(0, Math.PI / 2 + 0.35, lerp(0.8, 0, u)); cf.scale.set(1, 1, lerp(1.3, 1, u));
        const links = (this.ins.links as THREE.Group).userData.links as THREE.Mesh[], h0 = new THREE.Vector3(D + 0.2, 0.75 + 0.3, -0.4), c0 = cf.position.clone();
        links.forEach((l, k) => { const a = (k + 1) / (links.length + 1); l.visible = true; l.position.lerpVectors(c0, h0, a); l.position.y = Math.max(0.756, l.position.y - Math.sin(a * Math.PI) * 0.16); });
        if (t > KW.wrist - 0.05) { sparkle([wx, wy + 0.06, wz + 0.02], 0.1, KW.wrist - 0.05); if (t - KW.wrist < 0.08) flash([wx, wy, wz + 0.03], 0.25); }
      } else { for (const l of (this.ins.links as THREE.Group).userData.links as THREE.Mesh[]) l.visible = false; }
      const tg = this.ins.tele; tg.visible = false; void tg; }

    // ================= the shots =================
    const O = OFFICE[0], W = WAR[0], SX = SEA[0], B = BEACH[0], SI = SICILY[0], CE = CELLAR[0], RO = ROAD[0], GR = GREECE[0];
    const deadMan = (key: string, x: number, y: number, z: number, outfit: Outfit, extra?: (p: Pen) => void, roll = Math.PI / 2, sc = 0.8) =>
      person(key, outfit, x, z, "neutral", { seed: 77, blink: true, y: y + 0.3 * sc, roll, headTilt: 0, over: over(palor, ...(extra ? [extra] : [])), overKey: "dead" + (extra ? "x" : ""), scale: sc });

    if (id === 1 || id === 16) { // the submarine deck at night: two sailors slide Major Martin into the sea
      const tS = id === 1 ? KW.sea - 0.55 : KW.slides - 0.05, u = clamp01((t - tS) / 0.5), fall = clamp01((t - tS - 0.5) / 0.35);
      const bx = SX, bz = lerp(-2.15, -1.55, smooth(u)), by = fall > 0 ? lerp(DECK_Y, -0.5, fall * fall) : DECK_Y + 0.02;
      if (fall < 1) deadMan("martin", bx + 0.62, by, bz, MARTIN, lifeJacket, Math.PI / 2 + fall * 0.5, 0.72);
      if (t > tS + 0.82) splash([bx, seaY(bx, -1.35) + 0.05, -1.35], tS + 0.82, 1.1);
      const push2 = t > tS - 0.3 && t < tS + 0.6;
      person("s1", SAILOR(0), SX - 0.45, -2.45, push2 ? "stern" : "neutral", { seed: 21, y: DECK_Y, pose: push2 ? { l: [1.0, 0.2], r: [1.0, 0.2] } : CROSSED, lean: push2 ? 0.08 : 0, over: BRIT, overKey: "b" });
      person("s2", SAILOR(1), SX + 0.5, -2.5, t > tS + 0.8 ? "nervous" : "stern", { seed: 22, y: DECK_Y, mirror: true, pose: push2 ? { l: [1.0, 0.2], r: [1.0, 0.2] } : HOLD, lean: push2 ? -0.08 : 0 });
      person("cap", SAILOR(2), SX + 0.05, -2.75, "stern", { seed: 23, y: DECK_Y, pose: t > tS + 0.9 ? SALUTE : CROSSED, over: BRIT, overKey: "b" });
    } else if (id === 15) { // the submarine surfaces in the dark off the coast
      const up = clamp01((t - T0 - 1.6) / 0.4);
      if (up > 0) person("cap", SAILOR(2), SX + 3.3, -2.2, "stern", { seed: 23, y: lerp(0.4, DECK_Y + 2.2, smooth(up)), over: over(BRIT, binoculars), overKey: "bb" });
    } else if (id === 2) { // the war map: Sicily is the target
      person("gen", GENERAL, W - 0.3, -2.0, mouth() && t < KW.sicily + 0.4 ? "grin" : "stern", { seed: 31, pose: t > KW.sicily - 0.6 ? POINT : HIPS, over: over(BRIT, ...(t > KW.sicily - 0.6 ? [pointer] : [])), overKey: t > KW.sicily - 0.6 ? "pt" : "" });
      person("o1", MONTAGU, W + 0.85, -1.75, t > KW.sicily ? "grin" : "neutral", { seed: 32, mirror: true, pose: CROSSED, over: BRIT, overKey: "b" });
      person("o2", TOMMY(1), W - 0.55, -1.35, "stern", { seed: 33, pose: HOLD, over: helmetBrodie, overKey: "hb" });
      if (t > KW.sicily) sparkle([W + 0.51, 1.34, -2.4], 0.3, KW.sicily);
    } else if (id === 3) { // the Germans dug in on Sicily, waiting
      const knows = t > KW.germans - 0.1;
      person("off", GERMAN(0), SI - 0.05, -1.75, knows ? "smile" : "stern", { seed: 41, over: over(GER, ...(knows ? [] : [binoculars])), overKey: knows ? "e" : "eb", pose: knows ? HIPS : { l: [0.4, -0.55, true], r: [0.4, -0.55, true] }, headTilt: knows ? Math.sin(t * 9) * 5 : 0 });
      for (let k = 0; k < 4; k++) person("gs" + k, GSOLDIER(k), SI + [-0.6, 0.55, -0.35, 0.3][k], [-1.5, -1.55, -2.3, -2.4][k], k === 2 ? "grin" : "stern", { seed: 42 + k, mirror: k % 2 === 1, over: helmetGerman, overKey: "hg", pose: k % 2 ? CROSSED : HOLD });
    } else if (id === 4) { // two officers... a crazy plan
      const idea = t > KW.crazy - 0.15;
      person("mon", MONTAGU, O - 0.35, -1.85, idea ? "grin" : "nervous", { seed: 51, over: over(BRIT, ...(idea ? [bulb] : [])), overKey: idea ? "bulb" : "b", pose: idea ? { r: [1.5, -1.0] } : CROSSED, hop: hop(KW.crazy - 0.15, 0.1) });
      person("cho", CHOLM, O + 0.42, -1.95, idea ? "laugh" : "neutral", { seed: 52, mirror: true, pose: idea ? HANDS_UP : HOLD, hop: hop(KW.crazy, 0.08) });
      if (idea) sparkle([O - 0.5, 2.0, -1.8], 0.35, KW.crazy - 0.1);
    } else if (id === 5) { // a dead body on the table... dressed as an officer (poof)
      const dressed = t > KW.dress + 0.2;
      deadMan("martin", O + 0.62, 0.78, -1.3, dressed ? MARTIN : MARTIN_PLAIN, undefined, Math.PI / 2, 0.7);
      if (t > KW.dress && t < KW.dress + 0.7) puff([O, 1.0, -1.25], 1.0, KW.dress);
      if (dressed) sparkle([O + 0.2, 1.2, -1.2], 0.25, KW.dress + 0.2);
      person("mon", MONTAGU, O - 0.5, -2.05, dressed ? "smile" : "stern", { seed: 51, over: BRIT, overKey: "b", pose: dressed ? HIPS : { l: [0.9, 0.3], r: [0.9, 0.3] } });
      person("cho", CHOLM, O + 0.5, -2.1, dressed ? "grin" : "nervous", { seed: 52, mirror: true, pose: dressed ? { r: [1.4, -0.4] } : CROSSED });
    } else if (id === 7) { // a German spy on the beach (behind a boat)
      const spot = t > KW.nose - 0.2;
      person("spy", SPY, B + 0.15, -1.85, spot ? "grin" : "stern", { seed: 61, over: spot ? GER : over(GER, binoculars), overKey: spot ? "e" : "eb", pose: spot ? { l: [0.3, 0.6, true], r: [1.0, -0.6] } : { l: [0.4, -0.55, true], r: [0.4, -0.55, true] }, headTilt: spot ? -8 : 0, look: spot ? 1 : 0 });
      if (spot) sweat([B + 0.35, 1.65, -1.8], KW.nose);
    } else if (id === 8) { // the pitch... NO
      const no = t > KW.no - 0.1;
      person("adm", ADMIRAL, W + 0.1, -1.9, no ? "stern" : ex("neutral", "neutral"), { seed: 71, over: over(BRIT, braid, ...(no || t > KW.no - 0.5 ? [stampProp] : [])), overKey: no ? "st" : "s0", pose: no || t > KW.no - 0.5 ? { r: [1.2 - (no ? 0.5 : 0) * clamp01((t - KW.no + 0.1) / 0.1), 0.3] } : CROSSED, hop: hop(KW.no - 0.05, 0.05) });
      person("mon", MONTAGU, W - 0.45, -1.35, no ? "shock" : ex("grin", "smile"), { seed: 51, over: over(BRIT, folder), overKey: "fo", pose: { l: [0.9, 0.4] }, hop: no ? hop(KW.no, 0.12) : 0 });
      person("cho", CHOLM, W + 0.55, -1.55, no ? "nervous" : "smile", { seed: 52, mirror: true, pose: HOLD });
      if (no) { const u = clamp01((t - KW.no + 0.05) / 0.12); fxc.push({ key: "nostamp", cw: 512, ch: 256, draw: NO_STAMP, at: [W - 0.05, 0.92, -1.05], w: lerp(1.6, 0.8, smooth(u)), h: lerp(0.8, 0.4, smooth(u)) }); if (t - KW.no < 0.1) flash([W, 0.9, -1.0], 0.8); }
    } else if (id === 9) { // "A dead man fooling Hitler? Ridiculous." (laughing)
      const lol = t > KW.ridiculous - 0.15;
      person("adm", ADMIRAL, W, -1.55, lol ? (mouth() ? "laugh" : "grin") : ex("laugh", "smile"), { seed: 71, over: over(BRIT, braid), overKey: "br", pose: lol ? BELLY : { r: [1.5, -0.2] }, headTilt: lol ? Math.sin(t * 22) * 8 : 0, hop: lol ? Math.abs(Math.sin(t * 14)) * 0.02 : 0 });
      person("g1", GENERAL, W - 0.5, -2.3, lol ? "laugh" : "grin", { seed: 31, pose: BELLY, headTilt: Math.sin(t * 19) * 6 });
      person("g2", SAILOR(2), W + 0.5, -2.35, lol ? "laugh" : "grin", { seed: 34, mirror: true, pose: HIPS, over: BRIT, overKey: "b", headTilt: Math.sin(t * 17 + 1) * 6 });
    } else if (id === 10) { // they don't give up: building a whole fake life
      person("mon", MONTAGU, O - 0.3, -1.8, mouth() ? "grin" : "stern", { seed: 51, mode: "sit", y: 0.02, over: over(BRIT, pen), overKey: "pen", pose: { r: [0.6 + Math.abs(Math.sin(t * 14)) * 0.15, 0.35] }, headTilt: Math.sin(t * 6) * 4 });
      person("cho", CHOLM, O + 0.42, -1.95, "grin", { seed: 52, over: (p) => folder(p, "r"), overKey: "fr", pose: { r: [0.9, 0.4], l: [1.3, -0.2] } });
      paperFly([O, 1.1, -1.4], T0 + 0.2, 9);
    } else if (id === 17) { // a fisherman finds him on the beach at dawn
      deadMan("martin", B + 0.45, 0.02, -1.55, MARTIN, over(lifeJacket, (p) => briefcase(p, "r")), Math.PI / 2, 0.72);
      const seen = t > KW.finds - 0.1;
      person("fish", FISHER, B + 0.42, -2.15, seen ? "shock" : "neutral", { seed: 81, mirror: true, over: lantern, overKey: "ln", pose: seen ? { l: [0.4, -0.55, true], r: [1.5, -0.5] } : { l: [0.9, 0.4] }, hop: hop(KW.finds - 0.05, 0.14) });
    } else if (id === 18) { // opened with a rod, copied (camera flash), passed to the Germans
      const out = clamp01((t - KW.opened + 0.3) / 0.7), copied = t > KW.copied - 0.08, passed = t > KW.passed - 0.1;
      person("esp", OFFICIAL, CE - 0.2, -1.8, passed ? "grin" : "nervous", { seed: 91, over: passed ? (p) => envelopeProp(p, "r") : (p) => rodLetter(p, q(out, 10)), overKey: passed ? "env" : "rod" + q(out, 10), pose: passed ? { r: [1.45, -0.2] } : { r: [0.8, 0.2], l: [0.8, 0.3] } });
      person("ger", GERMAN(1), CE + 0.48, -2.05, copied ? "grin" : "stern", { seed: 92, mirror: true, over: over(GER, camProp), overKey: "cam", pose: { r: [0.5, -0.4, true] } });
      if (copied && t < KW.copied + 0.15) flash([CE + 0.5, 1.6, -1.95], 1.6);
      if (passed) person("ger2", GERMAN(2), CE - 0.6, -2.3, "smile", { seed: 93, over: over(GER, (p) => envelopeProp(p, "l")), overKey: "env", pose: { l: [1.3, -0.3] }, hop: hop(KW.passed, 0.06) });
    } else if (id === 20) { // the German HQ believes it
      const yes = t > KW.believes - 0.1;
      person("gen", GERMAN(0), CE + 0.0, -1.65, yes ? "smile" : "stern", { seed: 95, over: over(GER, (p) => envelopeProp(p, "r")), overKey: "ge", headTilt: yes ? Math.sin((t - KW.believes) * 14) * 9 : 0, pose: { r: [0.9, 0.3] } });
      person("ad1", GERMAN(1), CE - 0.5, -2.1, "stern", { seed: 96, pose: yes ? SALUTE : HOLD, over: GER, overKey: "e" });
      person("ad2", GERMAN(3), CE + 0.5, -2.15, "stern", { seed: 97, mirror: true, pose: yes ? SALUTE : CROSSED, over: GER, overKey: "e" });
    } else if (id === 21) { // tank commander in the lead hatch
      const z = -12 + (t - T0) * 5.5; if (z < 3) person("cmd", GERMAN(2), RO - 1.55, z - 0.25, "stern", { seed: 98, y: 1.0, over: over(GER, binoculars), overKey: "eb", scale: 0.9 });
    } else if (id === 22) { // the Allies storm Sicily
      for (let k = 0; k < 5; k++) { const t0 = T0 + 0.35 + k * 0.12, u = clamp01((t - t0) / 1.3); if (u <= 0) continue;
        person("tm" + k, TOMMY(k), SI + 30 - 0.6 + k * 0.3, lerp(-4.4, -1.0 - (k % 2) * 0.6 - k * 0.1, u), k === 2 ? "shock" : "stern", { seed: 101 + k, mode: "march", phase: (t * 2.4 + k * 0.3) % 1, over: helmetBrodie, overKey: "hb", pose: { r: [1.0, -0.2], l: [0.9, 0.3] } }); }
      boom([SI + 30 - 1.6, 0.3, -6.5], T0 + 0.25, 2.2); boom([SI + 31.5, 0.3, -7.5], T0 + 0.75, 2.6); boom([SI + 30.4, 0.3, -9.5], T0 + 1.15, 2.4);
    } else if (id === 23) { // still waiting in Greece
      person("g1", GSOLDIER(0), GR - 0.42, -1.6, t % 2.4 < 1.4 ? "dazed" : "neutral", { seed: 111, lean: -0.08, over: helmetGerman, overKey: "hg", pose: BELLY, headTilt: -10 + Math.sin(t * 2) * 4 });
      person("g2", GSOLDIER(1), GR + 0.45, -1.75, "dazed", { seed: 112, mirror: true, lean: 0.1, over: helmetGerman, overKey: "hg", blink: true, headTilt: 14 });
      person("g3", GERMAN(1), GR + 0.02, -2.5, "neutral", { seed: 113, over: over(GER, binoculars), overKey: "eb", pose: { l: [0.4, -0.55, true], r: [0.4, -0.55, true] } });
      for (let k = 0; k < 3; k++) { const u = ((t - T0) * 0.8 + k * 0.33) % 1; fxc.push({ key: "zzz", cw: 128, ch: 128, draw: ZZZ, at: [GR + 0.6 + u * 0.25, 1.7 + u * 0.5, -1.75], w: 0.1 + u * 0.08, h: 0.1 + u * 0.08 }); }
    } else if (id === 24) { // the telegram goes out
      person("mon", MONTAGU, O - 0.35, -1.8, mouth() ? "grin" : "smile", { seed: 51, mode: "sit", y: 0.02, over: BRIT, overKey: "b", pose: { l: [0.75 + Math.abs(Math.sin(t * 16)) * 0.1, 0.25] } });
      person("cho", CHOLM, O + 0.42, -1.95, "grin", { seed: 52, over: telegramProp, overKey: "tg", pose: { r: [1.3, -0.3] }, hop: hop(KW.churchill, 0.06) });
      sparkle([O + 0.4, 1.35, -1.85], 0.25, KW.churchill);
    } else if (id === 25) { // payoff: the admiral who laughed reads it... jaw drop; the two officers cheer
      const read = t > KW.mincemeat - 0.05, drop = t > KW.whole - 0.15;
      person("adm", ADMIRAL, W, -1.6, drop ? "shock" : read ? "nervous" : "stern", { seed: 71, over: over(BRIT, braid, telegramProp), overKey: "tgb", pose: { r: [1.2, -0.3] }, hop: hop(KW.whole - 0.1, 0.1) });
      person("mon", MONTAGU, W - 0.55, -2.15, read ? "laugh" : "grin", { seed: 51, over: BRIT, overKey: "b", pose: read ? HANDS_UP : HIPS, hop: read ? Math.abs(Math.sin(t * 9)) * 0.1 : 0 });
      person("cho", CHOLM, W + 0.55, -2.2, read ? "laugh" : "grin", { seed: 52, mirror: true, pose: read ? HANDS_UP : HIPS, hop: read ? Math.abs(Math.sin(t * 9 + 1)) * 0.1 : 0 });
      if (drop) { sweat([W + 0.25, 1.75, -1.55], KW.whole); sparkle([W - 0.55, 1.95, -2.1], 0.3, KW.whole); sparkle([W + 0.55, 1.95, -2.15], 0.3, KW.whole + 0.1); }
    }
    void heart; void inQuote; void lampOn;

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
    return focus;
  }
}

// "Her Last Wish Wasn't For Herself": photographed places (grounded 360 backdrops) + built sets (the hospital room hung
// with paper cranes, a Hiroshima street of wooden shops and cherry blossoms, the city from the sky, the bomb and the
// cloud, the ruins, the school track, the torii of cranes, the barber shop, the pay phone, the peace monument) and the
// bean-head cast standing on the ground with contact shadows.
import * as THREE from "three";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";
import { Pen, bodyFront, bodySide, Expr, Outfit, HANDS } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawHeart } from "../lamp/ltoon";
import { Assets } from "../germs/gassets";
import { shop, pole, wire, lanternString, torii, toro } from "../hachi/hjapan";
import { sakura, grassDisc, street, hospitalBed, debris, handset, tears } from "../wind/wparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, SHOT_BD, BD_CFG, Mood, ROOM, STREET, AERIAL, RUINS, TRACK, SHRINE, HALLWAY, BARBER, NIGHT, PARK, SEA, SZ, bombY, clamp01, lerp, smooth } from "./sstory";
import { hospitalRoom, corridor, barberRoom, tram, riverside } from "./sparts";
import { crane, craneString, craneHeap, miniCity, bomber, bombMesh, mushroom, barberPole, barberChair, mirrorWall, billsTex, payphone, medsTex, bowl, track, monument, hh, CRANE_COLS } from "./sparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; flip?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };

// ---- the cast ----
const SADAKO: Outfit = { jacket: "#f4f0e8", pants: "#f4f0e8", boots: "#f4f0e8", hat: "hair", hair: "#1c1410", dress: "#f4f0e8", skin: "#f2d0b0", buttons: "#e8b8c8", build: "kid" };
const SADAKO_RUN: Outfit = { jacket: "#ffffff", pants: "#1e2a4a", boots: "#f4f4f4", hat: "hair", hair: "#1c1410", skin: "#f2d0b0", buttons: "#1e2a4a", build: "kid" };
const SADAKO_KIMONO: Outfit = { jacket: "#f4a8c0", pants: "#f4a8c0", boots: "#f4f0e8", hat: "hair", hair: "#1c1410", dress: "#f4a8c0", skin: "#f2d0b0", build: "kid" };
const TODDLER: Outfit = { jacket: "#e87ab0", pants: "#e87ab0", boots: "#f4f0e8", hat: "hair", hair: "#1c1410", dress: "#e87ab0", skin: "#f5c9a0", build: "kid" };
const MOM: Outfit = { jacket: "#5a6a8a", pants: "#3a3a4a", boots: "#2a2020", hat: "hair", hair: "#1c1410", dress: "#5a6a8a", skin: "#f0c8a0", build: "adult" };
const DAD: Outfit = { jacket: "#f4f4f4", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", skin: "#e8bf9c", buttons: "#c8c8d0", build: "adult" };
const BRO: Outfit = { jacket: "#1c1c24", pants: "#1c1c24", boots: "#111", hat: "cap", cap: "#121218", skin: "#f0c8a0", buttons: "#d9b44a", build: "kid" };
const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"];
const KID = (i: number): Outfit => ({ jacket: ["#ffffff", "#f2c230", "#3a7ad8", "#e8443a", "#3fae6a"][i % 5], pants: "#1e2a4a", boots: "#f4f4f4", hat: i % 3 === 1 ? "cap" : "hair", cap: "#e2453c", hair: "#1c1410", dress: i % 2 ? "#1e2a4a" : undefined, skin: SK[i % 5], build: "kid" });
const TOWN = (i: number): Outfit => ({ jacket: ["#4a5a6a", "#7a4a3a", "#3a5a4a", "#6a5a8a", "#8a7a5a", "#2a3a5a"][i % 6], pants: ["#2a2a30", "#3a3a40", "#4a3e32"][i % 3], boots: "#1a1a1a",
  hat: i % 4 === 1 ? "cap" : "hair", cap: "#3a3028", hair: ["#1c1410", "#2a1c14", "#8a8a8a"][i % 3], skin: SK[i % 5], dress: i % 3 === 2 ? ["#d9a441", "#c25a7a", "#5a8fc2"][i % 3] : undefined, build: i % 5 === 4 ? "stout" : "adult" });
const BRONZE: Outfit = { jacket: "#7a5628", pants: "#6e4c22", boots: "#5a3e1c", hat: "hair", hair: "#5a3e1c", dress: "#7a5628", skin: "#a87c3e", build: "kid" };

// ---- painted fx ----
const TXT = (word: string, size = 150, col = "#ffffff", font = "Georgia, serif") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = size; g.font = `900 ${fs}px ${font}`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px ${font}`; } g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,16,12,0.9)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const PETAL = (col: string) => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "rgba(150,70,90,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 10); g.bezierCurveTo(52, 18, 50, 46, 32, 56); g.bezierCurveTo(14, 46, 12, 18, 32, 10); g.fill(); g.stroke(); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,226,160,A)"), FIRE = GLOW("rgba(255,140,50,A)"), MOONG = GLOW("rgba(190,210,255,A)");
const SMOKE = (p: Pen) => { const g = p.g; for (let k = 0; k < 14; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, "rgba(60,52,48,0.55)"); gr.addColorStop(1, "rgba(60,52,48,0)"); g.save(); g.translate(128 + (hh(k, 1) - 0.5) * 140, 128 + (hh(k, 2) - 0.5) * 140); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); g.restore(); } };
const FLAME = (ph: number) => (p: Pen) => { const g = p.g; for (let k = 0; k < 3; k++) { const s = 1 - k * 0.28; g.fillStyle = ["#ff6a1e", "#ffa030", "#fff0a0"][k]; g.beginPath(); g.moveTo(128 - 70 * s, 250);
  g.bezierCurveTo(128 - 90 * s, 150, 128 - 20 * s + Math.sin(ph * 6.28) * 14, 120 - 60 * s, 128 + Math.sin(ph * 6.28 + k) * 18, 20 + k * 40); g.bezierCurveTo(128 + 30 * s, 110, 128 + 95 * s, 150, 128 + 70 * s, 250); g.closePath(); g.fill(); } };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,10,0.5)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const CLOUD_SIL = (p: Pen) => { const g = p.g; g.fillStyle = "rgba(120,110,105,1)"; g.beginPath(); g.ellipse(256, 150, 200, 110, 0, 0, 7); g.fill(); for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(90 + k * 42, 150 + Math.sin(k) * 40, 60, 0, 7); g.fill(); }
  g.fillRect(226, 200, 60, 260); g.beginPath(); g.ellipse(256, 470, 120, 40, 0, 0, 7); g.fill(); };
const STAR = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.15, "rgba(255,250,230,0.9)"); gr.addColorStop(1, "rgba(200,220,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 4); g.lineTo(64, 124); g.moveTo(4, 64); g.lineTo(124, 64); g.stroke(); };
const RICE = (p: Pen) => { const g = p.g; g.fillStyle = "#f8f4e8"; g.strokeStyle = "#c8c0a8"; g.lineWidth = 4; g.beginPath(); g.ellipse(64, 64, 50, 24, 0.3, 0, 7); g.fill(); g.stroke(); };
/** a little paper crane drawn between the hands of a front card */
const handCrane = (col: string, s = 1) => (p: Pen) => { const g = p.g, x = (HANDS.l[0] + HANDS.r[0]) / 2, y = (HANDS.l[1] + HANDS.r[1]) / 2 - 22 * s; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = "#241726"; g.lineWidth = 4; g.lineJoin = "round";
  g.beginPath(); g.moveTo(-50, -6); g.lineTo(0, -40); g.lineTo(50, -6); g.lineTo(0, 10); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-8, 4); g.lineTo(-60, -30); g.lineTo(-52, -36); g.lineTo(-2, -4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(8, 4); g.lineTo(62, -24); g.lineTo(66, -16); g.lineTo(12, 8); g.fill(); g.stroke();
  g.fillStyle = "rgba(0,0,0,0.15)"; g.beginPath(); g.moveTo(0, -40); g.lineTo(50, -6); g.lineTo(0, 10); g.closePath(); g.fill(); g.restore(); };

export class SWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private bds: Record<string, THREE.Mesh> = {}; private catcher: THREE.Mesh;
  private strings: THREE.Group[] = []; private tableCranes: THREE.Object3D[] = [];
  private cityA!: THREE.Group; private cityB!: THREE.Group; private plane!: THREE.Group; private bomb!: THREE.Group; private cloud!: ReturnType<typeof mushroom>;
  private flock: THREE.Mesh[] = []; private gold!: THREE.Mesh; private pole!: ReturnType<typeof barberPole>; private winDay!: THREE.Mesh; private winNight!: THREE.Mesh;
  private props: Record<string, THREE.Object3D> = {};
  private v = new THREE.Vector3();

  constructor(A: Assets) {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#8a7a6a", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffd8a0", 0, 6, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    for (const [n, tx] of Object.entries(A.bd)) { const cfg = BD_CFG[n]; if (!cfg) continue; const m = new GroundedSkybox(tx, cfg.h, cfg.r, 96);
      const mm = m.material as THREE.MeshBasicMaterial; mm.depthWrite = true; m.layers.set(NOINK); m.visible = false; m.frustumCulled = false; R.add(m); this.bds[n] = m; }
    this.catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#2a1d3a", opacity: 0.4, depthWrite: false }));
    this.catcher.rotation.x = -Math.PI / 2; this.catcher.receiveShadow = true; this.catcher.renderOrder = 1; R.add(this.catcher);
    const add = <T extends THREE.Object3D>(o: T, p?: V3, ry = 0) => { if (p) o.position.set(...p); o.rotation.y = ry; o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); R.add(o); return o; };
    const at = (o: V3, x: number, z: number, y = 0): V3 => [o[0] + x, y, o[2] + z];

    // ---- the hospital room: bed, bedside table (medicine packets, cranes), window with blossoms, strings of cranes ----
    { const hr = hospitalRoom(); hr.position.set(ROOM[0], 0, 0); R.add(hr); add(hospitalBed(), at(ROOM, 0, -1.6));
      add(new THREE.Mesh(boxGeo(V(-0.22, 0, -0.22), V(0.22, 0.7, 0.22)), lam("sr_table", () => ({ color: "#c8b498" }))), at(ROOM, 0.74, -1.98));
      const meds = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshLambertMaterial({ map: medsTex(), transparent: true, alphaTest: 0.1 })); meds.rotation.x = -Math.PI / 2; meds.position.set(ROOM[0] + 0.7, 0.703, -1.95); R.add(meds);
      for (let k = 0; k < 9; k++) { const c = crane(k < 5 ? "#f8f4ea" : CRANE_COLS[k], 0.05); c.position.set(ROOM[0] + 0.62 + (k % 3) * 0.08, 0.72, -2.1 + Math.floor(k / 3) * 0.06); c.rotation.y = hh(k, 4) * 6; R.add(c); this.tableCranes.push(c); }
      const tiny = crane("#e8443a", 0.012); tiny.position.set(ROOM[0] + 0.735, 0.704, -1.98); tiny.rotation.y = 0.6; R.add(tiny);
      const tiny2 = crane("#3a8ad8", 0.01); tiny2.position.set(ROOM[0] + 0.755, 0.703, -1.965); tiny2.rotation.y = 2.1; R.add(tiny2);
      const rice = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), lam("sr_rice", () => ({ color: "#f8f4e8", emissive: "#3a3a30" }))); rice.scale.set(0.0035, 0.0018, 0.0018); rice.position.set(ROOM[0] + 0.722, 0.7025, -1.968); rice.rotation.y = 0.4; R.add(rice);
      const winT = (night: boolean) => ctex("sr_win" + night, 256, 320, (c) => { const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, night ? "#141c3a" : "#b8d0e8"); gr.addColorStop(1, night ? "#2a3460" : "#f4e8d8"); c.fillStyle = gr; c.fillRect(0, 0, 256, 320);
        if (night) { c.fillStyle = "#fff"; for (let k = 0; k < 60; k++) { c.globalAlpha = 0.4 + hh(k, 9) * 0.6; c.beginPath(); c.arc(hh(k, 1) * 256, hh(k, 2) * 200, 1 + hh(k, 3) * 1.8, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = "#f8f0d0"; c.beginPath(); c.arc(190, 70, 24, 0, 7); c.fill(); }
        c.fillStyle = night ? "#6a5a78" : "#f4b2c4"; for (let k = 0; k < 60; k++) { c.beginPath(); c.arc(20 + hh(k, 1) * 216, 200 + hh(k, 2) * 120, 10 + hh(k, 3) * 14, 0, 7); c.fill(); }
        c.strokeStyle = "#f4f4f4"; c.lineWidth = 14; c.strokeRect(0, 0, 256, 320); c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 320); c.moveTo(0, 160); c.lineTo(256, 160); c.stroke(); });
      for (const night of [false, true]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ map: winT(night) })); w.position.set(ROOM[0] - 0.9, 1.55, -3.04); w.layers.set(NOINK); R.add(w); if (night) this.winNight = w; else this.winDay = w; }
      for (let k = 0; k < 72; k++) { const s = craneString(10, k * 3, 0.085); const ix = k % 12, iz = Math.floor(k / 12);
        s.position.set(ROOM[0] - 1.35 + ix * 0.245 + (iz % 2) * 0.1, 2.78, -2.9 + iz * 0.42); s.rotation.y = hh(k, 2) * 6; R.add(s); this.strings.push(s); } }
    // ---- a Hiroshima river street: wooden shops on one side, the river + railing + cherry trees on the other, a streetcar ----
    { const S0 = STREET[0];
      for (let k = 0; k < 12; k++) add(shop(k + 2, 2.4, false), [S0 - 2.6, 0, -0.4 - k * 2.6], Math.PI / 2);
      const rv = riverside(); rv.position.set(S0, 0, 0); R.add(rv);
      for (let k = 0; k < 5; k++) add(sakura(70 + k, 0.95), [S0 + 2.25, 0, -1.5 - k * 4.6]);
      const pts: THREE.Vector3[] = []; for (let k = 0; k < 6; k++) { add(pole(), [S0 + 2.0, 0, -0.5 - k * 5.2], Math.PI / 2); pts.push(new THREE.Vector3(S0 + 1.0, 5.3, -0.5 - k * 5.2)); }
      for (let k = 0; k < pts.length - 1; k++) R.add(wire(pts[k], pts[k + 1], 0.12));
      const st = street(46, 5.2); st.position.set(S0 + 0.1, 0, 0); R.add(st);
      const rail = lam("ss_rail", () => ({ color: "#3a3a3e" })); for (const x of [0.5, 1.5]) R.add(new THREE.Mesh(boxGeo(V(S0 + x - 0.03, 0, -40), V(S0 + x + 0.03, 0.03, 6)), rail));
      this.props.tram = add(tram(), [S0 + 1.0, 0, -30]);
      const bp = barberPole(); add(bp.g, [S0 - 1.45, 1.2, -3.5]); }
    // ---- the city from the sky (before + after), the bomber, the bomb, the cloud ----
    { this.cityA = miniCity(1, false); this.cityB = miniCity(1, true); for (const c of [this.cityA, this.cityB]) { c.position.set(AERIAL[0], 0, 0); R.add(c); }
      this.plane = bomber(); this.plane.scale.setScalar(0.5); R.add(this.plane); this.bomb = bombMesh(); this.bomb.scale.setScalar(0.5); R.add(this.bomb);
      this.cloud = mushroom(); this.cloud.g.position.set(AERIAL[0], 0, 0); this.cloud.g.scale.setScalar(2.0); R.add(this.cloud.g); }
    // ---- the ruins ----
    { const R0 = RUINS[0]; const st = street(40, 14, true); st.position.set(R0, 0, 0); R.add(st);
      add(debris(5, 40, 4), [R0, 0, -2.4]); add(debris(9, 26, 3), [R0 + 2.5, 0, -5]); add(debris(13, 26, 3), [R0 - 3, 0, -4.5]);
      const w1 = shop(0, 2.4, false); add(w1, [R0 - 3.2, -0.5, -4.8], 0.6); w1.rotation.z = 0.45;
      const w2 = shop(4, 2.4, false); add(w2, [R0 + 3.4, -0.8, -6.2], -0.9); w2.rotation.z = -0.6;
      for (const [x, z, r] of [[1.6, -3.6, 0.55], [-2.2, -6, -0.4]] as [number, number, number][]) { const pl = pole(); add(pl, [R0 + x, 0, z]); pl.rotation.z = r; } }
    // ---- the school track ----
    { const T0 = TRACK[0]; const tr = track(); tr.position.set(T0, 0.006, -0.6); R.add(tr); const gd = grassDisc(12); gd.position.set(T0, 0.004, -1); R.add(gd);
      add(sakura(41, 1.0), [T0 - 3.2, 0, -4.2]); add(sakura(43, 1.1), [T0 + 1.5, 0, -5.0]); add(sakura(47, 0.9), [T0 + 4.8, 0, -3.6]); }
    // ---- the torii of cranes (sunset) ----
    { const S0 = SHRINE[0]; const tg = torii(); add(tg, [S0, 0, -3]); const gd = grassDisc(8); gd.position.set(S0, 0.005, -1.5); R.add(gd);
      for (const [x, z] of [[1.5, -1.6], [-1.5, -1.6]]) add(toro(false), [S0 + x, 0, z]);
      add(sakura(51, 1.0), [S0 - 3.2, 0, -3.6]); add(sakura(53, 1.0), [S0 + 3.2, 0, -3.8]);
      for (let k = 0; k < 16; k++) { const s = craneString(12, k * 7 + 3, 0.09); s.position.set(S0 - 1.55 + k * 0.205, 3.35, -3); R.add(s); }
      for (let k = 0; k < 70; k++) { const c = crane(CRANE_COLS[k % CRANE_COLS.length], 0.3 + hh(k, 5) * 0.15); R.add(c); this.flock.push(c); }
      { const gd = grassDisc(6); gd.position.set(SEA[0], 0.02, -1); R.add(gd); add(sakura(81, 1.0), [SEA[0] - 2.6, 0, -3.2]); add(sakura(83, 0.9), [SEA[0] + 2.8, 0, -3.6]); }
      this.gold = crane("#e8b830", 0.4); this.gold.material = new THREE.MeshPhongMaterial({ color: "#f2c040", emissive: "#6a4a00", shininess: 90, specular: "#fff0b0", side: THREE.DoubleSide }); R.add(this.gold); }
    // ---- the corridor + pink pay phone ----
    { const cr = corridor(); cr.position.set(HALLWAY[0], 0, 0); R.add(cr); add(payphone(), at(HALLWAY, -0.85, -1.6)); }
    // ---- the barber shop ----
    { const B0 = BARBER[0]; const br = barberRoom(); br.position.set(B0, 0, 0); R.add(br); add(mirrorWall(), [B0, 0, -2.3]); add(barberChair(), [B0 + 0.6, 0, -1.6], 0.3);
      add(new THREE.Mesh(boxGeo(V(-0.6, 0, -0.35), V(0.6, 0.85, 0.35)), lam("sb_counter", () => ({ color: "#6a4a2e" }))), [B0 - 0.55, 0, -1.25]);
      const bills = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshLambertMaterial({ map: billsTex() })); bills.rotation.x = -Math.PI / 2; bills.position.set(B0 - 0.55, 0.853, -1.2); R.add(bills);
      this.pole = barberPole(); add(this.pole.g, [B0 + 1.5, 0.9, -2.1]);
      const lampS = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffd890" })); lampS.position.set(B0 - 0.9, 1.9, -1.2); R.add(lampS); }
    // ---- under the stars ----
    { const gd = grassDisc(8); gd.position.set(NIGHT[0], 0.005, -1); R.add(gd); }
    // ---- the Children's Peace Monument ----
    { const P0 = PARK[0]; add(monument(), [P0, 0, 0]); const gd = grassDisc(9); gd.position.set(P0, 0.004, 1); R.add(gd);
      add(craneHeap(220, 1.2, 0.5, 3), [P0 + 1.6, 0.25, 1.2]); add(craneHeap(220, 1.2, 0.5, 7), [P0 - 1.7, 0.25, 1.0]); add(craneHeap(160, 0.9, 0.4, 11), [P0 + 0.2, 0.25, 1.9]);
      add(sakura(61, 1.1), [P0 - 4.2, 0, -1.5]); add(sakura(63, 1.0), [P0 + 4.4, 0, -1.0]); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    cam.position.set(c.pos[0] + sh, c.pos[1] + sh * 0.6, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
    cam.fov = c.fov; cam.near = id === 14 ? 0.005 : 0.03; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    const loopEnd = false;
    const [bn0, u0, tint0, mood0] = loopEnd ? SHOT_BD[1] : id === 20 && t >= KW.debt2 - 0.25 ? SHOT_BD[18] : SHOT_BD[id];
    const bn = bn0, tint = id === 20 && t >= KW.debt2 - 0.25 ? "#c8a888" : tint0, mood = mood0;
    const flashK = id === 6 ? clamp01((t - KW.hiroshima) / 0.08) : 0;
    { const c0 = camAt(loopEnd ? f : id === 20 && t >= KW.debt2 - 0.25 ? f : id === 28 || id === 20 || id === 9 ? s.a + 3 : Math.round((s.a + s.b) / 2)), ang = Math.atan2(c0.look[2] - c0.pos[2], c0.look[0] - c0.pos[0]);
      for (const [n, m] of Object.entries(this.bds)) { m.visible = n === bn; if (!m.visible) continue;
        m.position.set(c0.pos[0], BD_CFG[n].h, c0.pos[2]); m.rotation.y = 2 * Math.PI * (1 - u0) - Math.PI - ang;
        const col = (m.material as THREE.MeshBasicMaterial).color; col.set(tint);
        if (id === 16) col.multiplyScalar(1 - 0.25 * smooth((t - KW.cried) / 1.5)); }
      this.catcher.position.set(c0.pos[0], 0.003, c0.pos[2]); this.catcher.visible = bn !== ""; }
    const MD: Record<Mood, { sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3 }> = {
      day: { sun: "#fff2e0", sunI: 2.2, hemi: 0.6, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.44, 1.32], shade: [0.5, 0.48, 0.62], ch: [1, 1, 1] },
      warm: { sun: "#ffd8a0", sunI: 2.0, hemi: 0.65, dir: [-0.5, 0.6, 0.5], lit: [1.6, 1.42, 1.15], shade: [0.56, 0.48, 0.52], ch: [1.06, 0.98, 0.9] },
      soft: { sun: "#fff0e0", sunI: 1.5, hemi: 0.7, dir: [-0.6, 0.6, 0.4], lit: [1.45, 1.38, 1.3], shade: [0.55, 0.52, 0.6], ch: [1.02, 0.99, 0.97] },
      sepia: { sun: "#ffe0b0", sunI: 2.0, hemi: 0.55, dir: [-0.5, 0.6, 0.5], lit: [1.5, 1.32, 1.05], shade: [0.5, 0.42, 0.4], ch: [1.05, 0.95, 0.82] },
      sky: { sun: "#fff4e0", sunI: 2.4, hemi: 0.7, dir: [-0.4, 0.8, 0.4], lit: [1.5, 1.45, 1.35], shade: [0.55, 0.55, 0.65], ch: [1, 1, 1] },
      fire: { sun: "#ff9050", sunI: 1.6, hemi: 0.45, dir: [0.3, 0.4, 0.6], lit: [1.5, 0.95, 0.65], shade: [0.35, 0.24, 0.26], ch: [1.0, 0.78, 0.65] },
      gold: { sun: "#ffc080", sunI: 2.3, hemi: 0.6, dir: [-0.3, 0.35, -0.8], lit: [1.75, 1.4, 1.05], shade: [0.55, 0.45, 0.56], ch: [1.08, 0.95, 0.84] },
      indoor: { sun: "#ffe4c0", sunI: 1.5, hemi: 0.6, dir: [-0.4, 0.8, 0.5], lit: [1.5, 1.38, 1.2], shade: [0.5, 0.45, 0.52], ch: [1.02, 0.97, 0.92] },
      dim: { sun: "#ffc890", sunI: 1.0, hemi: 0.4, dir: [0.6, 0.5, 0.4], lit: [1.15, 0.98, 0.82], shade: [0.34, 0.3, 0.38], ch: [0.86, 0.8, 0.76] },
      night: { sun: "#8a9ad8", sunI: 0.6, hemi: 0.35, dir: [0.3, 0.7, 0.4], lit: [0.8, 0.85, 1.1], shade: [0.2, 0.22, 0.36], ch: [0.72, 0.74, 0.92] },
      moon: { sun: "#a8b8f0", sunI: 0.9, hemi: 0.4, dir: [-0.7, 0.5, 0.2], lit: [0.95, 1.0, 1.25], shade: [0.26, 0.28, 0.42], ch: [0.8, 0.82, 0.98] },
    };
    const m0 = MD[mood], dim = id === 6 ? 1 + 2.5 * flashK * (1 - clamp01((t - KW.hiroshima - 0.1) / 0.5)) : 1;
    const sunDir = (id === 28 && t >= KW.girl - 0.12 ? V(-0.4, 0.75, 0.55) : V(...m0.dir)).normalize();
    this.hemi.intensity = m0.hemi * dim; this.hemi.color.set(m0.sun); this.hemi.groundColor.set("#6a6070");
    this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI * dim; this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const scam = this.sun.shadow.camera; const big = id === 5 || id === 6; scam.left = big ? -30 : -8; scam.right = big ? 30 : 8; scam.top = big ? 30 : 8; scam.bottom = big ? -30 : -8; scam.near = 1; scam.far = 160; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(m0.lit[0] * dim, m0.lit[1] * dim, m0.lit[2] * dim); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.03, 0.03, 0.05);
    TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = id === 4 ? 0.6 : id === 7 ? 0.8 : 1.05;
    CHAR.uCharTint.value.set(m0.ch[0], m0.ch[1], m0.ch[2]); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = id === 18 || (id === 20 && t >= KW.debt2 - 0.25) ? 4 : id === 7 ? 5 : id === 21 ? 1.2 : 0;
    if (this.lamp.intensity > 0) { if (id === 7) this.lamp.position.set(RUINS[0] - 1.5, 1.0, -2.5); else if (id === 21) this.lamp.position.set(ROOM[0] - 0.9, 1.6, -2.4); else this.lamp.position.set(BARBER[0] - 0.9, 1.8, -1.0); this.lamp.color.set(id === 7 ? "#ff7a30" : id === 21 ? "#a8b8f0" : "#ffc880"); }
    // painted sky for the aerial shots (and the colour after the blast)
    if (id === 5 || id === 6) { const after = id === 6 ? clamp01((t - KW.hiroshima - 0.2) / 0.9) : 0; const sky = new THREE.Color("#8ab8e0").lerp(new THREE.Color("#b8907a"), after);
      scene.background = sky; scene.fog = new THREE.Fog(sky, 25, 75); } else { scene.background = new THREE.Color("#101018"); scene.fog = id === 7 ? new THREE.Fog("#6a4a3a", 6, 40) : null; }
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    // ---- helpers ----
    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}`;
      const draw = (p: Pen) => { if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.0 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose }); if (!opt.side) opt.over?.(p); };
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.01, z + 0.02], w: 0.75 * (opt.scale ?? 1), h: 0.3 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const heart = (p: V3, t0: number, size = 0.2) => { const u = t - t0; if (u < 0) return; const k = (u % 2.4) / 2.4; fxc.push({ key: "heart", cw: 512, ch: 512, draw: drawHeart, at: [p[0] + Math.sin(u * 2) * 0.05, p[1] + k * 0.5, p[2]], w: size * (1 - k * 0.3), h: size * (1 - k * 0.3), soft: true, op: 1 - k }); };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffffff", hold = 2, font?: string) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col, font), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const petals = (cx: number, cz: number, n = 22, col3 = ["#f7c6d4", "#f4b2c4", "#ffe6ee"], spread = 3.6, fall = 0.22) => { for (let k = 0; k < n; k++) { const u = (t * fall + hh(k, 3)) % 1, col = col3[k % 3];
      fxc.push({ key: "pet" + col, cw: 64, ch: 64, draw: PETAL(col), at: [cx - spread / 2 + hh(k, 1) * spread + Math.sin(u * 7 + k) * 0.3 + u * 0.8, 3.0 - u * 3.0, cz - hh(k, 2) * 2.4 + 0.6], w: 0.07, h: 0.07, rot: u * 9 + k }); } };
    const fold = (col: string) => handCrane(col, 0.8);
    const FOLD: Pz = { l: [-0.15, 0.62, true], r: [-0.15, 0.62, true] };
    const bed = (name: string, expr: Expr, o: PO = { seed: 3 }) => person(name, SADAKO, ROOM[0], SZ, expr, { mode: "sit", y: 0.58, headTilt: -2, ...o });

    // ---- per-shot set state ----
    const nStrings = { 1: 72, 2: 72, 12: 2, 13: 8, 14: 8, 15: 18, 16: 22, 19: 72, 20: 72, 21: 60, 23: 72, 24: 72, 25: 72, 26: 72, 28: 72 } as Record<number, number>;
    const ns = loopEnd ? 72 : nStrings[id] ?? 0;
    this.strings.forEach((st, k) => { st.visible = k < ns; st.rotation.z = Math.sin(t * 0.8 + k) * 0.03; });
    this.winDay.visible = id !== 21; this.winNight.visible = id === 21;
    for (const c2 of [this.cityA, this.cityB]) c2.visible = id === 5 || id === 6;
    if (id === 6) { this.cityA.visible = t < KW.hiroshima + 0.12; this.cityB.visible = !this.cityA.visible; }
    this.plane.visible = id === 5; this.bomb.visible = id === 5 || (id === 6 && t < KW.hiroshima); this.cloud.g.visible = id === 6 && t >= KW.hiroshima;
    this.flock.forEach((cr) => { cr.visible = false; cr.scale.setScalar(0.3); }); this.gold.visible = false;
    this.pole.tex.offset.y = -t * 0.3;

    const tr = this.props.tram as THREE.Object3D; tr.visible = id === 3 || id === 4; tr.position.z = id === 3 ? lerp(-34, -11, clamp01((t - T0) / (SCENES[3] - T0))) : -24;
    const P = ROOM[0];
    // ================= the shots =================
    if (id === 1 || loopEnd) { // HOOK / LOOP: folding a crane in the hospital bed
      bed("sd", "sad", { seed: 3, pose: FOLD, over: fold("#e8443a"), overKey: "f", headTilt: -6 });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [P - 0.9, 1.6, -2.85], w: 1.8, h: 1.8, soft: true, op: 0.6 });
    } else if (id === 2) { // her last wish wasn't for herself
      bed("sd", t > KW.herself - 0.3 ? "cry" : "sad", { seed: 3, pose: FOLD, over: (p) => { fold("#f2c230")(p); if (t > KW.herself - 0.2) tears(p, (t * 0.8) % 1); }, overKey: "f" + (t > KW.herself - 0.2 ? q((t * 0.8) % 1, 8) : ""), headTilt: -3 });
    } else if (id === 3) { // her name was Sadako Sasaki (running down a blossoming street)
      const u = clamp01((t - T0) / (SCENES[3] - T0));
      person("sdrun", SADAKO_RUN, STREET[0] + 0.2, lerp(-6, -1.6, u), "grin", { seed: 4, mode: "march", phase: (t * 2.2) % 1, pose: { l: [0.9, -0.2], r: [0.9, -0.2] } });
      for (let k = 0; k < 4; k++) person("tw" + k, TOWN(k), STREET[0] + (k % 2 ? 1.2 : -1.3), -3 - k * 2, "smile", { seed: 200 + k, side: true, mode: "march", mirror: k % 2 === 1, phase: (t * 1.2 + k * 0.3) % 1 });
      petals(STREET[0], -1.4, 30); text("SADAKO", [STREET[0] + 0.15, 2.05, -1.6], KW.sadako - 0.1, 1.1, "#ffe8c0", 2.5);
    } else if (id === 4) { // when she was two (1945)
      person("mom", MOM, STREET[0] + 0.25, -1.5, "smile", { seed: 5, pose: { l: [-0.5, 0.75, true] }, mirror: true });
      person("tod", TODDLER, STREET[0] - 0.22, -1.35, "grin", { seed: 6, scale: 0.62, pose: { r: [0.6, -0.4] }, hop: Math.abs(Math.sin(t * 5)) * 0.03 });
      text("1945", [STREET[0], 2.2, -2.6], T0 + 0.05, 1.2, "#ffe8c0", 2.0); petals(STREET[0], -1.2, 14);
    } else if (id === 5) { // the bomb falls through the sky
      this.plane.position.set(AERIAL[0] + lerp(-4, 14, (t - T0) / 1.5), 23, -1.5); this.plane.rotation.set(0, 0, 0);
      const y = bombY(t); this.bomb.position.set(AERIAL[0] + Math.sin(t * 3) * 0.05, y, 0); this.bomb.rotation.set(0, t * 0.6, Math.PI + Math.sin(t * 4) * 0.08);
    } else if (id === 6) { // on Hiroshima: the flash, the fireball, the mushroom cloud
      if (t < KW.hiroshima) { const y = bombY(t); this.bomb.position.set(AERIAL[0], y, 0); this.bomb.rotation.set(0, t, Math.PI); }
      else { const k = clamp01((t - KW.hiroshima) / 1.15); this.cloud.set(k, t);
        // the whole city burning: fires and smoke everywhere under the cloud
        const fk = smooth((t - KW.hiroshima - 0.25) / 0.6);
        for (let n = 0; n < 40; n++) { const a = hh(n, 1) * 6.28, d = 3 + Math.sqrt(hh(n, 2)) * 20, x = AERIAL[0] + Math.cos(a) * d, z = Math.sin(a) * d;
          fxc.push({ key: "fireglow", cw: 256, ch: 256, draw: FIRE, at: [x, 0.4, z], w: 2.2 + hh(n, 3) * 2, h: 1.6 + hh(n, 3) * 1.5, soft: true, op: fk * (0.6 + 0.3 * Math.sin(t * 8 + n)) });
          if (n % 3 === 0) { const u2 = ((t * 0.3 + hh(n, 4)) % 1); fxc.push({ key: "smoke", cw: 256, ch: 256, draw: SMOKE, at: [x, 0.8 + u2 * 4, z], w: 4, h: 4, soft: true, op: fk * 0.7 * (1 - u2) }); } } }
    } else if (id === 7) { // she survived: her mother carries her through the burning ruins
      const u = clamp01((t - T0) / 1.5);
      person("mom", MOM, RUINS[0] + lerp(0.6, -0.1, u), lerp(-2.4, -1.4, u), "cry", { seed: 5, mode: "march", phase: (t * 1.1) % 1, pose: { l: [0.1, 0.45, true], r: [0.1, 0.45, true] } });
      person("tod", TODDLER, RUINS[0] + lerp(0.6, -0.1, u) + 0.02, lerp(-2.4, -1.4, u) + 0.05, "cry", { seed: 6, scale: 0.5, y: 0.62 });
      for (let k = 0; k < 7; k++) { const x = RUINS[0] - 4 + hh(k, 1) * 8, z = -3 - hh(k, 2) * 5; fxc.push({ key: "fl" + q((t * 2 + k * 0.3) % 1, 6), cw: 256, ch: 256, draw: FLAME((t * 2 + k * 0.3) % 1), at: [x, 0.5 + hh(k, 3) * 0.4, z], w: 1 + hh(k, 4), h: 1 + hh(k, 4), yaw: true });
        fxc.push({ key: "fireglow", cw: 256, ch: 256, draw: FIRE, at: [x, 0.8, z + 0.1], w: 3, h: 3, soft: true, op: 0.55 + 0.2 * Math.sin(t * 9 + k) }); }
      for (let k = 0; k < 5; k++) { const u2 = ((t * 0.15 + k / 5) % 1); fxc.push({ key: "smoke", cw: 256, ch: 256, draw: SMOKE, at: [RUINS[0] - 3 + k * 1.5, 1.5 + u2 * 4, -6 - k], w: 4, h: 4, soft: true, op: 0.6 * (1 - u2) }); }
      petals(RUINS[0], -1.2, 26, ["#5a5450", "#7a7068", "#3a3430"], 4, 0.15);
    } else if (id === 8) { // ten years later: the race
      for (let k = 0; k < 4; k++) { const x = TRACK[0] - 1.6 + (t - T0) * (1.4 - k * 0.12); person("rn" + k, k === 0 ? SADAKO_RUN : KID(k), x - k * 0.55, -0.2 - k * 0.55, k === 0 ? "grin" : "smile", { seed: 10 + k, side: true, mode: "march", phase: (t * 2.6 + k * 0.25) % 1 }); }
      text("1955", [TRACK[0], 2.4, -2.2], T0 + 0.05, 1.3, "#ffe8c0", 1.4); petals(TRACK[0], -1.2, 20);
    } else if (id === 9) { // she got leukemia... from the bomb
      const fall = smooth((t - (KW.leukemia - 0.3)) / 0.6), run = 1 - fall;
      person("sdrun", SADAKO_RUN, TRACK[0] + 0.1, -0.25 + fall * 0.1, fall > 0.3 ? "dazed" : "nervous", { seed: 10, side: fall < 0.3, mode: fall < 0.3 ? "march" : "stand", phase: (t * 2.4) % 1, roll: fall * 1.45, y: fall * 0.05 });
      if (t > KW.leukemia + 0.3) for (let k = 0; k < 3; k++) { const u = smooth((t - KW.leukemia - 0.3 - k * 0.15) / 0.8); person("fr" + k, KID(k + 1), TRACK[0] + lerp(-2.5 + k * 0.4, -0.6 + k * 0.55, u), -0.6 - (k % 2) * 0.3, "shock", { seed: 20 + k, mode: u < 1 ? "march" : "stand", side: u < 1, phase: (t * 2.4 + k * 0.3) % 1 }); }
      const cs = smooth((t - (KW.bomb2 - 0.4)) / 0.9); if (cs > 0) fxc.push({ key: "cloudsil", cw: 512, ch: 512, draw: CLOUD_SIL, at: [TRACK[0], 7.5, -32], w: 18, h: 18, soft: true, op: 0.42 * cs });
    } else if (id === 10) { // there's an old legend in Japan
      petals(SHRINE[0], -1.5, 30); fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [SHRINE[0], 2.6, -6], w: 7, h: 7, soft: true, op: 0.5 });
    } else if (id === 11) { // fold a thousand cranes... one wish: the flock rises around the torii
      const u = clamp01((t - T0) / (SCENES[11] - T0));
      this.flock.forEach((cr, k) => { const a = hh(k, 1) * 6.28 + t * (0.25 + hh(k, 2) * 0.2), r = 1.5 + hh(k, 3) * 3.5, y = 0.6 + ((hh(k, 4) * 6 + (t - T0) * (0.6 + hh(k, 5) * 0.5)) % 7);
        cr.visible = hh(k, 6) < 0.3 + u; cr.position.set(SHRINE[0] + Math.cos(a) * r, y, -3 + Math.sin(a) * r * 0.6); cr.rotation.set(Math.sin(t * 3 + k) * 0.2, -a + Math.PI / 2, Math.sin(t * 5 + k) * 0.25); });
      const g = smooth((t - (KW.one - 0.3)) / 0.8); if (g > 0) { this.gold.visible = true; this.gold.position.set(SHRINE[0], 2.4 + g * 1.6, -1.2 + Math.sin(t) * 0.1); this.gold.rotation.set(0, t * 0.8, 0.15); this.gold.scale.setScalar(0.4 + 0.25 * g);
        fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [SHRINE[0], 2.4 + g * 1.6, -1.1], w: 2.6, h: 2.6, soft: true, op: g }); sparkle([SHRINE[0] + 0.5, 4.8, -2.8], 0.5, KW.wish2); sparkle([SHRINE[0] - 0.6, 4.2, -2.8], 0.4, KW.wish2 + 0.3); }
    } else if (id === 12) { // she started folding
      bed("sd", t > KW.folding - 0.4 ? "smile" : "neutral", { seed: 3, pose: FOLD, over: fold("#e8443a"), overKey: "f" });
    } else if (id === 13) { // medicine wrappers
      bed("sd", "neutral", { seed: 3, pose: FOLD, over: fold("#f8f4ea"), overKey: "fw" });
    } else if (id === 14) { // as small as a grain of rice
      sparkle([P + 0.74, 0.73, -1.97], 0.012, KW.rice - 0.1);
    } else if (id === 15) { // she never once said it hurts (smiling for her parents)
      const away = t > KW.worry - 0.15;
      bed("sd", away ? "sad" : "relief", { seed: 3, pose: away ? FOLD : { r: [0.9, -0.5] }, over: away ? fold("#3a8ad8") : undefined, overKey: away ? "f" : "" });
      const turn = smooth((t - (KW.worry - 0.1)) / 1.2);
      person("mom", MOM, P - 0.6 - turn * 0.6, -1.6 + turn * 0.4, away ? "smile" : "relief", { seed: 5, side: turn > 0.05, mode: turn > 0.05 && turn < 1 ? "march" : "stand", mirror: true, phase: (t * 1.1) % 1 });
      person("dad", DAD, P - 1.05 - turn * 0.6, -1.95 + turn * 0.4, "smile", { seed: 7, side: turn > 0.05, mode: turn > 0.05 && turn < 1 ? "march" : "stand", mirror: true, phase: (t * 1.1 + 0.4) % 1 });
    } else if (id === 16) { // she only cried once, when her mom had to leave
      const cry = t > KW.leave - 0.5;
      bed("sd", cry ? "cry" : "sad", { seed: 3, over: (p) => { if (cry) tears(p, (t * 0.9) % 1); }, overKey: cry ? "t" + q((t * 0.9) % 1, 8) : "", pose: cry ? { l: [0.2, -0.15], r: [0.2, -0.15] } : undefined });
      const go = smooth((t - KW.leave + 0.6) / 1.6);
      person("mom", MOM, P - 1.0 - go * 1.0, -1.1 - go * 0.2, "sad", { seed: 5, pose: go < 0.1 ? { l: [1.2, -0.6] } : undefined, side: go > 0.1, mode: go > 0.1 ? "march" : "stand", mirror: true, phase: (t * 1.0) % 1 });
    } else if (id === 17) { // she called home: "don't bring any more money"
      const brave = t > KW.money - 0.2;
      person("sd", SADAKO, HALLWAY[0] + 0.05, -1.25, brave ? "smile" : ((t * 6) % 1 < 0.5 ? "sad" : "nervous"), { seed: 3, over: handset, overKey: "h", pose: { r: [0.5, -0.3] } });
    } else if (id === 18) { // the treatment put her dad in debt
      person("dad", DAD, BARBER[0] - 0.55, -1.75, "cry", { seed: 7, pose: { l: [0.2, -0.75, true], r: [0.6, 0.3] }, over: (p) => tears(p, (t * 0.7) % 1), overKey: "t" + q((t * 0.7) % 1, 8), headTilt: -4 });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [BARBER[0] - 0.9, 1.9, -1.15], w: 1.6, h: 1.6, soft: true, op: 0.7 });
    } else if (id === 19) { // a thousand cranes... she didn't wish to live
      const wish = t > KW.live - 0.5;
      bed("sd", wish ? "smile_closed" : "sad", { seed: 3, pose: wish ? { l: [-0.3, 0.35, true], r: [-0.3, 0.35, true] } : FOLD, over: fold("#f2c230"), overKey: "f" + (wish ? "w" : ""), blink: wish ? true : undefined });
      text("1,000", [P + 0.05, 1.6, SZ + 0.45], KW.thousand2 - 0.15, 0.42, "#ffe8c0", 2.2);
    } else if (id === 20 && t < KW.debt2 - 0.25) { // the golden crane lifts off from her hands
      bed("sd", "smile_closed", { seed: 3, pose: { l: [-0.2, -0.1, true], r: [-0.2, -0.1, true] }, blink: true });
      const u = smooth((t - KW.wished) / 1.2); this.gold.visible = true; this.gold.scale.setScalar(0.07); this.gold.position.set(P + u * 0.4, 1.35 + u * 0.8, SZ + 0.15 + u * 0.2); this.gold.rotation.set(0, t * 2, 0.2);
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [P + u * 0.4, 1.35 + u * 0.8, SZ + 0.2 + u * 0.2], w: 0.7, h: 0.7, soft: true, op: 0.9 }); sparkle([P + 0.2, 1.7, SZ + 0.3], 0.15, KW.wished + 0.3);
    } else if (id === 20) { // ...and lands by her father: he looks up and smiles
      const u = smooth((t - (KW.debt2 - 0.25)) / 1.0); this.gold.visible = true; this.gold.scale.setScalar(0.08); this.gold.position.set(BARBER[0] - 1.4 + u * 1.1, 1.9 - u * 0.25, -1.3); this.gold.rotation.set(0, Math.PI / 2 + Math.sin(t * 6) * 0.2, 0.15);
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [BARBER[0] - 1.4 + u * 1.1, 1.9 - u * 0.25, -1.25], w: 0.9, h: 0.9, soft: true, op: 0.9 });
      person("dad", DAD, BARBER[0] - 0.55, -1.75, t > KW.away - 0.3 ? "smile_closed" : "sad", { seed: 7, over: (p) => tears(p, 0.2), overKey: "t", look: -1, headTilt: 3 });
      sparkle([BARBER[0] - 0.4, 1.9, -1.3], 0.2, KW.away);
    } else if (id === 21) { // one day she asked her big brother (night)
      bed("sd", "sad", { seed: 3, headTilt: 4, look: 1 });
      person("bro", BRO, P + 0.75, -1.65, "sad", { seed: 8, mirror: true, headTilt: -4 });
      fxc.push({ key: "moong", cw: 256, ch: 256, draw: MOONG, at: [P - 0.9, 1.6, -2.85], w: 1.8, h: 1.8, soft: true, op: 0.6 });
    } else if (id === 22) { // "we all become stars after we die, don't we?"
      for (let k = 0; k < 40; k++) { const tw = 0.5 + 0.5 * Math.sin(t * (2 + hh(k, 4) * 3) + k); fxc.push({ key: "star", cw: 128, ch: 128, draw: STAR, at: [NIGHT[0] - 8 + hh(k, 1) * 16, 3 + hh(k, 2) * 9, -10 - hh(k, 3) * 6], w: 0.25 + tw * 0.25, h: 0.25 + tw * 0.25, soft: true, op: 0.4 + 0.6 * tw }); }
      const b = smooth((t - (KW.stars - 0.2)) / 1.0); fxc.push({ key: "star", cw: 128, ch: 128, draw: STAR, at: [NIGHT[0] + 0.6, 6.2, -9], w: 0.4 + 1.4 * b, h: 0.4 + 1.4 * b, soft: true, op: 0.3 + 0.7 * b });
      const ss = clamp01((t - (KW.die - 0.2)) / 0.7); if (ss > 0 && ss < 1) fxc.push({ key: "star", cw: 128, ch: 128, draw: STAR, at: [NIGHT[0] - 4 + ss * 7, 9 - ss * 3, -12], w: 0.5, h: 0.5, soft: true, op: Math.sin(ss * Math.PI) });
    } else if (id === 23) { // her last day: a little rice with tea
      bed("sd", "sad", { seed: 3, headTilt: -3, look: 1 });
      const spoon = (Math.sin((t - T0) * 1.6) * 0.5 + 0.5);
      person("mom", MOM, P + 0.55, -1.75, "sad", { seed: 5, mirror: true, pose: { l: [-0.6 - spoon * 0.3, 0.2 - spoon * 0.25, true], r: [-0.2, 0.55, true] }, over: (p) => { const g = p.g, [x, y] = HANDS.r; g.save(); g.fillStyle = "#2a3a5a"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 6, 34, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#f4ecd0"; g.beginPath(); g.ellipse(x, y - 6, 32, 9, 0, 0, 7); g.fill(); g.restore(); }, overKey: "bowl" });
      person("dad", DAD, P - 0.8, -1.95, "sad", { seed: 7 }); person("bro", BRO, P + 1.15, -2.2, "sad", { seed: 8, mirror: true });
    } else if (id === 24) { // "it's delicious"
      bed("sd", t > KW.delicious - 0.15 ? "smile_closed" : "sad", { seed: 3, headTilt: -2, over: (p) => tears(p, 0.3), overKey: "t" });
    } else if (id === 25) { // then said thank you to her family
      bed("sd", "smile_closed", { seed: 3, headTilt: 2, blink: true });
      const k = t > KW.thank ? "t" + q((t * 0.8) % 1, 8) : "";
      person("mom", MOM, P + 0.6, -1.75, "cry", { seed: 5, mirror: true, over: (p) => tears(p, (t * 0.8) % 1), overKey: k, pose: { l: [-0.4, 0.45, true] } });
      person("dad", DAD, P - 0.75, -1.85, "cry", { seed: 7, over: (p) => tears(p, (t * 0.7 + 0.3) % 1), overKey: k });
      person("bro", BRO, P + 1.1, -2.15, "cry", { seed: 8, mirror: true, over: (p) => tears(p, (t * 0.9 + 0.5) % 1), overKey: k });
      if (t > KW.family) heart([P, 1.75, SZ + 0.1], KW.family, 0.16);
    } else if (id === 26) { // those were her last words: the empty bed; one crane drifts down onto it
      const u = clamp01((t - T0 - 0.4) / 2.0); this.gold.visible = true; this.gold.scale.setScalar(0.1); this.gold.position.set(P + Math.sin(u * 7) * 0.12, lerp(2.2, 0.68, u), SZ + 0.4); this.gold.rotation.set(Math.sin(t * 2) * 0.3, t * 0.8, Math.sin(t * 1.5) * 0.3);
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [P - 0.9, 1.6, -2.85], w: 2.2, h: 2.2, soft: true, op: 0.7 });
    } else if (id === 27) { // ten million cranes a year: the monument, children with cranes
      person("statue", BRONZE, PARK[0], 0.0, "smile_closed", { seed: 9, y: 3.25, blink: true, pose: { l: [0.35, -1.1], r: [0.35, -1.1] }, scale: 0.9, roll: 0 });
      for (let k = 0; k < 6; k++) person("kd" + k, KID(k), PARK[0] - 2.4 + k * 0.95, 2.2 + (k % 2) * 0.5, "smile", { seed: 30 + k, pose: { l: [-0.15, 0.5, true], r: [-0.15, 0.5, true] }, over: fold(CRANE_COLS[k]), overKey: "f" + k, mirror: k > 2 });
      text("10,000,000", [PARK[0], 4.3, 1.0], KW.million - 0.3, 1.8, "#ffe8c0", 3.5); petals(PARK[0], 1.6, 30, undefined, 7);
    } else if (id === 28 && t >= KW.girl - 0.12) { // HAPPY ENDING: Sadako, healthy again, laughing among the cranes; her family runs in to hug her
      const S0 = SEA[0], hop = Math.abs(Math.sin(t * 4.2)) * 0.06, fam = smooth((t - (KW.folded2 + 0.2)) / 1.1);
      person("sdk", SADAKO_KIMONO, S0, -1.2, t < KW.folded2 + 0.9 ? "laugh" : "grin", { seed: 3, hop, pose: t < KW.folded2 + 1.0 ? { l: [1.0, -1.0], r: [1.0, -1.0] } : { l: [1.2, -0.25], r: [1.2, -0.25] } });
      person("mom", MOM, S0 - lerp(2.4, 0.55, fam), -1.3, "smile_closed", { seed: 5, mode: fam > 0 && fam < 1 ? "march" : "stand", side: fam > 0 && fam < 1, phase: (t * 1.6) % 1, pose: fam >= 1 ? { r: [-0.5, 0.2, true] } : undefined });
      person("dad", DAD, S0 + lerp(2.4, 0.6, fam), -1.35, "smile_closed", { seed: 7, mode: fam > 0 && fam < 1 ? "march" : "stand", side: fam > 0 && fam < 1, mirror: true, phase: (t * 1.6 + 0.4) % 1, pose: fam >= 1 ? { l: [-0.5, 0.2, true] } : undefined });
      person("bro", BRO, S0 + lerp(3.0, 1.0, fam), -1.0, "grin", { seed: 8, mode: fam > 0 && fam < 1 ? "march" : "stand", side: fam > 0 && fam < 1, mirror: true, phase: (t * 1.8) % 1 });
      this.flock.forEach((cr, k) => { const a = hh(k, 1) * 6.28 + t * (0.5 + hh(k, 2) * 0.4), r = 0.9 + hh(k, 3) * 2.2, y = 0.5 + hh(k, 4) * 2.6 + Math.sin(t * 1.5 + k) * 0.2;
        cr.visible = hh(k, 6) < 0.7; cr.scale.setScalar(0.12 + hh(k, 5) * 0.06); cr.position.set(S0 + Math.cos(a) * r, y, -1.2 + Math.sin(a) * r * 0.7); cr.rotation.set(Math.sin(t * 3 + k) * 0.2, -a, Math.sin(t * 5 + k) * 0.25); });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [S0, 1.4, -2.2], w: 5.5, h: 5.5, soft: true, op: 0.75 });
      if (fam >= 1) { heart([S0, 2.1, -1.0], KW.folded2 + 1.3, 0.24); heart([S0 - 0.5, 1.9, -1.0], KW.folded2 + 1.8, 0.18); heart([S0 + 0.5, 2.0, -1.0], KW.folded2 + 2.2, 0.2); }
      for (let k = 0; k < 4; k++) sparkle([S0 - 1.2 + k * 0.8, 2.4 + (k % 2) * 0.5, -1.0], 0.3, KW.girl + k * 0.3);
      petals(S0, -0.6, 34, undefined, 5);
    } else if (id === 28) { // for a little girl...: cranes fly off into the sunset over the sea
      this.flock.forEach((cr, k) => { const u = (t - T0) * (0.5 + hh(k, 2) * 0.4) + hh(k, 3) * 2; cr.visible = hh(k, 6) < 0.85;
        cr.position.set(SEA[0] + (hh(k, 1) - 0.5) * 7 + Math.sin(u + k) * 0.3, 1.0 + hh(k, 4) * 4 + u * 0.6, 1.0 - u * 3.0 - hh(k, 5) * 4); cr.rotation.set(0.2, Math.PI / 2 + (hh(k, 7) - 0.5) * 0.4, Math.sin(t * 6 + k) * 0.2); });
      fxc.push({ key: "glow_w", cw: 256, ch: 256, draw: WARM, at: [SEA[0], 3, -18], w: 10, h: 10, soft: true, op: 0.55 }); petals(SEA[0], 0, 24, undefined, 6);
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
      e2.use(!!p.soft); e2.soft.opacity = p.op ?? 1; e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
      if (p.yaw) { e2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), 0); if (p.key === "shadow") e2.mesh.rotation.set(-Math.PI / 2, 0, 0); }
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.flip ? -p.w : p.w, p.h, 1); e2.mesh.castShadow = false;
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    void RICE; void bowl; void sakura;
    return focus;
  }
}

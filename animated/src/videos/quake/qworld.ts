// "The Mother's Last Text": a painted Sichuan mountain town (sky dome + steep green peaks, tiled apartment blocks with
// shop signs), her apartment, the rubble the next morning; the quake (rattling cups, a swinging lamp, collapsing blocks,
// landslide dust, falling ceiling), the rescuers, the baby in his quilt, the phone and her message, her spirit.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Expr, Outfit, HEADC } from "../bridge/toon";
import { Pool, Actor, Fx } from "../bridge/cast";
import { TONE, CHAR } from "../bridge/shade";
import { LIGHTS } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { drawSparkle, drawHeart } from "../lamp/ltoon";
import { tears } from "../wind/wparts";
import { skyDome, setSky, karstPeaks } from "../ladder/lparts";
import { FPS, KW, V3, SCENES, shotAt, camAt, shakeAt, quakeK, SHOT_MOOD, Mood, TOWN, ROOM, RUB, PEAKS_C, MOMZ, PHONE_P, clamp01, lerp, smooth } from "./qstory";
import { lanternString, pole, tree, bike, car, blockExtras, roomExtras, tent, floodlight, excavator, ambulance, lostThings } from "./qdetail";
import { block, townGround, apartment, clockTex, rubble, slab, phone, phoneTex, MSG_N, drawBaby, hh, ZH } from "./qparts";

const L0 = LIGHTS.day;
const tier = (d: number): [number, number, number] => (d < 1.6 ? [1800, 3000, 3.0] : d < 4 ? [1080, 1800, 1.8] : d < 10 ? [600, 1000, 1.0] : [300, 500, 0.5]);
const q = (v: number, n = 12) => Math.round(v * n) / n;
type Card = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number };
type FxCard = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; rot?: number; soft?: boolean; yaw?: boolean; op?: number };
type Pz = { l?: [number, number, boolean?]; r?: [number, number, boolean?] };
type PO = { seed: number; mode?: "stand" | "march" | "stroll" | "sit"; side?: boolean; mirror?: boolean; phase?: number; headTilt?: number; y?: number; blink?: boolean; look?: number;
  over?: (p: Pen) => void; overKey?: string; baby?: { awake?: boolean; down?: number }; pose?: Pz; hop?: number; lean?: number; roll?: number; scale?: number };

const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"];
const MOM: Outfit = { jacket: "#e87a8a", pants: "#2a3a5a", boots: "#f4f4f4", hat: "hair", hair: "#1c1410", dress: "#e87a8a", skin: "#f2cca6", buttons: "#ffffff", build: "adult" };
const MOM_DUST: Outfit = { ...MOM, jacket: "#a89a96", pants: "#6a6a70", boots: "#9a968e", hair: "#5a5650", dress: "#a89a96", skin: "#c8bcb0", buttons: "#c8c4bc" };
const RESCUER = (i: number): Outfit => ({ jacket: "#f06a1e", pants: "#e85a14", boots: "#2a2a2a", hat: "cap", cap: i % 3 === 1 ? "#f4f4f4" : "#f2c230", skin: SK[i % 5], buttons: "#f4f4f4", build: i % 4 === 3 ? "stout" : "adult" });
const DOCTOR: Outfit = { jacket: "#f4f4f4", pants: "#3a4a6a", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", skin: "#eec9a0", buttons: "#c8d0d8", build: "adult" };
const TOWN_P = (i: number): Outfit => ({ jacket: ["#3a7ad8", "#e8443a", "#3fae6a", "#f2c230", "#6a4a7a", "#2a2a34"][i % 6], pants: ["#2a2a40", "#3a3a40"][i % 2], boots: "#1a1a1a", hat: "hair", hair: ["#1c1410", "#2a1c14", "#8a8a8a"][i % 3], dress: i % 3 === 2 ? "#e87ab0" : undefined, skin: SK[i % 5], build: i % 5 === 4 ? "kid" : "adult" });

const TXT = (word: string, size = 150, col = "#ffffff", font = "Georgia, serif") => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); let fs = size; g.font = `900 ${fs}px ${font}`; while (g.measureText(word).width > 470 && fs > 30) { fs -= 6; g.font = `900 ${fs}px ${font}`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(20,16,12,0.9)"; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore(); };
const GLOW = (col: string) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, col.replace("A", "0.95")); gr.addColorStop(0.4, col.replace("A", "0.45")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const WARM = GLOW("rgba(255,220,160,A)"), SCREEN = GLOW("rgba(200,225,255,A)");
const DUST = (p: Pen) => { const g = p.g; for (let k = 0; k < 14; k++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 70); gr.addColorStop(0, "rgba(180,170,155,0.6)"); gr.addColorStop(1, "rgba(180,170,155,0)"); g.save(); g.translate(128 + (hh(k, 1) - 0.5) * 150, 128 + (hh(k, 2) - 0.5) * 130); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.restore(); } };
const CHUNK = (p: Pen) => { const g = p.g; g.fillStyle = "#9a968e"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(20, 40); g.lineTo(90, 14); g.lineTo(118, 70); g.lineTo(60, 116); g.lineTo(12, 88); g.closePath(); g.fill(); g.stroke(); };
const CRACK = (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(40,30,24,0.85)"; g.lineWidth = 5; g.beginPath(); let x = 256, y = 0; g.moveTo(x, y); for (let k = 0; k < 10; k++) { x += (hh(k, 1) - 0.5) * 90; y += 50; g.lineTo(x, y); if (k % 3 === 1) { g.moveTo(x, y); g.lineTo(x + 60 * (hh(k, 2) - 0.5), y + 40); g.moveTo(x, y); } } g.stroke(); };
const SHADOW = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(20,14,10,0.5)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); };
const MOTE = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,246,225,0.95)"); gr.addColorStop(0.35, "rgba(255,236,205,0.5)"); gr.addColorStop(1, "rgba(255,230,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
const BEAM = (p: Pen) => { const g = p.g, gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, "rgba(255,226,180,0)"); gx.addColorStop(0.5, "rgba(255,226,180,0.55)"); gx.addColorStop(1, "rgba(255,226,180,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 512); const gy = g.createLinearGradient(0, 0, 0, 512); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(0.15, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in"; g.fillStyle = gy; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = "source-over"; };
const PETAL = (col: string) => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "rgba(150,70,90,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 10); g.bezierCurveTo(52, 18, 50, 46, 32, 56); g.bezierCurveTo(14, 46, 12, 18, 32, 10); g.fill(); g.stroke(); };

export class QWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private lamp: THREE.PointLight;
  private sky: THREE.Mesh; private peaks: THREE.Group; private blocks: { g: THREE.Group; base: THREE.Vector3; fall: number; dir: number }[] = [];
  private apt!: ReturnType<typeof apartment>; private slab!: THREE.Group; private ph!: ReturnType<typeof phone>; private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#fff4e6", "#6a6a5a", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.lamp = new THREE.PointLight("#ffd8a0", 0, 6, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.lamp);
    this.sky = skyDome(); this.sky.layers.set(NOINK); R.add(this.sky);
    this.peaks = karstPeaks(17, 80, 170, 330); this.peaks.position.set(...PEAKS_C); this.peaks.traverse((o) => o.layers.set(NOINK)); R.add(this.peaks);
    // ---- the town: two rows of apartment blocks along the street ----
    { const tg = townGround(); tg.position.set(TOWN[0], 0, 0); R.add(tg);
      for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) { const b = block(k * 2 + (sx > 0 ? 1 : 0), 6, 6, 4 + ((k + (sx > 0 ? 1 : 0)) % 3)); b.g.position.set(TOWN[0] + sx * 7.5, 0, -4 - k * 7.2); b.g.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; R.add(b.g);
        b.g.add(blockExtras(k * 2 + (sx > 0 ? 1 : 0), 6, (4 + ((k + (sx > 0 ? 1 : 0)) % 3)) * 2.8, 6));
        this.blocks.push({ g: b.g, base: b.g.position.clone(), fall: (k * 7 + (sx > 0 ? 3 : 0)) % 5 < 3 ? 1 : 0, dir: sx }); }
      // street dressing: lantern strings, poles, trees, bikes, cars
      for (let k = 0; k < 7; k++) { const z = -3 - k * 6.5;
        const ls = lanternString(-4.1, 4.1, 6.3, z, 7, k); ls.position.x = TOWN[0]; R.add(ls);
        for (const sx of [-1, 1]) { const pl = pole(7); pl.position.set(TOWN[0] + sx * 4.2, 0, z); R.add(pl);
          const tr = tree(k * 2 + (sx > 0 ? 1 : 0), 3.4); tr.position.set(TOWN[0] + sx * 5.2, 0, z - 3.2); R.add(tr);
          if ((k + (sx > 0 ? 1 : 0)) % 2 === 0) { const bk = bike(["#2a2a30", "#c8261e", "#1e5ab0"][k % 3]); bk.position.set(TOWN[0] + sx * 4.7, 0, z - 1.4); bk.rotation.y = 0.2 * sx; R.add(bk); } } }
      for (const [x, z, c] of [[-1.8, -12, "#e8443a"], [1.8, -24, "#3a8ad8"], [-1.8, -36, "#f4f4f4"]] as [number, number, string][]) { const cr = car(c); cr.position.set(TOWN[0] + x, 0, z); if (x > 0) cr.rotation.y = Math.PI; R.add(cr); } }
    // ---- the apartment ----
    this.apt = apartment(); this.apt.g.position.set(...ROOM); R.add(this.apt.g); this.apt.g.add(roomExtras());
    // ---- the rubble + the slab over her ----
    { const rb = rubble(3, 6); rb.position.set(...RUB); R.add(rb); this.slab = slab(); this.slab.position.set(RUB[0], 0, MOMZ); R.add(this.slab);
      const tn = tent(); tn.position.set(RUB[0] - 4.8, 0, -2.6); tn.rotation.y = 0.5; R.add(tn);
      for (const [x, z, ry] of [[-3.4, -4.4, 0.4], [4.2, -4.8, -0.5]]) { const fl = floodlight(); fl.position.set(RUB[0] + x, 0, z); fl.rotation.y = ry; R.add(fl); }
      const ex = excavator(); ex.position.set(RUB[0] + 5.4, 0, -3.6); ex.rotation.y = -2.3; R.add(ex);
      const am = ambulance(); am.position.set(RUB[0] - 7.0, 0, -0.5); am.rotation.y = 0.9; R.add(am);
      const lt = lostThings(); lt.position.set(...RUB); R.add(lt); }
    this.ph = phone(); R.add(this.ph.g);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), id = s.id, T0 = s.t0;
    const c = camAt(f), sh = shakeAt(f);
    const hk = id === 17 || id === 18 ? 0.15 : id === 2 || id === 7 ? 0.6 : 1;   // gentle handheld drift
    const hx = (Math.sin(t * 0.83) * 0.6 + Math.sin(t * 1.91 + 1) * 0.4) * 0.012 * hk, hy = (Math.sin(t * 1.17 + 2) * 0.6 + Math.sin(t * 2.3) * 0.4) * 0.009 * hk;
    cam.position.set(c.pos[0] + sh + hx, c.pos[1] + sh * 0.6 + hy, c.pos[2] + sh * 0.3); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll ?? 0) + sh * 0.4);
    cam.fov = c.fov; cam.near = id === 17 || id === 18 ? 0.01 : 0.03; cam.far = 800; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V3v(c.look);
    const mood: Mood = SHOT_MOOD[id];
    const MD: Record<Mood, { top: string; hor: string; sunC: string; sun: string; sunI: number; hemi: number; dir: V3; lit: V3; shade: V3; ch: V3; fog: [number, number] }> = {
      day: { top: "#6a9ad0", hor: "#dce8e8", sunC: "#fff0d0", sun: "#fff2e0", sunI: 2.2, hemi: 0.6, dir: [-0.45, 0.72, 0.5], lit: [1.5, 1.45, 1.32], shade: [0.5, 0.5, 0.6], ch: [1, 1, 1], fog: [80, 560] },
      warm: { top: "#6a9ad0", hor: "#f0e8dc", sunC: "#fff0d0", sun: "#ffe4c0", sunI: 2.0, hemi: 0.65, dir: [0.2, 0.6, 0.75], lit: [1.6, 1.45, 1.25], shade: [0.55, 0.5, 0.56], ch: [1.04, 1.0, 0.95], fog: [80, 560] },
      quake: { top: "#8a9ab0", hor: "#d8d0c4", sunC: "#fff0d0", sun: "#f8ecd8", sunI: 1.8, hemi: 0.6, dir: [-0.45, 0.72, 0.5], lit: [1.4, 1.35, 1.28], shade: [0.5, 0.48, 0.55], ch: [0.96, 0.94, 0.92], fog: [40, 360] },
      dust: { top: "#9a9488", hor: "#c8bca8", sunC: "#000000", sun: "#e8d8c0", sunI: 1.4, hemi: 0.55, dir: [0.2, 0.6, 0.75], lit: [1.25, 1.18, 1.05], shade: [0.42, 0.4, 0.42], ch: [0.9, 0.86, 0.8], fog: [10, 120] },
      dark: { top: "#2a2824", hor: "#4a4438", sunC: "#000000", sun: "#a89880", sunI: 0.7, hemi: 0.35, dir: [0.2, 0.6, 0.75], lit: [0.8, 0.75, 0.68], shade: [0.25, 0.24, 0.26], ch: [0.7, 0.66, 0.62], fog: [6, 60] },
      morning: { top: "#8aa8c8", hor: "#e8e0d4", sunC: "#fff0d8", sun: "#fff0dc", sunI: 2.0, hemi: 0.65, dir: [0.5, 0.45, 0.6], lit: [1.5, 1.42, 1.3], shade: [0.52, 0.5, 0.58], ch: [1, 0.98, 0.96], fog: [40, 420] },
      grey: { top: "#9aa4b0", hor: "#dcdad4", sunC: "#ffffff", sun: "#e8e8ec", sunI: 1.3, hemi: 0.6, dir: [0.4, 0.6, 0.6], lit: [1.2, 1.2, 1.24], shade: [0.46, 0.46, 0.52], ch: [0.88, 0.88, 0.92], fog: [30, 360] },
      gold: { top: "#7a8ac0", hor: "#ffd8a8", sunC: "#ffd090", sun: "#ffd8a0", sunI: 2.2, hemi: 0.65, dir: [0.4, 0.4, 0.75], lit: [1.7, 1.45, 1.12], shade: [0.56, 0.48, 0.56], ch: [1.08, 0.98, 0.88], fog: [60, 480] },
    };
    const m0 = MD[mood], sunDir = V3v(m0.dir).normalize();
    setSky(this.sky, m0.top, m0.hor, m0.sunC, sunDir); this.sky.position.copy(cam.position);
    scene.background = new THREE.Color(m0.hor); scene.fog = new THREE.Fog(m0.hor, m0.fog[0], m0.fog[1]);
    this.hemi.intensity = m0.hemi; this.hemi.color.set(m0.sun); this.sun.color.set(m0.sun); this.sun.intensity = m0.sunI;
    this.sun.position.copy(focus).addScaledVector(sunDir, 40); this.sun.target.position.copy(focus);
    const wide = id === 2 || id === 7 || id === 8; const scam = this.sun.shadow.camera; scam.left = wide ? -30 : -8; scam.right = wide ? 30 : 8; scam.top = wide ? 30 : 8; scam.bottom = wide ? -30 : -8; scam.near = 1; scam.far = 160; scam.updateProjectionMatrix(); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    TONE.uLitCol.value.set(...m0.lit); TONE.uShadeCol.value.set(...m0.shade); TONE.uShadeLift.value.set(0.03, 0.03, 0.05); TONE.uLambert.value = L0.lambert; TONE.uSideK.value = L0.sideK; TONE.uTerm.value = L0.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = id >= 12 && id <= 14 ? 0.75 : 1.05;
    CHAR.uCharTint.value.set(...m0.ch); CHAR.uCharShade.value = L0.charShade; CHAR.uGrad.value = L0.charGrad; CHAR.uBodyGrad.value = L0.bodyGrad; CHAR.uSideTint.value.set(...L0.sideTint);
    this.lamp.intensity = id >= 3 && id <= 6 ? 1.2 : 0; this.lamp.position.set(ROOM[0], 2.1, -0.4);
    const qk = quakeK(t, id);
    // the town: blocks shake and some come down
    for (const b of this.blocks) { b.g.position.copy(b.base); b.g.rotation.z = 0; b.g.rotation.x = 0;
      if (id === 7) { b.g.position.x += Math.sin(t * 40 + b.base.z) * 0.08; }
      if (id === 8 && b.fall) { const u = smooth((t - (KW.crashing - 0.6) - (b.base.z % 3) * -0.05) / 1.4); b.g.position.y = -u * 9; b.g.rotation.z = u * 0.35 * b.dir; b.g.position.x += Math.sin(t * 40) * 0.1; } }
    // the apartment: rattling cups, swinging lamp, the clock (2:27 -> 2:28)
    this.apt.cups.forEach((cp, k) => { cp.position.y = 0.465 + (qk > 0 ? Math.abs(Math.sin(t * 38 + k)) * 0.03 : 0); cp.rotation.z = qk * Math.sin(t * 29 + k) * 0.3; });
    this.apt.lamp.rotation.z = qk * Math.sin(t * 6) * 0.5; this.apt.lamp.rotation.x = qk * Math.sin(t * 5 + 1) * 0.3;
    (this.apt.clock.material as THREE.MeshBasicMaterial).map = clockTex(2, t > KW.t228 - 0.2 ? 28 : 27);
    // the phone: only in the doctor's hand from the moment he finds it
    this.slab.visible = id >= 12 && id <= 14;
    this.ph.g.visible = id >= 16 && id <= 20 && !(id === 20 && t >= KW.herself - 0.35); this.ph.g.position.set(...PHONE_P); this.ph.g.rotation.set(-0.05, 0.08, 0.02);
    const nWords = id < 18 ? 0 : id === 18 ? [62.86, 63.1, 64.02, 64.18, 64.3, 65.24, 65.54, 65.8, 66.22, 66.34, 66.52].map((x, i) => [KW.dear, KW.dear + 0.24, KW.survive - 0.28, KW.survive - 0.12, KW.survive, KW.remember - 0.3, KW.remember, KW.remember + 0.26, KW.love - 0.12, KW.love, KW.love + 0.18][i]).filter((x) => t >= x - 0.04).length : MSG_N;
    (this.ph.scr.material as THREE.MeshBasicMaterial).map = phoneTex(nWords);
    const right = V3v([0, 0, 0]).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => Math.round(Math.atan2(-sunDir.y, sunDir.dot(right) * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);

    const cards: Card[] = [], fxc: FxCard[] = [];
    const person = (name: string, o: Outfit, x: number, z: number, expr: Expr, opt: PO) => {
      const mirror = !!opt.mirror, light = light2D(mirror), bl = opt.blink ?? ((t + hh(opt.seed, 12) * 2.3) % 2.3 < 0.1);
      const ph = q(opt.phase ?? 0, 32), ht = opt.headTilt ?? Math.sin(t * 1.2 + opt.seed * 1.3) * 2;
      const qp = (a?: [number, number, boolean?]) => (a ? [q(a[0], 20), q(a[1], 20), !!a[2]] as [number, number, boolean] : undefined);
      const pose = opt.pose ? { l: qp(opt.pose.l), r: qp(opt.pose.r) } : undefined;
      const key = `${name}|${expr}|${opt.mode ?? "stand"}|${opt.side ? 1 : 0}|${ph}|${q(ht, 1)}|${bl ? 1 : 0}|${light.toFixed(2)}|${opt.look ?? 0}|${opt.overKey ?? ""}|${pose ? JSON.stringify(pose) : ""}|${opt.baby ? (opt.baby.awake ? "B" : "b") + q(opt.baby.down ?? 0, 10) : ""}`;
      const draw = (p: Pen) => { if (opt.side) bodySide(p, o, { phase: ph, expr, mode: opt.mode === "march" ? "march" : "stand", blink: bl, light, seed: opt.seed, stride: 1.0 });
        else bodyFront(p, o, { phase: ph, expr, mode: opt.mode ?? "stand", blink: bl, light, seed: opt.seed, headTilt: q(ht, 1), look: opt.look, facing: 0, pose });
        if (!opt.side && opt.baby) { const g = p.g, Wd = 100 * HEADC.u, sc = (0.86 * Wd) / 192; g.save(); g.translate(HEADC.x - 128 * sc, HEADC.y + 0.56 * Wd - 62 * sc + (opt.baby.down ?? 0) * Wd); g.scale(sc, sc); drawBaby(!!opt.baby.awake)(p); g.restore(); }
        if (!opt.side) opt.over?.(p); };
      cards.push({ key, draw, at: [x, (opt.y ?? 0) + (opt.hop ?? 0), z], mirror, roll: opt.roll ?? (Math.sin(t * 1.0 + opt.seed * 2.1) * 0.01 + (opt.lean ?? 0)), scale: opt.scale });
      fxc.push({ key: "shadow", cw: 128, ch: 128, draw: SHADOW, at: [x, (opt.y ?? 0) + 0.01, z + 0.02], w: 0.75 * (opt.scale ?? 1), h: 0.3 * (opt.scale ?? 1), rot: 0, soft: true, yaw: true });
    };
    const baby = (p: V3, size = 0.36, awake = false) => fxc.push({ key: "baby" + awake, cw: 256, ch: 256, draw: drawBaby(awake), at: p, w: size, h: size, yaw: true });
    const sparkle = (p: V3, size: number, t0: number) => { const u = (t - t0) * 1.4; if (u < 0 || u > 1.4) return; fxc.push({ key: "spk", cw: 128, ch: 128, draw: drawSparkle, at: p, w: size * (0.5 + 0.5 * Math.min(1, u * 3)), h: size * (0.5 + 0.5 * Math.min(1, u * 3)), rot: u * 1.5 }); };
    const heart = (p: V3, t0: number, size = 0.2) => { const u = t - t0; if (u < 0) return; const k = (u % 2.4) / 2.4; fxc.push({ key: "heart", cw: 512, ch: 512, draw: drawHeart, at: [p[0] + Math.sin(u * 2) * 0.05, p[1] + k * 0.5, p[2]], w: size * (1 - k * 0.3), h: size * (1 - k * 0.3), soft: true, op: 1 - k }); };
    const text = (w: string, p: V3, t0: number, size = 1.4, col = "#ffffff", hold = 2, font?: string) => { const u = t - t0; if (u < 0 || u > hold) return; const a = Math.min(1, u / 0.25); fxc.push({ key: "tx_" + w + col, cw: 512, ch: 256, draw: TXT(w, 150, col, font), at: [p[0], p[1] + u * 0.04, p[2]], w: size * (0.85 + 0.15 * a), h: size * 0.5 * (0.85 + 0.15 * a) }); };
    const dust = (cx: number, cy: number, cz: number, n = 5, op = 0.6, spread = 3, size = 3) => { for (let k = 0; k < n; k++) { const u = (t * 0.25 + hh(k, 3)) % 1; fxc.push({ key: "dust", cw: 256, ch: 256, draw: DUST, at: [cx + (hh(k, 1) - 0.5) * spread, cy + u * 1.5, cz + (hh(k, 2) - 0.5) * spread * 0.5], w: size * (0.8 + u * 0.6), h: size * (0.8 + u * 0.6), soft: true, op: op * (1 - u * 0.6) }); } };
    const ghost = (o: Outfit, x: number, y: number, z: number, op: number, h = 1.75) => { if (op <= 0.01) return;
      fxc.push({ key: "gh_mom", cw: 600, ch: 1000, draw: (p) => { p.g.save(); bodyFront(p, o, { expr: "smile_closed", mode: "stand", seed: 2, light: -2.2, facing: 0, pose: { l: [-0.3, 0.4, true], r: [-0.3, 0.4, true] } }); p.g.globalCompositeOperation = "source-atop"; p.g.fillStyle = "rgba(255,240,215,0.45)"; p.g.fillRect(0, 0, 600, 1000); p.g.restore(); },
        at: [x, y + h / 2 - h * 0.025, z], w: h * 0.6, h, soft: true, yaw: true, op });
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [x, y + h * 0.55, z - 0.05], w: h * 1.3, h: h * 1.5, soft: true, op: op * 0.6 }); };
    const R0 = RUB[0], A0 = ROOM[0];
    const HOLD: Pz = { l: [-0.2, 0.45, true], r: [-0.2, 0.45, true] };
    const holdingBaby = (who: "res" | "doc", expr: Expr, extra?: (p: Pen) => void) => { person(who, who === "res" ? RESCUER(0) : DOCTOR, R0 + 0.1, 0.42, expr, { seed: who === "res" ? 40 : 41, pose: HOLD, baby: {}, over: extra, overKey: extra ? "x" + q((t * 0.8) % 1, 8) : "" }); };
    const crowd = (expr: Expr, n = 6, crying = false) => { for (let k = 0; k < n; k++) { const a = Math.PI * (0.15 + k * (0.7 / (n - 1))), r = 1.5 + (k % 2) * 0.35;
      person("rs" + k, RESCUER(k + 1), R0 + Math.cos(a) * r * (k % 2 ? 1 : -1) * 0.9, 0.42 - Math.sin(a) * r * 0.55 - 0.3, expr, { seed: 50 + k, mirror: k % 2 === 1, pose: crying ? { l: [0.2, -0.1, true] } : undefined, over: crying ? (p) => tears(p, (t * 0.8 + k * 0.2) % 1) : undefined, overKey: crying ? "t" + q((t * 0.8 + k * 0.2) % 1, 8) : "" }); } };

    // ================= the shots =================
    if (id === 1 || (id === 20 && t >= KW.herself - 0.35)) { // HOOK / LOOP: the baby in the rescuer's arms; a glow from the quilt
      holdingBaby("res", t > KW.cry - 0.3 && id === 1 ? "cry" : "sad", t > KW.cry - 0.3 && id === 1 ? (p) => tears(p, (t * 0.8) % 1) : undefined);
      fxc.push({ key: "screen", cw: 256, ch: 256, draw: SCREEN, at: [R0 + 0.2, 1.18, 0.62], w: 0.35, h: 0.35, soft: true, op: 0.6 + 0.2 * Math.sin(t * 3) });
      if (id === 1 && t > 2.5) crowd("sad", 6); dust(R0, 0.3, -2, 4, 0.35, 6, 3);
    } else if (id === 2) { // May 12th, 2008, 2:28 in the afternoon
      for (let k = 0; k < 8; k++) { const dir = k % 2 ? -1 : 1, z = -4 - ((t * 0.6 * dir + k * 3.3) % 30 + 30) % 30; person("tp" + k, TOWN_P(k), TOWN[0] + (k % 2 ? 2.2 : -2.4), z, "smile", { seed: 100 + k, side: false, mode: "march", phase: (t * 1.2 + k * 0.3) % 1 }); }
      text("MAY 12, 2008", [TOWN[0], 6.5, -6], T0 + 0.05, 5.0, "#ffe8c0", 4.0); text("2:28 PM", [TOWN[0], 4.5, -6], KW.t228 - 0.1, 3.4, "#ffffff", 2.0);
    } else if (id === 3) { // a young mother at home with her baby boy
      person("mom", MOM, A0 + 0.6, -1.85, "smile_closed", { seed: 2, pose: HOLD, headTilt: -5, baby: { awake: true } });
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [A0 + 0.65, 1.5, -2.5], w: 2.2, h: 2.2, soft: true, op: 0.55 });
    } else if (id === 4) { // only three or four months old (the crib; the mother leans in)
      baby([A0 + 1.4, 0.66, -1.6], 0.42, true); person("mom", MOM, A0 + 1.15, -2.25, "smile", { seed: 2, pose: { l: [0.2, 0.3], r: [0.9, 0.1] }, headTilt: -8 });
      heart([A0 + 1.4, 1.0, -1.55], KW.months, 0.12); sparkle([A0 + 1.6, 0.9, -1.5], 0.08, KW.months + 0.3);
    } else if (id === 5 || id === 6) { // a normal day on the sofa... until the ground started shaking
      const shock = id === 6 && t > KW.shaking - 0.1;
      person("mom", MOM, A0 - 1.55, -1.0, shock ? "shock" : "smile", { seed: 2, mode: "sit", y: 0.05, pose: HOLD, look: shock ? -1 : 0, roll: shock ? Math.sin(t * 30) * 0.03 : undefined, baby: { awake: true } });
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [A0 + 0.65, 1.5, -2.5], w: 2.2, h: 2.2, soft: true, op: 0.5 });
      if (shock) for (let k = 0; k < 5; k++) { const u = ((t - KW.shaking) * 1.3 + hh(k, 4)) % 1; fxc.push({ key: "dustp", cw: 256, ch: 256, draw: DUST, at: [A0 - 1.5 + hh(k, 1) * 3, 2.6 - u * 2.4, -1.5 + hh(k, 2)], w: 0.25, h: 0.25, soft: true, op: 0.5 }); }
    } else if (id === 7) { // the biggest earthquake ripped through the mountains: landslides
      for (let k = 0; k < 7; k++) { const u = clamp01((t - T0 - k * 0.3) / 2.5); fxc.push({ key: "dust", cw: 256, ch: 256, draw: DUST, at: [TOWN[0] - 60 + k * 20, 10 + u * 14, -130 - (k % 3) * 20], w: 20 + u * 26, h: 16 + u * 22, soft: true, op: 0.7 * u }); }
    } else if (id === 8) { // buildings everywhere came crashing down
      for (const b of this.blocks) if (b.fall) { const u = smooth((t - (KW.crashing - 0.6)) / 1.4); if (u > 0.05) fxc.push({ key: "dust", cw: 256, ch: 256, draw: DUST, at: [b.base.x, 2 + u * 4, b.base.z], w: 8 + u * 10, h: 7 + u * 8, soft: true, op: 0.8 * u }); }
      for (let k = 0; k < 8; k++) { const u = ((t * 0.9 + hh(k, 3)) % 1); fxc.push({ key: "chunk", cw: 128, ch: 128, draw: CHUNK, at: [TOWN[0] - 5 + hh(k, 1) * 10, 9 - u * 9, -6 - hh(k, 2) * 12], w: 0.6, h: 0.6, rot: u * 6 }); }
    } else if (id === 9) { // no time to run: the room cracks and comes apart
      person("mom", MOM, A0 + 0.3, -1.2, "shock", { seed: 2, pose: HOLD, roll: Math.sin(t * 30) * 0.04, baby: { awake: true } });
      fxc.push({ key: "crack", cw: 512, ch: 512, draw: CRACK, at: [A0 - 0.5, 1.6, -2.55], w: 2.4, h: 2.4, yaw: true, op: 1 });
      for (let k = 0; k < 10; k++) { const u = ((t * 1.2 + hh(k, 3)) % 1); fxc.push({ key: "chunk", cw: 128, ch: 128, draw: CHUNK, at: [A0 - 1.5 + hh(k, 1) * 3, 2.6 - u * 2.6, -2 + hh(k, 2) * 2], w: 0.12 + hh(k, 5) * 0.1, h: 0.12 + hh(k, 5) * 0.1, rot: u * 8 }); }
      dust(A0, 0.4, -1.5, 5, 0.45, 3, 1.8);
    } else if (id === 10) { // she drops to her knees, wraps him, covers him with her body
      const down = smooth((t - (KW.dropped - 0.1)) / 0.5), wrap = t > KW.wrapped - 0.1, cover = smooth((t - (KW.covered - 0.1)) / 0.6);
      person("mom", MOM, A0 + 0.3, -1.2, cover > 0.5 ? "cry" : "shock", { seed: 2, mode: down > 0.5 ? "sit" : "stand", pose: cover > 0.5 ? { l: [-0.1, 0.75, true], r: [-0.1, 0.75, true] } : HOLD, headTilt: -cover * 14, roll: Math.sin(t * 24) * 0.02, baby: { awake: !wrap, down: cover * 0.25 }, over: cover > 0.5 ? (p) => tears(p, (t * 0.9) % 1) : undefined, overKey: cover > 0.5 ? "t" + q((t * 0.9) % 1, 8) : "" });
      void wrap;
      dust(A0, 0.3, -1.5, 5, 0.5, 3, 1.8);
      for (let k = 0; k < 8; k++) { const u = ((t * 1.1 + hh(k, 3)) % 1); fxc.push({ key: "chunk", cw: 128, ch: 128, draw: CHUNK, at: [A0 - 1 + hh(k, 1) * 2.6, 2.6 - u * 2.6, -1.8 + hh(k, 2) * 1.6], w: 0.1 + hh(k, 5) * 0.08, h: 0.1 + hh(k, 5) * 0.08, rot: u * 8 }); }
    } else if (id === 11) { // the walls fell on top of them
      person("mom", MOM, A0 + 0.3, -1.2, "cry", { seed: 2, mode: "sit", pose: { l: [-0.1, 0.75, true], r: [-0.1, 0.75, true] }, headTilt: -14 });
      for (let k = 0; k < 14; k++) { const u = clamp01((t - T0 - hh(k, 7) * 0.8) / 0.7); fxc.push({ key: "chunk", cw: 128, ch: 128, draw: CHUNK, at: [A0 - 0.5 + hh(k, 1) * 1.8, 2.7 - u * 2.2, -1.6 + hh(k, 2) * 1.0], w: 0.3 + hh(k, 5) * 0.4, h: 0.3 + hh(k, 5) * 0.4, rot: u * 3 }); }
      dust(A0 + 0.3, 0.3, -1.2, 8, 0.85, 2.5, 2.4);
    } else if (id === 12) { // the next day, rescuers dug through the rubble and found her
      for (let k = 0; k < 6; k++) person("dg" + k, RESCUER(k), R0 + [-2.5, -1.6, -0.85, 0.85, 1.6, 2.5][k], 0.15 + (k % 2) * 0.35, k === 2 && t > KW.found - 0.3 ? "shock" : "neutral", { seed: 60 + k, mode: k % 3 === 0 ? "sit" : "stand", mirror: k > 2, pose: { l: [0.4, Math.sin(t * 3 + k) > 0 ? 0.4 : 0.1], r: [0.5, Math.sin(t * 3 + k) > 0 ? 0.5 : 0.1] } });
      text("THE NEXT DAY", [R0, 2.8, -1.5], T0 + 0.05, 2.6, "#ffe8c0", 2.6); dust(R0, 0.2, -2, 4, 0.35, 6, 3);
    } else if (id === 13) { // still on her knees, hands on the ground, holding up the weight like a shield
      person("momD", MOM_DUST, R0, MOMZ, "neutral", { seed: 2, mode: "sit", blink: true, pose: { l: [0.0, 0.8, true], r: [0.0, 0.8, true] }, headTilt: -12, roll: 0 });
      sparkle([R0 + 0.3, 1.05, MOMZ + 0.1], 0.12, KW.shield); dust(R0, 0.1, MOMZ, 3, 0.3, 2, 1.4);
    } else if (id === 14) { // she was gone (the helmets come off)
      person("momD", MOM_DUST, R0, MOMZ, "neutral", { seed: 2, mode: "sit", blink: true, pose: { l: [0.0, 0.8, true], r: [0.0, 0.8, true] }, headTilt: -12, roll: 0 });
    } else if (id === 15) { // the baby was alive... not a scratch... sound asleep
      const lift = smooth((t - (KW.alive - 0.5)) / 1.0);
      person("res", RESCUER(0), R0 + 0.1, 0.42, lift > 0.5 ? "smile" : "shock", { seed: 40, pose: HOLD, over: lift > 0.8 ? (p) => tears(p, (t * 0.8) % 1) : undefined, overKey: lift > 0.8 ? "t" + q((t * 0.8) % 1, 8) : "" });
      baby([R0 + 0.12, lerp(0.4, 1.02, lift), lerp(0.1, 0.62, lift)], 0.36);
      fxc.push({ key: "warm", cw: 256, ch: 256, draw: WARM, at: [R0 + 0.12, 1.25, 0.5], w: 1.2 * lift, h: 1.2 * lift, soft: true, op: 0.7 * lift }); sparkle([R0 + 0.35, 1.5, 0.6], 0.12, KW.scratch); sparkle([R0 - 0.1, 1.45, 0.6], 0.1, KW.asleep);
    } else if (id === 16) { // the doctor unwrapped the blanket and found her phone
      holdingBaby("doc", t > KW.phone2 - 0.1 ? "shock" : "smile"); fxc.push({ key: "screen", cw: 256, ch: 256, draw: SCREEN, at: [...PHONE_P] as V3, w: 0.35, h: 0.35, soft: true, op: 0.7 });
    } else if (id === 17 || id === 18) { // the message on the screen
      fxc.push({ key: "screen", cw: 256, ch: 256, draw: SCREEN, at: [PHONE_P[0], PHONE_P[1], PHONE_P[2] - 0.01], w: 0.3, h: 0.36, soft: true, op: 0.45 });
      if (id === 18 && t > KW.love - 0.2) heart([PHONE_P[0] + 0.03, PHONE_P[1] + 0.05, PHONE_P[2] + 0.02], KW.love, 0.03);
    } else if (id === 19) { // the rescuers just stood there and cried
      holdingBaby("doc", "cry", (p) => tears(p, (t * 0.8) % 1)); crowd("cry", 6, true);
    } else if (id === 20) { // her spirit over her baby
      holdingBaby("doc", "smile_closed", (p) => tears(p, 0.3)); crowd("sad", 6, false);
      const op = smooth((t - T0 - 0.2) / 1.2); ghost(MOM, R0 + 0.1, 0.9, -0.3, op * 0.85, 1.75);
      heart([R0 + 0.12, 1.6, 0.6], KW.moments, 0.18);
      for (let k = 0; k < 24; k++) { const u = (t * 0.2 + hh(k, 3)) % 1, col = ["#f7c6d4", "#ffe6ee", "#f4b2c4"][k % 3]; fxc.push({ key: "pet" + col, cw: 64, ch: 64, draw: PETAL(col), at: [R0 - 2 + hh(k, 1) * 4, 3.5 - u * 3.4, -0.5 + hh(k, 2) * 1.5], w: 0.07, h: 0.07, rot: u * 9 + k }); }
    }

    // ---- air: floating dust motes (everywhere but the phone screen) and warm light beams ----
    if (id !== 17 && id !== 18 && id !== 11) {
      const base = id === 2 || id === 7 || id === 8 ? [TOWN[0], 1.5, -6] : id >= 3 && id <= 10 ? [A0, 1.3, -1.0] : [R0, 1.2, -0.2];
      const spread = id === 2 || id === 7 || id === 8 ? 8 : 3.2, n = id >= 8 && id <= 10 ? 22 : 14;
      for (let k = 0; k < n; k++) { const u = (t * 0.05 + hh(k, 21)) % 1, x = base[0] + (hh(k, 22) - 0.5) * spread + Math.sin(t * 0.4 + k) * 0.15, y = base[1] + (u - 0.5) * 2.2, z = base[2] + (hh(k, 23) - 0.5) * spread * 0.6;
        const sz = 0.025 + hh(k, 24) * 0.035; fxc.push({ key: "mote", cw: 64, ch: 64, draw: MOTE, at: [x, y, z], w: sz, h: sz, soft: true, op: 0.55 * Math.sin(u * Math.PI) }); }
    }
    const beams = (pts: V3[], len: number, wd: number, rot: number, op: number) => pts.forEach((pp, k) => fxc.push({ key: "beam", cw: 128, ch: 512, draw: BEAM, at: pp, w: wd, h: len, rot: rot + k * 0.05, soft: true, op: op * (0.85 + 0.15 * Math.sin(t * 0.7 + k)) }));
    if (id >= 3 && id <= 6) beams([[A0 + 0.3, 1.5, -1.9], [A0 + 0.9, 1.4, -1.7]], 3.0, 0.55, -0.35, 0.35);
    if (id === 1 || id === 12 || id === 15 || id === 16 || id === 20) beams([[R0 - 1.4, 2.2, -1.8], [R0 - 0.2, 2.4, -2.4], [R0 + 1.2, 2.2, -2.0]], 5.0, 0.9, 0.4, id === 20 ? 0.45 : 0.28);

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
      if (p.w <= 0.001) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.soft.opacity = p.op ?? 1; e2.mesh.visible = true; e2.mesh.position.set(...p.at); e2.mesh.renderOrder = p.soft ? 5 : 0;
      if (p.yaw) { e2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.at[0], cam.position.z - p.at[2]), 0); if (p.key === "shadow") e2.mesh.rotation.set(-Math.PI / 2, 0, 0); }
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1); e2.mesh.castShadow = false;
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    void ZH; void SCENES;
    return focus;
  }
}
function V3v(a: V3) { return new THREE.Vector3(a[0], a[1], a[2]); }

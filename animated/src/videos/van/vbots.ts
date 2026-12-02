// Transforming vehicle robots for "What If You Turned Into Your Mom's Minivan?": every robot is built from real 3D parts
// that fly from a car layout into a robot layout (staggered, with a twist), then walk / run / punch / laugh / fall / freeze.
// The kids' own bean heads ride on top (cartoon faces), the cement mixer gets a glowing visor.
import * as THREE from "three";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";

export type Kind = "van" | "sports" | "monster" | "mixer";
export type Face = "neutral" | "grin" | "shock" | "laugh" | "angry" | "sad" | "smug" | "talk" | "cool" | "brave";
type T3 = [number, number, number];
type PT = { p: T3; r: T3; s: T3 };
const one: T3 = [1, 1, 1];
const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
const L = (a: number, b: number, k: number) => a + (b - a) * k;

/** Ricks-style cartoon face decal (transparent), one texture per expression and look */
export const faceTex = (expr: Face, look: "kid" | "bully" | "cool") => ctex(`vf_${look}_${expr}`, 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); const INK = "#1c1c22"; g.lineCap = "round"; g.lineJoin = "round";
  const eye = (x: number, y: number, rx: number, ry: number, px: number, py: number, pr: number) => { g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + px, y + py, pr, 0, 7); g.fill(); };
  const closed = (x: number, y: number, up = true) => { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(x, y + (up ? 10 : -10), 30, up ? Math.PI * 1.15 : Math.PI * 0.15, up ? Math.PI * 1.85 : Math.PI * 0.85); g.stroke(); };
  const brow = (x: number, y: number, a: number) => { g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(x - 40, y - a * 22); g.lineTo(x + 40, y + a * 22); g.stroke(); };
  const lx = 190, rx = 322, ey = 230;
  if (look === "cool" && expr !== "shock" && expr !== "sad") { // sunglasses
    g.fillStyle = INK; g.beginPath(); g.roundRect(lx - 70, ey - 40, 140, 80, 26); g.roundRect(rx - 70, ey - 40, 140, 80, 26); g.fill(); g.fillRect(lx + 60, ey - 20, 32, 14);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(lx - 50, ey - 26, 40, 12); g.fillRect(rx - 50, ey - 26, 40, 12);
  } else if (expr === "laugh") { closed(lx, ey); closed(rx, ey); }
  else if (expr === "shock") { eye(lx, ey, 52, 60, 0, 0, 13); eye(rx, ey, 52, 60, 0, 0, 13); }
  else if (expr === "sad") { eye(lx, ey + 8, 40, 34, 0, 8, 15); eye(rx, ey + 8, 40, 34, 0, 8, 15); brow(lx, ey - 54, -0.6); brow(rx, ey - 54, 0.6); }
  else if (expr === "angry" || expr === "brave") { eye(lx, ey, 40, 34, 4, 2, 15); eye(rx, ey, 40, 34, -4, 2, 15); brow(lx, ey - 46, 0.7); brow(rx, ey - 46, -0.7); }
  else if (expr === "smug") { eye(lx, ey, 40, 26, 6, 4, 14); eye(rx, ey, 40, 26, 6, 4, 14); g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(lx - 40, ey - 18); g.lineTo(lx + 40, ey - 18); g.moveTo(rx - 40, ey - 18); g.lineTo(rx + 40, ey - 18); g.stroke(); }
  else { eye(lx, ey, 40, 38, 3, 4, 16); eye(rx, ey, 40, 38, 3, 4, 16); if (look === "bully") { brow(lx, ey - 48, 0.5); brow(rx, ey - 48, -0.5); } }
  g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = "#7a1e22";
  const my = 352;
  if (expr === "laugh" || expr === "talk") { g.beginPath(); g.moveTo(186, my - 20); g.quadraticCurveTo(256, my + (expr === "laugh" ? 110 : 60), 326, my - 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(256, my + (expr === "laugh" ? 50 : 26), 34, 16, 0, 0, 7); g.fill(); }
  else if (expr === "shock") { g.beginPath(); g.ellipse(256, my + 10, 34, 46, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === "grin" || expr === "cool" || expr === "smug") { g.beginPath(); g.arc(256, my - 40, 72, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }
  else if (expr === "sad") { g.beginPath(); g.arc(256, my + 50, 54, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else if (expr === "angry" || expr === "brave") { g.beginPath(); g.moveTo(206, my + 4); g.lineTo(306, my - 4); g.stroke(); }
  else { g.beginPath(); g.moveTo(216, my); g.quadraticCurveTo(256, my + 16, 296, my); g.stroke(); }
});
const visorTex = (angry: boolean) => ctex("vf_visor" + (angry ? "a" : ""), 512, 256, (g) => { g.fillStyle = "#14161c"; g.fillRect(0, 0, 512, 256);
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "#ff3020"); gr.addColorStop(0.5, "#ffd040"); gr.addColorStop(1, "#ff3020"); g.fillStyle = gr;
  g.beginPath(); g.moveTo(40, angry ? 80 : 100); g.lineTo(220, 130); g.lineTo(220, 170); g.lineTo(40, 150); g.closePath(); g.fill(); g.beginPath(); g.moveTo(472, angry ? 80 : 100); g.lineTo(292, 130); g.lineTo(292, 170); g.lineTo(472, 150); g.closePath(); g.fill(); });
const stickerTex = () => ctex("vf_sticker", 1024, 256, (g) => { g.fillStyle = "#1a3a8a"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = "#ffffff"; g.font = "900 64px Arial"; g.textAlign = "center"; g.fillText("MY CHILD IS AN", 512, 108); g.fillStyle = "#ffd23a"; g.font = "900 84px Arial"; g.fillText("HONOR STUDENT", 512, 200); });
const drumTex = () => ctex("vf_drum", 512, 512, (g) => { g.fillStyle = "#e8e4dc"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#d8541e"; g.lineWidth = 46; for (let k = -2; k < 6; k++) { g.beginPath(); g.moveTo(-50, k * 130); g.lineTo(560, k * 130 + 240); g.stroke(); } });

export class Bot {
  g = new THREE.Group(); body = new THREE.Group();
  paint: THREE.MeshLambertMaterial; trim: THREE.MeshLambertMaterial;
  private parts: { o: THREE.Object3D; car: PT; bot: PT; d: number; spin: T3 }[] = [];
  legL!: THREE.Group; legR!: THREE.Group; armL!: THREE.Group; armR!: THREE.Group; head!: THREE.Group; torso!: THREE.Group; doorL?: THREE.Group; doorR?: THREE.Group;
  drum?: THREE.Mesh; face?: THREE.Mesh; visor?: THREE.Mesh; chuteTip = new THREE.Object3D(); handR = new THREE.Object3D(); doorOpen = 0;
  private baseCol: THREE.Color; private faceLook: "kid" | "bully" | "cool"; private grey = new THREE.Color("#a8a49c");
  constructor(public kind: Kind, color: string, public size = 1, look: "kid" | "bully" | "cool" = "kid", skin = "#f0c8a0", hair = "#5a3a22") {
    this.faceLook = look; this.baseCol = new THREE.Color(color);
    this.paint = lam(`vb_paint_${kind}`, () => ({ color })) as THREE.MeshLambertMaterial;
    this.trim = lam(`vb_trim_${kind}`, () => ({ color: kind === "monster" ? "#2a2a30" : "#3a3c42" })) as THREE.MeshLambertMaterial;
    const chrome = lam("vb_chrome", () => ({ color: "#c8ccd4" })), tyre = lam("vb_tyre", () => ({ color: "#1e1e22" })), glass = new THREE.MeshPhongMaterial({ color: "#20344a", specular: "#9ac8ff", shininess: 90 });
    const lightM = new THREE.MeshBasicMaterial({ color: "#fff6d0" }), tail = new THREE.MeshBasicMaterial({ color: "#ff3a2a" });
    this.g.add(this.body); this.g.scale.setScalar(size);
    const mk = (geo: THREE.BufferGeometry, m: THREE.Material, off: T3 = [0, 0, 0]) => { const me = new THREE.Mesh(geo, m); me.position.set(...off); me.castShadow = true; me.receiveShadow = true; return me; };
    const part = (o: THREE.Object3D, car: Partial<PT>, bot: Partial<PT>, d: number, spin: T3 = [0, 0, 0]) => { this.body.add(o); this.parts.push({ o, car: { p: [0, 0, 0], r: [0, 0, 0], s: one, ...car }, bot: { p: [0, 0, 0], r: [0, 0, 0], s: one, ...bot }, d, spin }); return o; };
    const grp = (...ms: THREE.Object3D[]) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
    const lift = kind === "monster" ? 0.75 : 0, low = kind === "sports" ? -0.3 : 0, len = kind === "mixer" ? 1.6 : 1;
    const wr = kind === "monster" ? 0.78 : kind === "mixer" ? 0.48 : kind === "sports" ? 0.34 : 0.38;
    // torso -> cabin
    this.torso = part(grp(mk(boxGeo(V(-0.6, -0.5, -0.35), V(0.6, 0.5, 0.35)), this.paint), mk(boxGeo(V(-0.45, -0.15, 0.35), V(0.45, 0.32, 0.38)), glass), mk(boxGeo(V(-0.62, 0.45, -0.37), V(0.62, 0.52, 0.37)), this.trim)) as THREE.Group,
      { p: [0, 1.15 + lift + low * 0.6, kind === "mixer" ? 1.55 : -0.3], s: [1.3, kind === "sports" ? 0.55 : 0.9, kind === "mixer" ? 1.6 : kind === "sports" ? 2.4 : 3.6] }, { p: [0, 2.05, 0] }, 0.2, [0, 0, 0]) as THREE.Group;
    // pelvis -> hood / front end (with grill + headlights)
    const pel = grp(mk(boxGeo(V(-0.45, -0.18, -0.28), V(0.45, 0.18, 0.28)), this.paint), mk(boxGeo(V(-0.4, -0.12, 0.28), V(0.4, 0.06, 0.31)), chrome),
      mk(boxGeo(V(-0.44, 0.0, 0.28), V(-0.3, 0.1, 0.32)), lightM), mk(boxGeo(V(0.3, 0.0, 0.28), V(0.44, 0.1, 0.32)), lightM));
    part(pel, { p: [0, 0.72 + lift + low * 0.5, 1.55 * len + (kind === "mixer" ? 0.9 : 0)], s: [2.06, kind === "sports" ? 1.1 : 1.6, 2.0] }, { p: [0, 1.35, 0] }, 0.05, [0, 1, 0]);
    // legs -> rear body (pivot at hip)
    for (const sx of [-1, 1]) {
      const leg = grp(mk(boxGeo(V(-0.19, -1.2, -0.22), V(0.19, 0, 0.22)), this.paint), mk(boxGeo(V(-0.2, -1.22, -0.24), V(0.2, -1.0, 0.3)), this.trim), mk(boxGeo(V(-0.2, -0.75, 0.22), V(0.2, -0.45, 0.26)), this.trim),
        mk(boxGeo(V(-0.12, -0.25, -0.235), V(0.12, -0.14, -0.225)), tail));
      part(leg, { p: [sx * 0.47, 0.98 + lift + low * 0.5, -0.55 * len - (kind === "mixer" ? 0.7 : 0)], r: [Math.PI / 2, 0, 0], s: [2.37, 1.17 * len, kind === "sports" ? 1.0 : 1.55] }, { p: [sx * 0.28, 1.22, 0] }, 0.1 + (sx > 0 ? 0.05 : 0), [0, 0, sx * 2]);
      if (sx < 0) this.legL = leg; else this.legR = leg;
    }
    // arms -> side skirts (pivot at shoulder); the right hand carries a tip (chute nozzle for the mixer)
    for (const sx of [-1, 1]) {
      const arm = grp(mk(boxGeo(V(-0.15, -1.0, -0.17), V(0.15, 0, 0.17)), this.paint), mk(boxGeo(V(-0.17, -1.12, -0.19), V(0.17, -0.9, 0.19)), this.trim));
      if (kind === "mixer" && sx > 0) { const ch = mk(new THREE.CylinderGeometry(0.16, 0.24, 0.7, 12), chrome, [0, -1.35, 0]); arm.add(ch); this.chuteTip.position.set(0, -1.7, 0); arm.add(this.chuteTip); }
      if (sx > 0 && kind !== "mixer") { this.handR.position.set(0, -1.05, 0.1); arm.add(this.handR); }
      part(arm, { p: [sx * 0.9, 0.78 + lift + low * 0.5, 1.2 * len], r: [Math.PI / 2, 0, 0], s: [0.4, 1.6 * len, 1.7] }, { p: [sx * 0.78, 2.45, 0], r: [0, 0, sx * 0.12] }, 0.3 + (sx > 0 ? 0.04 : 0), [sx * 2, 0, 0]);
      if (sx < 0) this.armL = arm; else this.armR = arm;
    }
    // four wheels -> shoulders and knees
    const wg = new THREE.CylinderGeometry(wr, wr, kind === "monster" ? 0.5 : 0.26, 22); const hub = new THREE.CylinderGeometry(wr * 0.45, wr * 0.45, kind === "monster" ? 0.52 : 0.28, 12);
    for (const [k, sx, sz] of [[0, -1, 1], [1, 1, 1], [2, -1, -1], [3, 1, -1]] as [number, number, number][]) {
      const w = grp(mk(wg, tyre), mk(hub, chrome)); w.children.forEach((c) => (c.rotation.z = Math.PI / 2));
      const front = sz > 0;
      part(w, { p: [sx * (0.92 + (kind === "monster" ? 0.25 : 0)), wr, sz * (kind === "mixer" ? 1.9 : 1.35) * (kind === "monster" ? 1.05 : 1)] },
        { p: front ? [sx * (0.9 + wr * 0.3), 2.5, 0] : [sx * 0.52, 0.72, 0.02], s: kind === "monster" ? [0.7, 0.7, 0.7] : one }, 0.15 + k * 0.05, [k % 2 ? 3 : -3, 0, 0]);
    }
    // windshield
    part(mk(boxGeo(V(-0.45, -0.22, -0.015), V(0.45, 0.22, 0.015)), glass), { p: [0, 1.35 + lift + low * 0.4, kind === "mixer" ? 2.35 : 0.95], r: [-0.55, 0, 0], s: [1.8, 1.4, 1] }, { p: [0, 2.48, 0.32], r: [-0.2, 0, 0], s: [0.9, 0.7, 1] }, 0.25);
    // head (kid's bean head) or the mixer's visor head
    const head = new THREE.Group(); this.head = head;
    if (kind === "mixer") {
      head.add(mk(boxGeo(V(-0.42, -0.3, -0.36), V(0.42, 0.34, 0.36)), this.paint)); head.add(mk(boxGeo(V(-0.46, 0.3, -0.4), V(0.46, 0.4, 0.4)), this.trim));
      this.visor = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38), new THREE.MeshBasicMaterial({ map: visorTex(true) })); this.visor.position.set(0, 0.04, 0.365); head.add(this.visor);
      head.add(mk(boxGeo(V(-0.25, -0.26, 0.36), V(0.25, -0.1, 0.39)), chrome));
    } else {
      const skinM = lam("vb_skin_" + look, () => ({ color: skin })), hairM = lam("vb_hair_" + look, () => ({ color: hair }));
      const hs = new THREE.SphereGeometry(0.36, 28, 20); hs.scale(1, 1.08, 0.92); head.add(mk(hs, skinM));
      const cap = new THREE.SphereGeometry(0.375, 28, 14, 0, Math.PI * 2, 0, Math.PI * (look === "bully" ? 0.32 : 0.42)); cap.scale(1, 1.08, 0.94); const hm = mk(cap, hairM); hm.rotation.x = -0.25; head.add(hm);
      this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: faceTex("neutral", look), transparent: true, depthWrite: false })); this.face.position.set(0, -0.02, 0.335); this.face.renderOrder = 3; head.add(this.face);
      head.add(mk(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 12), this.trim, [0, -0.42, 0]));
    }
    part(head, { p: [0, 1.2 + lift, kind === "mixer" ? 1.6 : -0.2], s: [0.02, 0.02, 0.02] }, { p: [0, 2.95, 0] }, 0.55);
    // kind extras
    if (kind === "van") { // sliding doors on the torso sides, cupholder chest, the bumper sticker
      for (const sx of [-1, 1]) {
        const dg = grp(mk(boxGeo(V(-0.03, -0.38, -0.3), V(0.03, 0.38, 0.3)), this.paint), mk(boxGeo(V(-0.035, 0.02, -0.24), V(0.035, 0.3, 0.24)), glass), mk(boxGeo(V(-0.04, -0.1, 0.18), V(0.05, -0.04, 0.26)), chrome));
        part(dg, { p: [sx * 0.97, 1.2, -0.55], s: [1, 1.05, 2.6] }, { p: [sx * 0.64, 2.05, 0.02] }, 0.35); if (sx < 0) this.doorL = dg; else this.doorR = dg;
      }
      const cups = new THREE.Group();
      for (const sx of [-0.22, 0.22]) { cups.add(mk(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 18), this.trim, [sx, 0, 0])); cups.add(mk(new THREE.CylinderGeometry(0.1, 0.085, 0.3, 14), lam("vb_cup", () => ({ color: "#f2f2f2" })), [sx, 0.13, 0]));
        const lid = mk(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 14), lam("vb_lid", () => ({ color: "#d8402a" })), [sx, 0.29, 0]); cups.add(lid); cups.add(mk(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), lam("vb_straw", () => ({ color: "#ffd23a" })), [sx + 0.03, 0.4, 0])); }
      part(cups, { p: [0, 1.3, 0], s: [0.01, 0.01, 0.01] }, { p: [0, 1.82, 0.4] }, 0.5);
      const st = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: stickerTex() })); st.renderOrder = 2;
      part(st, { p: [0, 0.95, -2.09], r: [0, Math.PI, 0], s: [1.2, 1.2, 1] }, { p: [0, 1.36, 0.292] }, 0.4);
    }
    if (kind === "sports") { const sp = grp(mk(boxGeo(V(-0.7, -0.03, -0.18), V(0.7, 0.03, 0.18)), this.trim), mk(boxGeo(V(-0.5, -0.25, -0.04), V(-0.44, 0, 0.04)), this.trim), mk(boxGeo(V(0.44, -0.25, -0.04), V(0.5, 0, 0.04)), this.trim));
      part(sp, { p: [0, 1.15, -2.0] }, { p: [0, 2.75, -0.5], r: [0.6, 0, 0], s: [1.4, 1, 1.4] }, 0.45); }
    if (kind === "monster") { const bar = mk(boxGeo(V(-0.7, -0.05, -0.05), V(0.7, 0.05, 0.05)), chrome); part(bar, { p: [0, 2.15, 0.6] }, { p: [0, 2.62, 0.38] }, 0.4);
      for (const sx of [-1, 1]) part(mk(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 10), chrome), { p: [sx * 0.6, 1.9, -1.6] }, { p: [sx * 0.45, 3.05, -0.3] }, 0.45); }
    if (kind === "mixer") { const dg = new THREE.CylinderGeometry(0.9, 0.7, 2.6, 28, 1); const dm = new THREE.Mesh(dg, lam("vb_drum", () => ({ map: drumTex() }))); dm.castShadow = true; this.drum = dm;
      const dgp = grp(dm); part(dgp, { p: [0, 1.95, -0.6], r: [Math.PI / 2 - 0.2, 0, 0] }, { p: [0, 2.3, -0.95], r: [0.15, 0, 0], s: [0.85, 0.75, 0.85] }, 0.35); }
    void sm;
  }
  /** u: 0 = car, 1 = robot. Animations only act in robot mode. */
  pose(u: number, o: { walk?: number; run?: number; punch?: number; armsUp?: number; lean?: number; tip?: number; drum?: number; door?: number; point?: number; flex?: number; hold?: number } = {}) {
    for (const p of this.parts) {
      const k = sm((u - p.d * 0.6) / 0.55), arc = Math.sin(k * Math.PI);
      p.o.position.set(L(p.car.p[0], p.bot.p[0], k), L(p.car.p[1], p.bot.p[1], k) + arc * 0.35, L(p.car.p[2], p.bot.p[2], k));
      p.o.rotation.set(L(p.car.r[0], p.bot.r[0], k) + p.spin[0] * arc, L(p.car.r[1], p.bot.r[1], k) + p.spin[1] * arc, L(p.car.r[2], p.bot.r[2], k) + p.spin[2] * arc);
      p.o.scale.set(L(p.car.s[0], p.bot.s[0], k), L(p.car.s[1], p.bot.s[1], k), L(p.car.s[2], p.bot.s[2], k));
    }
    const b = sm((u - 0.6) / 0.4);
    if (b > 0) {
      const w = o.walk, r = o.run;
      if (w !== undefined || r !== undefined) { const ph = (w ?? r ?? 0) * Math.PI * 2, amp = r !== undefined ? 0.75 : 0.4;
        this.legL.rotation.x += Math.sin(ph) * amp * b; this.legR.rotation.x -= Math.sin(ph) * amp * b; this.armL.rotation.x -= Math.sin(ph) * amp * 0.9 * b; this.armR.rotation.x += Math.sin(ph) * amp * 0.9 * b;
        this.body.position.y = Math.abs(Math.cos(ph)) * 0.06 * b * (r !== undefined ? 2 : 1); }
      else this.body.position.y = 0;
      if (o.punch) { this.armR.rotation.x -= o.punch * 1.5 * b; this.armR.position.z += o.punch * 0.25 * b; }
      if (o.armsUp) { this.armL.rotation.z -= o.armsUp * 2.6 * b; this.armR.rotation.z += o.armsUp * 2.6 * b; }
      if (o.point) { this.armR.rotation.x -= o.point * 1.55 * b; }
      if (o.hold) { this.armR.rotation.x -= o.hold * 1.0 * b; this.armL.rotation.x -= o.hold * 1.0 * b; this.armL.rotation.z += o.hold * 0.4 * b; this.armR.rotation.z -= o.hold * 0.4 * b; }
      if (o.flex) { this.armL.rotation.z -= o.flex * 1.6 * b; this.armR.rotation.z += o.flex * 1.6 * b; this.armL.rotation.x -= o.flex * 0.4; this.armR.rotation.x -= o.flex * 0.4; }
      this.body.rotation.x = (o.lean ?? 0) * b;
      if (this.doorL && this.doorR) { const d = o.door ?? 0; this.doorL.position.z -= d * 0.5; this.doorR.position.z -= d * 0.5; this.doorL.position.x -= d * 0.04; this.doorR.position.x += d * 0.04; }
    }
    if (this.drum) this.drum.rotation.y = o.drum ?? 0;
    this.g.rotation.z = o.tip ?? 0;
  }
  setFace(e: Face) { if (this.face) (this.face.material as THREE.MeshBasicMaterial).map = faceTex(e, this.faceLook); }
  /** 0 = painted, 1 = solid grey concrete */
  setConcrete(k: number) { this.paint.color.copy(this.baseCol).lerp(this.grey, k); this.trim.color.set("#3a3c42").lerp(this.grey, k * 0.9);
    if (this.face) (this.face.material as THREE.MeshBasicMaterial).color.setScalar(1 - k * 0.45); if (this.visor) (this.visor.material as THREE.MeshBasicMaterial).color.setScalar(1 - k * 0.8); }
}

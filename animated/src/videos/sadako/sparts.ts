// Set pieces for "Her Last Wish Wasn't For Herself" (Sadako Sasaki, Hiroshima 1945-1955): low-poly origami cranes
// (single, hanging strings, piles, a flying flock), the miniature city seen from the sky + the bomber, the bomb, the
// fireball and mushroom cloud, the barber shop (pole, chair, mirror), the hospital pay phone, the running track, the
// Children's Peace Monument with its golden crane, the medicine packets and the bowl of rice with tea.
import * as THREE from "three";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";

const JP = "'IPAexMincho', 'IPAMincho', 'IPAPMincho', 'IPAGothic', 'Noto Serif CJK JP', serif";
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M(k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number]) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = true; me.receiveShadow = true; return me; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const CRANE_COLS = ["#e8443a", "#f2c230", "#3a8ad8", "#3fae6a", "#e87ab0", "#f08a2c", "#7b5ac9", "#ffffff", "#2fb5b0", "#f4b2c4"];

// ---------------- origami cranes ----------------
/** a low-poly folded paper crane (length ~1 along x, nose +x), wings as separate faces so they can flap: geometry with
 *  wing vertices tagged in a "wing" attribute (0 body, 1 left, -1 right) */
export const craneGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => {
  if (g) return g;
  const P: number[] = [], Wg: number[] = [];
  const tri = (a: number[], b: number[], c: number[], w = 0) => { P.push(...a, ...b, ...c); Wg.push(w, w, w); };
  const nose = [0.5, 0.32, 0], head = [0.58, 0.26, 0], tail = [-0.5, 0.3, 0], c0 = [0.1, 0.0, 0], c1 = [-0.1, 0.0, 0], top = [0, 0.12, 0], bot = [0, -0.12, 0];
  // body diamond (two sides)
  for (const z of [0.06, -0.06]) { const m = [0, 0, z]; tri(c0, top, m); tri(top, c1, m); tri(c1, bot, m); tri(bot, c0, m); }
  // neck + head, tail
  tri(c0, nose, [0.06, 0.04, 0.02]); tri(c0, nose, [0.06, 0.04, -0.02]); tri(nose, head, [0.5, 0.28, 0.015]);
  tri(c1, tail, [-0.06, 0.04, 0.02]); tri(c1, tail, [-0.06, 0.04, -0.02]);
  // wings
  tri([0.12, 0.08, 0], [-0.12, 0.08, 0], [0.02, 0.1, 0.55], 1); tri([0.12, 0.08, 0], [-0.12, 0.08, 0], [0.02, 0.1, -0.55], -1);
  g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("wing", new THREE.Float32BufferAttribute(Wg, 1)); g.computeVertexNormals();
  return g; }; })();
const craneMat = (col: string) => M("cr_" + col, () => new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, emissive: new THREE.Color(col).multiplyScalar(0.12) }));
export const crane = (col: string, s = 0.12) => { const m = new THREE.Mesh(craneGeo(), craneMat(col)); m.scale.setScalar(s); m.castShadow = true; return m; };
/** a string of cranes hanging from (x,y,z) down n cranes (senbazuru) */
export const craneString = (n: number, seed: number, s = 0.07) => { const g = new THREE.Group(), th = L("cr_thread", "#e8e2d4");
  g.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, n * s * 0.9, 4), th, [0, -n * s * 0.45, 0]));
  for (let k = 0; k < n; k++) { const c = crane(CRANE_COLS[(seed + k) % CRANE_COLS.length], s); c.position.set(0, -k * s * 0.9 - s * 0.3, 0); c.rotation.y = hh(seed, k) * 6.28; c.rotation.x = -0.15; g.add(c); }
  return g; };
/** a heap of cranes (offerings) */
export const craneHeap = (n: number, r: number, h: number, seed: number) => { const g = new THREE.Group();
  for (let k = 0; k < n; k++) { const a = hh(seed, k) * 6.28, d = Math.sqrt(hh(seed, k + 3)) * r, y = (1 - d / r) * h * hh(seed, k + 7);
    const c = crane(CRANE_COLS[k % CRANE_COLS.length], 0.06 + hh(seed, k + 9) * 0.04); c.position.set(Math.cos(a) * d, y + 0.02, Math.sin(a) * d); c.rotation.set((hh(seed, k + 1) - 0.5) * 1.2, a, (hh(seed, k + 2) - 0.5) * 1.2); g.add(c); }
  return g; };

// ---------------- the miniature city (seen from the sky, 1 unit = 20 m) ----------------
export const miniCity = (seed: number, ruined: boolean) => { const g = new THREE.Group();
  const roof = ["#4a4e56", "#5a3e2e", "#6a6a70", "#3a3e46", "#7a5a40"].map((c, i) => L("mc_r" + i + ruined, ruined ? new THREE.Color(c).lerp(new THREE.Color("#2a2420"), 0.6).getStyle() : c));
  const wall = ["#d8cbb4", "#c9a98c", "#e6dfd0", "#b9b0a2"].map((c, i) => L("mc_w" + i + ruined, ruined ? "#5a4a3a" : c));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), L("mc_g" + ruined, ruined ? "#4a3a2e" : "#7a8a5a")); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 60), L("mc_river", "#5a7a8a", { emissive: "#1a2a30" })); river.rotation.x = -Math.PI / 2; river.rotation.z = 0.35; river.position.set(4, 0.01, 0); g.add(river);
  const road = L("mc_road" + ruined, ruined ? "#3a302a" : "#6a6a6a");
  for (let k = -6; k <= 6; k++) { const r1 = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 50), road); r1.rotation.x = -Math.PI / 2; r1.position.set(k * 3.2, 0.012, 0); g.add(r1); const r2 = r1.clone(); r2.rotation.z = Math.PI / 2; r2.position.set(0, 0.012, k * 3.2); g.add(r2); }
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) for (let q = 0; q < 4; q++) {
    const cx = i * 3.2 + 0.85 + (q % 2) * 1.4, cz = j * 3.2 + 0.85 + Math.floor(q / 2) * 1.4; if (cx * cx + cz * cz > 27 * 27) continue;
    if (Math.abs((cx - 4) * Math.cos(0.35) + cz * Math.sin(0.35)) < 1.6) continue;  // keep the river clear
    const k = (i * 31 + j * 17 + q * 7 + seed) & 1023, w = 0.5 + hh(k, 1) * 0.6, d = 0.5 + hh(k, 2) * 0.6, h = ruined ? 0.05 + hh(k, 3) * 0.12 : 0.18 + hh(k, 3) * (hh(k, 4) < 0.06 ? 1.2 : 0.35);
    if (ruined && hh(k, 5) < 0.55) continue;
    const b = mesh(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)), wall[k % 4], [cx, 0, cz]); b.rotation.y = ruined ? (hh(k, 6) - 0.5) * 0.6 : 0; g.add(b);
    if (!ruined) { const r = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 0.14, 4), roof[k % 5], [cx, h + 0.07, cz]); r.rotation.y = Math.PI / 4; g.add(r); } }
  if (ruined) { const dome = new THREE.Group(); dome.position.set(1.5, 0, -2); g.add(dome);  // the skeleton dome that still stands
    dome.add(mesh(boxGeo(V(-0.5, 0, -0.4), V(0.5, 0.45, 0.4)), L("mc_dw", "#6a5a4a")));
    const dm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M("mc_dome", () => new THREE.MeshLambertMaterial({ color: "#3a3430", wireframe: true }))); dm.position.y = 0.55; dome.add(dm);
    dome.add(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 10, 1, true), L("mc_dd", "#5a4a3a"), [0, 0.5, 0])); }
  return g; };
/** the bomber (tiny, high in the sky) */
export const bomber = () => { const g = new THREE.Group(), sil = L("bm_s", "#c8ccd2");
  g.add(mesh(new THREE.CylinderGeometry(0.12, 0.08, 2.2, 10).rotateZ(Math.PI / 2), sil)); g.add(mesh(boxGeo(V(-0.25, -0.02, -1.6), V(0.25, 0.02, 1.6)), sil));
  g.add(mesh(boxGeo(V(-1.1, -0.01, -0.45), V(-0.85, 0.01, 0.45)), sil)); g.add(mesh(boxGeo(V(-1.1, 0, -0.02), V(-0.85, 0.4, 0.02)), sil));
  for (const z of [-1.0, -0.5, 0.5, 1.0]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8).rotateZ(Math.PI / 2), sil, [0.05, -0.02, z]));
  return g; };
/** the bomb: a dark finned shape (nose down) */
export const bombMesh = () => { const g = new THREE.Group(), dk = M("bb_m", () => new THREE.MeshPhongMaterial({ color: "#3a3e3a", shininess: 30, specular: "#555" }));
  g.add(mesh(new THREE.SphereGeometry(0.25, 16, 12).scale(1, 1.7, 1), dk)); const fin = L("bb_f", "#2a2e2a");
  g.add(mesh(boxGeo(V(-0.22, 0.3, -0.22), V(0.22, 0.62, 0.22)), fin)); for (let k = 0; k < 4; k++) { const f = mesh(boxGeo(V(-0.01, 0.35, -0.3), V(0.01, 0.65, 0.3)), fin); f.rotation.y = k * Math.PI / 4; g.add(f); }
  return g; };
/** the mushroom cloud: a column + a churning cap, each a cluster of puffs (grow with k 0..1) */
export const mushroom = () => { const g = new THREE.Group(), puffs: { m: THREE.Mesh; base: THREE.Vector3; r: number; cap: boolean }[] = [];
  const geo = new THREE.IcosahedronGeometry(1, 1);
  for (let k = 0; k < 90; k++) { const cap = k >= 30, a = hh(k, 1) * 6.28, rr = cap ? 0.4 + hh(k, 2) * 1.0 : hh(k, 2) * 0.3;
    const base = cap ? V(Math.cos(a) * rr * 2.2, 5.2 + (hh(k, 3) - 0.3) * 1.4, Math.sin(a) * rr * 2.2) : V(Math.cos(a) * rr, (k / 30) * 5.0, Math.sin(a) * rr);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: "#d8c8b0", emissive: "#ff8a30", emissiveIntensity: 0.6, transparent: true, opacity: 1 }));
    g.add(m); puffs.push({ m, base, r: cap ? 0.9 + hh(k, 4) * 0.7 : 0.55 + hh(k, 4) * 0.35, cap }); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.18, 8, 40), new THREE.MeshBasicMaterial({ color: "#f4e8d8", transparent: true, opacity: 0.7 })); ring.rotation.x = Math.PI / 2; g.add(ring);
  const fire = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff4d0", transparent: true })); g.add(fire);
  const set = (k: number, t: number) => { // k: 0 flash .. 1 full cloud
    fire.visible = k < 0.35; fire.scale.setScalar(0.3 + k * 9); (fire.material as THREE.MeshBasicMaterial).opacity = 1 - k / 0.35; (fire.material as THREE.MeshBasicMaterial).color.set(k < 0.12 ? "#ffffff" : "#ffb050");
    ring.visible = k > 0.05 && k < 0.9; ring.scale.setScalar(1 + k * 18); (ring.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k);
    const rise = THREE.MathUtils.smoothstep(k, 0.05, 1), heat = 1 - THREE.MathUtils.smoothstep(k, 0.1, 0.9);
    for (const p of puffs) { const on = p.cap ? THREE.MathUtils.smoothstep(k, 0.2, 0.7) : THREE.MathUtils.smoothstep(k, 0.05 + p.base.y * 0.05, 0.4 + p.base.y * 0.05);
      p.m.visible = on > 0.01; const wob = 1 + 0.08 * Math.sin(t * 2 + p.base.x * 3);
      p.m.position.set(p.base.x * (p.cap ? 0.5 + 0.5 * rise : 1) + Math.sin(t * 0.7 + p.r) * 0.1, p.base.y * rise, p.base.z * (p.cap ? 0.5 + 0.5 * rise : 1));
      p.m.scale.setScalar(p.r * on * wob * (0.6 + 0.6 * rise)); const mt = p.m.material as THREE.MeshLambertMaterial; mt.emissiveIntensity = 0.15 + heat * (p.cap ? 0.6 : 0.9); mt.color.set(heat > 0.5 ? "#e8c8a0" : "#a89a8e"); } };
  return { g, set }; };

// ---------------- the barber shop ----------------
export const barberPole = () => { const g = new THREE.Group(); const tex = ctex("bp_stripe", 128, 256, (c) => { c.fillStyle = "#f4f4f4"; c.fillRect(0, 0, 128, 256); const col = ["#d8261e", "#1e4ab0"];
    for (let k = -4; k < 12; k++) { c.fillStyle = col[k & 1]; c.beginPath(); c.moveTo(0, k * 32); c.lineTo(128, k * 32 + 64); c.lineTo(128, k * 32 + 80); c.lineTo(0, k * 32 + 16); c.fill(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 20), new THREE.MeshBasicMaterial({ map: tex })); pole.position.y = 0.35; g.add(pole);
  const cap = L("bp_cap", "#c8c8d0"); g.add(mesh(new THREE.SphereGeometry(0.1, 12, 8), cap, [0, 0.74, 0])); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), cap, [0, -0.02, 0]));
  return { g, tex }; };
export const barberChair = () => { const g = new THREE.Group(), red = M("bc_red", () => new THREE.MeshPhongMaterial({ color: "#8a1e1e", shininess: 40 })), chrome = M("bc_ch", () => new THREE.MeshPhongMaterial({ color: "#d8dce0", shininess: 90, specular: "#ffffff" }));
  g.add(mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.05, 20), chrome, [0, 0.03, 0])); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 10), chrome, [0, 0.25, 0]));
  g.add(mesh(boxGeo(V(-0.28, 0.45, -0.28), V(0.28, 0.6, 0.28)), red)); g.add(mesh(boxGeo(V(-0.28, 0.6, -0.32), V(0.28, 1.25, -0.2)), red));
  for (const x of [-0.3, 0.3]) g.add(mesh(boxGeo(V(x - 0.04, 0.7, -0.25), V(x + 0.04, 0.76, 0.25)), chrome)); return g; };
export const mirrorWall = () => { const g = new THREE.Group(); g.add(mesh(boxGeo(V(-1.4, 0.9, -0.03), V(1.4, 2.0, 0.0)), L("mw_frame", "#5a3e26")));
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.95), M("mw_glass", () => new THREE.MeshPhongMaterial({ color: "#a8b8c0", shininess: 120, specular: "#ffffff" }))).translateY(1.45).translateZ(0.002));
  g.add(mesh(boxGeo(V(-1.4, 0.8, 0), V(1.4, 0.86, 0.3)), L("mw_shelf", "#6a4a2e")));
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10), L("mw_b" + (k % 3), ["#3a7a5a", "#8a6a2a", "#e8e2d6"][k % 3]), [-1.1 + k * 0.42, 0.94, 0.15]));
  return g; };
/** bills + coins on the counter */
export const billsTex = () => ctex("bl_bills", 512, 320, (c, r) => { c.fillStyle = "#6a4a2e"; c.fillRect(0, 0, 512, 320);
  for (let k = 0; k < 5; k++) { c.save(); c.translate(90 + k * 80, 140 + (r() - 0.5) * 60); c.rotate((r() - 0.5) * 0.5); c.fillStyle = "#f4ecd8"; c.fillRect(-60, -80, 120, 160);
    c.fillStyle = "#c83a2e"; c.font = `900 26px ${JP}`; c.fillText("請求書", -44, -46); c.fillStyle = "#4a4a50"; for (let l = 0; l < 6; l++) c.fillRect(-48, -24 + l * 16, 50 + r() * 40, 4); c.fillStyle = "#1c1c22"; c.font = "700 24px monospace"; c.fillText("¥" + (2000 + Math.floor(r() * 9000)), -44, 66); c.restore(); }
  for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? "#c8a050" : "#b8b8c0"; c.beginPath(); c.arc(380 + (r() - 0.5) * 160, 250 + (r() - 0.5) * 60, 14, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,0.3)"; c.stroke(); } });

// ---------------- hospital extras ----------------
/** the pink public telephone on a little stand */
export const payphone = () => { const g = new THREE.Group(), pink = M("pp_pink", () => new THREE.MeshPhongMaterial({ color: "#e86a8a", shininess: 50 })), dk = L("pp_dk", "#2a2a2e");
  g.add(mesh(boxGeo(V(-0.3, 0, -0.25), V(0.3, 0.95, 0.25)), L("pp_stand", "#8a6440"))); g.add(mesh(boxGeo(V(-0.17, 0.95, -0.14), V(0.17, 1.2, 0.14)), pink));
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), L("pp_dial", "#f4f0e8")); dial.position.set(0, 1.09, 0.142); g.add(dial);
  g.add(mesh(boxGeo(V(-0.15, 1.2, -0.03), V(0.15, 1.24, 0.07)), pink)); g.add(mesh(boxGeo(V(-0.04, 1.0, 0.14), V(0.04, 1.03, 0.16)), dk));
  return g; };
export const medsTex = () => ctex("md_meds", 256, 256, (c, r) => { c.clearRect(0, 0, 256, 256);
  for (let k = 0; k < 4; k++) { c.save(); c.translate(70 + (k % 2) * 110, 70 + Math.floor(k / 2) * 110); c.rotate((r() - 0.5) * 0.6); c.fillStyle = "#f8f4ea"; c.fillRect(-42, -42, 84, 84); c.strokeStyle = "#c8c0b0"; c.lineWidth = 3; c.strokeRect(-42, -42, 84, 84);
    c.fillStyle = "#c83a2e"; c.font = `900 20px ${JP}`; c.fillText("薬", -10, -12); c.fillStyle = "#6a6a70"; c.fillRect(-30, 4, 60, 4); c.fillRect(-30, 16, 40, 4); c.restore(); } });
export const bowl = () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.09, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("bw_bowl", () => new THREE.MeshPhongMaterial({ color: "#2a3a5a", side: THREE.DoubleSide, shininess: 60 })), [0, 0.09, 0]));
  const rice = new THREE.Mesh(new THREE.CircleGeometry(0.082, 20), L("bw_rice", "#e8dcb0", { emissive: "#3a3018" })); rice.rotation.x = -Math.PI / 2; rice.position.y = 0.075; g.add(rice);
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), L("bw_ume", "#c83a3a")); s.position.set(0.02, 0.08, 0.01); if (k === 0) g.add(s); }
  return g; };

// ---------------- the running track ----------------
export const track = () => { const tex = ctex("tk_track", 512, 512, (c) => { c.fillStyle = "#b8784e"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#f4f0e8"; c.lineWidth = 8; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(60 + k * 100, 0); c.lineTo(60 + k * 100, 512); c.stroke(); } });
  tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 40), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 2; m.position.y = 0.006; m.receiveShadow = true; return m; };

// ---------------- the Children's Peace Monument ----------------
/** a tall tapered granite tower with a golden crane above the girl's statue on top (the girl is a bronze card added by the world) */
export const monument = () => { const g = new THREE.Group(), gran = L("mn_gran", "#9a948a"), gran2 = L("mn_gran2", "#b8b2a6"), gold = M("mn_gold", () => new THREE.MeshPhongMaterial({ color: "#e8b830", shininess: 90, specular: "#fff0b0", emissive: "#3a2a00" }));
  g.add(mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.25, 32), gran2)); g.add(mesh(new THREE.CylinderGeometry(0.55, 0.85, 3.0, 3), gran, [0, 1.75, 0]));
  for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; const fig = mesh(boxGeo(V(-0.12, 0, -0.06), V(0.12, 0.7, 0.06)), M("mn_br", () => new THREE.MeshPhongMaterial({ color: "#6a4a26", shininess: 50 })), [Math.cos(a) * 0.62, 1.4, Math.sin(a) * 0.62]); fig.rotation.y = -a; g.add(fig); }
  const gc = crane("#e8b830", 0.9); gc.material = gold; gc.position.set(0, 4.55, 0); gc.rotation.set(0, 0.4, 0.15); g.add(gc);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 32, Math.PI), gold); arc.position.set(0, 3.9, 0); g.add(arc);
  // glass booths of offered cranes around the base
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 + 0.3, bx = new THREE.Group(); bx.position.set(Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6); bx.rotation.y = -a + Math.PI / 2; g.add(bx);
    bx.add(mesh(boxGeo(V(-0.7, 0, -0.35), V(0.7, 0.5, 0.35)), gran2));
    for (let s = 0; s < 22; s++) { const st = craneString(8, k * 30 + s, 0.06); st.position.set(-0.6 + (s % 11) * 0.12, 1.55, -0.2 + Math.floor(s / 11) * 0.3); bx.add(st); }
    bx.add(new THREE.Mesh(boxGeo(V(-0.72, 0.5, -0.37), V(0.72, 1.65, 0.37)), M("mn_glass", () => new THREE.MeshPhongMaterial({ color: "#d8e8f0", transparent: true, opacity: 0.15, depthWrite: false, shininess: 100 })))); }
  return g; };

// ---------------- built interiors (so the hospital, corridor and barber shop are real rooms, not floating sets) ----------------
const tileTex = (k: string, a: string, b: string, n = 8) => { const t = ctex("it_" + k, 256, 256, (c) => { const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, 256); c.moveTo(0, i * s); c.lineTo(256, i * s); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** a 1950s hospital wall: cream plaster above, green paint below, a wooden rail between */
const wallTex = (k: string, top: string, low: string) => { const t = ctex("iw_" + k, 256, 512, (c, r) => { c.fillStyle = top; c.fillRect(0, 0, 256, 512); c.fillStyle = low; c.fillRect(0, 330, 256, 182);
    c.fillStyle = "#7a5a3a"; c.fillRect(0, 322, 256, 12); for (let k2 = 0; k2 < 900; k2++) { c.fillStyle = `rgba(0,0,0,${r() * 0.04})`; c.fillRect(r() * 256, r() * 512, 3, 3); } }); t.wrapS = THREE.RepeatWrapping; return t; };
const box = (g: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material) => { const me = new THREE.Mesh(boxGeo(a, b), m); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
/** walls with UVs per metre so the paint band sits at a fixed height */
const wallMat = (k: string, top: string, low: string, w: number) => { const t = wallTex(k, top, low).clone(); t.needsUpdate = true; t.repeat.set(w / 1.4, 1); return new THREE.MeshLambertMaterial({ map: t }); };
const wallPlane = (g: THREE.Group, w: number, h: number, m: THREE.Material, pos: [number, number, number], ry: number) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...pos); me.rotation.y = ry; me.receiveShadow = true; g.add(me); return me; };

/** the hospital room: x -1.8..1.8, z -3.0..2.4, ceiling 2.8; a window hole in the back wall at x -0.9 (1.1 x 1.3, centre y 1.55) */
export const hospitalRoom = () => { const g = new THREE.Group(), H = 2.8, X = 1.8, Z0 = -3.0, Z1 = 2.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshLambertMaterial({ map: (() => { const t = tileTex("hosp", "#b8c4bc", "#d8ddd4"); t.repeat.set(4, 6); return t; })() }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, (Z0 + Z1) / 2); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), L("ir_ceil", "#efeae0")); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (Z0 + Z1) / 2); g.add(ceil);
  const back = new THREE.MeshLambertMaterial({ map: (() => { const t = wallTex("hosp", "#ece4d0", "#8aa898").clone(); t.needsUpdate = true; return t; })() });
  // back wall in four pieces around the window
  const wx0 = -1.45, wx1 = -0.35, wy0 = 0.9, wy1 = 2.2;
  const piece = (x0: number, x1: number, y0: number, y1: number) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), back.clone()); const t = (me.material as THREE.MeshLambertMaterial).map!.clone(); t.needsUpdate = true;
    t.repeat.set((x1 - x0) / 1.4, (y1 - y0) / H); t.offset.set(0, y0 / H); (me.material as THREE.MeshLambertMaterial).map = t; me.position.set((x0 + x1) / 2, (y0 + y1) / 2, Z0); me.receiveShadow = true; g.add(me); };
  piece(-X, wx0, 0, H); piece(wx1, X, 0, H); piece(wx0, wx1, 0, wy0); piece(wx0, wx1, wy1, H);
  wallPlane(g, Z1 - Z0, H, wallMat("hL", "#ece4d0", "#8aa898", Z1 - Z0), [-X, H / 2, (Z0 + Z1) / 2], Math.PI / 2);
  wallPlane(g, Z1 - Z0, H, wallMat("hR", "#ece4d0", "#8aa898", Z1 - Z0), [X, H / 2, (Z0 + Z1) / 2], -Math.PI / 2);
  wallPlane(g, 2 * X, H, wallMat("hF", "#ece4d0", "#8aa898", 2 * X), [0, H / 2, Z1], Math.PI);
  const wood = L("ir_wood", "#7a5a3a"), white = L("ir_white", "#f4f2ec");
  // window frame + sill + cross bars
  box(g, V(wx0 - 0.06, wy0 - 0.06, Z0 - 0.02), V(wx1 + 0.06, wy0, Z0 + 0.12), wood); box(g, V(wx0 - 0.06, wy1, Z0 - 0.02), V(wx1 + 0.06, wy1 + 0.06, Z0 + 0.04), wood);
  for (const x of [wx0 - 0.06, wx1]) box(g, V(x, wy0, Z0 - 0.02), V(x + 0.06, wy1, Z0 + 0.04), wood);
  box(g, V((wx0 + wx1) / 2 - 0.02, wy0, Z0 - 0.01), V((wx0 + wx1) / 2 + 0.02, wy1, Z0 + 0.03), wood); box(g, V(wx0, (wy0 + wy1) / 2 - 0.02, Z0 - 0.01), V(wx1, (wy0 + wy1) / 2 + 0.02, Z0 + 0.03), wood);
  // a white curtain gathered at the window side
  const cur = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 1.5), new THREE.MeshLambertMaterial({ map: ctex("ir_curt", 128, 256, (c) => { c.fillStyle = "#f8f4ec"; c.fillRect(0, 0, 128, 256); c.fillStyle = "rgba(160,150,140,0.35)"; for (let x = 8; x < 128; x += 22) c.fillRect(x, 0, 8, 256); }), side: THREE.DoubleSide }));
  cur.position.set(wx1 + 0.22, 1.55, Z0 + 0.08); g.add(cur); box(g, V(wx0 - 0.3, wy1 + 0.12, Z0 + 0.04), V(wx1 + 0.45, wy1 + 0.15, Z0 + 0.1), L("ir_rail", "#c8c8c8"));
  // ceiling lights
  for (const z of [-1.6, 0.6]) { box(g, V(-0.5, H - 0.08, z - 0.12), V(0.5, H, z + 0.12), white); const lt = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.18), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); lt.rotation.x = Math.PI / 2; lt.position.set(0, H - 0.085, z); g.add(lt); }
  // the door on the left wall, a sink, a clock, an IV stand, a chair, a cabinet
  box(g, V(-X, 0, -0.1), V(-X + 0.04, 2.1, 0.85), L("ir_door", "#9a7a54")); box(g, V(-X + 0.04, 1.0, 0.7), V(-X + 0.08, 1.06, 0.78), L("ir_knob", "#c8b070"));
  box(g, V(-X, 2.1, -0.16), V(-X + 0.06, 2.18, 0.91), wood);
  box(g, V(-X + 0.02, 0.8, -2.55), V(-X + 0.5, 0.95, -2.1), white); box(g, V(-X + 0.02, 0, -2.45), V(-X + 0.12, 0.8, -2.2), white);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ map: ctex("ir_clock", 128, 128, (c) => { c.fillStyle = "#f8f4ea"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = "#2a2a2a"; c.lineWidth = 6; c.stroke();
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.fillStyle = "#2a2a2a"; c.fillRect(64 + Math.cos(a) * 48 - 2, 64 + Math.sin(a) * 48 - 2, 5, 5); } c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(92, 70); c.stroke(); }) }));
  clock.position.set(0.9, 2.25, Z0 + 0.01); g.add(clock);
  const iv = new THREE.Group(); iv.position.set(-0.75, 0, -2.2); g.add(iv); const steel = L("ir_steel", "#c8ccd2");
  iv.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 8), steel, [0, 0.95, 0])); iv.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 5), steel, [0, 0.02, 0]));
  iv.add(mesh(boxGeo(V(-0.06, 1.62, -0.025), V(0.06, 1.82, 0.025)), M("ir_bag", () => new THREE.MeshPhongMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.7 }))));
  const tube = new THREE.CatmullRomCurve3([V(0, 1.62, 0), V(0.1, 1.3, 0.05), V(0.45, 1.0, 0.1), V(0.7, 0.85, 0.1)]); iv.add(mesh(new THREE.TubeGeometry(tube, 20, 0.004, 4), M("ir_tube", () => new THREE.MeshBasicMaterial({ color: "#d8e8f0" }))));
  const chair = new THREE.Group(); chair.position.set(1.15, 0, -1.35); chair.rotation.y = -0.6; g.add(chair);
  box(chair, V(-0.22, 0.42, -0.22), V(0.22, 0.46, 0.22), wood); box(chair, V(-0.22, 0.46, -0.24), V(0.22, 0.9, -0.2), wood); for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(chair, V(x - 0.02, 0, z - 0.02), V(x + 0.02, 0.42, z + 0.02), wood);
  box(g, V(1.3, 0, -2.95), V(1.78, 1.1, -2.45), L("ir_cab", "#d8d0c0"));
  for (let k = 0; k < 3; k++) box(g, V(1.32, 0.15 + k * 0.33, -2.44), V(1.76, 0.17 + k * 0.33, -2.43), wood);
  return g; };

/** the hospital corridor: x -1.3..1.3, z 2.5..-14, doors along both walls, lights, a bench, a bright window at the end */
export const corridor = () => { const g = new THREE.Group(), H = 2.8, X = 1.3, Z0 = -14, Z1 = 2.5;
  const fl = (() => { const t = tileTex("corr", "#a8b0a8", "#c8ccc4"); t.repeat.set(3, 18); return t; })();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshLambertMaterial({ map: fl })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, (Z0 + Z1) / 2); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), L("ic_ceil", "#efeae0")); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (Z0 + Z1) / 2); g.add(ceil);
  for (const sx of [-1, 1]) wallPlane(g, Z1 - Z0, H, wallMat("c" + sx, "#ece4d0", "#8aa898", Z1 - Z0), [sx * X, H / 2, (Z0 + Z1) / 2], -sx * Math.PI / 2);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, H), new THREE.MeshBasicMaterial({ map: ctex("ic_end", 256, 280, (c) => { c.fillStyle = "#ece4d0"; c.fillRect(0, 0, 256, 280); const gr = c.createLinearGradient(0, 40, 0, 220); gr.addColorStop(0, "#d8ecff"); gr.addColorStop(1, "#fff4e0"); c.fillStyle = gr; c.fillRect(60, 40, 136, 170);
    c.fillStyle = "#f4b2c4"; for (let k = 0; k < 30; k++) { c.beginPath(); c.arc(70 + hh(k, 1) * 116, 150 + hh(k, 2) * 60, 8 + hh(k, 3) * 10, 0, 7); c.fill(); } c.strokeStyle = "#7a5a3a"; c.lineWidth = 8; c.strokeRect(60, 40, 136, 170); c.beginPath(); c.moveTo(128, 40); c.lineTo(128, 210); c.stroke(); }) }));
  end.position.set(0, H / 2, Z0); g.add(end);
  const door = L("ic_door", "#9a7a54"), wood = L("ic_wood", "#7a5a3a"), white = L("ic_white", "#f4f2ec");
  for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) { const z = 0.5 - k * 3.6 + (sx > 0 ? 1.6 : 0); box(g, V(sx * X - 0.03, 0, z - 0.45), V(sx * X + 0.03, 2.1, z + 0.45), door); box(g, V(sx * X - 0.04, 2.1, z - 0.5), V(sx * X + 0.04, 2.18, z + 0.5), wood);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshBasicMaterial({ map: ctex("ic_pl" + k + sx, 128, 44, (c) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, 128, 44); c.fillStyle = "#2a2a30"; c.font = `700 30px ${JP}`; c.textAlign = "center"; c.fillText(`${(sx > 0 ? 201 : 202) + k * 2}`, 64, 34); }) }));
    plate.position.set(sx * (X - 0.04), 1.85, z + 0.62); plate.rotation.y = -sx * Math.PI / 2; g.add(plate); }
  for (let k = 0; k < 6; k++) { const z = 1.2 - k * 2.6; box(g, V(-0.4, H - 0.06, z - 0.1), V(0.4, H, z + 0.1), white); const lt = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.14), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); lt.rotation.x = Math.PI / 2; lt.position.set(0, H - 0.065, z); g.add(lt); }
  const bench = new THREE.Group(); bench.position.set(1.05, 0, -3.4); g.add(bench); box(bench, V(-0.2, 0.42, -0.8), V(0.2, 0.47, 0.8), wood); box(bench, V(0.16, 0.47, -0.8), V(0.22, 0.85, 0.8), wood); for (const z of [-0.7, 0.7]) box(bench, V(-0.18, 0, z - 0.03), V(0.18, 0.42, z + 0.03), wood);
  return g; };

/** the barber shop room: dark wood walls, a checker floor, a night window on the left wall */
export const barberRoom = () => { const g = new THREE.Group(), H = 2.7, X = 2.0, Z0 = -2.35, Z1 = 2.4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshLambertMaterial({ map: (() => { const t = tileTex("barb", "#1e1e22", "#e8e2d4", 8); t.repeat.set(3, 3.5); return t; })() }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, (Z0 + Z1) / 2); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), L("ib_ceil", "#d8cfbf")); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (Z0 + Z1) / 2); g.add(ceil);
  const wm = (k: string, w: number) => wallMat(k, "#d8c8a8", "#6a4a2e", w);
  wallPlane(g, 2 * X, H, wm("bB", 2 * X), [0, H / 2, Z0 - 0.01], 0); wallPlane(g, Z1 - Z0, H, wm("bL", Z1 - Z0), [-X, H / 2, (Z0 + Z1) / 2], Math.PI / 2);
  wallPlane(g, Z1 - Z0, H, wm("bR", Z1 - Z0), [X, H / 2, (Z0 + Z1) / 2], -Math.PI / 2); wallPlane(g, 2 * X, H, wm("bF", 2 * X), [0, H / 2, Z1], Math.PI);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ map: ctex("ib_win", 256, 214, (c) => { c.fillStyle = "#141c34"; c.fillRect(0, 0, 256, 214); c.fillStyle = "#ffd890"; for (let k = 0; k < 14; k++) c.fillRect(hh(k, 1) * 240, 120 + hh(k, 2) * 80, 8, 10);
    c.fillStyle = "#f8f0d0"; c.beginPath(); c.arc(200, 50, 18, 0, 7); c.fill(); c.strokeStyle = "#5a3e26"; c.lineWidth = 12; c.strokeRect(0, 0, 256, 214); c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 214); c.stroke(); }) }));
  win.position.set(-X + 0.01, 1.55, -0.6); win.rotation.y = Math.PI / 2; g.add(win);
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), new THREE.MeshLambertMaterial({ map: ctex("ib_cal", 128, 176, (c) => { c.fillStyle = "#f4ecd8"; c.fillRect(0, 0, 128, 176); c.fillStyle = "#c83a2e"; c.fillRect(0, 0, 128, 40); c.fillStyle = "#fff"; c.font = "700 26px monospace"; c.fillText("1955", 30, 30);
    c.fillStyle = "#2a2a30"; for (let k = 0; k < 30; k++) c.fillRect(10 + (k % 7) * 16, 56 + Math.floor(k / 7) * 22, 9, 9); }) }));
  cal.position.set(X - 0.01, 1.7, -1.4); cal.rotation.y = -Math.PI / 2; g.add(cal);
  return g; };

// ---------------- the river street with a streetcar (Hiroshima) ----------------
/** a green-and-cream streetcar (Hiroshima's trams); front at -z */
export const tram = () => { const g = new THREE.Group(), green = M("tm_g", () => new THREE.MeshPhongMaterial({ color: "#2e6a4a", shininess: 40 })), cream = M("tm_c", () => new THREE.MeshPhongMaterial({ color: "#efe6cc", shininess: 30 })), dk = L("tm_dk", "#1e1e22");
  const glass = M("tm_gl", () => new THREE.MeshLambertMaterial({ color: "#ffe6b0", emissive: "#5a4a28" }));
  box(g, V(-1.1, 0.25, -5), V(1.1, 1.3, 5), green); box(g, V(-1.1, 1.3, -5), V(1.1, 2.2, 5), cream); box(g, V(-1.15, 2.2, -5.1), V(1.15, 2.4, 5.1), dk);
  for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), glass); w.position.set(sx * 1.105, 1.75, -4.1 + k * 1.35); w.rotation.y = sx * Math.PI / 2; g.add(w); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), glass); fw.position.set(0, 1.78, -5.005); fw.rotation.y = Math.PI; g.add(fw);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.22), new THREE.MeshBasicMaterial({ map: ctex("tm_sign", 256, 56, (c) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, 256, 56); c.fillStyle = "#1c1c22"; c.font = `900 40px ${JP}`; c.textAlign = "center"; c.fillText("広島駅", 128, 44); }) }));
  sign.position.set(0, 2.3, -5.11); sign.rotation.y = Math.PI; g.add(sign);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), new THREE.MeshBasicMaterial({ color: "#fff6d8" })); hl.position.set(0, 0.8, -5.01); hl.rotation.y = Math.PI; g.add(hl);
  for (const z of [-3.5, 3.5]) { box(g, V(-0.9, 0.0, z - 0.8), V(0.9, 0.3, z + 0.8), dk); }
  const pg = new THREE.Group(); pg.position.set(0, 2.4, 0); g.add(pg); for (const s of [-1, 1]) { const arm = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), dk); arm.position.set(0, 0.45, s * 0.3); arm.rotation.x = s * 0.6; pg.add(arm); } box(pg, V(-0.6, 0.9, -0.05), V(0.6, 0.95, 0.05), dk);
  return g; };
/** the river side of the street: a stone embankment, an iron railing, the water, and the far bank */
export const riverside = () => { const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(24, 60), new THREE.MeshLambertMaterial({ color: "#4a7a8a", emissive: "#14303a", map: ctex("rv_w", 256, 256, (c, r) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "40,80,100"},${r() * 0.4})`; c.fillRect(r() * 256, r() * 256, 10 + r() * 30, 2); } }) }));
  water.rotation.x = -Math.PI / 2; water.position.set(15, -0.8, -20); g.add(water);
  box(g, V(2.6, -0.8, -50), V(3.0, 0.05, 10), L("rv_stone", "#8a867c"));
  const iron = L("rv_iron", "#2a2a2e"); box(g, V(2.75, 0.9, -50), V(2.82, 0.95, 10), iron); box(g, V(2.75, 0.5, -50), V(2.82, 0.53, 10), iron);
  for (let z = 10; z > -50; z -= 1.2) box(g, V(2.74, 0.05, z - 0.03), V(2.83, 0.95, z + 0.03), iron);
  for (let k = 0; k < 10; k++) { const h = 1.5 + hh(k, 1) * 3; box(g, V(26, -0.8, -40 + k * 5), V(29, h, -36 + k * 5), L("rv_far" + (k % 3), ["#c8b8a0", "#a8a49c", "#d8cbb4"][k % 3])); }
  return g; };

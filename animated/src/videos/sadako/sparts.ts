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

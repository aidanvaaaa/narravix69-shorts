// Set pieces for "The Mother's Last Text" (Sichuan, May 12 2008): a mountain town of tiled apartment blocks with shop
// signs and laundry on the balconies, the mother's apartment (crib, sofa, wall clock at 2:28, 2008 calendar, window on
// the mountains), concrete rubble with rebar and slabs, rescue gear, the baby in a red-and-yellow quilt, and the phone
// whose screen shows her message.
import * as THREE from "three";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen } from "../bridge/toon";

export const ZH = "'Noto Sans CJK SC', 'Noto Serif CJK SC', 'IPAGothic', sans-serif";
const INK = "#241726";
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M(k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number]) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = true; me.receiveShadow = true; return me; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const box = (g: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material) => { const me = mesh(boxGeo(a, b), m); g.add(me); return me; };

// ---------------- the town ----------------
const facadeTex = (seed: number, floors: number) => ctex("qf_" + seed + "_" + floors, 256, 64 * floors, (c, r) => {
  c.fillStyle = ["#e8e2d4", "#dcd8cc", "#ece4dc", "#d8dcdc"][seed % 4]; c.fillRect(0, 0, 256, 64 * floors);
  for (let y = 0; y < 64 * floors; y += 8) { c.fillStyle = "rgba(0,0,0,0.04)"; c.fillRect(0, y, 256, 1); }
  for (let f = 0; f < floors; f++) for (let k = 0; k < 4; k++) { const x = 14 + k * 60, y = f * 64 + 14; c.fillStyle = r() < 0.3 ? "#f4e2b0" : "#4a6a8a"; c.fillRect(x, y, 40, 34); c.strokeStyle = "#f4f4f4"; c.lineWidth = 4; c.strokeRect(x, y, 40, 34);
    c.fillStyle = "#bcb8ae"; c.fillRect(x - 6, y + 34, 52, 8); // balcony slab
    if (r() < 0.35) { for (let n = 0; n < 3; n++) { c.fillStyle = ["#e8443a", "#3a8ad8", "#f2c230", "#ffffff"][Math.floor(r() * 4)]; c.fillRect(x + 4 + n * 12, y + 20, 8, 14); } } } });
const SHOPS = ["超市", "饭店", "手机", "药店", "理发", "茶馆"];
/** a 5-floor tiled apartment block with a shop on the ground floor (front faces +z) */
export const block = (seed: number, w = 6, d = 6, floors = 5) => { const g = new THREE.Group(), h = floors * 2.8;
  const ft = facadeTex(seed, floors); const fm = new THREE.MeshLambertMaterial({ map: ft }), side = L("qb_side" + (seed % 4), ["#e8e2d4", "#dcd8cc", "#ece4dc", "#d8dcdc"][seed % 4]);
  const b = mesh(new THREE.BoxGeometry(w, h, d), [side, side, L("qb_roof", "#8a8680"), side, fm, side]); b.position.y = h / 2 + 3; g.add(b);
  box(g, V(-w / 2, 0, -d / 2), V(w / 2, 3, d / 2), L("qb_ground", "#b8b2a6"));
  box(g, V(-w / 2 + 0.3, 0.1, d / 2), V(w / 2 - 0.3, 2.4, d / 2 + 0.02), M("qb_glass", () => new THREE.MeshLambertMaterial({ color: "#4a5a6a", emissive: "#1a2228" })));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.8, 0.6), M("qb_sign" + seed, () => new THREE.MeshBasicMaterial({ map: ctex("qb_signT" + seed, 320, 60, (c) => { c.fillStyle = ["#c8261e", "#1e5ab0", "#2a8a4a", "#e8a020"][seed % 4]; c.fillRect(0, 0, 320, 60);
    c.fillStyle = "#ffffff"; c.font = `900 44px ${ZH}`; c.textAlign = "center"; c.fillText(SHOPS[seed % SHOPS.length], 160, 46); }) })));
  sign.position.set(0, 2.7, d / 2 + 0.03); g.add(sign);
  box(g, V(-w / 2 - 0.05, h + 3, -d / 2 - 0.05), V(w / 2 + 0.05, h + 3.25, d / 2 + 0.05), L("qb_parapet", "#a8a49a"));
  return { g, body: b }; };
export const townGround = () => { const g = new THREE.Group(); const t = ctex("qt_road", 256, 256, (c, r) => { c.fillStyle = "#5a5a5e"; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 2000; k++) { c.fillStyle = `rgba(0,0,0,${r() * 0.2})`; c.fillRect(r() * 256, r() * 256, 2, 2); } c.fillStyle = "#e8e0c8"; for (let y = 0; y < 256; y += 64) c.fillRect(124, y, 8, 32); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 8); const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 80), new THREE.MeshLambertMaterial({ map: t })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -30); road.receiveShadow = true; g.add(road);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), L("qt_walk", "#9a968c")); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.0, -30); walk.receiveShadow = true; g.add(walk);
  return g; };

// ---------------- the apartment ----------------
export const clockTex = (h: number, m: number) => ctex(`qc_${h}_${m}`, 128, 128, (c) => { c.fillStyle = "#f8f4ea"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = "#2a2a2a"; c.lineWidth = 6; c.stroke();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.fillStyle = "#2a2a2a"; c.fillRect(64 + Math.cos(a) * 48 - 2, 64 + Math.sin(a) * 48 - 2, 5, 5); }
  const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = m / 60 * Math.PI * 2 - Math.PI / 2; c.lineCap = "round";
  c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(ha) * 28, 64 + Math.sin(ha) * 28); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(ma) * 44, 64 + Math.sin(ma) * 44); c.stroke(); });
/** the room: x -2.2..2.2, z -2.6..2.6, ceiling 2.7; window on the back wall at x 0.6 */
export const apartment = () => { const g = new THREE.Group(), H = 2.7, X = 2.2, Z0 = -2.6, Z1 = 2.6;
  const wall = L("qa_wall", "#f2e8d8"), wood = L("qa_wood", "#8a5a36"), white = L("qa_white", "#f4f2ec");
  const floorT = ctex("qa_floor", 256, 256, (c, r) => { for (let y = 0; y < 256; y += 32) { c.fillStyle = `hsl(28,40%,${42 + r() * 8}%)`; c.fillRect(0, y, 256, 31); c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y + 31, 256, 1); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshLambertMaterial({ map: floorT })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 0); floor.receiveShadow = true; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), L("qa_ceil", "#f8f4ec")); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil);
  const wx0 = -0.1, wx1 = 1.4, wy0 = 0.9, wy1 = 2.1;
  const piece = (x0: number, x1: number, y0: number, y1: number) => { const me = mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wall); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, Z0); g.add(me); };
  piece(-X, wx0, 0, H); piece(wx1, X, 0, H); piece(wx0, wx1, 0, wy0); piece(wx0, wx1, wy1, H);
  for (const [w, pos, ry] of [[Z1 - Z0, [-X, H / 2, 0], Math.PI / 2], [Z1 - Z0, [X, H / 2, 0], -Math.PI / 2], [2 * X, [0, H / 2, Z1], Math.PI]] as [number, [number, number, number], number][]) { const me = mesh(new THREE.PlaneGeometry(w, H), wall); me.position.set(...pos); me.rotation.y = ry; g.add(me); }
  box(g, V(-X, 0, Z0), V(X, 0.1, Z0 + 0.02), wood);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), new THREE.MeshBasicMaterial({ map: ctex("qa_view", 256, 200, (c) => { const gr = c.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#8ab8e0"); gr.addColorStop(1, "#e8f0f0"); c.fillStyle = gr; c.fillRect(0, 0, 256, 200);
    c.fillStyle = "#6a8a5a"; c.beginPath(); c.moveTo(0, 140); for (let x = 0; x <= 256; x += 16) c.lineTo(x, 70 + Math.sin(x * 0.05) * 30 + Math.sin(x * 0.13) * 12); c.lineTo(256, 200); c.lineTo(0, 200); c.fill();
    c.fillStyle = "#4a6a3a"; c.beginPath(); c.moveTo(0, 170); for (let x = 0; x <= 256; x += 16) c.lineTo(x, 120 + Math.sin(x * 0.08 + 1) * 18); c.lineTo(256, 200); c.lineTo(0, 200); c.fill();
    for (let k = 0; k < 8; k++) { c.fillStyle = "#e8e2d4"; c.fillRect(10 + k * 32, 150 - (k % 3) * 10, 24, 50); c.fillStyle = "#4a6a8a"; for (let y = 0; y < 4; y++) c.fillRect(14 + k * 32, 156 - (k % 3) * 10 + y * 11, 16, 6); } }) }));
  view.position.set((wx0 + wx1) / 2, (wy0 + wy1) / 2, Z0 - 0.02); g.add(view);
  box(g, V(wx0 - 0.06, wy0 - 0.06, Z0 - 0.02), V(wx1 + 0.06, wy0, Z0 + 0.1), white); box(g, V(wx0 - 0.06, wy1, Z0 - 0.02), V(wx1 + 0.06, wy1 + 0.06, Z0 + 0.04), white);
  for (const x of [wx0 - 0.06, (wx0 + wx1) / 2 - 0.03, wx1]) box(g, V(x, wy0, Z0 - 0.02), V(x + 0.06, wy1, Z0 + 0.04), white);
  // sofa, crib, low table with cups, TV cabinet, plant
  const sofa = L("qa_sofa", "#6a8aa8"); box(g, V(-2.1, 0, -1.9), V(-1.3, 0.45, -0.1), sofa); box(g, V(-2.2, 0.45, -1.9), V(-1.95, 0.95, -0.1), sofa);
  const crib = new THREE.Group(); crib.position.set(1.4, 0, -1.6); g.add(crib); const cw = L("qa_crib", "#f0d8b0");
  box(crib, V(-0.5, 0.35, -0.3), V(0.5, 0.42, 0.3), cw); for (let k = 0; k <= 10; k++) for (const z of [-0.3, 0.3]) box(crib, V(-0.5 + k * 0.1 - 0.01, 0.42, z - 0.01), V(-0.5 + k * 0.1 + 0.01, 0.95, z + 0.01), cw);
  for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) box(crib, V(x - 0.025, 0, z - 0.025), V(x + 0.025, 1.0, z + 0.025), cw);
  box(crib, V(-0.48, 0.42, -0.28), V(0.48, 0.5, 0.28), L("qa_mat", "#f8e8f0"));
  const table = new THREE.Group(); table.position.set(-0.6, 0, -0.6); g.add(table); box(table, V(-0.5, 0.38, -0.3), V(0.5, 0.42, 0.3), wood); for (const x of [-0.45, 0.45]) for (const z of [-0.25, 0.25]) box(table, V(x - 0.02, 0, z - 0.02), V(x + 0.02, 0.38, z + 0.02), wood);
  const cups: THREE.Mesh[] = []; for (let k = 0; k < 3; k++) { const cp = mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 12), L("qa_cup" + k, ["#f4f4f4", "#e8443a", "#3a8ad8"][k]), [-0.25 + k * 0.2, 0.465, (k % 2) * 0.1]); table.add(cp); cups.push(cp); }
  box(g, V(-0.3, 0, -2.58), V(-1.9 + 0.6, 0.55, -2.25), wood); const tv = mesh(boxGeo(V(-0.4, 0, -0.06), V(0.4, 0.5, 0.06)), L("qa_tv", "#1a1a1e"), [-1.0 + 0.3, 0.55, -2.4]); g.add(tv);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshBasicMaterial({ map: clockTex(2, 27) })); clock.position.set(-1.2, 2.15, Z0 + 0.01); g.add(clock);
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), new THREE.MeshLambertMaterial({ map: ctex("qa_cal", 128, 176, (c) => { c.fillStyle = "#f8f4ea"; c.fillRect(0, 0, 128, 176); c.fillStyle = "#c8261e"; c.fillRect(0, 0, 128, 44); c.fillStyle = "#fff"; c.font = "700 22px sans-serif"; c.textAlign = "center"; c.fillText("2008 · 5", 64, 30);
    c.fillStyle = "#2a2a30"; for (let k = 0; k < 31; k++) { const x = 12 + (k % 7) * 16, y = 60 + Math.floor(k / 7) * 22; if (k === 11) { c.fillStyle = "#c8261e"; c.beginPath(); c.arc(x + 4, y + 4, 9, 0, 7); c.fill(); c.fillStyle = "#2a2a30"; } c.fillRect(x, y, 8, 8); } }) }));
  cal.position.set(-X + 0.01, 1.6, -1.0); cal.rotation.y = Math.PI / 2; g.add(cal);
  const lampG = new THREE.Group(); lampG.position.set(0, H, -0.4); g.add(lampG); lampG.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.5, 4), L("qa_cord", "#2a2a2a"), [0, -0.25, 0]));
  lampG.add(mesh(new THREE.ConeGeometry(0.22, 0.2, 16, 1, true), M("qa_shade", () => new THREE.MeshLambertMaterial({ color: "#f4e2b0", side: THREE.DoubleSide, emissive: "#5a4a20" })), [0, -0.55, 0]));
  return { g, cups, lamp: lampG, clock }; };

// ---------------- the rubble ----------------
const concreteTex = () => { const t = ctex("qr_conc", 256, 256, (c, r) => { c.fillStyle = "#9a968e"; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 2500; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "50,48,44" : "210,206,198"},${r() * 0.25})`; c.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4); }
  c.strokeStyle = "rgba(40,36,32,0.5)"; c.lineWidth = 2; for (let k = 0; k < 8; k++) { c.beginPath(); let x = r() * 256, y = r() * 256; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** a field of broken slabs, chunks, rebar and dust: the collapsed building */
export const rubble = (seed: number, r = 6) => { const g = new THREE.Group(), conc = new THREE.MeshLambertMaterial({ map: concreteTex() }), rebar = L("qr_rebar", "#5a3e2a"), dust = L("qr_dust", "#a8a094");
  const ground = new THREE.Mesh(new THREE.CircleGeometry(r * 2.4, 32), dust); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.01; ground.receiveShadow = true; g.add(ground);
  const clear = (x: number, z: number) => z > -1.7 && Math.abs(x) < 4.8;   // keep the rescuers + camera area open  // keep the rescuers + camera area open
  for (let k = 0; k < 40; k++) { const a = hh(seed, k) * 6.28, d = 1.6 + hh(seed, k + 3) * r, w = 1 + hh(seed, k + 5) * 2.4, l = 1 + hh(seed, k + 7) * 2.2;
    if (clear(Math.cos(a) * d, Math.sin(a) * d - 1.5)) continue;
    const s = mesh(new THREE.BoxGeometry(w, 0.22, l), conc, [Math.cos(a) * d, 0.2 + hh(seed, k + 9) * 1.4, Math.sin(a) * d - 1.5]); s.rotation.set((hh(seed, k + 11) - 0.5) * 1.2, hh(seed, k + 13) * 3, (hh(seed, k + 15) - 0.5) * 1.0); g.add(s);
    if (k % 3 === 0) for (let n = 0; n < 4; n++) { const rb = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8 + hh(k, n) * 0.6, 4), rebar, [s.position.x + (n - 1.5) * 0.15, s.position.y + 0.3, s.position.z]); rb.rotation.set(hh(k, n + 1) - 0.5, 0, hh(k, n + 2) - 0.5); g.add(rb); } }
  for (let k = 0; k < 60; k++) { const x = (hh(seed, k + 41) - 0.5) * r * 2, z = (hh(seed, k + 42) - 0.5) * r * 1.6 - 1.5; if (clear(x, z) && Math.abs(x) < 2.2) continue; g.add(mesh(new THREE.DodecahedronGeometry(0.1 + hh(seed, k + 40) * 0.25, 0), conc, [x, 0.08, z])); }
  // a standing broken wall with exposed floors in the back
  const wall = mesh(boxGeo(V(-3, 0, -0.15), V(3, 6, 0.15)), conc, [0, 0, -r - 1]); wall.rotation.z = 0.04; g.add(wall);
  return g; };
/** the slab resting over the mother (a shallow lean-to of broken floor) */
export const slab = () => { const g = new THREE.Group(), conc = new THREE.MeshLambertMaterial({ map: concreteTex() }); const s = mesh(new THREE.BoxGeometry(2.4, 0.2, 1.6), conc, [0, 1.25, 0]); s.rotation.z = 0.12; g.add(s);
  g.add(mesh(boxGeo(V(-1.3, 0, -0.5), V(-0.9, 1.15, 0.5)), conc)); g.add(mesh(boxGeo(V(0.9, 0, -0.6), V(1.3, 1.35, 0.4)), conc)); return g; };
/** a phone with her message on the screen; n words of the message shown */
const MSG = ["Dear", "baby,", "if", "you", "survive,", "please", "remember", "that", "I", "love", "you."];
export const MSG_N = MSG.length;
export const phoneTex = (n: number, glow = 1) => ctex("qp_msg" + n + "_" + glow, 256, 480, (c) => { c.fillStyle = "#121418"; c.fillRect(0, 0, 256, 480);
  const gr = c.createLinearGradient(0, 40, 0, 440); gr.addColorStop(0, "#dfe8f4"); gr.addColorStop(1, "#c8d4e4"); c.fillStyle = gr; c.fillRect(14, 40, 228, 400);
  c.fillStyle = "#2a3a5a"; c.fillRect(14, 40, 228, 34); c.fillStyle = "#fff"; c.font = "700 18px sans-serif"; c.fillText("短信  Message", 26, 63);
  c.fillStyle = "#1c1c22"; c.font = `700 26px ${ZH}`; c.fillText("亲爱的宝贝,", 26, 112); c.font = `600 22px ${ZH}`; c.fillText("如果你能活着,", 26, 146); c.fillText("一定要记住", 26, 178); c.fillText("我爱你", 26, 210);
  c.font = "700 25px sans-serif"; let x = 26, y = 268; for (let k = 0; k < Math.min(n, MSG.length); k++) { const w = c.measureText(MSG[k] + " ").width; if (x + w > 232) { x = 26; y += 34; } c.fillStyle = k >= 8 ? "#c8261e" : "#1c1c22"; c.fillText(MSG[k], x, y); x += w; }
  if (n < MSG.length) { c.fillStyle = "#3a6ad8"; c.fillRect(x, y - 22, 3, 26); }
  c.fillStyle = "#3a3a40"; c.beginPath(); c.arc(128, 462, 11, 0, 7); c.fill(); });
export const phone = () => { const g = new THREE.Group(); g.add(mesh(boxGeo(V(-0.035, -0.065, -0.006), V(0.035, 0.065, 0.006)), M("qp_body", () => new THREE.MeshPhongMaterial({ color: "#2a2c32", shininess: 80 }))));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.12), new THREE.MeshBasicMaterial({ map: phoneTex(0) })); scr.position.z = 0.0065; g.add(scr); return { g, scr }; };

// ---------------- painted cards ----------------
/** the baby asleep in a red-and-yellow quilt (256 x 256 card) */
export const drawBaby = (awake = false) => (p: Pen) => { const g = p.g; g.save(); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = "round";
  g.fillStyle = "#d8342a"; g.beginPath(); g.ellipse(128, 150, 96, 78, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#f2c230"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(70 + (k % 3) * 58, 150 + Math.floor(k / 3) * 40 - 10, 12, 0, 7); g.fill(); }
  g.fillStyle = "#f2c230"; g.beginPath(); g.moveTo(40, 120); g.quadraticCurveTo(128, 70, 216, 120); g.lineTo(200, 140); g.quadraticCurveTo(128, 100, 56, 140); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f8d8b8"; g.beginPath(); g.ellipse(128, 104, 46, 42, 0, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 5; if (awake) { g.fillStyle = INK; g.beginPath(); g.arc(112, 102, 5, 0, 7); g.arc(144, 102, 5, 0, 7); g.fill(); } else { g.beginPath(); g.arc(112, 100, 8, 0.2, Math.PI - 0.2); g.stroke(); g.beginPath(); g.arc(144, 100, 8, 0.2, Math.PI - 0.2); g.stroke(); }
  g.beginPath(); g.arc(128, 120, 7, 0.3, Math.PI - 0.3); g.stroke(); g.restore(); };

// Set pieces for "He Carved 6,000 Steps For The Woman He Loved" (the Ladder of Love, Chongqing): a painted sky dome,
// misty green karst peaks, the valley, the cliff with its hand-carved stone staircase (three flights, steps appear as
// they are carved), the rough path before the steps, pines and shrubs, a Chinese village (white walls, curved grey
// tile roofs, red doors with couplets, red lanterns, shop signs), rice terraces, a well, the paifang gate of the
// Ladder of Love, the worn-out tools, a conical straw hat and the hammer + chisel drawn into hands.
import * as THREE from "three";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen, HANDS, HEADC } from "../bridge/toon";

export const ZH = "'Noto Serif CJK SC', 'Noto Sans CJK SC', 'IPAexMincho', 'IPAMincho', 'IPAGothic', serif";
const INK = "#241726";
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M(k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number]) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = true; me.receiveShadow = true; return me; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- sky + far landscape ----------------
/** a big gradient dome; set colours per frame with setSky */
export const skyDome = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color("#7aa8d8") }, hor: { value: new THREE.Color("#e8f0f0") }, sun: { value: new THREE.Color("#fff4d8") }, sunDir: { value: new THREE.Vector3(0, 0.3, -1).normalize() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; uniform vec3 sun; uniform vec3 sunDir; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.05,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.7)); float s = max(dot(vP, sunDir),0.0); c += sun * (pow(s,40.0)*0.9 + pow(s,4.0)*0.25); gl_FragColor = vec4(c,1.0); }" }));
  m.renderOrder = -10; m.frustumCulled = false; return m; };
export const setSky = (m: THREE.Mesh, top: string, hor: string, sun: string, dir: THREE.Vector3) => { const u = (m.material as THREE.ShaderMaterial).uniforms; u.top.value.set(top); u.hor.value.set(hor); u.sun.value.set(sun); u.sunDir.value.copy(dir).normalize(); };

/** a field of steep, round-topped karst peaks around a centre (Guilin / Chongqing style), fading into mist with distance */
export const karstPeaks = (seed: number, n = 70, rMin = 70, rMax = 260) => { const g = new THREE.Group();
  const prof = (h: number, r: number) => { const pts: THREE.Vector2[] = []; for (let k = 0; k <= 14; k++) { const u = k / 14; const rr = r * (u < 0.15 ? 1 - u * 0.6 : 0.91 * Math.pow(1 - (u - 0.15) / 0.85, 0.35)); pts.push(new THREE.Vector2(Math.max(0.01, rr), u * h)); } return pts; };
  for (let k = 0; k < n; k++) { const a = hh(seed, k) * Math.PI * 2, d = rMin + Math.pow(hh(seed, k + 50), 0.7) * (rMax - rMin), h = 40 + hh(seed, k + 90) * 45 * (d / rMax + 0.5), r = 17 + hh(seed, k + 130) * 18;
    const geo = new THREE.LatheGeometry(prof(h, r), 18), pos = geo.attributes.position, cols: number[] = [];
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / h, nz = hh(i + k * 1000, 3); const c = new THREE.Color().setHSL(0.26 + nz * 0.05, 0.45 + nz * 0.12, 0.2 + y * 0.14 + nz * 0.05);
      if (nz > 0.86) c.setHSL(0.1, 0.1, 0.42 + y * 0.1); cols.push(c.r, c.g, c.b); pos.setX(i, pos.getX(i) * (1 + (nz - 0.5) * 0.12)); pos.setZ(i, pos.getZ(i) * (1 + (hh(i, 7) - 0.5) * 0.12)); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M("kp_mat", () => new THREE.MeshLambertMaterial({ vertexColors: true }))); m.position.set(Math.cos(a) * d, -45, Math.sin(a) * d); m.rotation.y = hh(seed, k + 7) * 6; g.add(m); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(400, 48), L("kp_floor", "#4a6a3a")); floor.rotation.x = -Math.PI / 2; floor.position.y = -45; g.add(floor);
  // a winding river through the valley
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(14, 600), L("kp_river", "#9ab8c0", { emissive: "#2a3a40" })); rv.rotation.x = -Math.PI / 2; rv.rotation.z = 0.5; rv.position.set(30, -44.8, 40); g.add(rv);
  return g; };

// ---------------- the cliff and the staircase ----------------
const rockTex = (k: string, base: string) => { const t = ctex("rk_" + k, 256, 256, (c, r) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6 + r() * 10) { c.fillStyle = `rgba(${r() < 0.5 ? "40,34,28" : "220,210,190"},${0.08 + r() * 0.12})`; c.fillRect(0, y, 256, 2 + r() * 4); }
  for (let k2 = 0; k2 < 700; k2++) { c.fillStyle = `rgba(${r() < 0.5 ? "30,26,22" : "200,196,180"},${r() * 0.18})`; c.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 3); }
  for (let k2 = 0; k2 < 60; k2++) { c.fillStyle = `rgba(70,110,50,${0.2 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * 256, r() * 256, 3 + r() * 10, 2 + r() * 5, 0, 0, 7); c.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const FLIGHT = 60, NSTEP = 180, RUN = 0.3, RISE = 0.2, STEP_Z = -2.6;
/** where step i sits (its top centre), in cliff-local coordinates */
export const stepPos = (i: number): [number, number, number] => { const f = Math.floor(i / FLIGHT), j = i % FLIGHT, dir = f % 2 ? -1 : 1;
  return [dir > 0 ? -9 + j * RUN : 9 - j * RUN, (f * FLIGHT + j + 1) * RISE, STEP_Z]; };
/** the cliff mass, the base ledge and the 180 carved steps (an InstancedMesh: set .count to show only the steps carved so far) */
export const cliff = () => { const g = new THREE.Group();
  const rt = rockTex("cliff", "#7e8672"); rt.repeat.set(10, 14); const rock = new THREE.MeshLambertMaterial({ map: rt });
  g.add(mesh(boxGeo(V(-11, -12, -14), V(11, 40, -3)), rock));
  for (let k = 0; k < 10; k++) { const b = mesh(new THREE.DodecahedronGeometry(3 + hh(k, 1) * 3, 1), rock, [(k % 2 ? -1 : 1) * (11 + hh(k, 2) * 2), hh(k, 3) * 38, -7 - hh(k, 4) * 3]); b.scale.set(0.8, 1.4, 1); g.add(b); }
  const lt = rockTex("ledge", "#7a7464"); lt.repeat.set(8, 3); g.add(mesh(boxGeo(V(-16, -12, -3), V(16, 0, 3.5)), new THREE.MeshLambertMaterial({ map: lt })));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(32, 6.5), M("cl_grass", () => new THREE.MeshLambertMaterial({ map: (() => { const t = ctex("cl_grassT", 256, 256, (c, r) => { c.fillStyle = "#5a7a38"; c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 4000; k++) { c.strokeStyle = ["#4a6a2c", "#6a8a42", "#7a9a4c"][k % 3]; c.beginPath(); const x = r() * 256, y = r() * 256; c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 2); return t; })() })));
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0.01, 0.25); grass.receiveShadow = true; g.add(grass);
  const stoneT = ctex("rk_stepplain", 128, 64, (c, r) => { c.fillStyle = "#b0aa9a"; c.fillRect(0, 0, 128, 64); for (let k2 = 0; k2 < 300; k2++) { c.fillStyle = `rgba(${r() < 0.5 ? "60,56,48" : "230,226,214"},${r() * 0.25})`; c.fillRect(r() * 128, r() * 64, 2 + r() * 4, 1 + r() * 2); } c.fillStyle = "rgba(40,36,30,0.35)"; c.fillRect(0, 0, 128, 3); }); const stone = new THREE.MeshLambertMaterial({ map: stoneT });
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(RUN * 1.02, RISE * 1.05, 0.85), stone, NSTEP); const m4 = new THREE.Matrix4();
  for (let i = 0; i < NSTEP; i++) { const [x, y, z] = stepPos(i); m4.makeTranslation(x, y - RISE / 2, z + (hh(i, 9) - 0.5) * 0.04); steps.setMatrixAt(i, m4); }
  steps.castShadow = true; steps.receiveShadow = true; g.add(steps);
  for (let f = 0; f < 2; f++) { const [x, y] = stepPos((f + 1) * FLIGHT - 1); g.add(mesh(boxGeo(V(x - 0.5, y - 0.25, -3.0), V(x + 0.5, y, -2.15)), stone)); }
  // the rough, steep path that was there before the steps (shown in the early shots)
  const ramp = new THREE.Group(); const rp = rockTex("ramp", "#7a6e5a"); rp.repeat.set(10, 1);
  const len = Math.hypot(FLIGHT * RUN, FLIGHT * RISE), ang = Math.atan2(FLIGHT * RISE, FLIGHT * RUN); const rm = mesh(new THREE.BoxGeometry(len, 0.12, 0.8), new THREE.MeshLambertMaterial({ map: rp }));
  rm.position.set(0, FLIGHT * RISE / 2, STEP_Z); rm.rotation.z = ang; ramp.add(rm);
  for (let k = 0; k < 24; k++) { const u = hh(k, 4); ramp.add(mesh(new THREE.DodecahedronGeometry(0.08 + hh(k, 5) * 0.12, 0), L("cl_pebble", "#6a6050"), [-9 + u * 18, u * FLIGHT * RISE + 0.08, STEP_Z + (hh(k, 6) - 0.5) * 0.6])); }
  g.add(ramp);
  // pines and shrubs clinging to the cliff and the ledge
  const pineM = L("cl_pine", "#2e4a2a"), trunk = L("cl_trunk", "#4a3424"), shrub = ["#4a6a30", "#5a7a38", "#3a5a2a"].map((c, i) => L("cl_sh" + i, c));
  const pine = (x: number, y: number, z: number, s: number) => { const p = new THREE.Group(); p.position.set(x, y, z); p.scale.setScalar(s); p.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6), trunk, [0, 0.6, 0]));
    for (let k = 0; k < 4; k++) { const c = mesh(new THREE.ConeGeometry(0.9 - k * 0.18, 0.9, 8), pineM, [0, 1.0 + k * 0.5, 0]); c.rotation.z = (hh(k + x * 10, 2) - 0.5) * 0.2; p.add(c); } g.add(p); };
  for (let k = 0; k < 16; k++) pine(-10 + hh(k, 11) * 20, 2 + hh(k, 12) * 36, -3.4, 0.8 + hh(k, 13) * 0.8);
  for (let k = 0; k < 6; k++) pine((k % 2 ? 1 : -1) * (12 + Math.floor(k / 2) * 1.4), 0, -1.6 + hh(k, 22) * 3.5, 1.0 + hh(k, 23) * 0.5);
  for (let k = 0; k < 60; k++) { const s = mesh(new THREE.IcosahedronGeometry(0.25 + hh(k, 31) * 0.35, 0), shrub[k % 3], [-10.5 + hh(k, 32) * 21, hh(k, 33) * 38, -3.0 - hh(k, 34) * 0.4]); s.scale.y = 0.7; g.add(s); }
  return { g, steps, ramp };
};

// ---------------- the village ----------------
const roofProfile = (w: number, lift: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.45, 0.25 + lift); s.quadraticCurveTo(-w / 2 - 0.1, 0.0, -w / 2 + 0.3, 0.12);
  s.lineTo(0, w * 0.42); s.lineTo(w / 2 - 0.3, 0.12); s.quadraticCurveTo(w / 2 + 0.1, 0.0, w / 2 + 0.45, 0.25 + lift); s.lineTo(w / 2 + 0.4, 0.38 + lift); s.quadraticCurveTo(w / 2, 0.18, w / 2 - 0.3, 0.3);
  s.lineTo(0, w * 0.42 + 0.18); s.lineTo(-w / 2 + 0.3, 0.3); s.quadraticCurveTo(-w / 2, 0.18, -w / 2 - 0.4, 0.38 + lift); s.closePath(); return s; };
const tileTex = () => { const t = ctex("vh_tiles", 128, 128, (c) => { c.fillStyle = "#4a4e56"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#2e3238"; c.lineWidth = 3; for (let x = 0; x < 128; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); }
  c.fillStyle = "rgba(255,255,255,0.06)"; for (let x = 4; x < 128; x += 10) c.fillRect(x, 0, 3, 128); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; };
const SIGNS = ["面馆", "茶馆", "米店", "杂货", "豆腐", "酒家", "药铺", "布店"];
const COUPLETS = [["春回大地", "福满人间"], ["花开富贵", "竹报平安"], ["年年有余", "岁岁平安"], ["家和万事", "人寿年丰"]];
/** a village house: white walls with a grey plinth, a curved tile roof with upturned eaves, a red door with couplets,
 *  red lanterns, a lattice window and a shop sign. Front faces +z. */
export const cnHouse = (seed: number, w = 4.2, d = 3.2, h = 2.6) => { const g = new THREE.Group();
  const wall = L("vh_wall", "#f0ece2"), plinth = L("vh_plinth", "#8a8a86"), wood = L("vh_wood", "#5a3a26"), red = L("vh_red", "#b42820"), roofM = M("vh_roof", () => new THREE.MeshLambertMaterial({ map: tileTex() }));
  g.add(mesh(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)), wall)); g.add(mesh(boxGeo(V(-w / 2 - 0.02, 0, -d / 2 - 0.02), V(w / 2 + 0.02, 0.45, d / 2 + 0.02)), plinth));
  for (const x of [-w / 2, w / 2]) g.add(mesh(boxGeo(V(x - 0.08, 0, d / 2 - 0.1), V(x + 0.08, h, d / 2 + 0.06)), wood));
  const roof = mesh(new THREE.ExtrudeGeometry(roofProfile(d + 0.4, 0.25), { depth: w + 0.9, bevelEnabled: false }), roofM); roof.rotation.y = Math.PI / 2; roof.position.set(-w / 2 - 0.45, h, 0); g.add(roof);
  g.add(mesh(boxGeo(V(-w / 2 - 0.5, h + (d + 0.4) * 0.42 + 0.1, -0.1), V(w / 2 + 0.5, h + (d + 0.4) * 0.42 + 0.3, 0.1)), L("vh_ridge", "#3a3e44")));
  for (const sx of [-1, 1]) { const tip = mesh(new THREE.ConeGeometry(0.08, 0.5, 6), L("vh_ridge", "#3a3e44"), [sx * (w / 2 + 0.55), h + (d + 0.4) * 0.42 + 0.4, 0]); tip.rotation.z = sx * 0.6; g.add(tip); }
  // red door + couplets + gold lintel sign
  g.add(mesh(boxGeo(V(-0.5, 0.05, d / 2), V(0.5, 1.95, d / 2 + 0.04)), red)); g.add(mesh(boxGeo(V(-0.02, 0.05, d / 2 + 0.04), V(0.02, 1.95, d / 2 + 0.05)), wood));
  const cp = COUPLETS[seed % COUPLETS.length];
  for (const [i, sx] of [[0, -1], [1, 1]] as [number, number][]) { const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.25), M("vh_cp" + seed + i, () => new THREE.MeshBasicMaterial({ map: ctex("vh_cpT" + seed + i, 64, 360, (c) => { c.fillStyle = "#d42a20"; c.fillRect(0, 0, 64, 360); c.fillStyle = "#f2c84a"; c.font = `900 56px ${ZH}`; c.textAlign = "center"; [...cp[i]].forEach((ch, k) => c.fillText(ch, 32, 66 + k * 84)); }) })));
    strip.position.set(sx * 0.68, 1.15, d / 2 + 0.01); g.add(strip); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.42), M("vh_sign" + seed, () => new THREE.MeshBasicMaterial({ map: ctex("vh_signT" + seed, 256, 78, (c) => { c.fillStyle = "#1c1a18"; c.fillRect(0, 0, 256, 78); c.strokeStyle = "#c89a3a"; c.lineWidth = 6; c.strokeRect(4, 4, 248, 70);
    c.fillStyle = "#f2c84a"; c.font = `900 54px ${ZH}`; c.textAlign = "center"; c.fillText(SIGNS[seed % SIGNS.length], 128, 60); }) })));
  sign.position.set(0, 2.25, d / 2 + 0.03); g.add(sign);
  // lattice window
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), M("vh_win", () => new THREE.MeshLambertMaterial({ map: ctex("vh_winT", 128, 100, (c) => { c.fillStyle = "#f4e2b8"; c.fillRect(0, 0, 128, 100); c.strokeStyle = "#5a3a26"; c.lineWidth = 6; c.strokeRect(3, 3, 122, 94);
    for (let x = 16; x < 128; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 100); c.stroke(); } for (let y = 16; y < 100; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); } }), emissive: "#3a2a10" })));
  win.position.set(w / 2 - 0.9, 1.35, d / 2 + 0.01); g.add(win);
  // red lanterns under the eaves
  const lan = M("vh_lan", () => new THREE.MeshLambertMaterial({ color: "#d42a20", emissive: "#7a1408" })), gold = L("vh_gold", "#d8a83a");
  for (const x of [-w / 2 + 0.5, w / 2 - 0.5]) { const l = new THREE.Group(); l.position.set(x, h - 0.1, d / 2 + 0.35); g.add(l); l.add(mesh(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 0.85, 1), lan, [0, -0.35, 0]));
    l.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10), gold, [0, -0.16, 0])); l.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10), gold, [0, -0.54, 0])); l.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 4), gold, [0, -0.66, 0])); }
  return g; };
/** stepped rice terraces with water mirrors, falling away in front of the village (+z) */
export const terraces = (seed: number) => { const g = new THREE.Group(), edge = L("tr_edge", "#5a7a3a"), water = M("tr_water", () => new THREE.MeshLambertMaterial({ color: "#a8c8c0", emissive: "#3a5048" })), rice = L("tr_rice", "#7aa04a");
  for (let k = 0; k < 9; k++) { const z = 2 + k * 2.2, y = -0.6 - k * 0.7, w = 30 + k * 4;
    const wall = mesh(boxGeo(V(-w / 2, y - 0.7, z - 1.1), V(w / 2, y, z + 1.1)), edge); g.add(wall);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, 1.8), k % 3 === 1 ? rice : water); top.rotation.x = -Math.PI / 2; top.position.set(0, y + 0.01, z); g.add(top);
    if (k % 3 === 1) for (let n = 0; n < 60; n++) g.add(mesh(new THREE.ConeGeometry(0.06, 0.3, 4), L("tr_tuft", "#6a9a3a"), [-w / 2 + 0.5 + hh(n + k * 70, seed) * (w - 1), y + 0.15, z - 0.8 + hh(n, k) * 1.6])); }
  return g; };
export const well = () => { const g = new THREE.Group(), st = L("wl_stone", "#8a867a"), wd = L("wl_wood", "#5a3a26"); g.add(mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.7, 16, 1, true), st, [0, 0.35, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 20).rotateX(Math.PI / 2), st, [0, 0.7, 0])); for (const x of [-0.6, 0.6]) g.add(mesh(boxGeo(V(x - 0.05, 0, -0.05), V(x + 0.05, 1.6, 0.05)), wd));
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8).rotateZ(Math.PI / 2), wd, [0, 1.45, 0])); g.add(mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.18, 10), wd, [0, 1.0, 0])); return g; };
/** the paifang gate at the foot of the Ladder of Love */
export const paifang = () => { const g = new THREE.Group(), red = L("pf_red", "#b42820"), roofM = M("vh_roof", () => new THREE.MeshLambertMaterial({ map: tileTex() })), gold = L("vh_gold", "#d8a83a");
  for (const x of [-2.2, -0.9, 0.9, 2.2]) { g.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 12), red, [x, 2.1, 0])); g.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.4, 12), L("pf_base", "#8a867a"), [x, 0.2, 0])); }
  g.add(mesh(boxGeo(V(-2.6, 3.4, -0.18), V(2.6, 3.7, 0.18)), red)); g.add(mesh(boxGeo(V(-2.6, 4.1, -0.15), V(2.6, 4.3, 0.15)), red));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.45), new THREE.MeshBasicMaterial({ map: ctex("pf_sign", 400, 106, (c) => { c.fillStyle = "#1e3a6a"; c.fillRect(0, 0, 400, 106); c.strokeStyle = "#d8a83a"; c.lineWidth = 10; c.strokeRect(5, 5, 390, 96);
    c.fillStyle = "#f2c84a"; c.font = `900 70px ${ZH}`; c.textAlign = "center"; c.fillText("爱情天梯", 200, 80); }) })); sign.position.set(0, 3.9, 0.2); g.add(sign);
  for (const [x, w, y] of [[0, 2.4, 4.3], [-1.55, 1.6, 3.7], [1.55, 1.6, 3.7]] as [number, number, number][]) { const r = mesh(new THREE.ExtrudeGeometry(roofProfile(1.0, 0.2), { depth: w, bevelEnabled: false }), roofM); r.rotation.y = Math.PI / 2; r.position.set(x - w / 2, y, 0); g.add(r); }
  for (const x of [-1.55, 1.55]) { const l = mesh(new THREE.SphereGeometry(0.22, 14, 10).scale(1, 0.85, 1), M("vh_lan", () => new THREE.MeshLambertMaterial({ color: "#d42a20", emissive: "#7a1408" })), [x, 3.1, 0.15]); g.add(l); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), gold, [x, 3.3, 0.15])); }
  return g; };
/** a row of worn-out chisels and hammers laid on a flat stone */
export const toolRow = () => { const g = new THREE.Group(), iron = M("tl_iron", () => new THREE.MeshPhongMaterial({ color: "#5a5a5e", shininess: 40 })), rust = L("tl_rust", "#7a4a2a"), wd = L("tl_wood", "#6a4a2e");
  g.add(mesh(boxGeo(V(-1.2, 0, -0.4), V(1.2, 0.12, 0.4)), L("tl_slab", "#9a9486")));
  for (let k = 0; k < 22; k++) { const x = -1.1 + (k % 11) * 0.2, z = k < 11 ? -0.18 : 0.18, len = 0.12 + hh(k, 3) * 0.16; // shorter = more worn down
    const c = mesh(new THREE.CylinderGeometry(0.012, 0.016, len, 6), k % 4 === 0 ? rust : iron, [x, 0.14, z]); c.rotation.x = Math.PI / 2; c.rotation.z = (hh(k, 4) - 0.5) * 0.3; g.add(c); }
  for (const x of [-0.6, 0.5]) { const hmr = new THREE.Group(); hmr.position.set(x, 0.16, 0.0); hmr.rotation.y = x; g.add(hmr); hmr.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6).rotateZ(Math.PI / 2), wd)); hmr.add(mesh(boxGeo(V(0.15, -0.035, -0.035), V(0.25, 0.035, 0.035)), iron)); }
  return g; };

// ---------------- drawn into the characters' hands ----------------
/** hammer in the right hand, chisel in the left (front cards) */
export const chisel = (p: Pen) => { const g = p.g, [lx, ly] = HANDS.l, [rx, ry] = HANDS.r; g.save(); g.lineCap = "round";
  g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(lx, ly - 20); g.lineTo(lx + 10, ly + 70); g.stroke(); g.strokeStyle = "#9a9aa2"; g.lineWidth = 9; g.beginPath(); g.moveTo(lx, ly - 20); g.lineTo(lx + 10, ly + 70); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(rx - 10, ry + 6); g.lineTo(rx + 70, ry - 20); g.stroke(); g.strokeStyle = "#8a5a32"; g.lineWidth = 8; g.beginPath(); g.moveTo(rx - 10, ry + 6); g.lineTo(rx + 70, ry - 20); g.stroke();
  g.fillStyle = "#5a5a62"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(rx + 56, ry - 50, 34, 62, 6); g.fill(); g.stroke(); g.restore(); };
/** a conical straw hat on the last drawn head */
export const strawHat = (p: Pen) => { const g = p.g, u = HEADC.u, cx = HEADC.x, cy = HEADC.y - 44 * u; g.save(); g.fillStyle = "#d8b878"; g.strokeStyle = INK; g.lineWidth = 3.5 * u;
  g.beginPath(); g.moveTo(cx - 72 * u, cy + 14 * u); g.lineTo(cx, cy - 34 * u); g.lineTo(cx + 72 * u, cy + 14 * u); g.quadraticCurveTo(cx, cy + 26 * u, cx - 72 * u, cy + 14 * u); g.fill(); g.stroke();
  g.strokeStyle = "rgba(120,90,40,0.5)"; g.lineWidth = 1.6 * u; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx, cy - 32 * u); g.lineTo(cx + k * 20 * u, cy + 16 * u); g.stroke(); } g.restore(); };
/** a hiker's backpack strap + bag peeking over the shoulders */
export const pack = (col: string) => (p: Pen) => { const g = p.g, u = HEADC.u, cx = HEADC.x, cy = HEADC.y + 60 * u; g.save(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3 * u;
  g.beginPath(); g.roundRect(cx - 62 * u, cy - 10 * u, 124 * u, 36 * u, 10 * u); g.fill(); g.stroke(); g.restore(); };

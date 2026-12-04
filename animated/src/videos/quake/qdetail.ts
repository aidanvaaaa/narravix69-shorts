// Extra set dressing for "The Mother's Last Text" (busier, AI-with-CB-level detail): red lantern strings, poles and
// wires, street trees, bikes, cars, AC units and water tanks; apartment curtains, rug, plant, good-luck knot, 福 sign,
// family photos, thermos and fruit, bookshelf, slippers; rescue camp (tent with a red cross, floodlights, excavator,
// ambulance, crates) and lost household things in the rubble.  three.js coords: y up, the camera looks along -z.
import * as THREE from "three";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { hh, ZH } from "./qparts";

const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M("qd_" + k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number], shadow = true) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = shadow; me.receiveShadow = true; return me; };
const box = (g: THREE.Group, a: [number, number, number], b: [number, number, number], m: THREE.Material) => { const me = mesh(boxGeo(V(...a), V(...b)), m); g.add(me); return me; };
const tube = (pts: [number, number, number][], r: number, m: THREE.Material, seg = 24) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 6, false), m);

// ---------------- the street ----------------
/** a sagging wire across the street with red lanterns and knots hanging from it */
export const lanternString = (x0: number, x1: number, y: number, z: number, n = 6, seed = 1) => {
  const g = new THREE.Group(), sag = 0.5;
  const at = (u: number): [number, number, number] => [x0 + (x1 - x0) * u, y - sag * 4 * u * (1 - u), z];
  g.add(tube([0, 0.25, 0.5, 0.75, 1].map(at), 0.012, L("wire", "#1a1a1a"), 20));
  const red = L("lantern", "#e0261e", { emissive: "#6a0a06" }), gold = L("gold", "#f2c230", { emissive: "#3a2a00" });
  for (let k = 1; k < n; k++) {
    const p = at(k / n), big = (k + seed) % 2 === 0;
    if (big) {
      const l = mesh(new THREE.SphereGeometry(0.26, 14, 10), red, [p[0], p[1] - 0.45, p[2]]); l.scale.set(1, 0.85, 1); g.add(l);
      g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), gold, [p[0], p[1] - 0.24, p[2]]));
      g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), gold, [p[0], p[1] - 0.67, p[2]]));
      g.add(mesh(new THREE.CylinderGeometry(0.035, 0.01, 0.32, 6), red, [p[0], p[1] - 0.86, p[2]]));
      g.add(tube([p, [p[0], p[1] - 0.2, p[2]]], 0.006, L("wire", "#1a1a1a"), 2));
    } else {   // a red knot diamond
      const d = mesh(new THREE.BoxGeometry(0.22, 0.22, 0.04), red, [p[0], p[1] - 0.3, p[2]]); d.rotation.z = Math.PI / 4; g.add(d);
      g.add(mesh(new THREE.CylinderGeometry(0.03, 0.008, 0.3, 6), red, [p[0], p[1] - 0.62, p[2]]));
      g.add(tube([p, [p[0], p[1] - 0.15, p[2]]], 0.006, L("wire", "#1a1a1a"), 2));
    }
  }
  return g;
};

export const pole = (h = 7) => { const g = new THREE.Group(), m = L("pole", "#8a8478");
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.11, h, 8), m, [0, h / 2, 0]));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), m, [0, h - 0.4, 0]));
  for (const x of [-0.5, 0, 0.5]) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6), L("insul", "#e8e4d8"), [x, h - 0.3, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.45, 0.25), L("txbox", "#6a6a64"), [0.18, h - 1.6, 0]));
  return g; };

export const tree = (seed: number, h = 3.2) => { const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.13, h * 0.55, 7), L("trunk", "#6a4a32"), [0, h * 0.27, 0]));
  const greens = ["#4a8a3a", "#5a9a42", "#3f7a36"];
  for (let k = 0; k < 6; k++) { const a = k * 1.1 + seed, r = 0.35 + hh(seed, k) * 0.35;
    const c = mesh(new THREE.IcosahedronGeometry(0.55 + hh(seed, k + 3) * 0.3, 0), L("leaf" + (k % 3), greens[k % 3]), [Math.cos(a) * r, h * 0.62 + hh(seed, k + 7) * h * 0.3, Math.sin(a) * r]);
    c.rotation.set(k, k * 2, 0); g.add(c); }
  // a whitewashed trunk band, typical for Chinese street trees
  g.add(mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.9, 7), L("trunkw", "#ece8de"), [0, 0.45, 0]));
  return g; };

export const bike = (col: string) => { const g = new THREE.Group(), fm = L("bike" + col, col), tm = L("tyre", "#1a1a1a");
  for (const z of [-0.5, 0.5]) { const w = mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 20), tm, [0, 0.32, z]); w.rotation.y = Math.PI / 2; g.add(w); }
  g.add(tube([[0, 0.32, -0.5], [0, 0.75, -0.05], [0, 0.32, 0.5]], 0.02, fm, 8));
  g.add(tube([[0, 0.75, -0.05], [0, 0.32, 0.15], [0, 0.32, 0.5]], 0.02, fm, 8));
  g.add(tube([[0, 0.75, 0.42], [0, 0.95, 0.45], [0.22, 0.98, 0.45]], 0.015, fm, 6));
  box(g, [-0.06, 0.78, -0.15], [0.06, 0.82, 0.05], tm);
  box(g, [-0.15, 0.72, 0.48], [0.15, 0.92, 0.74], L("basket", "#c8a060"));
  return g; };

export const car = (col: string) => { const g = new THREE.Group(), m = M("qd_car" + col, () => new THREE.MeshPhongMaterial({ color: col, shininess: 60 }));
  box(g, [-0.85, 0.3, -2.0], [0.85, 1.0, 2.0], m); box(g, [-0.75, 0.95, -1.0], [0.75, 1.55, 0.9], m);
  const gl = M("qd_glass", () => new THREE.MeshPhongMaterial({ color: "#4a6a8a", shininess: 90 }));
  box(g, [-0.7, 1.0, 0.89], [0.7, 1.5, 0.92], gl); box(g, [-0.7, 1.0, -1.02], [0.7, 1.5, -0.99], gl);
  for (const sx of [-1, 1]) { box(g, [sx * 0.76 - 0.01, 1.02, -0.9], [sx * 0.76 + 0.01, 1.48, 0.8], gl);
    for (const z of [-1.3, 1.3]) { const t = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), L("tyre", "#1a1a1a"), [sx * 0.8, 0.32, z]); t.rotation.z = Math.PI / 2; g.add(t); } }
  for (const sx of [-0.55, 0.55]) g.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), M("qd_headl", () => new THREE.MeshBasicMaterial({ color: "#fff6dc" })), [sx, 0.7, 2.0]));
  box(g, [-0.4, 0.42, 2.0], [0.4, 0.55, 2.03], M("qd_plate", () => new THREE.MeshBasicMaterial({ map: ctex("qd_plate", 128, 32, (c) => { c.fillStyle = "#1e4ab0"; c.fillRect(0, 0, 128, 32); c.fillStyle = "#fff"; c.font = `700 22px ${ZH}`; c.fillText("川A·5128", 8, 24); }) })));
  return g; };

/** AC units and a rooftop water tank for a block whose front faces +z (w wide, h tall) */
export const blockExtras = (seed: number, w: number, h: number, d: number) => { const g = new THREE.Group(), ac = L("ac", "#ecebe6"), fan = L("acfan", "#6a6a6a");
  for (let f = 0; f < Math.floor((h - 3) / 2.8); f++) for (let k = 0; k < 4; k++) if (hh(seed * 7 + f, k) < 0.4) {
    const x = -w / 2 + 0.8 + k * (w - 1.6) / 3, y = 3 + f * 2.8 + 0.3;
    box(g, [x - 0.35, y, d / 2 + 0.6], [x + 0.35, y + 0.45, d / 2 + 0.9], ac);
    const c = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12), fan, [x, y + 0.22, d / 2 + 0.91]); c.rotation.x = Math.PI / 2; g.add(c);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.4, 14), L("tank", "#3a6aa8"), [w * 0.25, h + 3.25 + 0.7, -d * 0.2]));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 5), L("antenna", "#9a9a9a"), [-w * 0.3, h + 3.25 + 1.1, 0]));
  return g; };

// ---------------- the apartment ----------------
export const roomExtras = () => { const g = new THREE.Group();
  // curtains either side of the window (back wall z = -2.6, window x -0.1..1.4)
  const cur = M("qd_curtain", () => new THREE.MeshLambertMaterial({ color: "#e88aa0", side: THREE.DoubleSide }));
  for (const x of [-0.35, 1.65]) { const geo = new THREE.PlaneGeometry(0.45, 1.75, 24, 1); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.035); geo.computeVertexNormals();
    g.add(mesh(geo, cur, [x, 1.38, -2.5])); }
  const rod = mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.3, 6), L("rod", "#c8c8cc"), [0.65, 2.28, -2.5]); rod.rotation.z = Math.PI / 2; g.add(rod);
  // rug
  const rug = mesh(new THREE.PlaneGeometry(2.0, 1.6), new THREE.MeshLambertMaterial({ map: ctex("qd_rug", 256, 205, (c) => {
    c.fillStyle = "#b8323a"; c.fillRect(0, 0, 256, 205); c.fillStyle = "#f2c26a"; c.fillRect(12, 12, 232, 181); c.fillStyle = "#b8323a"; c.fillRect(22, 22, 212, 161);
    c.fillStyle = "#1e4a7a"; c.fillRect(56, 50, 144, 105); c.fillStyle = "#f2c26a"; c.beginPath(); c.arc(128, 102, 36, 0, 7); c.fill(); c.fillStyle = "#b8323a"; c.beginPath(); c.arc(128, 102, 24, 0, 7); c.fill();
    c.fillStyle = "#f2c26a"; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(36 + k * 26, 36, 5, 0, 7); c.fill(); c.beginPath(); c.arc(36 + k * 26, 170, 5, 0, 7); c.fill(); } }) }), [0.3, 0.006, -0.6], false);
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true; g.add(rug);
  // plant in the corner
  const pl = new THREE.Group(); pl.position.set(1.85, 0, -2.2); g.add(pl);
  pl.add(mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 12), L("pot", "#b85a3a"), [0, 0.15, 0]));
  for (let k = 0; k < 9; k++) { const a = k * 0.7, h = 0.5 + hh(k, 2) * 0.6, lf = mesh(new THREE.SphereGeometry(0.1, 8, 6), L("leafp", "#3f8f4a"), [Math.cos(a) * 0.18, h, Math.sin(a) * 0.18]); lf.scale.set(0.6, 0.2, 1.4); lf.rotation.set(0.5, a, 0.3); pl.add(lf);
    pl.add(tube([[0, 0.25, 0], [Math.cos(a) * 0.1, h * 0.7, Math.sin(a) * 0.1], [Math.cos(a) * 0.18, h, Math.sin(a) * 0.18]], 0.006, L("stem", "#4a6a2a"), 6)); }
  // good-luck knot on the back wall, 福 diamond above the TV, family photos on the left wall
  const red = L("knot", "#d01e1e", { emissive: "#300404" });
  const kn = new THREE.Group(); kn.position.set(1.85, 1.65, -2.56); g.add(kn);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, t = mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16), red, [Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0]); kn.add(t); }
  const core = mesh(new THREE.BoxGeometry(0.1, 0.1, 0.03), red); core.rotation.z = Math.PI / 4; kn.add(core);
  kn.add(mesh(new THREE.CylinderGeometry(0.04, 0.012, 0.3, 6), red, [0, -0.3, 0]));
  const fu = mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshLambertMaterial({ map: ctex("qd_fu", 128, 128, (c) => { c.fillStyle = "#d01e1e"; c.fillRect(0, 0, 128, 128); c.save(); c.translate(64, 64); c.rotate(-Math.PI / 4); c.fillStyle = "#f6c84a"; c.font = `900 78px ${ZH}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("福", 0, 4); c.restore(); }) }), [-0.8, 1.55, -2.585]);
  fu.rotation.z = Math.PI / 4; g.add(fu);
  for (const [z, y, w, h, s] of [[0.3, 1.75, 0.5, 0.36, 1], [-0.25, 1.55, 0.3, 0.38, 2]] as [number, number, number, number, number][]) {
    const fr = new THREE.Group(); fr.position.set(-2.18, y, z); fr.rotation.y = Math.PI / 2; g.add(fr);
    fr.add(mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.02), L("frame", "#5a3a24")));
    fr.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex("qd_photo" + s, 128, 96, (c) => { c.fillStyle = s === 1 ? "#8ac0e8" : "#c8261e"; c.fillRect(0, 0, 128, 96); c.fillStyle = "#5a9a4a"; if (s === 1) c.fillRect(0, 60, 128, 36);
      c.fillStyle = "#f6e8dc"; c.beginPath(); c.arc(48, 46, 13, 0, 7); c.arc(80, 48, 12, 0, 7); c.fill(); c.fillStyle = "#e87a8a"; c.fillRect(38, 58, 22, 38); c.fillStyle = "#3a5a8a"; c.fillRect(70, 59, 22, 37);
      c.fillStyle = "#1c1410"; c.fillRect(36, 30, 24, 9); c.fillRect(68, 34, 24, 8); }) }), [0, 0, 0.012]));
  }
  // thermos, fruit bowl on the table (table top at y 0.42, centre (-0.6, -0.6))
  g.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 14), L("thermos", "#d8342a"), [-0.85, 0.56, -0.7]));
  g.add(mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.04, 14), L("thgold", "#f2c230"), [-0.85, 0.62, -0.7]));
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), L("chrome", "#d8d8dc"), [-0.85, 0.73, -0.7]));
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.06, 16), L("bowl", "#f4f0e6"), [-0.35, 0.45, -0.75]));
  for (const [x, z] of [[-0.39, -0.75], [-0.31, -0.73], [-0.35, -0.8], [-0.35, -0.75]]) g.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), L("orange", "#f08a1e"), [x, x === -0.35 && z === -0.75 ? 0.55 : 0.5, z]));
  // bookshelf against the right wall
  const sh = new THREE.Group(); sh.position.set(2.02, 0, 0.7); sh.rotation.y = -Math.PI / 2; g.add(sh);
  const wd = L("shelf", "#7a4e2e"); box(sh, [-0.4, 0, -0.14], [0.4, 1.7, -0.12], wd);
  for (const x of [-0.4, 0.38]) box(sh, [x, 0, -0.14], [x + 0.02, 1.7, 0.14], wd);
  const cols = ["#c8261e", "#1e5ab0", "#2a8a4a", "#e8a020", "#f4f0e6", "#6a4a7a"];
  for (let k = 0; k < 5; k++) { const y = k * 0.415; box(sh, [-0.4, y, -0.14], [0.4, y + 0.025, 0.14], wd);
    if (k < 4) { let x = -0.37; let n = 0; while (x < 0.33) { const bw = 0.025 + hh(k, n) * 0.025, bh = 0.24 + hh(k, n + 9) * 0.12; box(sh, [x, y + 0.025, -0.1], [x + bw, y + 0.025 + bh, 0.12], L("book" + (n % 6), cols[(n + k) % 6])); x += bw + 0.004; n++; } } }
  // slippers
  for (const x of [0.65, 0.8]) { const s = mesh(new THREE.SphereGeometry(0.06, 10, 6), L("slipper", "#e85a8a"), [x, 0.025, 0.9]); s.scale.set(0.8, 0.4, 2); g.add(s); }
  return g; };

// ---------------- the rescue camp ----------------
export const tent = () => { const g = new THREE.Group(), blue = M("qd_tent", () => new THREE.MeshLambertMaterial({ color: "#2a6ad0", side: THREE.DoubleSide }));
  const roof = new THREE.ConeGeometry(2.6, 0.9, 4, 1, true); const r = mesh(roof, blue, [0, 2.45, 0]); r.rotation.y = Math.PI / 4; g.add(r);
  for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), L("chrome", "#d8d8dc"), [x, 1.0, z]));
  box(g, [-1.8, 0, -1.84], [1.8, 2.0, -1.8], blue);
  const sign = mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ map: ctex("qd_rescue", 256, 92, (c) => { c.fillStyle = "#f6f6f6"; c.fillRect(0, 0, 256, 92); c.fillStyle = "#d81e1e"; c.fillRect(20, 36, 56, 20); c.fillRect(38, 18, 20, 56); c.font = `900 50px ${ZH}`; c.fillText("救援", 100, 66); }) }), [0, 2.2, 1.82]);
  g.add(sign);
  for (let k = 0; k < 3; k++) box(g, [-1.4 + k * 0.6, 0, -1.4], [-0.9 + k * 0.6, 0.45, -0.9], L("crate", "#c8a060"));
  box(g, [0.6, 0, -1.3], [1.6, 0.75, -0.8], L("table2", "#e8e4dc"));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), L("bottle", "#5aaae8", { transparent: true, opacity: 0.8 }), [0.75 + k * 0.22, 0.86, -1.05]));
  return g; };

export const floodlight = () => { const g = new THREE.Group(), y = L("flpole", "#e8c020");
  for (let a = 0; a < 3; a++) g.add(tube([[Math.cos(a * 2.1) * 0.6, 0, Math.sin(a * 2.1) * 0.6], [0, 3.5, 0]], 0.03, y, 2));
  box(g, [-0.45, 3.5, -0.15], [0.45, 3.9, 0.1], L("flbox", "#2a2a2a"));
  box(g, [-0.4, 3.55, 0.1], [0.4, 3.85, 0.12], M("qd_flface", () => new THREE.MeshBasicMaterial({ color: "#fff8e0" })));
  return g; };

export const excavator = () => { const g = new THREE.Group(), y = L("excy", "#f2b81e"), dk = L("excdk", "#2a2a2a");
  for (const sx of [-1, 1]) box(g, [sx * 1.1 - 0.35, 0, -1.6], [sx * 1.1 + 0.35, 0.7, 1.6], dk);
  box(g, [-1.3, 0.7, -1.4], [1.3, 1.2, 1.4], y); box(g, [0.1, 1.2, 0.1], [1.2, 2.6, 1.2], y);
  box(g, [0.15, 1.6, 1.2], [1.15, 2.45, 1.22], M("qd_glass", () => new THREE.MeshPhongMaterial({ color: "#4a6a8a", shininess: 90 })));
  box(g, [-1.3, 1.2, -1.4], [0.0, 2.0, -0.4], y);
  g.add(tube([[-0.5, 1.5, 1.0], [-0.5, 4.0, 2.8], [-0.5, 2.2, 4.6]], 0.22, y, 12));
  box(g, [-0.9, 0.6, 4.4], [-0.1, 1.6, 5.2], dk);
  return g; };

export const ambulance = () => { const g = new THREE.Group(), w = L("ambw", "#f6f6f2");
  box(g, [-1.0, 0.35, -2.0], [1.0, 2.4, 2.6], w); box(g, [-1.0, 0.35, 2.5], [1.0, 1.7, 3.6], w);
  box(g, [-1.02, 1.0, -2.0], [1.02, 1.2, 3.6], L("red", "#d81e1e"));
  box(g, [-0.5, 2.4, 2.3], [0.5, 2.55, 2.6], M("qd_siren", () => new THREE.MeshBasicMaterial({ color: "#ff3a3a" })));
  for (const sx of [-1, 1]) for (const z of [-1.2, 2.8]) { const t = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14), L("tyre", "#1a1a1a"), [sx * 0.95, 0.36, z]); t.rotation.z = Math.PI / 2; g.add(t); }
  const crossT = ctex("qd_cross", 64, 64, (c) => { c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, 64, 64); c.fillStyle = "#d81e1e"; c.fillRect(24, 8, 16, 48); c.fillRect(8, 24, 48, 16); });
  for (const sx of [-1, 1]) { const cr = mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: crossT }), [sx * 1.01, 1.7, 0.2]); cr.rotation.y = sx * Math.PI / 2; g.add(cr); }
  return g; };

/** things from the apartments, scattered in the rubble */
export const lostThings = () => { const g = new THREE.Group();
  const th = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 14), L("thermos", "#d8342a"), [1.7, 0.06, 0.2]); th.rotation.set(Math.PI / 2, 0, 0.7); g.add(th);
  const sl = mesh(new THREE.SphereGeometry(0.06, 10, 6), L("slipper", "#e85a8a"), [-1.9, 0.03, 0.1]); sl.scale.set(0.8, 0.4, 2); sl.rotation.y = 1; g.add(sl);
  const book = mesh(new THREE.BoxGeometry(0.22, 0.03, 0.3), L("book0", "#c8261e"), [2.4, 0.03, -0.3]); book.rotation.y = 0.4; g.add(book);
  const pic = mesh(new THREE.BoxGeometry(0.4, 0.02, 0.3), L("frame", "#5a3a24"), [-2.6, 0.03, -0.6]); pic.rotation.y = -0.3; g.add(pic);
  const lamp = mesh(new THREE.ConeGeometry(0.2, 0.2, 14, 1, true), M("qd_lshade", () => new THREE.MeshLambertMaterial({ color: "#f4e2b0", side: THREE.DoubleSide })), [3.0, 0.15, 0.5]); lamp.rotation.z = 1.4; g.add(lamp);
  return g; };

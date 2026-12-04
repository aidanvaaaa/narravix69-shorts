// Set pieces for "The King Who Broke Egypt" (Mansa Musa, Cairo 1324): desert dunes, the Giza pyramids and the Sphinx,
// palms, the Nile with feluccas, Mali's mud-brick mosque with wooden spikes and the royal canopy, Cairo's skyline
// (domes, minarets, flat roofs), the bazaar (striped awnings, carpets, pots, spice cones, brass lamps), the Sultan's
// palace (lotus columns, hieroglyph walls, golden pharaoh statues, Anubis, the golden death mask, a gold sarcophagus
// with a mummy, hanging lamps), gold sacks, coins and bars.  three.js coords: y up, cameras mostly look along -z.
import * as THREE from "three";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen, INK } from "../bridge/toon";

export const ZH = "'Noto Sans CJK SC', sans-serif";
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M("me_" + k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const T = (k: string, tex: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => M("met_" + k, () => new THREE.MeshLambertMaterial({ map: tex, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number], shadow = true) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = shadow; me.receiveShadow = true; return me; };
const box = (g: THREE.Group, a: [number, number, number], b: [number, number, number], m: THREE.Material) => { const me = mesh(boxGeo(V(...a), V(...b)), m); g.add(me); return me; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const GOLD = () => M("me_gold", () => new THREE.MeshPhongMaterial({ color: "#f2c23a", emissive: "#5a3a00", specular: "#fff2b0", shininess: 70 }));

// ---------------- textures ----------------
const sandTex = () => { const t = ctex("me_sand", 256, 256, (c, r) => { c.fillStyle = "#e6c48a"; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2200; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "150,110,60" : "255,240,200"},${r() * 0.18})`; c.fillRect(r() * 256, r() * 256, 2, 2); }
  c.strokeStyle = "rgba(170,125,70,0.25)"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); const y = r() * 256; c.moveTo(0, y); for (let x = 0; x <= 256; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + k) * 6); c.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); return t; };
const blockTex = (key: string, base: string, rows = 16) => { const t = ctex(key, 256, 256, (c, r) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < rows; y++) { c.fillStyle = "rgba(90,60,30,0.35)"; c.fillRect(0, (y * 256) / rows, 256, 2); const off = (y % 2) * 16; for (let x = off; x < 256; x += 32) c.fillRect(x, (y * 256) / rows, 2, 256 / rows); }
  for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "120,80,40" : "255,240,210"},${r() * 0.15})`; c.fillRect(r() * 256, r() * 256, 3, 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const adobeTex = () => { const t = ctex("me_adobe", 256, 256, (c, r) => { c.fillStyle = "#b8763e"; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 1600; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "120,60,20" : "230,170,110"},${r() * 0.25})`; c.fillRect(r() * 256, r() * 256, 4, 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const hieroTex = () => ctex("me_hiero", 512, 256, (c, r) => { c.fillStyle = "#e8d0a0"; c.fillRect(0, 0, 512, 256);
  c.fillStyle = "#2a6ab0"; c.fillRect(0, 0, 512, 22); c.fillStyle = "#c8302a"; c.fillRect(0, 22, 512, 8); c.fillStyle = "#2a6ab0"; c.fillRect(0, 226, 512, 30);
  c.fillStyle = "#3a2a1a"; c.strokeStyle = "#3a2a1a"; c.lineWidth = 3;
  for (let col = 0; col < 16; col++) for (let row = 0; row < 6; row++) { const x = 14 + col * 31, y = 44 + row * 30, k = Math.floor(r() * 6);
    if (k === 0) { c.beginPath(); c.ellipse(x + 8, y + 10, 8, 5, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(x + 8, y + 10, 2.5, 0, 7); c.fill(); }      // eye
    else if (k === 1) { c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x + 8, y + 2); c.lineTo(x + 16, y + 18); c.stroke(); }                              // pyramid
    else if (k === 2) { c.beginPath(); c.arc(x + 8, y + 6, 4, 0, 7); c.moveTo(x + 8, y + 10); c.lineTo(x + 8, y + 20); c.moveTo(x + 2, y + 14); c.lineTo(x + 14, y + 14); c.stroke(); }   // ankh
    else if (k === 3) { c.beginPath(); c.moveTo(x, y + 10); for (let i = 0; i < 4; i++) c.lineTo(x + 4 + i * 4, y + (i % 2 ? 6 : 14)); c.stroke(); }       // water
    else if (k === 4) { c.fillStyle = r() < 0.5 ? "#c8302a" : "#2a8a6a"; c.beginPath(); c.ellipse(x + 8, y + 12, 6, 8, 0, 0, 7); c.fill(); c.fillStyle = "#3a2a1a"; }  // bird body
    else { c.fillRect(x + 2, y + 4, 12, 3); c.fillRect(x + 6, y + 4, 3, 14); } }
  c.fillStyle = "#c8902a"; for (let x = 0; x < 512; x += 32) { c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 16, 236); c.lineTo(x + 32, 256); c.fill(); } });
const stripeTex = (key: string, a: string, b: string, n = 8) => ctex(key, 128, 128, (c) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect((i * 128) / n, 0, 128 / n + 1, 128); } });
const carpetTex = (key: string, base: string, acc: string, mid: string) => ctex(key, 128, 192, (c) => { c.fillStyle = base; c.fillRect(0, 0, 128, 192); c.fillStyle = acc; c.fillRect(8, 8, 112, 176); c.fillStyle = base; c.fillRect(14, 14, 100, 164);
  c.fillStyle = mid; c.beginPath(); c.moveTo(64, 30); c.lineTo(104, 96); c.lineTo(64, 162); c.lineTo(24, 96); c.closePath(); c.fill(); c.fillStyle = acc; c.beginPath(); c.moveTo(64, 60); c.lineTo(86, 96); c.lineTo(64, 132); c.lineTo(42, 96); c.closePath(); c.fill();
  for (let k = 0; k < 6; k++) { c.fillStyle = mid; c.fillRect(18 + k * 16, 20, 8, 6); c.fillRect(18 + k * 16, 166, 8, 6); } });

// ---------------- the desert, Giza, the Nile ----------------
export const desertGround = () => { const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(900, 900, 90, 90); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y); p.setZ(i, d < 25 ? 0 : (Math.sin(x * 0.035) * Math.cos(y * 0.028) * 4 + Math.sin(x * 0.011 + y * 0.017) * 7) * Math.min(1, (d - 25) / 40)); }
  geo.computeVertexNormals(); const m = mesh(geo, T("sand", sandTex()), undefined, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return g; };

export const pyramid = (base: number, cap = true) => { const g = new THREE.Group(), h = base * 0.64;
  const geo = new THREE.ConeGeometry(base * 0.7071, h, 4, 1); geo.rotateY(Math.PI / 4); const tex = blockTex("me_pyr", "#d8b074", 24); tex.repeat.set(4, 4);
  g.add(mesh(geo, T("pyr", tex), [0, h / 2, 0]));
  if (cap) g.add(mesh(new THREE.ConeGeometry(base * 0.07, h * 0.1, 4, 1).rotateY(Math.PI / 4), GOLD(), [0, h * 0.95, 0]));
  return g; };

/** the Sphinx facing +z (length ~ 20) */
export const sphinx = () => { const g = new THREE.Group(), stone = T("sph", blockTex("me_sph", "#cfa86a", 10));
  box(g, [-4, 0, -14], [4, 1.2, 8], stone);                     // plinth
  box(g, [-3, 1.2, -12], [3, 5.2, 2], stone);                   // body
  for (const sx of [-2, 2]) box(g, [sx - 0.9, 1.2, 2], [sx + 0.9, 2.4, 7.5], stone);   // paws
  box(g, [-2.4, 5.2, -2], [2.4, 7.4, 2.4], stone);              // chest/neck
  const head = new THREE.Group(); head.position.set(0, 9.2, 1.0); g.add(head);
  box(head, [-1.6, -1.8, -1.4], [1.6, 1.8, 1.6], stone);       // face block
  const nem = T("nemes", stripeTex("me_nemS", "#d8b074", "#4a6aa8", 12));
  box(head, [-1.9, 0.6, -1.6], [1.9, 2.1, 1.2], nem);
  for (const sx of [-1, 1]) box(head, [sx * 1.6 - (sx > 0 ? 0 : 0.7), -2.6, -0.6], [sx * 1.6 + (sx > 0 ? 0.7 : 0), 0.8, 1.0], nem);
  for (const sx of [-0.7, 0.7]) box(head, [sx - 0.35, 0.0, 1.6], [sx + 0.35, 0.25, 1.65], L("sphink", "#3a2a1a"));
  box(head, [-0.6, -1.2, 1.6], [0.6, -1.0, 1.65], L("sphink", "#3a2a1a"));
  return g; };

export const palm = (seed: number, h = 7) => { const g = new THREE.Group(), trunk = L("trunk", "#8a6a42");
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 1.2 + seed) * 0.6 * t, t * h, 0)); }
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.22, 6), trunk));
  const top = pts[pts.length - 1], fr = L("frond", "#3f8a3a", { side: THREE.DoubleSide });
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + seed; const geo = new THREE.PlaneGeometry(0.8, 3.6, 1, 6); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 1.8; p.setZ(i, -0.06 * y * y); p.setX(i, p.getX(i) * (1 - y / 4)); }
    geo.translate(0, 1.8, 0); const f = mesh(geo, fr, [top.x, top.y, top.z]); f.rotation.set(-1.1 + hh(seed, k) * 0.4, a, 0); g.add(f); }
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.SphereGeometry(0.16, 6, 4), L("date", "#7a3a1a"), [top.x + Math.cos(k * 1.6) * 0.3, top.y - 0.35, top.z + Math.sin(k * 1.6) * 0.3]));
  return g; };

export const nile = (len = 400, w = 22) => { const g = new THREE.Group();
  const water = mesh(new THREE.PlaneGeometry(w, len, 1, 1), M("me_water", () => new THREE.MeshPhongMaterial({ color: "#3a8ab0", emissive: "#0a2a3a", specular: "#e8f4ff", shininess: 80 })), [0, 0.05, -len / 2], false);
  water.rotation.x = -Math.PI / 2; g.add(water);
  for (const sx of [-1, 1]) { const bank = mesh(new THREE.PlaneGeometry(6, len), L("bank", "#5a8a3a"), [sx * (w / 2 + 3), 0.03, -len / 2], false); bank.rotation.x = -Math.PI / 2; g.add(bank);
    for (let k = 0; k < 14; k++) { const r = mesh(new THREE.ConeGeometry(0.25, 1.6, 5), L("reed", "#6a9a3a"), [sx * (w / 2 + 0.5 + hh(k, sx) * 2), 0.8, -5 - k * 22]); g.add(r); } }
  return g; };

export const felucca = (seed: number) => { const g = new THREE.Group();
  const hull = mesh(new THREE.BoxGeometry(1.4, 0.6, 5), L("hull", "#7a4a2a"), [0, 0.3, 0]); g.add(hull);
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 5), L("mast", "#5a3a1a"), [0, 3.3, 0.4]));
  const sail = new THREE.BufferGeometry(); sail.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.8, 2.4, 0, 6.6, -1.0, 0, 0.9, -2.2], 3)); sail.computeVertexNormals();
  g.add(mesh(sail, L("sail", "#f6f0e2", { side: THREE.DoubleSide }))); g.rotation.y = hh(seed, 1) * 0.6 - 0.3; return g; };

// ---------------- Mali ----------------
/** the great mud-brick mosque (Djinguereber style): tapering walls, three towers, wooden toron spikes */
export const mudMosque = () => { const g = new THREE.Group(), ad = T("adobe", adobeTex()), wood = L("toron", "#5a3a1a");
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(9 * 0.94, 9, 6, 4, 1), ad); wall.rotation.y = Math.PI / 4; wall.scale.set(1.6, 1, 0.8); wall.position.y = 3; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  for (const [x, h, w] of [[0, 13, 3.2], [-8, 9, 2.4], [8, 9, 2.4]] as [number, number, number][]) {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.7, h, 4, 1), ad); tw.rotation.y = Math.PI / 4; tw.position.set(x, h / 2, 6); tw.castShadow = true; g.add(tw);
    g.add(mesh(new THREE.ConeGeometry(w * 0.32, 1.2, 4).rotateY(Math.PI / 4), ad, [x, h + 0.5, 6]));
    g.add(mesh(new THREE.SphereGeometry(0.35, 8, 6), L("ostrich", "#f6f0e2"), [x, h + 1.3, 6]));
    for (let r = 1; r < h / 1.6; r++) for (let k = -1; k <= 1; k++) { const s = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 4), wood, [x + k * w * 0.22, r * 1.6, 6 + w * 0.6 * (1 - r / (h / 1.4)) + 0.2]); s.rotation.x = Math.PI / 2; g.add(s); } }
  for (let k = 0; k < 18; k++) { const x = -13 + k * 1.55; for (const y of [2, 4]) { const s = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 4), wood, [x, y, 3.8 + 0.45]); s.rotation.x = Math.PI / 2; g.add(s); } }
  box(g, [-1.4, 0, 7.0], [1.4, 3.2, 7.4], L("door", "#3a2416"));
  return g; };

export const canopy = (col = "#d8302a") => { const g = new THREE.Group(), gold = GOLD(), cl = L("canopy" + col, col, { side: THREE.DoubleSide });
  for (const [x, z] of [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 8), gold, [x, 2, z]));
  const roof = mesh(new THREE.ConeGeometry(3.4, 1.4, 4, 1, true), cl, [0, 4.6, 0]); roof.rotation.y = Math.PI / 4; g.add(roof);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(0.12, 6, 4), gold, [Math.cos(a) * 2.95, 3.9, Math.sin(a) * 2.95])); }
  box(g, [-2, 0, -1.4], [2, 0.5, 1.4], L("dais", "#7a3a1a")); box(g, [-0.9, 0.5, -0.9], [0.9, 2.2, -0.6], gold); box(g, [-0.9, 0.5, -0.9], [0.9, 1.0, 0.5], gold);
  return g; };

export const goldPile = (seed: number, r = 1) => { const g = new THREE.Group(), gold = GOLD();
  g.add(mesh(new THREE.ConeGeometry(r, r * 0.8, 12), gold, [0, r * 0.4, 0]));
  for (let k = 0; k < 10; k++) { const c = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), gold, [(hh(seed, k) - 0.5) * r * 2.2, 0.03, (hh(seed, k + 9) - 0.5) * r * 2.2]); c.rotation.x = hh(seed, k + 3) * 0.5; g.add(c); }
  for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(0.5, 0.18, 0.24), gold, [(k - 1) * 0.6, 0.09, r * 0.9]); b.rotation.y = k * 0.4; g.add(b); }
  return g; };

export const baobab = (seed: number) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(1.0, 1.5, 6, 10), L("baob", "#9a7a5a"), [0, 3, 0]));
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + seed, br = mesh(new THREE.CylinderGeometry(0.15, 0.3, 2.6, 5), L("baob", "#9a7a5a"), [Math.cos(a) * 1.0, 6.8, Math.sin(a) * 1.0]); br.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); g.add(br);
    g.add(mesh(new THREE.IcosahedronGeometry(1.1, 0), L("baobleaf", "#5a8a3a"), [Math.cos(a) * 2.0, 8.0, Math.sin(a) * 2.0])); }
  return g; };

// ---------------- Cairo ----------------
const houseTex = (seed: number) => ctex("me_house" + seed, 128, 256, (c, r) => { c.fillStyle = ["#e8d0a8", "#dcc098", "#ecdcc0", "#d8b88a"][seed % 4]; c.fillRect(0, 0, 128, 256);
  for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(120,80,40,${r() * 0.12})`; c.fillRect(r() * 128, r() * 256, 3, 3); }
  for (let f = 0; f < 4; f++) for (let k = 0; k < 2; k++) { const x = 20 + k * 58, y = 30 + f * 58; c.fillStyle = "#3a2a1a"; c.beginPath(); c.moveTo(x, y + 30); c.lineTo(x, y + 10); c.arc(x + 15, y + 10, 15, Math.PI, 0); c.lineTo(x + 30, y + 30); c.fill();
    if (r() < 0.5) { c.fillStyle = "#6a4a2a"; for (let i = 0; i < 4; i++) c.fillRect(x + 2 + i * 7, y + 2, 3, 28); } } });
export const cairoHouse = (seed: number, w = 5, h = 9) => { const g = new THREE.Group(), m = T("house" + seed, houseTex(seed));
  g.add(mesh(new THREE.BoxGeometry(w, h, w), m, [0, h / 2, 0]));
  box(g, [-w / 2 - 0.1, h, -w / 2 - 0.1], [w / 2 + 0.1, h + 0.4, w / 2 + 0.1], L("roofedge", "#c8a878"));
  if (hh(seed, 4) < 0.5) box(g, [-w * 0.3, h * 0.55, w / 2], [w * 0.3, h * 0.75, w / 2 + 0.8], L("mashrabiya", "#6a4a2a"));
  return g; };
export const dome = (r: number, col = "#e8dcc0") => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(r, r, r * 0.8, 16), L("dbase" + col, col), [0, r * 0.4, 0]));
  g.add(mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), L("dome" + col, col), [0, r * 0.8, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, r * 0.6, 5), GOLD(), [0, r * 1.95, 0])); g.add(mesh(new THREE.SphereGeometry(r * 0.08, 8, 6), GOLD(), [0, r * 2.2, 0])); return g; };
export const minaret = (h = 22) => { const g = new THREE.Group(), st = L("minaret", "#e8d8b8");
  g.add(mesh(new THREE.CylinderGeometry(0.9, 1.2, h * 0.5, 8), st, [0, h * 0.25, 0])); g.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 12), st, [0, h * 0.5, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.65, 0.85, h * 0.3, 8), st, [0, h * 0.65, 0])); g.add(mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 12), st, [0, h * 0.8, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.5, h * 0.12, 8), st, [0, h * 0.86, 0])); g.add(mesh(new THREE.SphereGeometry(0.55, 10, 8), st, [0, h * 0.93, 0])); g.add(mesh(new THREE.ConeGeometry(0.12, 1.4, 6), GOLD(), [0, h * 0.98, 0]));
  return g; };

/** a bazaar stall facing +x (side = -1 for the left side of the street: faces +x; +1 faces -x) */
export const stall = (seed: number, side: number) => { const g = new THREE.Group();
  const awn = ["#d8302a", "#2a6ad0", "#2a8a4a", "#e8a020", "#8a3aa8"][seed % 5];
  box(g, [-1.2, 0, -1.4], [1.2, 0.9, 1.4], L("counter", "#8a5a32"));
  for (const z of [-1.4, 1.4]) for (const x of [-1.2, 1.2]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 5), L("pole2", "#6a4a2a"), [x, 1.4, z]));
  const a = mesh(new THREE.PlaneGeometry(3.2, 3.2), T("awn" + seed, stripeTex("me_awn" + seed, awn, "#f6f0e2")), [side * -0.4, 2.85, 0]); a.rotation.set(-Math.PI / 2, 0, 0); a.rotation.y = 0; a.rotateX(side * 0.25); g.add(a);
  const kind = seed % 4;
  if (kind === 0) for (let k = 0; k < 6; k++) { const pot = mesh(new THREE.SphereGeometry(0.22, 10, 8), L("pot" + (k % 3), ["#b85a3a", "#2a6ab0", "#d8a040"][k % 3]), [(k % 3 - 1) * 0.6, 1.12, (Math.floor(k / 3) - 0.5) * 0.9]); pot.scale.set(1, 1.2, 1); g.add(pot); }
  if (kind === 1) for (let k = 0; k < 5; k++) g.add(mesh(new THREE.ConeGeometry(0.28, 0.42, 12), L("spice" + k, ["#e8a020", "#c8302a", "#7a9a2a", "#a85a2a", "#f2d040"][k]), [(k - 2) * 0.48, 1.11, 0]));
  if (kind === 2) for (let k = 0; k < 3; k++) { const c = mesh(new THREE.PlaneGeometry(1.0, 1.6), T("carpet" + k, carpetTex("me_carpet" + k, ["#8a1a1a", "#1a3a7a", "#7a1a5a"][k], "#e8b83a", ["#2a6ab0", "#c8302a", "#2a8a6a"][k]), { side: THREE.DoubleSide }), [side * 1.25, 1.9, (k - 1) * 0.95]); c.rotation.y = Math.PI / 2; g.add(c); }
  if (kind === 3) for (let k = 0; k < 4; k++) { const l = mesh(new THREE.SphereGeometry(0.16, 8, 6), M("me_lampb", () => new THREE.MeshPhongMaterial({ color: "#d8a030", emissive: "#6a3a00", shininess: 60 })), [(k - 1.5) * 0.5, 2.3, 0]); g.add(l);
    g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 3), L("cord", "#2a2a2a"), [(k - 1.5) * 0.5, 2.55, 0])); }
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.5, 10), L("sack" + (k % 2), k % 2 ? "#c8a878" : "#b8946a"), [side * -1.6, 0.25, (k - 1) * 0.65]));
  return g; };

// ---------------- the Sultan's palace ----------------
export const lotusColumn = (h = 6.5) => { const g = new THREE.Group(), st = L("colm", "#e8d4a8"), band = L("colband", "#2a6ab0"), red = L("colred", "#c8302a");
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.6, h, 14), st, [0, h / 2, 0]));
  for (const y of [0.6, h - 1.4]) { g.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 14), band, [0, y, 0])); g.add(mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.1, 14), red, [0, y + 0.2, 0])); }
  g.add(mesh(new THREE.CylinderGeometry(0.95, 0.55, 1.0, 14), L("lotus", "#5aa86a"), [0, h - 0.5, 0])); g.add(mesh(new THREE.BoxGeometry(1.9, 0.3, 1.9), st, [0, h + 0.15, 0]));
  return g; };
/** a standing golden pharaoh statue (~3.2 m) facing +z */
export const goldStatue = () => { const g = new THREE.Group(), gold = GOLD(), dk = L("statdk", "#2a2a5a");
  box(g, [-0.7, 0, -0.6], [0.7, 0.5, 0.6], L("plinth", "#3a3a3a"));
  box(g, [-0.42, 0.5, -0.3], [0.42, 1.7, 0.3], gold);                          // kilt + legs
  box(g, [-0.5, 1.7, -0.32], [0.5, 2.55, 0.32], gold);                         // torso
  for (const sx of [-1, 1]) { const arm = mesh(new THREE.BoxGeometry(0.2, 0.9, 0.2), gold, [sx * 0.42, 2.2, 0.25]); arm.rotation.x = -0.9; g.add(arm); }
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), gold, [0.15, 2.35, 0.52]));
  const head = new THREE.Group(); head.position.set(0, 2.9, 0); g.add(head);
  head.add(mesh(new THREE.BoxGeometry(0.46, 0.5, 0.42), gold));
  const nemes = M("me_nemesG", () => new THREE.MeshPhongMaterial({ map: stripeTex("me_nemG", "#f2c23a", "#2a3a8a", 10), shininess: 60, emissive: "#2a1a00" }));
  head.add(mesh(new THREE.BoxGeometry(0.66, 0.42, 0.5), nemes, [0, 0.12, -0.05]));
  for (const sx of [-1, 1]) head.add(mesh(new THREE.BoxGeometry(0.16, 0.7, 0.3), nemes, [sx * 0.33, -0.25, 0.02]));
  head.add(mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), dk, [0, -0.38, 0.22]));    // false beard
  for (const sx of [-0.11, 0.11]) head.add(mesh(new THREE.BoxGeometry(0.1, 0.04, 0.02), dk, [sx, 0.05, 0.22]));
  return g; };
/** a seated Anubis jackal (black + gold) facing +z */
export const anubis = () => { const g = new THREE.Group(), blk = M("me_anub", () => new THREE.MeshPhongMaterial({ color: "#1c1a22", shininess: 50 })), gold = GOLD();
  box(g, [-0.6, 0, -0.9], [0.6, 0.6, 0.9], gold);
  g.add(mesh(new THREE.BoxGeometry(0.8, 0.6, 1.4), blk, [0, 0.9, -0.1]));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), blk, [0, 1.5, 0.35]));
  const hd = new THREE.Group(); hd.position.set(0, 2.1, 0.5); g.add(hd);
  hd.add(mesh(new THREE.BoxGeometry(0.4, 0.36, 0.5), blk)); hd.add(mesh(new THREE.BoxGeometry(0.2, 0.18, 0.4), blk, [0, -0.06, 0.4]));
  for (const sx of [-0.12, 0.12]) hd.add(mesh(new THREE.ConeGeometry(0.08, 0.4, 4), blk, [sx, 0.36, -0.05]));
  { const ring = mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 16), gold, [0, -0.25, 0.05]); ring.rotation.x = Math.PI / 2; hd.add(ring); }
  return g; };
/** the golden death mask on a pedestal (King Tut style) facing +z */
export const goldMask = () => { const g = new THREE.Group(), gold = GOLD();
  box(g, [-0.45, 0, -0.45], [0.45, 1.2, 0.45], L("ped", "#2a2a34"));
  const nemes = M("me_nemesG", () => new THREE.MeshPhongMaterial({ map: stripeTex("me_nemG", "#f2c23a", "#2a3a8a", 10), shininess: 60, emissive: "#2a1a00" }));
  const hd = new THREE.Group(); hd.position.set(0, 1.75, 0); g.add(hd);
  hd.add(mesh(new THREE.BoxGeometry(0.72, 0.5, 0.5), nemes, [0, 0.2, -0.05]));
  for (const sx of [-1, 1]) hd.add(mesh(new THREE.BoxGeometry(0.2, 0.75, 0.3), nemes, [sx * 0.38, -0.2, 0.0]));
  hd.add(mesh(new THREE.BoxGeometry(0.46, 0.55, 0.36), gold, [0, -0.05, 0.12]));
  const collar = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 20, 1, false, -Math.PI / 2, Math.PI), M("me_collar", () => new THREE.MeshPhongMaterial({ map: stripeTex("me_colS", "#2a6ab0", "#f2c23a", 10), shininess: 50 })), [0, -0.42, 0.1]);
  collar.rotation.x = 0.4; hd.add(collar);
  for (const sx of [-0.1, 0.1]) { hd.add(mesh(new THREE.BoxGeometry(0.12, 0.05, 0.02), L("eyeW", "#f6f6f6"), [sx, 0.05, 0.31])); hd.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), L("eyeB", "#1a1a2a"), [sx, 0.05, 0.315])); }
  hd.add(mesh(new THREE.BoxGeometry(0.06, 0.24, 0.06), L("beardB", "#2a3a8a"), [0, -0.42, 0.28]));
  hd.add(mesh(new THREE.ConeGeometry(0.04, 0.12, 6), gold, [0, 0.47, 0.22]));
  return g; };
/** an open gold sarcophagus with a mummy inside, lying along x, lid leaning beside it */
export const sarcophagus = () => { const g = new THREE.Group(), gold = GOLD(), dk = L("sarcdk", "#2a3a8a");
  box(g, [-1.2, 0, -0.45], [1.2, 0.8, 0.45], gold);
  box(g, [-1.1, 0.6, -0.36], [1.1, 0.82, 0.36], L("sarcin", "#3a2a1a"));
  const mum = new THREE.Group(); mum.position.set(0, 0.85, 0); g.add(mum);
  const wrap = M("me_wrap", () => new THREE.MeshLambertMaterial({ map: ctex("me_wrapT", 64, 64, (c, r) => { c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "rgba(140,120,90,0.6)"; c.lineWidth = 2;
    for (let y = 0; y < 64; y += 6) { c.beginPath(); c.moveTo(0, y + r() * 3); c.lineTo(64, y + 4 + r() * 3); c.stroke(); } }) }));
  const body = mesh(new THREE.CapsuleGeometry(0.26, 1.5, 6, 12), wrap); body.rotation.z = Math.PI / 2; mum.add(body);
  mum.add(mesh(new THREE.SphereGeometry(0.28, 12, 10), wrap, [-1.0, 0.04, 0]));
  for (const z of [-0.1, 0.1]) mum.add(mesh(new THREE.SphereGeometry(0.035, 6, 4), L("mumeye", "#1a1a1a"), [-1.05, 0.14, z * 0.6 + 0.24]));
  const lid = new THREE.Group(); lid.position.set(0, 0.6, -0.95); lid.rotation.x = -1.2; g.add(lid);
  box(lid, [-1.2, 0, -0.06], [1.2, 0.9, 0.06], gold);
  const face = mesh(new THREE.PlaneGeometry(0.5, 0.6), M("me_lidface", () => new THREE.MeshBasicMaterial({ map: ctex("me_lidF", 64, 80, (c) => { c.fillStyle = "#2a3a8a"; c.fillRect(0, 0, 64, 80); c.fillStyle = "#f2c23a"; c.fillRect(12, 16, 40, 48);
    c.fillStyle = "#1a1a2a"; c.fillRect(20, 30, 8, 4); c.fillRect(36, 30, 8, 4); c.fillRect(28, 50, 8, 3); for (let y = 0; y < 80; y += 8) { c.fillStyle = "#f2c23a"; c.fillRect(0, y, 10, 4); c.fillRect(54, y, 10, 4); } }) })), [-0.85, 0.45, 0.07]);
  lid.add(face);
  for (let k = -3; k <= 3; k++) box(lid, [k * 0.28 - 0.03, 0.05, 0.06], [k * 0.28 + 0.03, 0.85, 0.07], dk);
  return g; };
export const hangLamp = () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.2, 3), L("chain", "#4a3a2a"), [0, -1.1, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.32, 12, 8), M("me_lampG", () => new THREE.MeshPhongMaterial({ color: "#d8a030", emissive: "#a86a10", shininess: 80 })), [0, -2.35, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.2, 0.3, 10), M("me_lampG", () => new THREE.MeshPhongMaterial({ color: "#d8a030", emissive: "#a86a10", shininess: 80 })), [0, -2.0, 0])); return g; };
export const wallHiero = (w: number, h: number) => { const t = hieroTex(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 8, 1); return mesh(new THREE.PlaneGeometry(w, h), T("hiero" + w, t), undefined, false); };
export const obelisk = (h = 9) => { const g = new THREE.Group(), st = T("obel", blockTex("me_obel", "#d8b88a", 20));
  g.add(mesh(new THREE.CylinderGeometry(0.55 * 0.7071, 0.85 * 0.7071 * 1.414, h, 4, 1).rotateY(Math.PI / 4), st, [0, h / 2, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.55, 0.9, 4).rotateY(Math.PI / 4), GOLD(), [0, h + 0.45, 0])); return g; };

// ---------------- painted cards ----------------
/** a camel walking (side view, facing right), optionally loaded with gold sacks.  600 x 420 card, feet at y 405 */
export const drawCamel = (phase: number, gold: boolean) => (p: Pen) => { const g = p.g, two = Math.PI * 2; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const col = "#c8964e", dk = "#a87a3a";
  const leg = (x: number, ph: number, front: boolean) => { const s = Math.sin(two * (phase + ph)); const kx = x + s * 18, fx = x + s * 34; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(x, 230); g.lineTo(kx, 318); g.lineTo(fx, 400); g.stroke();
    g.strokeStyle = front ? col : dk; g.lineWidth = 16; g.beginPath(); g.moveTo(x, 230); g.lineTo(kx, 318); g.lineTo(fx, 400); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(fx + 6, 402, 16, 7, 0, 0, two); g.fill(); };
  leg(190, 0.5, false); leg(410, 0, false);
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(140, 230); g.bezierCurveTo(120, 150, 200, 150, 230, 140); g.bezierCurveTo(260, 60, 340, 60, 360, 135); g.bezierCurveTo(400, 140, 450, 150, 460, 200); g.bezierCurveTo(470, 250, 420, 262, 300, 262); g.bezierCurveTo(200, 262, 150, 258, 140, 230); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(440, 180); g.bezierCurveTo(490, 150, 500, 90, 520, 60); g.lineTo(560, 58); g.bezierCurveTo(590, 62, 590, 92, 560, 96); g.lineTo(540, 96); g.bezierCurveTo(530, 140, 500, 200, 460, 215); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(548, 72, 5, 0, two); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(520, 52); g.lineTo(514, 38); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(140, 200); g.quadraticCurveTo(110, 230, 118, 270); g.stroke();
  if (gold) { for (const [x, y] of [[230, 175], [370, 175]] as [number, number][]) { g.fillStyle = "#c8a060"; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 52, 46, 0, 0, two); g.fill(); g.stroke();
      g.fillStyle = "#f2c23a"; g.beginPath(); g.ellipse(x, y - 34, 40, 14, 0, 0, two); g.fill(); g.stroke(); for (let k = 0; k < 4; k++) { g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(x - 24 + k * 16, y - 44 - (k % 2) * 6, 7, 0, two); g.fill(); } }
    g.fillStyle = "#c8302a"; g.lineWidth = 6; g.beginPath(); g.moveTo(260, 112); g.lineTo(340, 112); g.lineTo(350, 140); g.lineTo(250, 140); g.closePath(); g.fill(); g.stroke(); }
  leg(220, 0, true); leg(440, 0.5, true);
  g.restore(); };

export const drawCoin = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#f2c23a"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#c8902a"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.stroke(); g.fillStyle = "#fff4b0"; g.beginPath(); g.ellipse(46, 44, 10, 6, -0.6, 0, 7); g.fill(); g.restore(); };
export const drawBar = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#f2c23a"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(20, 90); g.lineTo(40, 40); g.lineTo(108, 40); g.lineTo(128 - 8, 90); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe27a"; g.fillRect(48, 48, 50, 10); g.restore(); };
/** the chalk price board: gold price falling (n = 0..1) */
export const drawPriceBoard = (n: number) => (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 512, 384); g.fillStyle = "#2a3a32"; g.fillRect(22, 22, 468, 340);
  g.fillStyle = "#f4f0e0"; g.font = "900 54px Georgia, serif"; g.textAlign = "center"; g.fillText("PRICE OF GOLD", 256, 90);
  g.strokeStyle = "#f4f0e0"; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 130); g.lineTo(60, 330); g.lineTo(460, 330); g.stroke();
  const pts: [number, number][] = [[70, 150], [150, 152], [210, 160]]; const k = Math.min(1, n); pts.push([210 + 120 * k, 160 + 140 * k]); if (n > 1) pts.push([330 + 120 * Math.min(1, n - 1), 300 + 6 * Math.sin(n * 9)]);
  g.strokeStyle = "#e83a2a"; g.lineWidth = 12; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  const [lx, ly] = pts[pts.length - 1]; g.fillStyle = "#e83a2a"; g.beginPath(); g.moveTo(lx + 18, ly + 12); g.lineTo(lx - 14, ly + 18); g.lineTo(lx + 2, ly - 14); g.fill();
  g.fillStyle = "#f2c23a"; g.font = "900 40px Georgia, serif"; g.fillText("1324", 330, 362); g.restore(); };

// Set pieces + painted props for "The Phone That Calls Heaven" (the Wind Phone, Otsuchi, Japan):
// the white glass phone booth with a black rotary phone (cord unplugged), cherry-blossom trees, a garden gate + fence,
// grass and street ground, a vending machine, the hospital bed + heart monitor, the low table with a framed photo,
// the missing-persons board and its photos, a red school bag + teddy in the mud, debris, the notebook, and the wave.
import * as THREE from "three";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen, bodyFront, Outfit, HEADC } from "../bridge/toon";

const JP = "'IPAexMincho', 'IPAMincho', 'IPAPMincho', 'IPAGothic', 'Noto Serif CJK JP', serif";
const INK = "#1c1c22";
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M(k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const B = (k: string, col: string) => M(k, () => new THREE.MeshBasicMaterial({ color: col }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number]) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = true; me.receiveShadow = true; return me; };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- the phone booth ----------------
/** the white wooden booth with glass panes, a little roof, a door on +z (hinged at x = -0.45), the rotary phone on a shelf.
 *  returns the group, the door pivot and the handset (so it can be lifted / left hanging) */
export const booth = () => {
  const g = new THREE.Group(), white = L("wb_white", "#f4f2ec"), base = L("wb_base", "#9a968e"), roofM = L("wb_roof", "#e8e4dc");
  const glass = M("wb_glass", () => new THREE.MeshPhongMaterial({ color: "#cfe4ee", transparent: true, opacity: 0.16, specular: "#ffffff", shininess: 120, depthWrite: false, side: THREE.DoubleSide }));
  const W = 0.45, H = 2.15, T = 0.05;
  g.add(mesh(boxGeo(V(-0.58, 0, -0.58), V(0.58, 0.035, 0.58)), base));
  // corner posts
  for (const x of [-W, W]) for (const z of [-W, W]) g.add(mesh(boxGeo(V(x - T, 0.12, z - T), V(x + T, H, z + T)), white));
  // three fixed walls: lower panel + glass grid
  const wall = (rot: number) => { const w = new THREE.Group(); w.rotation.y = rot;
    w.add(mesh(boxGeo(V(-W, 0.12, -W - 0.02), V(W, 0.55, -W + 0.02)), white));
    for (const y of [0.55, 1.15, 1.75, H - 0.08]) w.add(mesh(boxGeo(V(-W, y - 0.025, -W - 0.025), V(W, y + 0.025, -W + 0.025)), white));
    w.add(new THREE.Mesh(boxGeo(V(-W, 0.55, -W - 0.004), V(W, H - 0.08, -W + 0.004)), glass)); return w; };
  g.add(wall(0), wall(Math.PI / 2), wall(-Math.PI / 2));
  // the door (front, +z), hinged on the left
  const door = new THREE.Group(); door.position.set(-W, 0, W); g.add(door);
  door.add(mesh(boxGeo(V(0, 0.14, -0.02), V(2 * W, 0.55, 0.02)), white));
  for (const y of [0.55, 1.15, 1.75, H - 0.1]) door.add(mesh(boxGeo(V(0, y - 0.025, -0.025), V(2 * W, y + 0.025, 0.025)), white));
  for (const x of [0.02, 2 * W - 0.02]) door.add(mesh(boxGeo(V(x - 0.02, 0.14, -0.025), V(x + 0.02, H - 0.1, 0.025)), white));
  door.add(new THREE.Mesh(boxGeo(V(0, 0.55, -0.004), V(2 * W, H - 0.1, 0.004)), glass));
  door.add(mesh(boxGeo(V(2 * W - 0.1, 1.0, 0.025), V(2 * W - 0.07, 1.2, 0.05)), L("wb_handle", "#b8a070")));
  // roof: a shallow pyramid cap with a sign band
  g.add(mesh(boxGeo(V(-W - 0.06, H, -W - 0.06), V(W + 0.06, H + 0.16, W + 0.06)), white));
  const cap = mesh(new THREE.ConeGeometry(0.72, 0.28, 4), roofM, [0, H + 0.3, 0]); cap.rotation.y = Math.PI / 4; g.add(cap);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.13), M("wb_sign", () => new THREE.MeshBasicMaterial({ map: ctex("wb_signT", 512, 84, (c) => { c.fillStyle = "#f4f2ec"; c.fillRect(0, 0, 512, 84);
    c.fillStyle = "#2a3a5a"; c.font = `900 56px ${JP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("風の電話", 256, 44); }) })));
  sign.position.set(0, H + 0.08, W + 0.065); g.add(sign);
  // inside: shelf + black rotary phone (base + dial), a cord that ends in a loose plug, a notebook
  const shelf = mesh(boxGeo(V(-0.32, 1.0, -W + 0.02), V(0.32, 1.04, -W + 0.3)), L("wb_shelf", "#8a6440")); g.add(shelf);
  const blk = M("wb_blk", () => new THREE.MeshPhongMaterial({ color: "#151518", specular: "#888", shininess: 70 }));
  const ph = new THREE.Group(); ph.position.set(0.02, 1.04, -W + 0.17); g.add(ph);
  ph.add(mesh(boxGeo(V(-0.11, 0, -0.09), V(0.11, 0.09, 0.09)), blk));
  const dial = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.012, 24), M("wb_dial", () => new THREE.MeshBasicMaterial({ map: ctex("wb_dialT", 128, 128, (c) => {
    c.fillStyle = "#e8e2d4"; c.beginPath(); c.arc(64, 64, 64, 0, 7); c.fill(); c.fillStyle = "#151518"; for (let k = 0; k < 10; k++) { const a = -0.6 - k * 0.5; c.beginPath(); c.arc(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42, 11, 0, 7); c.fill(); } c.beginPath(); c.arc(64, 64, 22, 0, 7); c.fill(); }) })), [0, 0.1, 0.03]);
  dial.rotation.x = 0.35; ph.add(dial);
  // the handset (a group so it can be moved): resting in the cradle
  const hs = new THREE.Group(); hs.position.set(0, 0.13, -0.02); ph.add(hs);
  hs.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10).rotateZ(Math.PI / 2), blk)); for (const x of [-0.1, 0.1]) hs.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.05, 12), blk, [x, -0.01, 0]));
  // coiled cord to the handset + the line cord that goes nowhere
  const coil: THREE.Vector3[] = []; for (let k = 0; k <= 40; k++) { const u = k / 40; coil.push(new THREE.Vector3(-0.11 - Math.sin(u * Math.PI) * 0.05 + Math.cos(u * 40) * 0.008, 0.05 - u * 0.02 + Math.sin(u * 40) * 0.008, -0.05 + u * 0.03)); }
  ph.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 60, 0.005, 5), blk));
  const line = new THREE.CatmullRomCurve3([V(0.11, 0.03, -0.05), V(0.2, -0.05, -0.04), V(0.24, -0.35, 0.02), V(0.22, -0.62, 0.08), V(0.18, -0.7, 0.1)]);
  ph.add(mesh(new THREE.TubeGeometry(line, 30, 0.006, 6), blk));
  ph.add(mesh(boxGeo(V(0.16, -0.76, 0.08), V(0.2, -0.7, 0.12)), L("wb_plug", "#d8d0c0")));   // the loose plug: connected to nothing
  ph.add(mesh(boxGeo(V(-0.32, -0.02, 0.03), V(-0.16, 0.0, 0.17)), L("wb_book", "#3a5a8a")));   // the visitors' notebook
  return { g, door, handset: hs, phone: ph };
};

// ---------------- cherry blossoms ----------------
/** a sakura tree: dark trunk + forked branches + clusters of pink blossom balls */
export const sakura = (seed: number, s = 1) => {
  const g = new THREE.Group(), bark = L("sk_bark", "#3e2a22");
  const pinks = ["#f7c6d4", "#f4b2c4", "#fbd8e2", "#eea2b8", "#ffe6ee"].map((c, i) => L("sk_p" + i, c, { emissive: new THREE.Color(c).multiplyScalar(0.18) }));
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 8), bark); m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
  const top = V(0.1 * s, 1.7 * s, 0); limb(V(0, 0, 0), top, 0.17 * s, 0.11 * s);
  const ends: THREE.Vector3[] = [];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + hh(seed, k) * 0.8, len = (1.0 + hh(seed, k + 9) * 0.7) * s;
    const e = top.clone().add(V(Math.cos(a) * len, (0.55 + hh(seed, k + 3) * 0.6) * s, Math.sin(a) * len * 0.8)); limb(top, e, 0.09 * s, 0.04 * s); ends.push(e); }
  const geo = new THREE.IcosahedronGeometry(1, 1);
  let n = 0; for (const e of ends) for (let k = 0; k < 16; k++) { const r = (0.17 + hh(seed + n, 5) * 0.17) * s, b = new THREE.Mesh(geo, pinks[n % pinks.length]);
    b.position.copy(e).add(V((hh(seed + n, 1) - 0.5) * 1.2 * s, (hh(seed + n, 2) - 0.3) * 0.75 * s, (hh(seed + n, 3) - 0.5) * 1.2 * s)); b.scale.setScalar(r); b.castShadow = true; g.add(b); n++; }
  // a few fallen petals on the ground under it
  const pet = new THREE.Mesh(new THREE.CircleGeometry(1.6 * s, 24), M("sk_ground", () => new THREE.MeshLambertMaterial({ map: ctex("sk_gT", 256, 256, (c, r) => { c.clearRect(0, 0, 256, 256);
    for (let k = 0; k < 260; k++) { const x = 128 + (r() - 0.5) * 240 * r(), y = 128 + (r() - 0.5) * 240 * r(); c.fillStyle = ["#f7c6d4", "#f4b2c4", "#ffe6ee"][k % 3]; c.beginPath(); c.ellipse(x, y, 4, 2.4, r() * 3, 0, 7); c.fill(); } }), transparent: true, depthWrite: false })));
  pet.rotation.x = -Math.PI / 2; pet.position.y = 0.012; g.add(pet);
  return g;
};

// ---------------- ground ----------------
const grassTex = () => ctex("wg_grass", 512, 512, (c, r) => { c.fillStyle = "#6a8a3e"; c.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 9000; k++) { c.strokeStyle = ["#5a7a32", "#7a9a48", "#86a650", "#4e6e2c", "#92aa5a"][k % 5]; c.lineWidth = 1 + r() * 1.5; const x = r() * 512, y = r() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 8); c.stroke(); }
  for (let k = 0; k < 40; k++) { c.fillStyle = r() < 0.5 ? "#f6f0e0" : "#f4c8d4"; c.beginPath(); c.arc(r() * 512, r() * 512, 2.5, 0, 7); c.fill(); } });
/** a soft-edged disc of grass (covers the photo's ground near the action) */
export const grassDisc = (r: number) => { const t = grassTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r / 1.5, r / 1.5);
  const alpha = ctex("wg_alpha", 256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "#000"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshLambertMaterial({ map: t, alphaMap: alpha, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.receiveShadow = true; m.renderOrder = -1; return m; };
/** stepping-stone path: n stones from a to b */
export const stones = (a: THREE.Vector3, b: THREE.Vector3, n: number) => { const g = new THREE.Group(), st = L("wg_stone", "#a8a49a");
  for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / (n - 1)); const s = mesh(new THREE.CylinderGeometry(0.22 + hh(k, 7) * 0.08, 0.25, 0.05, 9), st, [p.x + (hh(k, 8) - 0.5) * 0.2, 0.02, p.z]); g.add(s); } return g; };
/** the town street: asphalt with a worn centre line, kerbs */
export const street = (len: number, w: number, mud = false) => { const g = new THREE.Group();
  const tex = ctex("wg_road" + mud, 256, 1024, (c, r) => { c.fillStyle = mud ? "#5a4c3a" : "#55565a"; c.fillRect(0, 0, 256, 1024);
    for (let k = 0; k < 4000; k++) { c.fillStyle = `rgba(${mud ? "40,30,20" : "20,20,24"},${r() * 0.25})`; c.fillRect(r() * 256, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
    if (!mud) { c.fillStyle = "#e8e0c8"; for (let y = 0; y < 1024; y += 128) c.fillRect(124, y, 8, 64); }
    else { c.fillStyle = "rgba(120,140,150,0.4)"; for (let k = 0; k < 30; k++) { c.beginPath(); c.ellipse(r() * 256, r() * 1024, 10 + r() * 30, 4 + r() * 8, 0, 0, 7); c.fill(); } } });
  tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, len / 10);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.004, -len / 2 + 6); m.receiveShadow = true; g.add(m);
  if (!mud) for (const x of [-w / 2 - 0.6, w / 2 + 0.6]) g.add(mesh(boxGeo(V(x - 0.6, 0, -len + 6), V(x + 0.6, 0.12, 6)), L("wg_walk", "#9a968c")));
  return g; };

// ---------------- town extras ----------------
/** a Japanese drink vending machine (lit front) */
export const vending = (seed: number) => { const g = new THREE.Group(); const body = L("vm_body" + (seed % 2), seed % 2 ? "#c81e1e" : "#1e5ab0");
  g.add(mesh(boxGeo(V(-0.5, 0, -0.35), V(0.5, 1.85, 0.35)), body));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.05), M("vm_face", () => new THREE.MeshBasicMaterial({ map: ctex("vm_faceT", 256, 320, (c, r) => { c.fillStyle = "#f4f6f8"; c.fillRect(0, 0, 256, 320);
    for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { const x = 14 + k * 40, y = 16 + row * 76; c.fillStyle = ["#e23a2a", "#2a8a4a", "#f2b830", "#3a6ad8", "#8a4a2a", "#f4f4f4"][(k + row * 2) % 6]; c.fillRect(x, y, 26, 48); c.strokeStyle = "#333"; c.lineWidth = 2; c.strokeRect(x, y, 26, 48);
      c.fillStyle = "#222"; c.fillRect(x, y + 54, 26, 8); c.fillStyle = "#ff4030"; c.fillRect(x + 8, y + 56, 10, 4); } }) })));
  face.position.set(0, 1.25, 0.352); g.add(face);
  g.add(mesh(boxGeo(V(-0.38, 0.18, 0.33), V(0.38, 0.42, 0.37)), L("vm_slot", "#1a1a1e")));
  return g; };
/** a wooden garden gate (two leaves; open = 0..1) between two posts, with a short fence either side */
export const gate = () => { const g = new THREE.Group(), wd = L("gt_wood", "#6a4628"), dk = L("gt_dark", "#3a2414"), tile = L("gt_tile", "#3a3e46");
  for (const x of [-0.95, 0.95]) { g.add(mesh(boxGeo(V(x - 0.08, 0, -0.08), V(x + 0.08, 1.9, 0.08)), dk)); }
  g.add(mesh(boxGeo(V(-1.2, 1.9, -0.25), V(1.2, 1.98, 0.25)), tile)); g.add(mesh(boxGeo(V(-1.1, 1.82, -0.1), V(1.1, 1.9, 0.1)), dk));
  const leaves: THREE.Group[] = [];
  for (const sx of [-1, 1]) { const lf = new THREE.Group(); lf.position.set(sx * 0.87, 0, 0); g.add(lf); leaves.push(lf);
    for (let k = 0; k < 6; k++) lf.add(mesh(boxGeo(V(-sx * (0.04 + k * 0.145), 0.08, -0.03), V(-sx * (0.16 + k * 0.145), 1.55, 0.03)), wd));
    for (const y of [0.35, 1.3]) lf.add(mesh(boxGeo(V(-sx * 0.02, y, 0.03), V(-sx * 0.87, y + 0.08, 0.06)), dk)); }
  for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const x = sx * (1.3 + k * 0.5); g.add(mesh(boxGeo(V(x - 0.05, 0, -0.05), V(x + 0.05, 1.1, 0.05)), wd)); if (k < 5) for (const y of [0.4, 0.9]) g.add(mesh(boxGeo(V(Math.min(x, x + sx * 0.5), y, -0.03), V(Math.max(x, x + sx * 0.5), y + 0.06, 0.03)), wd)); }
  return { g, leaves }; };

// ---------------- interiors ----------------
export const hospitalBed = () => { const g = new THREE.Group(), fr = L("hb_frame", "#c8ccd2"), sheet = L("hb_sheet", "#f4f6f8"), blanket = L("hb_blank", "#9ac0d8");
  g.add(mesh(boxGeo(V(-0.5, 0.0, -1.05), V(0.5, 0.45, 1.05)), fr)); g.add(mesh(boxGeo(V(-0.48, 0.45, -1.0), V(0.48, 0.58, 1.0)), sheet));
  g.add(mesh(boxGeo(V(-0.5, 0.58, -0.05), V(0.5, 0.66, 1.0)), blanket));
  const back = mesh(boxGeo(V(-0.46, 0, -0.06), V(0.46, 0.7, 0.04)), sheet); back.position.set(0, 0.58, -0.9); back.rotation.x = -0.5; g.add(back);
  g.add(mesh(boxGeo(V(-0.52, 0.45, -1.1), V(0.52, 1.1, -1.04)), fr));
  return g; };
/** heart monitor screen texture (beating or flat) */
export const monitorTex = (flat: boolean, phase: number) => ctex("hm_" + (flat ? "f" : Math.round(phase * 8)), 256, 160, (c) => { c.fillStyle = "#0a1410"; c.fillRect(0, 0, 256, 160);
  c.strokeStyle = flat ? "#ff5a4a" : "#4aff8a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 90);
  if (flat) c.lineTo(256, 90); else for (let x = 0; x <= 256; x += 4) { const u = ((x / 256 + phase) % 0.5) / 0.5; const y = u > 0.4 && u < 0.46 ? 30 : u >= 0.46 && u < 0.5 ? 120 : 90; c.lineTo(x, y); }
  c.stroke(); c.fillStyle = flat ? "#ff5a4a" : "#4aff8a"; c.font = "700 30px monospace"; c.fillText(flat ? "0" : "72", 200, 36); });
export const monitor = () => { const g = new THREE.Group(); g.add(mesh(boxGeo(V(-0.24, 0, -0.1), V(0.24, 0.32, 0.1)), L("hm_body", "#d8dce0")));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshBasicMaterial({ map: monitorTex(false, 0) })); scr.position.set(0, 0.16, 0.102); g.add(scr);
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 8), L("hm_pole", "#a8acb2"), [0, -0.5, 0])); return { g, scr }; };
/** a low wooden table (chabudai) with a framed photo of the cousin and a small vase */
export const photoTex = (o: Outfit, label: string, bg = "#e8dcc4", seed = 1, frame = "#2a1a10") => ctex("ph_" + label + o.jacket + bg, 300, 380, (c) => {
  c.fillStyle = frame; c.fillRect(0, 0, 300, 380); c.fillStyle = "#f4ecd8"; c.fillRect(14, 14, 272, 352);
  c.fillStyle = bg; c.fillRect(28, 28, 244, 260);
  const cv = document.createElement("canvas"); cv.width = 600; cv.height = 1000; bodyFront(new Pen(cv.getContext("2d")!), o, { expr: "smile", seed, light: -2.2, headTilt: 3 });
  const hy = HEADC.y, u = HEADC.u; c.drawImage(cv, 300 - 75 * u, hy - 62 * u, 150 * u, 160 * u, 28, 28, 244, 260);
  c.fillStyle = "#3a2a20"; c.font = `700 40px ${JP}`; c.textAlign = "center"; c.fillText(label, 150, 340); });
export const chabudai = (photo: THREE.Texture) => { const g = new THREE.Group(), wd = L("cb_wood", "#7a4a26");
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32), wd, [0, 0.33, 0])); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; g.add(mesh(boxGeo(V(-0.03, 0, -0.03), V(0.03, 0.31, 0.03)), wd, [Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38])); }
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), new THREE.MeshLambertMaterial({ map: photo })); fr.position.set(0, 0.5, -0.15); fr.rotation.x = -0.15; g.add(fr);
  g.add(mesh(boxGeo(V(-0.1, 0.355, -0.24), V(0.1, 0.37, -0.12)), L("cb_stand", "#3a2414")));
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 12), L("cb_vase", "#2a4a6a"), [0.25, 0.43, -0.1]));
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), L("cb_fl", "#f4b2c4"), [0.25 + (k - 1) * 0.04, 0.54 + k * 0.02, -0.1]));
  const cup = mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.07, 12), L("cb_cup", "#e8e2d6"), [-0.22, 0.39, 0.05]); g.add(cup);
  return g; };
/** cork board with pinned photos + hand-written notes (the evacuation-centre wall) */
export const boardTex = () => ctex("mb_board", 1024, 640, (c, r) => { c.fillStyle = "#b8925a"; c.fillRect(0, 0, 1024, 640); for (let k = 0; k < 9000; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "90,60,30" : "220,190,140"},${r() * 0.3})`; c.fillRect(r() * 1024, r() * 640, 2, 2); }
  c.strokeStyle = "#5a3a1e"; c.lineWidth = 26; c.strokeRect(0, 0, 1024, 640);
  for (let k = 0; k < 26; k++) { const x = 40 + (k % 9) * 110 + (r() - 0.5) * 20, y = 40 + Math.floor(k / 9) * 190 + (r() - 0.5) * 20; c.save(); c.translate(x + 45, y + 60); c.rotate((r() - 0.5) * 0.2);
    c.fillStyle = k % 3 === 0 ? "#f8f4e8" : "#fffbe0"; c.fillRect(-45, -60, 90, 120); c.fillStyle = "#4a4a50"; for (let l = 0; l < 6; l++) c.fillRect(-35, -44 + l * 16, 30 + r() * 40, 4); c.fillStyle = "#d83a2a"; c.beginPath(); c.arc(0, -56, 6, 0, 7); c.fill(); c.restore(); } });

// ---------------- after the wave ----------------
/** a randoseru (Japanese school bag) lying in the mud */
export const randoseru = () => { const g = new THREE.Group(), red = M("rs_red", () => new THREE.MeshPhongMaterial({ color: "#c41e24", shininess: 40, specular: "#552222" })), dk = L("rs_dk", "#6a0e10");
  g.add(mesh(boxGeo(V(-0.15, 0, -0.1), V(0.15, 0.36, 0.1)), red)); const flap = mesh(boxGeo(V(-0.155, 0.12, 0.1), V(0.155, 0.37, 0.12)), red); g.add(flap);
  g.add(mesh(boxGeo(V(-0.04, 0.12, 0.12), V(0.04, 0.16, 0.13)), L("rs_clasp", "#d8c070"))); for (const x of [-0.1, 0.1]) g.add(mesh(boxGeo(V(x - 0.02, 0.05, -0.12), V(x + 0.02, 0.33, -0.1)), dk));
  g.add(mesh(boxGeo(V(-0.15, 0.0, -0.1), V(0.15, 0.03, 0.1)), L("rs_mud", "#4a3a2a"))); return g; };
export const drawTeddy = (p: Pen) => { const g = p.g; g.save(); g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = "#a87a52";
  const blob = (x: number, y: number, rx: number, ry: number, col = "#a87a52") => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); };
  blob(70, 200, 34, 26); blob(186, 200, 34, 26); blob(128, 160, 70, 66); blob(128, 168, 36, 34, "#d8b088"); blob(56, 130, 26, 34); blob(200, 130, 26, 34);
  blob(80, 44, 26, 26); blob(176, 44, 26, 26); blob(80, 44, 12, 12, "#d8b088"); blob(176, 44, 12, 12, "#d8b088"); blob(128, 78, 60, 54); blob(128, 96, 24, 18, "#d8b088");
  g.fillStyle = INK; g.beginPath(); g.arc(106, 70, 7, 0, 7); g.arc(150, 70, 7, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 90, 8, 6, 0, 0, 7); g.fill();
  g.fillStyle = "rgba(70,55,40,0.45)"; g.beginPath(); g.ellipse(150, 180, 40, 20, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(90, 60, 20, 10, 0.4, 0, 7); g.fill(); g.restore(); };
/** broken planks + a wrecked roof section + tyres for the aftermath */
export const debris = (seed: number, n: number, r = 3) => { const g = new THREE.Group(), wds = ["#6a4a2e", "#7a5a3a", "#5a3e26", "#8a6a48"].map((c, i) => L("db_w" + i, c)), tile = L("db_tile", "#3a3e46"), mud = L("db_mud", "#4a3c2c");
  for (let k = 0; k < n; k++) { const a = hh(seed, k) * Math.PI * 2, d = 0.6 + hh(seed, k + 50) * r, len = 0.6 + hh(seed, k + 90) * 1.8;
    const p = mesh(boxGeo(V(-len / 2, -0.03, -0.08), V(len / 2, 0.03, 0.08)), wds[k % 4], [Math.cos(a) * d, 0.05 + hh(seed, k + 7) * 0.4, Math.sin(a) * d]);
    p.rotation.set((hh(seed, k + 11) - 0.5) * 1.2, hh(seed, k + 13) * 3, (hh(seed, k + 17) - 0.5) * 1.0); g.add(p); }
  for (let k = 0; k < 3; k++) { const rf = mesh(boxGeo(V(-0.9, -0.04, -0.6), V(0.9, 0.04, 0.6)), tile, [(hh(seed, k + 30) - 0.5) * r * 1.6, 0.25, -hh(seed, k + 31) * r]); rf.rotation.set(0.4 * (k - 1), k, 0.3); g.add(rf); }
  for (let k = 0; k < 8; k++) g.add(mesh(new THREE.SphereGeometry(0.4 + hh(seed, k + 60) * 0.4, 8, 6).scale(1, 0.35, 1), mud, [(hh(seed, k + 61) - 0.5) * r * 2, 0, -hh(seed, k + 62) * r * 1.2]));
  return g; };

// ---------------- the wave ----------------
const waterRamp = [[0, "#14384e"], [0.45, "#246c8c"], [0.78, "#4aa0b8"], [0.9, "#bfe4ec"], [1, "#ffffff"]] as const;
/** a curling wall of water: width w, unit height (scaled per frame by setWave) */
export const waveMesh = (w: number) => {
  const geo = new THREE.PlaneGeometry(w, 1, 80, 30), pos = geo.attributes.position, cols: number[] = [];
  for (let i = 0; i < pos.count; i++) { const v = pos.getY(i) + 0.5; let c = new THREE.Color(waterRamp[0][1]);
    for (let k = 1; k < waterRamp.length; k++) if (v <= waterRamp[k][0]) { c = new THREE.Color(waterRamp[k - 1][1]).lerp(new THREE.Color(waterRamp[k][1]), (v - waterRamp[k - 1][0]) / (waterRamp[k][0] - waterRamp[k - 1][0])); break; }
    cols.push(c.r, c.g, c.b); }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); (geo as unknown as { userData: { v0: Float32Array } }).userData = { v0: Float32Array.from(pos.array as Float32Array) };
  const st = ctex("wv_streak", 512, 256, (c, r) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 512, 256); for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "120,160,180"},${0.2 + r() * 0.35})`; c.fillRect(r() * 512, r() * 256, 2 + r() * 4, 20 + r() * 80); } });
  st.wrapS = THREE.RepeatWrapping; st.repeat.set(w / 6, 1);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, map: st, side: THREE.DoubleSide })); m.frustumCulled = false; return m;
};
/** pose the wave: front line at z (moving toward +z), height H, time t (ripples), centred on x0 */
export const setWave = (m: THREE.Mesh, x0: number, z: number, H: number, t: number) => {
  const P = m.geometry.attributes.position as THREE.BufferAttribute, v0 = (m.geometry as unknown as { userData: { v0: Float32Array } }).userData.v0;
  for (let i = 0; i < P.count; i++) { const x = v0[i * 3], v = v0[i * 3 + 1] + 0.5;
    const h = H * (1 + 0.12 * Math.sin(x / 7 + t * 0.9) + 0.06 * Math.sin(x / 2.3 - t * 2.1));
    const lip = v > 0.8 ? (v - 0.8) / 0.2 : 0, y = h * (v < 0.9 ? v : 0.9 + (v - 0.9) * 0.5) - lip * lip * h * 0.1;
    P.setXYZ(i, x0 + x, y - 0.2, z - h * 0.5 * (1 - v) * (1 - v) + h * 0.28 * lip * lip); }
  P.needsUpdate = true; m.geometry.computeBoundingSphere(); };

/** the handset held to the cheek (front cards; follows the last drawn head) */
export const handset = (p: Pen) => { const g = p.g, u = HEADC.u, cx = HEADC.x, cy = HEADC.y;
  const ear: [number, number] = [cx + 47 * u, cy - 4 * u], mic: [number, number] = [cx + 33 * u, cy + 33 * u];
  g.save(); g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 15 * u; g.beginPath(); g.moveTo(...ear); g.lineTo(...mic); g.stroke();
  g.strokeStyle = "#1e1e24"; g.lineWidth = 10 * u; g.beginPath(); g.moveTo(...ear); g.lineTo(...mic); g.stroke();
  for (const [x, y, r] of [[ear[0], ear[1], 10], [mic[0], mic[1], 9]] as [number, number, number][]) { g.fillStyle = "#1e1e24"; g.strokeStyle = INK; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(x - 3 * u, y, r * u * 0.8, r * u, 0.3, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(ear[0] + 2 * u, ear[1] - 3 * u, 2.5 * u, 4 * u, 0.3, 0, 7); g.fill();
  g.strokeStyle = "#1e1e24"; g.lineWidth = 2.2 * u; g.beginPath(); for (let k = 0; k < 10; k++) { g.arc(mic[0] + 4 * u, mic[1] + 10 * u + k * 5 * u, 3.5 * u, -1.2, Math.PI * 1.6); } g.stroke(); g.restore(); };
/** tear streams + drops falling from the eyes (k = 0..1 drop phase) */
export const tears = (p: Pen, k: number) => { const g = p.g, u = HEADC.u, cx = HEADC.x, cy = HEADC.y; g.save();
  for (const [sx, o] of [[-1, 0], [1, 0.5]] as [number, number][]) { const x = cx + sx * 13 * u, uu = (k + o) % 1;
    g.strokeStyle = "rgba(140,200,255,0.75)"; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(x, cy + 5 * u); g.quadraticCurveTo(x + sx * 2 * u, cy + 14 * u, x + sx * u, cy + 22 * u); g.stroke();
    g.fillStyle = "rgba(122,192,255,0.95)"; g.strokeStyle = "#2a5a9a"; g.lineWidth = 1.2 * u; g.beginPath(); g.ellipse(x + sx * u, cy + 22 * u + uu * 26 * u, 2.6 * u, 4 * u, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
export const glasses = (p: Pen) => { const g = p.g, u = HEADC.u, cx = HEADC.x, cy = HEADC.y; g.save(); g.strokeStyle = INK; g.lineWidth = 2.4 * u;
  g.beginPath(); g.arc(cx - 13 * u, cy, 9.5 * u, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + 13 * u, cy, 9.5 * u, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 3.5 * u, cy - u); g.lineTo(cx + 3.5 * u, cy - u); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.22)"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * 13 * u - 3 * u, cy - 3 * u, 2.5 * u, 0, 7); g.fill(); } g.restore(); };

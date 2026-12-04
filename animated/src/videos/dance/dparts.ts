// Set pieces for "The Dancing Plague of 1518" (Strasbourg): cobbled market square, half-timbered houses with steep
// tiled roofs, the pink-sandstone cathedral with its single tall spire, a stone well, the guildhall with doors that
// swing open, the wooden stage with bunting, the mountain road (green hills, pines, peaks) with wagons and a small
// stone shrine chapel.  Painted cards: horse, drum, pipe, lute, music notes, worn shoe, red shoes, the "banned"
// scroll, moldy bread, an empty bowl, sun, moon and stars.  three.js coords: y up, cameras mostly look along -z.
import * as THREE from "three";
import { boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen, INK } from "../bridge/toon";

const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const L = (k: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => M("dl_" + k, () => new THREE.MeshLambertMaterial({ color: col, ...extra }));
const T = (k: string, tex: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => M("dt_" + k, () => new THREE.MeshLambertMaterial({ map: tex, ...extra }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number], shadow = true) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = shadow; me.receiveShadow = true; return me; };
const box = (g: THREE.Group, a: [number, number, number], b: [number, number, number], m: THREE.Material) => { const me = mesh(boxGeo(V(...a), V(...b)), m); g.add(me); return me; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- textures ----------------
const cobbleTex = () => { const t = ctex("dc_cobble", 256, 256, (c, r) => { c.fillStyle = "#8a7a6a"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const cx = x * 16 + (y % 2) * 8 + (r() - 0.5) * 3, cy = y * 16 + (r() - 0.5) * 3; const v = 150 + r() * 50;
    c.fillStyle = `rgb(${v},${v * 0.9},${v * 0.8})`; c.beginPath(); c.ellipse(cx, cy, 7, 6, r(), 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.ellipse(cx - 1, cy - 2, 4, 2, 0, 0, 7); c.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(18, 18); return t; };
const grassTex = () => { const t = ctex("dc_grass", 256, 256, (c, r) => { c.fillStyle = "#6a9a48"; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 2400; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "40,80,30" : "160,200,100"},${r() * 0.25})`; c.fillRect(r() * 256, r() * 256, 2, 4); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t; };
const dirtTex = () => { const t = ctex("dc_dirt", 128, 256, (c, r) => { c.fillStyle = "#b8946a"; c.fillRect(0, 0, 128, 256);
  for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "120,90,60" : "230,210,170"},${r() * 0.3})`; c.fillRect(r() * 128, r() * 256, 4, 3); }
  c.fillStyle = "rgba(100,70,40,0.35)"; c.fillRect(30, 0, 10, 256); c.fillRect(88, 0, 10, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); return t; };
const sandstoneTex = () => { const t = ctex("dc_sandst", 256, 256, (c, r) => { c.fillStyle = "#c88a78"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 16; y++) { c.fillStyle = "rgba(110,50,40,0.35)"; c.fillRect(0, y * 16, 256, 2); for (let x = (y % 2) * 16; x < 256; x += 32) c.fillRect(x, y * 16, 2, 16); }
  for (let k = 0; k < 700; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "120,60,50" : "255,220,200"},${r() * 0.14})`; c.fillRect(r() * 256, r() * 256, 3, 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t; };
const greyStoneTex = () => { const t = ctex("dc_grey", 256, 256, (c, r) => { c.fillStyle = "#a8a29a"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 6; x++) { const v = 150 + r() * 40; c.fillStyle = `rgb(${v},${v * 0.97},${v * 0.92})`; c.fillRect(x * 44 + (y % 2) * 22 + 2, y * 26 + 2, 40, 22); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };
/** half-timbered front: plaster, dark oak frame with braces and St Andrew's crosses, leaded windows, window boxes */
const timberTex = (seed: number, floors: number, wm: number) => ctex("dc_timb" + seed + "_" + floors + "_" + wm, Math.round(wm * 40), floors * 112, (c, r) => {
  const W = Math.round(wm * 40), H = floors * 112, wall = ["#f2e6c8", "#ecd8b0", "#f4dcc8", "#e8e0c4", "#f0d0a8", "#e4ecd8"][seed % 6], oak = ["#4a2e1c", "#5a3a22", "#3e2a1e"][seed % 3];
  c.fillStyle = wall; c.fillRect(0, 0, W, H); for (let k = 0; k < 30; k++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "120,90,60"},0.06)`; c.beginPath(); c.ellipse(r() * W, r() * H, 20 + r() * 30, 8 + r() * 12, 0, 0, 7); c.fill(); }
  const bay = Math.max(2, Math.round(wm / 1.6)), bw = W / bay; c.strokeStyle = oak; c.lineCap = "square";
  for (let f = 0; f < floors; f++) { const y0 = f * 112, y1 = y0 + 112; c.lineWidth = 9; c.beginPath(); c.moveTo(0, y0 + 4); c.lineTo(W, y0 + 4); c.moveTo(0, y1 - 4); c.lineTo(W, y1 - 4); c.stroke();
    for (let b = 0; b <= bay; b++) { c.lineWidth = 8; c.beginPath(); c.moveTo(b * bw, y0); c.lineTo(b * bw, y1); c.stroke(); }
    for (let b = 0; b < bay; b++) { const x0 = b * bw, x1 = x0 + bw, win = f === floors - 1 ? (b + seed) % 3 !== 0 : f > 0 && (b + f + seed) % 2 === 0; c.lineWidth = 6;
      if (f === floors - 1 && b === Math.floor(bay / 2) && seed % 2 === 0) continue; // the door bay (door painted below)
      if (win) { const ww = bw * 0.5, wh = 56, wx = x0 + bw * 0.25, wy = y0 + 26; c.fillStyle = "#3a2a20"; c.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        const gg = c.createLinearGradient(wx, wy, wx + ww, wy + wh); gg.addColorStop(0, "#a8d8f0"); gg.addColorStop(1, "#4a7ab0"); c.fillStyle = gg; c.fillRect(wx, wy, ww, wh);
        c.strokeStyle = "rgba(40,30,20,0.7)"; c.lineWidth = 1.5; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(wx + (ww * k) / 4, wy); c.lineTo(wx + (ww * k) / 4, wy + wh); c.stroke(); c.beginPath(); c.moveTo(wx, wy + (wh * k) / 4); c.lineTo(wx + ww, wy + (wh * k) / 4); c.stroke(); }
        c.fillStyle = ["#c8302a", "#2a6ab0", "#2a8a4a"][(b + seed) % 3]; c.fillRect(wx - 6, wy + wh + 4, ww + 12, 10); for (let k = 0; k < 5; k++) { c.fillStyle = ["#e83a4a", "#f2c23a", "#f4f1ea"][(k + b) % 3]; c.beginPath(); c.arc(wx + k * (ww / 4), wy + wh + 2, 4, 0, 7); c.fill(); }
        c.strokeStyle = oak; }
      else { c.lineWidth = 7; c.beginPath(); if ((b + f + seed) % 2) { c.moveTo(x0, y0 + 8); c.lineTo(x1, y1 - 8); c.moveTo(x1, y0 + 8); c.lineTo(x0, y1 - 8); } else { c.moveTo(x0, y1 - 8); c.lineTo(x0 + bw / 2, y0 + 8); c.lineTo(x1, y1 - 8); } c.stroke(); } } }
  if (seed % 2 === 0) { const b = Math.floor(bay / 2), dx = b * bw + bw * 0.18, dw = bw * 0.64, dy = H - 96; c.fillStyle = "#6a3e22"; c.strokeStyle = "#2a1a10"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(dx, H); c.lineTo(dx, dy + dw / 2); c.arc(dx + dw / 2, dy + dw / 2, dw / 2, Math.PI, 0); c.lineTo(dx + dw, H); c.closePath(); c.fill(); c.stroke();
    for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(dx + (dw * k) / 3, dy + 8); c.lineTo(dx + (dw * k) / 3, H); c.stroke(); } c.fillStyle = "#e8c45a"; c.beginPath(); c.arc(dx + dw * 0.78, H - 46, 4, 0, 7); c.fill(); }
  c.fillStyle = "rgba(60,40,30,0.3)"; c.fillRect(0, H - 14, W, 14); });
const tileTex = (col: string) => { const t = ctex("dc_tile" + col, 256, 256, (c, r) => { c.fillStyle = "#3b2420"; c.fillRect(0, 0, 256, 256); const base = new THREE.Color(col);
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) { const x = i * 32 + (row % 2) * 16, y = row * 16, cc = base.clone().offsetHSL(0, 0, (r() - 0.5) * 0.1);
    c.fillStyle = "#" + cc.getHexString(); c.beginPath(); c.moveTo(x + 1, y); c.lineTo(x + 31, y); c.lineTo(x + 31, y + 10); c.quadraticCurveTo(x + 16, y + 18, x + 1, y + 10); c.closePath(); c.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };
const plankTex = () => { const t = ctex("dc_plank", 256, 256, (c, r) => { for (let i = 0; i < 8; i++) { const v = 0.85 + r() * 0.3; c.fillStyle = `rgb(${Math.round(176 * v)},${Math.round(124 * v)},${Math.round(72 * v)})`; c.fillRect(0, i * 32, 256, 32);
  c.fillStyle = "rgba(50,30,15,0.8)"; c.fillRect(0, i * 32, 256, 3); for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(90,60,30,0.3)"; c.fillRect(r() * 256, i * 32 + 6 + r() * 20, 30 + r() * 60, 2); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ---------------- the square ----------------
export const townGround = () => { const g = new THREE.Group();
  const p = mesh(new THREE.PlaneGeometry(220, 220), T("cob", cobbleTex()), [0, 0, -40]); p.rotation.x = -Math.PI / 2; g.add(p);
  const far = mesh(new THREE.PlaneGeometry(900, 900), L("farfield", "#7a9a58"), [0, -0.05, -300]); far.rotation.x = -Math.PI / 2; g.add(far); return g; };
/** a half-timbered house, front face on +z at z=0, w wide, floors x 2.8 m, steep tiled gable roof (ridge along z) */
export const timberHouse = (seed: number, w = 5, floors = 3, d = 6) => { const g = new THREE.Group(), H = floors * 2.8;
  const fr = T("tf" + seed + "_" + floors + "_" + w, timberTex(seed, floors, w));
  const side = L("hside" + (seed % 6), ["#f2e6c8", "#ecd8b0", "#f4dcc8", "#e8e0c4", "#f0d0a8", "#e4ecd8"][seed % 6]);
  const mats6 = [side, side, side, side, fr, side];
  g.add(mesh(new THREE.BoxGeometry(w, H, d), mats6, [0, H / 2, -d / 2]));
  const base = mesh(new THREE.BoxGeometry(w + 0.1, 0.5, d + 0.1), L("hbase", "#8a7a68"), [0, 0.25, -d / 2]); g.add(base);
  const rh = w * 0.95, roofM = T("roof" + (seed % 4), tileTex(["#b8482e", "#a84028", "#c8603a", "#8a3a2a"][seed % 4]));
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.35, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.35, 0); sh.lineTo(-w / 2 - 0.35, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); const roof = mesh(rg, [L("gable" + (seed % 6), ["#f2e6c8", "#ecd8b0", "#f4dcc8", "#e8e0c4", "#f0d0a8", "#e4ecd8"][seed % 6]), roofM], [0, H, 0.3]); roof.rotation.y = Math.PI; roof.position.z = 0.3; roof.position.x = 0;
  // ExtrudeGeometry groups: 0 = caps (gable ends), 1 = sides (the roof slopes)
  g.add(roof);
  // a little dormer window and a chimney for variety
  if (seed % 3 === 0) { const ch = mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), L("chim", "#9a5a40"), [w * 0.22, H + rh * 0.6, -d * 0.4]); g.add(ch); }
  return g; };
/** the cathedral: pink sandstone west front, rose window, three portals, one tall north tower with an open spire */
export const cathedral = () => { const g = new THREE.Group(), st = T("sandst", sandstoneTex()), dk = L("catdk", "#7a3e34");
  const nave = mesh(new THREE.BoxGeometry(18, 22, 40), st, [0, 11, -20]); g.add(nave);
  const front = mesh(new THREE.BoxGeometry(22, 34, 4), st, [0, 17, 0]); g.add(front);
  // rose window
  const rose = mesh(new THREE.CircleGeometry(4, 32), M("dl_rose", () => new THREE.MeshBasicMaterial({ map: ctex("dc_rose", 256, 256, (c) => { c.fillStyle = "#3a2050"; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill();
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; c.fillStyle = ["#c8302a", "#2a6ad0", "#f2c23a", "#2a8a4a"][k % 4]; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 118, a, a + 0.32); c.closePath(); c.fill(); }
    c.strokeStyle = "#7a3e34"; c.lineWidth = 6; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122); c.stroke(); }
    c.beginPath(); c.arc(128, 128, 40, 0, 7); c.stroke(); c.beginPath(); c.arc(128, 128, 122, 0, 7); c.stroke(); c.fillStyle = "#f2c23a"; c.beginPath(); c.arc(128, 128, 18, 0, 7); c.fill(); }) })), [0, 20, 2.05], false); g.add(rose);
  for (const x of [-6.5, 0, 6.5]) { const s = x === 0 ? 1.3 : 1; const dr = new THREE.Shape(); dr.moveTo(-1.6 * s, 0); dr.lineTo(-1.6 * s, 4 * s); dr.quadraticCurveTo(0, 7.5 * s, 1.6 * s, 4 * s); dr.lineTo(1.6 * s, 0);
    const pm = mesh(new THREE.ShapeGeometry(dr), dk, [x, 0, 2.06], false); g.add(pm); }
  // gothic lancet strips
  for (let k = 0; k < 10; k++) { const x = -9.5 + k * 2.1; if (Math.abs(x) < 4.5) continue; box(g, [x - 0.3, 9, 2.0], [x + 0.3, 30, 2.15], dk); }
  // the north tower (left) and its spire
  const tw = mesh(new THREE.BoxGeometry(8, 30, 6), st, [-7, 49, -0.5]); g.add(tw);
  const oct = mesh(new THREE.CylinderGeometry(2.6, 3.2, 12, 8), st, [-7, 70, -0.5]); g.add(oct);
  const sp = mesh(new THREE.ConeGeometry(2.8, 24, 8), st, [-7, 88, -0.5]); g.add(sp);
  for (let k = 0; k < 4; k++) { const tt = mesh(new THREE.ConeGeometry(0.6, 6, 6), st, [-7 + [-3.3, 3.3, -3.3, 3.3][k], 66, -0.5 + [-2.4, -2.4, 2.4, 2.4][k]]); g.add(tt); }
  box(g, [-11, 34, -2], [11, 35, 2.2], dk);
  // flat terrace on the right (the second tower was never built)
  const rt = mesh(new THREE.BoxGeometry(8, 4, 6), st, [7, 36, -0.5]); g.add(rt);
  return g; };
export const well = () => { const g = new THREE.Group(), st = T("grey", greyStoneTex()), wood = L("wellwood", "#6a4426");
  g.add(mesh(new THREE.CylinderGeometry(1.1, 1.2, 1.0, 16, 1, true), st, [0, 0.5, 0])); g.add(mesh(new THREE.CircleGeometry(1.05, 16).rotateX(-Math.PI / 2), L("wellwater", "#2a4a5a"), [0, 0.7, 0], false));
  for (const x of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.15, 2.2, 0.15), wood, [x, 1.6, 0])); g.add(mesh(new THREE.BoxGeometry(2.4, 0.15, 0.15), wood, [0, 2.65, 0]));
  const rf = mesh(new THREE.ConeGeometry(1.6, 1.0, 4), T("roof1", tileTex("#a84028")), [0, 3.2, 0]); rf.rotation.y = Math.PI / 4; g.add(rf);
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.32, 10), L("bucket", "#8a5a32"), [0.3, 1.6, 0])); return g; };
/** the guildhall front (big double doors at x=0 on its face), doors returned so the world can swing them */
export const guildhall = () => { const g = new THREE.Group(), st = T("sandst", sandstoneTex());
  g.add(mesh(new THREE.BoxGeometry(9, 9, 7), st, [0, 4.5, -3.5]));
  const rf = new THREE.Shape(); rf.moveTo(-4.9, 0); rf.lineTo(0, 5); rf.lineTo(4.9, 0); rf.lineTo(-4.9, 0);
  const r = mesh(new THREE.ExtrudeGeometry(rf, { depth: 7.6, bevelEnabled: false }), [st, T("roof3", tileTex("#8a3a2a"))], [0, 9, 0.3]); r.rotation.y = Math.PI; g.add(r);
  // stepped gable decoration
  for (let k = 0; k < 4; k++) box(g, [-3.6 + k * 0.9, 9, 0.0], [3.6 - k * 0.9, 9.6 + k * 1.1, 0.3], st);
  const dark = mesh(new THREE.PlaneGeometry(3.0, 3.8), L("ghdark", "#2a1a14"), [0, 1.9, 0.02], false); g.add(dark);
  box(g, [-1.9, 3.8, 0], [1.9, 4.3, 0.35], L("ghlintel", "#7a3e34"));
  const banner = mesh(new THREE.PlaneGeometry(2.0, 1.2), M("dl_ghsign", () => new THREE.MeshLambertMaterial({ map: ctex("dc_ghsign", 256, 160, (c) => { c.fillStyle = "#2a4a8a"; c.fillRect(0, 0, 256, 160); c.strokeStyle = "#f2c23a"; c.lineWidth = 8; c.strokeRect(8, 8, 240, 144);
    c.fillStyle = "#f2c23a"; c.beginPath(); c.moveTo(128, 30); c.lineTo(160, 80); c.lineTo(128, 130); c.lineTo(96, 80); c.closePath(); c.fill(); }) })), [0, 5.6, 0.05], false); g.add(banner);
  const doorM = M("dl_ghdoor", () => new THREE.MeshLambertMaterial({ map: ctex("dc_ghdoor", 128, 256, (c) => { c.fillStyle = "#6a3e22"; c.fillRect(0, 0, 128, 256); c.fillStyle = "rgba(30,15,8,0.6)"; for (let k = 1; k < 4; k++) c.fillRect(k * 32, 0, 3, 256);
    c.fillStyle = "#2a2a2a"; for (const y of [50, 200]) c.fillRect(0, y, 128, 10); c.fillStyle = "#c8a040"; c.beginPath(); c.arc(100, 130, 8, 0, 7); c.fill(); }) }));
  const doors: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const pivot = new THREE.Group(); pivot.position.set(s * 1.5, 0, 0.05); const d = mesh(new THREE.BoxGeometry(1.5, 3.8, 0.1), doorM, [-s * 0.75, 1.9, 0]); pivot.add(d); g.add(pivot); doors.push(pivot); }
  return { g, doors }; };
/** the wooden stage: 5.5 x 3.5, 1 m high, with steps and coloured bunting on poles */
export const stage = () => { const g = new THREE.Group(), pl = T("plank", plankTex()), post = L("stpost", "#5a3a20");
  g.add(mesh(new THREE.BoxGeometry(5.5, 1.0, 3.5), [post, post, pl, post, post, post], [0, 0.5, 0]));
  for (const x of [-2.6, 2.6]) for (const z of [-1.6, 1.6]) g.add(mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), post, [x, 1.7, z]));
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.BoxGeometry(1.2, 0.33, 0.4), pl, [2.0, 0.16 + k * 0.33 - 0.33 * 0, 2.0 + (2 - k) * 0.4 - 0.4]));
  const bunt = M("dl_bunt", () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: ctex("dc_bunt", 512, 64, (c) => { for (let k = 0; k < 12; k++) { c.fillStyle = ["#e83a4a", "#f2c23a", "#2a6ad0", "#2a9a4a"][k % 4]; c.beginPath(); c.moveTo(k * 42 + 2, 0); c.lineTo(k * 42 + 40, 0); c.lineTo(k * 42 + 21, 60); c.closePath(); c.fill(); } }), transparent: true, alphaTest: 0.3 }));
  for (const z of [-1.6, 1.6]) { const b = mesh(new THREE.PlaneGeometry(5.2, 0.5), bunt, [0, 3.1, z], false); g.add(b); }
  { const b = mesh(new THREE.PlaneGeometry(3.2, 0.5), bunt, [-2.6, 3.1, 0], false); b.rotation.y = Math.PI / 2; g.add(b); const b2 = b.clone(); b2.position.x = 2.6; g.add(b2); }
  return g; };
export const barrel = () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.9, 12), L("barrel", "#8a5a32"), [0, 0.45, 0]));
  for (const y of [0.15, 0.75]) g.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 12), L("hoop", "#3a3a3a"), [0, y, 0])); return g; };
export const cart = () => { const g = new THREE.Group(), w = L("cartw", "#8a5a32"); box(g, [-0.8, 0.5, -1.1], [0.8, 0.65, 1.1], w); for (const x of [-0.8, 0.8]) box(g, [x - 0.05, 0.65, -1.1], [x + 0.05, 1.0, 1.1], w);
  for (const z of [-0.6, 0.6]) for (const x of [-0.9, 0.9]) { const wh = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 12), L("wheel", "#5a3a20"), [x, 0.45, z]); wh.rotation.z = Math.PI / 2; g.add(wh); } return g; };

// ---------------- the mountain road and the shrine ----------------
export const mtnGround = () => { const g = new THREE.Group();
  const p = mesh(new THREE.PlaneGeometry(700, 700), T("grass", grassTex()), [0, 0, -100]); p.rotation.x = -Math.PI / 2; g.add(p);
  const rd = mesh(new THREE.PlaneGeometry(4.2, 120), T("dirt", dirtTex()), [0, 0.02, -40]); rd.rotation.x = -Math.PI / 2; g.add(rd); return g; };
export const pine = (seed: number, h = 6) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.16, 0.24, h * 0.3, 6), L("pinetr", "#5a3a20"), [0, h * 0.15, 0]));
  const col = ["#2a6a3a", "#3a7a42", "#245a34"][seed % 3]; for (let k = 0; k < 3; k++) g.add(mesh(new THREE.ConeGeometry(h * (0.3 - k * 0.07), h * 0.42, 8), L("pine" + col, col), [0, h * (0.36 + k * 0.2), 0])); return g; };
export const peak = (h: number, r: number, snow = true) => { const g = new THREE.Group(); g.add(mesh(new THREE.ConeGeometry(r, h, 7), L("peak", "#6a7a8a"), [0, h / 2, 0], false));
  if (snow) g.add(mesh(new THREE.ConeGeometry(r * 0.32, h * 0.32, 7), L("snow", "#f4f6fa"), [0, h - h * 0.16 + 0.05, 0], false)); return g; };
export const hill = (r: number, h: number, col = "#5a8a40") => { const m = mesh(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), L("hill" + col, col), undefined, false); m.scale.y = h / r; return m; };
/** the little stone shrine chapel: front on +z with an arched doorway, a bell turret and a cross */
export const shrine = () => { const g = new THREE.Group(), st = T("grey", greyStoneTex());
  g.add(mesh(new THREE.BoxGeometry(5, 4.2, 7), st, [0, 2.1, -3.5]));
  const rf = new THREE.Shape(); rf.moveTo(-2.9, 0); rf.lineTo(0, 2.6); rf.lineTo(2.9, 0); rf.lineTo(-2.9, 0);
  const r = mesh(new THREE.ExtrudeGeometry(rf, { depth: 7.6, bevelEnabled: false }), [st, T("roof0", tileTex("#b8482e"))], [0, 4.2, 0.3]); r.rotation.y = Math.PI; g.add(r);
  const dr = new THREE.Shape(); dr.moveTo(-0.9, 0); dr.lineTo(-0.9, 1.8); dr.absarc(0, 1.8, 0.9, Math.PI, 0, true); dr.lineTo(0.9, 0);
  g.add(mesh(new THREE.ShapeGeometry(dr), L("shrdoor", "#3a2414"), [0, 0, 0.02], false));
  g.add(mesh(new THREE.BoxGeometry(1.2, 1.8, 1.2), st, [0, 7.4, -0.6]));
  g.add(mesh(new THREE.ConeGeometry(1.0, 1.4, 4), T("roof0", tileTex("#b8482e")), [0, 9.0, -0.6]));
  g.add(mesh(new THREE.SphereGeometry(0.28, 10, 8), L("bell", "#c8902a"), [0, 7.2, 0.05]));
  box(g, [-0.06, 9.6, -0.66], [0.06, 10.6, -0.54], L("cross", "#c8902a")); box(g, [-0.3, 10.15, -0.66], [0.3, 10.27, -0.54], L("cross", "#c8902a"));
  // candles by the door
  for (const x of [-1.4, 1.4]) { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), L("candle", "#f4efe2"), [x, 0.25, 0.6])); }
  return g; };
/** a 3D wagon bed (the horse is a painted card), facing -z, wheels returned for spinning */
export const wagon = () => { const g = new THREE.Group(), w = L("wagw", "#9a6a3a"), dk = L("wagdk", "#5a3a20");
  box(g, [-1.0, 0.7, -1.6], [1.0, 0.85, 1.6], w); for (const x of [-1.0, 1.0]) box(g, [x - 0.06, 0.85, -1.6], [x + 0.06, 1.25, 1.6], w); box(g, [-1.0, 0.85, 1.54], [1.0, 1.25, 1.66], w);
  box(g, [-0.06, 0.6, -3.0], [0.06, 0.7, -1.6], dk);
  const wheels: THREE.Object3D[] = [];
  for (const z of [-1.1, 1.1]) for (const x of [-1.1, 1.1]) { const wg = new THREE.Group(); wg.position.set(x, 0.55, z); const wh = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 14), dk); wh.rotation.z = Math.PI / 2; wg.add(wh);
    for (let k = 0; k < 3; k++) { const sp = mesh(new THREE.BoxGeometry(0.12, 1.0, 0.08), w); sp.rotation.x = (k / 3) * Math.PI; wg.add(sp); } g.add(wg); wheels.push(wg); }
  return { g, wheels }; };

// ---------------- painted cards ----------------
export const drawHorse = (phase: number, col = "#8a5a32") => (p: Pen) => { const g = p.g, two = Math.PI * 2; g.save(); g.lineJoin = "round"; g.lineCap = "round"; const dk = "#6a4224";
  const leg = (x: number, ph: number, front: boolean) => { const s = Math.sin(two * (phase + ph)); const kx = x + s * 16, fx = x + s * 30; g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(x, 230); g.lineTo(kx, 312); g.lineTo(fx, 392); g.stroke();
    g.strokeStyle = front ? col : dk; g.lineWidth = 15; g.beginPath(); g.moveTo(x, 230); g.lineTo(kx, 312); g.lineTo(fx, 392); g.stroke(); g.fillStyle = "#2a1a10"; g.beginPath(); g.ellipse(fx + 4, 396, 13, 7, 0, 0, two); g.fill(); };
  leg(180, 0.5, false); leg(400, 0, false);
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.ellipse(300, 200, 165, 70, 0, 0, two); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(420, 170); g.bezierCurveTo(450, 120, 470, 80, 490, 50); g.lineTo(560, 92); g.bezierCurveTo(575, 110, 560, 128, 540, 120); g.lineTo(505, 108); g.bezierCurveTo(490, 150, 470, 200, 440, 225); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a1a10"; g.beginPath(); g.moveTo(488, 46); g.bezierCurveTo(470, 90, 450, 130, 430, 168); g.lineTo(415, 150); g.bezierCurveTo(440, 110, 455, 80, 478, 44); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(492, 40); g.lineTo(500, 18); g.lineTo(508, 44); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(520, 78, 6, 0, two); g.fill();
  g.strokeStyle = "#2a1a10"; g.lineWidth = 16; g.beginPath(); g.moveTo(140, 180); g.quadraticCurveTo(100, 230, 118, 300); g.stroke();
  g.strokeStyle = "#c8302a"; g.lineWidth = 10; g.beginPath(); g.moveTo(430, 190); g.quadraticCurveTo(350, 240, 260, 175); g.stroke();
  leg(210, 0, true); leg(430, 0.5, true);
  g.restore(); };
export const drawDrum = (hit: number) => (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "#c8302a"; g.fillRect(40, 70, 176, 120); g.strokeRect(40, 70, 176, 120);
  g.strokeStyle = "#f2c23a"; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(40 + k * 44, 74); g.lineTo(62 + k * 44, 186); g.moveTo(84 + k * 44, 74); g.lineTo(62 + k * 44, 186); } g.stroke();
  g.fillStyle = "#f4ead0"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(128, 70, 88, 22, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(170, 40); g.rotate(-0.6 + hit * 0.6); g.fillStyle = "#e8c890"; g.fillRect(-5, -60, 10, 70); g.strokeRect(-5, -60, 10, 70); g.beginPath(); g.arc(0, -62, 10, 0, 7); g.fill(); g.stroke(); g.restore(); g.restore(); };
export const drawPipe = (p: Pen) => { const g = p.g; g.save(); g.translate(128, 128); g.rotate(-0.5); g.fillStyle = "#c89a5a"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-10, -100); g.lineTo(10, -100); g.lineTo(18, 70); g.quadraticCurveTo(0, 110, -18, 70); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a2414"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(0, -60 + k * 24, 4.5, 0, 7); g.fill(); } g.restore(); };
export const drawLute = (p: Pen) => { const g = p.g; g.save(); g.translate(128, 140); g.rotate(0.5); g.fillStyle = "#c8863a"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 30, 62, 72, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#3a2414"; g.beginPath(); g.arc(0, 20, 16, 0, 7); g.fill(); g.fillStyle = "#8a5a2a"; g.fillRect(-10, -130, 20, 100); g.strokeRect(-10, -130, 20, 100); g.save(); g.translate(0, -130); g.rotate(-0.9); g.fillRect(-10, -30, 20, 34); g.strokeRect(-10, -30, 20, 34); g.restore();
  g.strokeStyle = "#f4efe2"; g.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 3, -128); g.lineTo(k * 6, 80); g.stroke(); } g.restore(); };
export const drawNote = (k: number) => (p: Pen) => { const g = p.g; g.save(); g.fillStyle = ["#2a1a40", "#c8302a", "#2a4a8a"][k % 3]; g.strokeStyle = "#ffffff"; g.lineWidth = 8;
  const one = (x: number, y: number) => { g.beginPath(); g.ellipse(x, y, 20, 15, -0.4, 0, 7); g.stroke(); g.fill(); g.fillRect(x + 14, y - 80, 9, 80); };
  if (k % 2) { one(70, 190); one(170, 170); g.fillRect(84, 102, 109, 18); g.strokeRect(84, 102, 109, 18); } else { one(110, 190); g.beginPath(); g.moveTo(132, 110); g.quadraticCurveTo(180, 130, 170, 170); g.lineWidth = 9; g.strokeStyle = g.fillStyle as string; g.stroke(); } g.restore(); };
export const drawShoeWorn = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#6a4426"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(30, 150); g.quadraticCurveTo(30, 80, 90, 80); g.lineTo(150, 90); g.quadraticCurveTo(230, 100, 232, 160); g.lineTo(232, 180); g.lineTo(28, 180); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#e8b090"; g.beginPath(); g.ellipse(150, 166, 30, 12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e8b090"; g.beginPath(); g.ellipse(70, 120, 16, 10, 0.3, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#3a2414"; g.lineWidth = 3; g.beginPath(); g.moveTo(100, 82); g.lineTo(110, 110); g.lineTo(96, 130); g.stroke(); g.restore(); };
export const drawRedShoes = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 7;
  for (const [x, y] of [[20, 100], [120, 130]] as [number, number][]) { g.fillStyle = "#d8202a"; g.beginPath(); g.moveTo(x, y + 60); g.quadraticCurveTo(x, y, x + 50, y + 4); g.lineTo(x + 70, y + 10); g.quadraticCurveTo(x + 120, y + 20, x + 116, y + 60); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(x + 40, y + 16, 18, 5, -0.2, 0, 7); g.fill(); g.strokeStyle = "#f2c23a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 60, y + 20); g.lineTo(x + 60, y + 44); g.moveTo(x + 50, y + 30); g.lineTo(x + 70, y + 30); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7; }
  g.restore(); };
export const drawScroll = (u: number) => (p: Pen) => { const g = p.g; g.save(); const h = 40 + 260 * u; g.fillStyle = "#f2e2b8"; g.strokeStyle = INK; g.lineWidth = 7; g.fillRect(40, 40, 176, h); g.strokeRect(40, 40, 176, h);
  for (const y of [40, 40 + h]) { g.fillStyle = "#c8a060"; g.beginPath(); g.ellipse(128, y, 100, 16, 0, 0, 7); g.fill(); g.stroke(); }
  if (u > 0.6) { g.globalAlpha = Math.min(1, (u - 0.6) / 0.3); g.fillStyle = "#2a1a10"; for (let k = 0; k < 5; k++) g.fillRect(64, 80 + k * 22, 128 - (k % 2) * 30, 6);
    g.save(); g.translate(128, 250); g.rotate(-0.25); g.strokeStyle = "#c8202a"; g.lineWidth = 8; g.strokeRect(-70, -26, 140, 52); g.fillStyle = "#c8202a"; g.font = "900 38px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BANNED", 0, 2); g.restore();
    g.fillStyle = "#c8202a"; g.beginPath(); g.arc(180, 200, 16, 0, 7); g.fill(); }
  g.restore(); };
export const drawBread = (mold: number) => (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#c8863a"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 140, 108, 62, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#8a5420"; g.lineWidth = 6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(60 + k * 40, 100); g.quadraticCurveTo(76 + k * 40, 130, 70 + k * 40, 170); g.stroke(); }
  if (mold > 0) { g.globalAlpha = mold; for (const [x, y, r] of [[90, 120, 26], [160, 150, 32], [130, 110, 18], [200, 125, 16], [70, 160, 14]] as [number, number, number][]) { g.fillStyle = "#6aa04a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#3a6a2a"; g.beginPath(); g.arc(x + 4, y + 3, r * 0.5, 0, 7); g.fill(); g.fillStyle = "#c8e0a0"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.2, 0, 7); g.fill(); } }
  g.restore(); };
export const drawBowl = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#8a5a32"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(30, 110); g.quadraticCurveTo(128, 260, 226, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3a2414"; g.beginPath(); g.ellipse(128, 110, 98, 22, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#f2e2b8"; g.lineWidth = 5; g.beginPath(); g.moveTo(170, 70); g.lineTo(200, 20); g.stroke();
  g.fillStyle = "#c8a060"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(196 + k * 6, 30 - k * 10, 6, 10, 0.5, 0, 7); g.fill(); } g.restore(); };
export const drawSun = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,210,1)"); gr.addColorStop(0.35, "rgba(255,220,120,0.9)"); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
export const drawMoon = (p: Pen) => { const g = p.g; g.save(); const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(220,230,255,0.5)"); gr.addColorStop(1, "rgba(220,230,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f4f2e0"; g.beginPath(); g.arc(128, 128, 54, 0, 7); g.fill(); g.fillStyle = "rgba(180,180,170,0.6)"; for (const [x, y, r] of [[110, 110, 10], [148, 140, 14], [120, 150, 7]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); };
export const drawStar = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.2, "rgba(255,255,230,0.7)"); gr.addColorStop(1, "rgba(255,255,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); };
export const drawSweat = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#9ad8ff"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(56, 40, 32, 58); g.quadraticCurveTo(8, 40, 32, 6); g.fill(); g.stroke(); g.restore(); };
export const drawHeat = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = "rgba(255,170,80,0.55)"; g.lineWidth = 10; g.lineCap = "round"; for (let k = 0; k < 4; k++) { g.beginPath(); const x = 40 + k * 56; g.moveTo(x, 240); for (let y = 240; y > 20; y -= 10) g.lineTo(x + Math.sin(y * 0.05 + k) * 14, y); g.stroke(); } g.restore(); };
export const drawVitus = (p: Pen) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = "#c8a878";
  g.beginPath(); g.moveTo(80, 380); g.lineTo(90, 150); g.quadraticCurveTo(128, 120, 166, 150); g.lineTo(176, 380); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(128, 100, 42, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#f2c23a"; g.lineWidth = 6; g.beginPath(); g.arc(128, 96, 58, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.fillStyle = "#8a7a6a"; g.strokeStyle = INK; g.lineWidth = 7; g.fillRect(60, 380, 136, 40); g.strokeRect(60, 380, 136, 40); g.fillStyle = INK; g.beginPath(); g.arc(114, 100, 4, 0, 7); g.arc(142, 100, 4, 0, 7); g.fill(); g.restore(); };

// Set pieces for "Donnie Brasco" (New York, 1976-81), built like Tulip Mania: merged boxes + real 3D ink outlines.
// Brooklyn street at night: brownstones with stoops, brick tenements with zig-zag fire escapes, bracketed cornices,
// sash windows with stone lintels and window AC units, storefronts with glowing neon signs, the mob lounge with a real
// interior (bar, stools, mirror and bottles, booths, pool table, jukebox, the back room), boxy 70s sedans and a yellow
// cab, cobra-head streetlights, hydrant, phone booth, newsstand, trash cans, steaming manholes, wet asphalt, and the
// Manhattan skyline with the Twin Towers.  Also the 1976 FBI field office.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { mergeGeometries as MERGE } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Build, lam, ink, hh, V3, brickTex } from "../tulip/tparts";

const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
const tex = (k: string, w: number, h: number, f: (c: CanvasRenderingContext2D, r: () => number) => void) => { const t = ctex(k, w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const brownTex = (col: string) => tex("b_brown" + col, 256, 256, (c, r) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); const b = new THREE.Color(col);
  for (let y = 0; y < 8; y++) { c.fillStyle = "rgba(20,10,5,0.35)"; c.fillRect(0, y * 32, 256, 2); for (let x = (y % 2) * 40; x < 256; x += 80) c.fillRect(x, y * 32, 2, 32); }
  for (let k = 0; k < 600; k++) { const cc = b.clone().offsetHSL(0, 0, (r() - 0.5) * 0.1); c.fillStyle = "#" + cc.getHexString() + "55"; c.fillRect(r() * 256, r() * 256, 4, 3); } });
const asphaltTex = () => tex("b_asph", 256, 256, (c, r) => { c.fillStyle = "#26262e"; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 2500; k++) { const v = 30 + r() * 40; c.fillStyle = `rgba(${v},${v},${v + 6},0.6)`; c.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(10,10,14,0.4)"; c.beginPath(); c.ellipse(r() * 256, r() * 256, 20 + r() * 30, 8 + r() * 10, r() * 3, 0, 7); c.fill(); } });
const concreteTex = () => tex("b_conc", 256, 256, (c, r) => { c.fillStyle = "#7a7672"; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { const v = 100 + r() * 40; c.fillStyle = `rgba(${v},${v},${v - 4},0.35)`; c.fillRect(r() * 256, r() * 256, 3, 3); }
  c.fillStyle = "rgba(40,36,34,0.7)"; c.fillRect(0, 0, 256, 2); c.fillRect(0, 128, 256, 2); c.fillRect(0, 0, 2, 256); c.fillRect(128, 0, 2, 256); });
const roadLineTex = () => ctex("b_line", 64, 256, (c) => { c.fillStyle = "#e8c23a"; c.fillRect(18, 0, 10, 256); c.fillRect(36, 0, 10, 256); });
const panelTex = () => tex("b_panel", 256, 256, (c, r) => { for (let i = 0; i < 8; i++) { const v = 0.85 + r() * 0.25; c.fillStyle = `rgb(${Math.round(110 * v)},${Math.round(66 * v)},${Math.round(36 * v)})`; c.fillRect(i * 32, 0, 32, 256); c.fillStyle = "rgba(20,10,5,0.6)"; c.fillRect(i * 32, 0, 2, 256); } });
const tileTex = () => tex("b_tile", 256, 256, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#d8d0bc" : "#8a8270"; c.fillRect(x * 32, y * 32, 32, 32); } });
const carpetTex = () => tex("b_carpet", 128, 128, (c, r) => { c.fillStyle = "#6a1e22"; c.fillRect(0, 0, 128, 128); for (let k = 0; k < 400; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "30,8,10" : "140,60,50"},0.3)`; c.fillRect(r() * 128, r() * 128, 2, 2); } });
/** a glowing neon sign texture: tubes of light spelling the text, with a soft halo */
export const neonTex = (text: string, col: string, vertical = false) => ctex("b_neon" + text + col + vertical, vertical ? 128 : 512, vertical ? 512 : 160, (c) => {
  const W = vertical ? 128 : 512, H = vertical ? 512 : 160; c.clearRect(0, 0, W, H); c.fillStyle = "rgba(10,6,14,0.82)"; const rr = 18; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, rr); c.fill();
  c.strokeStyle = col; c.lineWidth = 4; c.shadowColor = col; c.shadowBlur = 14; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, rr - 6); c.stroke();
  c.textAlign = "center"; c.textBaseline = "middle"; c.font = `italic 700 ${vertical ? 78 : Math.min(96, 900 / text.length)}px Georgia, serif`;
  const draw = (x: number, y: number, s: string) => { c.shadowBlur = 24; c.lineWidth = 7; c.strokeStyle = col; c.strokeText(s, x, y); c.shadowBlur = 8; c.lineWidth = 2.5; c.strokeStyle = "#ffffff"; c.strokeText(s, x, y); };
  if (vertical) [...text].forEach((ch, i) => draw(64, 60 + i * ((H - 100) / Math.max(1, text.length - 1)), ch)); else draw(W / 2, H / 2 + 4, text); });
const stdMats = (b: Build, brick: string, brown: boolean) => b.mat("brick", lam("#ffffff", brown ? brownTex(brick) : brickTex(brick)), brown ? 0.5 : 0.9).mat("stone", lam("#c8bca8")).mat("cornice", lam(brown ? "#3a2a24" : "#5a4a42"))
  .mat("glassL", M("bglassL", () => new THREE.MeshBasicMaterial({ color: "#ffcf7a" }))).mat("glassW", M("bglassW", () => new THREE.MeshBasicMaterial({ color: "#c8e0ff" }))).mat("glassD", lam("#1e2a4a")).mat("iron", lam("#1c1820"))
  .mat("wood", lam("#4a2e1e")).mat("ac", lam("#b8b4a8")).mat("shade", lam("#e8dcb8")).mat("door", lam("#3a1e14")).mat("gold", lam("#c8a040"));
/** a sash window: glass (lit warm / lit cool TV glow / dark), frame, meeting rail, stone lintel + sill, sometimes a window AC unit or a half-drawn shade */
const sash = (b: Build, x: number, y: number, ww: number, wh: number, kind: number, z = 0, seed = 0) => {
  const g = kind === 0 ? "glassD" : kind === 2 ? "glassW" : "glassL"; b.box(g, [x - ww / 2, y - wh / 2, z], [x + ww / 2, y + wh / 2, z + 0.02]);
  if (kind && hh(seed, 4) < 0.45) b.box("shade", [x - ww / 2, y + wh / 2 - wh * (0.25 + hh(seed, 5) * 0.4), z], [x + ww / 2, y + wh / 2, z + 0.03]);
  const f = 0.07; for (const sx of [-1, 1]) b.box("wood", [x + sx * ww / 2 - f / 2, y - wh / 2, z], [x + sx * ww / 2 + f / 2, y + wh / 2, z + 0.08]);
  b.box("wood", [x - ww / 2, y - 0.03, z], [x + ww / 2, y + 0.03, z + 0.07]); b.box("wood", [x - ww / 2, y + wh / 2 - f, z], [x + ww / 2, y + wh / 2, z + 0.08]);
  b.box("stone", [x - ww / 2 - 0.14, y + wh / 2, z], [x + ww / 2 + 0.14, y + wh / 2 + 0.28, z + 0.12]); b.box("stone", [x - 0.1, y + wh / 2 + 0.02, z], [x + 0.1, y + wh / 2 + 0.34, z + 0.16]);
  b.box("stone", [x - ww / 2 - 0.1, y - wh / 2 - 0.12, z], [x + ww / 2 + 0.1, y - wh / 2, z + 0.18]);
  if (hh(seed, 6) < 0.18) { b.box("ac", [x - 0.32, y - wh / 2, z], [x + 0.32, y - wh / 2 + 0.42, z + 0.5]); for (let k = 0; k < 4; k++) b.box("iron", [x - 0.28, y - wh / 2 + 0.08 + k * 0.08, z + 0.5], [x + 0.28, y - wh / 2 + 0.11 + k * 0.08, z + 0.52]); }
  if (kind) b.lights.push([x, y, z + 0.4]);
};
export type Store = { sign: string; col: string; vertical?: boolean; dark?: boolean; awning?: [string, string] };
/** a New York building: front on +z at z = 0, w wide, floors x 3.1 m; brown = brownstone with a stoop, else brick tenement with a fire escape */
export const nycBuilding = (seed: number, w: number, floors: number, brown: boolean, store: Store | null = null, opt: { d?: number; bar?: boolean; litK?: number } = {}) => {
  const b = new Build(), F = 3.1, d = opt.d ?? 12, brick = brown ? ["#5a3426", "#6a3e2c", "#4e2e24"][seed % 3] : ["#8a3a2a", "#7a4232", "#9a5a3a", "#6a3a30", "#a8683e"][seed % 5];
  stdMats(b, brick, brown); const H = floors * F + (brown ? 1.4 : 0), base = brown ? 1.4 : 0, litK = opt.litK ?? 0.55;
  if (!opt.bar) b.box("brick", [-w / 2, 0, -d], [w / 2, H, 0]);
  else { b.box("brick", [-w / 2, 3.5, -d], [w / 2, H, 0]); b.box("brick", [-w / 2, 0, -d], [-w / 2 + 0.3, 3.5, 0]); b.box("brick", [w / 2 - 0.3, 0, -d], [w / 2, 3.5, 0]); b.box("brick", [-w / 2, 0, -d], [w / 2, 3.5, -d + 0.3]);
    // front wall around a big window (x -4.2..-0.4, y 0.9..2.6) and a door (x 0.6..1.8)
    b.box("brick", [-w / 2, 0, -0.3], [-4.2, 3.5, 0]); b.box("brick", [-0.4, 0, -0.3], [0.6, 3.5, 0]); b.box("brick", [1.8, 0, -0.3], [w / 2, 3.5, 0]); b.box("brick", [-4.2, 0, -0.3], [-0.4, 0.9, 0]); b.box("brick", [-4.2, 2.6, -0.3], [-0.4, 3.5, 0]); b.box("brick", [0.6, 2.7, -0.3], [1.8, 3.5, 0]);
    b.box("wood", [-4.3, 0.8, -0.3], [-0.3, 0.9, 0.18]); b.box("wood", [-4.3, 2.6, -0.3], [-0.3, 2.72, 0.12]); for (const x of [-4.3, -0.4]) b.box("wood", [x, 0.8, -0.3], [x + 0.1, 2.72, 0.12]); b.box("wood", [0.5, 0, -0.3], [0.6, 2.8, 0.12]); b.box("wood", [1.8, 0, -0.3], [1.9, 2.8, 0.12]); b.box("wood", [0.5, 2.7, -0.3], [1.9, 2.8, 0.12]);
    b.lights.push([-2.3, 1.7, 0.4], [1.2, 1.5, 0.4]); }
  const n = Math.max(2, Math.round(w / 2.1)), sp = w / n;
  for (let f = 0; f < floors; f++) { const y0 = base + f * F;
    if (f === 0 && (store || opt.bar)) continue;
    for (let i = 0; i < n; i++) { const x = -w / 2 + sp * (i + 0.5); if (f === 0 && brown && i === n - 1) continue; const r = hh(seed * 31 + f * 7 + i, 2); sash(b, x, y0 + 1.65, Math.min(1.05, sp * 0.55), 1.75, r < litK * 0.82 ? 1 : r < litK ? 2 : 0, 0, seed * 31 + f * 7 + i); } }
  // stoop + door for brownstones
  if (brown) { const dx = w / 2 - sp / 2; for (let k = 0; k < 7; k++) b.box("stone", [dx - 0.85, 0, 0.3 + (6 - k) * 0.32], [dx + 0.85, 0.2 * (k + 1), 0.3 + (7 - k) * 0.32]); b.box("stone", [dx - 0.9, 0, 0], [dx + 0.9, 1.4, 0.4]);
    for (const s of [-1, 1]) { b.box("iron", [dx + s * 0.88 - 0.03, 0.2, 0.3], [dx + s * 0.88 + 0.03, 2.4, 2.6]); for (let k = 0; k < 6; k++) b.box("iron", [dx + s * 0.88 - 0.015, 0.2, 0.4 + k * 0.4], [dx + s * 0.88 + 0.015, 2.4 - k * 0.2, 0.43 + k * 0.4]); }
    b.box("door", [dx - 0.55, 1.4, 0], [dx + 0.55, 3.9, 0.06]); b.box("stone", [dx - 0.75, 3.9, 0], [dx + 0.75, 4.3, 0.2]); b.box("glassL", [dx - 0.5, 3.95, 0], [dx + 0.5, 4.25, 0.21]); b.box("gold", [dx + 0.32, 2.5, 0.06], [dx + 0.38, 2.6, 0.1]); b.lights.push([dx, 4.1, 0.5]);
    b.box("brick", [-w / 2, 0, -0.02], [w / 2, 1.4, 0.04]); }
  // storefront
  if (store && !opt.bar) { b.box(store.dark ? "glassD" : "glassL", [-w / 2 + 0.4, 0.5, 0], [w / 2 - 1.8, 2.7, 0.03]); b.box("wood", [-w / 2 + 0.3, 0, 0], [w / 2 - 1.7, 0.5, 0.2]); for (let k = 0; k <= 3; k++) { const x = -w / 2 + 0.4 + ((w - 2.2) * k) / 3; b.box("iron", [x - 0.05, 0.5, 0], [x + 0.05, 2.7, 0.12]); }
    b.box("door", [w / 2 - 1.5, 0, 0], [w / 2 - 0.4, 2.6, 0.05]); b.box("glassL", [w / 2 - 1.35, 1.3, 0], [w / 2 - 0.55, 2.3, 0.06]); if (!store.dark) for (let k = 0; k < 4; k++) b.lights.push([-w / 2 + 0.8 + ((w - 3) * k) / 3, 1.6, 0.4]); }
  if (store || opt.bar) { b.box("cornice", [-w / 2, 2.85, 0], [w / 2, 3.45, 0.3]); }
  // fire escape on tenements: a platform under every upper window band, railings and zig-zag ladders
  if (!brown && floors > 2) { const fw = Math.min(w * 0.62, 5.2), fx = -w / 2 + 0.5 + fw / 2;
    for (let f = 1; f < floors; f++) { const y = base + f * F + 0.35; b.box("iron", [fx - fw / 2, y, 0], [fx + fw / 2, y + 0.06, 1.0]);
      b.box("iron", [fx - fw / 2, y + 0.95, 0.96], [fx + fw / 2, y + 1.0, 1.0]); b.box("iron", [fx - fw / 2, y + 0.5, 0.97], [fx + fw / 2, y + 0.53, 1.0]); for (let k = 0; k <= 10; k++) b.box("iron", [fx - fw / 2 + (fw * k) / 10 - 0.015, y, 0.97], [fx - fw / 2 + (fw * k) / 10 + 0.015, y + 1.0, 1.0]);
      for (const s of [-1, 1]) b.box("iron", [fx + s * fw / 2 - 0.02, y, 0], [fx + s * fw / 2 + 0.02, y + 1.0, 1.0]);
      if (f < floors - 1) { const lad = new THREE.BoxGeometry(0.05, 3.6, 0.05), lad2 = lad.clone(); const ang = Math.atan2(F, fw * 0.7); for (const [gg, off] of [[lad, 0.25], [lad2, 0.7]] as [THREE.BoxGeometry, number][]) { gg.rotateZ(Math.PI / 2 - ang); gg.translate(fx, y + F / 2, off); b.parts.push({ g: gg, m: "iron" }); } } } }
  // cornice with brackets
  b.box("cornice", [-w / 2 - 0.1, H, -0.2], [w / 2 + 0.1, H + 0.35, 0.65]); b.box("cornice", [-w / 2 - 0.05, H - 0.5, -0.1], [w / 2 + 0.05, H, 0.3]);
  for (let k = 0; k <= Math.round(w / 1.2); k++) { const x = -w / 2 + (w * k) / Math.round(w / 1.2); b.box("cornice", [x - 0.08, H - 0.55, 0.2], [x + 0.08, H, 0.6]); }
  if (hh(seed, 7) < 0.5) { b.box("wood", [w * 0.15, H + 0.35, -d * 0.5], [w * 0.15 + 1.6, H + 2.1, -d * 0.5 + 1.6]); b.geo("wood", new THREE.ConeGeometry(1.0, 0.8, 8), [w * 0.15 + 0.8, H + 2.5, -d * 0.5 + 0.8]); } // rooftop water tower
  const g = b.done();
  if (store) { const t = neonTex(store.sign, store.col, store.vertical); const ns = new THREE.Mesh(new THREE.PlaneGeometry(store.vertical ? 0.9 : Math.min(w - 1, 4.4), store.vertical ? 3.6 : 1.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    if (store.vertical) { ns.position.set(w / 2 - 0.6, base + F * 1.6, 0.9); ns.rotation.y = Math.PI / 2; const br = ns.clone(); br.rotation.y = -Math.PI / 2; g.add(br); } else ns.position.set(-0.6, 3.15, 0.33);
    g.add(ns); g.userData.neon = [[...ns.position.toArray()], store.col]; }
  g.userData.H = H; return g; };

/** the mob lounge room inside the bar building (front z = 0, room z in [-11.7, -0.3], x in [-4.7, 4.7]) with the back room behind a partition at z = -8.4 */
/** back-room chair angles around the round table (0 = toward the doorway side): three close together on the far side, two in front */
export const CHAIR_A = [0.87, 2.36, Math.PI, 3.93, 5.41];
export const barRoom = () => { const b = new Build(); b.mat("floor", lam("#ffffff", tileTex()), 0.5).mat("carpet", lam("#ffffff", carpetTex()), 0.6).mat("panel", lam("#ffffff", panelTex()), 0.5).mat("wall", lam("#3a2a2a")).mat("ceil", lam("#2a2224"))
  .mat("bar", lam("#5a2e18")).mat("top", lam("#2a1a14")).mat("chrome", lam("#c8ccd4")).mat("vinyl", lam("#8a1a22")).mat("felt", lam("#1e6a3a")).mat("bottleG", lam("#2a6a3a")).mat("bottleA", lam("#a8601e")).mat("bottleC", lam("#d8e0e8"))
  .mat("mirror", lam("#4a5a6a")).mat("lamp", M("blamp", () => new THREE.MeshBasicMaterial({ color: "#ffd890" })), 0, true).mat("juke", M("bjuke", () => new THREE.MeshBasicMaterial({ color: "#ff7ab0" })), 0, true).mat("jukeY", M("bjukeY", () => new THREE.MeshBasicMaterial({ color: "#ffd04a" })), 0, true)
  .mat("cash", lam("#6a9a5a")).mat("card", lam("#f4f0e6")).mat("cup", lam("#f8f4ec")).mat("ash", lam("#8a8a90")).mat("door", lam("#3a1e14"));
  const x0 = -4.7, x1 = 4.7, z0 = -11.7, z1 = -0.3, P = -8.4;
  b.box("floor", [x0, 0, P], [x1, 0.03, z1]); b.box("carpet", [x0, 0, z0], [x1, 0.03, P]); b.box("ceil", [x0, 3.42, z0], [x1, 3.5, z1]);
  for (const x of [x0, x1 - 0.02]) { b.box("panel", [x, 0, z0], [x + 0.02, 1.3, z1]); b.box("wall", [x, 1.3, z0], [x + 0.02, 3.42, z1]); b.box("bar", [x, 1.28, z0], [x + 0.04, 1.36, z1]); }
  b.box("wall", [x0, 0, z0], [x1, 3.42, z0 + 0.02]);
  // partition to the back room, with a doorway at x 1.6..2.6
  b.box("panel", [x0, 0, P - 0.1], [1.6, 3.42, P]); b.box("panel", [2.6, 0, P - 0.1], [x1, 3.42, P]); b.box("panel", [1.6, 2.4, P - 0.1], [2.6, 3.42, P]); b.box("bar", [1.5, 0, P - 0.12], [1.6, 2.5, P + 0.04]); b.box("bar", [2.6, 0, P - 0.12], [2.7, 2.5, P + 0.04]); b.box("bar", [1.5, 2.4, P - 0.12], [2.7, 2.5, P + 0.04]);
  // the bar along the left wall: counter, rail, stools, back bar with mirror and bottles
  b.box("bar", [-3.3, 0, -7.6], [-2.6, 1.08, -1.4]); b.box("top", [-3.4, 1.08, -7.7], [-2.45, 1.16, -1.3]); b.box("chrome", [-2.45, 0.2, -7.6], [-2.4, 0.25, -1.4]);
  for (let k = 0; k < 7; k++) { const z = -2.0 - k * 0.85; b.geo("chrome", new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), [-2.0, 0.36, z]); b.geo("vinyl", new THREE.CylinderGeometry(0.21, 0.21, 0.1, 14), [-2.0, 0.77, z]); b.geo("chrome", new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), [-2.0, 0.02, z]); }
  b.box("bar", [x0 + 0.02, 0, -7.6], [x0 + 0.5, 0.95, -1.4]); b.box("mirror", [x0 + 0.03, 1.4, -7.4], [x0 + 0.05, 2.6, -1.6]);
  for (const y of [1.0, 1.55, 2.1]) { b.box("bar", [x0 + 0.02, y, -7.6], [x0 + 0.42, y + 0.04, -1.4]); for (let k = 0; k < 14; k++) b.geo(["bottleG", "bottleA", "bottleC"][(k + Math.round(y * 10)) % 3], new THREE.CylinderGeometry(0.04, 0.05, 0.32, 8), [x0 + 0.25, y + 0.2, -1.7 - k * 0.42]); }
  // booths along the right wall
  for (let k = 0; k < 3; k++) { const z = -2.2 - k * 2.0; b.box("top", [3.0, 0.72, z - 0.45], [4.6, 0.78, z + 0.45]); b.box("chrome", [3.75, 0, z - 0.05], [3.85, 0.72, z + 0.05]);
    for (const s of [-1, 1]) { b.box("vinyl", [3.0, 0.4, z + s * 0.75 - 0.25], [4.68, 0.52, z + s * 0.75 + 0.25]); b.box("vinyl", [3.0, 0.52, z + s * 0.98 - 0.08], [4.68, 1.35, z + s * 0.98 + 0.08]); b.box("bar", [3.0, 0, z + s * 0.75 - 0.25], [4.68, 0.4, z + s * 0.75 + 0.25]); }
    b.lights.push([3.8, 1.1, z]); }
  // pool table, cue rack, jukebox
  b.box("bar", [-0.9, 0.55, -6.6], [0.9, 0.8, -3.6]); b.box("felt", [-0.8, 0.8, -6.5], [0.8, 0.82, -3.7]); for (const sx of [-0.85, 0.85]) b.box("bar", [sx - 0.06, 0.8, -6.6], [sx + 0.06, 0.88, -3.6]); for (const sz of [-6.55, -3.65]) b.box("bar", [-0.9, 0.8, sz - 0.06], [0.9, 0.88, sz + 0.06]);
  for (const sx of [-0.75, 0.75]) for (const sz of [-6.4, -3.8]) b.box("bar", [sx - 0.08, 0, sz - 0.08], [sx + 0.08, 0.55, sz + 0.08]);
  b.box("bar", [2.0, 0, -8.25], [3.0, 1.4, -7.75]); b.box("juke", [2.1, 0.5, -7.74], [2.9, 1.1, -7.72]); b.box("jukeY", [2.1, 1.12, -7.74], [2.9, 1.3, -7.72]); b.box("chrome", [2.0, 1.4, -8.25], [3.0, 1.5, -7.75]); b.lights.push([2.5, 1.0, -7.4]);
  // pendant lamps (green glass shades) over the bar and the pool table
  for (const [lx, lz] of [[-2.9, -2.6], [-2.9, -4.6], [-2.9, -6.6], [0, -4.4], [0, -5.8]] as [number, number][]) { b.box("chrome", [lx - 0.01, 2.8, lz - 0.01], [lx + 0.01, 3.42, lz + 0.01]); b.geo("felt", new THREE.ConeGeometry(0.3, 0.25, 12, 1, true), [lx, 2.75, lz]); b.geo("lamp", new THREE.SphereGeometry(0.09, 8, 6), [lx, 2.65, lz]); b.lights.push([lx, 2.55, lz]); }
  // the back room: round table, chairs, cards, cash, espresso cups, ashtray, a hanging lamp
  b.geo("top", new THREE.CylinderGeometry(0.9, 0.9, 0.06, 24), [0, 0.76, -10.1]); b.geo("bar", new THREE.CylinderGeometry(0.1, 0.3, 0.74, 10), [0, 0.37, -10.1]);
  for (let k = 0; k < 5; k++) { const a = CHAIR_A[k], cx = Math.sin(a) * 1.25, cz = -10.1 + Math.cos(a) * 1.25; b.box("bar", [cx - 0.24, 0.42, cz - 0.24], [cx + 0.24, 0.48, cz + 0.24]); b.box("bar", [cx - 0.2, 0, cz - 0.2], [cx + 0.2, 0.42, cz + 0.2]); }
  for (let k = 0; k < 4; k++) b.box("cash", [-0.4 + k * 0.12, 0.79, -10.0 + (k % 2) * 0.1], [-0.25 + k * 0.12, 0.83, -9.88 + (k % 2) * 0.1]); for (let k = 0; k < 5; k++) b.box("card", [0.2 + k * 0.05, 0.79, -10.3 - k * 0.04], [0.3 + k * 0.05, 0.795, -10.16 - k * 0.04]);
  for (let k = 0; k < 3; k++) b.geo("cup", new THREE.CylinderGeometry(0.04, 0.035, 0.06, 10), [-0.5 + k * 0.5, 0.82, -10.55]); b.geo("ash", new THREE.CylinderGeometry(0.09, 0.08, 0.03, 12), [0.45, 0.8, -9.8]);
  b.box("chrome", [-0.01, 2.6, -10.11], [0.01, 3.42, -10.09]); b.geo("vinyl", new THREE.ConeGeometry(0.42, 0.3, 14, 1, true), [0, 2.55, -10.1]); b.geo("lamp", new THREE.SphereGeometry(0.1, 8, 6), [0, 2.45, -10.1]); b.lights.push([0, 2.35, -10.1]);
  b.box("door", [3.4, 0, z0 + 0.02], [4.4, 2.3, z0 + 0.08]);
  const g = b.done(true);
  // a neon beer sign on the right wall and a "BUDWEISER"-free generic one over the back bar
  for (const [txt, col, pos, ry] of [["BEER", "#ff4a6a", [x1 - 0.06, 2.3, -4.2], -Math.PI / 2], ["COCKTAILS", "#4ad8ff", [x0 + 0.08, 2.95, -4.5], Math.PI / 2]] as [string, string, V3, number][]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: neonTex(txt, col), transparent: true, depthWrite: false })); m.position.set(...pos); m.rotation.y = ry; g.add(m); }
  return g; };

/** the FBI field office, 1976 (room x in [-5, 5], z in [-6, 4]) */
export const fbiOffice = () => { const b = new Build(); b.mat("floor", lam("#ffffff", tileTex()), 0.6).mat("wall", lam("#8a9a82")).mat("ceil", lam("#c8c4b8")).mat("desk", lam("#6a4a32")).mat("steel", lam("#7a7e84")).mat("type", lam("#2a3a3a")).mat("paper", lam("#f4f0e6"))
  .mat("phone", lam("#1a1a1a")).mat("cork", lam("#b8864a")).mat("light", M("bfluo", () => new THREE.MeshBasicMaterial({ color: "#f0f6ff" })), 0, true).mat("blind", lam("#d8d4c8")).mat("night", M("bnight", () => new THREE.MeshBasicMaterial({ map: skylineTex(true) })), 0, true)
  .mat("mug", lam("#f4f0e6")).mat("flag", lam("#2a3a7a")).mat("red", lam("#a8202a")).mat("lampG", lam("#2a6a3a")).mat("chair", lam("#3a3a40"));
  b.box("floor", [-5, 0, -6], [5, 0.03, 4]); b.box("ceil", [-5, 3.2, -6], [5, 3.26, 4]); b.box("wall", [-5, 0, -6], [5, 3.2, -5.98]); b.box("wall", [-5, 0, -6], [-4.98, 3.2, 4]); b.box("wall", [4.98, 0, -6], [5, 3.2, 4]);
  // window with venetian blinds on the back wall, the night city behind
  b.box("night", [-2.6, 1.0, -5.97], [0.6, 2.8, -5.96]); for (let k = 0; k < 18; k++) b.box("blind", [-2.6, 1.0 + k * 0.1, -5.94], [0.6, 1.03 + k * 0.1, -5.9]); b.box("steel", [-2.7, 0.95, -5.98], [0.7, 1.0, -5.8]);
  for (const [lx, lz] of [[-2, -2], [2, -2], [-2, 1.5], [2, 1.5]] as [number, number][]) b.box("light", [lx - 0.6, 3.18, lz - 0.15], [lx + 0.6, 3.2, lz + 0.15]);
  // desks with typewriters, phones, papers, mugs; filing cabinets; the cork board with photos and string
  for (const [dx, dz] of [[0, -2.4], [-3.0, 0.8], [3.0, 0.8]] as [number, number][]) { b.box("desk", [dx - 0.9, 0.72, dz - 0.5], [dx + 0.9, 0.78, dz + 0.5]); b.box("desk", [dx - 0.9, 0, dz - 0.5], [dx - 0.5, 0.72, dz + 0.5]); b.box("desk", [dx + 0.5, 0, dz - 0.5], [dx + 0.9, 0.72, dz + 0.5]);
    b.box("type", [dx - 0.3, 0.78, dz - 0.15], [dx + 0.15, 0.92, dz + 0.15]); b.box("paper", [dx - 0.2, 0.92, dz - 0.18], [dx + 0.05, 1.1, dz - 0.16]); b.box("phone", [dx + 0.35, 0.78, dz - 0.25], [dx + 0.6, 0.86, dz - 0.05]);
    b.box("paper", [dx + 0.3, 0.78, dz + 0.05], [dx + 0.7, 0.8, dz + 0.35]); b.geo("mug", new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10), [dx - 0.65, 0.83, dz + 0.2]); b.box("chair", [dx - 0.25, 0.45, dz + 0.6], [dx + 0.25, 0.52, dz + 1.1]); b.box("chair", [dx - 0.25, 0.52, dz + 1.05], [dx + 0.25, 1.1, dz + 1.12]); }
  for (let k = 0; k < 4; k++) { const x = 1.6 + k * 0.75; b.box("steel", [x - 0.35, 0, -5.95], [x + 0.35, 1.4, -5.3]); for (let j = 0; j < 3; j++) b.box("phone", [x - 0.1, 0.35 + j * 0.42, -5.29], [x + 0.1, 0.39 + j * 0.42, -5.27]); }
  b.box("cork", [-4.97, 1.2, -3.8], [-4.94, 2.6, -0.6]);
  b.geo("lampG", new THREE.CylinderGeometry(0.05, 0.16, 0.12, 12), [0.55, 1.12, -2.6]); b.box("steel", [0.53, 0.78, -2.62], [0.57, 1.06, -2.58]); b.lights.push([0.55, 1.0, -2.6]);
  return b.done(true); };
/** the night-city window texture (Manhattan seen through the office blinds / far skyline cards) */
export const skylineTex = (blue = false) => ctex("b_skyl" + blue, 512, 256, (c, r) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, blue ? "#14204a" : "rgba(0,0,0,0)"); g.addColorStop(1, blue ? "#3a3a6a" : "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 40; k++) { const w = 14 + r() * 30, h = 40 + r() * 170, x = r() * 512; c.fillStyle = "#141a30"; c.fillRect(x, 256 - h, w, h); for (let y = 256 - h + 6; y < 252; y += 7) for (let xx = x + 3; xx < x + w - 3; xx += 6) if (r() < 0.4) { c.fillStyle = r() < 0.8 ? "#ffd890" : "#c8e0ff"; c.fillRect(xx, y, 3, 3); } }
  for (const x of [300, 330]) { c.fillStyle = "#18203a"; c.fillRect(x, 10, 24, 246); for (let y = 16; y < 252; y += 6) for (let xx = x + 3; xx < x + 22; xx += 5) if (r() < 0.5) { c.fillStyle = "#ffe0a0"; c.fillRect(xx, y, 2, 2); } } });

// ---------------- street furniture ----------------
export const street = (x0: number, x1: number) => { const g = new THREE.Group(); const L = x1 - x0;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(L, 8), new THREE.MeshLambertMaterial({ map: (() => { const t = asphaltTex().clone(); t.needsUpdate = true; t.repeat.set(L / 4, 2); return t; })() })); road.rotation.x = -Math.PI / 2; road.position.set((x0 + x1) / 2, 0, 0); road.receiveShadow = true; g.add(road);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.32), new THREE.MeshLambertMaterial({ map: (() => { const t = roadLineTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); return t; })(), transparent: true })); line.rotation.x = -Math.PI / 2; line.rotation.z = Math.PI / 2 * 0; line.position.set((x0 + x1) / 2, 0.01, 0); g.add(line);
  const b = new Build(); b.mat("conc", lam("#ffffff", concreteTex()), 0.5).mat("curb", lam("#9a968e"));
  for (const s of [-1, 1]) { b.box("conc", [x0, 0, s > 0 ? 4 : -7.2], [x1, 0.16, s > 0 ? 7.2 : -4]); b.box("curb", [x0, 0, s > 0 ? 3.95 : -4.15], [x1, 0.18, s > 0 ? 4.15 : -3.95]); }
  g.add(b.done(true)); return g; };
export const cobraLamp = () => { const b = new Build(); b.mat("pole", lam("#5a5e62")).mat("glow", M("bcobra", () => new THREE.MeshBasicMaterial({ color: "#ffc070" })), 0, true);
  b.geo("pole", new THREE.CylinderGeometry(0.09, 0.14, 7.5, 8), [0, 3.75, 0]); const arm = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6); arm.rotateX(Math.PI / 2 - 0.15); arm.translate(0, 7.6, 1.25); b.parts.push({ g: arm, m: "pole" });
  b.box("pole", [-0.25, 7.65, 2.3], [0.25, 7.85, 3.1]); b.box("glow", [-0.2, 7.6, 2.38], [0.2, 7.66, 3.02]); b.lights.push([0, 7.4, 2.7]); return b.done(true); };
/** a boxy 70s sedan along +x (yellow cab with a roof light) */
export const car = (col: string, cab = false) => { const b = new Build(); b.mat("body", lam(col)).mat("dark", lam("#1a1c24")).mat("chrome", lam("#c8ccd4")).mat("glass", lam("#3a4a6a")).mat("head", M("bhead", () => new THREE.MeshBasicMaterial({ color: "#fff2c8" })), 0, true).mat("tail", M("btail", () => new THREE.MeshBasicMaterial({ color: "#ff3030" })), 0, true).mat("tire", lam("#141418"));
  b.box("body", [-2.6, 0.35, -0.95], [2.6, 0.95, 0.95]); b.box("body", [-1.3, 0.95, -0.85], [1.0, 1.55, 0.85]); b.box("glass", [-1.22, 1.0, -0.86], [0.95, 1.48, 0.86]); b.box("body", [-0.2, 0.95, -0.87], [-0.1, 1.55, 0.87]);
  b.box("glass", [1.0, 1.0, -0.78], [1.32, 1.5, 0.78]); b.box("glass", [-1.6, 1.0, -0.78], [-1.3, 1.5, 0.78]);
  b.box("chrome", [2.6, 0.32, -1.0], [2.72, 0.5, 1.0]); b.box("chrome", [-2.72, 0.32, -1.0], [-2.6, 0.5, 1.0]); b.box("chrome", [2.58, 0.55, -0.5], [2.62, 0.85, 0.5]);
  for (const s of [-1, 1]) { b.box("head", [2.6, 0.6, s * 0.75 - 0.15], [2.64, 0.82, s * 0.75 + 0.15]); b.box("tail", [-2.64, 0.6, s * 0.75 - 0.15], [-2.6, 0.8, s * 0.75 + 0.15]); b.box("chrome", [-2.0, 0.6, s * 0.95], [2.0, 0.64, s * 0.97]); }
  for (const x of [-1.7, 1.7]) for (const z of [-0.9, 0.9]) b.geo("tire", new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14), [x, 0.36, z], [Math.PI / 2, 0, 0]);
  if (cab) { b.box("body", [-0.4, 1.55, -0.3], [0.4, 1.8, 0.3]); b.box("head", [-0.38, 1.57, -0.31], [0.38, 1.75, -0.3]); b.box("dark", [-2.0, 0.65, 0.96], [2.0, 0.72, 0.98]); }
  return b.done(true); };
export const hydrant = () => { const b = new Build(); b.mat("r", lam("#c8202a")).mat("c", lam("#d8d4c8")); b.geo("r", new THREE.CylinderGeometry(0.16, 0.2, 0.7, 10), [0, 0.35, 0]); b.geo("r", new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0.7, 0]);
  for (const s of [-1, 1]) b.geo("c", new THREE.CylinderGeometry(0.07, 0.07, 0.16, 8), [s * 0.2, 0.48, 0], [0, 0, Math.PI / 2]); return b.done(true); };
export const phoneBooth = () => { const b = new Build(); b.mat("s", lam("#8a8e94")).mat("g", lam("#3a4a6a")).mat("lit", M("bbooth", () => new THREE.MeshBasicMaterial({ color: "#e8f0ff" })), 0, true).mat("blue", lam("#2a4a9a"));
  b.box("s", [-0.5, 0, -0.5], [0.5, 0.15, 0.5]); for (const x of [-0.5, 0.45]) for (const z of [-0.5, 0.45]) b.box("s", [x, 0, z], [x + 0.05, 2.3, z + 0.05]); b.box("g", [-0.45, 0.6, 0.47], [0.45, 2.1, 0.5]); b.box("g", [-0.48, 0.6, -0.45], [-0.45, 2.1, 0.45]);
  b.box("blue", [-0.52, 2.1, -0.52], [0.52, 2.45, 0.52]); b.box("lit", [-0.4, 2.15, 0.53], [0.4, 2.4, 0.54]); b.lights.push([0, 2.3, 0.6]); return b.done(true); };
export const newsstand = () => { const b = new Build(); b.mat("g", lam("#2a5a3a")).mat("p", lam("#e8e0c8")).mat("r", lam("#c8302a")); b.box("g", [-1.2, 0, -0.6], [1.2, 2.2, 0.6]); b.box("g", [-1.4, 2.2, -0.8], [1.4, 2.35, 0.9]);
  for (let k = 0; k < 6; k++) b.box(k % 2 ? "p" : "r", [-1.1 + k * 0.37, 0.8 + (k % 2) * 0.35, 0.6], [-0.8 + k * 0.37, 1.2 + (k % 2) * 0.35, 0.63]); return b.done(true); };
export const trashCan = () => { const b = new Build(); b.mat("s", lam("#8a8a90")); b.geo("s", new THREE.CylinderGeometry(0.3, 0.26, 0.85, 12), [0, 0.42, 0]); b.geo("s", new THREE.CylinderGeometry(0.33, 0.33, 0.06, 12), [0, 0.88, 0]); return b.done(true); };
export const manhole = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.4, 18), lam("#1a1a1e")); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return m; };
/** the far Manhattan skyline: boxes with lit windows + the Twin Towers (all along a line at distance) */
export const skyline = () => { const g = new THREE.Group(); const tw = skylineTex(false);
  const m = new THREE.MeshBasicMaterial({ color: "#ffffff", map: ctex("b_bldgwin", 64, 128, (c, r) => { c.fillStyle = "#121830"; c.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 6) for (let x = 3; x < 62; x += 6) if (r() < 0.42) { c.fillStyle = r() < 0.85 ? "#ffd890" : "#bcd8ff"; c.fillRect(x, y, 3, 3); } }), fog: false });
  for (let k = 0; k < 60; k++) { const h = 30 + hh(k, 1) * 110, w = 10 + hh(k, 2) * 18; const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); bx.position.set(-60 + (hh(k, 3) - 0.5) * 420, h / 2, -330 - hh(k, 4) * 80); g.add(bx); }
  for (const x of [40, 72]) { const t = new THREE.Mesh(new THREE.BoxGeometry(22, 300, 22), m); t.position.set(x, 150, -360); g.add(t); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 60, 6), new THREE.MeshBasicMaterial({ color: "#1a2038", fog: false })); ant.position.set(40, 330, -360); g.add(ant);
  void tw; return g; };
export { ink };

// ---------------- New York / Little Italy dressing ----------------
const bulbMat = () => M("bbulb", () => new THREE.MeshBasicMaterial({ color: "#ffe2a0" }));
/** festival string lights across the street: sagging strands from building to building, every `step` metres along x */
export const stringLights = (x0: number, x1: number, step = 5) => { const g = new THREE.Group(), bulbs: V3[] = [], wires: THREE.BufferGeometry[] = [], spheres: THREE.BufferGeometry[] = [];
  for (let x = x0; x <= x1; x += step) { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 24; k++) { const u = k / 24, z = -6.9 + u * 13.8, y = 6.4 - Math.sin(u * Math.PI) * 1.3; pts.push(new THREE.Vector3(x + Math.sin(u * Math.PI) * 0.6, y, z)); if (k % 2 === 1) { bulbs.push([pts[k].x, y - 0.12, z]); const s = new THREE.SphereGeometry(0.07, 6, 4); s.translate(pts[k].x, y - 0.12, z); spheres.push(s); } }
    wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4)); }
  g.add(new THREE.Mesh(mergeGeoms(wires), lam("#1a1418"))); g.add(new THREE.Mesh(mergeGeoms(spheres), bulbMat())); g.userData.bulbs = bulbs; return g; };
const mergeGeoms = (gs: THREE.BufferGeometry[]) => { const nn = gs.map((g) => (g.index ? g.toNonIndexed() : g)); nn.forEach((g) => { for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); });
  return MERGE(nn); };
/** the lit "LITTLE ITALY" arch over the street (spans z, faces +x and -x), with a row of bulbs */
export const italyArch = () => { const b = new Build(); b.mat("pole", lam("#2a2a30")).mat("bulb", bulbMat(), 0, true);
  for (const z of [-4.6, 4.6]) { b.geo("pole", new THREE.CylinderGeometry(0.12, 0.16, 7.2, 8), [0, 3.6, z]); b.geo("pole", new THREE.SphereGeometry(0.2, 8, 6), [0, 7.3, z]); }
  b.box("pole", [-0.08, 6.0, -4.6], [0.08, 6.12, 4.6]); b.box("pole", [-0.08, 7.0, -4.6], [0.08, 7.12, 4.6]);
  const bulbs: V3[] = []; for (let k = 0; k <= 22; k++) { const z = -4.4 + (8.8 * k) / 22; for (const y of [6.0, 7.12]) { b.geo("bulb", new THREE.SphereGeometry(0.06, 6, 4), [0.1, y, z]); b.geo("bulb", new THREE.SphereGeometry(0.06, 6, 4), [-0.1, y, z]); bulbs.push([0, y, z]); } }
  const g = b.done(true); const t = ctex("b_italy", 1024, 160, (c) => { c.clearRect(0, 0, 1024, 160); const gr = c.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, "#1e8a4a"); gr.addColorStop(0.333, "#1e8a4a"); gr.addColorStop(0.334, "#f4f0e6"); gr.addColorStop(0.666, "#f4f0e6"); gr.addColorStop(0.667, "#c8202a"); gr.addColorStop(1, "#c8202a");
    c.fillStyle = gr; c.beginPath(); c.roundRect(6, 20, 1012, 120, 20); c.fill(); c.strokeStyle = "#1c1226"; c.lineWidth = 8; c.stroke(); c.font = "italic 900 92px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 14; c.strokeStyle = "#1c1226"; c.strokeText("LITTLE ITALY", 512, 84); c.fillStyle = "#ffe8a0"; c.fillText("LITTLE ITALY", 512, 84); });
  for (const ry of [Math.PI / 2, -Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(ry > 0 ? 0.12 : -0.12, 6.56, 0); m.rotation.y = ry; g.add(m); }
  g.userData.bulbs = bulbs; return g; };
/** a red-white-green striped awning over a storefront (front z = 0), w wide */
export const tricolorAwning = (w: number) => { const b = new Build(); b.mat("aw", lam("#ffffff", ctex("b_tri", 192, 64, (c) => { for (let i = 0; i < 12; i++) { c.fillStyle = ["#1e8a4a", "#f4f0e6", "#c8202a"][i % 3]; c.fillRect(i * 16, 0, 16, 64); } })), 0, false)
  .mat("val", new THREE.MeshLambertMaterial({ map: ctex("b_trival", 256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ["#1e8a4a", "#f4f0e6", "#c8202a"][i % 3]; c.fillRect(i * 32, 0, 32, 34); c.beginPath(); c.arc(i * 32 + 16, 34, 16, 0, Math.PI); c.fill(); } }), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0, true).mat("iron", lam("#1c1820"));
  b.geo("aw", new THREE.PlaneGeometry(w, 1.6), [0, 3.0, 0.65], [-Math.PI / 2 + 0.5, 0, 0]); b.geo("val", new THREE.PlaneGeometry(w, 0.32), [0, 2.48, 1.36]);
  for (const s of [-1, 1]) b.box("iron", [s * w / 2 - 0.03, 2.5, 0], [s * w / 2 + 0.03, 2.56, 1.38]); return b.done(true); };
/** a café table with a red-and-white checked cloth and two chairs */
export const cafeTable = () => { const b = new Build(); b.mat("cloth", lam("#ffffff", ctex("b_check", 64, 64, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#c8202a" : "#f4f0e6"; c.fillRect(x * 8, y * 8, 8, 8); } })), 1.5).mat("iron", lam("#1c1820")).mat("glass", lam("#a8d8a0")).mat("can", lam("#f4f0e6"));
  b.geo("cloth", new THREE.CylinderGeometry(0.42, 0.46, 0.22, 16), [0, 0.68, 0]); b.geo("iron", new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), [0, 0.3, 0]); b.geo("iron", new THREE.CylinderGeometry(0.22, 0.24, 0.03, 12), [0, 0.02, 0]);
  b.geo("glass", new THREE.CylinderGeometry(0.03, 0.04, 0.22, 8), [0.1, 0.9, 0.05]); b.geo("can", new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), [-0.12, 0.86, -0.06]);
  for (const s of [-1, 1]) { b.box("iron", [s * 0.62 - 0.18, 0.44, -0.18], [s * 0.62 + 0.18, 0.47, 0.18]); b.box("iron", [s * 0.62 + s * 0.16 - 0.02, 0.47, -0.18], [s * 0.62 + s * 0.16 + 0.02, 0.95, 0.18]); for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) b.box("iron", [s * 0.62 + dx - 0.015, 0, dz - 0.015], [s * 0.62 + dx + 0.015, 0.44, dz + 0.015]); }
  b.lights.push([0, 0.95, 0]); return b.done(true); };
/** a subway entrance: railings, two green globe lamps, the SUBWAY sign */
export const subway = () => { const b = new Build(); b.mat("rail", lam("#2a3a2a")).mat("globe", M("bglobe", () => new THREE.MeshBasicMaterial({ color: "#7aff9a" })), 0, true).mat("stair", lam("#5a5a60"));
  for (const x of [-1.1, 1.1]) { b.box("rail", [x - 0.04, 0, -1.6], [x + 0.04, 1.0, 1.6]); b.box("rail", [x - 0.05, 1.0, -1.6], [x + 0.05, 1.08, 1.6]); for (let k = 0; k < 9; k++) b.box("rail", [x - 0.015, 0, -1.6 + k * 0.4], [x + 0.015, 1.0, -1.58 + k * 0.4]); }
  b.box("rail", [-1.1, 1.0, -1.65], [1.1, 1.08, -1.55]); b.box("stair", [-1.05, -0.05, -1.5], [1.05, 0.01, 1.5]);
  for (const x of [-1.1, 1.1]) { b.geo("rail", new THREE.CylinderGeometry(0.05, 0.07, 1.6, 8), [x, 1.8, 1.6]); b.geo("globe", new THREE.SphereGeometry(0.2, 12, 8), [x, 2.75, 1.6]); b.lights.push([x, 2.75, 1.6]); }
  const g = b.done(true); const t = ctex("b_subway", 256, 64, (c) => { c.fillStyle = "#141416"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#f4f4ec"; c.font = "900 40px Helvetica, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SUBWAY", 128, 34); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), lam("#ffffff", t)); sg.position.set(0, 1.35, -1.62); sg.rotation.y = Math.PI; g.add(sg); const sg2 = sg.clone(); sg2.rotation.y = 0; sg2.position.z = -1.58; g.add(sg2); return g; };
/** a green street sign on a pole */
export const streetSign = (name: string) => { const b = new Build(); b.mat("pole", lam("#3a3e44")); b.geo("pole", new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8), [0, 1.7, 0]); const g = b.done(true);
  const t = ctex("b_st" + name, 384, 80, (c) => { c.fillStyle = "#1e6a3a"; c.beginPath(); c.roundRect(2, 2, 380, 76, 10); c.fill(); c.strokeStyle = "#f4f4ec"; c.lineWidth = 4; c.stroke(); c.fillStyle = "#f4f4ec"; c.font = "700 46px Helvetica, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, 192, 42); });
  for (const [ry, y] of [[0, 3.25], [Math.PI / 2, 2.95]] as [number, number][]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.03), [lam("#1e6a3a"), lam("#1e6a3a"), lam("#1e6a3a"), lam("#1e6a3a"), lam("#ffffff", t), lam("#ffffff", t)]); m.position.y = y; m.rotation.y = ry; g.add(m); } return g; };
/** Manhattan at the end of the street: towers with lit windows, the Empire State Building and the Twin Towers (fog-free) */
export const manhattan = () => { const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: "#ffffff", map: ctex("b_bldgwin2", 64, 128, (c, r) => { c.fillStyle = "#141a34"; c.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 6) for (let x = 3; x < 62; x += 6) if (r() < 0.45) { c.fillStyle = r() < 0.85 ? "#ffd890" : "#bcd8ff"; c.fillRect(x, y, 3, 3); } }), fog: false });
  const dark = new THREE.MeshBasicMaterial({ color: "#1a2040", fog: false });
  for (let k = 0; k < 70; k++) { const h = 40 + hh(k, 1) * 120, w = 12 + hh(k, 2) * 20; const bx = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); bx.position.set(-320 - hh(k, 4) * 120, h / 2, (hh(k, 3) - 0.5) * 520); g.add(bx); }
  // Empire State: stepped tower + mast
  const es = new THREE.Group(); [[60, 150], [44, 70], [32, 50], [22, 30], [14, 20]].reduce((y, [w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), m); b.position.y = y + h / 2; es.add(b); return y + h; }, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 5, 40, 8), dark); mast.position.y = 340; es.add(mast); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 30, 6), dark); tip.position.y = 375; es.add(tip);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff3a3a", fog: false })); beacon.position.y = 392; es.add(beacon); es.position.set(-360, 0, -40); g.add(es);
  for (const z of [70, 104]) { const t = new THREE.Mesh(new THREE.BoxGeometry(26, 410, 26), m); t.position.set(-420, 205, z); g.add(t); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.6, 80, 6), dark); ant.position.set(-420, 450, 70); g.add(ant);
  return g; };

// ======================= more street life (owner: "the surroundings need to be better") =======================
/** wooden rooftop water tank on steel stilts, cone roof, metal hoops */
export const waterTower = () => { const b = new Build(); b.mat("wood", lam("#7a5232")).mat("steel", lam("#3a3a40")).mat("roof", lam("#2e2a2a"));
  for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) b.box("steel", [x - 0.08, 0, z - 0.08], [x + 0.08, 2.2, z + 0.08]);
  b.box("steel", [-1.1, 2.1, -1.1], [1.1, 2.25, 1.1]);
  b.geo("wood", new THREE.CylinderGeometry(1.25, 1.3, 2.6, 16), [0, 3.55, 0]);
  for (const y of [2.7, 3.5, 4.3]) b.geo("steel", new THREE.CylinderGeometry(1.33, 1.33, 0.08, 16), [0, y, 0]);
  b.geo("roof", new THREE.ConeGeometry(1.42, 1.1, 16), [0, 5.4, 0]); b.geo("steel", new THREE.SphereGeometry(0.1, 8, 6), [0, 6.0, 0]);
  return b.done(true); };
/** a clothes line strung across the street between fire escapes: shirts, sheets, socks */
export const laundryLine = (len: number, seed: number) => { const b = new Build(); b.mat("line", lam("#2a2a2a"));
  const cols = ["#e8e4d8", "#c83a3a", "#3a6ac8", "#e8c040", "#ffffff", "#5a9a5a", "#d88aa8", "#8a6a4a"];
  cols.forEach((c, i) => b.mat("c" + i, lam(c)));
  b.box("line", [-0.02, -0.02, -len / 2], [0.02, 0.02, len / 2]);
  let z = -len / 2 + 0.6, k = seed;
  while (z < len / 2 - 0.8) { k = (k * 9301 + 49297) % 233280; const r = k / 233280, kind = Math.floor(r * 3), ci = Math.floor(r * 97) % cols.length;
    const sag = -0.35 * (1 - ((2 * z) / len) ** 2);
    if (kind === 0) { b.box("c" + ci, [-0.02, sag - 0.75, z], [0.02, sag, z + 0.6]); b.box("c" + ci, [-0.02, sag - 0.3, z - 0.18], [0.02, sag, z + 0.78]); z += 1.1; }    // shirt with sleeves
    else if (kind === 1) { b.box("c" + ci, [-0.02, sag - 1.1, z], [0.02, sag, z + 1.0]); z += 1.3; }                                                     // sheet
    else { b.box("c" + ci, [-0.02, sag - 0.4, z], [0.02, sag, z + 0.14]); b.box("c" + ci, [-0.02, sag - 0.4, z + 0.25], [0.02, sag, z + 0.39]); z += 0.7; } // socks
  }
  return b.done(true); };
/** a corner fruit and vegetable stand: tilted crates heaped with tomatoes, oranges, lemons, peppers, under a striped awning */
export const fruitStand = () => { const b = new Build(); b.mat("wood", lam("#8a6a42")).mat("aw", lam("#ffffff", ctex("b_frst", 64, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#e8e0c8" : "#2a7a4a"; c.fillRect(i * 8, 0, 8, 64); } })));
  const fr = ["#d8282a", "#f08a1a", "#f0d030", "#3a9a3a", "#8a2a6a", "#e85a2a"]; fr.forEach((c, i) => b.mat("f" + i, lam(c)));
  b.box("wood", [-1.3, 0, -0.5], [1.3, 0.8, 0.4]);
  for (let i = 0; i < 4; i++) { const x0 = -1.25 + i * 0.64; b.box("wood", [x0, 0.8, -0.45], [x0 + 0.58, 0.98, 0.35]);
    for (let j = 0; j < 9; j++) b.geo("f" + ((i + (j % 2)) % fr.length), new THREE.SphereGeometry(0.075 + (j % 3) * 0.008, 8, 6), [x0 + 0.1 + (j % 3) * 0.19, 1.02 + Math.floor(j / 3) * 0.035, -0.32 + Math.floor(j / 3) * 0.22]); }
  for (const x of [-1.3, 1.25]) b.box("wood", [x, 0, 0.3], [x + 0.05, 2.3, 0.35]);
  b.geo("aw", new THREE.BoxGeometry(2.8, 0.05, 1.3), [0, 2.25, -0.05], [0.25, 0, 0]);
  return b.done(true); };
/** a stoop planter: concrete box with a round shrub and red geraniums */
export const planter = () => { const b = new Build(); b.mat("c", lam("#8a847a")).mat("leaf", lam("#2e6a32")).mat("fl", lam("#e0303a"));
  b.box("c", [-0.35, 0, -0.35], [0.35, 0.55, 0.35]); b.geo("leaf", new THREE.SphereGeometry(0.42, 10, 8), [0, 0.85, 0]);
  for (let k = 0; k < 7; k++) { const a = k * 0.9; b.geo("fl", new THREE.SphereGeometry(0.07, 6, 5), [Math.cos(a) * 0.32, 0.9 + (k % 3) * 0.1, Math.sin(a) * 0.32]); }
  return b.done(true); };
/** a blue street mailbox on four legs */
export const mailbox = () => { const b = new Build(); b.mat("b", lam("#2a4a9a")).mat("d", lam("#1a1a24"));
  for (const x of [-0.25, 0.2]) for (const z of [-0.22, 0.17]) b.box("d", [x, 0, z], [x + 0.05, 0.3, z + 0.05]);
  b.box("b", [-0.3, 0.3, -0.27], [0.3, 1.1, 0.27]); b.geo("b", new THREE.CylinderGeometry(0.27, 0.27, 0.6, 12, 1, false, 0, Math.PI), [0, 1.1, 0], [0, 0, Math.PI / 2]);
  b.box("d", [-0.18, 0.95, 0.27], [0.18, 1.0, 0.29]); return b.done(true); };
/** a 70s parking meter */
export const parkingMeter = () => { const b = new Build(); b.mat("p", lam("#4a4a50")).mat("h", lam("#8a8e94")).mat("g", lam("#c8d8e0"));
  b.box("p", [-0.04, 0, -0.04], [0.04, 1.1, 0.04]); b.geo("h", new THREE.SphereGeometry(0.14, 10, 8), [0, 1.24, 0], undefined, [1, 1.3, 0.8]); b.box("g", [-0.08, 1.2, 0.1], [0.08, 1.32, 0.12]); return b.done(true); };
/** a lit rooftop billboard on a steel frame (invented brands) */
export const billboard = (title: string, sub: string, bg: string, fg: string) => { const b = new Build();
  b.mat("steel", lam("#2a2a30")).mat("sign", M("bbb" + title, () => new THREE.MeshBasicMaterial({ map: ctex("b_bb" + title, 512, 192, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, 512, 192); c.fillStyle = fg; c.textAlign = "center"; c.font = "900 84px Georgia, serif"; c.fillText(title, 256, 104);
    c.font = "700 30px Georgia, serif"; c.fillText(sub, 256, 156); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(10, 10, 492, 172); }) })), 0, true);
  for (const x of [-3.5, 0, 3.5]) b.box("steel", [x - 0.1, -6, -0.6], [x + 0.1, 0, -0.4]);
  b.box("steel", [-4.1, -0.2, -0.5], [4.1, 0, 0.3]); b.box("sign", [-4, 0, -0.1], [4, 3, 0]);
  for (const x of [-3, 0, 3]) b.lights.push([x, -0.3, 0.6]);
  return b.done(true); };

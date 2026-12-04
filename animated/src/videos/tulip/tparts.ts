// Set pieces for "Tulip Mania" (Holland, 1636-37): a detailed Dutch canal town at night.  Every building is built
// from many small boxes (brick fronts, white window frames and mullions, sills, cornice bands, shutters, doors and
// steps, stepped / neck / bell gables with white coping and hoist beams, slate roofs, shop windows with striped
// awnings), merged per material and inked with real 3D outlines (LineSegments2 edges: works without any post pass).
// Also: the tavern with a real interior you can fly into, the canal mansion, the town-hall clock tower, quays,
// water, an arched bridge, lamps, trees, boats, market stalls, the balance scale, the moonlit tulip field with a
// windmill, a cutaway soil bed with buried bulbs, and the hero flamed tulip (petals that can wilt).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { ctex } from "../bridge/paint";

export type V3 = [number, number, number];
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- ink: real outlines on every built edge ----------------
export const INKCOL = "#1c1226";
const inkMats: LineMaterial[] = [];
export const inkMat = (w = 2.6) => { const m = new LineMaterial({ color: INKCOL, linewidth: w, worldUnits: false, fog: true });
  // pull the lines a hair toward the camera so they never z-fight with the faces they outline
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace(/}\s*$/, "  gl_Position.z -= 0.00035 * gl_Position.w;\n}"); };
  inkMats.push(m); return m; };
/** keep every line material's resolution in sync with the render size (call once per frame) */
export const setInkRes = (w: number, h: number, scale = 1) => inkMats.forEach((m) => { m.resolution.set(w, h); m.linewidth = (m.userData.w ?? (m.userData.w = m.linewidth)) * scale; });
const INK_W = inkMat(2.6), INK_THIN = inkMat(1.7);
export const ink = (geo: THREE.BufferGeometry, thin = false, angle = 28) => {
  const e = new THREE.EdgesGeometry(geo, angle); const lg = new LineSegmentsGeometry().fromEdgesGeometry(e); e.dispose();
  const l = new LineSegments2(lg, thin ? INK_THIN : INK_W); l.computeLineDistances(); l.userData.ink = true; return l; };

// ---------------- materials and textures ----------------
const mats: Record<string, THREE.Material> = {};
const M = <T extends THREE.Material>(k: string, f: () => T) => (mats[k] ??= f()) as T;
export const lam = (col: string, map?: THREE.Texture, extra: THREE.MeshLambertMaterialParameters = {}) => M("l_" + col + (map ? map.uuid : "") + JSON.stringify(extra), () => new THREE.MeshLambertMaterial({ color: col, map, ...extra }));
const tex = (k: string, w: number, h: number, f: (c: CanvasRenderingContext2D, r: () => number) => void) => { const t = ctex(k, w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const brickTex = (col: string) => tex("t_brick" + col, 256, 256, (c, r) => { c.fillStyle = "#cfc6b8"; c.fillRect(0, 0, 256, 256); const base = new THREE.Color(col);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const cc = base.clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
    c.fillStyle = "#" + cc.getHexString(); c.fillRect(x * 32 + (y % 2) * 16 + 1.5, y * 16 + 1.5, 29, 13); }
  for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.06})`; c.fillRect(r() * 256, r() * 256, 3, 2); } });
const slateTex = () => tex("t_slate", 256, 256, (c, r) => { c.fillStyle = "#1e2232"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const v = 52 + r() * 18; c.fillStyle = `rgb(${v},${v + 4},${v + 18})`; c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
const cobbleTex = () => tex("t_cobble", 256, 256, (c, r) => { c.fillStyle = "#4a4652"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) { const cx = x * 16 + (y % 2) * 8 + (r() - 0.5) * 2, cy = y * 13; const v = 110 + r() * 40;
    c.fillStyle = `rgb(${v * 0.92},${v * 0.9},${v})`; c.beginPath(); c.ellipse(cx, cy, 7, 5.5, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.12)"; c.beginPath(); c.ellipse(cx - 1, cy - 2, 4, 2, 0, 0, 7); c.fill(); } });
const stoneTex = (col = "#9a968c") => tex("t_stone" + col, 256, 256, (c, r) => { c.fillStyle = "#6a665e"; c.fillRect(0, 0, 256, 256); const b = new THREE.Color(col);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const cc = b.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08); c.fillStyle = "#" + cc.getHexString(); c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } });
const plankTex = (col = "#7a4a28") => tex("t_plank" + col, 256, 256, (c, r) => { const b = new THREE.Color(col); for (let i = 0; i < 8; i++) { const cc = b.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08); c.fillStyle = "#" + cc.getHexString(); c.fillRect(0, i * 32, 256, 32);
  c.fillStyle = "rgba(20,10,5,0.7)"; c.fillRect(0, i * 32, 256, 2.5); for (let k = 0; k < 5; k++) { c.fillStyle = "rgba(40,20,10,0.25)"; c.fillRect(r() * 256, i * 32 + 6 + r() * 20, 30 + r() * 50, 1.5); } c.fillStyle = "rgba(20,10,5,0.6)"; c.fillRect(((i * 97) % 200) + 20, i * 32, 2.5, 32); } });
const stripeTex = (a: string, b: string) => tex("t_str" + a + b, 128, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * 16, 0, 16, 64); } });
const scallopTex = (a: string, b: string) => ctex("t_scal" + a + b, 256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * 32, 0, 32, 34); c.beginPath(); c.arc(i * 32 + 16, 34, 16, 0, Math.PI); c.fill(); } });
const soilCutTex = () => ctex("t_soilcut", 512, 160, (c, r) => { const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, "#5a3a22"); g.addColorStop(1, "#2e1c12"); c.fillStyle = g; c.fillRect(0, 0, 512, 160);
  for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(${r() < 0.5 ? "20,10,5" : "140,100,60"},${r() * 0.35})`; c.beginPath(); c.arc(r() * 512, r() * 160, 1 + r() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 6; i++) { const x = 45 + i * 84, y = 92; c.strokeStyle = "#d8c8a0"; c.lineWidth = 2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + k * 4, y + 26); c.quadraticCurveTo(x + k * 9, y + 42, x + k * 12 + (r() - 0.5) * 8, y + 60); c.stroke(); }
    c.fillStyle = "#c8a070"; c.strokeStyle = "#1c1226"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 30); c.bezierCurveTo(x + 30, y - 6, x + 30, y + 26, x, y + 28); c.bezierCurveTo(x - 30, y + 26, x - 30, y - 6, x, y - 30); c.fill(); c.stroke();
    c.strokeStyle = "rgba(120,70,40,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 10, y, x + 2, y + 24); c.stroke(); c.strokeStyle = "#6aa04a"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x + 2, 0); c.stroke(); } });
const flameTex = (base: string, flame: string, k: number) => ctex("t_flame" + base + flame + k, 128, 256, (c, r) => { c.fillStyle = base; c.fillRect(0, 0, 128, 256); const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(255,255,255,0.25)"); g.addColorStop(1, "rgba(0,0,0,0.12)"); c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  c.fillStyle = flame; for (let i = 0; i < 6; i++) { const x = 8 + i * 22 + (r() - 0.5) * 6; c.beginPath(); c.moveTo(x - 7, 256); for (let y = 256; y > 40 + r() * 50; y -= 14) c.lineTo(x + Math.sin(y * 0.06 + i) * 7 - 3, y); c.lineTo(x, 30 + r() * 40); for (let y = 60; y < 256; y += 14) c.lineTo(x + Math.sin(y * 0.06 + i) * 7 + 4, y); c.closePath(); c.fill(); }
  c.fillStyle = flame; c.fillRect(0, 230, 128, 26); c.strokeStyle = "rgba(60,0,20,0.25)"; c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 16 + 8, 256); c.lineTo(64 + (i * 16 + 8 - 64) * 0.4, 0); c.stroke(); } });

// ---------------- the merged builder ----------------
type Part = { g: THREE.BufferGeometry; m: string };
/** collects boxes / meshes per material, merges them, gives world-scaled UVs for textured materials and inks the edges */
export class Build {
  parts: Part[] = []; matOf: Record<string, THREE.Material> = {}; uvk: Record<string, number> = {}; noInk = new Set<string>(); lights: V3[] = []; extra: THREE.Object3D[] = [];
  mat(key: string, m: THREE.Material, uvScale = 0, noInk = false) { this.matOf[key] = m; if (uvScale) this.uvk[key] = uvScale; if (noInk) this.noInk.add(key); return this; }
  box(m: string, a: V3, b: V3) { const g = new THREE.BoxGeometry(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); this.parts.push({ g, m }); return g; }
  geo(m: string, g: THREE.BufferGeometry, pos?: V3, rot?: V3, scl?: V3) { const o = new THREE.Object3D(); if (pos) o.position.set(...pos); if (rot) o.rotation.set(...rot); if (scl) o.scale.set(...scl); o.updateMatrix(); g.applyMatrix4(o.matrix); this.parts.push({ g, m }); return g; }
  done(thinInk = false) {
    const grp = new THREE.Group(); const by: Record<string, THREE.BufferGeometry[]> = {};
    for (const p of this.parts) { let g = p.g.index ? p.g.toNonIndexed() : p.g; for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.clearGroups(); (by[p.m] ??= []).push(g); }
    for (const [k, gs] of Object.entries(by)) { const g = mergeGeometries(gs, false); if (!g) continue;
      const s = this.uvk[k]; if (s) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
          const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (ny >= nx && ny >= nz) U.setXY(i, x * s, z * s); else if (nx >= nz) U.setXY(i, z * s, y * s); else U.setXY(i, x * s, y * s); } U.needsUpdate = true; }
      const me = new THREE.Mesh(g, this.matOf[k]); me.castShadow = true; me.receiveShadow = true; grp.add(me);
      if (!this.noInk.has(k)) grp.add(ink(g, thinInk)); }
    for (const e of this.extra) grp.add(e);
    grp.userData.lights = this.lights; return grp; }
}
const stdMats = (b: Build, brick: string) => b.mat("brick", lam("#ffffff", brickTex(brick)), 0.9).mat("trim", lam("#efe8da")).mat("stone", lam("#ffffff", stoneTex()), 0.6).mat("glassL", M("glassL", () => new THREE.MeshBasicMaterial({ color: "#ffc066" })))
  .mat("glassD", lam("#283a6a")).mat("slate", lam("#ffffff", slateTex()), 0.8).mat("wood", lam("#5a3420")).mat("green", lam("#2a6a4a")).mat("red", lam("#8a2a2a")).mat("blue", lam("#2a4a7a")).mat("gold", lam("#d8a83a")).mat("iron", lam("#2a2630"));

/** one window: lit or dark glass, white frame and cross mullion, stone sill, a brick relief arch, optional shutters */
const windowAt = (b: Build, x: number, y: number, ww: number, wh: number, lit: boolean, shut: string | null, z = 0) => {
  b.box(lit ? "glassL" : "glassD", [x - ww / 2, y - wh / 2, z], [x + ww / 2, y + wh / 2, z + 0.03]);
  const f = 0.08, fz = z + 0.13;
  b.box("trim", [x - ww / 2 - f, y - wh / 2 - f, z], [x - ww / 2, y + wh / 2 + f, fz]); b.box("trim", [x + ww / 2, y - wh / 2 - f, z], [x + ww / 2 + f, y + wh / 2 + f, fz]);
  b.box("trim", [x - ww / 2, y + wh / 2, z], [x + ww / 2, y + wh / 2 + f, fz]); b.box("trim", [x - ww / 2, y - wh / 2 - f, z], [x + ww / 2, y - wh / 2, fz]);
  b.box("trim", [x - 0.025, y - wh / 2, z], [x + 0.025, y + wh / 2, z + 0.08]); b.box("trim", [x - ww / 2, y + wh * 0.12 - 0.025, z], [x + ww / 2, y + wh * 0.12 + 0.025, z + 0.08]);
  b.box("stone", [x - ww / 2 - 0.16, y - wh / 2 - 0.2, z], [x + ww / 2 + 0.16, y - wh / 2 - f, z + 0.2]);
  b.box("trim", [x - ww / 2 - 0.14, y + wh / 2 + f, z], [x + ww / 2 + 0.14, y + wh / 2 + 0.24, z + 0.07]);
  b.box("brick", [x - 0.12, y + wh / 2 + 0.08, z], [x + 0.12, y + wh / 2 + 0.3, z + 0.1]); // keystone
  if (shut) for (const s of [-1, 1]) { const sx = x + s * (ww / 2 + f + 0.25); b.box(shut, [sx - 0.24, y - wh / 2, z], [sx + 0.24, y + wh / 2, z + 0.06]); b.box("trim", [sx - 0.18, y - 0.02, z + 0.06], [sx + 0.18, y + 0.02, z + 0.08]); }
  if (lit) b.lights.push([x, y, z + 0.4]);
};
const doorAt = (b: Build, x: number, w: number, col: string, z = 0) => {
  b.box(col, [x - w / 2, 0.45, z], [x + w / 2, 2.55, z + 0.05]); for (const dx of [-w / 4, w / 4]) b.box(col, [x + dx - w * 0.18, 0.75, z + 0.05], [x + dx + w * 0.18, 1.5, z + 0.09]);
  b.box("trim", [x - w / 2 - 0.1, 0.45, z], [x - w / 2, 3.25, z + 0.16]); b.box("trim", [x + w / 2, 0.45, z], [x + w / 2 + 0.1, 3.25, z + 0.16]); b.box("trim", [x - w / 2 - 0.2, 3.25, z], [x + w / 2 + 0.2, 3.4, z + 0.2]);
  b.box("glassL", [x - w / 2, 2.62, z], [x + w / 2, 3.2, z + 0.03]); b.box("trim", [x - w / 2, 2.55, z], [x + w / 2, 2.62, z + 0.12]); for (let k = 1; k < 4; k++) b.box("trim", [x - w / 2 + (w * k) / 4 - 0.02, 2.62, z], [x - w / 2 + (w * k) / 4 + 0.02, 3.2, z + 0.06]);
  b.box("gold", [x + w * 0.32, 1.45, z + 0.05], [x + w * 0.38, 1.55, z + 0.12]);
  b.box("stone", [x - w / 2 - 0.35, 0, z], [x + w / 2 + 0.35, 0.23, z + 0.8]); b.box("stone", [x - w / 2 - 0.25, 0.23, z], [x + w / 2 + 0.25, 0.45, z + 0.45]);
  b.lights.push([x, 2.9, z + 0.4]);
};
/** striped awning tilted out from the wall over a shop window, with a scalloped valance */
const awningAt = (b: Build, x: number, w: number, y: number, a: string, c: string, z = 0) => {
  b.mat("aw" + a + c, lam("#ffffff", stripeTex(a, c)), 0, false); b.mat("val" + a + c, new THREE.MeshLambertMaterial({ map: scallopTex(a, c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0, true);
  const g = new THREE.PlaneGeometry(w, 1.5, 1, 1); b.geo("aw" + a + c, g, [x, y - 0.32, z + 0.62], [-Math.PI / 2 + 0.48, 0, 0]);
  const v = new THREE.PlaneGeometry(w, 0.32); b.geo("val" + a + c, v, [x, y - 0.8, z + 1.29]);
  for (const s of [-1, 1]) b.box("iron", [x + s * (w / 2) - 0.03, y - 0.68, z], [x + s * (w / 2) + 0.03, y - 0.62, z + 1.3]);
};

export type Gable = "step" | "neck" | "bell" | "spout";
export type Shop = null | "bakery" | "weaver" | "flower" | "tavern" | "cheese";
const BRICKS = ["#9a3a2a", "#7a4630", "#a8552e", "#6a3428", "#8a3a34", "#b8743a", "#5e3a30"];
/** a Dutch canal house: front face on +z at z = 0, w wide, floors x 2.9 m, d deep, with a gable on top */
export const dutchHouse = (seed: number, w: number, floors: number, gable: Gable, shop: Shop = null, opt: { stoneFront?: string; litK?: number; d?: number; simple?: boolean } = {}) => {
  const b = new Build(), F = 2.9, H = floors * F, d = opt.d ?? 9, brick = opt.stoneFront ?? BRICKS[seed % BRICKS.length];
  stdMats(b, brick); if (opt.stoneFront) b.mat("brick", lam("#ffffff", stoneTex(opt.stoneFront)), 0.6);
  const shut = [null, "green", "red", null, "blue", "green"][seed % 6], litK = opt.litK ?? 0.55, doorCol = ["green", "red", "blue", "wood"][seed % 4];
  const tav = shop === "tavern";
  // body (the tavern's ground floor is a real room: built from walls below, upper floors solid)
  if (!tav) b.box("brick", [-w / 2, 0, -d], [w / 2, H, 0]);
  else { b.box("brick", [-w / 2, 3.5, -d], [w / 2, H, 0]); b.box("brick", [-w / 2, 0, -d], [-w / 2 + 0.3, 3.5, 0]); b.box("brick", [w / 2 - 0.3, 0, -d], [w / 2, 3.5, 0]); b.box("brick", [-w / 2, 0, -d], [w / 2, 3.5, -d + 0.3]);
    // front wall pieces around a big window (x -2.4..0.6, y 0.95..2.65) and a door (x 1.7..2.9)
    b.box("brick", [-w / 2, 0, -0.3], [-2.4, 3.5, 0]); b.box("brick", [0.6, 0, -0.3], [1.7, 3.5, 0]); b.box("brick", [2.9, 0, -0.3], [w / 2, 3.5, 0]);
    b.box("brick", [-2.4, 0, -0.3], [0.6, 0.95, 0]); b.box("brick", [-2.4, 2.65, -0.3], [0.6, 3.5, 0]); b.box("brick", [1.7, 2.75, -0.3], [2.9, 3.5, 0]);
    b.box("trim", [-2.5, 0.85, -0.3], [0.7, 0.95, 0.2]); b.box("trim", [-2.5, 2.65, -0.3], [0.7, 2.78, 0.14]); b.box("trim", [-2.5, 0.85, -0.3], [-2.4, 2.78, 0.14]); b.box("trim", [0.6, 0.85, -0.3], [0.7, 2.78, 0.14]);
    b.box("trim", [1.6, 0, -0.3], [1.7, 2.85, 0.14]); b.box("trim", [2.9, 0, -0.3], [3.0, 2.85, 0.14]); b.box("trim", [1.6, 2.75, -0.3], [3.0, 2.85, 0.14]);
    b.lights.push([-0.9, 1.8, 0.4], [2.3, 1.6, 0.4]); }
  b.box("stone", [-w / 2 - 0.03, 0, -0.06], [w / 2 + 0.03, 0.5, 0.08]);
  // floors
  const n = w < 4.6 ? 2 : w < 6.5 ? 3 : 4;
  for (let f = 0; f < floors; f++) {
    const y0 = f * F;
    if (f > 0) { b.box("trim", [-w / 2 - 0.06, y0 - 0.1, -0.05], [w / 2 + 0.06, y0 + 0.06, 0.13]); b.box("brick", [-w / 2 - 0.02, y0 + 0.06, -0.05], [w / 2 + 0.02, y0 + 0.14, 0.06]); }
    if (f === 0 && shop && !tav) { // shop front: a wide lit window with mullions, door at the side, awning
      const sx0 = -w / 2 + 0.4, sx1 = w / 2 - 1.6; b.box("glassL", [sx0, 0.8, 0], [sx1, 2.6, 0.03]);
      b.box("wood", [sx0 - 0.12, 0.5, 0], [sx1 + 0.12, 0.8, 0.22]); b.box("wood", [sx0 - 0.12, 2.6, 0], [sx1 + 0.12, 2.8, 0.18]);
      for (let k = 0; k <= 4; k++) { const x = sx0 + ((sx1 - sx0) * k) / 4; b.box("wood", [x - 0.05, 0.8, 0], [x + 0.05, 2.6, 0.14]); } b.box("wood", [sx0, 1.95, 0], [sx1, 2.0, 0.1]);
      for (let k = 0; k < 6; k++) b.lights.push([sx0 + ((sx1 - sx0) * (k + 0.5)) / 6, 1.7, 0.4]);
      doorAt(b, w / 2 - 0.85, 0.95, doorCol);
      const [a, c] = shop === "bakery" ? ["#e8c25a", "#f4ece0"] : shop === "flower" ? ["#c8304a", "#f4ece0"] : shop === "cheese" ? ["#f2c23a", "#2a6ad0"] : ["#2a8a5a", "#f4ece0"];
      awningAt(b, (sx0 + sx1) / 2, sx1 - sx0 + 0.5, 3.3, a, c); continue; }
    if (f === 0 && tav) continue;
    const ws = n, wsp = w / ws;
    for (let i = 0; i < ws; i++) { const x = -w / 2 + wsp * (i + 0.5);
      if (f === 0 && i === (ws === 2 ? 1 : Math.floor(ws / 2))) { doorAt(b, x, 1.05, doorCol); continue; }
      windowAt(b, x, y0 + 1.55, Math.min(0.95, wsp * 0.5), f === 0 ? 1.5 : 1.6, hh(seed * 13 + f * 5 + i, 3) < litK, opt.simple ? null : shut); }
  }
  // gable
  const gh = gable === "spout" ? w * 0.75 : w * 0.95, sh = new THREE.Shape(), W2 = w / 2;
  if (gable === "step") { const st = 4, sw = W2 / (st + 0.6), sy = gh / st; sh.moveTo(-W2, 0); for (let k = 0; k < st; k++) { sh.lineTo(-W2 + k * sw, (k + 1) * sy); sh.lineTo(-W2 + (k + 1) * sw, (k + 1) * sy); }
    sh.lineTo(W2 - st * sw, st * sy); for (let k = st - 1; k >= 0; k--) { sh.lineTo(W2 - (k + 1) * sw, (k + 1) * sy); sh.lineTo(W2 - k * sw, (k + 1) * sy); } sh.lineTo(W2, 0);
    for (let k = 0; k < st; k++) { const y = (k + 1) * sy + H; for (const s of [-1, 1]) { const x0 = s < 0 ? -W2 + k * sw : W2 - (k + 1) * sw, x1 = s < 0 ? -W2 + (k + 1) * sw : W2 - k * sw; b.box("trim", [x0 - 0.04, y, -0.4], [x1 + 0.04, y + 0.1, 0.06]); } }
    b.box("trim", [-W2 + st * sw - 0.04, H + st * sy, -0.4], [W2 - st * sw + 0.04, H + st * sy + 0.1, 0.06]); }
  else if (gable === "neck") { const nw = w * 0.24, shY = gh * 0.42; sh.moveTo(-W2, 0); sh.lineTo(-W2, shY * 0.3); sh.quadraticCurveTo(-W2 + 0.1, shY, -nw, shY + 0.1); sh.lineTo(-nw, gh * 0.92); sh.quadraticCurveTo(0, gh * 1.08, nw, gh * 0.92); sh.lineTo(nw, shY + 0.1); sh.quadraticCurveTo(W2 - 0.1, shY, W2, shY * 0.3); sh.lineTo(W2, 0);
    b.box("trim", [-nw - 0.12, H + gh * 0.9, -0.4], [nw + 0.12, H + gh * 0.96, 0.08]); b.box("trim", [-W2 - 0.04, H + shY * 0.3 - 0.06, -0.4], [-W2 + 0.4, H + shY * 0.3 + 0.04, 0.08]); b.box("trim", [W2 - 0.4, H + shY * 0.3 - 0.06, -0.4], [W2 + 0.04, H + shY * 0.3 + 0.04, 0.08]);
    for (const s of [-1, 1]) b.geo("trim", new THREE.SphereGeometry(0.16, 8, 6), [s * (nw + 0.3), H + shY + 0.25, 0.02]); }
  else if (gable === "bell") { sh.moveTo(-W2, 0); sh.bezierCurveTo(-W2, gh * 0.35, -W2 * 0.25, gh * 0.4, -W2 * 0.3, gh * 0.8); sh.quadraticCurveTo(0, gh * 1.1, W2 * 0.3, gh * 0.8); sh.bezierCurveTo(W2 * 0.25, gh * 0.4, W2, gh * 0.35, W2, 0);
    b.geo("trim", new THREE.SphereGeometry(0.2, 8, 6), [0, H + gh * 0.98, 0.0]); }
  else { sh.moveTo(-W2, 0); sh.lineTo(-0.3, gh); sh.lineTo(0.3, gh); sh.lineTo(W2, 0); b.box("trim", [-0.45, H + gh, -0.4], [0.45, H + gh + 0.1, 0.06]); }
  b.geo("brick", new THREE.ExtrudeGeometry(sh, { depth: 0.38, bevelEnabled: false, curveSegments: 6 }), [0, H, -0.38]);
  windowAt(b, 0, H + gh * 0.33, 0.7, 1.05, hh(seed, 9) < litK, null, 0);
  if (gable !== "spout") { const hy = H + gh * 0.74; b.box("wood", [-0.07, hy - 0.07, -0.2], [0.07, hy + 0.07, 0.75]); b.box("iron", [-0.02, hy - 0.5, 0.68], [0.02, hy - 0.07, 0.72]); }
  // slate roof behind the gable, ridge along z
  const rh = gh * 0.82, rs = new THREE.Shape(); rs.moveTo(-W2 + 0.1, 0); rs.lineTo(0, rh); rs.lineTo(W2 - 0.1, 0); rs.lineTo(-W2 + 0.1, 0);
  b.geo("slate", new THREE.ExtrudeGeometry(rs, { depth: d - 0.6, bevelEnabled: false }), [0, H, -d]);
  if (seed % 3 === 0) b.box("brick", [W2 * 0.3, H + rh * 0.4, -d * 0.6], [W2 * 0.3 + 0.55, H + rh + 0.6, -d * 0.6 + 0.55]);
  const g = b.done(); g.userData.tavern = tav; g.userData.H = H; return g;
};

/** the tavern room behind the tavern's front (house coords: front z = 0, room z in [-8.7, -0.3]) */
export const tavernRoom = (w: number) => {
  const b = new Build(); b.mat("floor", lam("#ffffff", plankTex("#6a4026")), 0.6).mat("wall", lam("#d8c4a0")).mat("beam", lam("#4a2a18")).mat("wood", lam("#7a4a28")).mat("dark", lam("#3a2214"))
    .mat("stone", lam("#ffffff", stoneTex("#8a8478")), 0.8).mat("glass", lam("#3a6a4a")).mat("glassA", lam("#8a4a20")).mat("pewter", lam("#a8aab0")).mat("cloth", lam("#8a2a2a")).mat("fire", M("fireB", () => new THREE.MeshBasicMaterial({ color: "#ffb040" })), 0, true)
    .mat("frame", lam("#c89a3a")).mat("paint", new THREE.MeshLambertMaterial({ map: ctex("t_tulpaint", 128, 160, (c) => { c.fillStyle = "#2a2018"; c.fillRect(0, 0, 128, 160); c.fillStyle = "#6a8a3a"; c.fillRect(60, 70, 6, 80);
      c.fillStyle = "#f4ece0"; c.beginPath(); c.ellipse(63, 58, 26, 34, 0, 0, 7); c.fill(); c.fillStyle = "#c8203a"; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(63 + k * 9, 60, 3, 28, k * 0.1, 0, 7); c.fill(); } }) }), 0, true);
  const x0 = -w / 2 + 0.3, x1 = w / 2 - 0.3, z0 = -8.7, z1 = -0.3;
  b.box("floor", [x0, 0, z0], [x1, 0.04, z1]); b.box("wall", [x0, 3.44, z0], [x1, 3.5, z1]);
  b.box("wall", [x0, 0, z0], [x0 + 0.02, 3.5, z1]); b.box("wall", [x1 - 0.02, 0, z0], [x1, 3.5, z1]); b.box("wall", [x0, 0, z0], [x1, 3.5, z0 + 0.02]);
  b.box("beam", [x0, 0, z0 + 0.02], [x1, 0.25, z0 + 0.06]); b.box("beam", [x0 + 0.02, 0, z0], [x0 + 0.06, 0.25, z1]); b.box("beam", [x1 - 0.06, 0, z0], [x1 - 0.02, 0.25, z1]);
  for (let k = 0; k < 5; k++) { const z = z0 + 0.8 + k * 1.75; b.box("beam", [x0, 3.18, z - 0.13], [x1, 3.44, z + 0.13]); }
  for (const z of [z0 + 2.9, z0 + 5.8]) b.box("beam", [x0 + 0.02, 0, z - 0.12], [x0 + 0.22, 3.44, z + 0.12]);
  // fireplace in the back wall (centre), mantel, pots
  b.box("stone", [-1.3, 0, z0 + 0.02], [1.3, 2.3, z0 + 0.7]); b.box("dark", [-0.8, 0.04, z0 + 0.5], [0.8, 1.3, z0 + 0.72]); b.box("fire", [-0.45, 0.06, z0 + 0.55], [0.45, 0.5, z0 + 0.65]);
  b.box("wood", [-1.5, 2.3, z0 + 0.02], [1.5, 2.45, z0 + 0.85]); b.box("stone", [-0.9, 2.45, z0 + 0.02], [0.9, 3.44, z0 + 0.5]);
  for (let k = 0; k < 5; k++) b.geo(k % 2 ? "pewter" : "glassA", new THREE.CylinderGeometry(0.07, 0.08, 0.28, 8), [-1.2 + k * 0.6, 2.6, z0 + 0.45]);
  b.box("frame", [-0.42, 2.62, z0 + 0.5], [0.42, 3.28, z0 + 0.54]); b.geo("paint", new THREE.PlaneGeometry(0.72, 0.56), [0, 2.95, z0 + 0.551]);
  // bar counter along the right wall with shelves of bottles
  b.box("wood", [x1 - 1.0, 0, z0 + 1.0], [x1 - 0.4, 1.1, z0 + 5.4]); b.box("dark", [x1 - 1.08, 1.1, z0 + 0.9], [x1 - 0.32, 1.17, z0 + 5.5]);
  for (const y of [1.6, 2.2, 2.8]) { b.box("wood", [x1 - 0.32, y, z0 + 1.0], [x1 - 0.02, y + 0.05, z0 + 5.4]); for (let k = 0; k < 9; k++) b.geo(["glass", "glassA", "pewter"][(k + y * 10) % 3 | 0], new THREE.CylinderGeometry(0.05, 0.06, 0.3, 8), [x1 - 0.17, y + 0.2, z0 + 1.2 + k * 0.48]); }
  for (let k = 0; k < 3; k++) { const bz = z0 + 6.4 + k * 0.0; b.geo("wood", new THREE.CylinderGeometry(0.4, 0.4, 0.9, 12), [x1 - 0.7, 0.45, z0 + 6.1 + k * 0.85]); }
  // tables, benches, mugs, candles
  const tables: V3[] = [[-1.6, 0, -3.0], [1.0, 0, -4.4], [-1.4, 0, -6.2]];
  for (const [tx, , tz] of tables) { b.box("wood", [tx - 0.75, 0.74, tz - 0.45], [tx + 0.75, 0.8, tz + 0.45]); for (const sx of [-0.65, 0.65]) for (const sz of [-0.35, 0.35]) b.box("dark", [tx + sx - 0.04, 0, tz + sz - 0.04], [tx + sx + 0.04, 0.74, tz + sz + 0.04]);
    for (const s of [-1, 1]) { b.box("wood", [tx - 0.75, 0.42, tz + s * 0.75 - 0.15], [tx + 0.75, 0.47, tz + s * 0.75 + 0.15]); b.box("dark", [tx - 0.6, 0, tz + s * 0.75 - 0.04], [tx - 0.55, 0.42, tz + s * 0.75 + 0.04]); b.box("dark", [tx + 0.55, 0, tz + s * 0.75 - 0.04], [tx + 0.6, 0.42, tz + s * 0.75 + 0.04]); }
    for (let k = 0; k < 3; k++) b.geo("pewter", new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), [tx - 0.4 + k * 0.4, 0.88, tz + (k % 2 ? 0.2 : -0.18)]);
    b.geo("cloth", new THREE.CylinderGeometry(0.035, 0.035, 0.2, 6), [tx, 0.9, tz]); b.lights.push([tx, 1.15, tz]); }
  // chalkboard frame on the left wall (the board itself is a separate dynamic mesh)
  b.box("wood", [x0 + 0.02, 1.2, -5.8], [x0 + 0.1, 2.9, -2.6]);
  // a lantern hanging from the beam
  b.box("iron", [-0.02, 2.6, -4.65], [0.02, 3.2, -4.61]); b.mat("iron", lam("#2a2630")); b.box("iron", [-0.18, 2.3, -4.81], [0.18, 2.62, -4.45]); b.lights.push([0, 2.45, -4.63]);
  const g = b.done(true);
  g.userData.tables = tables; return g;
};
/** the dynamic chalkboard: returns the mesh; set its map with chalkTex(text) */
export const chalkTex = (lines: string[], hi: number) => ctex("t_chalk" + lines.join("|") + hi, 512, 320, (c) => { c.fillStyle = "#1e2a24"; c.fillRect(0, 0, 512, 320); c.fillStyle = "rgba(255,255,255,0.05)"; for (let k = 0; k < 30; k++) c.fillRect((k * 71) % 512, (k * 37) % 320, 60, 3);
  c.fillStyle = "#f4f0e2"; c.font = "700 44px Georgia, serif"; c.textAlign = "center"; c.fillText("TULPEN", 256, 56); c.fillRect(150, 66, 212, 3);
  lines.forEach((l, i) => { c.fillStyle = i === hi ? "#ffd860" : "rgba(244,240,226,0.55)"; c.font = `${i === hi ? 900 : 700} ${i === hi ? 74 : 40}px Georgia, serif`; c.fillText(l, 256, 128 + i * 70 + (i === hi ? 10 : 0)); if (i < hi) { c.strokeStyle = "#e85a5a"; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 116 + i * 70); c.lineTo(362, 116 + i * 70); c.stroke(); } }); });

/** the town-hall clock tower: brick shaft, white stone bands, glowing clock faces, an open belfry and a spire */
export const clockTower = () => { const b = new Build(); stdMats(b, "#8a3a2a"); b.mat("clock", M("clockM", () => new THREE.MeshBasicMaterial({ map: ctex("t_clock", 256, 256, (c) => { c.fillStyle = "#fff2c8"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = "#1c1226"; c.lineWidth = 10; c.stroke();
  c.fillStyle = "#1c1226"; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(176, 110); c.stroke(); }) })), 0, true);
  b.box("brick", [-3, 0, -3], [3, 26, 3]); for (const y of [8, 16, 24]) b.box("trim", [-3.15, y, -3.15], [3.15, y + 0.35, 3.15]);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) windowAt(b, s * 1.2, 4 + k * 7.6, 0.8, 1.8, hh(k, s + 5) < 0.6, null, 3);
  for (const [r, z] of [[0, 3.02], [Math.PI, -3.02], [Math.PI / 2, 0], [-Math.PI / 2, 0]] as [number, number][]) { const g = new THREE.CircleGeometry(1.8, 32); const o = new THREE.Object3D(); o.rotation.y = r; o.position.set(r === Math.PI / 2 ? 3.02 : r === -Math.PI / 2 ? -3.02 : 0, 20.5, z); o.updateMatrix(); g.applyMatrix4(o.matrix); b.parts.push({ g, m: "clock" });
    const ring = new THREE.TorusGeometry(1.85, 0.12, 6, 32); ring.applyMatrix4(o.matrix); b.parts.push({ g: ring, m: "trim" }); }
  b.box("trim", [-3.2, 26, -3.2], [3.2, 26.5, 3.2]); for (const x of [-2.6, 2.6]) for (const z of [-2.6, 2.6]) b.box("brick", [x - 0.35, 26.5, z - 0.35], [x + 0.35, 30, z + 0.35]);
  b.box("trim", [-3.2, 30, -3.2], [3.2, 30.4, 3.2]); b.geo("slate", new THREE.ConeGeometry(3.6, 9, 8), [0, 34.9, 0], [0, Math.PI / 8, 0]); b.geo("gold", new THREE.SphereGeometry(0.35, 10, 8), [0, 39.6, 0]); b.box("gold", [-0.05, 39.6, -0.05], [0.05, 41.2, 0.05]);
  b.lights.push([0, 20.5, 3.4], [0, 20.5, -3.4], [3.4, 20.5, 0], [-3.4, 20.5, 0]); return b.done(); };

/** quays, the canal water, the far quay strip and the arched bridge, all along x (canal between z = qz and qz - cw) */
export const canal = (x0: number, x1: number, qz: number, cw: number, bridgeX: number) => {
  const b = new Build(); b.mat("stone", lam("#ffffff", stoneTex("#8a8478")), 0.6).mat("cob", lam("#ffffff", cobbleTex()), 0.35, true).mat("trim", lam("#d8d0c0")).mat("iron", lam("#1e1a24"));
  b.box("stone", [x0, -1.6, qz - 0.4], [x1, 0.0, qz]); b.box("trim", [x0, 0, qz - 0.5], [x1, 0.12, qz + 0.05]);
  b.box("stone", [x0, -1.6, qz - cw], [x1, 0.0, qz - cw + 0.4]); b.box("trim", [x0, 0, qz - cw - 0.05], [x1, 0.12, qz - cw + 0.5]);
  b.box("cob", [x0, -0.02, qz - cw - 14], [x1, 0.0, qz - cw]);
  for (let x = x0 + 3; x < x1; x += 6) { b.geo("iron", new THREE.CylinderGeometry(0.12, 0.15, 0.6, 8), [x, 0.3, qz - 0.2]); b.geo("iron", new THREE.CylinderGeometry(0.12, 0.15, 0.6, 8), [x + 3, 0.3, qz - cw + 0.2]); }
  // bridge: two side walls with an arch opening + a deck
  const bw = 4, span = cw + 1.2, arch = new THREE.Shape(); arch.moveTo(-span / 2, -1.6); arch.lineTo(-span / 2, 0.9); arch.lineTo(span / 2, 0.9); arch.lineTo(span / 2, -1.6); arch.lineTo(span / 2 - 0.6, -1.6);
  arch.absarc(0, -1.6, span / 2 - 0.6, 0, Math.PI, false); arch.lineTo(-span / 2, -1.6);
  for (const s of [-1, 1]) b.geo("stone", new THREE.ExtrudeGeometry(arch, { depth: 0.4, bevelEnabled: false, curveSegments: 16 }), [bridgeX + s * (bw / 2) - (s > 0 ? 0.4 : 0), 0, qz - cw / 2], [0, Math.PI / 2, 0]);
  b.box("cob", [bridgeX - bw / 2, 0.55, qz - cw - 0.6], [bridgeX + bw / 2, 0.75, qz + 0.6]);
  for (const s of [-1, 1]) { b.box("trim", [bridgeX + s * (bw / 2) - 0.2, 0.75, qz - cw - 0.6], [bridgeX + s * (bw / 2) + 0.2, 1.3, qz + 0.6]); b.box("trim", [bridgeX + s * (bw / 2) - 0.25, 1.3, qz - cw - 0.6], [bridgeX + s * (bw / 2) + 0.25, 1.4, qz + 0.6]); }
  const g = b.done();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, cw - 0.8), new THREE.MeshLambertMaterial({ color: "#1a2a52", emissive: "#0a1430", emissiveIntensity: 1 })); water.rotation.x = -Math.PI / 2; water.position.set((x0 + x1) / 2, -0.85, qz - cw / 2); water.receiveShadow = true; g.add(water);
  return g; };
export const ground = (x0: number, x1: number, z0: number, z1: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), lam("#ffffff", (() => { const t = cobbleTex().clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / 2.6, (z1 - z0) / 2.6); return t; })()));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; return m; };
export const lampPost = () => { const b = new Build(); b.mat("iron", lam("#1e1a24")).mat("glow", M("lampglow", () => new THREE.MeshBasicMaterial({ color: "#ffd890" })), 0, true).mat("gold", lam("#c89a3a"));
  b.geo("iron", new THREE.CylinderGeometry(0.07, 0.12, 3.2, 8), [0, 1.6, 0]); b.geo("iron", new THREE.CylinderGeometry(0.2, 0.25, 0.3, 8), [0, 0.15, 0]); b.box("glow", [-0.17, 3.25, -0.17], [0.17, 3.75, 0.17]);
  for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) b.box("iron", [x - 0.025, 3.2, z - 0.025], [x + 0.025, 3.8, z + 0.025]); b.geo("iron", new THREE.ConeGeometry(0.32, 0.32, 4), [0, 3.95, 0], [0, Math.PI / 4, 0]); b.geo("gold", new THREE.SphereGeometry(0.06, 6, 6), [0, 4.15, 0]);
  b.lights.push([0, 3.5, 0]); return b.done(true); };
export const tree = (seed: number, h = 5) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, h * 0.5, 7), lam("#3a2618")); tr.position.y = h * 0.25; tr.castShadow = true; g.add(tr); g.add(ink(tr.geometry.clone().translate(0, h * 0.25, 0), true));
  const col = ["#2a6a3a", "#357a42", "#2a5a36"][Math.abs(seed) % 3]; for (let k = 0; k < 5; k++) { const r = h * (0.2 + hh(seed * 7 + k, 1) * 0.1); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), lam(col, undefined, { flatShading: true }));
    s.position.set((hh(seed + k, 2) - 0.5) * h * 0.35, h * (0.62 + hh(seed + k, 3) * 0.22), (hh(seed + k, 4) - 0.5) * h * 0.3); s.castShadow = true; g.add(s); g.add(ink(s.geometry.clone().translate(s.position.x, s.position.y, s.position.z), true, 40)); } return g; };
export const boat = (col: string) => { const b = new Build(); b.mat("hull", lam(col)).mat("wood", lam("#6a4226")).mat("trim", lam("#e8e0d0"));
  const sh = new THREE.Shape(); sh.moveTo(-2.2, 0.5); sh.quadraticCurveTo(-1.8, -0.3, 0, -0.35); sh.quadraticCurveTo(1.8, -0.3, 2.4, 0.6); sh.lineTo(-2.2, 0.5);
  for (const s of [-1, 1]) b.geo("hull", new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), [0, 0, s * 0.6 - (s > 0 ? 0.08 : 0)]); b.box("wood", [-1.9, -0.2, -0.6], [2.0, -0.1, 0.6]); b.box("trim", [-0.4, 0, -0.55], [0.4, 0.06, 0.55]); b.box("wood", [1.0, -0.1, -0.5], [1.4, 0.3, 0.5]); return b.done(true); };
export const barrel = () => { const b = new Build(); b.mat("w", lam("#8a5a32")).mat("i", lam("#2a2630")); b.geo("w", new THREE.CylinderGeometry(0.36, 0.36, 0.9, 12), [0, 0.45, 0]); for (const y of [0.15, 0.75]) b.geo("i", new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12), [0, y, 0]); return b.done(true); };
export const crate = () => { const b = new Build(); b.mat("w", lam("#9a6a3a")); b.box("w", [-0.4, 0, -0.4], [0.4, 0.7, 0.4]); for (const s of [-1, 1]) b.box("w", [-0.42, 0.05, s * 0.4 - 0.02], [0.42, 0.15, s * 0.4 + 0.02]); return b.done(true); };
/** a market stall with a striped canopy and a counter; flowers go on top (returns the counter top height 0.95) */
export const stall = (a: string, c: string) => { const b = new Build(); b.mat("w", lam("#7a4a28")).mat("cl", lam("#f4ece0")); b.mat("aw", lam("#ffffff", stripeTex(a, c))); b.mat("val", new THREE.MeshLambertMaterial({ map: scallopTex(a, c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0, true);
  b.box("w", [-1.6, 0, -0.6], [1.6, 0.9, 0.6]); b.box("cl", [-1.65, 0.9, -0.65], [1.65, 0.96, 0.65]); for (const x of [-1.55, 1.55]) for (const z of [-0.55, 0.55]) b.box("w", [x - 0.05, 0.9, z - 0.05], [x + 0.05, 2.6, z + 0.05]);
  const g = new THREE.PlaneGeometry(3.6, 1.6); b.geo("aw", g, [0, 2.75, 0], [-Math.PI / 2 + 0.25, 0, 0]); b.geo("val", new THREE.PlaneGeometry(3.6, 0.3), [0, 2.4, 0.78]); return b.done(true); };
/** the balance scale: post + beam (rotate beam.rotation.z) with two hanging pans (kept level) */
export const scale = () => { const g = new THREE.Group(), b = new Build(); b.mat("w", lam("#6a4226")).mat("gold", lam("#d8a83a")).mat("stone", lam("#ffffff", stoneTex()), 0.6);
  b.box("stone", [-0.6, 0, -0.6], [0.6, 0.4, 0.6]); b.geo("w", new THREE.CylinderGeometry(0.1, 0.14, 2.4, 10), [0, 1.6, 0]); b.geo("gold", new THREE.SphereGeometry(0.14, 10, 8), [0, 2.85, 0]); g.add(b.done());
  const beam = new THREE.Group(); beam.position.set(0, 2.75, 0); g.add(beam); const bb = new Build(); bb.mat("w", lam("#6a4226")).mat("gold", lam("#d8a83a"));
  bb.box("w", [-1.5, -0.06, -0.06], [1.5, 0.06, 0.06]); for (const x of [-1.5, 1.5]) bb.geo("gold", new THREE.SphereGeometry(0.09, 8, 6), [x, 0, 0]); beam.add(bb.done());
  const pans: THREE.Group[] = []; for (const x of [-1.5, 1.5]) { const p = new THREE.Group(); p.position.set(x, 0, 0); beam.add(p); const pb = new Build(); pb.mat("gold", lam("#d8a83a")).mat("ch", lam("#8a7a5a"));
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const v = new THREE.Vector3(Math.cos(a) * 0.45, -1.1, Math.sin(a) * 0.45); const len = v.length(); const cg = new THREE.CylinderGeometry(0.012, 0.012, len, 4); const o = new THREE.Object3D(); o.position.copy(v.clone().multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); o.updateMatrix(); cg.applyMatrix4(o.matrix); pb.parts.push({ g: cg, m: "ch" }); }
    pb.geo("gold", new THREE.CylinderGeometry(0.55, 0.42, 0.12, 20), [0, -1.15, 0]); p.add(pb.done(true)); pans.push(p); }
  return { g, beam, pans }; };
/** a miniature canal house for the scale pan */
export const miniHouse = () => { const h = dutchHouse(3, 4.4, 2, "step", null, { litK: 1, d: 3, simple: true }); h.scale.setScalar(0.12); return h; };

// ---------------- tulips ----------------
/** one tulip petal: a cupped, pointed plane (6 make a head) */
const petalGeo = (len = 0.2, wid = 0.12, cup = 0.5) => { const g = new THREE.PlaneGeometry(wid, len, 6, 8); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + len / 2, t = y / len; const tip = t > 0.72 ? 1 - ((t - 0.72) / 0.28) ** 1.6 * 0.88 : 1; const w = (0.32 + 0.68 * Math.sin(Math.min(1, t * 1.02) * Math.PI * 0.92 + 0.08) ** 0.7 * (1 - t * 0.2)) * tip; P.setX(i, x * w * 1.12); P.setY(i, y); P.setZ(i, (x * x) / wid * -cup * 2 + Math.sin(t * Math.PI) * 0.035 - t * t * 0.045); }
  g.computeVertexNormals(); return g; };
/** the hero tulip: stem, two leaves, six petals with a flamed texture; returns parts so the world can wilt it */
export const heroTulip = (base = "#f6f0e4", flame = "#b8001e") => { const g = new THREE.Group(); const stemC = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.01, 0.2, 0), new THREE.Vector3(-0.01, 0.4, 0.01), new THREE.Vector3(0, 0.55, 0)]);
  const stemM = lam("#4a8a3a"); const stem = new THREE.Mesh(new THREE.TubeGeometry(stemC, 16, 0.012, 8), stemM); stem.castShadow = true; g.add(stem);
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.06, 0.12, 0.012, 0.32); sh.quadraticCurveTo(-0.04, 0.12, 0, 0); const lg = new THREE.ShapeGeometry(sh, 8); const P = lg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, (P.getY(i) ** 2) * 0.9);
    lg.computeVertexNormals(); const l = new THREE.Mesh(lg, lam("#3f7a34", undefined, { side: THREE.DoubleSide })); l.rotation.y = s * 1.2; l.rotation.x = -0.2; l.position.y = 0.02; l.castShadow = true; g.add(l); g.add(ink(lg.clone().applyMatrix4(new THREE.Matrix4().compose(l.position, l.quaternion, l.scale)), true, 60)); }
  const head = new THREE.Group(); head.position.set(0, 0.55, 0); g.add(head); const petals: THREE.Mesh[] = []; const rec = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), stemM); rec.scale.y = 0.8; head.add(rec);
  for (let k = 0; k < 6; k++) { const inner = k % 2; const pm = new THREE.MeshLambertMaterial({ map: flameTex(base, flame, k), side: THREE.DoubleSide, emissive: "#3a3430" }); const pg = petalGeo(inner ? 0.18 : 0.2, 0.13, 0.32); const p = new THREE.Mesh(pg, pm); p.add(ink(pg, true, 80));
    const piv = new THREE.Group(); piv.rotation.y = (k / 6) * Math.PI * 2 + (inner ? 0.5 : 0); head.add(piv); p.position.z = inner ? 0.02 : 0.032; p.rotation.x = -0.05; piv.add(p); p.castShadow = true; petals.push(p); }
  return { g, head, petals, stem }; };
/** a field of simple tulips as instanced meshes (rows along x) */
export const tulipField = (x0: number, x1: number, z0: number, z1: number, rows: number, per: number, cols: string[]) => { const g = new THREE.Group(), n = rows * per;
  const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.01, 0.42, 5).translate(0, 0.21, 0), lam("#3f7a34"), n);
  const head = new THREE.InstancedMesh(new THREE.LatheGeometry([new THREE.Vector2(0.0, 0), new THREE.Vector2(0.04, 0.01), new THREE.Vector2(0.055, 0.05), new THREE.Vector2(0.05, 0.1), new THREE.Vector2(0.035, 0.12)], 6).translate(0, 0.42, 0), new THREE.MeshLambertMaterial({ color: "#ffffff" }), n);
  const leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.26, 3).translate(0, 0.13, 0), lam("#3a6e30"), n);
  const o = new THREE.Object3D(), c = new THREE.Color(); let i = 0;
  for (let r = 0; r < rows; r++) { const z = z0 + ((z1 - z0) * r) / (rows - 1); const col = cols[Math.floor(r / 3) % cols.length];
    for (let k = 0; k < per; k++) { const x = x0 + ((x1 - x0) * (k + hh(r * per + k, 1) * 0.6)) / per; const s = 0.85 + hh(r * per + k, 2) * 0.35; o.position.set(x, 0, z + (hh(r * per + k, 3) - 0.5) * 0.15); o.rotation.set((hh(i, 4) - 0.5) * 0.15, hh(i, 5) * 6, (hh(i, 6) - 0.5) * 0.15); o.scale.setScalar(s); o.updateMatrix();
      stem.setMatrixAt(i, o.matrix); head.setMatrixAt(i, o.matrix); leaf.setMatrixAt(i, o.matrix); head.setColorAt(i, c.set(col).offsetHSL(0, 0, (hh(i, 7) - 0.5) * 0.1)); i++; } }
  stem.castShadow = head.castShadow = true; g.add(stem, head, leaf); return g; };
/** a windmill: tapered octagonal tower, cap, a gallery, door, lit window; returns the sail hub to spin */
export const windmill = () => { const g = new THREE.Group(), b = new Build(); b.mat("body", lam("#4a3a3a")).mat("trim", lam("#e8e0d0")).mat("wood", lam("#6a4226")).mat("slate", lam("#ffffff", slateTex()), 0.8).mat("glassL", M("glassL", () => new THREE.MeshBasicMaterial({ color: "#ffc066" })));
  b.geo("body", new THREE.CylinderGeometry(2.2, 3.4, 11, 8), [0, 5.5, 0]); b.geo("slate", new THREE.ConeGeometry(2.6, 3.0, 8), [0, 12.5, 0]); b.box("trim", [-3.6, 4.0, -3.6], [3.6, 4.2, 3.6]);
  b.box("wood", [-0.6, 0, 3.0], [0.6, 2.1, 3.25]); b.box("glassL", [-0.4, 6.5, 2.85], [0.4, 7.5, 2.95]); b.box("trim", [-0.5, 6.4, 2.82], [0.5, 7.6, 2.88]); b.lights.push([0, 7, 3.2]);
  g.add(b.done()); const hub = new THREE.Group(); hub.position.set(0, 11.2, 2.9); g.add(hub); const sb = new Build(); sb.mat("wood", lam("#6a4226")).mat("sail", lam("#e8dcc4"));
  sb.geo("wood", new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8), [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; const o = new THREE.Object3D(); o.rotation.z = a; o.updateMatrix(); const arm = new THREE.BoxGeometry(0.18, 8, 0.1).translate(0, 4, 0.3); arm.applyMatrix4(o.matrix); sb.parts.push({ g: arm, m: "wood" });
    const sail = new THREE.BoxGeometry(1.4, 6.2, 0.04).translate(0.85, 4.6, 0.3); sail.applyMatrix4(o.matrix); sb.parts.push({ g: sail, m: "sail" }); for (let j = 0; j < 6; j++) { const r = new THREE.BoxGeometry(1.5, 0.06, 0.08).translate(0.85, 1.7 + j * 1.15, 0.35); r.applyMatrix4(o.matrix); sb.parts.push({ g: r, m: "wood" }); } }
  hub.add(sb.done(true)); return { g, hub }; };
/** the cutaway soil bed (front face shows bulbs in the ground) + the ditch in front of it */
export const soilCut = () => { const g = new THREE.Group(); const front = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.6), [lam("#3a2414"), lam("#3a2414"), lam("#3a2414"), lam("#3a2414"), new THREE.MeshLambertMaterial({ map: soilCutTex() }), lam("#3a2414")]);
  front.position.set(0, -0.45, -0.8); front.receiveShadow = true; g.add(front); g.add(ink(front.geometry.clone().translate(0, -0.45, -0.8)));
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 2.2), lam("#2e1c12")); floor.position.set(0, -0.95, 1.1); floor.receiveShadow = true; g.add(floor);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 2.2), lam("#3a2414")); w.position.set(s * 1.85, -0.45, 1.1); g.add(w); } return g; };

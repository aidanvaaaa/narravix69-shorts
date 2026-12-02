// Japan dressing for "The Dog Who Waited": Taisho-era Tokyo shopfronts (wooden machiya, noren curtains with kanji,
// red paper lanterns, vertical signboards, tiled roofs), a ramen shop, utility poles with wires, lantern strings,
// a rickshaw, a torii gate + stone lantern, the platform canopy, and a detailed 1920s electric train with a real
// interior (benches, straps, warm ceiling lamps) you can see through the windows and the open doors.
import * as THREE from "three";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";

const JP = "'IPAexMincho', 'IPAMincho', 'IPAPMincho', 'IPAGothic', 'Noto Serif CJK JP', serif";
const mats: Record<string, THREE.Material> = {};
const M = (k: string, f: () => THREE.Material) => (mats[k] ??= f());
const glowM = (k: string, col: string) => M(k, () => new THREE.MeshBasicMaterial({ color: col }));
const texM = (k: string, tex: THREE.Texture, opts: THREE.MeshLambertMaterialParameters = {}) => M(k, () => new THREE.MeshLambertMaterial({ map: tex, ...opts }));

/** vertical kanji signboard */
const kanban = (txt: string, bg: string, fg: string) => ctex("jp_kb_" + txt + bg, 160, 640, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 160, 640); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 140, 620);
  g.fillStyle = fg; g.font = `900 ${Math.min(120, 560 / txt.length)}px ${JP}`; g.textAlign = "center"; g.textBaseline = "middle"; [...txt].forEach((ch, i) => g.fillText(ch, 80, 40 + (560 / txt.length) * (i + 0.5))); });
/** noren curtain: 3 strips with a big character + a small line */
const noren = (big: string, bg: string, fg: string) => ctex("jp_nr_" + big + bg, 512, 300, (g) => { g.clearRect(0, 0, 512, 300); g.fillStyle = bg;
  for (let k = 0; k < 3; k++) { g.fillRect(k * 171 + 4, 0, 163, 300); } g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, 512, 22);
  g.fillStyle = fg; g.font = `900 ${big.length > 2 ? 120 : 170}px ${JP}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(big, 256, 160); });
const lanternTex = (ch: string) => ctex("jp_ln_" + ch, 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#9a1a12"); gr.addColorStop(0.5, "#ff5a3a"); gr.addColorStop(1, "#9a1a12"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(60,0,0,0.35)"; g.lineWidth = 3; for (let y = 20; y < 256; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.fillStyle = "#1c0c08"; g.font = `900 120px ${JP}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 128, 132); });
const lattice = (k: string, bg: string, slat: string, glow: boolean) => ctex("jp_lt_" + k, 256, 256, (g) => { g.fillStyle = glow ? "#ffe2a8" : bg; g.fillRect(0, 0, 256, 256); g.fillStyle = slat;
  for (let x = 0; x < 256; x += 18) g.fillRect(x, 0, 7, 256); if (glow) for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 6); });
const tiles = () => ctex("jp_tiles", 256, 256, (g) => { g.fillStyle = "#3a3e46"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2d34"; for (let x = 0; x < 256; x += 22) g.fillRect(x, 0, 6, 256); g.fillStyle = "rgba(255,255,255,0.08)"; for (let x = 8; x < 256; x += 22) g.fillRect(x, 0, 4, 256); });
const wood = () => ctex("jp_wood", 256, 256, (g, r) => { g.fillStyle = "#4a2e1c"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "20,10,4" : "110,70,40"},${0.1 + r() * 0.2})`; g.fillRect(r() * 256, 0, 1 + r() * 3, 256); } });
const boardTex = (txt: string, bg = "#2a1a10", fg = "#f2d68a") => ctex("jp_bd_" + txt, 640, 160, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 640, 160); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, 620, 140);
  g.fillStyle = fg; g.font = `900 ${Math.min(110, 560 / txt.length)}px ${JP}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 320, 84); });
const poster = (txt: string, bg: string) => ctex("jp_ps_" + txt, 256, 360, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 360); g.fillStyle = "#f6ecd2"; g.fillRect(16, 16, 224, 328);
  g.fillStyle = bg; g.beginPath(); g.arc(128, 150, 70, 0, 7); g.fill(); g.fillStyle = "#1c1c22"; g.font = `900 46px ${JP}`; g.textAlign = "center"; g.fillText(txt, 128, 300); });

export const SHOPS = [
  { name: "ラーメン", nr: "ら", nbg: "#c81e1e", nfg: "#ffffff", kb: "ラーメン", kbg: "#f6f0e2", kfg: "#c81e1e", ln: "麺", board: "中華そば" },
  { name: "寿司", nr: "寿", nbg: "#1e2a4a", nfg: "#ffffff", kb: "すし", kbg: "#1c1c22", kfg: "#ffffff", ln: "寿", board: "寿司処" },
  { name: "茶", nr: "茶", nbg: "#2e5a2e", nfg: "#ffffff", kb: "日本茶", kbg: "#f6f0e2", kfg: "#2e5a2e", ln: "茶", board: "お茶" },
  { name: "酒", nr: "酒", nbg: "#5a1e5a", nfg: "#ffffff", kb: "酒", kbg: "#1c1c22", kfg: "#f2d68a", ln: "酒", board: "居酒屋" },
  { name: "そば", nr: "そば", nbg: "#3a2a1a", nfg: "#f6f0e2", kb: "手打そば", kbg: "#f6f0e2", kfg: "#1c1c22", ln: "蕎", board: "そば処" },
  { name: "薬", nr: "薬", nbg: "#1e4a6a", nfg: "#ffffff", kb: "薬局", kbg: "#c81e1e", kfg: "#ffffff", ln: "薬", board: "薬屋" },
  { name: "食堂", nr: "食", nbg: "#8a5a1e", nfg: "#ffffff", kb: "大衆食堂", kbg: "#f6f0e2", kfg: "#8a1e1e", ln: "食", board: "食堂" },
  { name: "本", nr: "本", nbg: "#2a2a2a", nfg: "#f2d68a", kb: "古本", kbg: "#1c1c22", kfg: "#ffffff", ln: "本", board: "書店" },
];

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p?: [number, number, number]) => { const me = new THREE.Mesh(g, m); if (p) me.position.set(...p); me.castShadow = true; me.receiveShadow = true; return me; };
export type Lanterns = THREE.Mesh[];

/** a two-storey wooden shop, front facing +z (local), centred at x = 0, width w */
export const shop = (i: number, w = 2.4, night = false, lns?: Lanterns) => {
  const s = SHOPS[i % SHOPS.length], g = new THREE.Group();
  const woodM = texM("jp_woodM", wood()), dark = M("jp_dark", () => lam("jp_darkL", () => ({ color: "#2a1c12" }))), tileM = texM("jp_tileM", tiles()), plaster = M("jp_plaster", () => lam("jp_plasterL", () => ({ color: "#e8dcc4" })));
  g.add(mesh(boxGeo(V(-w / 2, 0, -0.6), V(w / 2, 2.6, 0)), woodM));                                   // ground floor block
  g.add(mesh(boxGeo(V(-w / 2 + 0.25, 0, -0.62), V(w / 2 - 0.85, 2.15, 0.01)), glowM("jp_in" + (night ? "n" : "d"), night ? "#ffcf80" : "#a87a4a")));  // open shop interior (warm)
  g.add(mesh(boxGeo(V(w / 2 - 0.8, 0.2, -0.05), V(w / 2 - 0.15, 2.1, 0.02)), texM("jp_lt" + (night ? "g" : "d"), lattice(night ? "g" : "d", "#3a2414", "#24140a", night))));   // lattice panel
  const nr = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.1, 0.75), texM("jp_nr" + s.name, noren(s.nr, s.nbg, s.nfg), { transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  nr.position.set(-0.3, 1.78, 0.05); g.add(nr);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, w * 0.175), texM("jp_bd" + s.name, boardTex(s.board))); bd.position.set(-0.1, 2.35, 0.03); g.add(bd);
  // first roof (tiled, sloping out over the street)
  const r1 = mesh(boxGeo(V(-w / 2 - 0.08, -0.04, 0), V(w / 2 + 0.08, 0.04, 0.85)), tileM); r1.position.set(0, 2.62, -0.05); r1.rotation.x = 0.32; g.add(r1);
  // upper floor: plaster + shoji window, top roof
  g.add(mesh(boxGeo(V(-w / 2, 2.6, -0.9), V(w / 2, 4.3, -0.3)), plaster));
  g.add(mesh(boxGeo(V(-w / 2 + 0.3, 3.0, -0.31), V(w / 2 - 0.3, 3.9, -0.27)), texM("jp_sh" + (night ? "g" : "d"), lattice(night ? "sg" : "sd", night ? "#ffe2a8" : "#efe4cc", "#3a2414", night))));
  const r2 = mesh(boxGeo(V(-w / 2 - 0.15, -0.05, -0.5), V(w / 2 + 0.15, 0.05, 0.6)), tileM); r2.position.set(0, 4.45, -0.55); r2.rotation.x = 0.3; g.add(r2);
  g.add(mesh(boxGeo(V(-w / 2 - 0.1, 4.25, -0.95), V(w / 2 + 0.1, 4.33, -0.25)), dark));
  // vertical signboard on a bracket
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.36), texM("jp_kb" + s.name, kanban(s.kb, s.kbg, s.kfg), { side: THREE.DoubleSide })); kb.position.set(w / 2 - 0.05, 3.25, 0.45); kb.rotation.y = Math.PI / 2; g.add(kb);
  g.add(mesh(boxGeo(V(w / 2 - 0.08, 3.95, -0.3), V(w / 2 - 0.02, 4.0, 0.62)), dark));
  // two red paper lanterns
  for (const lx of [-w / 2 + 0.35, w / 2 - 1.05]) {
    const ln = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12).scale(1, 1.35, 1), night ? M("jp_lnG" + s.ln, () => new THREE.MeshBasicMaterial({ map: lanternTex(s.ln) })) : texM("jp_lnD" + s.ln, lanternTex(s.ln), { emissive: "#401008" }));
    ln.position.set(lx, 2.25, 0.3); ln.rotation.y = 0.0; g.add(ln); lns?.push(ln);
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12), dark, [lx, 2.52, 0.3])); g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12), dark, [lx, 1.98, 0.3]));
  }
  return g;
};
/** a wooden utility pole with a crossbar and insulators */
export const pole = () => { const g = new THREE.Group(), dark = M("jp_pole", () => lam("jp_poleL", () => ({ color: "#3a2a1e" })));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.13, 7, 10), dark, [0, 3.5, 0])); g.add(mesh(boxGeo(V(-0.9, 6.3, -0.06), V(0.9, 6.42, 0.06)), dark)); g.add(mesh(boxGeo(V(-0.6, 5.7, -0.05), V(0.6, 5.8, 0.05)), dark));
  for (const x of [-0.8, -0.4, 0.4, 0.8]) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 8), M("jp_ins", () => lam("jp_insL", () => ({ color: "#e8e8e8" }))), [x, 6.48, 0]));
  return g; };
/** sagging wires between two world points */
export const wire = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.5) => { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push(new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * sag, 0))); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.012, 4); return new THREE.Mesh(geo, M("jp_wire", () => new THREE.MeshBasicMaterial({ color: "#14100c" }))); };
/** a string of small lanterns between two points */
export const lanternString = (a: THREE.Vector3, b: THREE.Vector3, n: number, night: boolean, lns?: Lanterns) => { const g = new THREE.Group(); g.add(wire(a, b, 0.35));
  for (let k = 1; k < n; k++) { const u = k / n, p = new THREE.Vector3().lerpVectors(a, b, u); p.y -= Math.sin(u * Math.PI) * 0.35 + 0.18;
    const ln = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10).scale(1, 1.3, 1), night ? glowM("jp_sl" + (k % 2), k % 2 ? "#ff8a5a" : "#ffd27a") : lam("jp_slD" + (k % 2), () => ({ color: k % 2 ? "#e0402a" : "#f2e2b0", emissive: k % 2 ? "#3a0a04" : "#3a3010" })));
    ln.position.copy(p); g.add(ln); lns?.push(ln); } return g; };
/** a jinrikisha */
export const rickshaw = () => { const g = new THREE.Group(), blk = M("jp_rk", () => lam("jp_rkL", () => ({ color: "#1c1c22" }))), red = M("jp_rkR", () => lam("jp_rkRL", () => ({ color: "#8a1e1e" })));
  for (const z of [-0.45, 0.45]) { const wh = mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 28), blk, [0, 0.58, z]); g.add(wh); for (let k = 0; k < 8; k++) { const sp = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.08, 4), blk, [0, 0.58, z]); sp.rotation.z = (k / 8) * Math.PI; g.add(sp); } }
  g.add(mesh(boxGeo(V(-0.35, 0.75, -0.45), V(0.35, 0.85, 0.45)), red)); g.add(mesh(boxGeo(V(-0.4, 0.85, -0.45), V(-0.3, 1.5, 0.45)), red));
  const hood = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.92, 16, 1, true, 0, Math.PI), blk, [-0.1, 1.45, 0]); hood.rotation.x = Math.PI / 2; hood.rotation.z = Math.PI / 2 + 0.4; g.add(hood);
  for (const z of [-0.38, 0.38]) { const sh = mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 6), blk, [1.05, 0.62, z]); sh.rotation.z = Math.PI / 2 + 0.25; g.add(sh); }
  return g; };
/** a red torii gate */
export const torii = () => { const g = new THREE.Group(), red = M("jp_tr", () => lam("jp_trL", () => ({ color: "#c8341e" }))), blk = M("jp_trB", () => lam("jp_trBL", () => ({ color: "#1c1c22" })));
  for (const x of [-1.3, 1.3]) { g.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 14), red, [x, 2.1, 0])); g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 14), blk, [x, 0.15, 0])); }
  g.add(mesh(boxGeo(V(-1.7, 3.35, -0.12), V(1.7, 3.6, 0.12)), red)); const top = mesh(boxGeo(V(-2.1, 0, -0.18), V(2.1, 0.28, 0.18)), blk); top.position.y = 4.15; g.add(top);
  g.add(mesh(boxGeo(V(-2.0, 3.85, -0.15), V(2.0, 4.15, 0.15)), red)); return g; };
/** a stone lantern (tōrō) */
export const toro = (night: boolean) => { const g = new THREE.Group(), st = M("jp_st", () => lam("jp_stL", () => ({ color: "#8a8680" })));
  g.add(mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.2, 6), st, [0, 0.1, 0])); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 8), st, [0, 0.5, 0])); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.12, 6), st, [0, 0.86, 0]));
  g.add(mesh(boxGeo(V(-0.2, 0.92, -0.2), V(0.2, 1.22, 0.2)), st)); g.add(mesh(boxGeo(V(-0.12, 0.98, 0.19), V(0.12, 1.16, 0.21)), glowM("jp_toroG" + night, night ? "#ffd27a" : "#2a2420")));
  g.add(mesh(new THREE.ConeGeometry(0.42, 0.3, 6), st, [0, 1.38, 0])); g.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), st, [0, 1.58, 0])); return g; };
/** the platform canopy: wooden posts and a pitched tin roof, a hanging lamp */
export const canopy = (len: number) => { const g = new THREE.Group(), woodM = texM("jp_woodM", wood()), roof = M("jp_roofC", () => lam("jp_roofCL", () => ({ color: "#4a5058" })));
  for (let x = -len / 2; x <= len / 2 + 0.01; x += 3) { g.add(mesh(boxGeo(V(x - 0.08, 0, -0.08), V(x + 0.08, 3.1, 0.08)), woodM)); g.add(mesh(boxGeo(V(x - 0.06, 2.7, -0.08), V(x + 0.06, 2.8, 1.6)), woodM)); }
  const r = mesh(boxGeo(V(-len / 2 - 0.4, 0, -1.0), V(len / 2 + 0.4, 0.06, 1.0)), roof); r.position.set(0, 3.15, 0.6); r.rotation.x = -0.12; g.add(r);
  g.add(mesh(boxGeo(V(-len / 2 - 0.4, 3.0, 1.55), V(len / 2 + 0.4, 3.1, 1.62)), woodM));
  for (const x of [-1.5, 1.5]) { const lp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), glowM("jp_canL", "#ffd690")); lp.position.set(x, 2.55, 0.8); g.add(lp); g.add(mesh(new THREE.ConeGeometry(0.22, 0.12, 12), roof, [x, 2.7, 0.8])); }
  return g; };
export const posterBoard = (txt: string, bg: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.84), texM("jp_ps" + txt, poster(txt, bg))); m.castShadow = false; return m; };

/** a detailed 1920s electric car (10 m), front at local -x on the lead car; hollow with a lit interior and a door opening on +z */
export const trainCar = (lead: boolean) => {
  const g = new THREE.Group(), doors: THREE.Mesh[] = [];
  const paint = M("jp_tP", () => new THREE.MeshPhongMaterial({ color: "#5a2018", specular: "#806050", shininess: 40 })), cream = M("jp_tC", () => new THREE.MeshPhongMaterial({ color: "#e8d8b4", specular: "#555", shininess: 20 }));
  const frame = M("jp_tF", () => lam("jp_tFL", () => ({ color: "#2a1410" }))), roofM = M("jp_tR", () => lam("jp_tRL", () => ({ color: "#3e4046" }))), under = M("jp_tU", () => lam("jp_tUL", () => ({ color: "#18181c" })));
  const glass = M("jp_tG", () => new THREE.MeshPhongMaterial({ color: "#8ab0c8", transparent: true, opacity: 0.22, specular: "#ffffff", shininess: 90, depthWrite: false }));
  const inWall = M("jp_tIW", () => new THREE.MeshLambertMaterial({ color: "#c8a878", emissive: "#3a2810" })), seat = M("jp_tS", () => new THREE.MeshLambertMaterial({ color: "#2e5a3a", emissive: "#0a1a10" }));
  const floorM = M("jp_tFl", () => new THREE.MeshLambertMaterial({ color: "#6a4a2e", emissive: "#1a1008" })), lampM = glowM("jp_tLamp", "#fff0c0"), strap = M("jp_tSt", () => lam("jp_tStL", () => ({ color: "#e8e0d0" })));
  const L = 5, Wd = 1.35, y0 = 0.4, yW0 = 1.35, yW1 = 2.15, yT = 2.6, T = 0.06;
  const wins = [-4.2, -3.2, -2.2, 2.2, 3.2, 4.2];
  // +z side: wall with window holes and the door opening (x in [-1, 1])
  const side = (z: number, withDoor: boolean) => {
    const zz0 = z > 0 ? z - T : z, zz1 = z > 0 ? z : z + T;
    if (withDoor) { g.add(mesh(boxGeo(V(-L, y0, zz0), V(-1.0, yW0, zz1)), paint)); g.add(mesh(boxGeo(V(1.0, y0, zz0), V(L, yW0, zz1)), paint)); }
    else g.add(mesh(boxGeo(V(-L, y0, zz0), V(L, yW0, zz1)), paint));                                  // lower panel
    g.add(mesh(boxGeo(V(-L, yW1, zz0), V(L, yT, zz1)), cream));                                        // upper band
    let x = -L; for (const wx of wins) { if (x < wx - 0.36) g.add(mesh(boxGeo(V(x, yW0, zz0), V(wx - 0.36, yW1, zz1)), cream)); x = wx + 0.36; if (withDoor && wx === -2.2) { g.add(mesh(boxGeo(V(x, yW0, zz0), V(-1.0, yW1, zz1)), cream)); x = 1.0; } }
    if (x < L) g.add(mesh(boxGeo(V(x, yW0, zz0), V(L, yW1, zz1)), cream));
    for (const wx of wins) { const gl = new THREE.Mesh(boxGeo(V(wx - 0.36, yW0, (zz0 + zz1) / 2 - 0.005), V(wx + 0.36, yW1, (zz0 + zz1) / 2 + 0.005)), glass); g.add(gl);
      for (const [a, b] of [[yW0 - 0.04, yW0], [yW1, yW1 + 0.04]]) g.add(mesh(boxGeo(V(wx - 0.4, a, z > 0 ? z : z - 0.01), V(wx + 0.4, b, z > 0 ? z + 0.012 : z)), frame)); }
    for (let k = 0; k < 2; k++) g.add(mesh(boxGeo(V(-L, (k ? yW1 : yW0) - 0.015, z > 0 ? z : z - 0.012), V(L, (k ? yW1 : yW0) + 0.015, z > 0 ? z + 0.012 : z)), frame));  // beltlines
    for (let rx = -L + 0.15; rx < L; rx += 0.3) g.add(mesh(new THREE.SphereGeometry(0.012, 4, 3), frame, [rx, y0 + 0.08, z > 0 ? z + 0.006 : z - 0.006]));            // rivets
  };
  side(Wd, true); side(-Wd, false);
  // ends
  for (const sx of [-1, 1]) { const x0 = sx < 0 ? -L : L - T, x1 = sx < 0 ? -L + T : L;
    g.add(mesh(boxGeo(V(x0, y0, -Wd), V(x1, yW0, Wd)), paint)); g.add(mesh(boxGeo(V(x0, yW0, -Wd), V(x1, yT, -0.55)), cream)); g.add(mesh(boxGeo(V(x0, yW0, 0.55), V(x1, yT, Wd)), cream)); g.add(mesh(boxGeo(V(x0, yW1, -0.55), V(x1, yT, 0.55)), cream));
    g.add(new THREE.Mesh(boxGeo(V(x0, yW0, -0.55), V(x1, yW1, 0.55)), glass)); }
  // roof (curved) with ventilators
  g.add(mesh(boxGeo(V(-L - 0.08, yT, -Wd - 0.08), V(L + 0.08, yT + 0.08, Wd + 0.08)), roofM));                      // roof with eaves
  g.add(mesh(boxGeo(V(-L + 0.4, yT + 0.08, -0.75), V(L - 0.4, yT + 0.32, 0.75)), roofM));                               // clerestory
  for (let x = -L + 0.8; x < L - 0.6; x += 0.9) for (const z of [-0.76, 0.76]) g.add(mesh(boxGeo(V(x - 0.22, yT + 0.12, z - 0.005), V(x + 0.22, yT + 0.28, z + 0.005)), glowM("jp_clw", "#e8c890")));
  for (let k = -3; k <= 3; k++) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 10), roofM, [k * 1.3, yT + 0.39, 0]));
  // interior: floor, walls, benches, straps, lamps
  g.add(mesh(boxGeo(V(-L + T, y0 - 0.02, -Wd + T), V(L - T, y0, Wd - T)), floorM));
  g.add(mesh(boxGeo(V(-L + T, y0, -Wd + T), V(L - T, yT, -Wd + T + 0.01)), inWall)); g.add(mesh(boxGeo(V(-L + T, yT - 0.02, -Wd), V(L - T, yT, Wd)), inWall));
  for (const zs of [-1, 1]) for (const [a, b] of [[-L + 0.3, -1.2], [1.2, L - 0.3]]) { const z0 = zs < 0 ? -Wd + T : Wd - T - 0.42, z1 = zs < 0 ? -Wd + T + 0.42 : Wd - T;
    g.add(mesh(boxGeo(V(a, y0, z0), V(b, y0 + 0.42, z1)), seat)); g.add(mesh(boxGeo(V(a, y0 + 0.42, zs < 0 ? z0 : z1 - 0.08), V(b, y0 + 0.8, zs < 0 ? z0 + 0.08 : z1)), seat)); }
  for (let x = -L + 0.6; x < L - 0.4; x += 0.45) for (const z of [-0.5, 0.5]) { const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), strap); s2.position.set(x, yT - 0.42, z); g.add(s2); g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 4), strap, [x, yT - 0.2, z])); }
  for (let x = -L + 1; x < L; x += 2) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampM).translateX(x).translateY(yT - 0.1));
  for (const x of [-L + 0.3, L - 0.3]) g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, yT - y0, 6), strap, [x, (yT + y0) / 2, 0.5]));
  // sliding doors (two leaves) in the opening
  for (const sx of [-1, 1]) { const d = mesh(boxGeo(V(-0.5, y0, Wd), V(0.5, yW1, Wd + 0.05)), paint); d.position.x = sx * 0.5; d.add(new THREE.Mesh(boxGeo(V(-0.3, yW0 + 0.1, Wd + 0.01), V(0.3, yW1, Wd + 0.06)), glass)); g.add(d); doors.push(d); }
  g.add(mesh(boxGeo(V(-1.05, y0 - 0.06, Wd), V(1.05, y0, Wd + 0.2)), frame));     // step
  // underframe: bogies, wheels, equipment boxes
  g.add(mesh(boxGeo(V(-L + 0.2, 0.28, -1.15), V(L - 0.2, y0, 1.15)), under));
  for (const bx of [-3.4, 3.4]) { g.add(mesh(boxGeo(V(bx - 1.0, 0.12, -1.0), V(bx + 1.0, 0.3, 1.0)), under));
    for (const wx of [-0.6, 0.6]) for (const z of [-0.78, 0.78]) { const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18), under, [bx + wx, 0.42, z]); w.rotation.x = Math.PI / 2; g.add(w); } }
  for (const ex of [-1.2, 0.2, 1.4]) g.add(mesh(boxGeo(V(ex - 0.4, 0.15, -0.6), V(ex + 0.4, 0.3, 0.6)), under));
  if (lead) { // cab front at -x: headlight, destination board, pantograph
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), glowM("jp_hl", "#fff6d8")); hl.rotation.z = Math.PI / 2; hl.position.set(-L - 0.04, yT + 0.05, 0); g.add(hl);
    const db = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), texM("jp_dest", boardTex("渋谷", "#f6f0e2", "#1c1c22"))); db.rotation.y = -Math.PI / 2; db.position.set(-L - 0.01, yW1 + 0.2, 0); g.add(db);
    const pg = new THREE.Group(); pg.position.set(-2.6, yT + 0.3, 0); g.add(pg);
    for (const [a, b] of [[[-0.6, 0, -0.5], [0, 0.9, 0]], [[0.6, 0, -0.5], [0, 0.9, 0]], [[-0.6, 0, 0.5], [0, 0.9, 0]], [[0.6, 0, 0.5], [0, 0.9, 0]]] as [number[], number[]][]) {
      const A2 = new THREE.Vector3(...a), B2 = new THREE.Vector3(...b), d = B2.clone().sub(A2), m = mesh(new THREE.CylinderGeometry(0.02, 0.02, d.length(), 6), frame); m.position.copy(A2.clone().add(B2).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); pg.add(m); }
    pg.add(mesh(boxGeo(V(-0.06, 0.88, -0.7), V(0.06, 0.94, 0.7)), frame));
  }
  return { g, doors };
};

// High-detail painted textures for "The Lamp Returner" (v3): store floor, parking lot, sidewalk, brick, awning,
// storefront window posters, TV screens. All procedural canvas paintings, cached by key.
import { ctex } from "../bridge/paint";

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};

/** glossy store floor: big 60 cm cream tiles (4x4 per 2.4 m repeat), terrazzo speckle, grout, scuffs, ceiling-light sheen */
export const storeFloorTex = () => ctex("lp3_floor", 1024, 1024, (g, r) => {
  const T = 256;
  const base = ["#efe7d8", "#ebe2d1", "#f2ebde", "#e8dfcc"];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * T, y = j * T;
    g.fillStyle = base[(i * 3 + j * 5 + Math.floor(r() * 2)) % 4]; g.fillRect(x, y, T, T);
    // soft mottling
    for (let k = 0; k < 6; k++) { const gr = g.createRadialGradient(x + r() * T, y + r() * T, 0, x + r() * T, y + r() * T, 60 + r() * 90);
      gr.addColorStop(0, `rgba(120,100,70,${0.03 + r() * 0.03})`); gr.addColorStop(1, "rgba(120,100,70,0)"); g.fillStyle = gr; g.fillRect(x, y, T, T); }
    // terrazzo chips
    for (let k = 0; k < 140; k++) { const c = ["#b9ab93", "#8f8270", "#d9cdb6", "#a8b4b8", "#c7a98a", "#7f8c8d"][Math.floor(r() * 6)];
      g.fillStyle = c; g.globalAlpha = 0.35 + r() * 0.4; g.beginPath(); g.ellipse(x + 6 + r() * (T - 12), y + 6 + r() * (T - 12), 1 + r() * 3.2, 1 + r() * 2.4, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // bevel: light top-left, dark bottom-right edge
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 3, y + 3, T - 6, 3); g.fillRect(x + 3, y + 3, 3, T - 6);
    g.fillStyle = "rgba(0,0,0,0.07)"; g.fillRect(x + 3, y + T - 6, T - 6, 3); g.fillRect(x + T - 6, y + 3, 3, T - 6);
  }
  // grout
  g.fillStyle = "#b8ad9a"; for (let k = 0; k <= 4; k++) { g.fillRect(k * T - 2, 0, 4, 1024); g.fillRect(0, k * T - 2, 1024, 4); }
  // ceiling-light sheen: soft bright streaks (fake reflections), wrap-safe
  for (let k = 0; k < 5; k++) { const cx = r() * 1024, cy = r() * 1024;
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
      const gr = g.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, 150);
      gr.addColorStop(0, "rgba(255,255,255,0.32)"); gr.addColorStop(0.5, "rgba(255,255,255,0.1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(cx + ox - 150, cy + oy - 150, 300, 300); } }
  // scuffs (shoe marks, cart wheels)
  g.lineCap = "round";
  for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(40,30,25,${0.07 + r() * 0.12})`; g.lineWidth = 1 + r() * 3;
    const x = r() * 1024, y = r() * 1024, a = r() * 6.28, l = 12 + r() * 50; g.beginPath(); g.arc(x, y, l, a, a + 0.4 + r() * 0.8); g.stroke(); }
  for (let k = 0; k < 3; k++) { g.strokeStyle = "rgba(40,30,25,0.06)"; g.lineWidth = 6; const y = r() * 1024; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 40, 700, y - 40, 1024, y); g.stroke(); }
});

/** parking-lot asphalt: dark, grainy, cracks, oil stains, patches (lines are separate decals) */
export const lotAsphaltTex = () => ctex("lp3_asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#3b3e45"; g.fillRect(0, 0, 1024, 1024);
  // patches of newer/older asphalt
  for (let k = 0; k < 5; k++) { g.fillStyle = r() > 0.5 ? "rgba(20,20,24,0.25)" : "rgba(120,120,125,0.12)"; const w = 120 + r() * 260, h = 80 + r() * 200; g.fillRect(r() * 1024, r() * 1024, w, h); }
  // grain: several sizes
  for (let k = 0; k < 9000; k++) { const v = r(); g.fillStyle = v > 0.55 ? `rgba(255,255,255,${0.04 + r() * 0.1})` : `rgba(0,0,0,${0.08 + r() * 0.15})`; const s = r() < 0.9 ? 2 : 4; g.fillRect(r() * 1024, r() * 1024, s, s); }
  // oil stains
  for (let k = 0; k < 9; k++) { const x = r() * 1024, y = r() * 1024, rr = 30 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, "rgba(10,10,14,0.45)"); gr.addColorStop(0.7, "rgba(10,10,14,0.18)"); gr.addColorStop(1, "rgba(10,10,14,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  // cracks (with a light edge)
  for (let k = 0; k < 14; k++) { let x = r() * 1024, y = r() * 1024; const pts: [number, number][] = [[x, y]];
    for (let s = 0; s < 8 + r() * 10; s++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; pts.push([x, y]); }
    for (const [col, w, o] of [["rgba(255,255,255,0.08)", 4, 1.5], ["rgba(8,8,10,0.75)", 2, 0]] as [string, number, number][]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px + o, py + o) : g.moveTo(px + o, py + o))); g.stroke(); } }
  // gum spots + leaves
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(30,30,32,${0.4 + r() * 0.3})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 10; k++) { g.fillStyle = ["#b5762e", "#8f5a24", "#c99a3a"][k % 3]; g.save(); g.translate(r() * 1024, r() * 1024); g.rotate(r() * 6); g.beginPath(); g.ellipse(0, 0, 9, 4, 0, 0, 7); g.fill(); g.restore(); }
});

/** concrete sidewalk slabs (one 1.5 m slab per repeat) */
export const sidewalkTex = () => ctex("lp3_side", 512, 512, (g, r) => {
  g.fillStyle = "#c9c4ba"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2500; k++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.12})` : `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let k = 0; k < 4; k++) { const x = r() * 512, y = r() * 512, rr = 30 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(90,80,70,0.12)"); gr.addColorStop(1, "rgba(90,80,70,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.fillStyle = "#9d978c"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 6, 512, 2); g.fillRect(6, 0, 2, 512);
  g.strokeStyle = "rgba(60,55,50,0.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(100, 140); g.lineTo(160, 210); g.lineTo(150, 300); g.stroke();
});

/** warm red brick, mortar lines (one 1.6 m x 1.6 m repeat) */
export const brickTex = () => ctex("lp3_brick", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9cbb4"; g.fillRect(0, 0, 1024, 1024);
  const bw = 128, bh = 48;
  const cols = ["#b5543c", "#a84a35", "#c0603f", "#9c4632", "#b85a44", "#c46b4a"];
  for (let row = 0; row < 1024 / bh + 1; row++) for (let i = -1; i < 1024 / bw + 1; i++) {
    const x = i * bw + (row % 2) * (bw / 2), y = row * bh;
    const c = cols[Math.floor(r() * cols.length)];
    g.fillStyle = c; g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
    g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(x + 4, y + 4, bw - 8, 4);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x + 4, y + bh - 8, bw - 8, 4);
    for (let k = 0; k < 10; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(x + 8 + r() * (bw - 20), y + 8 + r() * (bh - 20), 3, 3); }
  }
});

/** red/white awning stripes with a scalloped valance edge (alpha) */
export const awningTex = () => ctex("lp3_awning", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#fbf6ec" : "#d23a30"; g.fillRect(k * 64, 0, 64, 200);
    g.beginPath(); g.arc(k * 64 + 32, 200, 32, 0, Math.PI); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 200);
});

/** storefront window: glass reflection streaks + taped posters, mostly transparent */
export const windowPostersTex = () => ctex("lp3_winpost", 1024, 320, (g, r) => {
  g.clearRect(0, 0, 1024, 320);
  // reflection streaks
  for (let k = 0; k < 7; k++) { g.save(); g.translate(60 + k * 150, 0); g.rotate(0.35); const gr = g.createLinearGradient(0, 0, 60, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${0.12 + r() * 0.12})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, -100, 30 + r() * 40, 600); g.restore(); }
  const poster = (x: number, y: number, w: number, h: number, bg: string, fg: string, lines: [string, number][], rot: number) => {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; const tot = lines.reduce((a, l) => a + l[1] * 1.1, 0); let yy = -tot / 2;
    for (const [s, sz] of lines) { g.font = `900 ${sz}px Arial Black, Arial`; g.fillText(s, 0, yy + sz * 0.55); yy += sz * 1.1; }
    g.fillStyle = "rgba(255,255,230,0.7)"; g.fillRect(-20, -h / 2 - 8, 40, 16); g.restore();
  };
  poster(40, 40, 230, 240, "#f2c230", "#c8322e", [["LAMPS", 54], ["50%", 70], ["OFF", 50]], -0.04);
  poster(330, 70, 200, 170, "#ffffff", "#1c1c22", [["NOW", 40], ["HIRING", 40], ["ask Dana", 26]], 0.05);
  poster(600, 30, 180, 250, "#c8322e", "#ffffff", [["NO", 56], ["RECEIPT?", 34], ["NO", 56], ["PROBLEM", 30]], -0.03);
  poster(830, 60, 160, 200, "#3fae6a", "#ffffff", [["OPEN", 44], ["7 DAYS", 32]], 0.06);
});

/** TV screens in electronics: a big green alien face (Jerry's theory) */
export const alienTvTex = (k: number) => ctex("lp3_tv" + k, 320, 200, (g) => {
  const bgs = ["#14213d", "#1b2a1b", "#2a1436"]; g.fillStyle = bgs[k % 3]; g.fillRect(0, 0, 320, 200);
  for (let y = 0; y < 200; y += 4) { g.fillStyle = "rgba(255,255,255,0.04)"; g.fillRect(0, y, 320, 2); }
  g.fillStyle = "#7be05a"; g.beginPath(); g.ellipse(160, 92, 62, 74, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(108, 120); g.quadraticCurveTo(160, 210, 212, 120); g.fill();
  g.fillStyle = "#0b0b0e"; for (const s of [-1, 1]) { g.save(); g.translate(160 + s * 30, 92); g.rotate(s * 0.5); g.beginPath(); g.ellipse(0, 0, 26, 14, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = "#ffffff"; g.font = "900 26px Arial Black, Arial"; g.textAlign = "center"; g.fillText(["THEY'RE HERE", "TRUTH IS OUT", "ALIEN WEEK"][k % 3], 160, 190);
});

export { shade };

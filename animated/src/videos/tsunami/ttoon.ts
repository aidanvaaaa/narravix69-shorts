// Tsunami cast: outfits, carried props drawn into the cards (TV, boxes, surfboard), fish, scream bubbles, signs.
import { Pen, Outfit, INK, SKIN, mix } from "../bridge/toon";
import { ctex } from "../bridge/paint";

const SKINS = ["#f5c9a0", "#e8bf9c", "#d6a47e", "#c99067", "#a8714c", "#8a5a3c", "#ecd0b6"];
const TOPS = ["#e2453c", "#3b7dd8", "#f2c230", "#3fae6a", "#e87ab0", "#7b5ac9", "#f08a2c", "#2fb5b0", "#ffffff", "#4a4f5a", "#d9a441", "#5a8fc2"];
const BOTTOMS = ["#3b5b9a", "#2b2f3a", "#6b4a2e", "#c9b27a", "#3d4440", "#7a8aa0", "#e2d9c4"];
const HAIRS = ["#1c1410", "#3a2a20", "#7a4a22", "#c9b27a", "#2a2a2a", "#9a3a1e", "#d9d0c0"];
const h = (i: number, s: number) => { const v = Math.sin(i * 91.7 + s * 37.3) * 43758.5453; return v - Math.floor(v); };
const pick = <T,>(a: T[], i: number, s: number) => a[Math.floor(h(i, s) * a.length)];

/** a varied crowd of city & beach people */
export const crowdOutfit = (i: number): Outfit => {
  const k = h(i, 1);
  const base: Outfit = { jacket: pick(TOPS, i, 2), pants: pick(BOTTOMS, i, 3), boots: pick(["#3a2a20", "#f4f1ea", "#2b2b33", "#c0353a"], i, 4), skin: pick(SKINS, i, 5),
    hat: "hair", hair: pick(HAIRS, i, 6), buttons: undefined, build: h(i, 7) < 0.25 ? "stout" : h(i, 7) > 0.92 ? "kid" : "adult" };
  if (k < 0.18) return { ...base, hat: "cap", cap: pick(TOPS, i, 8) };
  if (k < 0.3) return { ...base, hat: "bonnet", dress: pick(TOPS, i, 9) };
  if (k < 0.36) return { ...base, jacket: "#2b2f3a", pants: "#2b2f3a", hat: "hair", buttons: "#c9ccd2", belt: "#1b1b1f" }; // business suit
  if (k < 0.42) return { ...base, hat: null };
  if (k < 0.47) return { ...base, moustache: pick(HAIRS, i, 10) };
  return base;
};
export const TV_MAN: Outfit = { jacket: "#5a5f6e", pants: "#2b2f3a", boots: "#f4f1ea", hat: "cap", cap: "#1c1c22", skin: "#e8bf9c", buttons: undefined };
export const GRANDMA: Outfit = { jacket: "#b58fd0", pants: "#7a5a9a", boots: "#f4f1ea", hat: "bonnet", dress: "#b58fd0", skin: "#f5c9a0", hair: "#e6e2da", build: "stout" };
export const SURFER: Outfit = { jacket: "#1f2430", pants: "#1f2430", boots: SKIN, hat: "hair", hair: "#e8c56a", skin: "#d6a47e" };
export const LIFEGUARD: Outfit = { jacket: "#e2453c", pants: "#e2453c", boots: SKIN, hat: "cap", cap: "#f2c230", skin: "#c99067" };

/** flat-screen TV held in front of the body (side card faces screen-right; front card centred) */
export const drawTV = (p: Pen, side: boolean, up = false) => {
  const x0 = side ? 330 : up ? 180 : 165, y0 = up ? 8 : 470, w = side ? 230 : up ? 240 : 270, hh = side ? 150 : up ? 140 : 165;
  p.ol = 10;
  p.poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + hh], [x0, y0 + hh]], "#2a2c33");
  p.poly([[x0 + 12, y0 + 12], [x0 + w - 12, y0 + 12], [x0 + w - 12, y0 + hh - 12], [x0 + 12, y0 + hh - 12]], "#3c5a7a", 0);
  p.poly([[x0 + 22, y0 + 18], [x0 + 70, y0 + 18], [x0 + 30, y0 + hh - 20], [x0 + 18, y0 + hh - 20]], "rgba(255,255,255,0.25)", 0);
  p.ol = 12;
};
export const drawBox = (p: Pen, side: boolean) => {
  const x0 = side ? 340 : 190, y0 = 500, w = side ? 170 : 220, hh = 140;
  p.ol = 9;
  p.poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + hh], [x0, y0 + hh]], "#c8995a");
  p.stroke([[x0 + w / 2, y0], [x0 + w / 2, y0 + hh]], 6, "#8a6234");
  p.ol = 12;
};
export const drawBoard = (p: Pen) => { // surfboard held upright beside the surfer
  p.ol = 10; p.ell(470, 560, 55, 330, "#f2c230"); p.stroke([[470, 240], [470, 880]], 8, "#e2453c"); p.ol = 12;
};

/** a fish flopping on the sand (canvas 400 x 200): bend -1..1 */
export const drawFish = (p: Pen, bend: number, col = "#8fb4c8") => {
  p.ol = 8;
  const b = bend * 30;
  p.poly([[60, 100 + b], [120, 60], [260, 58], [320, 100], [260, 142], [120, 140]], col);
  p.poly([[60, 100 + b], [10, 60 + b * 1.6], [20, 100 + b], [10, 140 + b * 1.6]], mix(col, INK, 0.25));
  p.ell(280, 92, 10, 10, "#fff6e0", 4); p.dot(282, 92, 5);
  p.stroke([[200, 70], [190, 130]], 4, mix(col, INK, 0.3));
  p.ol = 12;
};

/** comic scream / shout bubble text (512 x 256) */
export const drawShout = (p: Pen, txt: string, col = "#ffe066", rot = -0.08) => {
  const g = p.g; g.save(); g.translate(256, 135); g.rotate(rot);
  g.font = "900 104px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
};
/** speech bubble with dark text (512 x 256) */
export const drawSpeech = (p: Pen, txt: string) => {
  const g = p.g;
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(256, 110, 236, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(170, 185); g.lineTo(140, 250); g.lineTo(225, 195); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = "900 54px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 112);
};

/** shop sign boards */
export const shopSign = (txt: string, bg: string, fg: string) => ctex("ts_sign_" + txt, 512, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = fg; g.font = "900 72px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 68);
});
export const warnSign = () => ctex("ts_warn", 512, 384, (g) => {
  g.fillStyle = "#1d5fb3"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.strokeRect(12, 12, 488, 360);
  g.fillStyle = "#ffffff"; g.font = "900 58px Arial Black, Arial"; g.textAlign = "center"; g.fillText("TSUNAMI", 256, 90); g.fillText("HAZARD ZONE", 256, 160);
  g.beginPath(); g.moveTo(90, 330); g.quadraticCurveTo(170, 180, 300, 230); g.quadraticCurveTo(230, 250, 250, 330); g.closePath(); g.fill();
  g.fillStyle = "#1d5fb3"; g.beginPath(); g.arc(240, 255, 26, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 40px Arial Black, Arial"; g.fillText("RUN →", 400, 300);
});

// ---------- sea life stranded on land (all 400 x 400 unless noted) ----------
/** fish on its side, flopping (bend -1..1) and gasping (mouth open/closed), 400 x 200 */
export const drawFishGasp = (p: Pen, bend: number, open: boolean, col = "#8fb4c8") => {
  drawFish(p, bend, col);
  p.ol = 6;
  if (open) { p.ell(322, 104, 14, 16, "#3a1a22"); p.ell(345, 70, 9, 9, "rgba(200,230,255,0.85)", 3); p.ell(362, 44, 6, 6, "rgba(200,230,255,0.7)", 3); }
  else p.stroke([[310, 104], [326, 100]], 5);
  p.ell(286, 70, 6, 10, "#bfe6ff", 3); // sweat drop
  p.ol = 12;
};
export const drawShell = (p: Pen, kind: number) => {
  p.ol = 9;
  const cols = ["#f2d4c4", "#f4e6c8", "#e8b9a8", "#f7efe2", "#d9c2e8"], c = cols[kind % cols.length];
  if (kind % 3 === 0) { // scallop
    p.poly([[200, 320], [70, 170], [110, 110], [200, 80], [290, 110], [330, 170]], c);
    for (let i = -3; i <= 3; i++) p.stroke([[200, 312], [200 + i * 38, 100 + Math.abs(i) * 12]], 5, mix(c, INK, 0.35));
    p.poly([[170, 320], [230, 320], [215, 350], [185, 350]], c);
  } else if (kind % 3 === 1) { // conch spiral
    p.ell(200, 220, 120, 90, c, undefined, 0, 360, -23); p.poly([[290, 170], [360, 120], [320, 200]], c);
    p.arc(190, 225, 70, 50, 0, 300, 6, mix(c, INK, 0.4)); p.arc(185, 228, 34, 24, 0, 300, 6, mix(c, INK, 0.4));
  } else { // starfish
    const pts: [number, number][] = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r2 = k % 2 ? 60 : 160; pts.push([200 + Math.cos(a) * r2, 210 + Math.sin(a) * r2]); }
    p.poly(pts, "#f08a2c"); for (let k = 0; k < 14; k++) p.dot(200 + Math.cos(k) * (40 + k * 6), 210 + Math.sin(k) * (40 + k * 6), 6, "#ffd09a");
  }
  p.ol = 12;
};
export const drawCrab = (p: Pen, ph: number) => {
  p.ol = 9; const c = "#e2453c", lift = Math.sin(ph * Math.PI * 2) * 18;
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.stroke([[200 + s * 70, 250 + k * 18], [200 + s * (130 + k * 14), 300 + k * 18 + (k % 2 ? lift : -lift) * 0.4]], 10, c);
  p.ell(200, 240, 110, 70, c);
  for (const s of [-1, 1]) { p.stroke([[200 + s * 90, 220], [200 + s * 130, 150 - lift * s]], 12, c); p.ell(200 + s * 140, 125 - lift * s, 38, 30, c); p.poly([[200 + s * 150, 110 - lift * s], [200 + s * 185, 85 - lift * s], [200 + s * 170, 125 - lift * s]], "#ffffff", 0); }
  for (const s of [-1, 1]) { p.stroke([[200 + s * 28, 200], [200 + s * 32, 160]], 6); p.ell(200 + s * 32, 150, 16, 16, "#ffffff", 5); p.dot(200 + s * 32, 152, 7); }
  p.arc(200, 255, 30, 16, 200, 340, 6);
  p.ol = 12;
};
export const drawWeed = (p: Pen, k: number) => {
  p.ol = 7; const cols = ["#3f7a3a", "#5a8a2e", "#2e6a52", "#6a7a2a"];
  for (let s = 0; s < 5; s++) { const c = cols[(k + s) % 4], x0 = 120 + s * 40; const pts: [number, number][] = [];
    for (let j = 0; j <= 8; j++) pts.push([x0 + Math.sin(j * 0.9 + s + k) * 30, 390 - j * (36 + s * 4)]);
    for (let j = 8; j >= 0; j--) pts.push([pts[j][0] + 22, pts[j][1] + 8]);
    p.poly(pts, c); }
  p.ol = 12;
};
/** a sea otter standing on its hind legs, holding a shell; `float` = on its back in the water */
export const drawOtter = (p: Pen, float = false, ph = 0) => {
  const g = p.g; p.ol = 10; const c = "#7a5236", lt = "#c9a27a";
  if (float) { g.save(); g.translate(200, 230); g.rotate(-Math.PI / 2 + Math.sin(ph * 6.28) * 0.08); g.translate(-200, -230); }
  p.ell(200, 270, 95, 120, c); p.ell(200, 290, 62, 85, lt, 0);
  p.ell(200, 135, 78, 66, c); p.ell(200, 150, 52, 38, lt, 0);
  for (const s of [-1, 1]) { p.ell(200 + s * 62, 88, 16, 14, c); p.dot(200 + s * 26, 125, 9); p.ell(200 + s * 22, 121, 4, 4, "#ffffff", 0); }
  p.ell(200, 150, 14, 10, "#2a1a14"); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.stroke([[200 + s * 22, 158 + k * 6], [200 + s * 62, 150 + k * 12]], 3);
  p.arc(200, 168, 14, 8, 20, 160, 4);
  for (const s of [-1, 1]) p.ell(200 + s * 40, 225, 22, 18, c);
  p.poly([[180, 215], [200, 190], [222, 215], [200, 235]], "#f2d4c4", 6);
  for (const s of [-1, 1]) p.ell(200 + s * 45, 385, 30, 16, c);
  if (float) g.restore();
  p.ol = 12;
};
export const drawOctopus = (p: Pen, ph: number) => {
  p.ol = 9; const c = "#c0607a";
  for (let k = 0; k < 6; k++) { const x0 = 110 + k * 36, w = Math.sin(ph * 6.28 + k) * 30; p.stroke([[x0, 240], [x0 - 20 + w, 310], [x0 + 10 - w, 370]], 22, c); }
  p.ell(200, 170, 100, 95, c);
  for (const s of [-1, 1]) { p.ell(200 + s * 36, 180, 22, 24, "#ffffff", 6); p.dot(200 + s * 34, 186, 10); }
  p.ell(200, 228, 14, 12, "#5a1a2a");
  p.ol = 12;
};
/** the big greasy guy: stained tank, crumbs, a bag of chips held at the belly (front card overlay, 600 x 1000) */
export const BIG_GUY: Outfit = { jacket: "#efe9dc", pants: "#4a5a7a", boots: "#3a3a3a", hat: "hair", hair: "#3a2a20", skin: "#f0c4a0", build: "stout", moustache: "#3a2a20", buttons: undefined };
export const drawChips = (p: Pen, munch: number) => {
  p.ol = 7;
  for (const [x, y, rx, ry] of [[250, 520, 26, 18], [340, 590, 20, 15], [290, 660, 30, 20], [365, 500, 14, 10]] as const) p.ell(x, y, rx, ry, "rgba(214,170,70,0.55)", 0);
  for (let k = 0; k < 9; k++) p.dot(230 + ((k * 53) % 150), 540 + ((k * 37) % 140), 6, "#e8b84a");
  p.poly([[225, 560], [375, 560], [365, 700], [235, 700]], "#e2453c", 10);
  p.poly([[225, 560], [375, 560], [370, 575], [230, 575]], "#c0353a", 0);
  p.ell(300, 630, 46, 34, "#f2c230", 0); g2(p, "CHIPS", 300, 632);
  p.ell(300, 552, 60, 14, "#f2c230", 6); p.ell(285 + munch * 30, 520 - munch * 60, 18, 12, "#f2c230", 6);
  p.ol = 12;
};
const g2 = (p: Pen, t: string, x: number, y: number) => { const g = p.g; g.fillStyle = "#c0353a"; g.font = "900 26px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y); };
/** pregnant mum: round belly over the dress (front card overlay) */
export const MUM: Outfit = { jacket: "#e87ab0", pants: "#e87ab0", boots: "#f4f1ea", hat: "hair", hair: "#5a3a22", skin: "#e8bf9c", dress: "#e87ab0", buttons: undefined };
export const drawBelly = (p: Pen) => { p.ol = 10; p.ell(312, 640, 128, 112, "#e87ab0"); p.arc(340, 610, 70, 60, 300, 360, 7, "#f6b3d2"); p.ol = 12; };

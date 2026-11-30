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

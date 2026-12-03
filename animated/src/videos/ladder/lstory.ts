// "He Carved 6,000 Steps For The Woman He Loved" (the Ladder of Love; Ricks Clips format, emotional): shots, places, cameras.
import { SCENES, KW, TOTAL_S } from "./ltime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
import { stepPos } from "./lparts";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const CLIFF: V3 = [0, 0, 0];      // the cliff + staircase (painted sky, karst peaks)
export const VILLAGE: V3 = [80, 0, 0];   // the village (houses, lanterns, terraces)
export const CAVE: V3 = [160, 0, 0];     // their cave home (photo)
export const PEAKS_C: V3 = [80, 0, 0];   // centre of the karst field
export const SP = (i: number): V3 => { const p = stepPos(i); return [CLIFF[0] + p[0], p[1], CLIFF[2] + p[2]]; };
/** the ramp (rough path) height at x along the first flight */
export const rampY = (x: number) => Math.max(0, (x + 9) / 0.3 * 0.2);
export const CARVE_I = 40, LANDING_I = 59;

export type Mood = "day" | "mist" | "dawn" | "night" | "dusk" | "sunset" | "cave" | "spring" | "autumn" | "winter";
/** per shot: [photo ("" = painted sky + karst), column, tint, mood] */
export const SHOT_BD: Record<number, [string, number, string, Mood]> = {
  1: ["", 0, "", "mist"], 2: ["", 0, "", "day"], 3: ["", 0, "", "day"], 4: ["", 0, "", "day"], 5: ["", 0, "", "day"], 6: ["", 0, "", "day"], 7: ["", 0, "", "day"],
  8: ["", 0, "", "night"], 9: ["", 0, "", "dawn"], 10: ["hikers_cave", 0.5, "#e8c8a0", "cave"], 11: ["", 0, "", "mist"], 12: ["", 0, "", "mist"], 13: ["", 0, "", "day"],
  14: ["", 0, "", "day"], 15: ["", 0, "", "spring"], 16: ["", 0, "", "day"], 17: ["", 0, "", "mist"], 18: ["", 0, "", "day"], 19: ["", 0, "", "dusk"], 20: ["", 0, "", "sunset"],
  21: ["", 0, "", "sunset"], 22: ["", 0, "", "sunset"],
};
export const BD_CFG: Record<string, { h: number; r: number }> = { hikers_cave: { h: 1.6, r: 9 } };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const C40 = SP(CARVE_I);
// the loop frame: close on the old man carving; the film ends where it begins
export const LOOP_A: Cam = { pos: add3(C40, [3.1, 1.05, 1.0]), look: add3(C40, [-3.0, 0.25, 0.6]), fov: 50, roll: 0.01 };
const WIDE_H: Cam = { pos: [16, 15, 20], look: [0, 12, -3], fov: 56 };
/** how many steps exist at time t (steps appear as they are carved) */
export const stepsAt = (t: number, id: number) => {
  if (id === 13) return Math.floor(1 + clamp01((t - KW.carving) / (S[13] - KW.carving)) * 2);
  if (id === 14) return Math.floor(3 + Math.pow(clamp01((t - S[13]) / (S[14] - S[13])), 1.3) * 57);
  if (id === 15) return Math.floor(60 + smooth((t - S[14] - 0.1) / (S[15] - S[14] - 0.3)) * 120);
  if (id === 9 || id === 11 || id === 12) return 0;
  return 180;
};
export const carveI = (t: number, id: number) => Math.max(0, stepsAt(t, id) - 1);

const CAMS: Key[][] = [
  // 1 HOOK: close on an old man hammering a step... crane out: thousands of steps zigzag up a misty cliff; she waits above
  [K(S[0], LOOP_A), K(S[0] + 0.02, { pos: add3(C40, [3.6, 1.25, 1.2]), look: add3(C40, [-3.0, 0.25, 0.6]), fov: 52 }, 2.2), K(S[0] + 2.3, WIDE_H, 3.6)],
  // 2 the 1950s: a tiny village in China
  glide(1, cam(VILLAGE, [0.0, 4.2, 13], [0.0, 1.6, -3], 52, 0.0), cam(VILLAGE, [0.0, 3.6, 10.5], [0.0, 1.5, -3], 50, 0.0)),
  // 3 a teenage boy named Liu fell in love
  glide(2, cam(VILLAGE, [0.0, 1.5, 4.6], [0.0, 1.1, -0.5], 48, 0.0), cam(VILLAGE, [0.0, 1.45, 3.8], [0.0, 1.1, -0.5], 46, 0.0)),
  // 4 her name was Xu
  glide(3, cam(VILLAGE, [1.9, 1.45, 2.2], [1.3, 1.3, -0.4], 40, 0.0), cam(VILLAGE, [1.8, 1.42, 1.8], [1.3, 1.3, -0.4], 37, 0.0)),
  // 5 ten years older, a widow, with four kids
  glide(4, cam(VILLAGE, [1.3, 1.3, 3.6], [1.3, 0.9, -0.4], 46, 0.0), cam(VILLAGE, [1.3, 1.28, 3.1], [1.3, 0.9, -0.4], 44, 0.0)),
  // 6 the whole village laughed at them
  glide(5, cam(VILLAGE, [0.0, 1.8, 6.2], [0.0, 1.1, -0.5], 52, 0.0), cam(VILLAGE, [0.0, 1.7, 5.4], [0.0, 1.1, -0.5], 50, 0.0)),
  // 7 "a young man, with an older widow?" ...shameful (gossip; then the couple, heads down)
  glide2(6, cam(VILLAGE, [-1.6, 1.5, 2.8], [-2.6, 1.35, 0.2], 40, 0.0), cam(VILLAGE, [-1.7, 1.48, 2.4], [-2.6, 1.35, 0.2], 38, 0.0), KW.shameful - 0.62,
    cam(VILLAGE, [0.2, 1.45, 2.6], [0.0, 1.2, -0.3], 42, 0.0), cam(VILLAGE, [0.2, 1.42, 2.2], [0.0, 1.2, -0.3], 40, 0.0)),
  // 8 so they ran away, together (night, a lantern)
  glide(7, cam(VILLAGE, [1.0, 1.35, 7.0], [0.0, 1.0, 1.0], 48, 0.0), cam(VILLAGE, [0.9, 1.3, 6.4], [0.0, 1.0, 1.5], 46, 0.0)),
  // 9 up a mountain, where nobody could judge them (dawn mist)
  glide(8, cam(CLIFF, [-0.5, 3.6, 1.6], [-6.5, 2.2, -1.6], 52, 0.0), cam(CLIFF, [-0.9, 3.7, 1.4], [-6.5, 2.4, -1.6], 50, 0.0)),
  // 10 they lived in a cave... just each other
  glide(9, cam(CAVE, [0.8, 1.2, 2.0], [0.0, 0.8, -1.0], 46, 0.0), cam(CAVE, [0.6, 1.15, 1.5], [0.0, 0.8, -1.0], 43, 0.0)),
  // 11 the mountain was so steep... one day Xu slipped and got hurt
  glide(10, cam(CLIFF, [-5.6, 4.6, 1.4], [-2.6, 4.6, -1.6], 48, 0.0), cam(CLIFF, [-5.3, 4.6, 0.9], [-2.6, 4.6, -1.6], 46, 0.0)),
  // 12 so Liu made her a promise
  glide(11, cam(CLIFF, [-1.9, 5.3, -0.2], [-2.9, 5.0, -2.4], 44, 0.0), cam(CLIFF, [-2.05, 5.28, -0.5], [-2.9, 5.0, -2.4], 41, 0.0)),
  // 13 he picked up a chisel and started carving steps into the rock
  glide(12, cam(CLIFF, [-6.9, 1.4, 0.4], [-9.3, 0.6, -2.0], 48, 0.0), cam(CLIFF, [-7.2, 1.3, 0.0], [-9.3, 0.6, -2.0], 45, 0.0)),
  // 14 one step. then another. every single day. (the camera climbs with him)
  [K(S[13], (t) => { const p = SP(carveI(t, 14)); return { pos: add3(p, [2.4, 1.6, 2.6]), look: add3(p, [-1.0, 0.4, 0.8]), fov: 50 }; })],
  // 15 for over 50 years (seasons turn; the staircase climbs the cliff)
  glide(14, cam(CLIFF, [17, 10, 22], [-1.0, 14, -3], 56, 0.0), cam(CLIFF, [18, 12, 23], [-1.0, 17, -3], 56, 0.0)),
  // 16 in 2001, hikers found the old couple... couldn't believe what they saw
  glide(15, cam(CLIFF, [-5.2, 1.6, 4.8], [-8.2, 1.2, -1.6], 46, 0.0), cam(CLIFF, [-5.5, 1.55, 4.2], [-8.2, 1.2, -1.6], 44, 0.0)),
  // 17 6,208 hand-carved steps, all the way down the mountain (from the top, down into the mist)
  glide(16, cam(CLIFF, [14, 41, 10], [-1.0, 20, -3.0], 54, 0.0), cam(CLIFF, [17, 34, 16], [-1.0, 12, -3.0], 56, 0.0)),
  // 18 he wore out more than 20 tools... just so she'd never fall again
  glide2(17, cam(CLIFF, [-10.6, 0.9, 1.6], [-11.0, 0.12, 0.6], 40, 0.0), cam(CLIFF, [-10.7, 0.75, 1.35], [-11.0, 0.12, 0.6], 36, 0.0), KW.never - 0.4,
    { pos: add3(SP(24), [1.2, 1.1, 2.6]), look: add3(SP(22), [0, 0.8, 0]), fov: 46 }, { pos: add3(SP(24), [1.0, 1.05, 2.2]), look: add3(SP(22), [0, 0.8, 0]), fov: 44 }),
  // 19 China named it the greatest love story of the year (dusk, lanterns, fireworks)
  glide(18, cam(VILLAGE, [0.0, 1.7, 6.0], [0.0, 1.6, -0.5], 52, 0.0), cam(VILLAGE, [0.0, 1.65, 5.2], [0.0, 1.7, -0.5], 50, 0.0)),
  // 20 today couples come from all over the country to climb it, holding hands (sunset)
  glide(19, cam(CLIFF, [7.5, 6.5, 5.5], [-3.0, 4.0, -1.0], 50, 0.0), cam(CLIFF, [7.0, 6.6, 5.0], [-3.0, 4.2, -1.0], 48, 0.0)),
  // 21 they call it the Ladder of Love (the gate)
  glide(20, cam(CLIFF, [-10.5, 1.5, 6.2], [-10.5, 2.7, -1.2], 50, 0.0), cam(CLIFF, [-10.5, 1.5, 5.4], [-10.5, 2.8, -1.2], 50, 0.0)),
  // 22 because one man loved one woman so much... (the old couple at sunset; then back into the hook frame)
  [K(S[21], { pos: add3(SP(LANDING_I), [-1.6, 1.2, 2.6]), look: add3(SP(LANDING_I), [0.3, 1.0, 0.3]), fov: 46 }),
    K(S[21] + 0.02, { pos: add3(SP(LANDING_I), [-2.0, 1.4, 3.4]), look: add3(SP(LANDING_I), [0.3, 1.0, 0.3]), fov: 48 }, Math.max(0.6, KW.much - S[21] - 0.2)),
    K(KW.much - 0.15, LOOP_A, Math.max(0.6, TOTAL_S - KW.much + 0.15))],
];
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), keys = CAMS[Math.min(s.id, CAMS.length) - 1];
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k].t) i = k;
  let c = keys[i].c(t);
  if (i > 0 && !keys[i].cut) {
    const k = smooth((t - keys[i].t) / (keys[i].dur ?? 0.8)), p = keys[i - 1].c(t);
    c = { pos: lerp3(p.pos, c.pos, k), look: lerp3(p.look, c.look, k), fov: lerp(p.fov, c.fov, k), roll: lerp(p.roll ?? 0, c.roll ?? 0, k) };
  }
  return c;
};
export const shakeAt = (f: number) => { const t = f / FPS, id = shotAt(f).id; let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  if (id === 11 && t > KW.slipped - 0.05 && t < KW.slipped + 0.4) s += Math.sin(t * 50) * 0.02; return s; };

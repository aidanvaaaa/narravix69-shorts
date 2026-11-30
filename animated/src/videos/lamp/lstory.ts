// "The Lamp Returner": shot plan + camera keys. Fast cutting (a new angle every ~2 s), every shot starts on its
// narration word, every key action lands 2 frames before its word. Positions are in the store (see lworld.ts).
import { SCENES, KW, TOTAL_S } from "./ltime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---- the set ----
export const CASHIER: V3 = [0.1, 0, -0.95];   // behind the counter
export const CUSTOMER: V3 = [0.1, 0, 1.15];   // in front of it
export const LAMP_ON: V3 = [-0.4, 0.95, 0.05]; // where the lamp stands on the counter
export const OUTLET: V3 = [-0.75, 0.42, -0.37];
export const DOOR: V3 = [-2.5, 0, 6];
export const BREAK: V3 = [43, 0, 0];           // the break room (whiteboard on the back wall, z = -3)
/** shot 1: outside in the parking lot, marching toward the doors (stays outside the front wall at z = 6) */
export const lotWalk = (t: number): V3 => lerp3([-1.6, 0, 15.5], [-2.5, 0, 7.4], ease(t, -0.2, 3.3));
/** the man walking in: from the doors to the counter */
export const manWalk = (t: number, t0: number, t1: number): V3 => lerp3([-2.5, 0, 7.5], [CUSTOMER[0] - 0.2, 0, CUSTOMER[2] + 0.4], ease(t, t0, t1));

// ---- cameras ----
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const CAMS: Key[][] = [
  // 1 low angle in the parking lot: the man marches to the store with the lamp
  [K(S[0], (t) => { const m = lotWalk(t); return { pos: [m[0] + 1.3, 0.4, m[2] + 2.4], look: [m[0] - 0.2, 1.4, m[2] - 1.2], fov: 56, roll: -0.08 }; })],
  // 2 top-down on the counter: the lamp + a spike of receipts
  [K(S[1], { pos: [LAMP_ON[0] + 0.05, 2.35, LAMP_ON[2] + 0.12], look: [LAMP_ON[0], 0.95, LAMP_ON[2]], fov: 46, roll: 0.25 })],
  // 3 inside, facing the doors: he walks in (calendar says MONDAY on the pillar)
  [K(S[2], (t) => { const m = manWalk(t, S[2] - 0.3, S[4] + 0.2); return { pos: [-0.6, 1.3, 1.6], look: [m[0], 1.25, m[2]], fov: 50 }; })],
  // 4 over the cashier's shoulder (Kyle's giant head in front): the lamp lands on the counter
  [K(S[3], { pos: [0.75, 1.7, -2.0], look: [-0.1, 1.15, 1.2], fov: 50, roll: 0.03 })],
  // 5 close on the man, deadpan: "It doesn't work."
  [K(S[4], { pos: [0.25, 1.48, 0.12], look: [-0.1, 1.44, 1.55], fov: 40, roll: -0.04 })],
  // 6 insert: the register drawer pops open with cash
  [K(S[5], { pos: [1.15, 1.75, -1.0], look: [1.0, 0.9, -0.45], fov: 44, roll: 0.12 })],
  // 7 Kyle hands the cash over, bored
  [K(S[6], { pos: [-0.2, 1.42, -0.2], look: [0.1, 1.38, -0.95], fov: 42, roll: 0.05 })],
  // 8 Tuesday: high angle over the counter, he buys it back; Kyle's jaw drops
  [K(S[7], { pos: [0.35, 3.0, 2.7], look: [0.05, 0.95, -0.2], fov: 56, roll: -0.1 })],
  // 9 the break room: betting pool on the whiteboard
  [K(S[8], { pos: [BREAK[0] + 0.4, 1.55, BREAK[2] + 2.6], look: [BREAK[0] - 0.1, 1.35, BREAK[2] - 2.6], fov: 74 })],
  // 10 Kyle: "he's crazy"
  [K(S[9], { pos: [BREAK[0] - 0.95, 1.45, BREAK[2] + 0.75], look: [BREAK[0] - 1.35, 1.45, BREAK[2] - 0.6], fov: 40, roll: 0.06 })],
  // 11 Brenda: hearts
  [K(S[10], { pos: [BREAK[0] + 1.1, 1.45, BREAK[2] + 0.7], look: [BREAK[0] + 1.35, 1.45, BREAK[2] - 0.6], fov: 40, roll: -0.06 })],
  // 12 the manager peeks from behind a shelf end, sweating
  [K(S[11], { pos: [-2.2, 1.5, -0.4], look: [-3.2, 1.45, -3.05], fov: 40, roll: 0.1 })],
  // 13 WEEK 47: very low angle at the doors, he walks in backlit
  [K(S[12], (t) => { const m = manWalk(t, S[12] - 1.6, S[13] + 1.0); return { pos: [m[0] + 0.5, 0.35, m[2] - 3.4], look: [m[0], 1.5, m[2]], fov: 58, roll: 0.14 }; })],
  // 14 Dana, close (Kyle and Brenda behind her)
  [K(S[13], { pos: [0.15, 1.47, 0.1], look: [0.1, 1.42, -0.95], fov: 42 }), K(S[13] + 0.1, { pos: [0.14, 1.46, -0.05], look: [0.1, 1.43, -0.95], fov: 40 }, 1.6)],
  // 15 insert: the plug goes into the outlet
  [K(S[14], { pos: [OUTLET[0] + 0.25, 0.5, OUTLET[2] - 0.45], look: [OUTLET[0], 0.42, OUTLET[2]], fov: 38, roll: -0.1 })],
  // 16 nothing: the dark lamp in front, Dana and the man behind
  [K(S[15], { pos: [-1.7, 1.55, 1.7], look: [-0.15, 1.2, -0.55], fov: 46 })],
  // 17 top-down into the lamp: shade off, no bulb
  [K(S[16], { pos: [LAMP_ON[0], 2.05, LAMP_ON[2] + 0.05], look: [LAMP_ON[0], 1.2, LAMP_ON[2]], fov: 40, roll: 0.3 })],
  // 18 the stare-down: profile across the counter, dutch tilt
  [K(S[17], { pos: [2.6, 1.45, 0.1], look: [0.05, 1.42, 0.1], fov: 60, roll: 0.16 }), K(S[17] + 0.1, { pos: [2.3, 1.45, 0.1], look: [0.05, 1.42, 0.1], fov: 56, roll: 0.18 }, 1.8)],
  // 19 Dana, extreme close: "Sir. This lamp has never worked."
  [K(S[18], { pos: [0.1, 1.47, -0.05], look: [0.1, 1.42, -0.95], fov: 42 })],
  // 20 the whole store goes silent: high wide shot
  [K(S[19], { pos: [4.5, 3.6, 4.5], look: [-0.2, 0.9, -0.6], fov: 50 })],
  // 21 the man smiles, close
  [K(S[20], { pos: [0.15, 1.46, 0.35], look: [-0.1, 1.44, 1.55], fov: 38 })],
  // 22 insert: OWNER name tag held up, sparkle
  [K(S[21], { pos: [0.0, 1.25, 0.2], look: [-0.05, 1.12, 1.15], fov: 36, roll: 0.05 })],
  // 23 hero low angle: he was the owner (Kyle + Brenda shocked in front)
  [K(S[22], { pos: [0.55, 0.55, 2.7], look: [-0.05, 1.55, 0.6], fov: 60, roll: -0.06 })],
  // 24 47 weeks: side view of the counter, the same return over and over
  [K(S[23], { pos: [3.4, 1.4, 0.15], look: [0.0, 1.2, 0.15], fov: 46 })],
  // 25 Dana got promoted (confetti)
  [K(S[24], { pos: [0.1, 1.5, 0.9], look: [0.1, 1.35, -0.95], fov: 46, roll: 0.05 })],
  // 26 Kyle & Brenda on lamp duty in the parking lot
  [K(S[25], { pos: [3.2, 1.3, 14.5], look: [2.0, 1.15, 10.0], fov: 46, roll: -0.05 })],
  // 27 the lamp on Dana's desk: click... still no bulb
  [K(S[26], { pos: [BREAK[0] + 0.25, 1.15, BREAK[2] + 1.15], look: [BREAK[0] + 0.55, 0.95, BREAK[2] + 0.2], fov: 42 }), K(S[26] + 0.1, { pos: [BREAK[0] + 0.35, 1.08, BREAK[2] + 0.85], look: [BREAK[0] + 0.55, 0.98, BREAK[2] + 0.2], fov: 38 }, 3.0)],
];

/** every hold creeps in (Ricks-style constant camera life) */
const CREEP = 0.06;
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), keys = CAMS[Math.min(s.id, CAMS.length) - 1];
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k].t) i = k;
  let c = keys[i].c(t);
  if (i > 0 && !keys[i].cut) {
    const k = smooth((t - keys[i].t) / (keys[i].dur ?? 0.8)), p = keys[i - 1].c(t);
    c = { pos: lerp3(p.pos, c.pos, k), look: lerp3(p.look, c.look, k), fov: lerp(p.fov, c.fov, k), roll: lerp(p.roll ?? 0, c.roll ?? 0, k) };
  }
  const d = Math.min(0.12, CREEP * (t - s.t0));
  // a quick 4-frame punch-in at the start of every shot (whip-in feel)
  const w = Math.max(0, 1 - (f - s.a) / 5);
  return { ...c, pos: lerp3(c.pos, c.look, d - 0.06 * w), fov: c.fov * (1 + 0.06 * w) };
};
/** impact shakes */
const KICKS = () => [at("work"), at("refund"), at("nothing"), at("never"), at("finally"), at("owner")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 7) s += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.035; }
  return s;
};

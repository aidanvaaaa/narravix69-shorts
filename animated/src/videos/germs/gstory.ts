// "The Doctor Who Drank a Cup of Germs" (true story, Ricks Clips format): shot plan + camera.
// Ricks rules: a LOW, WIDE camera that keeps GLIDING through the set, few hard cuts (hard cuts only into the
// mocker's close-ups and between locations), every shot starts on its narration word.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./gtime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

// ---- the sets ----
// hospital wing: x -12..14, z -5..5. Ward x -12..-1 (beds against the back wall), lab x 1..14, pig pen x 10..13.5
export const BED_X = [-10.4, -7.9, -5.4, -2.9];
export const BED_Z = -3.55;
export const BARRY_LAB: V3 = [3.6, 0, -2.75];  // at the lab bench (microscope at x 3.2)
export const BOSS_LAB: V3 = [1.3, 0, -1.6];
export const BOARD: V3 = [0.0, 1.6, -4.9];      // whiteboard on the back wall between ward and lab
export const PEN: V3 = [11.8, 0, -2.8];         // pig pen centre
export const HOME: V3 = [41, 0, 0];             // Barry's kitchen (room x 37..45, z -3..3)
export const STAGE: V3 = [80, 0.6, -1.5];       // the prize stage (platform top at y 0.6)

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
/** K(t, cam, dur): ease into `cam` over `dur` seconds starting at t (cut = jump) */
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
/** a glide across the whole shot: from cam a to cam b */
const glide = (i: number, a: Cam, b: Cam, tail = 0): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02 + tail))];
/** a glide, then a hard cut at tc to a second angle that glides to the end of the shot (keeps long shots moving) */
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const HEAD = 1.44;
/** face close-up, d metres away at angle yaw (0 = camera on +z side) */
const cu = (x: number, z: number, yaw: number, d = 1.9, fov = 40, y = 0, roll = 0): Cam => ({
  pos: [x + Math.sin(yaw) * d, HEAD + 0.02 + y, z + Math.cos(yaw) * d], look: [x, HEAD - 0.06 + y, z], fov, roll,
});

const CAMS: Key[][] = [
  // 1 hook: low in the lab, glide in on Barry raising a cup of murky green germs
  glide(0, { pos: [5.5, 1.0, 0.7], look: [3.7, 1.3, -2.9], fov: 54, roll: 0.03 }, { pos: [5.0, 1.05, -0.4], look: [3.6, 1.4, -2.9], fov: 50, roll: 0.06 }),
  // 2 the ward: glide along the row of beds (stress, spicy food, acid)
  glide2(1, { pos: [-11.2, 1.25, -0.6], look: [-9.4, 0.95, BED_Z], fov: 56 }, { pos: [-8.6, 1.25, -0.7], look: [-7.4, 0.95, BED_Z], fov: 56 }, KW.spicy - 0.18,
    { pos: [-7.35, 1.4, -1.45], look: [-7.9, 1.3, BED_Z], fov: 46, roll: 0.05 }, { pos: [-5.0, 1.3, -1.2], look: [-3.6, 1.0, BED_Z], fov: 54 }),
  // 3 Barry at the microscope (the microscope view pops on screen)
  glide2(2, { pos: [5.2, 1.0, -0.6], look: [3.3, 1.3, -3.4], fov: 52 }, { pos: [4.5, 1.1, -1.2], look: [3.3, 1.35, -3.5], fov: 50 }, KW.hundred - 0.12,
    { pos: [4.7, 0.75, -1.9], look: [3.3, 1.45, -3.3], fov: 50, roll: -0.06 }, { pos: [4.2, 0.85, -2.3], look: [3.3, 1.5, -3.3], fov: 48, roll: -0.08 }),
  // 4 the mocker: hard cut, low close-up on the boss laughing
  [K(S[3], cu(BOSS_LAB[0], BOSS_LAB[2], 0.35, 2.0, 42, -0.15, -0.06), 0, true), K(S[3] + 0.02, cu(BOSS_LAB[0], BOSS_LAB[2], 0.3, 1.7, 42, -0.15, -0.08), 2.6)],
  // 5 petri dishes: tech tosses the 2-day dishes; then the slow dish glows
  glide2(4, { pos: [8.2, 1.15, 0.2], look: [6.6, 1.1, -3.3], fov: 56 }, { pos: [7.4, 1.2, -0.4], look: [6.5, 1.1, -3.4], fov: 54 }, KW.turns - 0.1,
    { pos: [8.9, 1.15, -1.0], look: [7.3, 1.0, -3.4], fov: 52, roll: 0.05 }, { pos: [7.6, 1.15, -1.0], look: [6.4, 1.05, -3.6], fov: 52 }),
  // 6 the pig pen: three very healthy pigs
  glide(5, { pos: [11.0, 1.75, 0.9], look: [11.8, 0.35, -2.8], fov: 54 }, { pos: [12.4, 1.65, 0.5], look: [11.8, 0.35, -2.8], fov: 52 }),
  // 7 the mocker again, smug, next to a pig
  [K(S[6], cu(10.1, -1.6, -0.45, 2.1, 44, -0.1, 0.05), 0, true), K(S[6] + 0.02, cu(10.1, -1.6, -0.4, 1.8, 44, -0.1, 0.06), 2.4)],
  // 8 low hero angle: Barry drinks the broth, colleagues behind him freak out
  glide(7, { pos: [4.3, 0.55, 0.4], look: [3.6, 1.55, -2.75], fov: 58, roll: -0.05 }, { pos: [4.0, 0.6, -0.5], look: [3.6, 1.6, -2.75], fov: 54, roll: -0.08 }),
  // 9 Barry's kitchen: green, throwing up into a bucket; mom holds her nose
  glide(8, { pos: [42.9, 1.1, 1.5], look: [41.2, 1.15, -1.3], fov: 54 }, { pos: [42.2, 1.15, 0.8], look: [41.1, 1.2, -1.3], fov: 50 }),
  // 10 high wide in the ward: everyone stares and whispers
  [K(S[9], { pos: [-3.0, 1.25, 1.35], look: [-3.55, 1.4, -1.3], fov: 50, roll: 0.04 }, 0, true), K(S[9] + 0.02, { pos: [-3.15, 1.3, 0.85], look: [-3.55, 1.42, -1.3], fov: 48, roll: 0.06 }, 1.8)],
  // 11 "You see": Barry at the whiteboard explaining the splinter (diagram pops on screen)
  glide2(10, { pos: [0.7, 1.1, -1.3], look: [-0.85, 1.2, -4.6], fov: 58 }, { pos: [0.4, 1.12, -1.8], look: [-0.85, 1.22, -4.7], fov: 56 }, KW.germ3 - 0.15,
    { pos: [-0.2, 1.3, -2.1], look: [-1.25, 1.5, -4.1], fov: 50, roll: 0.05 }, { pos: [-0.45, 1.3, -2.5], look: [-1.25, 1.5, -4.1], fov: 48, roll: 0.06 }),
  // 12 healed: glide back down the ward, patients sitting up happy
  glide2(11, { pos: [-5.5, 1.35, 0.4], look: [-6.6, 1.3, -1.4], fov: 48 }, { pos: [-5.8, 1.35, 0.0], look: [-6.6, 1.32, -1.4], fov: 46 }, KW.soon - 0.1,
    { pos: [-2.9, 1.4, -0.3], look: [-2.9, 1.25, BED_Z], fov: 56 }, { pos: [-10.4, 1.4, -0.3], look: [-10.4, 1.25, BED_Z], fov: 56 }),
  // 13 the boss stopped laughing: hard cut, dead still close-up (just a tiny creep)
  [K(S[12], cu(BOSS_LAB[0], BOSS_LAB[2], 0.2, 1.9, 40, -0.05), 0, true), K(S[12] + 0.02, cu(BOSS_LAB[0], BOSS_LAB[2], 0.2, 1.75, 40, -0.05), 2.0)],
  // 14 the prize: from behind the packed theatre up to the stage, then a cut in close on Barry at the mic
  glide2(13, { pos: [84.6, 2.7, -0.6], look: [78.6, 1.25, 4.6], fov: 56 }, { pos: [84.0, 2.45, 0.1], look: [78.4, 1.2, 4.9], fov: 54 }, KW.nobel - 0.12,
    { pos: [80.7, 1.55, 1.7], look: [80.0, 2.0, -1.5], fov: 44, roll: -0.04 }, { pos: [80.35, 1.6, 1.0], look: [80.0, 2.02, -1.5], fov: 40, roll: -0.05 }),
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
/** small impact shakes on the punchlines */
const KICKS = () => [at("worked"), at("laughed"), at("nothing2"), at("fine"), at("drank"), at("throwing"), at("stopped"), at("drinking")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 7) s += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.03; }
  return s;
};

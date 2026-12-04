// "The King Who Broke Egypt" (Mansa Musa in Cairo, 1324; Ricks Clips history format): places, moods, cameras.
import { SCENES, KW, TOTAL_S } from "./mtime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);
export const endOf = (id: number) => end(id - 1);

export const DES: V3 = [0, 0, 0];      // the desert: Giza pyramids, the Sphinx, the Nile
export const MALI: V3 = [300, 0, 0];   // Mali: the mud-brick mosque, the royal canopy, gold
export const CAI: V3 = [600, 0, 0];    // Cairo: skyline + the bazaar street
export const PAL: V3 = [900, 0, 0];    // the Sultan's palace throne room
export const PLACE: Record<number, V3> = { 1: DES, 2: MALI, 3: MALI, 4: DES, 5: DES, 6: DES, 7: CAI, 8: PAL, 9: PAL, 10: PAL, 11: PAL, 12: PAL, 13: CAI, 14: CAI, 15: CAI, 16: CAI, 17: CAI, 18: DES, 19: DES };

export type Mood = "day" | "mali" | "warm" | "palace" | "late" | "sunset";
export const SHOT_MOOD: Record<number, Mood> = { 1: "day", 2: "mali", 3: "mali", 4: "day", 5: "day", 6: "day", 7: "warm", 8: "palace", 9: "palace", 10: "palace", 11: "palace", 12: "palace",
  13: "warm", 14: "warm", 15: "warm", 16: "warm", 17: "late", 18: "sunset", 19: "day" };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam, dur = 0.8, cut = false): Key => ({ t, dur, cut, c: () => c });
const S = SCENES;
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
/** a flying camera: one continuous Catmull-Rom path through timed waypoints [t, cam] (positions, targets, fov) */
const cr = (a: number, b: number, c: number, d: number, u: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
const cr3 = (A: V3, B: V3, C: V3, D: V3, u: number): V3 => [cr(A[0], B[0], C[0], D[0], u), cr(A[1], B[1], C[1], D[1], u), cr(A[2], B[2], C[2], D[2], u)];
const flyAt = (wp: [number, Cam][], t: number): Cam => {
  if (t <= wp[0][0]) return wp[0][1]; if (t >= wp[wp.length - 1][0]) return wp[wp.length - 1][1];
  let i = 0; while (i < wp.length - 2 && t > wp[i + 1][0]) i++;
  const P = (k: number) => wp[Math.max(0, Math.min(wp.length - 1, k))][1];
  const raw = (t - wp[i][0]) / (wp[i + 1][0] - wp[i][0]);
  const first = i === 0, last = i === wp.length - 2;   // ease in at the start, out at the end; cruise in between
  const u = first && last ? smooth(raw) : first ? raw * raw * (1.5 - 0.5 * raw) : last ? 1 - (1 - raw) * (1 - raw) * (1.5 - 0.5 * (1 - raw)) : raw;
  const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
  return { pos: cr3(a.pos, b.pos, c.pos, d.pos, u), look: cr3(a.look, b.look, c.look, d.look, u), fov: cr(a.fov, b.fov, c.fov, d.fov, u), roll: cr(a.roll ?? 0, b.roll ?? 0, c.roll ?? 0, d.roll ?? 0, u) };
};
const FLY = (wp: [number, Cam][]): Key[] => [{ t: wp[0][0], cut: true, c: (t) => flyAt(wp, t) }];
// the loop frame: Mansa Musa walking toward us in front of the pyramids
export const LOOP_A = cam(DES, [0.4, 1.35, 4.2], [0, 1.45, -2], 40, 0.01);
// the sky over Giza where the film starts and ends (so the last frame flows into the first)
export const SKY_A = cam(DES, [-14, 34, -66], [2, 0, -12], 52, 0.05);

const CARAVAN_FLY: [number, Cam][] = [[S[3], cam(DES, [1.4, 1.5, 3.6], [0.3, 1.5, -1], 42, 0)], [13.8, cam(DES, [2.6, 2.4, 5.6], [0, 1.4, -2], 46, -0.04)],
  [15.4, cam(DES, [5.5, 6.0, 9.0], [0, 1, -8], 52, -0.06)], [16.6, cam(DES, [3, 11, 13], [0, 0, -22], 55, -0.03)], [S[5], cam(DES, [0, 14, 13], [0, 0, -32], 55, 0)]];
const CAMS: Key[][] = [
  // 1 HOOK: In 1324, a king walked into Egypt... and accidentally broke its economy
  FLY([[S[0], SKY_A], [1.0, cam(DES, [-8, 16, -28], [0, 1, -4], 52, 0.12)], [2.0, cam(DES, [-2.5, 4.5, -4], [0, 1.4, -1], 50, 0.06)], [2.9, cam(DES, [0.6, 1.5, 4.6], [0, 1.6, -1.6], 44, 0)],
    [KW.broke - 0.15, cam(DES, [0.3, 1.4, 4.0], [0, 1.5, -1.6], 42, 0)], [KW.broke + 0.35, cam(DES, [0.0, 1.5, 3.2], [0, 1.4, -1.4], 46, -0.04)], [S[1], cam(DES, [0.0, 1.55, 3.0], [0, 1.45, -1.4], 46, -0.03)]]),
  // 2 His name was Mansa Musa, ruler of Mali (on his throne)
  glide(1, cam(MALI, [0.6, 1.5, 0.2], [0, 1.4, -6], 42, 0), cam(MALI, [0.3, 1.45, -0.8], [0, 1.4, -6], 40, 0)),
  // 3 the richest empire in Africa (the mosque, mountains of gold)
  glide(2, cam(MALI, [6, 2.0, 6], [0, 3.5, -16], 52, 0), cam(MALI, [4, 4.5, 4], [0, 4, -18], 54, 0)),
  // 4 on his way to Mecca, and he did not travel light (the caravan sets off)
  FLY(CARAVAN_FLY),
  // 5 Sixty thousand people (a sea of people over the dunes) - the same flight continues
  FLY(CARAVAN_FLY),
  // 6 And camels loaded with gold
  glide(5, cam(DES, [-1.2, 2.2, 7.5], [1.0, 1.8, -2], 44, 0), cam(DES, [-0.6, 2.0, 6.2], [1.2, 1.8, -2], 42, 0)),
  // 7 When he reached Cairo (skyline, minarets, the Nile, pyramids behind)
  FLY([[S[6], cam(CAI, [8, 30, 46], [0, 4, -40], 50, 0.08)], [S[6] + 0.55, cam(CAI, [2, 12, 18], [0, 2, -10], 50, 0.04)], [S[7], cam(CAI, [0.3, 2.2, 6], [0, 1.6, -14], 46, 0)]]),
  // 8 he was brought before the Sultan (the throne room)
  [K(S[7], cam(PAL, [-0.7, 1.9, -5.8], [-2.1, 2.0, -9.3], 46, 0)), K(S[7] + 0.02, cam(PAL, [0, 2.2, 1.0], [0, 2.3, -10], 52, 0), end(7) - S[7] - 0.02)],
  // 9 The guards told him: kiss the ground
  glide(8, cam(PAL, [1.6, 1.6, -1.0], [0, 1.2, -6], 44, 0), cam(PAL, [1.2, 1.5, -1.8], [0, 1.1, -6], 42, 0)),
  // 10 Mansa Musa said no (close-up)
  glide(9, cam(PAL, [0.2, 1.5, -2.2], [0.05, 1.45, -4.6], 38, 0), cam(PAL, [0.15, 1.48, -2.5], [0.05, 1.45, -4.6], 36, 0)),
  // 11 He had come to pray, and nothing else (by the window, a beam of light)
  glide(10, cam(PAL, [0.5, 1.6, -0.6], [-2.8, 1.5, -3.6], 44, 0), cam(PAL, [0.2, 1.58, -1.0], [-2.8, 1.5, -3.6], 42, 0)),
  // 12 Then he started giving gifts... every officer, every official, every man at the royal court got a load of gold
  FLY([[S[11], cam(PAL, [4.4, 5.2, -3.6], [3.95, 0.9, -4.75], 46, 0)], [30.5, cam(PAL, [3.9, 2.2, -4.3], [3.8, 1.05, -4.8], 40, 0.1)], [31.4, cam(PAL, [2.6, 1.8, -2.4], [0.6, 1.4, -4.6], 44, 0.04)],
    [KW.every1 + 0.1, cam(PAL, [-1.5, 1.6, -3.4], [-2.6, 1.4, -6.0], 40, -0.05)], [KW.every2 + 0.1, cam(PAL, [1.6, 1.6, -3.4], [2.6, 1.4, -6.0], 40, 0.05)],
    [KW.every3 + 0.6, cam(PAL, [0, 3.8, 0.4], [0, 1.2, -6], 50, 0)], [end(11), cam(PAL, [0, 5.4, 1.6], [0, 1.0, -7], 52, 0)]]),
  // 13 The merchants of Cairo made fortunes just selling him things (the bazaar)
  FLY([[S[12], cam(CAI, [0.2, 3.2, 8], [0, 1.4, -10], 48, 0)], [39.0, cam(CAI, [0.6, 1.8, 3.6], [-0.4, 1.4, -8], 46, -0.05)], [end(12), cam(CAI, [-0.5, 1.65, 1.2], [0.3, 1.4, -10], 44, 0.04)]]),
  // 14 And that was the problem (the money changer's scale)
  glide(13, cam(CAI, [2.0, 1.55, -5.2], [3.2, 1.3, -7.5], 38, 0), cam(CAI, [2.25, 1.5, -5.8], [3.2, 1.3, -7.5], 34, 0.02)),
  // 15 When everyone in a city suddenly has gold... gold stops being special
  [K(S[14], cam(CAI, [0, 2.0, 3.0], [0, 1.3, -10], 50, 0)), K(S[14] + 0.02, cam(CAI, [0, 1.9, 1.5], [0, 1.3, -10], 48, 0), KW.stops - S[14] - 0.3),
    K(KW.stops - 0.2, cam(CAI, [-1.2, 1.5, -3.2], [-2.2, 1.4, -6], 40, 0), 0.05, true), K(KW.stops - 0.15, cam(CAI, [-1.3, 1.5, -3.6], [-2.2, 1.4, -6], 38, 0), end(14) - KW.stops)],
  // 16 The price of gold in Egypt fell. And it stayed down. (the chalk board)
  glide(15, cam(CAI, [-2.3, 1.85, -9.5], [-3.0, 1.8, -12.2], 46, 0), cam(CAI, [-2.4, 1.85, -9.9], [-3.0, 1.8, -12.2], 44, 0)),
  // 17 Twelve years later, people in Cairo were still talking about the king who was too generous (old men at the tea house)
  glide(16, cam(CAI, [0, 1.6, -15.6], [0, 1.0, -19.5], 48, 0), cam(CAI, [0, 1.55, -16.1], [0, 1.0, -19.5], 46, 0)),
  // 18 One man went on a trip... a whole country needed over a decade to recover (sunset, the caravan leaves)
  FLY([[S[17], cam(DES, [-2.2, 1.35, 4.4], [-1.4, 1.0, 2.0], 44, 0)], [58.6, cam(DES, [-1.4, 2.6, 2.4], [0, 1.4, -6], 48, 0.04)], [60.4, cam(DES, [-0.5, 6.5, -2], [0, 3, -40], 52, 0.06)], [end(17), cam(DES, [0, 10, -6], [0, 6, -80], 54, 0.03)]]),
  // 19 And he only stopped by on his way to pray (he looks back; into the loop frame)
  FLY([[S[18], cam(DES, [0.6, 1.45, 4.6], [0, 1.55, -1.6], 42, 0)], [KW.pray2 - 0.4, cam(DES, [0.4, 1.5, 4.2], [0, 1.55, -1.6], 42, 0)], [KW.pray2 + 0.6, cam(DES, [-3, 9, -2], [0, 1, -6], 50, 0.08)], [end(18), SKY_A]]),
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
/** small impact shakes: "broke", the gold drop on "fell" */
export const shakeAt = (f: number) => { const t = f / FPS; let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  for (const [t0, a] of [[KW.broke, 0.05], [KW.fell, 0.035], [KW.down, 0.02]] as [number, number][]) { const u = t - t0; if (u > 0 && u < 0.5) s += a * (1 - u / 0.5) * Math.sin(u * 70); }
  return s; };

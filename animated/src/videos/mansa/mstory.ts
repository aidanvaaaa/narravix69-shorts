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
// the loop frame: Mansa Musa walking toward us in front of the pyramids
export const LOOP_A = cam(DES, [0.4, 1.35, 4.2], [0, 1.45, -2], 40, 0.01);

const CAMS: Key[][] = [
  // 1 HOOK: In 1324, a king walked into Egypt... and accidentally broke its economy
  [K(S[0], LOOP_A), K(S[0] + 0.02, cam(DES, [0.2, 1.1, 6.2], [0, 2.4, -12], 48, 0), 3.4), K(KW.broke - 0.1, cam(DES, [0.0, 1.5, 3.4], [0, 1.4, -2], 44, -0.03), 0.6)],
  // 2 His name was Mansa Musa, ruler of Mali (on his throne)
  glide(1, cam(MALI, [0.6, 1.5, 0.2], [0, 1.4, -6], 42, 0), cam(MALI, [0.3, 1.45, -0.8], [0, 1.4, -6], 40, 0)),
  // 3 the richest empire in Africa (the mosque, mountains of gold)
  glide(2, cam(MALI, [6, 2.0, 6], [0, 3.5, -16], 52, 0), cam(MALI, [4, 4.5, 4], [0, 4, -18], 54, 0)),
  // 4 on his way to Mecca, and he did not travel light (the caravan sets off)
  glide(3, cam(DES, [10, 5, 16], [0, 1.2, -6], 50, 0), cam(DES, [8, 4.2, 13], [0, 1.2, -8], 50, 0)),
  // 5 Sixty thousand people (a sea of people over the dunes)
  glide(4, cam(DES, [0, 9, 18], [0, 0, -30], 55, 0), cam(DES, [0, 12, 14], [0, 0, -34], 55, 0)),
  // 6 And camels loaded with gold
  glide(5, cam(DES, [-1.2, 2.2, 7.5], [1.0, 1.8, -2], 44, 0), cam(DES, [-0.6, 2.0, 6.2], [1.2, 1.8, -2], 42, 0)),
  // 7 When he reached Cairo (skyline, minarets, the Nile, pyramids behind)
  glide(6, cam(CAI, [6, 18, 40], [0, 6, -60], 50, 0), cam(CAI, [5, 15, 34], [0, 6, -60], 50, 0)),
  // 8 he was brought before the Sultan (the throne room)
  [K(S[7], cam(PAL, [-3.6, 1.9, -7.6], [-5.2, 2.6, -10.9], 44, 0)), K(S[7] + 0.02, cam(PAL, [0, 2.2, 1.0], [0, 2.3, -10], 52, 0), end(7) - S[7] - 0.02)],
  // 9 The guards told him: kiss the ground
  glide(8, cam(PAL, [1.6, 1.6, -1.0], [0, 1.2, -6], 44, 0), cam(PAL, [1.2, 1.5, -1.8], [0, 1.1, -6], 42, 0)),
  // 10 Mansa Musa said no (close-up)
  glide(9, cam(PAL, [0.2, 1.5, -2.2], [0.05, 1.45, -4.6], 38, 0), cam(PAL, [0.15, 1.48, -2.5], [0.05, 1.45, -4.6], 36, 0)),
  // 11 He had come to pray, and nothing else (by the window, a beam of light)
  glide(10, cam(PAL, [0.4, 1.6, -1.4], [-3.4, 1.6, -4.4], 42, 0), cam(PAL, [0.1, 1.55, -1.8], [-3.4, 1.6, -4.4], 40, 0)),
  // 12 Then he started giving gifts... every officer, every official, every man at the royal court got a load of gold
  [K(S[11], cam(PAL, [3.2, 1.5, -2.0], [5.0, 0.9, -4.4], 40, 0)), K(S[11] + 0.02, cam(PAL, [0, 1.7, -0.5], [0, 1.5, -6], 44, 0), KW.every1 - S[11] - 0.1),
    K(KW.every1 - 0.08, cam(PAL, [-2.4, 1.6, -2.6], [-2.6, 1.4, -6], 40, 0), 0.05, true), K(KW.every1, cam(PAL, [-2.3, 1.55, -3.0], [-2.6, 1.4, -6], 38, 0), 1.0),
    K(KW.every2 - 0.08, cam(PAL, [2.4, 1.6, -2.6], [2.6, 1.4, -6], 40, 0), 0.05, true), K(KW.every2, cam(PAL, [2.3, 1.55, -3.0], [2.6, 1.4, -6], 38, 0), 1.0),
    K(KW.every3 - 0.08, cam(PAL, [0, 2.8, 2.5], [0, 1.4, -6], 52, 0), 0.05, true), K(KW.every3, cam(PAL, [0, 2.4, 1.4], [0, 1.4, -6], 50, 0), end(11) - KW.every3)],
  // 13 The merchants of Cairo made fortunes just selling him things (the bazaar)
  glide(12, cam(CAI, [0.6, 1.7, 6], [0, 1.4, -14], 46, 0), cam(CAI, [0.3, 1.65, 3.5], [0, 1.4, -14], 44, 0)),
  // 14 And that was the problem (the money changer's scale)
  glide(13, cam(CAI, [2.0, 1.55, -5.2], [3.2, 1.3, -7.5], 38, 0), cam(CAI, [2.25, 1.5, -5.8], [3.2, 1.3, -7.5], 34, 0.02)),
  // 15 When everyone in a city suddenly has gold... gold stops being special
  [K(S[14], cam(CAI, [0, 2.0, 3.0], [0, 1.3, -10], 50, 0)), K(S[14] + 0.02, cam(CAI, [0, 1.9, 1.5], [0, 1.3, -10], 48, 0), KW.stops - S[14] - 0.3),
    K(KW.stops - 0.2, cam(CAI, [-1.2, 1.5, -3.2], [-2.2, 1.4, -6], 40, 0), 0.05, true), K(KW.stops - 0.15, cam(CAI, [-1.3, 1.5, -3.6], [-2.2, 1.4, -6], 38, 0), end(14) - KW.stops)],
  // 16 The price of gold in Egypt fell. And it stayed down. (the chalk board)
  glide(15, cam(CAI, [-2.6, 1.85, -10.2], [-3.0, 1.75, -12.2], 44, 0), cam(CAI, [-2.7, 1.85, -10.6], [-3.0, 1.75, -12.2], 42, 0)),
  // 17 Twelve years later, people in Cairo were still talking about the king who was too generous (old men at the tea house)
  glide(16, cam(CAI, [0.6, 1.7, -14.2], [2.5, 1.0, -19], 46, 0), cam(CAI, [0.8, 1.6, -15.0], [2.5, 1.0, -19], 44, 0)),
  // 18 One man went on a trip... a whole country needed over a decade to recover (sunset, the caravan leaves)
  glide(17, cam(DES, [-3, 1.6, 9], [0, 3, -40], 50, 0), cam(DES, [-2.2, 1.7, 7.5], [0, 3, -40], 48, 0)),
  // 19 And he only stopped by on his way to pray (he looks back; into the loop frame)
  [K(S[18], cam(DES, [0.6, 1.4, 5.2], [0, 1.5, -2], 42, 0)), K(S[18] + 0.02, LOOP_A, end(18) - S[18] - 0.02)],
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

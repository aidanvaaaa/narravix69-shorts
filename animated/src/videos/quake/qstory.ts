// "The Mother's Last Text" (Sichuan 2008; Ricks Clips format, emotional): shots, places, moods, cameras.
import { SCENES, KW, TOTAL_S } from "./qtime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const TOWN: V3 = [0, 0, 0];       // the mountain town (painted sky + peaks)
export const ROOM: V3 = [80, 0, 0];      // her apartment
export const RUB: V3 = [160, 0, 0];      // the rubble, the next morning
export const PEAKS_C: V3 = [80, 0, -60];
export const MOMZ = -1.2;                // where she kneels under the slab
export const PHONE_P: V3 = [RUB[0] + 0.32, 1.32, 0.55];

export type Mood = "day" | "warm" | "quake" | "dust" | "dark" | "morning" | "grey" | "gold";
export const SHOT_MOOD: Record<number, Mood> = { 1: "morning", 2: "day", 3: "warm", 4: "warm", 5: "warm", 6: "warm", 7: "quake", 8: "dust", 9: "dust", 10: "dust", 11: "dark", 12: "morning",
  13: "grey", 14: "grey", 15: "morning", 16: "morning", 17: "morning", 18: "morning", 19: "grey", 20: "gold" };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
// the loop frame: the baby asleep in the rescuer's arms
export const LOOP_A = cam(RUB, [0.55, 1.45, 1.75], [0.12, 1.25, 0.3], 34, 0.01);
const WIDE_R = cam(RUB, [3.2, 2.6, 6.2], [0.0, 1.0, -1.2], 50, 0.0);

const CAMS: Key[][] = [
  // 1 HOOK: a baby pulled from the rubble... the message on the phone
  [K(S[0], LOOP_A), K(S[0] + 0.02, cam(RUB, [0.6, 1.5, 2.1], [0.12, 1.25, 0.3], 36, 0.0), 3.0), K(S[0] + 3.1, WIDE_R, 4.1)],
  // 2 May 12th, 2008, 2:28 in the afternoon (the town under the mountains)
  glide(1, cam(TOWN, [0.0, 2.0, 10], [0.0, 4.5, -30], 54, 0.0), cam(TOWN, [0.0, 2.0, 7.5], [0.0, 4.8, -30], 52, 0.0)),
  // 3 a young mother at home with her baby boy (by the window)
  glide(2, cam(ROOM, [-0.6, 1.45, 1.4], [0.55, 1.2, -1.9], 46, 0.0), cam(ROOM, [-0.4, 1.42, 1.0], [0.55, 1.2, -1.9], 44, 0.0)),
  // 4 only three or four months old (the crib)
  glide(3, cam(ROOM, [0.95, 1.3, -0.55], [1.4, 0.66, -1.6], 40, 0.0), cam(ROOM, [1.05, 1.22, -0.8], [1.4, 0.66, -1.6], 36, 0.0)),
  // 5 just a normal day (the sofa, sunlight, the clock)
  glide(4, cam(ROOM, [0.9, 1.35, 1.4], [-1.3, 1.0, -1.0], 46, 0.0), cam(ROOM, [0.75, 1.32, 1.1], [-1.3, 1.0, -1.0], 44, 0.0)),
  // 6 until the ground started shaking
  glide(5, cam(ROOM, [0.6, 1.3, 0.9], [-1.3, 1.1, -1.0], 44, 0.02), cam(ROOM, [0.5, 1.3, 0.7], [-1.3, 1.1, -1.0], 42, -0.02)),
  // 7 one of the biggest earthquakes in history ripped through the mountains
  glide(6, cam(TOWN, [0.0, 9, 22], [0.0, 10, -60], 56, 0.0), cam(TOWN, [0.0, 9.5, 20], [0.0, 11, -60], 56, 0.02)),
  // 8 buildings everywhere came crashing down
  glide(7, cam(TOWN, [2.2, 1.8, 7], [0.0, 6, -16], 56, 0.02), cam(TOWN, [2.0, 1.7, 6.2], [0.0, 5, -16], 56, -0.02)),
  // 9 she had no time to run... the only thing she could
  glide(8, cam(ROOM, [0.9, 1.4, 0.9], [0.3, 1.2, -1.2], 46, 0.03), cam(ROOM, [0.8, 1.35, 0.6], [0.3, 1.2, -1.2], 44, -0.03)),
  // 10 she dropped to her knees, wrapped her baby, covered him with her own body
  glide(9, cam(ROOM, [0.75, 1.05, 0.5], [0.3, 0.7, -1.2], 42, 0.0), cam(ROOM, [0.65, 1.0, 0.2], [0.3, 0.7, -1.2], 38, 0.0)),
  // 11 the walls fell on top of them
  glide(10, cam(ROOM, [0.9, 1.4, 0.8], [0.3, 0.9, -1.2], 46, 0.03), cam(ROOM, [0.95, 1.5, 1.0], [0.3, 0.9, -1.2], 48, -0.03)),
  // 12 the next day, rescuers dug through the rubble and found her
  glide(11, cam(RUB, [3.6, 2.8, 7.0], [0.0, 0.9, -1.2], 50, 0.0), cam(RUB, [3.0, 2.4, 5.8], [0.0, 0.9, -1.2], 48, 0.0)),
  // 13 still on her knees, hands on the ground, holding up the weight like a shield
  glide(12, cam(RUB, [1.0, 0.75, 1.6], [0.0, 0.8, MOMZ], 44, 0.0), cam(RUB, [0.8, 0.72, 1.1], [0.0, 0.8, MOMZ], 40, 0.0)),
  // 14 she was gone
  glide(13, cam(RUB, [0.45, 0.95, 0.2], [0.0, 0.92, MOMZ], 36, 0.0), cam(RUB, [0.42, 0.94, 0.05], [0.0, 0.92, MOMZ], 34, 0.0)),
  // 15 but underneath her, the baby was alive... sound asleep
  glide(14, cam(RUB, [1.2, 1.5, 2.6], [0.1, 1.15, 0.2], 44, 0.0), cam(RUB, [0.9, 1.45, 2.1], [0.1, 1.2, 0.3], 40, 0.0)),
  // 16 the doctor unwrapped the blanket... her phone tucked inside
  glide(15, cam(RUB, [1.0, 1.5, 2.2], [0.25, 1.25, 0.45], 40, 0.0), cam(RUB, [0.8, 1.45, 1.75], [0.28, 1.3, 0.5], 36, 0.0)),
  // 17 on the screen was a message she'd typed in the dark
  glide(16, cam(RUB, [0.42, 1.38, 1.05], [0.32, 1.32, 0.55], 26, 0.0), cam(RUB, [0.38, 1.35, 0.9], [0.32, 1.32, 0.55], 24, 0.0)),
  // 18 "dear baby, if you survive, please remember that I love you"
  glide(17, cam(RUB, [0.33, 1.33, 0.82], [0.32, 1.32, 0.55], 26, 0.0), cam(RUB, [0.33, 1.33, 0.78], [0.32, 1.32, 0.55], 25, 0.0)),
  // 19 the rescuers just stood there and cried
  glide(18, cam(RUB, [0.2, 1.6, 4.2], [0.1, 1.2, 0.0], 48, 0.0), cam(RUB, [0.2, 1.55, 3.6], [0.1, 1.2, 0.0], 46, 0.0)),
  // 20 because in her last moments... (her spirit over the baby; back into the hook frame)
  [K(S[19], cam(RUB, [0.3, 1.6, 3.4], [0.1, 1.8, 0.0], 46, 0.0)), K(S[19] + 0.02, cam(RUB, [0.4, 1.55, 3.0], [0.1, 1.6, 0.0], 44, 0.0), Math.max(0.5, KW.herself - S[19] - 0.4)),
    K(KW.herself - 0.35, LOOP_A, Math.max(0.6, TOTAL_S - KW.herself + 0.35))],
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
/** the quake: shaking from "shaking" through "the walls fell"; calm afterwards */
export const shakeAt = (f: number) => { const t = f / FPS, id = shotAt(f).id; let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  const q = id >= 6 && id <= 11 ? (id === 6 ? clamp01((t - KW.shaking + 0.1) / 0.4) : 1) * (id === 11 ? 1 - clamp01((t - KW.fell - 0.6) / 1.0) : 1) : 0;
  const amp = id === 7 || id === 8 ? 0.12 : id === 10 ? 0.025 : 0.05;
  return s + q * amp * (Math.sin(t * 47) * 0.6 + Math.sin(t * 31 + 1) * 0.4); };
export const quakeK = (t: number, id: number) => id >= 6 && id <= 11 ? (id === 6 ? clamp01((t - KW.shaking + 0.1) / 0.4) : 1) : 0;

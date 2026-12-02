// "The Dog Who Waited" (Hachiko; Ricks Clips format, emotional): shots, places, light moods, cameras.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./htime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const PLAT: V3 = [0, 0, 0];      // the open platform (Hachiko's spot)
export const HALL: V3 = [60, 0, 0];     // the station hall where the trains come in
export const STREET: V3 = [120, 0, 0];  // a 1920s street
export const CLASS: V3 = [180, 0, 0];   // the university lecture room
export const HOME: V3 = [240, 0, 0];    // home: the front door
export const NIGHT: V3 = [300, 0, 0];   // the streets of Shibuya at night
export const SNOWP: V3 = [360, 0, 0];   // the snowy square
export const CAMPUS: V3 = [420, 0, 0];  // the University of Tokyo, 2015
export const DESK: V3 = [480, 0, 0];    // the newspaper on a desk
export const TRAIN_Z = -3.9;

export type Mood = "dusk" | "day" | "snow" | "rain" | "heat" | "night" | "sepia" | "gold" | "indoor" | "grey";
/** per shot: [photo, column of the photo behind the action, tint, light mood] */
export const SHOT_BD: Record<number, [string, number, string, Mood]> = {
  1: ["alte_veste_station", 0.92, "#ffc890", "dusk"], 2: ["cobblestone_parish_road", 0.65, "#e8c89a", "sepia"], 3: ["alte_veste_station", 0.92, "#ffd0a0", "dusk"],
  4: ["hamburg_hbf", 0.7, "#f0d8b0", "indoor"], 5: ["hamburg_hbf", 0.38, "#f8d8b0", "indoor"], 6: ["church_meeting_room", 0.5, "#ffffff", "indoor"], 7: ["church_meeting_room", 0.5, "#d8d0c8", "grey"],
  8: ["fireplace", 0.73, "#c89a70", "indoor"], 9: ["alte_veste_station", 0.8, "#ffb880", "dusk"], 10: ["hamburg_hbf", 0.38, "#e8d0b0", "indoor"], 11: ["hamburg_hbf", 0.38, "#b8b0b8", "grey"],
  12: ["alte_veste_station", 0.92, "#ffffff", "day"], 13: ["snowy_park_01", 0.5, "#c8d4ec", "snow"], 14: ["alte_veste_station", 0.8, "#3a4458", "rain"], 15: ["alte_veste_station", 0.92, "#ffd890", "heat"],
  16: ["hamburg_hbf", 0.7, "#f0d8b0", "indoor"], 17: ["hamburg_hbf", 0.62, "#f0d8b0", "indoor"], 18: ["alte_veste_station", 0.8, "#ffc890", "dusk"], 19: ["alte_veste_station", 0.92, "#ffffff", "day"],
  20: ["alte_veste_station", 0.92, "#e8b890", "dusk"], 21: ["hamburg_hbf", 0.38, "#d8c0a8", "indoor"], 22: ["combination_room", 0.4, "#f0e0c8", "indoor"], 23: ["alte_veste_station", 0.92, "#ffe0b8", "day"],
  24: ["cobblestone_street_night", 0.5, "#8a90b8", "night"], 25: ["cambridge", 0.6, "#fff4e0", "day"], 26: ["cambridge", 0.38, "#ffe8c0", "gold"],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  alte_veste_station: { h: 1.7, r: 40 }, hamburg_hbf: { h: 1.75, r: 40 }, cobblestone_parish_road: { h: 1.75, r: 30 }, cobblestone_street_night: { h: 1.75, r: 30 },
  cambridge: { h: 1.75, r: 40 }, snowy_park_01: { h: 1.7, r: 40 }, church_meeting_room: { h: 1.7, r: 12 }, fireplace: { h: 1.6, r: 9 }, combination_room: { h: 1.6, r: 9 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
/** slow, gentle moves for an emotional film: every shot drifts */
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });

const CAMS: Key[][] = [
  // 1 HOOK: Hachiko alone on the platform at sunset, the train pulling away empty
  glide(0, cam(PLAT, [1.2, 1.2, 2.6], [-0.1, 0.55, -1.7], 48, 0.01), cam(PLAT, [0.8, 1.0, 1.8], [-0.15, 0.55, -1.7], 44, 0.0)),
  // 2 1925, Tokyo
  glide(1, cam(STREET, [0.3, 1.6, 2.6], [0.0, 1.5, -4], 56), cam(STREET, [0.2, 1.55, 2.0], [0.0, 1.55, -4], 54, 0.01)),
  // 3 a fluffy Akita (close, warm)
  glide(2, cam(PLAT, [0.6, 0.75, 0.9], [0.3, 0.62, -1.6], 44), cam(PLAT, [0.5, 0.72, 0.6], [0.3, 0.62, -1.6], 40, 0.01)),
  // 4 he waits at Shibuya Station... for Professor Ueno (cut to Ueno on the train, reading)
  glide2(3, cam(HALL, [1.4, 1.5, 2.2], [0.0, 1.2, -1.8], 52), cam(HALL, [1.1, 1.45, 1.6], [0.0, 1.2, -1.8], 50, 0.01), KW.professor - 0.15, cam(HALL, [3.2, 1.75, -1.6], [3.2, 1.65, TRAIN_Z], 40, -0.01), cam(HALL, [3.15, 1.72, -1.9], [3.2, 1.65, TRAIN_Z], 36, -0.01)),
  // 5 Ueno steps off the train and kneels down to hug him
  glide2(4, cam(HALL, [0.9, 1.4, 1.6], [0.0, 1.1, -2.6], 52), cam(HALL, [0.7, 1.3, 1.1], [0.0, 1.0, -2.4], 48, 0.01), KW.kneels - 0.2, cam(HALL, [0.6, 0.95, 0.4], [0.05, 0.8, -2.1], 44, 0.0), cam(HALL, [0.5, 0.92, 0.15], [0.05, 0.8, -2.1], 41, 0.01)),
  // 6 until one day...
  glide(5, cam(CLASS, [0.3, 1.5, 1.6], [0.0, 1.4, -2.2], 50), cam(CLASS, [0.25, 1.48, 1.3], [0.0, 1.4, -2.2], 48)),
  // 7 Ueno collapses at work
  glide(6, cam(CLASS, [0.4, 1.0, 0.9], [0.0, 0.6, -2.0], 48, -0.02), cam(CLASS, [0.35, 0.9, 0.6], [0.0, 0.5, -2.0], 44, -0.03)),
  // 8 and never comes home (Hachiko by the front door)
  glide(7, cam(HOME, [0.4, 0.8, 1.6], [-0.35, 0.55, -1.6], 46), cam(HOME, [0.3, 0.78, 1.2], [-0.35, 0.55, -1.6], 44)),
  // 9 that evening, Hachiko waits
  glide(8, cam(PLAT, [-1.2, 1.0, 2.2], [0.1, 0.55, -1.7], 48), cam(PLAT, [-1.0, 0.95, 1.7], [0.1, 0.55, -1.7], 46, 0.01)),
  // 10 the train arrives, everyone gets off
  glide(9, cam(HALL, [1.8, 1.4, 2.4], [-0.5, 1.2, -2.8], 54), cam(HALL, [1.6, 1.35, 2.0], [-0.5, 1.2, -2.8], 52, 0.01)),
  // 11 everyone... except him (the empty doorway; slow push on Hachiko)
  glide(10, cam(HALL, [0.8, 0.75, 0.9], [0.15, 0.62, -1.7], 42), cam(HALL, [0.6, 0.72, 0.5], [0.15, 0.62, -1.7], 38)),
  // 12 he comes back the next day, and the next
  glide(11, cam(PLAT, [1.6, 1.1, 2.8], [0.6, 0.5, -1.7], 50), cam(PLAT, [1.4, 1.05, 2.3], [0.5, 0.5, -1.7], 48)),
  // 13 through snow
  glide(12, cam(SNOWP, [0.5, 0.8, 1.0], [0.2, 0.6, -1.6], 46), cam(SNOWP, [0.45, 0.78, 0.8], [0.2, 0.6, -1.6], 44)),
  // 14 through rain
  glide(13, cam(PLAT, [-0.4, 0.85, 1.1], [0.2, 0.6, -1.6], 46), cam(PLAT, [-0.35, 0.82, 0.9], [0.2, 0.6, -1.6], 44)),
  // 15 through summer heat
  glide(14, cam(PLAT, [0.7, 0.8, 1.0], [0.2, 0.6, -1.6], 46), cam(PLAT, [0.6, 0.78, 0.8], [0.2, 0.6, -1.6], 44)),
  // 16 station workers chase him off
  glide(15, cam(HALL, [0.2, 1.3, 2.4], [-0.4, 0.9, -1.8], 54), cam(HALL, [0.1, 1.25, 2.0], [-0.6, 0.9, -1.8], 52)),
  // 17 people laugh at him: "Go home, dog. He's not coming back."
  glide2(16, cam(HALL, [0.6, 1.5, 1.4], [0.0, 1.35, -2.0], 50), cam(HALL, [0.5, 1.5, 1.0], [0.0, 1.4, -2.0], 46), KW.go - 0.15, cam(HALL, [0.25, 1.62, -0.2], [0.35, 1.6, -2.0], 40, -0.01), cam(HALL, [0.22, 1.6, -0.45], [0.35, 1.6, -2.0], 36, -0.02)),
  // 18 but Hachiko doesn't listen
  glide(17, cam(PLAT, [0.4, 1.0, 2.4], [-0.2, 0.5, -1.65], 48), cam(PLAT, [0.3, 0.95, 1.9], [-0.2, 0.5, -1.65], 46)),
  // 19 one year, five years, nine years (time-lapse, locked off)
  glide(18, cam(PLAT, [1.0, 1.1, 2.8], [0.0, 0.6, -1.7], 50), cam(PLAT, [0.95, 1.08, 2.6], [0.0, 0.6, -1.7], 49)),
  // 20 his fur turns grey, his legs get weak
  glide(19, cam(PLAT, [1.2, 0.9, 2.4], [0.3, 0.5, -1.65], 48), cam(PLAT, [1.0, 0.85, 1.9], [0.2, 0.5, -1.65], 46)),
  // 21 searching every face
  glide(20, cam(HALL, [0.6, 1.0, 1.8], [0.0, 0.75, -2.0], 50), cam(HALL, [0.5, 0.95, 1.4], [0.0, 0.75, -2.0], 48)),
  // 22 a newspaper tells his story (desk) ... all of Japan falls in love with him (street)
  glide2(21, cam(DESK, [0.0, 1.35, 0.3], [0.0, 0.76, -0.3], 42), cam(DESK, [0.0, 1.22, 0.15], [0.0, 0.76, -0.3], 38), KW.japan - 0.3, cam(STREET, [0.2, 1.5, 1.8], [0.0, 1.35, -2.4], 50), cam(STREET, [0.15, 1.48, 1.4], [0.0, 1.35, -2.4], 48)),
  // 23 they build him a statue right where he waits... and he's there to see it
  glide(22, cam(PLAT, [0.9, 1.3, 2.4], [0.2, 1.1, -1.9], 50), cam(PLAT, [0.7, 1.2, 1.7], [0.2, 1.0, -1.9], 46, 0.01)),
  // 24 in 1935, Hachiko passes away... still waiting (night, very slow push)
  glide(23, cam(NIGHT, [0.9, 0.75, 1.4], [0.15, 0.35, -1.6], 46), cam(NIGHT, [0.6, 0.6, 0.7], [0.15, 0.35, -1.6], 42)),
  // 25 eighty years later, one more statue
  glide(24, cam(CAMPUS, [0.4, 1.6, 3.4], [0.0, 1.6, -2.0], 54), cam(CAMPUS, [0.3, 1.6, 2.8], [0.0, 1.6, -2.0], 52)),
  // 26 Professor Ueno, finally coming home... and Hachiko, jumping up to greet him
  glide2(25, cam(CAMPUS, [0.5, 1.6, 2.4], [0.0, 1.7, -2.0], 50), cam(CAMPUS, [0.4, 1.6, 1.9], [0.0, 1.7, -2.0], 48), KW.jumping - 0.2, cam(CAMPUS, [0.3, 1.7, 1.4], [0.0, 1.75, -2.0], 46), cam(CAMPUS, [0.25, 1.75, 0.9], [0.0, 1.8, -2.0], 42)),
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
/** gentle handheld breathing only - no shakes in this film */
export const shakeAt = (f: number) => { const t = f / FPS; return Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002; };

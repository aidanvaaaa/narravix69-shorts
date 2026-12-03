// "The Phone That Calls Heaven" (the Wind Phone; Ricks Clips format, emotional): shots, places, light moods, cameras.
import { SCENES, KW, TOTAL_S } from "./wtime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

// places (each one sits 60 m apart on x); the booth stands at local (0, 0, BZ)
export const HILL: V3 = [0, 0, 0];       // the booth on the hill at sunset (hook + ending)
export const GARDEN: V3 = [60, 0, 0];    // the booth in Itaru's garden over the sea (overcast)
export const STREET: V3 = [120, 0, 0];   // the little town: shops, ramen, lanterns, cherry blossoms
export const HOSP: V3 = [180, 0, 0];     // the hospital room
export const HOME: V3 = [240, 0, 0];     // Itaru's room: the photo on the table
export const BEACH: V3 = [300, 0, 0];    // the sea from the shore: the wave rising
export const RUINS: V3 = [360, 0, 0];    // after the wave
export const HALL: V3 = [420, 0, 0];     // the evacuation centre: the missing-persons wall
export const GATE: V3 = [480, 0, 0];     // the garden gate
export const BZ = -1.6;

export type Mood = "sunset" | "dusk" | "day" | "grey" | "rain" | "gold" | "indoor" | "dim" | "storm" | "ash";
/** per shot: [photo, column of the photo behind the action, tint, light mood] */
export const SHOT_BD: Record<number, [string, number, string, Mood]> = {
  1: ["cape_hill", 0.6, "#ffd8b0", "sunset"], 2: ["hilly_terrain_01", 0.6, "#fff0dc", "day"], 3: ["hospital_room", 0.5, "#e8e4ec", "indoor"], 4: ["old_room", 0.5, "#c8b098", "dim"],
  5: ["dalkey_view", 0.5, "#fff0dc", "gold"], 6: ["dalkey_view", 0.5, "#ffe8cc", "gold"], 7: ["dalkey_view", 0.5, "#ffe8cc", "gold"], 8: ["dalkey_view", 0.5, "#ffecd8", "gold"],
  9: ["dalkey_view", 0.5, "#fff4e4", "day"], 10: ["hilly_terrain_01", 0.6, "#fff4e4", "day"], 11: ["hilly_terrain_01", 0.6, "#e0d8d0", "grey"], 12: ["fish_hoek_beach", 0.5, "#a8b0c0", "storm"],
  13: ["hilly_terrain_01", 0.6, "#909aa8", "storm"], 14: ["roofless_ruins", 0.5, "#a8a49c", "ash"], 15: ["school_hall", 0.5, "#e8dcc8", "indoor"], 16: ["school_hall", 0.5, "#e8dcc8", "indoor"],
  17: ["school_hall", 0.5, "#e8dcc8", "indoor"], 18: ["roofless_ruins", 0.5, "#a8aab0", "grey"], 19: ["hilly_terrain_01", 0.3, "#fff0d8", "gold"], 20: ["dalkey_view", 0.5, "#f4ece0", "day"],
  21: ["dalkey_view", 0.5, "#d8d8e0", "grey"], 22: ["dalkey_view", 0.5, "#fff0e0", "day"], 23: ["dalkey_view", 0.5, "#9aa0ac", "rain"], 24: ["dalkey_view", 0.5, "#ffe4c0", "gold"],
  25: ["dalkey_view", 0.5, "#fff0dc", "day"], 26: ["cape_hill", 0.6, "#d89a90", "dusk"], 27: ["cape_hill", 0.6, "#ffd8b0", "sunset"],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  cape_hill: { h: 1.7, r: 40 }, dalkey_view: { h: 1.7, r: 40 }, hilly_terrain_01: { h: 1.7, r: 40 }, fish_hoek_beach: { h: 1.7, r: 40 },
  roofless_ruins: { h: 1.7, r: 30 }, hospital_room: { h: 1.6, r: 9 }, old_room: { h: 1.6, r: 9 }, school_hall: { h: 1.7, r: 14 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
/** slow, gentle moves: every shot drifts (a creeping push-in, no flat holds) */
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
// the loop frame: the hook opens on exactly the frame the film ends on
export const LOOP_A = cam(HILL, [0.42, 1.48, -0.45], [0.0, 1.42, BZ], 38, 0.01);
const LOOP_B = cam(HILL, [1.5, 1.35, 2.4], [0.0, 1.25, BZ], 48, 0.0);

const CAMS: Key[][] = [
  // 1 HOOK: a man crying into the phone inside the glass booth... pull out: the booth alone on the hill at sunset
  glide(0, LOOP_A, LOOP_B),
  // 2 2010: a little Japanese town, cherry blossoms; Itaru walks toward us
  glide(1, cam(STREET, [0.3, 1.55, 3.4], [0.0, 1.5, -6], 54, 0.01), cam(STREET, [0.25, 1.5, 2.4], [0.0, 1.45, -6], 50, 0.0)),
  // 3 his cousin, in the hospital
  glide(2, cam(HOSP, [0.5, 1.4, 1.6], [0.2, 0.95, -1.7], 50, 0.01), cam(HOSP, [0.45, 1.35, 1.2], [0.2, 0.95, -1.7], 46, 0.0)),
  // 4 he couldn't stop missing him (the photo on the table)
  glide(3, cam(HOME, [0.7, 1.0, 1.3], [0.0, 0.62, -1.4], 46, -0.01), cam(HOME, [0.5, 0.92, 0.85], [0.0, 0.62, -1.4], 42, -0.01)),
  // 5 so he puts an old white phone booth on a hill in his garden
  glide(4, cam(GARDEN, [2.6, 1.5, 2.9], [0.0, 1.2, BZ], 50, 0.01), cam(GARDEN, [2.1, 1.4, 2.1], [0.0, 1.15, BZ], 48, 0.0)),
  // 6 looking out over the ocean (from behind the booth, rising)
  glide(5, cam(GARDEN, [1.9, 1.6, 1.3], [-0.6, 1.2, -10], 52, 0.0), cam(GARDEN, [2.3, 2.6, 2.3], [-0.4, 0.9, -11], 54, 0.0)),
  // 7 the phone isn't connected to anything (inside: the dangling plug)
  glide(6, cam(GARDEN, [0.14, 1.5, BZ + 0.36], [0.04, 0.98, BZ - 0.3], 56, 0.0), cam(GARDEN, [0.14, 1.3, BZ + 0.22], [0.12, 0.6, BZ - 0.28], 46, 0.0)),
  // 8 he picks it up and talks to his cousin anyway
  glide(7, cam(GARDEN, [0.7, 1.5, -0.3], [0.0, 1.42, BZ], 42, 0.0), cam(GARDEN, [0.5, 1.48, -0.55], [0.0, 1.42, BZ], 38, 0.01)),
  // 9 his neighbours think he's crazy... "A phone with no line?" (close on the laughing neighbour)
  glide2(8, cam(GARDEN, [3.0, 1.5, 3.0], [0.9, 1.2, BZ], 52, 0.0), cam(GARDEN, [2.7, 1.5, 2.5], [0.9, 1.2, BZ], 50, 0.0), S[8] + 2.84,
    cam(GARDEN, [2.4, 1.62, 0.9], [2.0, 1.55, -0.6], 40, -0.01), cam(GARDEN, [2.33, 1.6, 0.6], [2.0, 1.55, -0.6], 37, -0.02)),
  // 10 one year later: the town, peaceful
  glide(9, cam(STREET, [0.0, 1.7, 3.6], [0.0, 1.7, -8], 56, 0.0), cam(STREET, [0.0, 1.65, 2.8], [0.0, 1.65, -8], 54, 0.0)),
  // 11 the earthquake hits (big shake)
  glide(10, cam(STREET, [0.8, 1.3, 1.6], [0.0, 1.6, -5], 54, 0.03), cam(STREET, [0.7, 1.25, 1.2], [0.0, 1.6, -5], 52, -0.03)),
  // 12 then the tsunami (from the shore: the wall of water rising)
  glide(11, cam(BEACH, [0.0, 1.5, 2.0], [0.0, 3.0, -40], 52, 0.0), cam(BEACH, [0.0, 1.4, 1.2], [0.0, 3.6, -40], 50, 0.01)),
  // 13 thirty-foot waves crash into his little town (down the street at the wave)
  glide(12, cam(STREET, [0.0, 1.4, 3.6], [0.0, 2.6, -12], 56, 0.0), cam(STREET, [0.0, 1.2, 4.6], [0.0, 3.6, -8], 60, 0.02)),
  // 14 in minutes, one in ten people... gone (the ruins; the family fading)
  glide(13, cam(RUINS, [0.9, 1.5, 3.0], [0.0, 1.0, -2.0], 50, 0.0), cam(RUINS, [0.6, 1.4, 1.9], [0.0, 1.0, -2.0], 46, 0.0)),
  // 15 Moms. 16 Dads. 17 Kids. (the photos on the wall)
  glide(14, cam(HALL, [-0.55, 1.5, -1.0], [-0.6, 1.48, -2.4], 34, 0.0), cam(HALL, [-0.55, 1.5, -1.25], [-0.6, 1.48, -2.4], 32, 0.0)),
  glide(15, cam(HALL, [0.05, 1.42, -1.0], [0.0, 1.42, -2.4], 34, 0.0), cam(HALL, [0.05, 1.42, -1.25], [0.0, 1.42, -2.4], 32, 0.0)),
  glide(16, cam(HALL, [0.62, 1.5, -1.0], [0.6, 1.5, -2.4], 34, 0.0), cam(HALL, [0.62, 1.5, -1.3], [0.6, 1.5, -2.4], 31, 0.0)),
  // 18 No goodbyes. (a school bag and a teddy in the mud)
  glide(17, cam(RUINS, [0.35, 0.55, 0.8], [-0.12, 0.18, -0.88], 42, 0.0), cam(RUINS, [0.25, 0.47, 0.45], [-0.12, 0.18, -0.88], 38, 0.0)),
  // 19 so Itaru opens his garden to everyone
  glide(18, cam(GATE, [0.0, 1.45, 3.4], [0.0, 1.2, -1.5], 50, 0.0), cam(GATE, [0.0, 1.4, 2.2], [0.0, 1.2, -1.5], 48, 0.0)),
  // 20 and they came (a line of people up the path to the booth)
  glide(19, cam(GARDEN, [2.6, 1.8, 4.4], [-1.0, 1.0, BZ + 1.2], 50, 0.0), cam(GARDEN, [2.3, 1.75, 3.8], [-1.0, 1.0, BZ + 1.2], 48, 0.0)),
  // 21 a man calling his wife who never came home
  glide(20, cam(GARDEN, [0.75, 1.5, -0.25], [0.0, 1.42, BZ], 42, 0.0), cam(GARDEN, [0.5, 1.48, -0.55], [0.0, 1.42, BZ], 37, 0.01)),
  // 22 a grandma bringing her grandsons so they could talk to their grandpa
  glide(21, cam(GARDEN, [1.0, 1.5, 2.1], [0.35, 1.0, BZ + 0.2], 46, 0.0), cam(GARDEN, [0.9, 1.45, 1.7], [0.35, 1.0, BZ + 0.2], 43, 0.0)),
  // 23 some people just cry into the phone (rain on the glass)
  glide(22, cam(GARDEN, [0.6, 1.48, -0.35], [0.0, 1.42, BZ], 40, 0.0), cam(GARDEN, [0.45, 1.46, -0.6], [0.0, 1.42, BZ], 36, 0.0)),
  // 24 some finally say the words they never got to say (the sun breaks through)
  glide(23, cam(GARDEN, [-0.7, 1.5, -0.3], [0.0, 1.42, BZ], 42, 0.0), cam(GARDEN, [-0.5, 1.48, -0.55], [0.0, 1.42, BZ], 37, -0.01)),
  // 25 more than thirty thousand people have made that call (crane over the queue)
  glide(24, cam(GARDEN, [5.5, 6.0, 7.5], [0.6, 0.6, BZ], 50, 0.0), cam(GARDEN, [4.6, 5.0, 6.0], [0.6, 0.7, BZ], 48, 0.0)),
  // 26 nobody ever answers, but they still keep calling (dusk: the handset hanging, swinging)
  glide(25, cam(HILL, [0.8, 1.25, 0.5], [0.0, 0.95, BZ], 44, 0.0), cam(HILL, [0.6, 1.2, 0.05], [0.0, 0.95, BZ], 40, 0.0)),
  // 27 because somewhere out there... (petals up into the sunset sky, then down into the booth = the hook frame: loop)
  [K(S[26], cam(HILL, [2.2, 2.4, 3.6], [0.0, 3.4, -12], 54, 0.0)), K(S[26] + 0.02, cam(HILL, [1.9, 1.9, 3.0], [0.0, 2.2, -10], 52, 0.0), 2.6),
    K(S[26] + 2.7, LOOP_B, 1.4), K(S[26] + 4.15, LOOP_A, Math.max(0.6, TOTAL_S - S[26] - 4.15))],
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
/** gentle handheld breathing; a hard quake in the earthquake shot; rumble as the wave comes */
export const shakeAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  if (id === 11) { const k = clamp01((t - (KW.earthquake - 0.05)) / 0.15); s += k * (Math.sin(t * 61) * 0.05 + Math.sin(t * 37 + 1) * 0.035); }
  if (id === 12) s += Math.sin(t * 43) * 0.006;
  if (id === 13) { const k = clamp01((t - KW.waves) / 1.5); s += (0.01 + k * 0.04) * Math.sin(t * 53); }
  return s;
};

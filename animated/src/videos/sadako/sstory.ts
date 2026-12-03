// "Her Last Wish Wasn't For Herself" (Sadako Sasaki; Ricks Clips format, emotional): shots, places, light moods, cameras.
import { SCENES, KW, TOTAL_S } from "./stime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const ROOM: V3 = [0, 0, 0];        // her hospital room (bed at z -1.6, she sits at z -2.25)
export const STREET: V3 = [60, 0, 0];     // a Hiroshima street: wooden shops, lanterns, cherry blossoms
export const AERIAL: V3 = [120, 0, 0];    // the city from the sky (miniature, 1 unit = 20 m)
export const RUINS: V3 = [180, 0, 0];     // after the bomb
export const TRACK: V3 = [240, 0, 0];     // the school running track
export const SHRINE: V3 = [300, 0, 0];    // torii + strings of cranes at sunset (the legend)
export const HALLWAY: V3 = [360, 0, 0];   // the hospital corridor: the pink pay phone
export const BARBER: V3 = [420, 0, 0];    // her parents' barber shop at night
export const NIGHT: V3 = [480, 0, 0];     // under the stars
export const PARK: V3 = [540, 0, 0];      // the Children's Peace Monument
export const SEA: V3 = [600, 0, 0];       // cranes flying into the sunset over the sea
export const SZ = -2.25;                  // where she sits up in bed

export type Mood = "day" | "warm" | "sepia" | "sky" | "fire" | "gold" | "indoor" | "dim" | "night" | "moon" | "soft";
/** per shot: [photo ("" = painted sky), column behind the action, tint, light mood] */
export const SHOT_BD: Record<number, [string, number, string, Mood]> = {
  1: ["hospital_room", 0.5, "#f4ece4", "soft"], 2: ["hospital_room", 0.5, "#e8e0dc", "soft"], 3: ["hilly_terrain_01", 0.6, "#fff4e4", "day"], 4: ["hilly_terrain_01", 0.6, "#f0dcc0", "sepia"],
  5: ["", 0.5, "#ffffff", "sky"], 6: ["", 0.5, "#ffffff", "sky"], 7: ["roofless_ruins", 0.5, "#e89a6a", "fire"], 8: ["hilly_terrain_01", 0.35, "#fff4e4", "day"],
  9: ["hilly_terrain_01", 0.35, "#e8e4e0", "day"], 10: ["cape_hill", 0.6, "#ffd8b0", "gold"], 11: ["cape_hill", 0.6, "#ffd8b0", "gold"], 12: ["hospital_room", 0.5, "#f4ece4", "soft"],
  13: ["hospital_room", 0.5, "#f4ece4", "soft"], 14: ["hospital_room", 0.5, "#f4ece4", "soft"], 15: ["hospital_room", 0.5, "#f0e8e0", "soft"], 16: ["hospital_room", 0.5, "#d8d0d0", "dim"],
  17: ["childrens_hospital", 0.5, "#e8e0d8", "indoor"], 18: ["old_room", 0.5, "#8a7a6a", "dim"], 19: ["hospital_room", 0.5, "#f8ecdc", "warm"], 20: ["hospital_room", 0.5, "#ffe8c8", "warm"],
  21: ["hospital_room", 0.5, "#6a78a0", "moon"], 22: ["clarens_night_01", 0.5, "#2a3256", "night"], 23: ["hospital_room", 0.5, "#f4e8dc", "soft"], 24: ["hospital_room", 0.5, "#f4e8dc", "soft"],
  25: ["hospital_room", 0.5, "#f4e8dc", "soft"], 26: ["hospital_room", 0.5, "#fff0dc", "warm"], 27: ["hilly_terrain_01", 0.3, "#fff4e4", "day"], 28: ["cape_hill", 0.6, "#ffd8b0", "gold"],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  hospital_room: { h: 1.6, r: 9 }, childrens_hospital: { h: 1.6, r: 12 }, old_room: { h: 1.6, r: 9 }, hilly_terrain_01: { h: 1.7, r: 40 }, roofless_ruins: { h: 1.7, r: 30 },
  cape_hill: { h: 1.7, r: 40 }, clarens_night_01: { h: 1.7, r: 40 }, cambridge: { h: 1.75, r: 40 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
// the loop frame: the film ends exactly where it begins
export const LOOP_A = cam(ROOM, [0.5, 1.28, -0.6], [0.0, 1.1, SZ], 42, 0.01);
const LOOP_B = cam(ROOM, [1.35, 1.55, 1.3], [0.0, 1.25, -1.9], 50, 0.0);
/** the bomb's height (miniature units) while it falls */
export const bombY = (t: number) => lerp(22, 1.6, Math.pow(clamp01((t - (KW.bomb - 0.25)) / (KW.hiroshima - KW.bomb + 0.25)), 1.7));
const close = cam(ROOM, [0.26, 1.26, -1.05], [0.0, 1.22, SZ], 36, 0.0), close2 = cam(ROOM, [0.24, 1.25, -1.22], [0.0, 1.22, SZ], 33, 0.01);

const CAMS: Key[][] = [
  // 1 HOOK: close on a dying girl folding a crane... pull out: a room hung with a thousand paper cranes
  glide(0, LOOP_A, LOOP_B),
  // 2 her last wish wasn't for herself (close on her face)
  glide(1, close, close2),
  // 3 her name was Sadako Sasaki: she runs down a blossoming street
  glide(2, cam(STREET, [0.3, 1.25, 3.2], [0.0, 1.05, -4], 52, 0.01), cam(STREET, [0.25, 1.2, 2.4], [0.0, 1.0, -4], 48, 0.0)),
  // 4 when she was two (1945): a toddler with her mother outside the shop
  glide(3, cam(STREET, [0.7, 1.0, 1.7], [0.0, 0.75, -1.4], 46, 0.0), cam(STREET, [0.6, 0.98, 1.4], [0.0, 0.75, -1.4], 44, 0.0)),
  // 5 the atomic bomb fell... (following the bomb down through the sky)
  [K(S[4], (t) => { const y = bombY(t); return cam(AERIAL, [2.4, y + 0.9, 3.0], [0.0, y - 2.2, 0.0], 52, 0.03); })],
  // 6 on Hiroshima (wide: the flash, the fireball, the cloud)
  glide(5, cam(AERIAL, [0.0, 7.5, 24], [0.0, 3.5, 0.0], 50, 0.0), cam(AERIAL, [0.0, 8.5, 27], [0.0, 5.0, 0.0], 52, 0.0)),
  // 7 she survived (through the burning ruins)
  glide(6, cam(RUINS, [0.7, 1.2, 2.6], [0.0, 0.9, -1.4], 48, 0.0), cam(RUINS, [0.55, 1.15, 2.0], [0.0, 0.9, -1.4], 46, 0.0)),
  // 8 ten years later (1955: the school race)
  glide(7, cam(TRACK, [3.2, 1.2, 2.2], [0.0, 0.9, -0.6], 48, 0.0), cam(TRACK, [2.9, 1.2, 1.9], [0.0, 0.9, -0.6], 46, 0.0)),
  // 9 she got leukemia. From the bomb. (she collapses... the shadow of the cloud in the sky)
  glide2(8, cam(TRACK, [1.0, 1.55, 2.3], [-0.45, 0.35, -0.3], 50, 0.02), cam(TRACK, [0.85, 1.5, 2.0], [-0.45, 0.35, -0.3], 48, 0.0), KW.bomb2 - 0.35,
    cam(TRACK, [0.6, 0.8, 3.0], [0.0, 3.5, -12], 54, 0.0), cam(TRACK, [0.6, 0.8, 2.7], [0.0, 3.8, -12], 52, 0.0)),
  // 10 there's an old legend in Japan (the torii hung with cranes at sunset)
  glide(9, cam(SHRINE, [0.0, 1.5, 4.6], [0.0, 2.2, -3], 50, 0.0), cam(SHRINE, [0.0, 1.5, 3.6], [0.0, 2.3, -3], 48, 0.0)),
  // 11 fold a thousand paper cranes... and you get one wish (the flock rises; one golden crane)
  glide(10, cam(SHRINE, [0.0, 1.3, 3.0], [0.0, 3.2, -6], 56, 0.0), cam(SHRINE, [0.0, 1.4, 2.4], [0.0, 4.6, -6], 58, 0.01)),
  // 12 so in her hospital bed, she started folding
  glide(11, cam(ROOM, [1.0, 1.35, 0.9], [0.0, 1.0, -2.1], 48, 0.0), cam(ROOM, [0.8, 1.3, 0.5], [0.0, 1.0, -2.1], 45, 0.0)),
  // 13 she ran out of paper... medicine wrappers (the bedside table)
  glide(12, cam(ROOM, [1.15, 1.2, -1.25], [0.72, 0.72, -2.0], 40, 0.0), cam(ROOM, [1.05, 1.1, -1.4], [0.72, 0.72, -2.0], 36, 0.0)),
  // 14 so weak... some cranes as small as a grain of rice (extreme close)
  glide(13, cam(ROOM, [0.86, 0.86, -1.72], [0.74, 0.715, -1.98], 34, 0.0), cam(ROOM, [0.8, 0.8, -1.84], [0.74, 0.712, -1.98], 26, 0.0)),
  // 15 she never once said it hurts... (smiling for her parents; the smile drops when they look away)
  glide(14, cam(ROOM, [0.1, 1.4, 1.6], [-0.4, 1.05, -2.0], 50, 0.0), cam(ROOM, [0.05, 1.35, 1.2], [-0.4, 1.05, -2.0], 47, 0.0)),
  // 16 she only cried once... when her mom had to leave
  glide(15, cam(ROOM, [-0.75, 1.3, 0.7], [0.0, 1.05, SZ], 44, -0.01), cam(ROOM, [-0.55, 1.25, 0.3], [0.0, 1.05, SZ], 40, -0.01)),
  // 17 she called home: "don't bring any more money"
  glide(16, cam(HALLWAY, [0.8, 1.35, 1.2], [0.0, 1.15, -1.2], 44, 0.0), cam(HALLWAY, [0.6, 1.32, 0.8], [0.0, 1.15, -1.2], 40, 0.0)),
  // 18 her treatment was putting her dad in debt (the barber shop at night)
  glide(17, cam(BARBER, [0.9, 1.35, 1.6], [0.0, 1.0, -1.4], 46, 0.0), cam(BARBER, [0.7, 1.3, 1.2], [0.0, 1.0, -1.4], 43, 0.0)),
  // 19 she reached a thousand cranes... she didn't wish to live (slow pull back)
  glide(18, cam(ROOM, [0.5, 1.2, -0.8], [0.0, 1.05, SZ], 40, 0.0), cam(ROOM, [1.4, 1.6, 1.4], [0.0, 1.25, -1.9], 50, 0.0)),
  // 20 she wished for her dad's debt to go away (the golden crane... to the barber shop)
  glide2(19, cam(ROOM, [0.8, 1.3, 0.2], [0.0, 1.3, SZ], 44, 0.0), cam(ROOM, [0.7, 1.35, -0.1], [0.0, 1.5, SZ], 42, 0.0), KW.debt2 - 0.25,
    cam(BARBER, [0.6, 1.4, 1.0], [0.0, 1.25, -1.4], 42, 0.0), cam(BARBER, [0.5, 1.38, 0.7], [0.0, 1.25, -1.4], 39, 0.0)),
  // 21 one day she asked her big brother (night, moonlight)
  glide(20, cam(ROOM, [1.1, 1.2, 0.3], [0.2, 1.0, -2.1], 44, 0.0), cam(ROOM, [0.9, 1.18, 0.0], [0.2, 1.0, -2.1], 42, 0.0)),
  // 22 "we all become stars after we die... don't we?" (under the stars)
  glide(21, cam(NIGHT, [0.0, 0.9, 2.8], [0.0, 3.0, -8], 56, 0.0), cam(NIGHT, [0.0, 0.85, 2.4], [0.0, 4.2, -8], 58, 0.0)),
  // 23 on her last day, rice with tea
  glide(22, cam(ROOM, [0.9, 1.3, 0.9], [0.05, 1.0, -2.1], 46, 0.0), cam(ROOM, [0.75, 1.27, 0.6], [0.05, 1.0, -2.1], 44, 0.0)),
  // 24 "it's delicious" (close)
  glide(23, close, close2),
  // 25 then said thank you to her family
  glide(24, cam(ROOM, [0.2, 1.45, 1.4], [0.0, 1.0, -2.0], 48, 0.0), cam(ROOM, [0.18, 1.42, 1.1], [0.0, 1.0, -2.0], 46, 0.0)),
  // 26 those were her last words (the empty bed; one crane falls)
  glide(25, cam(ROOM, [0.9, 1.45, 1.4], [0.0, 0.9, -2.0], 48, 0.0), cam(ROOM, [0.7, 1.35, 0.8], [0.0, 0.85, -2.0], 45, 0.0)),
  // 27 ten million cranes every year (the monument, looking up)
  glide(26, cam(PARK, [3.4, 1.4, 8.2], [0.0, 2.5, 0.0], 56, 0.0), cam(PARK, [3.0, 1.35, 7.2], [0.0, 2.7, 0.0], 56, 0.01)),
  // 28 for a little girl... (cranes into the sunset) ...who folded over a thousand paper cranes (back to the hook frame: loop)
  [K(S[27], cam(SEA, [0.0, 1.4, 3.0], [0.0, 3.0, -10], 54, 0.0)), K(S[27] + 0.02, cam(SEA, [0.0, 1.6, 2.4], [0.0, 4.0, -10], 56, 0.0), Math.max(0.5, KW.folded2 - 0.45 - S[27])),
    K(KW.folded2 - 0.4, LOOP_B, 0, true), K(KW.folded2 - 0.38, LOOP_A, Math.max(0.6, TOTAL_S - KW.folded2 + 0.38))],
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
/** gentle handheld breathing; the blast shakes the sky shot; rumble in the ruins */
export const shakeAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  if (id === 6) { const k = clamp01((t - KW.hiroshima - 0.4) / 0.2) * (1 - clamp01((t - KW.hiroshima - 1.0) / 0.8)); s += k * Math.sin(t * 57) * 0.25; }
  if (id === 7) s += Math.sin(t * 31) * 0.006;
  if (id === 9 && t > KW.leukemia - 0.2 && t < KW.leukemia + 0.6) s += Math.sin(t * 40) * 0.01;
  return s;
};

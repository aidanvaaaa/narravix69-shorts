// "The Dog Nobody Wanted" (true story, Ricks Clips format): shots, locations, the dog team's paths, camera.
// Every location is a real photographed 360 place (Poly Haven, CC0); blizzard shots add driving snow + whiteout fog.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./ttime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const TOWN: V3 = [0, 0, 0];       // Nome, at dusk
export const HOSP: V3 = [60, 0, 0];      // the sick kids
export const FIELD: V3 = [120, 0, 0];    // open snow: the frozen plane / the blizzard
export const TRAIL: V3 = [180, 0, 0];    // the forest trail (relay, Togo & Seppala)
export const HOUSE: V3 = [240, 0, 0];    // the house Togo escaped from
export const ICE: V3 = [300, 0, 0];      // the frozen sea
export const SHORE: V3 = [360, 0, 0];    // the shore (the ice breaks up behind them)
export const HILL: V3 = [420, 0, 0];     // the long run / the ending
export const PARK: V3 = [480, 0, 0];     // Central Park: the statue
export const PLANE: V3 = [540, 0, 0];    // the frozen plane (open snow)
export const ROOM: V3 = [600, 0, 0];     // the cosy room where the puppy runs wild
/** shots whose second half (after a cut) stands in another photo: [cut time, photo, column, tint] */
export const BD_SPLIT: Record<number, [number, string, number, string?]> = { 9: [KW.ran - 0.12, "snowy_forest_path_01", 0.5] };

export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["snow_field", 0.5, "#c8d4e6"], 2: ["childrens_hospital", 0.62], 3: ["snow_field", 0.5], 4: ["snowy_forest_path_01", 0.5], 5: ["snowy_forest_path_01", 0.75], 6: ["snowy_forest_path_01", 0.3],
  7: ["lythwood_room", 0.17], 8: ["winter_evening", 0.75], 9: ["snowy_forest_path_01", 0.2], 10: ["snow_field", 0.5, "#b8c4d8"], 11: ["winter_lake_01", 0.5, "#d8e0ec"], 12: ["winter_lake_01", 0.5, "#c8d2e2"],
  13: ["winter_river", 0.45], 14: ["winter_river", 0.95], 15: ["snowy_hillside", 0.5], 16: ["childrens_hospital", 0.62], 17: ["snowy_park_01", 0.5], 18: ["winter_evening", 0.2], 19: ["snowy_hillside", 0.5],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  winter_evening: { h: 1.75, r: 30 }, childrens_hospital: { h: 1.7, r: 10 }, snow_field: { h: 1.75, r: 60 }, snowy_forest_path_01: { h: 1.75, r: 30 },
  lythwood_room: { h: 1.7, r: 12 }, winter_lake_01: { h: 1.75, r: 80 }, winter_river: { h: 1.75, r: 60 }, snowy_hillside: { h: 1.75, r: 60 }, snowy_park_01: { h: 1.75, r: 40 },
};
/** how hard it snows (0 none .. 1 blizzard) and how white the air is */
export const STORM: Record<number, [number, number]> = { 1: [1, 0.55], 3: [0.25, 0], 4: [0.2, 0], 5: [0.2, 0], 6: [0.2, 0], 8: [0.15, 0], 9: [0.15, 0], 10: [1, 0.6], 11: [0.7, 0.35], 12: [1, 0.5], 13: [0.5, 0.15], 14: [0.45, 0.1], 15: [0.15, 0], 17: [0.2, 0], 18: [0.15, 0], 19: [0.1, 0] };

/** the dog team's run in a shot: lead dog at p0 + d * v * (t - t0) (d is normalised on use) */
export const TEAM: Record<number, { p0: V3; d: V3; v: number; t0: number }> = {
  1: { p0: [FIELD[0] - 1.0, 0, -8.5], d: [0.16, 0, 1], v: 2.9, t0: SCENES[0] },
  4: { p0: [TRAIL[0] - 6.5, 0, -2.6], d: [1, 0, 0.05], v: 2.6, t0: SCENES[3] },
  10: { p0: [FIELD[0] + 2.5, 0, -3.0], d: [-1, 0, -0.35], v: 1.6, t0: SCENES[9] },
  11: { p0: [ICE[0] + 4, 0, -2], d: [-1, 0, -1.3], v: 2.4, t0: SCENES[10] },
  12: { p0: [ICE[0] + 3, 0, -2.2], d: [-1, 0, -0.1], v: 2.0, t0: SCENES[11] },
  13: { p0: [SHORE[0] + 0.5, 0, -9], d: [-0.05, 0, 1], v: 2.6, t0: SCENES[12] },
  15: { p0: [HILL[0] - 7, 0, -4.5], d: [1, 0, 0.1], v: 2.4, t0: SCENES[14] },
};
export const teamLead = (id: number, t: number): V3 => {
  const T = TEAM[id]; if (!T) return [0, 0, 0];
  const n = Math.hypot(T.d[0], T.d[2]) || 1, u = Math.max(0, t - T.t0) * T.v;
  let p: V3 = [T.p0[0] + (T.d[0] / n) * u, 0, T.p0[2] + (T.d[2] / n) * u];
  if (id === 13) { const stop = clamp01((t - KW.shore - 0.3) / 0.01); if (stop > 0) { const u2 = (KW.shore + 0.3 - T.t0) * T.v; p = [T.p0[0] + (T.d[0] / n) * u2, 0, T.p0[2] + (T.d[2] / n) * u2]; } }
  return p;
};
export const teamDir = (id: number): V3 => { const T = TEAM[id]; if (!T) return [1, 0, 0]; const n = Math.hypot(T.d[0], T.d[2]) || 1; return [T.d[0] / n, 0, T.d[2] / n]; };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
/** a camera riding alongside the lead dog: side offset (perpendicular, + = left of travel), back offset, height */
const ride = (id: number, side: number, back: number, h: number, fov: number, lookAhead = 0.4, lookH = 0.55, roll = 0) => (t: number): Cam => {
  const p = teamLead(id, t), d = teamDir(id), sx = -d[2], sz = d[0];
  return { pos: [p[0] + sx * side - d[0] * back, h, p[2] + sz * side - d[2] * back], look: [p[0] + d[0] * lookAhead, lookH, p[2] + d[2] * lookAhead], fov, roll };
};

const CAMS: Key[][] = [
  // 1 HOOK: out of a whiteout, the team charges straight at the lens... ride alongside Togo on "a dog nobody wanted"
  [K(0, cam(FIELD, [-0.4, 0.55, 1.6], [-0.6, 0.7, -8], 50, 0.04)), K(0.02, cam(FIELD, [-0.25, 0.5, 1.2], [-0.5, 0.6, -6], 48, 0.06), 2.6),
    K(KW.dog - 0.15, ride(1, 1.4, -0.2, 0.75, 44, 0.3, 0.6, -0.04), 0, true)],
  // 2 Nome: the kids are sick, the medicine 700 miles away
  glide(1, cam(HOSP, [0.3, 1.25, 0.9], [-0.2, 0.95, -1.8], 52), cam(HOSP, [0.15, 1.25, 0.5], [-0.2, 0.95, -1.8], 50, 0.03)),
  // 3 flying was too risky in that cold (a frozen plane)
  glide(2, cam(PLANE, [2.4, 1.2, 2.6], [0, 1.1, -1.5], 52), cam(PLANE, [2.0, 1.15, 2.1], [0, 1.1, -1.5], 50, 0.03)),
  // 4 by dog sled: twenty teams, a relay across Alaska
  [K(S[3], cam(TRAIL, [-2.2, 0.8, 1.0], [-3.5, 0.7, -2.6], 54, 0.02)), K(S[3] + 0.02, (t) => { const p = teamLead(4, t); return { pos: [p[0] - 0.6, 0.85, 1.2], look: [p[0] + 0.4, 0.75, -2.6], fov: 52, roll: 0.02 }; }, 1.2)],
  // 5 Leonhard Seppala... and his lead dog, Togo
  glide(4, cam(TRAIL, [0.6, 1.1, 0.8], [0.1, 1.0, -1.6], 48, 0.03), cam(TRAIL, [0.4, 1.0, 0.3], [0.2, 0.8, -1.6], 44, 0.05)),
  // 6 Togo was small
  glide(5, cam(TRAIL, [0.2, 0.55, 0.9], [0.0, 0.55, -1.6], 50, -0.03), cam(TRAIL, [0.15, 0.5, 0.6], [0.0, 0.55, -1.6], 48, -0.02)),
  // 7 a wild puppy... given away
  glide(6, cam(ROOM, [0.15, 1.05, 1.25], [0, 0.85, -1.6], 56), cam(ROOM, [0.1, 1.0, 1.0], [0, 0.85, -1.6], 54, 0.03)),
  // 8 people laughed: "That dog? Pulling a sled?"
  glide(7, cam(TOWN, [0.3, 1.2, 0.9], [0, 1.35, -1.9], 50), cam(TOWN, [0.2, 1.25, 0.5], [0, 1.4, -1.9], 46, 0.03)),
  // 9 through a glass window... and miles back home
  glide2(8, cam(HOUSE, [0.55, 0.95, 1.6], [0.0, 1.05, -2.4], 54), cam(HOUSE, [0.45, 0.9, 1.1], [0.0, 1.0, -2.4], 52, -0.03), KW.ran - 0.12,
    cam(TRAIL, [2.0, 0.5, 0.8], [0.0, 0.4, -1.8], 52, 0.03), cam(TRAIL, [1.4, 0.5, 0.6], [-0.6, 0.4, -1.8], 50, 0.04)),
  // 10 twelve years old, staring into a blizzard / wind chill, 85 below (frosted face)
  [K(S[9], ride(10, -1.1, -0.7, 0.62, 42, 0.5, 0.62, 0.03)), K(KW.wind - 0.12, (t) => { const p = teamLead(10, t), d = teamDir(10); const sx = p[0] - d[0] * 3.7, sz = p[2] - d[2] * 3.7; return { pos: [sx + 0.9, 1.55, sz + 0.9], look: [sx, 1.5, sz], fov: 40, roll: -0.04 }; }, 0, true)],
  // 11 the shortcut: straight across the frozen sea (tiny team, vast ice)... if the ice broke
  glide(10, cam(ICE, [3.5, 4.5, 4.5], [0.5, 0, -4], 54, 0.02), cam(ICE, [2.6, 4.2, 3.8], [0, 0, -5], 52, 0.03)),
  // 12 the ice groaned (crack at our feet) / the wind screamed (Seppala) / Togo kept pulling (riding with him)
  [K(S[11], cam(ICE, [0.6, 0.35, 0.8], [0.2, 0.0, -1.2], 56, 0.06)), K(S[11] + 0.02, cam(ICE, [0.55, 0.32, 0.65], [0.2, 0.0, -1.2], 54, 0.08), 0.9),
    K(KW.screamed - 0.18, (t) => { const p = teamLead(12, t), d = teamDir(12); const sx = p[0] - d[0] * 3.7, sz = p[2] - d[2] * 3.7; return { pos: [sx + 0.2, 1.5, sz + 1.0], look: [sx, 1.5, sz], fov: 38, roll: 0.08 * Math.sin(t * 9) }; }, 0, true),
    K(KW.pulling - 0.45, ride(12, 0.9, -0.1, 0.55, 40, 0.3, 0.6, -0.05), 0, true)],
  // 13 they made it to shore (charging at us)
  glide(12, cam(SHORE, [0.2, 0.6, 1.2], [0.3, 0.7, -6], 50, 0.03), cam(SHORE, [0.25, 0.6, 1.0], [0.3, 0.7, -4], 48, 0.04)),
  // 14 hours later: the ice they crossed cracks apart and drifts out to sea (over their shoulders)
  glide(13, cam(SHORE, [0.55, 1.2, 2.5], [-0.15, 0.5, -4], 54), cam(SHORE, [0.45, 1.35, 2.3], [-0.15, 0.4, -5], 54, 0.02)),
  // 15 260 miles: the long run at sunrise (tracking)
  [K(S[14], ride(15, 2.4, -0.6, 0.9, 46, 0.6, 0.6, 0.02)), K(S[14] + 0.02, ride(15, 2.0, 0.4, 0.8, 44, 0.6, 0.6, 0.03), 1.4)],
  // 16 the medicine reached Nome... the outbreak was stopped
  glide(15, cam(HOSP, [0.3, 1.25, 0.9], [-0.2, 0.95, -1.8], 52), cam(HOSP, [0.15, 1.25, 0.5], [-0.2, 1.0, -1.8], 50, -0.03)),
  // 17 the statue in Central Park... went to Balto
  glide(16, cam(PARK, [0.6, 0.9, 1.4], [0, 1.6, -2.0], 54, 0.02), cam(PARK, [0.4, 0.95, 1.0], [0, 1.7, -2.0], 50, 0.03)),
  // 18 the newspapers made him the hero
  glide(17, cam(TOWN, [0.3, 1.15, 0.9], [0, 1.2, -1.8], 50), cam(TOWN, [0.2, 1.15, 0.5], [0, 1.2, -1.8], 48, 0.03)),
  // 19 every musher knew the truth... the dog nobody wanted saved them all (push into Togo's face)
  glide2(18, cam(HILL, [0.6, 1.1, 1.1], [0.35, 0.85, -1.6], 54), cam(HILL, [0.7, 1.05, 0.9], [0.55, 0.8, -1.6], 52, 0.02), KW.saved - 0.12,
    cam(HILL, [0.6, 0.62, -0.35], [-0.03, 0.55, -1.62], 40, -0.03), cam(HILL, [0.5, 0.6, -0.55], [-0.03, 0.55, -1.62], 37, -0.04)),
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
const KICKS = () => [at("wanted"), at("away"), at("laughed"), at("glass"), at("below"), at("gone"), at("groaned"), at("screamed"), at("cracked"), at("balto"), at("saved")];
export const shakeAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 8) s += (d % 2 ? -1 : 1) * (1 - d / 8) * 0.035; }
  if (id === 1 || id === 10 || id === 12) s += Math.sin(t * 37) * 0.008 + Math.sin(t * 23) * 0.006;   // storm buffeting
  return s;
};

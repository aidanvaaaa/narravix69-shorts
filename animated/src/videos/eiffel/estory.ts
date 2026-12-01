// "The Man Who Sold the Eiffel Tower (Twice)" (true story, Ricks Clips format): shots, locations, camera.
// Every location is a real photographed 360 room/place (Poly Haven, CC0); the cast stands 1.5-4 m from the lens.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./etime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const TOWER: V3 = [0, 0, 0];      // under the iron lattice
export const LOBBY: V3 = [60, 0, 0];     // the hotel lobby
export const SUITE: V3 = [120, 0, 0];    // the fancy suite (ballroom photo): desk + meeting table
export const HOME: V3 = [180, 0, 0];     // the Poissons' parlour
export const HALL: V3 = [240, 0, 0];     // the grand hall where he asks for the bribe
export const STREET: V3 = [300, 0, 0];   // Paris street
export const STATION: V3 = [360, 0, 0];  // the train to Vienna
export const POLICE: V3 = [420, 0, 0];   // police headquarters

export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["little_paris_under_tower", 0.5], 2: ["little_paris_under_tower", 0.2], 3: ["entrance_hall", 0.3], 4: ["entrance_hall", 0.55], 5: ["ballroom", 0.1],
  6: ["ballroom", 0.62], 7: ["ballroom", 0.62], 8: ["ballroom", 0.4], 9: ["lythwood_room", 0.62], 10: ["old_hall", 0.25], 11: ["old_hall", 0.25],
  12: ["cobblestone_parish_road", 0.5], 13: ["old_hall", 0.75], 14: ["ballroom", 0.62], 15: ["dresden_station_night", 0.5], 16: ["little_paris_under_tower", 0.8],
  17: ["little_paris_under_tower", 0.5], 18: ["mirrored_hall", 0.5], 19: ["ballroom", 0.62], 20: ["lythwood_room", 0.4], 21: ["little_paris_under_tower", 0.5],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  little_paris_under_tower: { h: 1.75, r: 20 }, entrance_hall: { h: 1.7, r: 14 }, ballroom: { h: 1.7, r: 14 }, lythwood_room: { h: 1.7, r: 12 },
  old_hall: { h: 1.75, r: 18 }, cobblestone_parish_road: { h: 1.75, r: 30 }, dresden_station_night: { h: 1.8, r: 40 }, mirrored_hall: { h: 1.75, r: 16 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });

/** looking straight up the iron lattice: the last frame (Poisson yanked skyward) and the first frame (loop) */
export const SKY = cam(TOWER, [0.1, 1.5, 1.2], [0.0, 6.0, -1.0], 60, 0.05);

const CAMS: Key[][] = [
  // 1 HOOK: whip down from the lattice to the handshake (a man selling the Eiffel Tower)
  [K(0, SKY), K(0.02, cam(TOWER, [0.5, 1.25, 1.2], [0, 1.35, -1.9], 54, 0.03), 0.9), K(0.95, cam(TOWER, [0.3, 1.25, 0.8], [0, 1.35, -1.9], 52, 0.02), S[1] - 0.95)],
  // 2 ...then he sold it again (new buyer, wink)
  glide(1, cam(TOWER, [-0.6, 1.2, 0.9], [0.1, 1.35, -1.9], 50, -0.03), cam(TOWER, [-0.4, 1.25, 0.5], [0.1, 1.4, -1.9], 48, -0.04)),
  // 3 his name was Victor Lustig
  glide(2, cam(LOBBY, [0.25, 1.2, 0.4], [0, 1.45, -1.6], 46, 0.03), cam(LOBBY, [0.15, 1.28, 0.0], [0, 1.48, -1.6], 42, 0.05)),
  // 4 reading the paper: the tower is rusting, costing a fortune
  glide(3, cam(LOBBY, [0.8, 1.3, 0.6], [-0.1, 1.4, -1.8], 52), cam(LOBBY, [0.45, 1.3, 0.0], [-0.1, 1.45, -1.8], 46, 0.03)),
  // 5 fake letters (stamping at the desk)... then the fancy suite, arms wide
  glide2(4, cam(SUITE, [3.5, 1.25, -0.6], [2.4, 1.0, -2.6], 48), cam(SUITE, [3.3, 1.2, -1.0], [2.4, 1.0, -2.6], 46, 0.03), KW.rented - 0.1,
    cam(SUITE, [0.6, 1.0, 1.6], [0, 1.6, -2.0], 62, -0.03), cam(SUITE, [0.3, 1.05, 1.0], [0, 1.6, -2.0], 60, 0.02)),
  // 6 six scrap dealers to a secret meeting (around the table)
  glide(5, cam(SUITE, [2.3, 1.65, 1.8], [0.25, 1.0, -1.6], 58), cam(SUITE, [1.9, 1.6, 1.4], [0.25, 1.0, -1.6], 56, 0.02)),
  // 7 "The government is selling the Eiffel Tower..." (Lustig, lip-synced) / "...you can't tell anyone" (dealers gasp)
  glide2(6, cam(SUITE, [0.3, 1.3, -0.6], [-0.05, 1.5, -2.55], 44, 0.03), cam(SUITE, [0.2, 1.32, -0.9], [-0.05, 1.5, -2.55], 42, 0.04), KW.tell - 0.1,
    cam(SUITE, [0.1, 1.55, 1.7], [0, 1.15, -1.4], 58, -0.02), cam(SUITE, [0.05, 1.52, 1.35], [0, 1.15, -1.4], 56, -0.03)),
  // 8 André Poisson wanted it badly
  glide(7, cam(SUITE, [1.4, 1.3, -0.05], [1.0, 1.45, -1.45], 42, -0.03), cam(SUITE, [1.35, 1.33, -0.3], [1.0, 1.47, -1.45], 38, -0.05)),
  // 9 his wife wasn't buying it (lip-synced, arms crossed)
  glide(8, cam(HOME, [0.4, 1.25, 0.6], [-0.2, 1.45, -1.6], 48, 0.02), cam(HOME, [0.25, 1.3, 0.2], [-0.25, 1.48, -1.6], 44, 0.04)),
  // 10 so Lustig did something genius (smirk close-up)
  glide(9, cam(HALL, [-0.1, 1.35, -0.6], [-0.45, 1.48, -1.9], 40, 0.04), cam(HALL, [-0.15, 1.38, -0.8], [-0.45, 1.5, -1.9], 37, 0.05)),
  // 11 he leaned in... and asked for a bribe
  glide(10, cam(HALL, [0.3, 1.2, 0.8], [0.05, 1.35, -1.9], 50), cam(HALL, [0.2, 1.25, 0.3], [0.05, 1.4, -1.9], 46, -0.03)),
  // 12 everyone knew officials took bribes (street) / a con man would never ask (Lustig wags a finger)
  glide2(11, cam(STREET, [0.6, 1.2, 1.2], [0, 1.3, -2.0], 56), cam(STREET, [0.3, 1.2, 0.8], [0, 1.3, -2.0], 54, 0.02), KW.con - 0.12,
    cam(STREET, [2.6, 1.3, 0.2], [2.4, 1.45, -1.6], 42, 0.04), cam(STREET, [2.55, 1.32, -0.05], [2.4, 1.47, -1.6], 40, 0.05)),
  // 13 so the bribe made it look real (envelope changes hands)
  glide(12, cam(HALL, [0.2, 1.2, 0.6], [0.0, 1.3, -1.9], 48), cam(HALL, [0.1, 1.22, 0.25], [0.0, 1.32, -1.9], 46, 0.02)),
  // 14 Poisson paid for the tower, paid the bribe
  glide(13, cam(SUITE, [0.8, 1.3, 1.9], [0, 1.25, -1.2], 50), cam(SUITE, [0.55, 1.3, 1.45], [0, 1.28, -1.2], 48, -0.02)),
  // 15 ...and Lustig was on a train to Vienna with a suitcase full of cash
  glide(14, cam(STATION, [0.9, 1.15, 1.4], [-0.3, 1.2, -2.0], 54, 0.03), cam(STATION, [0.4, 1.15, 0.9], [-0.6, 1.25, -2.0], 52, 0.05)),
  // 16 Poisson, so embarrassed he never told the police
  glide(15, cam(TOWER, [0.4, 1.2, 0.6], [0, 1.35, -1.8], 48), cam(TOWER, [0.25, 1.25, 0.25], [0, 1.4, -1.8], 44, 0.03)),
  // 17 months later: back in Paris, sold it again
  glide(16, cam(TOWER, [1.2, 1.15, 1.0], [-0.2, 1.3, -1.9], 54, -0.02), cam(TOWER, [0.8, 1.2, 0.6], [-0.2, 1.35, -1.9], 52, 0.02)),
  // 18 this time the buyer went straight to the police
  glide(17, cam(POLICE, [0.6, 1.25, 0.8], [0, 1.35, -1.8], 50), cam(POLICE, [0.4, 1.25, 0.4], [0, 1.38, -1.8], 48, 0.03)),
  // 19 ...but Lustig was already gone (empty suite)
  glide(18, cam(SUITE, [0.3, 1.4, 2.3], [0, 1.1, -1.8], 58), cam(SUITE, [0.2, 1.38, 1.8], [0, 1.1, -1.8], 56, 0.03)),
  // 20 his wife was right the whole time
  glide(19, cam(HOME, [0.35, 1.25, 0.5], [-0.25, 1.45, -1.6], 46, -0.03), cam(HOME, [0.2, 1.3, 0.15], [-0.25, 1.48, -1.6], 42, -0.04)),
  // 21 "Poisson" means fish... and he took the bait (hooked and yanked up the tower = frame 0)
  [K(S[20], cam(TOWER, [0.25, 1.15, 0.6], [0, 1.45, -1.8], 46)), K(S[20] + 0.02, cam(TOWER, [0.15, 1.2, 0.3], [0, 1.5, -1.8], 44, 0.02), KW.took2 - S[20] - 0.1),
    K(KW.took2 + 0.15, SKY, end(20) - KW.took2 - 0.2)],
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
const KICKS = () => [at("again"), at("rusting"), at("anyone"), at("sure"), at("bribe"), at("cash"), at("police2"), at("gone"), at("bait")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 7) s += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.03; }
  return s;
};

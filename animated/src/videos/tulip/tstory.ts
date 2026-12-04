// "Tulip Mania" (Holland 1636-37): places, moods, cameras, depth of field.
// Camera language: the flying camera of The Dancing Plague (dive from the sky, land on faces on the key word, rise back
// to the first frame) + the reference angles: low close-ups looking up past a character, cobble-level dollies along
// the street, a fly through the tavern window, quick whip-pans (motion-blurred in post.ts), slight dutch tilts.
import { SCENES, KW, TOTAL_S } from "./ttime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);
export const endOf = (id: number) => end(id - 1);

export const TOWN: V3 = [0, 0, 0];      // the canal town: square, canal, tavern (with its room), shops, mansion, clock tower
export const FIELD: V3 = [400, 0, 0];   // the moonlit tulip field, windmill, soil cutaway, the hero tulip
const FIELD_SHOTS = [4, 10, 23, 24, 25];
export const placeOf = (id: number): V3 => (FIELD_SHOTS.includes(id) ? FIELD : TOWN);
/** shots inside the tavern (warm interior lighting) */
export const INSIDE = [11, 15, 17, 18, 19, 20];
/** winter (February 1637): snow */
export const SNOW = [16, 21, 22];

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam, dur = 0.8, cut = false): Key => ({ t, dur, cut, c: () => c });
const S = SCENES;
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
/** a whip: the camera snaps from wherever it is to c over d seconds (post.ts adds the motion blur) */
const W = (t: number, c: Cam, d = 0.24): Key => ({ t, dur: d, c: () => c });
const cr = (a: number, b: number, c: number, d: number, u: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
const cr3 = (A: V3, B: V3, C: V3, D: V3, u: number): V3 => [cr(A[0], B[0], C[0], D[0], u), cr(A[1], B[1], C[1], D[1], u), cr(A[2], B[2], C[2], D[2], u)];
const flyAt = (wp: [number, Cam][], t: number): Cam => {
  if (t <= wp[0][0]) return wp[0][1]; if (t >= wp[wp.length - 1][0]) return wp[wp.length - 1][1];
  let i = 0; while (i < wp.length - 2 && t > wp[i + 1][0]) i++;
  const P = (k: number) => wp[Math.max(0, Math.min(wp.length - 1, k))][1];
  const raw = (t - wp[i][0]) / (wp[i + 1][0] - wp[i][0]);
  const first = i === 0, last = i === wp.length - 2;
  const u = first && last ? smooth(raw) : first ? raw * raw * (1.5 - 0.5 * raw) : last ? 1 - (1 - raw) * (1 - raw) * (1.5 - 0.5 * (1 - raw)) : raw;
  const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
  return { pos: cr3(a.pos, b.pos, c.pos, d.pos, u), look: cr3(a.look, b.look, c.look, d.look, u), fov: cr(a.fov, b.fov, c.fov, d.fov, u), roll: cr(a.roll ?? 0, b.roll ?? 0, c.roll ?? 0, d.roll ?? 0, u) };
};
const FLY = (wp: [number, Cam][]): Key[] => [{ t: wp[0][0], cut: true, c: (t) => flyAt(wp, t) }];
const T = TOWN, F = FIELD;
/** the night sky over the canal town where the film starts and ends */
export const SKY_A = cam(T, [26, 44, 58], [-2, 6, -10], 52, -0.04);
// the barter: one continuous flight around the pile in the square for shots 13-14
const BARTER_FLY: [number, Cam][] = [[S[12], cam(T, [-3.6, 1.15, -4.7], [-4, 1.0, -7], 40, 0.03)], [KW.oxen + 0.1, cam(T, [-1.4, 2.0, -2.0], [-4.4, 1.2, -8.8], 50, 0.02)],
  [KW.sheep, cam(T, [-1.0, 2.5, -0.4], [-4.4, 1.1, -9.4], 52, 0)], [KW.cheese, cam(T, [-6.6, 2.4, -1.4], [-4.6, 1.0, -9.6], 52, -0.02)], [KW.bed + 0.1, cam(T, [-8.6, 2.2, -4.2], [-4.6, 1.0, -9.6], 50, -0.03)],
  [KW.silver - 0.3, cam(T, [-6.2, 1.9, -4.4], [-4.0, 0.95, -7.4], 46, -0.02)]];
const CUP_A = cam(T, [-3.2, 1.25, -5.6], [-3.6, 1.0, -6.9], 36, 0.02), CUP_B = cam(T, [-3.3, 1.22, -5.95], [-3.6, 1.0, -6.9], 34, 0.02);

const CAMS: Key[][] = [
  // 1 HOOK: A single flower cost more than a house. (dive from the night sky to a low angle under the scale)
  FLY([[S[0], SKY_A], [0.95, cam(T, [9, 18, 20], [0, 3, 2], 52, -0.06)], [1.8, cam(T, [2.8, 3.0, 11.5], [0, 2.1, 4], 48, 0)],
    [KW.house + 0.02, cam(T, [3.1, 2.0, 11.6], [0, 1.9, 4], 46, 0.05)], [S[1], cam(T, [2.85, 1.95, 11.0], [0, 1.9, 4], 44, 0.06)]]),
  // 2 Holland, 1636. (the canal at night, lamps in the water, the clock tower)
  glide(1, cam(T, [-4.6, 2.2, -14.6], [16, 5.0, -25], 54, -0.03), cam(T, [-3.6, 2.4, -15.1], [16, 5.5, -25], 54, -0.03)),
  // 3 Tulips are the hottest thing in the country. (cobble-level dolly toward the tulip stall)
  FLY([[S[2], cam(T, [1.4, 0.45, 2.6], [6.5, 1.2, -6], 46, 0.07)], [end(2), cam(T, [4.4, 0.85, -2.0], [6.5, 1.35, -6], 42, 0.03)]]),
  // 4 And the rarest ones have flames painted across their petals. (macro, the field at night)
  glide(3, cam(F, [0.62, 0.5, 1.45], [0, 0.58, 0], 34, 0.02), cam(F, [0.26, 0.6, 0.62], [0, 0.63, 0], 32, 0.04)),
  // 5 The most famous, the Semper Augustus, (low angle on the glass case outside the flower shop)
  glide(4, cam(T, [10.1, 1.45, 11.4], [12.5, 1.55, 9.4], 42, 0.05), cam(T, [10.5, 1.45, 11.0], [12.5, 1.55, 9.4], 40, 0.05)),
  // 6 was priced like a mansion on an Amsterdam canal. (whip from the case across the canal to the mansion, then crane up)
  [K(S[5], cam(T, [10.5, 1.45, 11.0], [12.5, 1.55, 9.4], 40, 0.05)), W(KW.priced - 0.05, cam(T, [3.8, 1.7, -11.6], [2.3, 6.5, -27.5], 50, -0.03), 0.3),
    K(KW.priced + 0.3, cam(T, [2.9, 2.6, -13.0], [2.3, 7.5, -27.5], 50, 0), end(5) - KW.priced - 0.3)],
  // 7 So everyone wants in. (low by the stall, the whole town rushing at us)
  glide(6, cam(T, [5.8, 0.5, -4.0], [-0.5, 1.3, 7], 50, 0.08), cam(T, [5.3, 0.6, -3.1], [-0.5, 1.3, 7], 48, 0.06)),
  // 8 Bakers. Weavers. Chimney sweeps. (whip-pans along the left row)
  [K(S[7], cam(T, [-9.2, 1.45, 11.9], [-12.7, 1.5, 10.3], 40, 0.03)), K(S[7] + 0.02, cam(T, [-9.6, 1.45, 11.5], [-12.7, 1.5, 10.3], 38, 0.03), KW.weavers - S[7] - 0.2),
    W(KW.weavers - 0.16, cam(T, [-9.1, 1.45, 6.8], [-12.2, 1.45, 5.5], 40, -0.03)), W(KW.chimney - 0.16, cam(T, [-9.7, 1.0, 11.0], [-12.5, 2.4, 13.4], 46, 0.07)),
    K(KW.chimney + 0.1, cam(T, [-9.9, 0.95, 10.8], [-12.5, 2.5, 13.4], 46, 0.07), end(7) - KW.chimney)],
  // 9 They meet in taverns at night and trade bulbs (fly across the square and in through the tavern window)
  FLY([[S[8], cam(T, [-5.5, 2.7, -3.2], [-14, 2.3, 0.1], 50, -0.04)], [KW.night, cam(T, [-12.4, 1.8, 0.15], [-16, 1.75, 0.1], 48, 0)],
    [KW.trade + 0.1, cam(T, [-15.2, 1.72, 0.3], [-18.45, 1.3, -1.7], 48, 0.02)], [end(8), cam(T, [-15.5, 1.66, 0.15], [-18.45, 1.3, -1.7], 47, 0.02)]]),
  // 10 that are still buried in the ground. (down into the cutaway ditch)
  FLY([[S[9], cam(F, [3, 2.6, 11.5], [3, 0, 6], 48, 0)], [KW.buried + 0.05, cam(F, [3.1, 0.25, 9.3], [3, -0.4, 6], 46, 0.02)], [end(9), cam(F, [3.05, -0.32, 8.3], [3, -0.45, 6], 44, 0.02)]]),
  // 11 They never even see the flower. (a trader frowns at his paper contract)
  glide(10, cam(T, [-15.5, 1.58, -0.9], [-18.0, 1.5, 0.4], 40, 0.03), cam(T, [-16.0, 1.56, -0.5], [-18.0, 1.5, 0.4], 38, 0.03)),
  // 12 They call it the wind trade. (contracts blow out of the window into the night, low angle outside)
  glide(11, cam(T, [-7.2, 1.5, 3.8], [-13, 2.5, 0.4], 50, 0.05), cam(T, [-7.8, 1.55, 3.2], [-13, 2.6, 0.4], 50, 0.05)),
  // 13-14 One bulb was said to be worth oxen, pigs, sheep, wine, beer, cheese, a bed... and a silver cup.
  FLY(BARTER_FLY), [...FLY(BARTER_FLY), K(KW.silver - 0.3, CUP_A, 0.4), K(KW.silver + 0.12, CUP_B, end(13) - KW.silver)],
  // 15 Prices double. Then double again. (the chalkboard in the tavern)
  [K(S[14], cam(T, [-17.3, 1.62, -2.6], [-18.2, 1.95, 2.9], 46, 0.02)), K(S[14] + 0.02, cam(T, [-17.5, 1.66, -1.8], [-18.2, 1.95, 2.9], 44, 0.02), KW.double2 - S[14] - 0.2),
    K(KW.double2 - 0.1, cam(T, [-17.7, 1.75, -0.6], [-18.2, 2.0, 2.9], 40, 0.04), end(14) - KW.double2)],
  // 16 Then, February 1637. Haarlem. (snow on the canal, from the bridge)
  glide(15, cam(T, [-7, 3.4, -20.8], [16, 4.5, -23], 52, 0.02), cam(T, [-5.8, 3.5, -21.2], [16, 5, -23], 52, 0.02)),
  // 17 A normal auction. (behind the crowd, the auctioneer by the fire)
  glide(16, cam(T, [-15.2, 2.2, 0.2], [-21.4, 1.6, -0.8], 50, 0), cam(T, [-15.7, 2.1, -0.1], [-21.4, 1.6, -0.8], 48, 0)),
  // 18 The seller calls out the price... (low angle on the auctioneer, bulb held high)
  glide(17, cam(T, [-19.4, 1.15, -0.2], [-21.5, 1.95, -0.8], 38, 0.06), cam(T, [-19.85, 1.2, -0.35], [-21.5, 1.95, -0.8], 36, 0.07)),
  // 19 and nobody bids. (reverse: the silent crowd)
  glide(18, cam(T, [-21.1, 1.9, -0.9], [-16.2, 1.2, 0.0], 46, 0), cam(T, [-20.7, 1.82, -0.8], [-16.2, 1.2, 0.0], 44, -0.02)),
  // 20 Not one person. (close on the sweating seller)
  glide(19, cam(T, [-19.3, 1.55, -2.9], [-21.0, 1.52, -2.25], 36, 0), cam(T, [-19.65, 1.54, -2.75], [-21.0, 1.52, -2.25], 34, 0.02)),
  // 21 Panic spreads overnight. (low dutch angle, people running through the snow)
  glide(20, cam(T, [-4.6, 0.6, 1.6], [2, 1.4, -8], 50, -0.1), cam(T, [-3.6, 0.8, 0.2], [2, 1.4, -8], 50, -0.12)),
  // 22 Within days, the bulbs are almost worthless. (the quay: bulbs into the canal)
  glide(21, cam(T, [-2.2, 1.6, -13.2], [1.8, 0.9, -19], 46, 0.02), cam(T, [-1.5, 1.5, -14.0], [1.8, 0.9, -19], 44, 0.03)),
  // 23 And the twist? (back to the field: the flamed tulip)
  glide(22, cam(F, [0.95, 0.72, 1.7], [0, 0.6, 0], 36, -0.02), cam(F, [0.62, 0.68, 1.1], [0, 0.62, 0], 34, -0.02)),
  // 24 Those beautiful flames on the petals came from a virus. (push into the petal)
  [K(S[23], cam(F, [0.42, 0.68, 0.62], [0, 0.63, 0], 32, 0)), K(S[23] + 0.02, cam(F, [0.32, 0.67, 0.48], [0, 0.635, 0.02], 30, 0.02), KW.virus - S[23] - 0.1),
    K(KW.virus - 0.05, cam(F, [0.24, 0.66, 0.36], [0, 0.635, 0.03], 28, 0.03), end(23) - KW.virus)],
  // 25 The flowers everyone fought over... were sick. (the tulip wilts)
  glide(24, cam(F, [0.85, 0.55, 1.35], [0, 0.45, 0], 36, 0), cam(F, [0.65, 0.5, 1.05], [0, 0.42, 0], 34, -0.02)),
  // 26 Historians still argue about how many people were really ruined. (two scholars under a lamp by the canal)
  glide(25, cam(T, [-7.4, 1.62, -10.6], [-10.7, 1.5, -14.8], 44, 0), cam(T, [-7.9, 1.6, -11.2], [-10.7, 1.5, -14.8], 42, 0.02)),
  // 27 But the lesson stuck. (the scale again, low angle)
  glide(26, cam(T, [3.2, 1.9, 11.8], [0, 1.85, 4], 46, 0.05), cam(T, [2.9, 1.88, 11.2], [0, 1.85, 4], 44, 0.06)),
  // 28 Because back in 1637... (rise from the scale back to the sky of the first frame)
  FLY([[S[27], cam(T, [2.9, 1.88, 11.2], [0, 1.85, 4], 44, 0.06)], [KW.y1637b, cam(T, [6, 9, 18], [0, 3, 2], 50, -0.02)], [end(27), SKY_A]]),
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
/** lens blur strength per shot (max blur radius in px at 1080 wide): close-ups 12-16, mediums 8-11, wides 0-4 */
export const DOF: Record<number, number> = { 1: 6, 2: 3, 3: 11, 4: 16, 5: 14, 6: 6, 7: 10, 8: 12, 9: 8, 10: 9, 11: 13, 12: 9, 13: 9, 14: 9, 15: 11, 16: 3, 17: 9, 18: 13,
  19: 10, 20: 15, 21: 9, 22: 10, 23: 16, 24: 16, 25: 15, 26: 12, 27: 9, 28: 5 };
/** small impact shakes on the punch words */
export const shakeAt = (f: number) => { const t = f / FPS; let s = Math.sin(t * 0.9) * 0.003 + Math.sin(t * 1.7) * 0.0015;
  for (const [t0, a] of [[KW.house, 0.05], [KW.double, 0.025], [KW.again, 0.03], [KW.bids, 0.04], [KW.worthless, 0.045], [KW.virus, 0.025], [KW.sick, 0.02]] as [number, number][]) { const u = t - t0; if (u > 0 && u < 0.5) s += a * (1 - u / 0.5) * Math.sin(u * 70); }
  return s; };

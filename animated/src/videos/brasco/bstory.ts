// "Donnie Brasco" (New York 1976-81): places, cameras, depth of field. Built like Tulip Mania: the flying camera
// (dive from the sky down the street, land on faces on the key words, rise back to the first frame) + reference angles
// (low close-ups, sidewalk-level dollies, a fly-in through the lounge window, whip-pans, dutch tilts).
import { SCENES, KW, TOTAL_S } from "./btime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);
export const endOf = (id: number) => end(id - 1);

export const TOWN: V3 = [0, 0, 0];      // the Brooklyn street, the lounge (with its room and back room), the social club
export const OFFICE: V3 = [400, 0, 0];  // the FBI field office, 1976
export const placeOf = (id: number): V3 => ([3, 4, 5].includes(id) ? OFFICE : TOWN);
/** shots inside (warm/practical lighting): the lounge and back room, the office */
export const INSIDE = [3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 21, 23];
export const BACKROOM = [10, 11, 13, 15, 16, 17, 21, 23];

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam, dur = 0.8, cut = false): Key => ({ t, dur, cut, c: () => c });
const S = SCENES;
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.6, end(i) - S[i] - 0.02))];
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
const T = TOWN, OF = OFFICE;
/** high above the end of the street, looking down it toward the lounge (first and last frame) */
export const SKY_A = cam(T, [62, 46, 3], [0, 5, -4], 52, -0.03);
// where Donnie stands outside the lounge in the first and last shots
export const DOOR: V3 = [-0.9, 0, -5.6];

const CAMS: Key[][] = [
  // 1 HOOK: For almost six years, one of the Mafia's most trusted men was an FBI agent. (dive down the street, land on Donnie)
  FLY([[S[0], SKY_A], [1.7, cam(T, [32, 16, 1.5], [0, 4, -4], 50, -0.05)], [3.1, cam(T, [7, 3.2, 0.5], [-0.9, 2.2, -5], 48, 0)],
    [KW.fbi, cam(T, [-0.55, 1.64, -2.5], [-0.9, 1.62, -5.6], 40, 0.03)], [S[1], cam(T, [-0.65, 1.62, -3.05], [-0.9, 1.62, -5.6], 38, 0.04)]]),
  // 2 New York, 1976. (eye level down the street: neon, steam, a cab)
  glide(1, cam(T, [8, 1.7, 2.4], [-20, 3.2, -1.2], 50, -0.03), cam(T, [6.8, 1.8, 2.1], [-20, 3.4, -1.2], 50, -0.03)),
  // 3 Agent Joe Pistone gets a new name. (the FBI office)
  glide(2, cam(OF, [0.7, 1.62, 0.8], [0.4, 1.5, -3.0], 44, 0), cam(OF, [0.55, 1.6, 0.1], [0.4, 1.5, -3.0], 42, 0.02)),
  // 4 Donnie Brasco. Jewel thief. (down on the desk: the new ID, then the jewels)
  glide(3, cam(OF, [-0.15, 1.32, -1.4], [-0.4, 0.8, -2.25], 40, 0.04), cam(OF, [-0.2, 1.24, -1.6], [-0.4, 0.8, -2.25], 36, 0.05)),
  // 5 No badge. No backup. (the badge goes in the drawer; empty desks)
  [K(S[4], cam(OF, [-0.5, 1.4, -1.0], [0.1, 0.95, -2.4], 40, 0.02)), K(S[4] + 0.02, cam(OF, [-0.4, 1.38, -1.25], [0.1, 0.92, -2.4], 38, 0.02), KW.backup - S[4] - 0.2),
    W(KW.backup - 0.15, cam(OF, [1.2, 1.7, -0.6], [-3.0, 1.1, 0.8], 46, -0.03), 0.28), K(KW.backup + 0.2, cam(OF, [1.0, 1.7, -0.4], [-3.0, 1.1, 0.8], 46, -0.03), end(4) - KW.backup)],
  // 6 Just a fake ID and a story. (low on the sidewalk, Donnie walks alone)
  glide(5, cam(T, [8.4, 0.45, -3.2], [3.8, 1.35, -5.4], 46, 0.07), cam(T, [7.2, 0.55, -3.3], [2.6, 1.4, -5.4], 46, 0.06)),
  // 7 He hangs around mob bars for months... (in through the lounge window)
  FLY([[S[6], cam(T, [-2.3, 1.95, -1.6], [-2.3, 1.8, -9], 48, 0)], [KW.bars, cam(T, [-2.3, 1.78, -6.5], [-2.5, 1.4, -11], 46, 0)],
    [KW.months, cam(T, [-1.9, 1.68, -8.7], [-2.4, 1.3, -11.6], 44, 0.02)], [end(6), cam(T, [-1.3, 1.6, -9.5], [-2.1, 1.3, -11.7], 42, 0.03)]]),
  // 8 until a wiseguy named Lefty Ruggiero takes him under his wing.
  glide(7, cam(T, [0.7, 1.62, -9.5], [-2.0, 1.3, -11.3], 42, 0.02), cam(T, [0.45, 1.6, -9.7], [-2.0, 1.3, -11.3], 40, 0.03)),
  // 9 Lefty vouches for him. (the booth of wiseguys)
  glide(8, cam(T, [-0.7, 1.7, -7.8], [2.8, 1.25, -9.2], 50, -0.02), cam(T, [-0.4, 1.68, -7.9], [2.8, 1.25, -9.2], 48, -0.02)),
  // 10 And in the Mafia, that means if Donnie's a rat... (the back room, slow push from the doorway)
  glide(9, cam(T, [2.8, 1.7, -15.85], [-0.2, 1.15, -17.6], 50, 0.03), cam(T, [2.4, 1.62, -16.05], [-0.2, 1.15, -17.6], 46, 0.05)),
  // 11 Lefty pays with his life. (close on Lefty under the lamp)
  glide(10, cam(T, [-1.55, 1.6, -15.95], [-2.6, 1.58, -17.0], 36, 0.04), cam(T, [-1.7, 1.6, -16.1], [-2.6, 1.58, -17.0], 34, 0.06)),
  // 12 Donnie climbs. (low angle outside the social club)
  glide(11, cam(T, [21.7, 0.45, -3.0], [21.2, 1.9, -5.6], 46, -0.06), cam(T, [21.6, 0.5, -3.4], [21.2, 1.95, -5.6], 44, -0.07)),
  // 13 He meets the bosses. (whip into the back room table)
  [K(S[12], cam(T, [2.9, 1.75, -15.9], [4.2, 1.4, -18.0], 46, 0)), W(KW.bosses - 0.2, cam(T, [2.8, 1.85, -15.9], [0, 1.0, -17.6], 50, 0.03), 0.26), K(KW.bosses + 0.1, cam(T, [2.6, 1.8, -16.0], [0, 1.0, -17.6], 48, 0.03), end(12) - KW.bosses)],
  // 14 He learns the rules. (Lefty wags a finger at the bar)
  glide(13, cam(T, [0.55, 1.62, -9.65], [-2.0, 1.4, -11.3], 40, 0), cam(T, [0.35, 1.6, -9.8], [-2.0, 1.4, -11.3], 38, 0.02)),
  // 15 Captain Sonny Black even wants to make him an official member. (low angle on Sonny)
  glide(14, cam(T, [0.2, 0.95, -15.95], [0.7, 1.85, -18.5], 40, -0.05), cam(T, [0.25, 1.0, -16.2], [0.7, 1.9, -18.5], 38, -0.06)),
  // 16 Then Sonny gives Donnie a job. (across the table)
  glide(15, cam(T, [2.7, 1.6, -15.9], [-0.3, 1.3, -17.3], 48, 0.02), cam(T, [2.4, 1.55, -16.05], [-0.3, 1.3, -17.3], 46, 0.02)),
  // 17 Kill a rival. (extreme close on Donnie)
  glide(16, cam(T, [-0.3, 1.62, -16.15], [-1.0, 1.58, -16.9], 34, -0.04), cam(T, [-0.36, 1.61, -16.22], [-1.0, 1.58, -16.9], 32, -0.06)),
  // 18 The FBI pulls him out. (low on the street: the black sedan)
  glide(17, cam(T, [4.2, 1.45, -5.5], [0.6, 1.15, -2.3], 48, 0.04), cam(T, [3.8, 1.45, -5.3], [0.6, 1.15, -2.3], 46, 0.04)),
  // 19 And then they tell the Mafia who Donnie really was. (agents at the lounge door)
  glide(18, cam(T, [3.8, 1.6, -2.6], [1.4, 1.55, -6.0], 46, 0), cam(T, [3.4, 1.6, -3.0], [1.4, 1.55, -6.0], 44, 0.02)),
  // 20 Sonny Black couldn't believe it. (close on Sonny under the neon)
  glide(19, cam(T, [0.95, 1.62, -4.7], [0.4, 1.65, -6.6], 34, 0.03), cam(T, [0.82, 1.63, -5.0], [0.4, 1.65, -6.6], 32, 0.05)),
  // 21 Weeks later, he vanished. (the empty back room)
  glide(20, cam(T, [2.9, 1.7, -15.85], [0, 1.0, -17.4], 48, 0), cam(T, [2.5, 1.6, -16.05], [0, 1.0, -17.4], 44, 0.02)),
  // 22 Killed for letting Donnie in. (a newspaper on the wet street, the neon flickering)
  glide(21, cam(T, [-1.6, 0.4, -1.0], [-0.6, 0.3, -3.6], 44, 0.05), cam(T, [-1.4, 0.45, -1.5], [-0.6, 0.3, -3.6], 42, 0.06)),
  // 23 The mob put a half-million-dollar contract on Donnie's head. (high over the back-room table)
  glide(22, cam(T, [0.7, 2.6, -15.9], [0, 0.8, -17.4], 46, 0), cam(T, [0.6, 2.45, -16.1], [0, 0.8, -17.4], 42, 0.03)),
  // 24 His work helped send over a hundred mobsters to prison. (police lights on the street)
  glide(23, cam(T, [4.2, 1.6, -0.4], [0, 1.3, -4.2], 48, -0.02), cam(T, [3.7, 1.6, -0.8], [0, 1.3, -4.2], 46, -0.02)),
  // 25 And the Mafia never forgot. (Lefty alone outside the lounge, the neon dies)
  glide(24, cam(T, [-0.3, 1.62, -2.5], [-0.9, 1.62, -5.6], 40, 0), cam(T, [-0.45, 1.62, -3.0], [-0.9, 1.62, -5.6], 38, 0.02)),
  // 26 Because for almost six years... (rise back up the street to the sky of the first frame)
  FLY([[S[25], cam(T, [-0.45, 1.62, -3.0], [-0.9, 1.62, -5.6], 38, 0.02)], [KW.six, cam(T, [12, 7, 0.5], [-1, 3, -5], 48, -0.03)], [end(25), SKY_A]]),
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
export const DOF: Record<number, number> = { 1: 6, 2: 3, 3: 10, 4: 15, 5: 13, 6: 11, 7: 8, 8: 12, 9: 10, 10: 11, 11: 15, 12: 10, 13: 9, 14: 13, 15: 12, 16: 11, 17: 16, 18: 9, 19: 10, 20: 15,
  21: 12, 22: 13, 23: 10, 24: 7, 25: 12, 26: 5 };
export const shakeAt = (f: number) => { const t = f / FPS; let s = Math.sin(t * 0.9) * 0.003 + Math.sin(t * 1.7) * 0.0015;
  for (const [t0, a] of [[KW.fbi, 0.04], [KW.rat, 0.025], [KW.life, 0.04], [KW.kill, 0.05], [KW.vanished, 0.03], [KW.half, 0.035]] as [number, number][]) { const u = t - t0; if (u > 0 && u < 0.5) s += a * (1 - u / 0.5) * Math.sin(u * 70); }
  return s; };

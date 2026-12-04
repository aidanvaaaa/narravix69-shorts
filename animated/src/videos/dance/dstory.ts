// "The Dancing Plague of 1518" (Strasbourg; Ricks Clips history format): places, moods, cameras.
import { SCENES, KW, TOTAL_S } from "./dtime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);
export const endOf = (id: number) => end(id - 1);

export const TOWN: V3 = [0, 0, 0];     // Strasbourg: the market square, the cathedral, half-timbered houses, the guildhall, the stage
export const MTN: V3 = [300, 0, 0];    // the mountain road and the shrine chapel
export const PLACE: Record<number, V3> = { 1: TOWN, 2: TOWN, 3: TOWN, 4: TOWN, 5: TOWN, 6: TOWN, 7: TOWN, 8: TOWN, 9: TOWN, 10: TOWN, 11: TOWN, 12: TOWN, 13: TOWN, 14: TOWN,
  15: MTN, 16: MTN, 17: MTN, 18: TOWN, 19: TOWN, 20: TOWN };

export type Mood = "day" | "lapse" | "hot" | "mtn" | "late" | "sunset" | "dusk";
export const SHOT_MOOD: Record<number, Mood> = { 1: "day", 2: "day", 3: "day", 4: "day", 5: "lapse", 6: "day", 7: "day", 8: "day", 9: "day", 10: "day", 11: "day", 12: "day",
  13: "hot", 14: "hot", 15: "mtn", 16: "late", 17: "sunset", 18: "dusk", 19: "dusk", 20: "day" };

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
  const first = i === 0, last = i === wp.length - 2;
  const u = first && last ? smooth(raw) : first ? raw * raw * (1.5 - 0.5 * raw) : last ? 1 - (1 - raw) * (1 - raw) * (1.5 - 0.5 * (1 - raw)) : raw;
  const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
  return { pos: cr3(a.pos, b.pos, c.pos, d.pos, u), look: cr3(a.look, b.look, c.look, d.look, u), fov: cr(a.fov, b.fov, c.fov, d.fov, u), roll: cr(a.roll ?? 0, b.roll ?? 0, c.roll ?? 0, d.roll ?? 0, u) };
};
const FLY = (wp: [number, Cam][]): Key[] => [{ t: wp[0][0], cut: true, c: (t) => flyAt(wp, t) }];
// the sky over Strasbourg's rooftops where the film starts and ends (so the last frame flows into the first)
export const SKY_A = cam(TOWN, [-26, 52, 58], [-2, 10, -16], 54, 0.05);
const T = TOWN, MT = MTN;

const CAMS: Key[][] = [
  // 1 HOOK: A whole city started dancing... and couldn't stop. (dive from the sky into the square, front-on to Frau Troffea)
  FLY([[S[0], SKY_A], [1.1, cam(T, [-7, 24, 13], [0, 3, -8], 52, 0.1)], [2.1, cam(T, [-2.6, 5.2, 13], [0, 1.6, -3], 50, 0.05)],
    [KW.stop - 0.1, cam(T, [0.5, 1.6, 4.4], [0, 1.5, -1.6], 44, 0)], [S[1], cam(T, [0.3, 1.55, 3.6], [0, 1.5, -1.6], 42, -0.02)]]),
  // 2 Strasbourg. July. (the square and the cathedral, an ordinary market day)
  glide(1, cam(T, [5, 2.4, 14], [0, 7, -30], 56, 0), cam(T, [4.0, 2.8, 12.0], [0, 7.5, -30], 56, 0)),
  // 3 A woman named Frau Troffea steps into the street and starts to dance
  [K(S[2], cam(T, [-5.4, 1.65, -0.6], [-11.4, 1.6, -4.2], 46, 0)), K(S[2] + 0.02, cam(T, [-6.2, 1.6, -1.4], [-10.6, 1.45, -4.1], 44, 0), KW.dance - S[2] - 0.2),
    K(KW.dance - 0.1, cam(T, [-6.6, 1.55, -2.0], [-9.6, 1.4, -4.0], 42, 0.02), end(2) - KW.dance + 0.1)],
  // 4 No music. No reason. (she dances alone, neighbours stare)
  glide(3, cam(T, [-6.0, 1.5, -1.6], [-9.5, 1.4, -4.1], 40, 0), cam(T, [-6.5, 1.5, -2.2], [-9.5, 1.4, -4.1], 38, 0.02)),
  // 5 She dances for days. (time-lapse orbit, day -> night -> day)
  FLY([[S[4], cam(T, [2.8, 1.75, -2.0], [0, 1.35, -6], 44, 0.02)], [S[4] + 1.0, cam(T, [0.2, 1.8, -1.5], [0, 1.35, -6], 44, 0)], [end(4), cam(T, [-2.6, 1.75, -2.2], [0, 1.35, -6], 44, -0.02)]]),
  // 6 Within a week, dozens of people have joined her
  glide(5, cam(T, [0, 2.4, 6.5], [0, 1.4, -6], 48, 0), cam(T, [0, 2.2, 4.6], [0, 1.4, -6], 46, 0)),
  // 7 By the end of the month, the records say hundreds (rise over the packed square)
  FLY([[S[6], cam(T, [0, 2.2, 5.0], [0, 1.4, -6], 48, 0)], [KW.hundreds, cam(T, [0, 12, 13], [0, 0, -9], 54, 0.02)], [end(6), cam(T, [2, 19, 16], [0, 0, -11], 56, 0.03)]]),
  // 8 They dance until their shoes wear through. Until their feet bleed. (down at the cobbles)
  glide(7, cam(T, [0.4, 0.6, 1.0], [0, 0.55, -4], 48, 0), cam(T, [0.3, 0.55, 0.4], [0, 0.5, -4], 46, 0.02)),
  // 9 They beg for help... but their bodies won't stop
  glide(8, cam(T, [0, 1.55, 3.4], [0, 1.45, -2], 40, 0), cam(T, [0, 1.52, 2.8], [0, 1.45, -2], 38, 0)),
  // 10 So the city leaders call the doctors. Their diagnosis? Hot blood. (before the cathedral)
  [K(S[9], cam(T, [1.4, 1.7, -19.4], [-0.6, 1.5, -26], 46, 0)), K(S[9] + 0.02, cam(T, [1.0, 1.65, -20.6], [-0.7, 1.5, -26], 44, 0), KW.hot - S[9] - 0.25),
    K(KW.hot - 0.15, cam(T, [0.2, 1.6, -22.2], [-0.9, 1.55, -26], 40, 0.02), end(9) - KW.hot)],
  // 11 And the cure... is more dancing. (the doctor's finger goes up)
  glide(10, cam(T, [-0.4, 1.6, -23.2], [-1.1, 1.6, -26], 38, 0), cam(T, [-0.55, 1.62, -23.7], [-1.1, 1.6, -26], 36, 0.02)),
  // 12 They open the guildhalls. They build a wooden stage. They hire musicians, and strong men to hold the dancers up.
  FLY([[S[11], cam(T, [6.0, 1.9, -13.0], [12.5, 2.2, -14.2], 46, 0)], [KW.open + 0.7, cam(T, [5.0, 2.1, -12.2], [12.5, 2.0, -14.4], 48, 0.02)],
    [KW.stage + 0.1, cam(T, [0.6, 2.7, -6.6], [5.5, 1.0, -14], 50, 0)], [KW.musicians + 0.2, cam(T, [3.0, 2.0, -8.8], [5.5, 1.9, -14.4], 44, -0.02)],
    [KW.strong + 0.2, cam(T, [-0.4, 1.8, -6.2], [2.0, 1.4, -11.6], 44, 0.02)], [end(11), cam(T, [-0.6, 2.3, -4.6], [2.6, 1.4, -12], 48, 0)]]),
  // 13 It only makes things worse. Some accounts say dancers collapsed in the heat.
  [K(S[12], cam(T, [-2.0, 2.2, -1.0], [2.0, 1.4, -12], 48, 0)), K(S[12] + 0.02, cam(T, [-1.4, 2.0, -3.0], [2.0, 1.3, -12], 46, 0), KW.collapsed - S[12] - 0.3),
    K(KW.collapsed - 0.15, cam(T, [0.4, 1.4, -6.2], [1.2, 0.8, -10.4], 42, 0.02), 0.05, true), K(KW.collapsed - 0.1, cam(T, [0.5, 1.35, -6.7], [1.2, 0.75, -10.4], 40, 0.03), end(12) - KW.collapsed)],
  // 14 So the city bans music. (the scroll)
  glide(13, cam(T, [3.1, 1.6, -8.4], [4.6, 1.6, -13.2], 44, 0), cam(T, [3.25, 1.6, -9.1], [4.6, 1.6, -13.2], 42, 0.02)),
  // 15 They load the dancers onto wagons and take them to a mountain shrine (fly up the road to the chapel)
  FLY([[S[14], cam(MT, [3.6, 2.2, 10.5], [0, 1.2, 0], 48, 0)], [KW.wagons, cam(MT, [3.2, 2.4, 5.5], [0, 1.2, -4], 48, 0.02)], [KW.mountain, cam(MT, [2.2, 7.5, 3.0], [0, 4, -40], 52, 0.03)],
    [end(14), cam(MT, [0.8, 3.0, -24], [0, 2.6, -40], 48, 0)]]),
  // 16 There, they're given red shoes, and prayed over. (the shrine door)
  glide(15, cam(MT, [-2.4, 1.6, -32.6], [0, 1.25, -38.4], 44, 0), cam(MT, [-1.9, 1.55, -33.6], [0, 1.25, -38.4], 42, 0)),
  // 17 And slowly... it stops. (close on Frau Troffea at sunset)
  glide(16, cam(MT, [0.3, 1.5, -34.4], [0, 1.35, -37.4], 38, 0), cam(MT, [0.2, 1.45, -35.0], [0, 1.3, -37.4], 36, 0)),
  // 18 No one knows why it happened. (the empty square at dusk, one worn shoe)
  glide(17, cam(T, [0.2, 1.1, 2.4], [0, 0.9, -8], 46, 0), cam(T, [0.1, 1.0, 1.4], [0, 0.85, -8], 44, 0)),
  // 19 Some blame panic after years of famine and disease. Others blame moldy bread.
  [K(S[18], cam(T, [0.6, 1.7, 0.6], [-0.25, 1.9, -7], 46, 0)), K(S[18] + 0.02, cam(T, [0.4, 1.7, -0.6], [-0.25, 1.95, -7], 44, 0), KW.moldy - S[18] - 0.3),
    K(KW.moldy - 0.2, cam(T, [0.1, 2.2, -4.2], [-0.3, 2.6, -7], 40, 0.02), end(18) - KW.moldy + 0.2)],
  // 20 But for one summer, in 1518... (front-on to her dancing, then fly back up to the sky of the first frame)
  FLY([[S[19], cam(T, [0.4, 1.55, 3.4], [0, 1.5, -1.6], 42, 0)], [S[19] + 0.7, cam(T, [0.3, 1.6, 3.8], [0, 1.5, -1.6], 43, 0)], [KW.y1518, cam(T, [-4, 10, 12], [0, 2, -6], 50, 0.06)], [end(19), SKY_A]]),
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
/** small impact shakes on the punch words */
export const shakeAt = (f: number) => { const t = f / FPS; let s = Math.sin(t * 0.9) * 0.004 + Math.sin(t * 1.7) * 0.002;
  for (const [t0, a] of [[KW.stop, 0.05], [KW.stop2, 0.035], [KW.worse, 0.035], [KW.collapsed, 0.02], [KW.bans, 0.05]] as [number, number][]) { const u = t - t0; if (u > 0 && u < 0.5) s += a * (1 - u / 0.5) * Math.sin(u * 70); }
  return s; };

// "The Man Who Thought Lemon Juice Made Him Invisible" (true story, Ricks Clips format): shots, locations, camera.
// Every location is a real photographed 360 place (Poly Haven, CC0); the cast stands 1.5-4 m from the lens.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./jtime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const BANK: V3 = [0, 0, 0];        // the bank lobby (teller counter, security cameras)
export const COPS: V3 = [60, 0, 0];       // the robbery squad's office
export const KITCHEN: V3 = [120, 0, 0];   // Wheeler's kitchen
export const VAULT: V3 = [180, 0, 0];     // the second bank (vault)
export const NEWS: V3 = [240, 0, 0];      // the TV news studio
export const INTERRO: V3 = [300, 0, 0];   // the interview room
export const HALL: V3 = [360, 0, 0];      // the university lecture hall
export const SECCAM: V3 = [0.55, 2.55, -2.35]; // the security camera he smiles into

export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["cinema_lobby", 0.5], 2: ["small_empty_room_4", 0.6], 3: ["blinds", 0.35], 4: ["blinds", 0.75], 5: ["blinds", 0.35], 6: ["blinds", 0.35], 7: ["blinds", 0.75],
  8: ["cinema_lobby", 0.25], 9: ["bank_vault", 0.6], 10: ["tv_studio", 0.36], 11: ["small_empty_room_2", 0.55], 12: ["small_empty_room_2", 0.3], 13: ["blinds", 0.35],
  14: ["school_hall", 0.25], 15: ["school_hall", 0.25], 16: ["small_empty_room_4", 0.6], 17: ["cinema_lobby", 0.5],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  cinema_lobby: { h: 1.75, r: 20 }, small_empty_room_4: { h: 1.7, r: 10 }, blinds: { h: 1.7, r: 10 }, bank_vault: { h: 1.75, r: 14 },
  tv_studio: { h: 1.75, r: 16 }, small_empty_room_2: { h: 1.7, r: 10 }, school_hall: { h: 1.75, r: 22 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });

/** the security camera's view: looking down into his grinning, juice-soaked face (first and last frame: the loop) */
export const SECVIEW = cam(BANK, [0.45, 2.4, -2.1], [0.0, 1.45, -1.25], 38, 0.06);

const CAMS: Key[][] = [
  // 1 HOOK: the security camera's view of his grin... whip back: no mask, smiling right at it
  [K(0, SECVIEW), K(0.02, cam(BANK, [-0.6, 1.1, 1.7], [0.1, 1.55, -1.6], 54, -0.03), 0.95), K(1.0, cam(BANK, [-0.45, 1.12, 1.25], [0.1, 1.6, -1.6], 52, -0.02), S[1] - 1.0)],
  // 2 the police found out why... and couldn't stop laughing
  glide(1, cam(COPS, [0.5, 1.2, 0.9], [0, 1.3, -2.0], 54), cam(COPS, [0.3, 1.2, 0.5], [0, 1.32, -2.0], 52, 0.03)),
  // 3 McArthur Wheeler and his secret weapon: lemon juice
  glide(2, cam(KITCHEN, [0.35, 1.15, 0.6], [0, 1.45, -1.7], 48, 0.03), cam(KITCHEN, [0.2, 1.2, 0.15], [0, 1.5, -1.7], 44, 0.05)),
  // 4 lemon juice = invisible ink... so rub it on your face
  glide(3, cam(KITCHEN, [0.9, 1.25, 0.7], [0, 1.35, -1.7], 50), cam(KITCHEN, [0.5, 1.28, 0.2], [0, 1.42, -1.7], 46, -0.03)),
  // 5 but he wasn't stupid: he tested it first
  glide(4, cam(KITCHEN, [-0.1, 1.35, -0.6], [0, 1.5, -1.7], 40, 0.04), cam(KITCHEN, [-0.12, 1.38, -0.8], [0, 1.52, -1.7], 37, 0.05)),
  // 6 face full of lemon juice, the instant camera, SNAP
  glide(5, cam(KITCHEN, [0.6, 1.2, 0.6], [0, 1.4, -1.7], 48, -0.02), cam(KITCHEN, [0.4, 1.22, 0.2], [0, 1.45, -1.7], 44, 0.03)),
  // 7 the photo: no face in it. PROOF.
  glide(6, cam(KITCHEN, [0.3, 1.3, -0.4], [0.1, 1.38, -1.7], 42), cam(KITCHEN, [0.25, 1.32, -0.6], [0.1, 1.4, -1.7], 40, 0.03)),
  // 8 into the bank: eyes burning, squinting... smiling at every camera
  glide(7, cam(BANK, [1.2, 1.15, 1.5], [-0.2, 1.4, -1.8], 54), cam(BANK, [0.8, 1.2, 1.0], [-0.1, 1.5, -1.8], 52, 0.02)),
  // 9 a second bank: same smile
  glide(8, cam(VAULT, [0.4, 1.2, 0.8], [0, 1.4, -1.8], 50, 0.03), cam(VAULT, [0.25, 1.25, 0.35], [0, 1.45, -1.8], 46, 0.05)),
  // 10 that night: the footage all over the news... crystal clear
  glide2(9, cam(NEWS, [0.1, 1.3, 1.3], [0.1, 1.45, -2.4], 54), cam(NEWS, [0.1, 1.32, 0.9], [0.1, 1.5, -2.4], 52), KW.crystal - 0.15,
    cam(NEWS, [0.75, 1.75, -0.7], [0.75, 1.75, -2.6], 44), cam(NEWS, [0.75, 1.75, -1.1], [0.75, 1.75, -2.6], 40, 0.02)),
  // 11 police show him the tapes: total shock
  glide(10, cam(INTERRO, [0.4, 1.25, 1.0], [0.1, 1.3, -1.9], 52), cam(INTERRO, [0.25, 1.25, 0.6], [0.1, 1.32, -1.9], 50, -0.03)),
  // 12 "But I wore the juice!"
  [K(S[11], cam(INTERRO, [-0.4, 1.38, -0.75], [-0.45, 1.5, -1.85], 40), 0, true), K(S[11] + 0.02, cam(INTERRO, [-0.42, 1.4, -0.95], [-0.45, 1.52, -1.85], 37, 0.04), end(11) - S[11])],
  // 13 You see: that instant camera was aimed at the ceiling (tilt up with it)
  glide2(12, cam(KITCHEN, [0.5, 1.2, 0.5], [0, 1.4, -1.7], 50), cam(KITCHEN, [0.35, 1.22, 0.15], [0, 1.45, -1.7], 48), KW.aimed - 0.1,
    cam(KITCHEN, [0.3, 1.3, -0.2], [0, 1.9, -1.6], 50, 0.03), cam(KITCHEN, [0.25, 1.4, -0.4], [0, 3.6, -1.2], 54, 0.05)),
  // 14 Professor David Dunning reads about him... what if some people are too clueless to know they're clueless?
  glide(13, cam(HALL, [0.35, 1.25, 0.7], [0, 1.45, -1.7], 48), cam(HALL, [0.2, 1.3, 0.3], [0, 1.5, -1.7], 44, 0.03)),
  // 15 the study: one of the most famous ideas in psychology
  glide(14, cam(HALL, [1.4, 1.95, 1.7], [-0.2, 1.35, -2.3], 56, -0.02), cam(HALL, [1.1, 1.9, 1.3], [-0.2, 1.4, -2.3], 54, 0.02)),
  // 16 so the police were right to laugh
  glide(15, cam(COPS, [-0.4, 1.2, 0.8], [0.1, 1.3, -2.0], 50), cam(COPS, [-0.25, 1.22, 0.4], [0.1, 1.32, -2.0], 48, -0.03)),
  // 17 lemon juice didn't make him invisible... it made him famous (flashes) -> the security camera's view (= frame 0)
  [K(S[16], cam(BANK, [-0.45, 1.15, 1.0], [0.0, 1.55, -1.25], 50)), K(S[16] + 0.02, cam(BANK, [-0.3, 1.2, 0.6], [0.0, 1.55, -1.25], 48, 0.02), KW.made - S[16] - 0.05),
    K(KW.made + 0.05, SECVIEW, end(16) - KW.made - 0.15)],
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
const KICKS = () => [at("cameras"), at("laughing"), at("proof"), at("smile"), at("crystal"), at("shock"), at("juice2"), at("clueless2"), at("famous2")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 7) s += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.03; }
  return s;
};

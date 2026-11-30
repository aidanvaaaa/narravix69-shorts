// "60 Seconds to Tsunami": shot plan, world clock and camera keys. Every shot starts on its narration line; key actions
// land 2 frames before their word. Shot 1 is a flash-forward hook (the wave over the city) while the question is asked.
import { SCENES, KW, TOTAL_S } from "./ttime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

/** story clock for the world: the hook shot shows the world as it is just before impact */
export const worldT = (t: number, id: number) => (id === 1 ? 39.2 + t * 0.12 : t);

// ---- the sea ----
export const SHORE0 = -80;
/** where the ocean's edge is (z): pulls back a mile, then comes back as the wave */
export const shoreZ = (te: number) => {
  if (te < KW.slams) {
    if (te < 36.6) return lerp(SHORE0, -900, ease(te, KW.gone - 0.7, KW.gone + 0.5));
    return waveZ(te);
  }
  return SHORE0;
};
export const waveZ = (te: number) => lerp(-900, -95, Math.pow(clamp01((te - 36.6) / (KW.slams - 36.6)), 1.6));
export const waveH = (te: number) => {
  if (te < KW.wall - 0.1) return 0;
  if (te < 36.6) return lerp(0, 62, ease(te, KW.wall - 0.1, KW.horizon));
  if (te < KW.slams) return lerp(62, 50, (te - 36.6) / (KW.slams - 36.6));
  return lerp(50, 0, ease(te, KW.slams, KW.slams + 0.8));
};
/** flood after impact: water rolls up the beach and the first street, then stops (knee deep) */
export const floodFront = (te: number) => lerp(-95, 52, 1 - Math.pow(1 - clamp01((te - KW.slams - 0.15) / (KW.stops - KW.slams - 0.15)), 2.2));
export const floodY = (te: number) => (te < KW.slams ? -1 : lerp(0.05, 0.55, ease(te, KW.slams, KW.stops)));

// ---- cars in the crash ----
export const crashA = (t: number): { p: V3; ry: number } => {
  const tc = at("crash");
  if (t < tc) return { p: [lerp(-46, -2.1, clamp01((t - 18.0) / (tc - 18.0))), 0, 14], ry: 0 };
  const k = ease(t, tc, tc + 0.6); return { p: [lerp(-2.1, 2.6, k), 0, lerp(14, 15.6, k)], ry: 0.75 * k };
};
export const crashB = (t: number): { p: V3; ry: number } => {
  const tc = at("crash");
  if (t < tc) return { p: [1.6, 0, lerp(62, 16.4, clamp01((t - 18.0) / (tc - 18.0)))], ry: Math.PI / 2 };
  const k = ease(t, tc, tc + 0.5); return { p: [lerp(1.6, 2.4, k), 0, lerp(16.4, 18.6, k)], ry: Math.PI / 2 - 0.4 * k };
};
export const crashC = (t: number): { p: V3; ry: number } => {
  const t2 = at("crash") + 0.75;
  return { p: [1.7, 0, t < t2 ? lerp(70, 23.6, clamp01((t - 18.6) / (t2 - 18.6))) : lerp(23.6, 23.2, ease(t, t2, t2 + 0.3))], ry: Math.PI / 2 };
};

// ---- people paths ----
/** TV man: bursts out of the electronics store and sprints up the sidewalk */
export const tvMan = (t: number): V3 => {
  const t0 = 21.35;
  if (t < t0) return [12.6, 0, 44];
  const u = t - t0; return [lerp(12.6, 10, clamp01(u / 0.5)), 0, 44 + Math.max(0, u - 0.3) * 5.2];
};
/** grandma overtakes the crowd running up the street (shot 8) */
export const RUN_V = 3.6, GRAN_V = 6.4;
export const granZ = (t: number) => 60 + (t - SCENES[7]) * GRAN_V;

// ---- cameras ----
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });

const CAMS: Key[][] = [
  // 1 HOOK: street level, the wave towering over the beach, people running at the lens
  [K(0, { pos: [2.5, 1.3, 72], look: [0, 16, -40], fov: 62, roll: 0.06 }), K(0.01, { pos: [1.5, 1.5, 58], look: [0, 18, -40], fov: 58, roll: -0.03 }, 4.3)],
  // 2 sirens on a sunny beach, nobody moves
  [K(SCENES[1], { pos: [9, 2.2, 9], look: [2, 1.2, -24], fov: 50 }), K(at("drill") - 0.3, { pos: [6.5, 1.7, 0.5], look: [3, 1.3, -12], fov: 46 }, 0.6)],
  // 3 the surfer and the ocean (behind him), then a hard cut to his face on "gone"
  [K(SCENES[2], { pos: [13, 1.5, -70], look: [6, 1.2, -170], fov: 48 }), K(at("gone") - 0.06, { pos: [7.2, 1.5, -86.5], look: [10, 1.45, -78], fov: 44 }, 0, true)],
  // 4 a mile of exposed seabed from high up, then the flopping fish
  [K(SCENES[3], { pos: [26, 34, 4], look: [0, 0, -330], fov: 54 }), K(at("fish") - 0.06, (t) => { const u = t - at("fish"); return { pos: [1.3 - u * 0.35, 0.5, -115.8], look: [0.2 - u * 0.25, 0.2, -120.5], fov: 46 }; }, 0, true)],
  // 5 the city panics: the crowd runs at the camera
  [K(SCENES[4], { pos: [7.1, 1.55, 33.6], look: [8.55, 1.25, 30], fov: 40 }), K(SCENES[4] + 0.05, { pos: [7.3, 1.5, 33.0], look: [8.55, 1.25, 30], fov: 38 }, 1.3),
   K(at("panics") - 0.04, { pos: [1.0, 1.5, 46], look: [0.5, 1.5, 10], fov: 56, roll: 0.04 }, 0, true), K(at("panics"), { pos: [1.0, 1.5, 48], look: [0.5, 1.5, 10], fov: 56, roll: -0.03 }, 1.1)],
  // 6 cars crash into cars at the corner
  [K(SCENES[5], { pos: [11, 2.6, 33], look: [0, 0.8, 16.5], fov: 46 }), K(at("crash"), { pos: [9.5, 2.2, 30], look: [0.5, 0.8, 16.5], fov: 42, roll: -0.05 }, 0.25)],
  // 7 the TV man sprints out of the electronics store
  [K(SCENES[6], (t) => { const m = tvMan(t); return { pos: [7.2, 1.45, Math.max(48.5, m[2] + 4.6)], look: [m[0] + 0.3, 1.2, m[2]], fov: 46 }; })],
  // 8 grandma outruns everyone (tracking side-on)
  [K(SCENES[7], (t) => { const z = granZ(t); return { pos: [7.6, 1.35, z - 0.6], look: [0, 1.1, z + 0.6], fov: 48 }; })],
  // 9 traffic jam: people running over the car roofs
  [K(SCENES[8], (t) => ({ pos: [9.8, 2.8, 150 + (t - SCENES[8]) * 1.6], look: [0, 1.8, 166 + (t - SCENES[8]) * 1.6], fov: 50 }))],
  // 10 the wall of water rises on the horizon (looking down the street to the sea)
  [K(SCENES[9], { pos: [0, 4.5, 118], look: [0, 9, -400], fov: 46 }), K(at("taller"), { pos: [0, 4.0, 100], look: [0, 14, -400], fov: 50 }, 2.4)],
  // 11 everyone makes it to the rooftops: crane up a building
  [K(SCENES[10], { pos: [-4, 3, 22], look: [16, 8, 40], fov: 56 }), K(SCENES[10] + 0.1, { pos: [5, 27.5, 21], look: [14, 22.6, 33], fov: 50 }, 2.2)],
  // 12 three - two - one: hard cuts
  [K(SCENES[11], { pos: [14.5, 23.9, 27.4], look: [15.5, 24.3, 30.5], fov: 42, roll: 0.05 }),
   K(at("two") - 0.04, { pos: [16, 24.5, 24], look: [0, 30, -100], fov: 58, roll: -0.04 }, 0, true),
   K(at("one") - 0.04, { pos: [3, 0.7, -60], look: [0, 30, -100], fov: 70, roll: 0.06 }, 0, true)],
  // 13 the wave slams into the beach, rolls up the first street ... then knee deep
  [K(SCENES[12], { pos: [16, 26, 30], look: [0, 2, -70], fov: 56 }), K(at("rolls"), { pos: [14, 22, 34], look: [0, 0, -5], fov: 54 }, 1.4),
   K(at("knee") - 0.06, { pos: [3.2, 0.95, 31], look: [0.5, 0.45, 22], fov: 46 }, 0, true)],
  // 14 the whole city stares down from the roofs
  [K(SCENES[13], { pos: [9, 25.5, 60], look: [-6, 16, 34], fov: 60 }), K(SCENES[13] + 0.1, { pos: [8, 24.8, 56], look: [-6, 16.5, 33], fov: 58 }, 2.2)],
  // 15 the man wades back for his TV ... it's gone
  [K(SCENES[14], { pos: [6.5, 1.5, 54], look: [10, 1.0, 47], fov: 48 }), K(at("gone2") - 0.1, { pos: [8.3, 1.55, 50.2], look: [10, 1.3, 47.5], fov: 42 }, 0.35)],
  // 16 grandma took it
  [K(SCENES[15], { pos: [-13.4, 21.6, 35.6], look: [-16, 21.4, 31.6], fov: 44, roll: 0.03 })],
];

const CREEP = 0.04;
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), keys = CAMS[s.id - 1];
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k].t) i = k;
  let c = keys[i].c(t);
  if (i > 0 && !keys[i].cut) {
    const k = smooth((t - keys[i].t) / (keys[i].dur ?? 0.8)), p = keys[i - 1].c(t);
    c = { pos: lerp3(p.pos, c.pos, k), look: lerp3(p.look, c.look, k), fov: lerp(p.fov, c.fov, k), roll: lerp(p.roll ?? 0, c.roll ?? 0, k) };
  }
  const d = Math.min(0.1, CREEP * (t - keys[i].t));
  return { ...c, pos: lerp3(c.pos, c.look, d) };
};
/** impact shakes (flip sign every frame, decay over 7 frames) */
const KICKS = [at("crash"), at("slams"), at("panics")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 8) s += (d % 2 ? -1 : 1) * (1 - d / 8) * (k === at("slams") ? 0.35 : 0.12); }
  return s;
};

/** the countdown the narrator calls out: 60 .. 0 */
const CD: [number, number][] = [[0, 60], [KW.sixty, 60], [KW.fifty, 50], [KW.forty, 40], [KW.thirty, 30], [KW.twenty, 20], [KW.ten, 10], [KW.three, 3], [KW.two, 2], [KW.one, 1], [KW.slams, 0]];
export const countdown = (t: number) => {
  for (let i = CD.length - 1; i >= 0; i--) if (t >= CD[i][0]) {
    if (i === CD.length - 1 || i === 0) return CD[i][1];
    const [t0, v0] = CD[i], [t1, v1] = CD[i + 1];
    return Math.max(v1 + 1, Math.ceil(v0 - (v0 - v1) * (t - t0) / (t1 - t0)));
  }
  return 60;
};

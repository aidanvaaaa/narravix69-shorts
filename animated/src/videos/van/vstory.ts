// "What If You Turned Into Your Mom's Minivan?" (Ricks Clips "what if" format): shots, places, cameras.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./vtime";
import { smooth, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const DRIVE: V3 = [0, 0, 0];    // the driveway at dusk: mom's minivan
export const LOT: V3 = [60, 0, 0];     // the school parking lot
export const CITY: V3 = [120, 0, 0];   // downtown: the battle
// battle layout (CITY-relative)
export const POS = { van: [-1.5, 0, -3] as V3, mixer: [3.2, 0, -8.5] as V3, sportsA: [0.4, 0, -3.6] as V3, sportsB: [1.7, 0, -6.4] as V3, truckA: [-3.6, 0, -5] as V3, truckB: [0.2, 0, -8.2] as V3, wall: [3.2, 0, -12] as V3 };

export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["twilight_sunset", 0.15], 2: ["twilight_sunset", 0.7],
  3: ["suburban_parking_area", 0.52], 4: ["suburban_parking_area", 0.38], 5: ["suburban_parking_area", 0.7], 6: ["suburban_parking_area", 0.5], 7: ["suburban_parking_area", 0.5],
  8: ["suburban_parking_area", 0.5], 9: ["suburban_parking_area", 0.38], 10: ["suburban_parking_area", 0.38],
  11: ["potsdamer_platz", 0.4], 12: ["potsdamer_platz", 0.35, "#8a8494"], 13: ["potsdamer_platz", 0.4, "#8a8494"], 14: ["potsdamer_platz", 0.45, "#8a8494"], 15: ["potsdamer_platz", 0.4, "#8a8494"],
  16: ["potsdamer_platz", 0.3, "#8a8494"], 17: ["potsdamer_platz", 0.55, "#8a8494"], 18: ["potsdamer_platz", 0.55, "#8a8494"], 19: ["potsdamer_platz", 0.4, "#8a8494"], 20: ["potsdamer_platz", 0.35, "#8a8494"],
  21: ["potsdamer_platz", 0.55, "#8a8494"], 22: ["potsdamer_platz", 0.35, "#9a94a4"], 23: ["urban_street_04", 0.4], 24: ["urban_street_04", 0.25],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  twilight_sunset: { h: 1.7, r: 40 }, suburban_parking_area: { h: 1.7, r: 60 }, potsdamer_platz: { h: 1.75, r: 80 }, urban_street_04: { h: 1.75, r: 50 },
};
export const DARK: Record<number, number> = { 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 0.8 };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const push = (i: number, a: Cam, b: Cam, tc: number, c: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0.25)];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });
const P = POS;
/** an orbit around a point (for the transformations) */
const orbit = (o: V3, c: V3, r: number, h: number, a0: number, a1: number, t0: number, dur: number, lookY: number, fov: number) => (t: number) => {
  const k = smooth((t - t0) / dur), a = a0 + (a1 - a0) * k; return { pos: O(o, [c[0] + Math.sin(a) * r, h, c[2] + Math.cos(a) * r]), look: O(o, [c[0], lookY, c[2]]), fov };
};

const CAMS: Key[][] = [
  // 1 HOOK: slap the van, FLASH, you get sucked into it
  push(0, cam(DRIVE, [1.2, 1.35, 3.6], [-0.3, 1.0, -2.0], 50, 0.03), cam(DRIVE, [1.0, 1.3, 3.0], [-0.3, 1.0, -2.0], 48, 0.03), KW.touched - 0.2, cam(DRIVE, [2.6, 1.6, 4.6], [0.2, 1.1, -2.4], 50, -0.02)),
  // 2 ...and you just touched your mom's minivan (your face on the windshield, mom waves)
  glide(1, cam(DRIVE, [3.4, 1.5, 3.6], [0.7, 1.2, -2.6], 50, -0.02), cam(DRIVE, [3.0, 1.45, 2.9], [0.7, 1.2, -2.6], 46, -0.03)),
  // 3 everyone else got lucky (kids slap cars, flashes)
  glide(2, cam(LOT, [0, 2.6, 9.5], [0, 1.1, -3.2], 60), cam(LOT, [0, 2.5, 8.6], [0, 1.1, -3.2], 58, 0.02)),
  // 4 your best friend: a sports car
  [K(S[3], orbit(LOT, [-3, 0, -3], 6.2, 1.5, -0.5, 0.15, S[3], end(3) - S[3], 1.6, 52))],
  // 5 the bully: a monster truck
  [K(S[4], orbit(LOT, [3.2, 0, -3.5], 9.0, 1.6, 0.5, -0.1, S[4], end(4) - S[4], 2.6, 54))],
  // 6 and when you transform (fast orbit)
  [K(S[5], orbit(LOT, [0, 0, -3], 6.4, 1.6, -0.9, 0.2, S[5], end(5) - S[5], 1.7, 54))],
  // 7 a beige minivan robot with a cupholder chest (tilt down to the cups)
  [K(S[6], cam(LOT, [0.3, 3.2, 1.6], [0, 2.9, -3], 50)), K(S[6] + 0.02, cam(LOT, [0.25, 2.9, 1.2], [0, 2.85, -3], 48), 1.0), K(KW.cup - 0.2, cam(LOT, [0.15, 2.1, -1.3], [0, 1.85, -3], 40, 0.03), 0.4)],
  // 8 the bumper sticker: MY CHILD IS AN HONOR STUDENT (close), then up to your face
  glide2(7, cam(LOT, [0.0, 1.66, -1.85], [0.0, 1.62, -3], 40), cam(LOT, [0.0, 1.64, -2.05], [0.0, 1.62, -3], 36, 0.02), KW.student + 0.15, cam(LOT, [0.1, 2.95, -1.35], [0.0, 2.95, -3], 38, -0.03), cam(LOT, [0.08, 2.95, -1.5], [0.0, 2.95, -3], 36, -0.04)),
  // 9 the bully laughs so hard he falls over
  glide(8, cam(LOT, [2.0, 2.4, 5.5], [4.4, 2.0, -3.5], 58, 0.02), cam(LOT, [2.3, 2.2, 4.8], [4.8, 1.6, -3.5], 56, 0.04)),
  // 10 "A minivan? What are you gonna do? Drive me to soccer practice?" (close on him, on the ground)
  glide(9, cam(LOT, [6.4, 1.5, 0.2], [7.0, 1.3, -3.5], 48, -0.03), cam(LOT, [6.5, 1.45, -0.3], [7.0, 1.3, -3.5], 44, -0.05)),
  // 11 then the sky goes dark (three heroes look up)
  glide(10, cam(CITY, [-0.6, 1.0, 3.5], [-0.8, 2.6, -4], 58, 0.02), cam(CITY, [-0.6, 0.9, 2.9], [-0.8, 3.0, -4], 56, 0.03)),
  // 12 a giant cement mixer robot smashes into the city (through a wall)
  glide(11, cam(CITY, [2.2, 1.4, 1.5], [3.2, 3.2, -9], 60, -0.03), cam(CITY, [2.1, 1.2, 0.8], [3.2, 3.6, -9], 58, -0.05)),
  // 13 spraying concrete everywhere
  glide(12, cam(CITY, [-0.5, 2.0, 1.8], [2.0, 2.0, -7.5], 58, 0.04), cam(CITY, [-0.4, 1.8, 1.3], [2.0, 2.0, -7.5], 56, 0.05)),
  // 14 the sports car charges in... statue
  glide2(13, cam(CITY, [-1.2, 1.4, 1.2], [1.0, 1.6, -5], 56, 0.03), cam(CITY, [-1.0, 1.3, 0.6], [1.3, 1.6, -5.5], 54, 0.04), KW.turned - 0.1, cam(CITY, [0.3, 1.8, -2.6], [1.7, 1.7, -6.4], 46, -0.02), cam(CITY, [0.45, 1.75, -3.0], [1.7, 1.7, -6.4], 42, -0.03)),
  // 15 the monster truck jumps on him... stuck in wet cement
  glide2(14, cam(CITY, [-3.0, 2.0, 3.0], [-0.8, 3.0, -6.5], 60, 0.03), cam(CITY, [-2.6, 2.0, 2.4], [-0.4, 2.8, -7], 58, 0.03), KW.stuck - 0.1, cam(CITY, [-1.2, 1.4, -3.4], [0.2, 1.4, -8.2], 50, -0.02), cam(CITY, [-1.0, 1.3, -3.9], [0.2, 1.3, -8.2], 46, -0.03)),
  // 16 now it's just you (low hero angle)
  glide(15, cam(CITY, [-1.0, 0.45, 0.6], [-1.5, 2.6, -3], 56, 0.04), cam(CITY, [-1.05, 0.4, 0.2], [-1.5, 2.8, -3], 54, 0.06)),
  // 17 you see... sliding doors (orbit to the door)
  [K(S[16], orbit(CITY, P.van, 2.6, 2.3, 0.6, 1.25, S[16], end(16) - S[16], 2.1, 48))],
  // 18 and everything your mom ever packed (door cracks, stuff bulges out)
  glide(17, cam(CITY, [0.2, 2.2, -1.4], [-1.0, 2.05, -3], 44, 0.02), cam(CITY, [0.05, 2.15, -1.7], [-1.0, 2.05, -3], 40, 0.03)),
  // 19 slide them open and unload it all. juice boxes!
  glide(18, cam(CITY, [-3.4, 2.4, 0.5], [0.5, 2.4, -5.5], 58, 0.03), cam(CITY, [-3.2, 2.3, 0.0], [0.8, 2.5, -6], 56, 0.04)),
  // 20 a traffic cone, forty pounds of emergency snacks (on the mixer)
  glide(19, cam(CITY, [1.0, 3.4, -2.2], [3.2, 4.4, -8.5], 54, -0.03), cam(CITY, [1.2, 3.5, -2.8], [3.2, 4.6, -8.5], 50, -0.04)),
  // 21 and a fire extinguisher (close on the hand)
  glide(20, cam(CITY, [-3.7, 2.1, -1.8], [-1.3, 1.7, -4.2], 48, 0.03), cam(CITY, [-3.4, 2.0, -2.2], [-1.3, 1.7, -4.2], 44, 0.04)),
  // 22 the foam clogs his drum... the concrete sets... he freezes solid
  glide2(21, cam(CITY, [0.0, 2.6, -2.0], [3.0, 3.6, -9], 56, 0.02), cam(CITY, [0.3, 2.6, -2.6], [3.0, 3.6, -9], 54, 0.03), KW.freezes - 0.15, cam(CITY, [1.6, 2.4, -2.8], [3.2, 3.4, -8.5], 58, -0.03), cam(CITY, [1.7, 2.3, -3.3], [3.2, 3.4, -8.5], 54, -0.05)),
  // 23 the whole city cheers... for the minivan
  glide(22, cam(CITY, [0, 1.6, 2.6], [0, 2.1, -4], 58), cam(CITY, [0, 1.55, 2.0], [0, 2.2, -4], 54, 0.02)),
  // 24 and the bully? still stuck... needs a ride home (the van pulls up, door slides open)
  glide(23, cam(CITY, [-2.4, 1.5, -2.6], [0.2, 1.3, -8.0], 52, 0.02), cam(CITY, [-2.1, 1.45, -3.4], [0.2, 1.3, -8.0], 48, 0.03)),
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
const KICKS = () => [at("world"), at("truck"), at("transform"), at("over"), at("smashes"), at("turned"), at("stuck"), at("open"), at("cone"), at("snacks"), at("freezes"), at("cheers")];
export const shakeAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 9) s += (d % 2 ? -1 : 1) * (1 - d / 9) * 0.04; }
  if (id === 12 || id === 13) s += Math.sin(t * 31) * 0.006;
  return s;
};

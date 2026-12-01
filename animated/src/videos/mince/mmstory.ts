// "The Dead Man Who Fooled Hitler" (Operation Mincemeat, 1943; Ricks Clips format): shots, places, cameras.
// Every place stands in a real photographed 360 location (Poly Haven, CC0); night scenes are graded moonlight.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./mmtime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

export const OFFICE: V3 = [0, 0, 0];     // London, naval intelligence, night (lamp-lit)
export const WAR: V3 = [60, 0, 0];       // the committee / war room
export const SEA: V3 = [120, 0, 0];      // off the Spanish coast, moonlight: the submarine
export const BEACH: V3 = [180, 0, 0];    // Huelva beach at dawn
export const SICILY: V3 = [240, 0, 0];   // a Sicilian beach (Mondello)
export const CELLAR: V3 = [300, 0, 0];   // the room where the letters get opened / German HQ
export const ROAD: V3 = [360, 0, 0];     // a road in France: the tanks
export const GREECE: V3 = [420, 0, 0];   // Greek ruins: still waiting
export const DESK: V3 = [480, 0, 0];     // close-ups on the desk: the fake life
export const WATER_Y = 0.02, DECK_Y = 0.55;

/** per shot: [photo, column of the photo to put behind the action (0..1), tint] */
export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["qwantani_moonrise", 0.5, "#34446e"], 2: ["church_meeting_room", 0.6, "#c8b090"], 3: ["spiaggia_di_mondello", 0.55], 4: ["combination_room", 0.7, "#b08a68"],
  5: ["combination_room", 0.1, "#a8846a"], 6: ["combination_room", 0.45, "#8a6c54"], 7: ["blouberg_sunrise_1", 0.5], 8: ["church_meeting_room", 0.7, "#d0b898"],
  9: ["church_meeting_room", 0.65, "#d0b898"], 10: ["combination_room", 0.7, "#b08a68"], 11: ["combination_room", 0.45, "#8a6c54"], 12: ["combination_room", 0.45, "#8a6c54"],
  13: ["combination_room", 0.45, "#8a6c54"], 14: ["combination_room", 0.45, "#8a6c54"], 15: ["qwantani_moonrise", 0.5, "#2c3a62"], 16: ["qwantani_moonrise", 0.3, "#34446e"],
  17: ["blouberg_sunrise_1", 0.42], 18: ["castle_zavelstein_cellar", 0.42, "#e8cca8"], 19: ["castle_zavelstein_cellar", 0.42, "#c8a888"], 20: ["castle_zavelstein_cellar", 0.85, "#e8cca8"],
  21: ["farm_road", 0.6], 22: ["spiaggia_di_mondello", 0.95], 23: ["roofless_ruins", 0.35], 24: ["combination_room", 0.1, "#b08a68"], 25: ["church_meeting_room", 0.7, "#d8c0a0"],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  combination_room: { h: 1.6, r: 9 }, church_meeting_room: { h: 1.7, r: 12 }, qwantani_moonrise: { h: 2.2, r: 120 }, blouberg_sunrise_1: { h: 1.7, r: 60 },
  spiaggia_di_mondello: { h: 1.75, r: 60 }, castle_zavelstein_cellar: { h: 1.6, r: 8 }, farm_road: { h: 1.75, r: 60 }, roofless_ruins: { h: 1.7, r: 20 },
};
export const NIGHT: Record<number, boolean> = { 1: true, 15: true, 16: true };
export const LAMP: Record<number, boolean> = { 4: true, 5: true, 6: true, 10: true, 11: true, 12: true, 13: true, 14: true, 18: true, 19: true, 20: true, 24: true };

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
/** a glide, then a hard cut-in at tc to a second glide */
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
/** a glide that snaps (fast push) at tc */
const push = (i: number, a: Cam, b: Cam, tc: number, c: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0.22)];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });

const CAMS: Key[][] = [
  // 1 HOOK: on the water beside the submarine; the body slides off the deck and splashes right at the lens
  push(0, cam(SEA, [0.9, 0.9, 1.9], [-0.1, 0.85, -1.2], 50, 0.03), cam(SEA, [0.75, 0.85, 1.6], [-0.1, 0.8, -1.2], 48, 0.04), KW.sea - 0.1, cam(SEA, [0.5, 0.55, 1.15], [0.0, 0.25, -0.2], 46, -0.03)),
  // 2 1943, the Allies are about to invade Sicily: the war map
  glide(1, cam(WAR, [0.35, 1.45, 1.3], [0.1, 1.45, -2.4], 50), cam(WAR, [0.2, 1.5, 0.75], [0.25, 1.5, -2.4], 46, 0.02)),
  // 3 Sicily is the obvious target... and the Germans know it (sandbags, a gun, binoculars)
  push(2, cam(SICILY, [0.6, 1.1, 1.3], [0, 1.0, -1.8], 52, 0.02), cam(SICILY, [0.45, 1.1, 1.0], [0, 1.05, -1.8], 50, 0.03), KW.germans - 0.1, cam(SICILY, [0.15, 1.35, -0.4], [-0.25, 1.35, -1.75], 40, -0.03)),
  // 4 two British officers... a crazy plan (lamp-lit office)
  glide(3, cam(OFFICE, [0.35, 1.25, 1.1], [0.0, 1.15, -1.6], 50), cam(OFFICE, [0.2, 1.25, 0.6], [0.05, 1.2, -1.6], 46, 0.03)),
  // 5 take a dead body, dress it as an officer
  glide(4, cam(OFFICE, [0.6, 1.5, 1.0], [0.0, 0.9, -1.3], 50, -0.02), cam(OFFICE, [0.45, 1.45, 0.6], [0.0, 0.85, -1.3], 46, -0.03)),
  // 6 macro: chain a briefcase to his wrist (side-on, low, the cuff snaps shut)
  push(5, cam(DESK, [0.55, 0.98, 0.45], [0.0, 0.8, -0.2], 42, 0.03), cam(DESK, [0.42, 0.95, 0.33], [0.0, 0.8, -0.2], 40, 0.04), KW.wrist - 0.12, cam(DESK, [0.18, 0.9, 0.12], [-0.02, 0.82, -0.12], 36, 0.05)),
  // 7 wash up in Spain, under the nose of a German spy (behind a beached boat)
  push(6, cam(BEACH, [-0.6, 1.0, 1.4], [0.2, 0.9, -2.2], 52, 0.02), cam(BEACH, [-0.4, 0.95, 1.1], [0.2, 0.95, -2.2], 50, 0.02), KW.nose - 0.15, cam(BEACH, [0.05, 1.32, -0.75], [0.35, 1.35, -2.0], 38, -0.04)),
  // 8 the first time they pitch it... NO (the committee)
  glide(7, cam(WAR, [0.6, 1.3, 1.1], [0.0, 1.05, -1.6], 52), cam(WAR, [0.45, 1.25, 0.7], [0.0, 1.05, -1.6], 48, 0.02)),
  // 9 "A dead man fooling Hitler? Ridiculous." the admiral laughing (close)
  glide(8, cam(WAR, [0.2, 1.3, 0.35], [0.0, 1.32, -1.5], 42, -0.03), cam(WAR, [0.12, 1.32, 0.05], [0.0, 1.35, -1.5], 38, -0.05)),
  // 10 they don't give up... a whole fake life (papers everywhere)
  glide(9, cam(OFFICE, [-0.4, 1.3, 1.1], [0.0, 1.05, -1.6], 52, 0.02), cam(OFFICE, [-0.25, 1.25, 0.6], [0.0, 1.05, -1.6], 48, 0.03)),
  // 11 macro: the name, Major William Martin (identity card)
  glide(10, cam(DESK, [0.12, 1.25, 0.35], [0.0, 0.76, -0.2], 42), cam(DESK, [0.08, 1.12, 0.2], [0.0, 0.76, -0.2], 38, 0.02)),
  // 12 love letters from his fiancée
  glide(11, cam(DESK, [-0.15, 1.2, 0.3], [-0.05, 0.76, -0.2], 42, -0.02), cam(DESK, [-0.1, 1.1, 0.18], [-0.05, 0.76, -0.2], 38, -0.03)),
  // 13 theatre ticket stubs
  glide(12, cam(DESK, [0.25, 1.15, 0.28], [0.15, 0.76, -0.25], 40, 0.02), cam(DESK, [0.22, 1.05, 0.2], [0.15, 0.76, -0.25], 36, 0.03)),
  // 14 a receipt for an engagement ring (box opens, ring sparkles)
  glide(13, cam(DESK, [0.0, 1.0, 0.42], [0.0, 0.8, -0.15], 40), cam(DESK, [0.0, 0.95, 0.28], [0.0, 0.82, -0.15], 34, 0.02)),
  // 15 in the dark, a submarine creeps up to the Spanish coast (low over the water)
  glide(14, cam(SEA, [3.2, 0.55, 5.5], [-0.5, 0.6, -2.0], 50, 0.02), cam(SEA, [2.6, 0.5, 4.6], [-0.5, 0.65, -2.0], 48, 0.03)),
  // 16 and slides him into the water (reverse angle on the deck)
  glide(15, cam(SEA, [-1.4, 1.2, 1.5], [0.0, 0.7, -1.0], 50, -0.02), cam(SEA, [-1.1, 1.1, 1.2], [0.0, 0.6, -0.9], 48, -0.03)),
  // 17 a fisherman finds him (dawn beach)
  glide(16, cam(BEACH, [0.8, 0.9, 1.3], [0.0, 0.75, -1.6], 50, 0.02), cam(BEACH, [0.6, 0.85, 1.0], [0.0, 0.75, -1.6], 46, 0.03)),
  // 18 the letters get secretly opened, copied, passed to the Germans
  glide(17, cam(CELLAR, [0.4, 1.25, 1.1], [0.0, 1.05, -1.6], 50), cam(CELLAR, [0.25, 1.2, 0.6], [0.0, 1.05, -1.6], 46, 0.02)),
  // 19 macro: the letter: the invasion will hit GREECE and SARDINIA
  glide(18, cam(CELLAR, [0.0, 1.5, -0.62], [0.0, 0.76, -1.3], 42), cam(CELLAR, [0.0, 1.35, -0.78], [0.0, 0.76, -1.3], 38, 0.02)),
  // 20 and Hitler believes it (the German HQ nods)
  glide(19, cam(CELLAR, [0.3, 1.35, 0.6], [0.0, 1.35, -1.6], 44, -0.02), cam(CELLAR, [0.2, 1.35, 0.3], [0.0, 1.35, -1.6], 40, -0.03)),
  // 21 a whole tank division from France all the way to Greece (roadside, tanks roar past)
  glide(20, cam(ROAD, [1.6, 0.6, 1.0], [-0.6, 0.9, -6], 52, 0.03), cam(ROAD, [1.4, 0.55, 0.6], [-0.8, 0.9, -4], 50, 0.05)),
  // 22 when the Allies storm Sicily (charging up the beach at us)
  glide(21, cam(SICILY, [0.4, 0.75, 1.4], [0.0, 0.9, -4], 52, -0.03), cam(SICILY, [0.3, 0.7, 1.1], [0.0, 0.9, -4], 50, -0.05)),
  // 23 Hitler is still waiting in Greece (bored soldiers in the ruins)
  glide(22, cam(GREECE, [0.5, 1.0, 1.4], [0.0, 0.85, -1.8], 52), cam(GREECE, [0.35, 0.95, 1.0], [0.0, 0.85, -1.8], 48, 0.02)),
  // 24 back in London, one message goes to Churchill (the telegram)
  glide(23, cam(OFFICE, [0.45, 1.2, 0.9], [0.0, 1.0, -1.5], 48, 0.02), cam(OFFICE, [0.3, 1.15, 0.5], [0.0, 1.0, -1.5], 44, 0.03)),
  // 25 "Mincemeat swallowed whole." the admiral's jaw drops; the two officers cheer
  push(24, cam(WAR, [0.4, 1.3, 1.2], [0.0, 1.15, -1.6], 50), cam(WAR, [0.3, 1.3, 0.9], [0.0, 1.15, -1.6], 48, 0.02), KW.whole - 0.1, cam(WAR, [0.1, 1.33, -0.1], [0.0, 1.33, -1.5], 36, -0.03)),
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
const KICKS = () => [at("sea"), at("hitler"), at("crazy"), at("wrist"), at("no"), at("ridiculous"), at("martin"), at("ring"), at("water"), at("finds"), at("copied"), at("believes"), at("storm"), at("whole")];
export const shakeAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 8) s += (d % 2 ? -1 : 1) * (1 - d / 8) * 0.035; }
  if (id === 1 || id === 15 || id === 16) s += Math.sin(t * 1.3) * 0.01;   // gentle swell
  if (id === 21) s += Math.sin(t * 41) * 0.006 + Math.sin(t * 29) * 0.005; // tanks rumbling
  if (id === 22) s += Math.sin(t * 33) * 0.01;                              // explosions
  return s;
};
export { ease };

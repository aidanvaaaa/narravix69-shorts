// "The Thief Who Made the Mona Lisa Famous" (true story, Ricks Clips format): shot plan, locations, camera.
// Every location is a real photographed 360 room (Poly Haven, CC0) projected on a ground; the cast stands 1.5-4 m
// from the lens so the photo stays at true scale. Low, gliding camera; hard cuts only between beats.
import { SCENES, KW, TOTAL_S, MOUTH, QUOTES } from "./mtime";
import { smooth, ease, lerp, lerp3, clamp01 } from "../pigeon/pstory";
export { KW, SCENES, MOUTH, QUOTES, smooth, ease, lerp, lerp3, clamp01 };

export const FPS = 30;
export const TOTAL = Math.ceil(TOTAL_S * FPS);
export type V3 = [number, number, number];
export const at = (w: keyof typeof KW) => KW[w] - 2 / FPS;
export const SHOTS = SCENES.map((s, i) => ({ id: i + 1, t0: s, a: Math.round(s * FPS), b: i + 1 < SCENES.length ? Math.round(SCENES[i + 1] * FPS) : TOTAL }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const end = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1] : TOTAL_S);

// ---- locations (world x offsets keep them apart; each has its own photo) ----
export const GAL: V3 = [0, 0, 0];        // the Louvre's Salon Carré: damask wall at z = -3.2, the Mona Lisa at x = 0
export const STREET: V3 = [60, 0, 0];    // Paris cobblestones
export const CLOSET: V3 = [120, 0, 0];   // the supply closet (night)
export const STATION: V3 = [180, 0, 0];  // the train station
export const STUDIO: V3 = [240, 0, 0];   // Picasso's studio
export const APT: V3 = [300, 0, 0];      // Vincenzo's tiny room
export const PIAZZA: V3 = [360, 0, 0];   // Italy, 1913
export const WALL_Z = -3.2;
export const MONA: V3 = [0, 1.62, WALL_Z + 0.06];

/** which photographed room each shot stands in, and which column of the photo goes behind the action */
export const SHOT_BD: Record<number, [string, number, string?]> = {
  1: ["old_room", 0.3], 2: ["cobblestone_parish_road", 0.5], 3: ["old_room", 0.3], 4: ["old_room", 0.3], 5: ["creepy_bathroom", 0.36, "#9a9ab8"],
  6: ["old_room", 0.3], 7: ["old_room", 0.3], 8: ["cobblestone_parish_road", 0.2], 9: ["old_room", 0.3], 10: ["cobblestone_parish_road", 0.8],
  11: ["dresden_station_night", 0.5], 12: ["artist_workshop", 0.5], 13: ["old_room", 0.3], 14: ["lythwood_room", 0.62], 15: ["lythwood_room", 0.4],
  16: ["old_room", 0.3], 17: ["old_room", 0.75], 18: ["quattro_canti", 0.55], 19: ["old_room", 0.3], 20: ["old_room", 0.3],
};
export const BD_CFG: Record<string, { h: number; r: number }> = {
  old_room: { h: 1.75, r: 14 }, cobblestone_parish_road: { h: 1.75, r: 30 }, creepy_bathroom: { h: 1.7, r: 10 }, dresden_station_night: { h: 1.8, r: 40 },
  artist_workshop: { h: 1.7, r: 12 }, lythwood_room: { h: 1.7, r: 12 }, quattro_canti: { h: 1.8, r: 40 },
};

export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
type Key = { t: number; dur?: number; cut?: boolean; c: (t: number) => Cam };
const K = (t: number, c: Cam | ((t: number) => Cam), dur = 0.8, cut = false): Key => ({ t, dur, cut, c: typeof c === "function" ? c : () => c });
const S = SCENES;
const glide = (i: number, a: Cam, b: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.5, end(i) - S[i] - 0.02))];
const glide2 = (i: number, a: Cam, b: Cam, tc: number, c: Cam, d: Cam): Key[] => [K(S[i], a), K(S[i] + 0.02, b, Math.max(0.4, tc - S[i] - 0.02)), K(tc, c, 0, true), K(tc + 0.02, d, Math.max(0.4, end(i) - tc - 0.02))];
const O = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const cam = (o: V3, pos: V3, look: V3, fov: number, roll = 0): Cam => ({ pos: O(o, pos), look: O(o, look), fov, roll });

/** the Mona Lisa close-up that ends the video and starts it again (seamless loop) */
export const MONA_CLOSE = cam(GAL, [0, 1.72, -1.95], [0, 1.68, WALL_Z], 34);

const CAMS: Key[][] = [
  // 1 HOOK: open tight on her face, whip back to reveal a gallery that walks right past her
  [K(0, MONA_CLOSE), K(0.02, cam(GAL, [1.3, 1.4, 1.6], [0, 1.45, WALL_Z], 56, 0.03), 1.0), K(1.05, cam(GAL, [0.9, 1.35, 1.1], [0, 1.45, WALL_Z], 54, 0.02), S[1] - 1.05)],
  // 2 the street: Vincenzo strolls at us, painting-shaped lump under his smock (camera backs away, low)
  glide(1, cam(STREET, [0.35, 0.95, 0.4], [0, 1.25, -3.2], 52, 0.03), cam(STREET, [0.3, 1.0, 1.4], [0, 1.3, -1.6], 50, -0.02)),
  // 3 the director brags beside the painting (low hero angle, then in close for his line)
  glide2(2, cam(GAL, [0.6, 0.95, -0.2], [-0.8, 1.45, -2.5], 50, -0.04), cam(GAL, [0.35, 1.0, -0.6], [-0.85, 1.5, -2.5], 48, -0.05), KW.you1 - 0.12,
    cam(GAL, [-0.3, 1.3, -1.0], [-0.95, 1.52, -2.45], 40, 0.04), cam(GAL, [-0.4, 1.32, -1.25], [-0.95, 1.52, -2.45], 38, 0.05)),
  // 4 Vincenzo knew better: he fits her glass case
  glide(3, cam(GAL, [1.9, 1.2, -0.3], [0.3, 1.5, WALL_Z], 50), cam(GAL, [1.5, 1.25, -0.8], [0.25, 1.5, WALL_Z], 48, 0.03)),
  // 5 Sunday night: hiding in the supply closet
  glide(4, cam(CLOSET, [0.7, 1.2, 0.8], [0, 1.35, -1.6], 52, 0.04), cam(CLOSET, [0.45, 1.25, 0.2], [0, 1.4, -1.6], 48, 0.06)),
  // 6 Monday morning: the museum is closed... he tiptoes out
  glide(5, cam(GAL, [2.4, 1.4, 1.8], [-0.6, 1.2, -2.4], 58), cam(GAL, [2.0, 1.35, 1.3], [-0.4, 1.25, -2.5], 56)),
  // 7 smock on, lifts her off the wall
  glide(6, cam(GAL, [1.4, 1.25, -0.5], [0.15, 1.5, WALL_Z], 46, -0.03), cam(GAL, [1.1, 1.3, -1.0], [0.15, 1.5, WALL_Z], 44, -0.05)),
  // 8 ...and walks straight out the front door, tipping his cap
  glide(7, cam(STREET, [1.4, 1.05, 0.9], [-0.2, 1.3, -2.0], 54), cam(STREET, [1.0, 1.1, 0.6], [-0.6, 1.3, -2.0], 52, 0.03)),
  // 9 nobody noticed: the empty wall, four bare hooks, guards strolling past
  glide(8, cam(GAL, [1.0, 1.3, 0.4], [0, 1.4, WALL_Z], 52), cam(GAL, [0.6, 1.32, -0.1], [0, 1.45, WALL_Z], 50, 0.02)),
  // 10 Paris goes crazy
  glide(9, cam(STREET, [0.2, 1.2, 2.2], [0, 1.3, -2.0], 58, -0.03), cam(STREET, [-0.2, 1.15, 1.7], [0, 1.3, -2.0], 56, 0.02)),
  // 11 police search the trains
  glide(10, cam(STATION, [0.9, 1.25, 1.5], [-0.3, 1.2, -2.0], 54), cam(STATION, [0.3, 1.25, 1.1], [-0.4, 1.2, -2.0], 52, 0.03)),
  // 12 ...they even questioned Picasso
  glide(11, cam(STUDIO, [0.3, 1.25, 0.9], [-0.2, 1.4, -1.8], 52), cam(STUDIO, [0.1, 1.28, 0.5], [-0.25, 1.42, -1.8], 50, 0.03)),
  // 13 the director loses his job (carries his box out)
  glide(12, cam(GAL, [1.2, 1.2, 1.0], [-0.4, 1.4, -2.2], 54), cam(GAL, [0.8, 1.22, 0.6], [-0.7, 1.4, -2.2], 52)),
  // 14 the trunk in his tiny room
  glide(13, cam(APT, [0.55, 1.15, 0.7], [0, 0.85, -1.6], 50, 0.03), cam(APT, [0.35, 1.05, 0.2], [0, 0.85, -1.6], 46, 0.05)),
  // 15 the police knock... he sits on the trunk, whistling
  glide(14, cam(APT, [1.0, 1.25, 1.0], [-0.4, 1.15, -1.5], 54), cam(APT, [0.7, 1.25, 0.6], [-0.4, 1.15, -1.5], 52, -0.02)),
  // 16 "You see": before, nobody cared (visitors yawn past her)
  glide(15, cam(GAL, [-1.6, 1.3, 0.8], [0, 1.4, WALL_Z], 54), cam(GAL, [-0.8, 1.3, 0.3], [0, 1.45, WALL_Z], 52)),
  // 17 reopening: thousands stare at the empty wall (camera = the empty wall, looking back at them)
  glide(16, cam(GAL, [0.0, 1.6, -2.85], [0, 1.25, 2.5], 60), cam(GAL, [0.0, 1.55, -2.6], [0.2, 1.25, 2.5], 58, 0.03)),
  // 18 Italy 1913: the sale... and the cuffs
  glide(17, cam(PIAZZA, [0.4, 1.2, 1.0], [0.1, 1.3, -1.8], 54), cam(PIAZZA, [0.2, 1.2, 0.5], [0.1, 1.32, -1.8], 50, 0.03)),
  // 19 the director said she could never be stolen... he was wrong (dead-still close-up)
  [K(S[18], cam(GAL, [-0.3, 1.36, -1.05], [-0.95, 1.5, -2.45], 40), 0, true), K(S[18] + 0.02, cam(GAL, [-0.42, 1.38, -1.3], [-0.95, 1.5, -2.45], 38), end(18) - S[18])],
  // 20 today: a sea of phones and flashes; push in over the heads to her face (= frame 0, the loop)
  [K(S[19], cam(GAL, [0.4, 2.05, 3.4], [0, 1.6, WALL_Z], 54)), K(S[19] + 0.02, MONA_CLOSE, end(19) - S[19] - 0.1)],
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
const KICKS = () => [at("shirt"), at("impossible"), at("door"), at("noticed"), at("crazy"), at("picasso"), at("job"), at("caught"), at("wrong")];
export const shakeAt = (f: number) => {
  let s = 0;
  for (const k of KICKS()) { const d = f - Math.round(k * FPS); if (d >= 0 && d < 7) s += (d % 2 ? -1 : 1) * (1 - d / 7) * 0.03; }
  return s;
};

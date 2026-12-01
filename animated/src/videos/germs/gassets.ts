// Real-world surfaces and props for the germs world (Ricks look: believable, textured game-engine sets around the
// flat bean-head cast). Everything here is CC0 from Poly Haven (animated/public/ph, see LICENSE.txt).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { twoTone } from "../bridge/shade";

export const TEX = ["interior_tiles", "floor_tiles_06", "painted_plaster_wall", "long_white_tiles", "white_plaster_02", "laminate_floor_02",
  "herringbone_parquet", "rounded_square_tiled_wall", "plastered_wall_02", "velour_velvet", "dark_paneled_wood", "dirty_carpet",
  "dirt_floor", "wood_planks_dirt", "metal_plate", "white_planks_clean", "terrazzo_tiles", "marble_tiles"] as const;
export const MODELS = ["vintage_microscope", "industrial_microscope", "chemistry_set", "bunsen_burner", "medical_box", "steel_frame_shelves_02",
  "metal_office_desk", "potted_plant_02", "potted_plant_04", "wall_clock", "mounted_fluorescent_lights", "wheelchair_01", "metal_trash_can",
  "WetFloorSign_01", "sofa_02", "CoffeeTable_01", "dining_table", "dining_chair_02", "electric_stove", "vintage_microwave", "vintage_electric_kettle",
  "Television_01", "hanging_picture_frame_01", "modern_ceiling_lamp_01", "Chandelier_01", "side_table_01", "drawer_cabinet", "tea_set_01",
  "wooden_crate_01", "Shelf_01", "ArmChair_01", "Camera_01", "book_encyclopedia_set_01", "wicker_basket_01", "planter_box_01", "clipboard",
  "vintage_suitcase", "desk_lamp_arm_01", "vintage_radio_transceiver", "WoodenTable_01", "ship_pinnace", "wooden_military_crate", "ammo_box", "Lantern_01", "old_military_crate", "cannon_01",
  "life_jacket", "mantel_clock_01", "stationery_supplies", "portable_searchlight", "wooden_barrels_01", "vintage_oil_lamp", "WoodenChair_01", "wooden_bookshelf_worn"] as const;
export type TexName = (typeof TEX)[number];
export type ModelName = (typeof MODELS)[number];
export const BACKDROPS = ["hospital_room_2", "hospital_room", "hayloft", "kiara_interior", "music_hall_01"] as const;
export type Assets = { tex: Record<string, { diff: THREE.Texture; nor: THREE.Texture | null }>; models: Record<string, THREE.Group>; bd: Record<string, THREE.Texture> };

const PS = new Map<string, Promise<Assets>>();
export const loadAssets = (bds: readonly string[] = BACKDROPS) => {
  const key = bds.join(",");
  let P = PS.get(key);
  if (P) return P;
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader();
  const tex = (n: string) => Promise.all([
    tl.loadAsync(staticFile(`ph/tex/${n}/diff.jpg`)),
    tl.loadAsync(staticFile(`ph/tex/${n}/nor.jpg`)).catch(() => null),
  ]).then(([d, nr]) => {
    d.colorSpace = THREE.SRGBColorSpace; d.wrapS = d.wrapT = THREE.RepeatWrapping; d.anisotropy = 8;
    if (nr) { nr.wrapS = nr.wrapT = THREE.RepeatWrapping; }
    return [n, { diff: d, nor: nr }] as const;
  }).catch(() => [n, null] as const);
  const mod = (n: string) => gl.loadAsync(staticFile(`ph/models/${n}/${n}.gltf`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const);
  const bdl = (n: string) => tl.loadAsync(staticFile(`ph/backdrop/${n}.jpg`)).then((x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; return [n, x] as const; }).catch(() => [n, null] as const);
  P = Promise.all([Promise.all(TEX.map(tex)), Promise.all(MODELS.map(mod)), Promise.all(bds.map(bdl))]).then(([t, m, bd]) => ({
    bd: Object.fromEntries(bd.filter((e) => e[1])) as Assets["bd"],
    tex: Object.fromEntries(t.filter((e) => e[1])) as Assets["tex"],
    models: Object.fromEntries(m.filter((e) => e[1])) as Assets["models"],
  }));
  PS.set(key, P);
  return P;
};

const matCache = new Map<string, THREE.MeshLambertMaterial>();
/** a two-tone (Ricks-lit) textured surface: photo albedo x tint, real normal map; `rep` = metres per texture tile */
export const surf = (A: Assets, name: TexName, rep: number, tint = "#ffffff", opts: { nor?: number; side?: THREE.Side } = {}) => {
  const key = `${name}|${rep}|${tint}|${opts.nor ?? 1}`;
  let m = matCache.get(key);
  if (m) return m;
  const t = A.tex[name];
  if (!t) { m = twoTone(new THREE.MeshLambertMaterial({ color: tint, side: opts.side })); matCache.set(key, m); return m; }
  // boxGeo / planes in gworld write UVs in "tiles" already (size / tile), so the textures keep repeat 1
  m = twoTone(new THREE.MeshLambertMaterial({ map: t.diff, color: tint, normalMap: t.nor ?? undefined, normalScale: new THREE.Vector2(opts.nor ?? 1, opts.nor ?? 1), side: opts.side }));
  matCache.set(key, m); void rep;
  return m;
};

/** a placed copy of a Poly Haven model, re-shaded with the same two-tone lighting as the rest of the set.
 *  h = target height in metres (the model is scaled uniformly to it), the base sits on y. */
export const prop = (A: Assets, name: ModelName, x: number, y: number, z: number, opt: { h?: number; s?: number; ry?: number; tint?: string; shadow?: boolean } = {}) => {
  const src = A.models[name];
  const g = new THREE.Group();
  if (!src) return g;
  const o = src.clone(true);
  o.traverse((c) => {
    const me = c as THREE.Mesh;
    if (!me.isMesh) return;
    const conv = (sm: THREE.Material) => {
      const k = "m|" + sm.uuid + (opt.tint ?? "");
      let m = matCache.get(k);
      if (!m) {
        const s = sm as THREE.MeshStandardMaterial;
        const col = s.color ? s.color.clone() : new THREE.Color(1, 1, 1);
        if (opt.tint) col.multiply(new THREE.Color(opt.tint));
        m = twoTone(new THREE.MeshLambertMaterial({ map: s.map ?? undefined, color: col, normalMap: s.normalMap ?? undefined, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest || (s.alphaMap || s.transparent ? 0.4 : 0), side: s.side }));
        matCache.set(k, m);
      }
      return m;
    };
    me.material = Array.isArray(me.material) ? me.material.map(conv) : conv(me.material);
    me.castShadow = opt.shadow ?? true; me.receiveShadow = true;
  });
  const bb = new THREE.Box3().setFromObject(o), size = bb.getSize(new THREE.Vector3());
  const s = opt.s ?? (opt.h ? opt.h / Math.max(1e-3, size.y) : 1);
  o.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  g.add(o); g.scale.setScalar(s); g.position.set(x, y, z); g.rotation.y = opt.ry ?? 0;
  return g;
};


## 9. NEW DEFAULT LOOK (owner, 2026-12-04): build every video like Tulip Mania

The owner loved **Tulip Mania** (`animated/src/videos/tulip/`, `ready/tulip_mania.mp4`, YouTube shorts/C7IlB3c039Q) and wants every
video built the same way. Copy `tulip/` as the template (not `mansa/`):
- `post.ts` LensPass: hand-rolled depth-of-field + whip-pan motion blur + tone map (renders fine on CI, unlike EffectComposer).
  Per-shot blur strengths in `DOF` (tstory.ts); whip-pans via `W(t, cam, dur)` keys.
- `tparts.ts` `Build`: merged-geometry builder with world-scaled UVs and real 3D ink outlines on every edge (LineSegments2,
  `setInkRes` each frame). Detailed Dutch houses (frames, sills, shutters, gables, awnings), interiors you can fly into.
- Characters: `setStyle({ outline: 1.55, limbs: 1.15, head: 1.03 })`, detailed outfits; new kit items `hat: "brimhat"` and `ruff: true`.
- Night lighting: moon + 4 repositioned warm point lights + additive glow Points for every lit window/lamp; snow Points.
- Camera: Dancing Plague flying camera (dive from sky, land on key words, loop back to SKY_A) + reference angles
  (low close-ups, cobble-level dollies, through-window fly-ins, whip-pans, dutch tilts).
- Full render takes ~2.5 h (concurrency 2). Outputs >95 MB are dropped from the outputs branch; use `gh run download`.
- Mix: copy `tools/mix/tulip_mix.py` (SFX bus 0.4).

// "The Mother's Last Text" (Sichuan 2008): painted mountain town + apartment + rubble and the cast (qworld.ts).
// Post (AI-with-CB look): world ink lines -> thin-lens depth of field (sharp subject, soft background / foreground)
// -> soft bloom -> Neutral tone map; then a DOM colour grade: warm peach light, blue-violet lifted shadows, a little
// more saturation and contrast, vignette.  inputProps { post: { composer: false } } skips the WebGL post chain.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { QWorld } from "./qworld";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { TOTAL, FPS, SCENES, KW, shotAt } from "./qstory";

export const QUAKE_FRAMES = TOTAL;
type Toggles = { composer: boolean; ink: boolean; lens: boolean; bloom: boolean };
const toggles = (): Toggles => ({ composer: false, ink: true, lens: true, bloom: true, ...((getInputProps() as { post?: Partial<Toggles> }).post ?? {}) });
// background blur per shot (px at 1080x1920 for things at infinity): close-ups soft, wides sharp
const CINF: Record<number, number> = { 1: 12, 2: 0, 3: 10, 4: 12, 5: 10, 6: 10, 7: 0, 8: 3, 9: 9, 10: 10, 11: 6, 12: 4, 13: 10, 14: 14, 15: 11, 16: 12, 17: 8, 18: 8, 19: 7, 20: 9 };
const fwd = new THREE.Vector3();

const Inner: React.FC<{ flat?: boolean }> = ({ flat }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new QWorld(), []);
  const on = useMemo(() => ({ ...toggles(), ...(flat ? { composer: false } : {}) }), [flat]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 22, nearScale: 1.2 }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 0.92, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.6 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  useEffect(() => { gl.toneMapping = on.composer ? THREE.NoToneMapping : THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl, on]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.15, focus.clone().sub(cam.position).dot(fwd));
  fx.lens.cInf = CINF[shotAt(f).id] ?? 0;
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.pre} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : <></>}
      <primitive object={fx.tone} dispose={null} />
    </EffectComposer>
  ), [fx, on]);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {on.composer ? post : null}
    </>
  );
};

export const QuakeShortFlat: React.FC = () => <QuakeShort flat />;
export const QuakeShort: React.FC<{ flat?: boolean }> = ({ flat }) => {
  const f = useCurrentFrame(), t = f / FPS;
  // the walls fall: everything goes dark, then the next morning fades up
  const black = t >= KW.fell && t < SCENES[11] ? Math.min(1, (t - KW.fell) / 0.9) : t >= SCENES[11] && t < SCENES[11] + 0.9 ? 1 - (t - SCENES[11]) / 0.9 : 0;
  const dust = t >= SCENES[7] && t < SCENES[11] ? 0.12 : 0;
  const gold = shotAt(f).id === 20 ? 0.12 : 0;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      <AbsoluteFill style={{ filter: "saturate(1.16) contrast(1.06)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 800 }}
          gl={{ preserveDrawingBuffer: true, antialias: !!flat, stencil: false, powerPreference: "high-performance" }}>
          <Inner flat={flat} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* colour grade: blue-violet lift in the shadows, warm peach in the light */}
      <AbsoluteFill style={{ background: "#262a5c", mixBlendMode: "lighten", opacity: 0.55 }} />
      <AbsoluteFill style={{ background: "linear-gradient(170deg, #ffc9a0 0%, #ffd8b4 45%, #c9b8e8 100%)", mixBlendMode: "soft-light", opacity: 0.42 }} />
      {gold > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,214,150,1) 0%, rgba(255,214,150,0) 70%)", mixBlendMode: "screen", opacity: gold }} />}
      {dust > 0 && <AbsoluteFill style={{ background: "rgba(170,150,120,1)", opacity: dust, mixBlendMode: "multiply" }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(14,8,24,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

// "Tulip Mania": the canal town at night, the tavern, the tulip field (tworld.ts). Rendering: the scene goes through
// LensPass (post.ts: depth-of-field + whip-pan motion blur + tone map), then a DOM colour grade on top.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { TWorld } from "./tworld";
import { LensPass } from "./post";
import { setInkRes } from "./tparts";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, shotAt, INSIDE, SNOW, placeOf, FIELD } from "./tstory";

export const TULIP_FRAMES = TOTAL;
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new TWorld(), []);
  const lens = useMemo(() => new LensPass(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; gl.autoClear = true; }, [gl]);
  const v = gl.getDrawingBufferSize(new THREE.Vector2()); setInkRes(v.x, v.y, v.y / 1920);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  useFrame(() => { lens.render(gl, scene, camera as THREE.PerspectiveCamera, world.focusDist, world.blur, world.motion); }, 1);
  return <primitive object={world.root} dispose={null} />;
};
export const TulipShort: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  const inside = INSIDE.includes(id), snow = SNOW.includes(id), field = placeOf(id) === FIELD;
  return (
    <AbsoluteFill style={{ background: "#0a0c1e" }}>
      <AbsoluteFill style={{ filter: "saturate(1.16) contrast(1.07)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.05, far: 900 }}
          gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* night grade: cool shadows, warm highlights, deep vignette */}
      <AbsoluteFill style={{ background: inside ? "#3a2418" : "#1a2058", mixBlendMode: "lighten", opacity: inside ? 0.35 : 0.42 }} />
      <AbsoluteFill style={{ background: inside ? "linear-gradient(170deg, #ffb070 0%, #ff9850 60%, #6a3a2a 100%)" : "linear-gradient(170deg, #6a7ad8 0%, #8a6ac8 50%, #ffb070 100%)", mixBlendMode: "soft-light", opacity: inside ? 0.45 : 0.38 }} />
      {snow && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(180,200,255,1) 0%, rgba(120,140,220,0.5) 100%)", mixBlendMode: "soft-light", opacity: 0.3 }} />}
      {field && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 10%, rgba(160,190,255,0.9) 0%, rgba(0,0,0,0) 60%)", mixBlendMode: "screen", opacity: 0.14 }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(6,4,16,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

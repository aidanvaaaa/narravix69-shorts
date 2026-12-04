// "The King Who Broke Egypt" (Mansa Musa, Cairo 1324): Giza, Mali, Cairo and the Sultan's palace (mworld.ts).
// Same look as the earthquake short: three's Neutral tone map, then a DOM colour grade (warm light, violet shadows).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { MWorld } from "./mworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, shotAt } from "./mstory";

export const MANSA_FRAMES = TOTAL;
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new MWorld(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};
export const MansaShort: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id, t = f / FPS;
  const sunset = id === 18 ? 0.16 : 0, gold = id === 3 || id === 12 ? 0.1 : 0;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      <AbsoluteFill style={{ filter: "saturate(1.18) contrast(1.06)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.05, far: 900 }}
          gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#2a2458", mixBlendMode: "lighten", opacity: 0.5 }} />
      <AbsoluteFill style={{ background: "linear-gradient(170deg, #ffc890 0%, #ffd8a8 45%, #d8b8e0 100%)", mixBlendMode: "soft-light", opacity: 0.45 }} />
      {gold > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,210,110,1) 0%, rgba(255,210,110,0) 70%)", mixBlendMode: "screen", opacity: gold }} />}
      {sunset > 0 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,120,60,1) 0%, rgba(255,170,90,0.4) 60%, rgba(0,0,0,0) 100%)", mixBlendMode: "soft-light", opacity: sunset * 3 }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,10,4,0.42) 100%)" }} />
      {void t}
    </AbsoluteFill>
  );
};

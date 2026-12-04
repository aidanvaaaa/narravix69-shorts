// "The Dancing Plague of 1518" (Strasbourg): the square, the guildhall stage, the mountain shrine (dworld.ts).
// Same look as The King Who Broke Egypt: three's Neutral tone map, then a DOM colour grade (no EffectComposer on CI).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { DWorld, nightK } from "./dworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, shotAt, SHOT_MOOD } from "./dstory";

export const DANCE_FRAMES = TOTAL;
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new DWorld(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};
export const DanceShort: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id, t = f / FPS, m = SHOT_MOOD[id];
  const sunset = m === "sunset" ? 0.16 : m === "late" ? 0.08 : 0, hot = m === "hot" ? 0.14 : 0, night = m === "dusk" ? 0.5 : nightK(id, t) * 0.6;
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
      {hot > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 20%, rgba(255,190,90,1) 0%, rgba(255,150,60,0.3) 60%, rgba(0,0,0,0) 100%)", mixBlendMode: "screen", opacity: hot }} />}
      {night > 0 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,50,140,1) 0%, rgba(60,40,120,0.6) 100%)", mixBlendMode: "soft-light", opacity: night }} />}
      {sunset > 0 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,120,60,1) 0%, rgba(255,170,90,0.4) 60%, rgba(0,0,0,0) 100%)", mixBlendMode: "soft-light", opacity: sunset * 3 }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,10,4,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

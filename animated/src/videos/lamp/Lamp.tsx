// "The Lamp Returner": the store world (lworld.ts) rendered without the R3F composer (blank on CI software GL),
// plus a short white whip-flash on a few big beats.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { LWorld } from "./lworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, KW } from "./lstory";

export const LAMP_FRAMES = TOTAL;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new LWorld(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.05; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const LampShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const flash = Math.max(0, ...[KW.week, KW.owner, KW.promoted].map((k) => 1 - Math.abs(t - k) * 9)) * 0.55;
  return (
    <AbsoluteFill style={{ background: "#1a1a20" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.03, far: 1200 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

// "The Mother's Last Text" (Sichuan 2008): painted mountain town + apartment + rubble and the cast (qworld.ts).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { QWorld } from "./qworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, SCENES, KW } from "./qstory";

export const QUAKE_FRAMES = TOTAL;
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new QWorld(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};
export const QuakeShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  // the walls fall: everything goes dark, then the next morning fades up
  const black = t >= KW.fell && t < SCENES[11] ? Math.min(1, (t - KW.fell) / 0.9) : t >= SCENES[11] && t < SCENES[11] + 0.9 ? 1 - (t - SCENES[11]) / 0.9 : 0;
  const dust = t >= SCENES[7] && t < SCENES[11] ? 0.12 : 0;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 800 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner />
      </ThreeCanvas>
      {dust > 0 && <AbsoluteFill style={{ background: "rgba(170,150,120,1)", opacity: dust, mixBlendMode: "multiply" }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,12,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

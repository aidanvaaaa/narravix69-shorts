// "He Carved 6,000 Steps For The Woman He Loved" (the Ladder of Love): painted Chinese mountains + the cast (lworld.ts).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { LWorld } from "./lworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, SCENES } from "./lstory";

export const LADDER_FRAMES = TOTAL;
const ROOMS = ["hikers_cave"] as const;
const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("ladder assets", { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadAssets(ROOMS).then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};
const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new LWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};
export const LadderShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  // soft dips to black: leaving the village at night, and into the 50 years
  const dips = [SCENES[7], SCENES[14]];
  const black = Math.max(0, ...dips.map((k) => 1 - Math.abs(t - k) * 5)) * 0.8;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 800 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,12,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

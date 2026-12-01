// "The Doctor Who Drank a Cup of Germs": the hospital world (gworld.ts) rendered without the R3F composer,
// plus a short white whip-flash on a few big beats.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Assets, loadAssets } from "./gassets";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { GWorld } from "./gworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, KW } from "./gstory";

export const GERMS_FRAMES = TOTAL;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("germs assets", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { loadAssets().then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};

const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new GWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.05; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const GermsShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  const flash = Math.max(0, ...[KW.drank, KW.nobel].map((k) => 1 - Math.abs(t - k) * 9)) * 0.55;
  return (
    <AbsoluteFill style={{ background: "#1a1a20" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.03, far: 1200 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        {A && <Inner A={A} />}
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

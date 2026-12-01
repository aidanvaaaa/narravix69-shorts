// "The Dead Man Who Fooled Hitler" (Operation Mincemeat): real 360 places + the built sets and the cast (mmworld.ts).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { MWorld } from "./mmworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, KW } from "./mmstory";

export const MINCE_FRAMES = TOTAL;
const ROOMS = ["combination_room", "church_meeting_room", "qwantani_moonrise", "blouberg_sunrise_1", "spiaggia_di_mondello", "castle_zavelstein_cellar", "farm_road", "roofless_ruins"] as const;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("mince assets", { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadAssets(ROOMS).then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};

const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new MWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const MinceShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  const beats = [KW.no, KW.wrist, KW.copied, KW.whole];
  const flash = Math.max(0, ...beats.map((k) => 1 - Math.abs(t - k) * 10)) * 0.35;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 400 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

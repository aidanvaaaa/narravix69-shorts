// "The Dog Who Waited" (Hachiko): real 360 places + the built sets and the cast (hworld.ts).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { HWorld } from "./hworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, KW, SCENES } from "./hstory";

export const HACHI_FRAMES = TOTAL;
const ROOMS = ["alte_veste_station", "hamburg_hbf", "cobblestone_parish_road", "cobblestone_street_night", "cambridge", "snowy_park_01", "church_meeting_room", "fireplace", "combination_room"] as const;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("hachi assets", { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadAssets(ROOMS).then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};

const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new HWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const HachiShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  // soft dips to black between the big chapters, and the final fade to warm white
  const dips = [SCENES[5], SCENES[23], SCENES[24]];
  const black = Math.max(0, ...dips.map((k) => 1 - Math.abs(t - k) * 6)) * 0.85;
  const white = Math.max(0, Math.min(1, (t - (TOTAL / FPS - 1.8)) / 1.6));
  const flash = Math.max(0, 1 - Math.abs(t - (KW.jumping + 0.75)) * 5) * 0.5;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 400 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff6e0", opacity: flash }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      {white > 0 && <AbsoluteFill style={{ background: "#fff8ec", opacity: white }} />}
    </AbsoluteFill>
  );
};

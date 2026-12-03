// "Her Last Wish Wasn't For Herself" (Sadako Sasaki): real 360 places + the built sets and the cast (sworld.ts).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { SWorld } from "./sworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, KW, SCENES } from "./sstory";

export const SADAKO_FRAMES = TOTAL;
const ROOMS = ["hospital_room", "childrens_hospital", "old_room", "hilly_terrain_01", "roofless_ruins", "cape_hill", "clarens_night_01", "cambridge"] as const;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("sadako assets", { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadAssets(ROOMS).then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};

const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new SWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const SadakoShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  // the flash: blinding white the instant the bomb goes off, fading into the fireball
  const flash = t >= KW.hiroshima && t < SCENES[6] + 0.3 ? Math.max(0, 1 - (t - KW.hiroshima) / 0.7) : 0;
  // soft dips to black: into the ruins, after "her last words"
  const dips = [SCENES[6], SCENES[26]];
  const black = Math.max(0, ...dips.map((k) => 1 - Math.abs(t - k) * 5)) * 0.85;
  const sepia = t >= SCENES[3] && t < SCENES[4] ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 400 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {sepia > 0 && <AbsoluteFill style={{ background: "rgba(150,110,60,0.18)", mixBlendMode: "multiply" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #ffffff 0%, #fff6e0 60%, #ffd8a0 100%)", opacity: flash }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,12,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

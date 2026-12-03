// "The Phone That Calls Heaven" (the Wind Phone): real 360 places + the built sets and the cast (wworld.ts).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WWorld } from "./wworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, KW, SCENES } from "./wstory";

export const WIND_FRAMES = TOTAL;
const ROOMS = ["cape_hill", "dalkey_view", "hilly_terrain_01", "fish_hoek_beach", "roofless_ruins", "hospital_room", "old_room", "school_hall"] as const;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("wind assets", { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadAssets(ROOMS).then((x) => { setA(x); continueRender(handle); }); }, [handle]);
  return a;
};

const Inner: React.FC<{ A: Assets }> = ({ A }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new WWorld(A), [A]);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const WindShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  // the wave hits: a churning blue-white wash that clears into the ruins
  const wash = t < SCENES[13] ? Math.max(0, Math.min(1, (t - (KW.town + 0.15)) / (SCENES[13] - KW.town - 0.15))) : Math.max(0, 1 - (t - SCENES[13]) / 0.5);
  // a soft dip to black into the hospital and out of the hall; a warm lift as the sun breaks through
  const dips = [SCENES[2], SCENES[18]];
  const black = Math.max(0, ...dips.map((k) => 1 - Math.abs(t - k) * 6)) * 0.8;
  const flash = Math.max(0, 1 - Math.abs(t - (KW.earthquake + 0.02)) * 8) * 0.35;
  return (
    <AbsoluteFill style={{ background: "#101018" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.02, far: 400 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {wash > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #e8f6ff 0%, #8ac0d8 55%, #2a5a78 100%)", opacity: wash }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000000", opacity: black }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,6,12,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

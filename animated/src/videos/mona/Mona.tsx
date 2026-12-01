// "The Thief Who Made the Mona Lisa Famous": real 360 rooms + the bean-head cast (mworld.ts), with a white
// whip-flash on the hook and the big beats.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { MWorld } from "./mworld";
import { noInkFallback } from "../bridge/ink";
import { Assets, loadAssets } from "../germs/gassets";
import { TOTAL, FPS, KW, SCENES } from "./mstory";

export const MONA_FRAMES = TOTAL;
const ROOMS = ["old_room", "cobblestone_parish_road", "creepy_bathroom", "dresden_station_night", "artist_workshop", "lythwood_room", "quattro_canti"] as const;

const useAssets = () => {
  const [a, setA] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("mona assets", { timeoutInMilliseconds: 180000 }));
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

export const MonaShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const A = useAssets();
  const beats = [KW.shirt, KW.door, KW.caught, KW.wrong, SCENES[16]];
  const flash = Math.max(0, ...beats.map((k) => 1 - Math.abs(t - k) * 10)) * 0.4;
  return (
    <AbsoluteFill style={{ background: "#1a1a20" }}>
      {A && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.03, far: 200 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner A={A} />
      </ThreeCanvas>}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

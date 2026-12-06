// "Donnie Brasco": Brooklyn at night 1976-81 (bworld.ts), rendered like Tulip Mania: LensPass (depth of field +
// whip-pan motion blur + tone map), then a DOM colour grade on top.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { BWorld } from "./bworld";
import { LensPass } from "../tulip/post";
import { setInkRes } from "../tulip/tparts";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, shotAt, INSIDE, placeOf, OFFICE } from "./bstory";
import { TitleLayer, TitleStyle } from "./BTitles";
/** the owner's pick from the TitleStyles preview */
export const BRASCO_TITLE_STYLE: TitleStyle = "headline";

export const BRASCO_FRAMES = TOTAL;
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new BWorld(), []);
  const lens = useMemo(() => new LensPass(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.6; gl.outputColorSpace = THREE.SRGBColorSpace; gl.autoClear = true; }, [gl]);
  const v = gl.getDrawingBufferSize(new THREE.Vector2()); setInkRes(v.x, v.y, v.y / 1920);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  useFrame(() => { lens.render(gl, scene, camera as THREE.PerspectiveCamera, world.focusDist, world.blur, world.motion); }, 1);
  return <primitive object={world.root} dispose={null} />;
};
export const BrascoShort: React.FC<{ titleStyle?: TitleStyle }> = ({ titleStyle = BRASCO_TITLE_STYLE }) => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  const inside = INSIDE.includes(id), office = placeOf(id) === OFFICE;
  return (
    <AbsoluteFill style={{ background: "#0a0a16" }}>
      <AbsoluteFill style={{ filter: "saturate(1.14) contrast(1.08)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.05, far: 900 }}
          gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* 70s film grade: teal shadows outside, amber inside, a fluorescent tint in the office */}
      <AbsoluteFill style={{ background: office ? "#24302e" : inside ? "#3a2014" : "#1a1a48", mixBlendMode: "lighten", opacity: office ? 0.3 : inside ? 0.3 : 0.25 }} />
      <AbsoluteFill style={{ background: office ? "linear-gradient(170deg, #d8f0e0 0%, #a8c8b8 100%)" : inside ? "linear-gradient(170deg, #ffb070 0%, #ff8850 60%, #5a2a1a 100%)" : "linear-gradient(170deg, #5a6ad8 0%, #c85aa8 55%, #ffb070 100%)", mixBlendMode: "soft-light", opacity: office ? 0.3 : 0.42 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(6,4,14,0.32) 100%)" }} />
      <TitleLayer style={titleStyle} />
    </AbsoluteFill>
  );
};

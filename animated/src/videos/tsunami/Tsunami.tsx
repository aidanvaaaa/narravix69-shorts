// "60 Seconds to Tsunami": the 3D city (tworld.ts) + a live countdown timer overlay that follows the narrator's numbers,
// giant 3-2-1 digits, and a white flash on impact. Rendered without the R3F composer (blank on CI software GL).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { TWorld } from "./tworld";
import { noInkFallback } from "../bridge/ink";
import { TOTAL, FPS, KW, countdown, shotAt } from "./tstory";

export const TSUNAMI_FRAMES = TOTAL;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new TWorld(), []);
  useEffect(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.outputColorSpace = THREE.SRGBColorSpace; }, [gl]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

const Countdown: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, n = countdown(t), id = shotAt(f).id;
  if (t > KW.slams + 1.2) return null;
  const urgent = n <= 10, blink = urgent ? Math.floor(t * 4) % 2 === 0 : true;
  const pulse = 1 + 0.08 * Math.max(0, 1 - ((t * 30) % 30) / 6);
  const big = id === 12 && n <= 3 && n >= 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div style={{ marginTop: 120, padding: "14px 34px 18px", borderRadius: 26, background: "rgba(14,10,18,0.72)", border: `6px solid ${urgent ? "#ff3b30" : "#ffd23a"}`,
        boxShadow: "0 10px 0 rgba(0,0,0,0.35)", transform: `scale(${urgent ? pulse : 1})`, textAlign: "center" }}>
        <div style={{ color: "#ffd23a", fontFamily: "Arial Black, Arial", fontWeight: 900, fontSize: 34, letterSpacing: 6 }}>TSUNAMI IN</div>
        <div style={{ color: urgent ? (blink ? "#ff3b30" : "#ffb3ad") : "#ffffff", fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: 120, lineHeight: "118px", letterSpacing: 4 }}>
          00:{String(n).padStart(2, "0")}
        </div>
      </div>
      {big && (
        <div style={{ position: "absolute", top: 640, color: "#ffffff", fontFamily: "Arial Black, Arial", fontWeight: 900, fontSize: 420,
          WebkitTextStroke: "16px #120c16", textShadow: "0 18px 0 rgba(0,0,0,0.35)", transform: `scale(${1.25 - 0.25 * Math.min(1, ((t - [0, KW.one, KW.two, KW.three][n]) * 30) / 6)})` }}>{n}</div>
      )}
    </AbsoluteFill>
  );
};

export const TsunamiShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const flash = Math.max(0, 1 - Math.abs(t - KW.slams) * 5) * 0.85;
  return (
    <AbsoluteFill style={{ background: "#0e1420" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.05, far: 3000 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, stencil: false, powerPreference: "high-performance" }}>
        <Inner />
      </ThreeCanvas>
      <Countdown f={f} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

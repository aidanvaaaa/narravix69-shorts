// Character template sheets (like "show my character template"):
//   CharacterSheet   - the standard character in 5 body shapes + 5 expressions, on white
//   CharacterChoices - the pending change as three options A / B / C (from bridge/charstyle.ts CHOICES)
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, Outfit, Build, Expr, setStyle } from "../bridge/toon";
import { STANDARD, CHOICES, CharStyle, PROTOTYPES } from "../bridge/charstyle";

const BASE: Outfit = { jacket: "#3a6ad8", pants: "#2a2f45", boots: "#f4f1ea", hat: "hair", hair: "#1c1410", buttons: "#ffffff" };
const draw1 = (o: Outfit, expr: Expr = "neutral") => {
  const c = document.createElement("canvas"); c.width = 600; c.height = 1000;
  bodyFront(new Pen(c.getContext("2d")!), o, { expr, mode: "stand", seed: 3, light: -2.2, headTilt: 0, facing: 0 });
  return c;
};
const label = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, size = 34, col = "#241726") => {
  g.font = `800 ${size}px Montserrat, Arial, sans-serif`; g.fillStyle = col; g.textAlign = "center"; g.fillText(txt, x, y);
};
const panel = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  g.fillStyle = "#ffffff"; g.strokeStyle = "#d8d4de"; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill(); g.stroke();
};
const fmt = (s: CharStyle) => Object.entries(s).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join("   ·   ");

const Sheet: React.FC<{ paint: (g: CanvasRenderingContext2D) => void }> = ({ paint }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const g = ref.current!.getContext("2d")!; g.fillStyle = "#f3f1f6"; g.fillRect(0, 0, 1920, 1080); paint(g); }, [paint]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};

export const CharacterSheet: React.FC = () => (
  <Sheet paint={(g) => {
    setStyle(STANDARD);
    label(g, "NARRAVIX69 CHARACTER TEMPLATE", 960, 70, 50);
    label(g, "standard:  " + fmt(STANDARD), 960, 115, 24, "#6a6478");
    const shapes: [Build, string][] = [["kid", "1  KID"], ["thin", "2  THIN"], ["adult", "3  STANDARD"], ["stout", "4  STOUT"], ["big", "5  BIG"]];
    shapes.forEach(([b, name], i) => {
      const x = 40 + i * 372; panel(g, x, 140, 352, 560);
      g.drawImage(draw1({ ...BASE, build: b }), x + 26, 170, 300, 500);
      label(g, name, x + 176, 690, 30);
    });
    const exprs: Expr[] = ["neutral", "smile", "sad", "cry", "shock"];
    exprs.forEach((e, i) => {
      const x = 40 + i * 372; panel(g, x, 720, 352, 340);
      // head + shoulders crop of the standard character
      g.drawImage(draw1(BASE, e), 120, 60, 360, 560, x + 56, 735, 240, 300 * 1.0);
      label(g, e.toUpperCase(), x + 176, 1048, 26);
    });
    setStyle(STANDARD);
  }} />
);

export const CharacterChoices: React.FC = () => (
  <Sheet paint={(g) => {
    if (!CHOICES.length) { label(g, "No change pending - say what to change (e.g. \"make the legs a bit longer\")", 960, 540, 40); return; }
    label(g, "PICK ONE:  A, B OR C", 960, 72, 52);
    CHOICES.slice(0, 3).forEach((ch, i) => {
      const x = 40 + i * 627; panel(g, x, 110, 607, 940);
      setStyle({ ...STANDARD, ...ch.style });
      g.drawImage(draw1({ ...BASE, build: "adult" }), x + 20, 200, 330, 550);
      g.drawImage(draw1({ ...BASE, jacket: "#e8443a", build: "kid" }), x + 300, 280, 280, 467);
      label(g, ch.label, x + 303, 185, 64, "#3a6ad8");
      label(g, ch.note, x + 303, 820, 30);
      label(g, fmt({ ...STANDARD, ...ch.style }).split("   ·   ").slice(0, 3).join("  ·  "), x + 303, 880, 21, "#6a6478");
      label(g, fmt({ ...STANDARD, ...ch.style }).split("   ·   ").slice(3).join("  ·  "), x + 303, 915, 21, "#6a6478");
    });
    setStyle(STANDARD);
  }} />
);

/** one style per kind of video: 6 rows, 6 characters each */
export const PROTO_H = 130 + PROTOTYPES.length * 830;
export const CharacterPrototypes: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!; g.fillStyle = "#f3f1f6"; g.fillRect(0, 0, 1920, PROTO_H);
    label(g, "CHARACTER PROTOTYPES  -  ONE STYLE PER VIDEO TYPE", 960, 85, 56);
    PROTOTYPES.forEach((pr, i) => {
      const y = 130 + i * 830; panel(g, 40, y, 1840, 800);
      g.textAlign = "left"; g.font = "800 46px Montserrat, Arial, sans-serif"; g.fillStyle = "#3a6ad8"; g.fillText(`${pr.id}   ${pr.name}`, 80, y + 64);
      g.font = "700 26px Montserrat, Arial, sans-serif"; g.fillStyle = "#6a6478"; g.fillText("for: " + pr.forVideos, 80, y + 104);
      setStyle({ ...STANDARD, ...pr.style });
      pr.cast.forEach((c, k) => {
        const { name, expr, ...o } = c;
        const cx = 210 + k * 300; g.drawImage(draw1({ hat: "hair", ...o } as Outfit, expr), cx - 200, y + 110, 400, 667);
        label(g, name.toUpperCase(), cx, y + 780, 28);
      });
      setStyle(STANDARD);
    });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={PROTO_H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};

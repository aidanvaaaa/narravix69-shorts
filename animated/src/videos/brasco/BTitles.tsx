// Screen-space titles for "Donnie Brasco": always fully on screen, never hidden by the set.
// Five looks; the owner picks one (TitleStyles composition shows them all).
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { TITLES, Title } from "./btitles";

export type TitleStyle = "gold" | "neon" | "headline" | "noir" | "punch";
export const STYLE_NAMES: Record<TitleStyle, string> = { gold: "GOLD SLAM", neon: "NEON SIGN", headline: "NEWSPAPER HEADLINE", noir: "FILM NOIR", punch: "PUNCH POP" };

// ---- fonts (bundled in public/fonts, so CI renders match) ----
const FONTS: [string, string, FontFaceDescriptors?][] = [
  ["NxAnton", "fonts/Anton-Regular.ttf"], ["NxArchivo", "fonts/ArchivoBlack-Regular.ttf"], ["NxCardo", "fonts/Cardo-Regular.ttf"],
  ["NxCardoB", "fonts/Cardo-Bold.ttf"], ["NxLora", "fonts/Lora-Italic-Variable.ttf", { style: "italic", weight: "400 700" }],
];
if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("title fonts");
  Promise.all(FONTS.map(([n, f, d]) => new FontFace(n, `url(${staticFile(f)})`, d).load().then((ff) => { document.fonts.add(ff); })))
    .then(() => continueRender(h)).catch(() => continueRender(h));
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const outBack = (x: number) => { const c = 1.9; const y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; };
const outCubic = (x: number) => 1 - (1 - x) ** 3;
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** colour family of a title: gold (default), red (danger), green (money), white (plain facts) */
const tone = (col: string) => col === "#ffffff" ? "white" : /^#ff[0-6]/.test(col) ? "red" : col === "#7aff8a" ? "green" : col === "#bce8ff" ? "ice" : "gold";
const GRAD: Record<string, string> = {
  gold: "linear-gradient(180deg, #fff7cf 0%, #ffd860 38%, #c98f1c 58%, #ffe7a0 100%)",
  red: "linear-gradient(180deg, #ffd8cc 0%, #ff4a36 42%, #a3100c 62%, #ff8a70 100%)",
  green: "linear-gradient(180deg, #eaffea 0%, #7aff8a 42%, #1e8a3a 62%, #b8ffc0 100%)",
  white: "linear-gradient(180deg, #ffffff 0%, #ecebf2 45%, #a8a8b8 62%, #ffffff 100%)",
  ice: "linear-gradient(180deg, #ffffff 0%, #bce8ff 42%, #3a88c8 62%, #e0f6ff 100%)",
};
const NEON: Record<string, string> = { gold: "#ff3ca8", red: "#ff2a2a", green: "#3aff6a", white: "#46dcff", ice: "#46dcff" };
const SOLID: Record<string, string> = { gold: "#ffd24a", red: "#ff3a2a", green: "#5aff7a", white: "#ffffff", ice: "#bce8ff" };

/** font size so the title fits on one line inside ~920 px */
const fit = (txt: string, em: number, max: number) => Math.min(max, 920 / Math.max(1, txt.length * em));

const One: React.FC<{ t: Title; u: number; style: TitleStyle }> = ({ t, u, style }) => {
  const left = t.hold - u, k = tone(t.col), txt = t.txt;
  const out = clamp01(1 - left / 0.18);                        // 0 → 1 over the last 0.18 s
  if (style === "gold") {
    const e = outBack(clamp01(u / 0.24)), fs = fit(txt, 0.7, 150);
    const shine = -60 + clamp01((u - 0.22) / 0.5) * 220;
    const rule = outCubic(clamp01((u - 0.12) / 0.35));
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: clamp01(u / 0.08) * (1 - out), transform: `translateY(${-out * 24}px) scale(${1.55 - 0.55 * e})`, filter: `blur(${(1 - clamp01(u / 0.16)) * 10 + out * 6}px)` }}>
        <div style={{ fontFamily: "NxCardoB", fontSize: fs, lineHeight: 1, letterSpacing: "0.02em", whiteSpace: "nowrap", color: "transparent",
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.95) ${shine}%, rgba(255,255,255,0) ${shine + 12}%), ${GRAD[k]}`,
          WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextStroke: "2.5px #2e1a06",
          filter: "drop-shadow(0 6px 0 #1a0e04) drop-shadow(0 12px 22px rgba(0,0,0,0.65))" }}>{txt}</div>
        <div style={{ marginTop: 10, height: 5, width: `${rule * 62}%`, background: GRAD[k], borderRadius: 3, boxShadow: "0 3px 0 #1a0e04" }} />
      </div>
    );
  }
  if (style === "neon") {
    const f = Math.floor(u * 30), pat = [0, 1, 0, 0, 1, 1, 0, 1, 1, 0.6, 1];
    const on = f < pat.length ? pat[f] : 0.9 + 0.1 * hash(f);
    const offPat = [1, 0.3, 1, 0, 0.4, 0];
    const lf = Math.floor(left * 30), off = lf < offPat.length ? offPat[lf] : 1;
    const c = NEON[k], fs = fit(txt, 0.62, 140);
    return (
      <div style={{ fontFamily: "NxLora", fontStyle: "italic", fontWeight: 700, fontSize: fs, lineHeight: 1.1, whiteSpace: "nowrap", color: "#fff6fb", transform: "rotate(-4deg)",
        opacity: on * off, WebkitTextStroke: `2px ${c}`,
        textShadow: `0 0 4px #fff, 0 0 12px ${c}, 0 0 26px ${c}, 0 0 52px ${c}, 0 0 90px ${c}` }}>{txt}</div>
    );
  }
  if (style === "headline") {
    const e = outBack(clamp01(u / 0.28)), fs = fit(txt, 0.46, 150), ink = outCubic(clamp01((u - 0.26) / 0.25));
    const torn = "polygon(0% 6%, 4% 0%, 9% 5%, 15% 1%, 22% 4%, 30% 0%, 37% 5%, 45% 1%, 52% 4%, 60% 0%, 68% 5%, 75% 1%, 83% 4%, 90% 0%, 96% 5%, 100% 1%, 99% 94%, 95% 100%, 88% 95%, 81% 100%, 73% 96%, 65% 100%, 57% 95%, 49% 100%, 41% 96%, 33% 100%, 25% 95%, 17% 100%, 10% 96%, 4% 100%, 0% 95%)";
    return (
      <div style={{ transform: `translateY(${(1 - e) * -160 - out * 40}px) rotate(${-14 + 11.5 * e}deg)`, opacity: clamp01(u / 0.06) * (1 - out), filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.55))" }}>
        <div style={{ background: "#f3ecd8", clipPath: torn, padding: "26px 44px 22px", position: "relative" }}>
          <div style={{ fontFamily: "NxAnton", fontSize: fs, lineHeight: 1, whiteSpace: "nowrap", color: k === "red" ? "#b8101a" : k === "green" ? "#1a6a2a" : "#141010", letterSpacing: "0.01em" }}>{txt}</div>
          <div style={{ height: 10, marginTop: 8, width: `${ink * 100}%`, background: "#c8141e", transform: "skewX(-18deg)", borderRadius: 4 }} />
        </div>
      </div>
    );
  }
  if (style === "noir") {
    const fs = fit(txt, 0.82, 110), rule = outCubic(clamp01((u - 0.05) / 0.45));
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out, transform: `scale(${1 + u * 0.02})`, filter: `blur(${out * 6}px)` }}>
        <div style={{ height: 3, width: `${rule * 70}%`, background: SOLID[k], marginBottom: 18, boxShadow: `0 0 12px ${SOLID[k]}` }} />
        <div style={{ fontFamily: "NxCardo", fontSize: fs, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: "0.18em", marginRight: "-0.18em", color: "#f6eedc", textShadow: "0 4px 18px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)" }}>
          {txt.split("").map((ch, i) => { const a = clamp01((u - i * 0.035) / 0.26); return <span key={i} style={{ display: "inline-block", opacity: a, transform: `translateY(${(1 - outCubic(a)) * 22}px)`, filter: `blur(${(1 - a) * 8}px)`, color: i === 0 ? SOLID[k] : undefined }}>{ch === " " ? " " : ch}</span>; })}
        </div>
        <div style={{ height: 3, width: `${rule * 70}%`, background: SOLID[k], marginTop: 18, boxShadow: `0 0 12px ${SOLID[k]}` }} />
      </div>
    );
  }
  // punch: heavy letters pop in one by one
  const fs = fit(txt, 0.78, 140);
  return (
    <div style={{ fontFamily: "NxArchivo", fontSize: fs, lineHeight: 1, whiteSpace: "nowrap", color: SOLID[k], paintOrder: "stroke fill", WebkitTextStroke: "14px #0a0a0a", textShadow: "0 9px 0 #0a0a0a, 0 14px 24px rgba(0,0,0,0.6)", transform: `scale(${1 - out})` }}>
      {txt.split("").map((ch, i) => { const a = clamp01((u - i * 0.03) / 0.16); const sc = a < 1 ? a * 1.3 - Math.max(0, a - 0.7) * 1.0 : 1; return <span key={i} style={{ display: "inline-block", transform: `scale(${sc}) rotate(${(hash(i + txt.length) - 0.5) * 8}deg)` }}>{ch === " " ? " " : ch}</span>; })}
    </div>
  );
};

/** all titles active at this frame, stacked from the top */
export const TitleLayer: React.FC<{ style: TitleStyle; list?: Title[]; t?: number }> = ({ style, list = TITLES, t }) => {
  const f = useCurrentFrame(), now = t ?? f / 30;
  const act = list.filter((x) => now >= x.t0 && now <= x.t0 + x.hold);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {act.map((x, i) => (
        <div key={x.txt + x.t0} style={{ position: "absolute", top: 210 + i * 175, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <One t={x} u={now - x.t0} style={style} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** preview: every style on two sample titles over stills from the video */
const ORDER: TitleStyle[] = ["gold", "neon", "headline", "noir", "punch"];
export const TITLE_STYLES_FRAMES = ORDER.length * 108;
export const TitleStyles: React.FC = () => {
  const f = useCurrentFrame(), si = Math.min(ORDER.length - 1, Math.floor(f / 108)), lf = f - si * 108, style = ORDER[si];
  const sample: Title[] = [{ txt: "THE BOSSES", t0: 0.15, hold: 1.55, col: "#ffd860" }, { txt: "KILL A RIVAL", t0: 1.95, hold: 1.5, col: "#ff4a4a" }];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile(si % 2 ? "brasco/bg_bar.jpg" : "brasco/bg_street.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      <TitleLayer style={style} list={sample} t={lf / 30} />
      <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", fontFamily: "NxArchivo", fontSize: 54, color: "#fff", letterSpacing: "0.06em", textShadow: "0 4px 0 #000, 0 0 18px #000" }}>
        STYLE {si + 1}: {STYLE_NAMES[style]}
      </div>
    </AbsoluteFill>
  );
};

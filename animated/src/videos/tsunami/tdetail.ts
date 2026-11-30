// Painted textures and props for the beach city: facades, storefront glass, asphalt with lane paint, sidewalks, sand,
// wet seabed, water, wave streaks, palm fronds, and builders for cars, palms, lamps, umbrellas and the lifeguard tower.
import * as THREE from "three";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { ctex } from "../bridge/paint";

type R = () => number;
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length) % a.length];

export const facadeTex = (k: number) => ctex("ts_fac" + k, 512, 512, (g, r) => {
  const wall = ["#d8cbb4", "#b9c3cf", "#c9a98c", "#e6dfd0", "#9aa6b4", "#d4b48a", "#b8b0a6", "#cfd8d4"][k % 8];
  g.fillStyle = wall; g.fillRect(0, 0, 512, 512);
  const glass = k % 3 === 2;
  for (let y = 16; y < 512; y += 64) for (let x = 14; x < 512; x += 50) {
    if (glass) { g.fillStyle = pick(r, ["#6f8fae", "#5c7fa2", "#8aa8c4", "#4f6f92"]); g.fillRect(x - 10, y - 8, 48, 60); continue; }
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x - 3, y - 3, 34, 48);
    g.fillStyle = r() < 0.18 ? "#ffd98a" : pick(r, ["#2e3b52", "#3a4a66", "#45577a", "#56709a"]); g.fillRect(x, y, 28, 42);
    g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(x + 3, y + 3, 6, 36);
    if (r() < 0.25) { g.fillStyle = pick(r, ["#e2453c", "#3fae6a", "#f2c230"]); g.fillRect(x - 2, y + 42, 32, 4); } // a few awnings / sills
  }
  for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(40,30,20,0.07)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 8, 60 + r() * 200); }
});
export const storeTex = () => ctex("ts_store", 512, 256, (g) => {
  g.fillStyle = "#2a2f3a"; g.fillRect(0, 0, 512, 256);
  for (let x = 8; x < 512; x += 126) { g.fillStyle = "#4d6d8c"; g.fillRect(x, 30, 112, 200); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(x + 8, 36, 18, 186); }
  g.fillStyle = "#1a1d24"; g.fillRect(200, 60, 110, 196);
});
export const smashedTex = () => ctex("ts_smashed", 512, 256, (g, r) => {
  g.fillStyle = "#1c2028"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(220,235,250,0.85)"; g.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const cx = 90 + k * 170, cy = 120;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + r() * 0.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (40 + r() * 70), cy + Math.sin(a) * (40 + r() * 70)); g.stroke(); }
    for (let rr = 18; rr < 90; rr += 24) { g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); }
  }
  for (let i = 0; i < 5; i++) { g.fillStyle = "#3a3d48"; g.fillRect(40 + i * 95, 170, 70, 46); g.fillStyle = "#4f7aa0"; g.fillRect(46 + i * 95, 176, 58, 34); } // TVs on display
});
export const asphaltTex = (lines: boolean) => ctex("ts_asph" + (lines ? 1 : 0), 512, 512, (g, r) => {
  g.fillStyle = "#4a4c52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(20,20,22,0.5)"; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  if (lines) { g.fillStyle = "#e8c23a"; g.fillRect(248, 0, 7, 512); g.fillRect(259, 0, 7, 512); g.fillStyle = "#f4f1ea"; for (let y = 0; y < 512; y += 128) { g.fillRect(118, y, 8, 64); g.fillRect(386, y, 8, 64); } }
});
export const sidewalkTex = () => ctex("ts_side", 512, 512, (g, r) => {
  g.fillStyle = "#b7b1a6"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { g.fillStyle = pick(r, ["#c2bcb1", "#bab4a9", "#c9c3b8"]); g.fillRect(x + 3, y + 3, 122, 122); }
  for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(60,50,40,0.12)"; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 10, 0, 7); g.fill(); }
});
export const sandTex = (wet: boolean) => ctex("ts_sand" + (wet ? 1 : 0), 512, 512, (g, r) => {
  g.fillStyle = wet ? "#9c8a6a" : "#e6d3a3"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,90,50,0.12)" : "rgba(255,255,255,0.14)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  if (wet) for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(60,50,35,0.25)"; g.lineWidth = 3; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 20, 340, y - 20, 512, y); g.stroke(); }
  if (!wet) for (let i = 0; i < 8; i++) { g.fillStyle = pick(r, ["#f4f1ea", "#d9b48a", "#c9a0a0"]); g.beginPath(); g.ellipse(r() * 512, r() * 512, 6, 4, r() * 3, 0, 7); g.fill(); } // shells
});
export const waterTex = () => ctex("ts_water", 512, 512, (g, r) => {
  g.fillStyle = "#3b86b4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) { g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.18)" : "rgba(10,40,70,0.18)"; g.lineWidth = 2 + r() * 3; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40 + r() * 30, y); g.stroke(); }
});
export const streakTex = () => ctex("ts_streak", 512, 256, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(30,70,100,${0.05 + r() * 0.18})`; g.fillRect(r() * 512, 0, 2 + r() * 10, 256); }
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(r() * 512, r() * 256, 8 + r() * 20, 3, 0, 0, 7); g.fill(); }
});
export const frondTex = () => ctex("ts_frond", 256, 512, (g, r) => {
  g.strokeStyle = "#3a5a22"; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 512); g.quadraticCurveTo(140, 250, 128, 0); g.stroke();
  for (let y = 20; y < 500; y += 14) for (const s of [-1, 1]) {
    const L = 110 * Math.sin((y / 512) * Math.PI) + 10;
    g.strokeStyle = pick(r, ["#4f8a3a", "#3f7a30", "#67a048"]); g.lineWidth = 9; g.beginPath(); g.moveTo(130, y); g.lineTo(130 + s * L, y + 34); g.stroke();
  }
});

/** a car facing +x at the origin (length 4.3 m) */
export const carParts = (color: string, b: Batch, m: THREE.Matrix4) => {
  const body = lam("ts_car_" + color, () => ({ color })), glass = lam("ts_glass", () => ({ color: "#2c3c52" })), tyre = lam("ts_tyre", () => ({ color: "#1c1c20" })),
    chrome = lam("ts_chrome", () => ({ color: "#d9dde0" })), lamp = lam("ts_lamp", () => ({ color: "#fff4c8" })), tail = lam("ts_tail", () => ({ color: "#d8322f" }));
  const add = (g: THREE.BufferGeometry, mat: THREE.Material) => b.add(g, mat, m);
  add(boxGeo(V(-2.15, 0.35, -0.9), V(2.15, 1.0, 0.9), 0), body);
  add(boxGeo(V(-1.2, 1.0, -0.82), V(1.0, 1.48, 0.82), 0), glass);
  add(boxGeo(V(-1.1, 1.46, -0.78), V(0.9, 1.52, 0.78), 0), body);
  add(boxGeo(V(2.12, 0.55, -0.75), V(2.18, 0.72, -0.45), 0), lamp); add(boxGeo(V(2.12, 0.55, 0.45), V(2.18, 0.72, 0.75), 0), lamp);
  add(boxGeo(V(-2.18, 0.6, -0.8), V(-2.12, 0.75, -0.5), 0), tail); add(boxGeo(V(-2.18, 0.6, 0.5), V(-2.12, 0.75, 0.8), 0), tail);
  add(boxGeo(V(2.1, 0.3, -0.85), V(2.25, 0.42, 0.85), 0), chrome); add(boxGeo(V(-2.25, 0.3, -0.85), V(-2.1, 0.42, 0.85), 0), chrome);
  for (const x of [-1.35, 1.35]) for (const z of [-0.88, 0.88]) add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateX(Math.PI / 2).translate(x, 0.34, z), tyre);
};
export const CAR_COLS = ["#e2453c", "#3b7dd8", "#f2c230", "#f4f1ea", "#2b2f3a", "#3fae6a", "#9aa6b4", "#e87ab0", "#f08a2c", "#7b5ac9"];

export const palm = (b: Batch, x: number, z: number, h: number, r: R, frondMat: THREE.Material) => {
  const trunk = lam("ts_trunk", () => ({ color: "#8a6a48" }));
  const lean = (r() - 0.5) * 0.5;
  for (let i = 0; i < 8; i++) {
    const y0 = (i / 8) * h, y1 = ((i + 1) / 8) * h, rr = 0.32 - i * 0.02;
    b.add(new THREE.CylinderGeometry(rr * 0.92, rr, y1 - y0 + 0.05, 9).translate(x + lean * y0 * 0.15, (y0 + y1) / 2, z), trunk);
  }
  const tx = x + lean * h * 0.15;
  for (let k = 0; k < 8; k++) {
    const g = new THREE.PlaneGeometry(1.6, 4.2); g.translate(0, 2.1, 0); g.rotateX(-1.05 - r() * 0.35); g.rotateY((k / 8) * Math.PI * 2 + r() * 0.3);
    b.add(g.translate(tx, h, z), frondMat);
  }
};
export const streetLamp = (b: Batch, x: number, z: number, dir: number) => {
  const pole = lam("ts_pole", () => ({ color: "#3a3f4a" })), bulb = lam("ts_bulb", () => ({ color: "#fff1b8" }));
  b.add(new THREE.CylinderGeometry(0.08, 0.11, 7, 8).translate(x, 3.5, z), pole);
  b.add(boxGeo(V(Math.min(x, x + dir * 1.8), 6.9, z - 0.06), V(Math.max(x, x + dir * 1.8), 7.02, z + 0.06), 0), pole);
  b.add(boxGeo(V(x + dir * 1.8 - 0.3, 6.75, z - 0.2), V(x + dir * 1.8 + 0.3, 6.92, z + 0.2), 0), bulb);
};
export const umbrella = (b: Batch, x: number, z: number, col: string) => {
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6).translate(x, 1.15, z), lam("ts_pole2", () => ({ color: "#f4f1ea" })));
  b.add(new THREE.ConeGeometry(1.4, 0.55, 12).translate(x, 2.35, z), lam("ts_umb" + col, () => ({ color: col })));
};

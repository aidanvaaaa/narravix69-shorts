// Cast for the minivan video: you, your best friend, the bully, mom, the crowd.
import { Pen, Outfit } from "../bridge/toon";

const SK = ["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#c99067", "#8a5a3a"];
export const YOU: Outfit = { jacket: "#3a6ab0", pants: "#2a3550", boots: "#e8e8e8", hat: "hair", hair: "#5a3a22", skin: "#f0c8a0", build: "kid" };
export const FRIEND: Outfit = { jacket: "#d83a2e", pants: "#2a2a30", boots: "#f2f2f2", hat: "hair", hair: "#1c1410", skin: "#c99067", build: "kid" };
export const BULLY: Outfit = { jacket: "#2a2a30", pants: "#3a4a6a", boots: "#1a1a1a", hat: "hair", hair: "#c8a050", skin: "#f2c9a6", build: "stout" };
export const MOM: Outfit = { jacket: "#c86a8a", pants: "#3a3a4a", boots: "#2a2222", hat: "bonnet", hair: "#7a4a2a", skin: "#f0c8a0", build: "adult" };
export const CROWD = (i: number): Outfit => ({ jacket: ["#d8a03a", "#3a8a6a", "#8a3ab0", "#c83a3a", "#3a6ac8", "#e8e8e8", "#5a5a5a"][i % 7], pants: ["#2a2a30", "#3a4a6a", "#5a4a36"][i % 3], boots: "#1a1a1a", hat: i % 4 === 0 ? "cap" : "hair", cap: "#c83a2e", hair: ["#1c1410", "#5a3a22", "#c8a050", "#7a4a2a"][i % 4], skin: SK[i % 6], build: i % 5 === 3 ? "stout" : i % 5 === 1 ? "kid" : "adult" });
/** mom's coffee mug */
export const mug = (p: Pen) => { const g = p.g; g.save(); g.fillStyle = "#f2f2f2"; g.strokeStyle = "#1c1c22"; g.lineWidth = 6; g.fillRect(150, 560, 60, 70); g.strokeRect(150, 560, 60, 70); g.beginPath(); g.arc(214, 595, 18, -1.2, 1.2); g.stroke(); g.restore(); };

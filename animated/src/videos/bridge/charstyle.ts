// The narravix69 character standard: one place that sets how every bean character is drawn (all videos).
// Values are multipliers on the original template (1 = the original look).
//   legs: leg length · limbs: arm + leg line thickness · outline: body/head ink outline thickness
//   head: head size · body: body width · torso: body length
export type CharStyle = { legs: number; limbs: number; outline: number; head: number; body: number; torso: number };
export const STANDARD: CharStyle = { legs: 1, limbs: 1, outline: 1, head: 1, body: 1, torso: 1 };

/** the three options (A, B, C) offered for the change being tried; empty when nothing is pending */
export const CHOICES: { label: string; note: string; style: Partial<CharStyle> }[] = [];

// ---------------- prototypes: one character style per kind of video ----------------
export type ProtoChar = { name: string; build: "adult" | "stout" | "kid" | "thin" | "big"; jacket: string; pants: string; boots: string;
  hat?: "hair" | "cap" | "shako" | "shako_tall" | "bonnet" | "tophat"; hair?: string; cap?: string; dress?: string; skin?: string; moustache?: string; buttons?: string;
  expr: "neutral" | "stern" | "grin" | "laugh" | "nervous" | "shock" | "smile" | "smile_closed" | "sad" | "cry" | "dazed" };
export type Prototype = { id: string; name: string; forVideos: string; style: Partial<CharStyle>; cast: ProtoChar[] };
export const PROTOTYPES: Prototype[] = [
  { id: "A", name: "HEARTFELT", forVideos: "sad / emotional true stories (Hachiko, Wind Phone, Mother's Last Text)",
    style: { head: 1.08, legs: 0.9, body: 1.06, torso: 0.96, limbs: 1.0, outline: 0.9 },
    cast: [
      { name: "dad", build: "adult", jacket: "#8a9a6a", pants: "#4a4a5a", boots: "#5a3a2a", hat: "hair", hair: "#2a1c14", expr: "smile_closed" },
      { name: "mum", build: "adult", jacket: "#f0a0b0", pants: "#4a4a6a", boots: "#f4f1ea", hat: "hair", hair: "#1c1410", dress: "#f0a0b0", expr: "smile" },
      { name: "kid", build: "kid", jacket: "#f2c86a", pants: "#5a7ab0", boots: "#f4f1ea", hat: "hair", hair: "#3a2a1a", expr: "sad" },
      { name: "grandpa", build: "stout", jacket: "#b8a890", pants: "#6a6a70", boots: "#3a2a20", hat: "hair", hair: "#d8d8d8", moustache: "#d8d8d8", expr: "smile_closed" },
    ] },
  { id: "B", name: "RICKS CLIPS CLASSIC", forVideos: "history & 'true story' explainers, deadpan narration",
    style: { head: 1.0, legs: 1.12, body: 0.95, torso: 1.0, limbs: 1.18, outline: 1.15 },
    cast: [
      { name: "tycoon", build: "adult", jacket: "#2f6a4a", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", moustache: "#3a2a1a", buttons: "#e8c45a", expr: "stern" },
      { name: "lady", build: "thin", jacket: "#8a3a5a", pants: "#2a2a30", boots: "#1a1a1a", hat: "bonnet", dress: "#8a3a5a", expr: "neutral" },
      { name: "worker", build: "stout", jacket: "#a86a3a", pants: "#4a4a5a", boots: "#3a2a20", hat: "cap", cap: "#5a4a3a", expr: "nervous" },
      { name: "soldier", build: "adult", jacket: "#357650", pants: "#3d4440", boots: "#1a1a1a", hat: "shako", buttons: "#d9dde0", expr: "stern" },
    ] },
  { id: "C", name: "COMEDY / ABSURD", forVideos: "funny mini-stories (The Pigeon Escape, crazy facts)",
    style: { head: 1.22, legs: 0.82, body: 1.12, torso: 0.9, limbs: 1.22, outline: 1.25 },
    cast: [
      { name: "boss", build: "big", jacket: "#e8443a", pants: "#2a2a40", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", moustache: "#1c1410", expr: "shock" },
      { name: "nerd", build: "thin", jacket: "#3fae6a", pants: "#3a3a50", boots: "#f4f1ea", hat: "hair", hair: "#e8b030", expr: "grin" },
      { name: "kid", build: "kid", jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", expr: "laugh" },
      { name: "granny", build: "stout", jacket: "#b05ab0", pants: "#4a4a5a", boots: "#f4f1ea", hat: "hair", hair: "#e8e8e8", dress: "#b05ab0", expr: "dazed" },
    ] },
  { id: "D", name: "ACTION / DISASTER", forVideos: "earthquakes, rescues, war, survival stories",
    style: { head: 0.94, legs: 1.16, body: 1.0, torso: 1.06, limbs: 1.12, outline: 1.1 },
    cast: [
      { name: "rescuer", build: "adult", jacket: "#f06a1e", pants: "#e85a14", boots: "#2a2a2a", hat: "cap", cap: "#f2c230", expr: "stern" },
      { name: "medic", build: "thin", jacket: "#f4f4f4", pants: "#3a4a6a", boots: "#1a1a1a", hat: "hair", hair: "#1c1410", buttons: "#d81e1e", expr: "nervous" },
      { name: "soldier", build: "stout", jacket: "#5a6a3a", pants: "#4a5030", boots: "#1a1a1a", hat: "cap", cap: "#4a5a2a", expr: "stern" },
      { name: "survivor", build: "adult", jacket: "#a89a96", pants: "#6a6a70", boots: "#9a968e", hat: "hair", hair: "#4a4640", expr: "dazed" },
    ] },
  { id: "E", name: "MYSTERY / DARK", forVideos: "unsolved cases, creepy true stories, cold cases",
    style: { head: 0.96, legs: 1.26, body: 0.84, torso: 1.08, limbs: 1.0, outline: 1.3 },
    cast: [
      { name: "detective", build: "thin", jacket: "#6a5a4a", pants: "#2a2a30", boots: "#1a1a1a", hat: "tophat", expr: "stern" },
      { name: "witness", build: "adult", jacket: "#4a5a6a", pants: "#2a2a30", boots: "#1a1a1a", hat: "hair", hair: "#3a2a1a", dress: "#4a5a6a", expr: "nervous" },
      { name: "stranger", build: "thin", jacket: "#24222a", pants: "#1a1a20", boots: "#1a1a1a", hat: "hair", hair: "#101010", expr: "neutral" },
      { name: "kid", build: "kid", jacket: "#7a3a3a", pants: "#2a2a40", boots: "#3a2a20", hat: "hair", hair: "#1c1410", expr: "shock" },
    ] },
  { id: "F", name: "KIDS & WHOLESOME", forVideos: "feel-good stories, animals & kindness, happy endings",
    style: { head: 1.3, legs: 0.76, body: 1.0, torso: 0.9, limbs: 0.95, outline: 1.0 },
    cast: [
      { name: "girl", build: "kid", jacket: "#ff8ab0", pants: "#5a7ab0", boots: "#f4f1ea", hat: "hair", hair: "#5a3a1a", dress: "#ff8ab0", expr: "laugh" },
      { name: "boy", build: "kid", jacket: "#5ab0e8", pants: "#3a4a8a", boots: "#f4f1ea", hat: "cap", cap: "#f2c230", expr: "grin" },
      { name: "teacher", build: "adult", jacket: "#ffc85a", pants: "#4a4a6a", boots: "#7a4a2a", hat: "hair", hair: "#1c1410", expr: "smile" },
      { name: "grandma", build: "stout", jacket: "#9ad08a", pants: "#4a4a5a", boots: "#f4f1ea", hat: "hair", hair: "#e8e8e8", dress: "#9ad08a", expr: "smile_closed" },
    ] },
];

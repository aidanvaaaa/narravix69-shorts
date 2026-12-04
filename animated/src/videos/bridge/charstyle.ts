import type { Outfit, Expr } from "./toon";
// The narravix69 character standard: one place that sets how every bean character is drawn (all videos).
// Values are multipliers on the original template (1 = the original look).
//   legs: leg length · limbs: arm + leg line thickness · outline: body/head ink outline thickness
//   head: head size · body: body width · torso: body length
export type CharStyle = { legs: number; limbs: number; outline: number; head: number; body: number; torso: number };
export const STANDARD: CharStyle = { legs: 1, limbs: 1, outline: 1, head: 1, body: 1, torso: 1 };

/** the three options (A, B, C) offered for the change being tried; empty when nothing is pending */
export const CHOICES: { label: string; note: string; style: Partial<CharStyle> }[] = [];

// ---------------- prototypes: one character style per kind of video ----------------
export type ProtoChar = Outfit & { name: string; expr: Expr };
export type Prototype = { id: string; name: string; forVideos: string; style: Partial<CharStyle>; cast: ProtoChar[] };
const W = "#f4f1ea", K = "#1a1a1a", GOLD = "#e8c45a";
export const PROTOTYPES: Prototype[] = [
  { id: "A", name: "HEARTFELT", forVideos: "sad / emotional true stories (Hachiko, Wind Phone, Mother's Last Text)", style: { head: 1.08, legs: 0.92, body: 1.04, limbs: 1.0, outline: 0.92 },
    cast: [
      { name: "grandpa", build: "round", jacket: "#c8a070", pants: "#5a5a64", boots: "#4a3020", pattern: "plaid", patternCol: "#a07a4a", hat: "hair", hair: "#e8e8e8", hairStyle: "bald", moustache: "#f4f4f4", stache: "walrus", brows: "bushy", browCol: "#f0f0f0", glasses: "round", expr: "smile_closed" },
      { name: "mum", build: "adult", jacket: "#f08aa8", pants: "#4a4a6a", boots: W, dress: "#f08aa8", scarf: "#f2c230", hat: "hair", hair: "#5a3420", hairStyle: "ponytail", expr: "smile" },
      { name: "dad", build: "tall", jacket: "#3a4a7a", pants: "#2a2a3a", boots: "#4a3020", lapels: true, vest: "#6a7a9a", tie: "#c8302a", hat: "hair", hair: "#2a1c14", beard: "#2a1c14", beardStyle: "stubble", expr: "sad" },
      { name: "girl", build: "kid", jacket: "#f2c230", pants: "#5a7ab0", boots: W, dress: "#f2c230", hat: "hair", hair: "#3a2414", hairStyle: "ponytail", expr: "smile" },
      { name: "neighbour", build: "tiny", jacket: "#8a5aa8", pants: "#4a4a5a", boots: K, hat: "bonnet", scarf: "#d8a8e8", expr: "cry" },
      { name: "nurse", build: "thin", jacket: "#f6f6f6", pants: "#5a8ab0", boots: W, pocket: "#e85a6a", hat: "hair", hair: "#1c1410", glasses: "square", brows: "thin", expr: "sad" },
    ] },
  { id: "B", name: "RICKS CLIPS CLASSIC", forVideos: "history & 'true story' explainers, deadpan narration", style: { head: 1.0, legs: 1.12, body: 0.96, limbs: 1.18, outline: 1.15 },
    cast: [
      { name: "tycoon", build: "big", jacket: "#24222a", pants: "#24222a", boots: K, lapels: true, vest: "#2f7a4a", bowtie: "#c8302a", chain: true, hat: "tophat", hair: "#1c1410", hairStyle: "curls", moustache: "#2a1c14", stache: "handlebar", glasses: "monocle", expr: "stern" },
      { name: "prospector", build: "lanky", jacket: "#c8302a", pants: "#5a4a3a", boots: "#4a3020", pattern: "plaid", patternCol: "#7a1a14", suspenders: "#6a4a2a", hat: "cap", cap: "#8a6a4a", beard: "#c8c8c8", beardStyle: "wizard", brows: "long", browCol: "#c8c8c8", expr: "dazed" },
      { name: "lady", build: "thin", jacket: "#8a2a4a", pants: "#2a2a30", boots: K, dress: "#8a2a4a", hat: "bonnet", scarf: GOLD, expr: "neutral" },
      { name: "banker", build: "round", jacket: "#6a6a74", pants: "#4a4a54", boots: K, pattern: "stripes", patternCol: "#8a8a96", tie: "#2a4a8a", pocket: W, hat: "hair", hair: "#8a6a4a", hairStyle: "bald", beard: "#8a6a4a", beardStyle: "chops", moustache: "#8a6a4a", stache: "pencil", expr: "grin" },
      { name: "sheriff", build: "tall", jacket: "#e8dcc8", pants: "#5a4a3a", boots: "#4a3020", vest: "#8a5a2a", medal: GOLD, hat: "hair", hair: "#3a2a1a", moustache: "#3a2a1a", stache: "whiskers", brows: "slit", expr: "stern" },
      { name: "newsboy", build: "kid", jacket: "#e8e0d0", pants: "#5a5a64", boots: "#4a3020", pattern: "stripes", patternCol: "#c8302a", suspenders: "#3a3a44", hat: "cap", cap: "#6a6a74", expr: "laugh" },
    ] },
  { id: "C", name: "COMEDY / ABSURD", forVideos: "funny mini-stories (The Pigeon Escape, crazy facts)", style: { head: 1.22, legs: 0.84, body: 1.1, limbs: 1.22, outline: 1.25 },
    cast: [
      { name: "boss", build: "round", jacket: "#d8302a", pants: "#2a2a40", boots: K, lapels: true, tie: "#f2c230", hat: "hair", hair: "#1c1410", hairStyle: "bald", brows: "uni", moustache: "#1c1410", stache: "pencil", expr: "shock" },
      { name: "nerd", build: "lanky", jacket: "#3fae6a", pants: "#3a3a50", boots: W, pattern: "zigzag", patternCol: "#f2c230", bowtie: "#c8302a", glasses: "square", hat: "hair", hair: "#f2c040", hairStyle: "spiky", expr: "grin" },
      { name: "punk", build: "thin", jacket: "#24222a", pants: "#3a3a8a", boots: K, pattern: "dots", patternCol: "#e85aa8", hat: "hair", hair: "#ff4aa8", hairStyle: "mohawk", brows: "slit", glasses: "shades", beard: "#1c1410", beardStyle: "goatee", expr: "grin" },
      { name: "granny", build: "tiny", jacket: "#a85ab8", pants: "#4a4a5a", boots: W, dress: "#a85ab8", hat: "hair", hair: "#f0f0f0", hairStyle: "afro", glasses: "round", expr: "laugh" },
      { name: "chef", build: "big", jacket: "#f6f6f6", pants: "#2a2a30", boots: K, scarf: "#d8302a", hat: "hair", hair: "#1c1410", hairStyle: "pompadour", moustache: "#1c1410", stache: "handlebar", brows: "bushy", expr: "grin" },
      { name: "kid", build: "kid", jacket: "#f08a2c", pants: "#3b5b9a", boots: W, pattern: "stripes", patternCol: "#ffffff", hat: "cap", cap: "#e2453c", expr: "laugh" },
    ] },
  { id: "D", name: "ACTION / DISASTER", forVideos: "earthquakes, rescues, war, survival stories", style: { head: 0.94, legs: 1.16, body: 1.0, limbs: 1.12, outline: 1.1 },
    cast: [
      { name: "rescuer", build: "tall", jacket: "#f06a1e", pants: "#e85a14", boots: K, suspenders: "#f4f0a0", hat: "cap", cap: "#f2c230", beard: "#2a1c14", beardStyle: "stubble", expr: "stern" },
      { name: "medic", build: "thin", jacket: "#f6f6f6", pants: "#3a4a6a", boots: K, pocket: "#d81e1e", medal: "#d81e1e", glasses: "square", hat: "hair", hair: "#1c1410", expr: "nervous" },
      { name: "general", build: "big", jacket: "#5a6a3a", pants: "#4a5030", boots: K, medal: "#c8302a", hat: "shako_tall", moustache: "#e8e8e8", stache: "walrus", brows: "bushy", browCol: "#e8e8e8", expr: "stern" },
      { name: "firefighter", build: "adult", jacket: "#c8261e", pants: "#3a3a3a", boots: K, suspenders: "#f2c230", hat: "cap", cap: K, beard: "#5a3a1a", beardStyle: "chops", expr: "shock" },
      { name: "survivor", build: "round", jacket: "#a89a96", pants: "#6a6a70", boots: "#9a968e", hat: "hair", hair: "#5a5650", beard: "#5a5650", beardStyle: "full", expr: "dazed" },
      { name: "pilot", build: "lanky", jacket: "#7a4a2a", pants: "#5a4a3a", boots: K, lapels: true, scarf: W, glasses: "shades", hat: "hair", hair: "#3a2414", hairStyle: "pompadour", moustache: "#3a2414", stache: "pencil", expr: "grin" },
    ] },
  { id: "E", name: "MYSTERY / DARK", forVideos: "unsolved cases, creepy true stories, cold cases", style: { head: 0.96, legs: 1.26, body: 0.86, limbs: 1.0, outline: 1.3 },
    cast: [
      { name: "detective", build: "tall", jacket: "#8a6a4a", pants: "#3a3a40", boots: K, lapels: true, tie: "#3a3a44", hat: "tophat", moustache: "#2a1c14", stache: "pencil", brows: "slit", expr: "stern" },
      { name: "butler", build: "tall", jacket: "#1c1a22", pants: "#1c1a22", boots: K, lapels: true, bowtie: K, hat: "hair", hair: "#c8c8c8", hairStyle: "bald", beard: "#c8c8c8", beardStyle: "chops", expr: "neutral" },
      { name: "neighbour", build: "thin", jacket: "#4a2a5a", pants: "#2a2a30", boots: K, dress: "#4a2a5a", hat: "hair", hair: "#1c1410", hairStyle: "afro", brows: "long", expr: "nervous" },
      { name: "stranger", build: "tall", jacket: "#24222a", pants: "#1a1a20", boots: K, scarf: "#5a1a1a", glasses: "shades", hat: "hair", hair: "#101010", beard: "#101010", beardStyle: "goatee", expr: "neutral" },
      { name: "professor", build: "round", jacket: "#7a6a4a", pants: "#4a4a40", boots: "#4a3020", vest: "#9a8a5a", pattern: "plaid", patternCol: "#5a4a2a", glasses: "monocle", hat: "hair", hair: "#f0f0f0", hairStyle: "bald", beard: "#f0f0f0", beardStyle: "wizard", brows: "bushy", browCol: "#f0f0f0", expr: "dazed" },
      { name: "kid", build: "kid", jacket: "#7a3a3a", pants: "#2a2a40", boots: "#3a2a20", scarf: "#d8302a", hat: "hair", hair: "#1c1410", expr: "shock" },
    ] },
  { id: "F", name: "KIDS & WHOLESOME", forVideos: "feel-good stories, animals & kindness, happy endings", style: { head: 1.28, legs: 0.78, body: 1.0, limbs: 0.95, outline: 1.0 },
    cast: [
      { name: "girl", build: "kid", jacket: "#ff8ab0", pants: "#5a7ab0", boots: W, dress: "#ff8ab0", hat: "hair", hair: "#5a3a1a", hairStyle: "ponytail", expr: "laugh" },
      { name: "boy", build: "kid", jacket: "#5ab0e8", pants: "#3a4a8a", boots: W, pattern: "stripes", patternCol: "#ffffff", hat: "hair", hair: "#e8782a", hairStyle: "spiky", expr: "grin" },
      { name: "teacher", build: "adult", jacket: "#ffc85a", pants: "#4a4a6a", boots: "#7a4a2a", lapels: true, shirt: "#ffffff", glasses: "round", hat: "hair", hair: "#7a3a1a", hairStyle: "curls", expr: "smile" },
      { name: "grandpa", build: "round", jacket: "#5aa86a", pants: "#4a4a5a", boots: "#4a3020", pattern: "plaid", patternCol: "#3a7a4a", hat: "hair", hair: "#ffffff", hairStyle: "bald", beard: "#ffffff", beardStyle: "long", moustache: "#ffffff", stache: "walrus", expr: "smile_closed" },
      { name: "mailman", build: "tall", jacket: "#3a6ad8", pants: "#2a3a6a", boots: K, pocket: "#f2c230", hat: "cap", cap: "#2a4ab0", moustache: "#5a3a1a", stache: "handlebar", expr: "grin" },
      { name: "baker", build: "big", jacket: "#f6f6f6", pants: "#5a5a64", boots: W, pattern: "dots", patternCol: "#ff9ab8", scarf: "#ff6a8a", hat: "hair", hair: "#3a2414", hairStyle: "pompadour", expr: "smile" },
    ] },
  { id: "G", name: "ANCIENT WARRIORS & RULERS", forVideos: "ancient history: Sparta, Rome, Egypt, Vikings, samurai, kings", style: { head: 1.0, legs: 1.1, body: 0.98, limbs: 1.15, outline: 1.15 },
    cast: [
      { name: "spartan", build: "tall", jacket: "#c8902a", pants: "#8a2a1a", boots: "#6a4a2a", armor: "bronze", cape: "#b81e1e", hat: "spartan", shield: "#c8902a", spear: true, beard: "#2a1c14", beardStyle: "full", brows: "bushy", expr: "stern" },
      { name: "legionary", build: "adult", jacket: "#b81e1e", pants: "#8a6a4a", boots: "#6a4a2a", armor: "steel", cape: "#b81e1e", hat: "roman", spear: true, expr: "stern" },
      { name: "pharaoh", build: "thin", jacket: "#f6f2e6", pants: "#e8dcc0", boots: "#c8a060", collarEgypt: true, hat: "nemes", beard: "#2a2a6a", beardStyle: "goatee", skin: "#e8c49a", expr: "neutral" },
      { name: "viking", build: "big", jacket: "#6a5a4a", pants: "#4a3a2a", boots: "#3a2a1a", cape: "#8a6a4a", hat: "viking", beard: "#e8782a", beardStyle: "forked", moustache: "#e8782a", stache: "walrus", brows: "bushy", browCol: "#e8782a", shield: "#3a6aa8", expr: "grin" },
      { name: "samurai", build: "adult", jacket: "#2a2a3a", pants: "#3a3a5a", boots: K, kimono: "#c8302a", obi: "#e8b83a", hat: "kabuto", moustache: K, stache: "whiskers", brows: "slit", expr: "stern" },
      { name: "king", build: "round", jacket: "#6a2a8a", pants: "#3a2a4a", boots: K, cape: "#c8261e", medal: GOLD, chain: true, vest: "#e8b83a", hat: "crown", beard: "#8a5a2a", beardStyle: "full", moustache: "#8a5a2a", stache: "handlebar", expr: "grin" },
    ] },
  { id: "H", name: "CULTURES & TRAVELLERS", forVideos: "Silk Road, empires, traders, faith & world-history stories", style: { head: 1.02, legs: 1.06, body: 1.0, limbs: 1.12, outline: 1.1 },
    cast: [
      { name: "maharaja", build: "big", jacket: "#e8a020", pants: "#f4f1ea", boots: "#8a2a1a", vest: "#c8261e", pattern: "dots", patternCol: "#f6d36a", hat: "turban", cap: "#f4f1ea", beard: K, beardStyle: "full", moustache: K, stache: "handlebar", skin: "#c8946a", expr: "smile" },
      { name: "merchant", build: "round", jacket: "#2a5a3a", pants: "#3a3a40", boots: K, lapels: true, vest: "#c8a060", chain: true, hat: "fez", moustache: "#2a1c14", stache: "handlebar", brows: "bushy", skin: "#e0b48a", expr: "grin" },
      { name: "traveller", build: "tall", jacket: "#f6f4ee", pants: "#e8e4d8", boots: "#8a6a4a", dress: "#f6f4ee", hat: "keffiyeh", beard: "#2a1c14", beardStyle: "full", skin: "#d8a878", expr: "neutral" },
      { name: "scholar", build: "thin", jacket: "#2a6a8a", pants: "#2a2a40", boots: K, dress: "#2a6a8a", scarf: GOLD, hat: "hijab", cap: "#6a3a7a", glasses: "round", skin: "#e8c09a", expr: "smile" },
      { name: "rice farmer", build: "lanky", jacket: "#5a7a9a", pants: "#3a4a5a", boots: "#6a5a4a", kimono: "#f4f1ea", obi: "#3a3a44", hat: "conical", beard: "#d8d8d8", beardStyle: "wizard", brows: "long", browCol: "#d8d8d8", expr: "smile_closed" },
      { name: "philosopher", build: "adult", jacket: "#f6f2e6", pants: "#e8dcc0", boots: "#a07a4a", toga: "#f8f6ee", hat: "laurel", hair: "#d8d8d8", hairStyle: "bald", beard: "#e0e0e0", beardStyle: "long", brows: "bushy", browCol: "#e0e0e0", expr: "dazed" },
    ] },
];

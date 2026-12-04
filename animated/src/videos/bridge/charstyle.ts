// The narravix69 character standard: one place that sets how every bean character is drawn (all videos).
// Values are multipliers on the original template (1 = the original look).
//   legs: leg length · limbs: arm + leg line thickness · outline: body/head ink outline thickness
//   head: head size · body: body width · torso: body length
export type CharStyle = { legs: number; limbs: number; outline: number; head: number; body: number; torso: number };
export const STANDARD: CharStyle = { legs: 1, limbs: 1, outline: 1, head: 1, body: 1, torso: 1 };

/** the three options (A, B, C) offered for the change being tried; empty when nothing is pending */
export const CHOICES: { label: string; note: string; style: Partial<CharStyle> }[] = [];

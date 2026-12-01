# narravix69 Shorts: house style ("Ricks Clips"-like)

Reference: Ricks Clips (youtube.com/@RicksClips3000).
Copy **how** his videos are made: camera angles, effects, pacing, expressions, detail and story structure.
Always use our own original story ideas and characters, never his stories or characters. Never copy his music or voice.

## Story structure (the real Ricks format)
- **Story type:** a true, little-known story with a clever mechanism and a twist (his top shorts: "Why Cashiers Keep Winning The Lottery", "The Burglar Who Only Moved Furniture"). Ours must be different true stories, fact-checked.
- **~220 words, ~60-65 s**, told like a kid explaining to a friend: no dates, no titles, at most one name, one exact number.
- **Hook (0-3 s):** one plain 9-14 word sentence about something strange, reason hidden.
- **Setup (3-12 s):** who, where, one exact number, what is at stake (camera glides across the set).
- **The mocker (12-20 s):** someone laughs at the hero with ONE short sarcastic line in quotes, in a close-up. The hero stays calm and doesn't explain.
- **Escalation (20-40 s):** it gets weirder three times; the mocker gets cockier each time.
- **"You see,":** the trick explained once, through an everyday experience the viewer knows (3-5 short lines).
- **Payoff (last ~10 s):** shown, not explained, and it lands on the mocker. The LAST line is the biggest reveal. No moral after it, so the video loops.
- **Titles:** "The ... Who ...", "Why ...", "How ...".

## Camera and editing
- **A low, wide camera that keeps gliding** through the set (slow continuous moves across each 3-8 s shot). FEW hard cuts: only into the mocker's close-ups and between locations. (Not a new angle every 2 s - that was wrong and kills the flow.)
- Every word on screen and the subject it refers to must be fully in frame together; pop-up words and speech bubbles are screen-locked in the upper part of the frame.
- Small shakes on punchlines, a white flash on the biggest beat.

## Characters and expressions
- Round bean heads, big simple eyes, stick limbs. Outfits tell the job instantly: uniform vests, name tags, police hats, glasses.
- Default face: deadpan, half-closed eyes, flat mouth.
- Range:
  - smirks and side-eye for schemers
  - sweating, nervous wobbly mouths for guilty/awkward characters
  - huge wide-eyed open-mouth shock for the twist (several characters at once)
  - smug smile or wink for the final reveal
- Props in hands: mugs, bats, flashlights, keys, cash, phones.

## Sets and detail (studied from real Ricks frames, Dec 2026)
- The WOW comes from the worlds: believable, game-engine-looking places (prison cell with tiled walls and bars, gold mine,
  grassy field with a fence and road, space station, theatre). Never flat toy colours on bare boxes.
- Every surface gets a real photo texture with a normal map (CC0 Poly Haven, `public/ph`, fetch more with the
  `assets.yml` workflow: `mode=list` for the catalogue, `mode=fetch` with ids). Use `surf()` and `prop()` in
  `src/videos/germs/gassets.ts`: textures are tinted, props are real 3D models re-lit with our two-tone light.
- Fill rooms with real props (microscopes, shelves, stoves, plants, clocks, wheelchairs, crates, chairs) so every
  frame looks lived-in, but keep the area right behind faces calm.
- Crowds are many bean-head characters with varied outfits (never silhouettes); a few shared textures keep it fast.
- Characters stay the 2D bean-heads: big faces close to the lens, the speaker's face always fully visible, framed
  chest-up for reactions and laughs.
- Light: warm low sun, cool purple-blue shade, sun must actually reach the set (check walls don't shadow the room).

## Effects and text
- Pop-up words in-scene: big bold words ("47 TIMES", "NOTHING.", "THE OWNER", "cricket").
- Speech bubbles for short quotes.
- Comic effects: hearts, sweat drops, sparkles, impact bursts, confetti, "?!".
- Captions: 1-2 words at a time, bold white with a dark outline, lower centre, key word highlighted.

## Sound
- Narrator: casual, upbeat American storyteller, punchlines delivered dryly. Synthetic voice in a similar style, not his real voice. Current: `am_puck`.
- Narrator energy: "fast but natural".
- SFX on every action: door chime, register ka-ching, clicks, whooshes on cuts, crickets for silence, gasps, applause, deep hit on the reveal.
- Background music: a quiet, fitting music bed under the voice that matches the mood of the story (playful/sneaky/suspenseful), the way Rick does. Use original or royalty-free music only.

## How we build it
- Engine on GitHub: `animated/src/videos/<name>/`. Shot list with these angles in the story file; expressions and pop-up text in the world file.
- Render test frames for every shot first, fix bad framing, then render the full video.
- Mix in voice, SFX, music bed and captions (+ small narravix69 watermark).

## Posting rule (always)
- Send Aidan the finished video first.
- **Never post until Aidan has explicitly said yes to that specific video.**
- Uploads must not set the YouTube synthetic-media flag (no AI label).

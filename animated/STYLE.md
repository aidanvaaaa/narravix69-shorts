# narravix69 Shorts: house style ("Ricks Clips"-like)

Reference: Ricks Clips (youtube.com/@RicksClips3000).
Copy **how** his videos are made: camera angles, effects, pacing, expressions, detail and story structure.
Always use our own original story ideas and characters, never his stories or characters. Never copy his music or voice.

## Story structure
- **Hook (first line):** a strange premise or mystery in the first 1–2 seconds. e.g. "A man returned the same lamp to the same store 47 times."
- **Escalation in 3–4 beats:** each beat funnier or stranger than the last, with side characters reacting (coworkers, family, police, a manager).
- **Twist reveal near the end:** the clever explanation, a scheme, or a surprise identity.
- **Punchline wrap-up + callback:** a quick "consequences" line, then a final callback joke.
- **Length:** 40–60 s. **Titles:** "The Man Who…", "Why…", "How One…".

## Camera and editing
- New angle every 1.5–2 s. Never hold a static shot.
- Angles to mix constantly:
  - giant foreground head over the shoulder, other character small in the background
  - extreme close-ups of faces (face fills half the frame)
  - insert close-ups of key props (receipt, ticket, key, plug, cash drawer)
  - top-down overhead shots (beds, counters, desks, rooms)
  - low hero angles looking up for big reveals
  - tilted (dutch) shots for tension and stare-downs
  - high wide shots for "everyone froze" moments
  - side-profile two-shots for confrontations
- Movement:
  - slow push-in on every hold
  - quick punch-in snap / whip feel on each cut
  - small camera shakes on punchlines
  - white flash on the biggest beat

## Characters and expressions
- Round bean heads, big simple eyes, stick limbs. Outfits tell the job instantly: uniform vests, name tags, police hats, glasses.
- Default face: deadpan, half-closed eyes, flat mouth.
- Range:
  - smirks and side-eye for schemers
  - sweating, nervous wobbly mouths for guilty/awkward characters
  - huge wide-eyed open-mouth shock for the twist (several characters at once)
  - smug smile or wink for the final reveal
- Props in hands: mugs, bats, flashlights, keys, cash, phones.

## Sets and detail
- Real everyday places, fully furnished: stores, kitchens, living rooms, bedrooms, offices, break rooms, parking lots, houses at night.
- Lots of small detail: wall posters, framed pictures, calendars, clocks; signs ("NO RECEIPT NO RETURN", "STAFF ONLY"); plants, shelves full of products, clutter on counters, pets.
- Lighting:
  - day: bright, warm, saturated
  - night: deep blue moonlight + warm lamp light + rim light on characters

## Effects and text
- Pop-up words in-scene: big bold words ("47 TIMES", "NOTHING.", "THE OWNER", "cricket").
- Speech bubbles for short quotes.
- Comic effects: hearts, sweat drops, sparkles, impact bursts, confetti, "?!".
- Captions: large single-word captions, lower centre, key word highlighted.

## Sound
- Narrator: casual, upbeat American storyteller, punchlines delivered dryly. Synthetic voice in a similar style, not his real voice. Current: `am_puck`.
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

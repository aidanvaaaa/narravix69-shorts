# narravix69 Shorts — handoff for a new chat

Paste or attach this file in a new chat and say "continue from HANDOFF.md". It holds everything needed to make the next video exactly like **The King Who Broke Egypt v2** (same characters, look, flying camera, captions, and mix).

---

## 1. Ground rules (always)

- The channel is **narravix69** only. Never use or expose the owner's personal accounts or info.
- Never type passwords or secrets. Never bypass bot checks or CAPTCHAs.
- **Never post a video without the owner's explicit yes in chat.**
- YouTube uploads carry no AI label (`containsSyntheticMedia: False` in `pipeline/upload.py`).
- Instagram: the API blocks posting. Claude writes a natural lowercase caption and the owner posts manually.
- TikTok work is stopped. Don't render the germs video.
- Say "turban", never a slur.

## 2. Repo and access

- Repo: **aidanvaaaa/narravix69-shorts**. Work on branch **`wind`**; writes to `main` are blocked, so all workflow logic lives in `.github/workflows/animated.yml` on `wind`.
- Clone the repo, then check out `wind`.
- Commit as follows:
  `git -c user.name=narravix69-bot -c user.email=bot@users.noreply.github.com commit -m "..."`
- Push: `git -c push.negotiate=true push -q origin wind`
- Finished videos go in `ready/<name>.mp4`. Commit them and send them to the owner.

## 3. The workflow for every video

1. **Topic and script.** Claude writes it.
   - The story is a true historical or emotional story in the Rick's Clips / "AI with CB" style.
   - Hook in the first second.
   - About 3.7 words/s, 55–70 s.
   - The last shot loops back into the first.
2. **Voice.** The owner records it in ElevenLabs and uploads the mp3. Save it as `audio/<name>_voice_in.mp3`.
3. **Word timings.** `gh workflow run align.yml --ref wind -f audio=audio/<name>_voice_in.mp3 -f text="<script>"`
   - This returns `words.json` as `[[word,start,end],...]`.
   - Remove Whisper hallucinations by hand.
   - Save the result as `audio/<name>_words.json`.
4. **Timing file.** Copy `tools/mix/build_mtime.py` and set the SCENE first-words and KW key-words list for the new script.
   - Run it to write `animated/src/videos/<name>/mtime.ts`, which holds TOTAL_S, SCENES (shot starts in s) and KW (key word times).
   - Every action lands on its word.
5. **Build the video folder** by copying `animated/src/videos/mansa/` as the template:
   - `mtime.ts`: timings (above).
   - `mparts.ts`: set pieces built from three.js primitives plus painted cards (pyramids, sphinx, palms, Nile, mosque, Cairo houses, palace columns, statues, mummy, coins, camels, price board…).
   - `mstory.ts`: places (sets offset far apart: DES 0, MALI 300, CAI 600, PAL 900), `PLACE` and `SHOT_MOOD` per shot, **`CAMS`** (cameras, see §5), `shakeAt` impacts on punch words, and `LOOP_A` / `SKY_A`.
   - `mworld.ts`: builds the sets, cast, effects (coin rain and bursts, sparkles, motes, light beams, blowing sand, titles), and the code for each shot.
   - `Mansa.tsx`: the composition, with the **DOM grade** (see §6).
   - Register the new composition in `animated/src/Root.tsx`: 1080×1920, 30 fps.
6. **Syntax check (TypeScript).** Use `/opt/node22/lib/node_modules/typescript`, call `transpileModule`, and check the diagnostics.
7. **Stills check:**
   `gh workflow run animated.yml --ref wind -f comp=<Comp> -f mode=stills -f frames=10,60,150,...`
   - Fetch the output. Make a contact sheet with ffmpeg xstack and look at it.
   - Fix anything that is hidden, blocked, clipped or too close.
8. **Full render:** `-f mode=video`. It takes about 45 min.
   - Patch a bad section with `-f mode=range -f frames=886-1010`.
   - **Fetching any output:**
     ```
     git fetch -q --depth 1 origin refs/heads/outputs/$RUN_ID:refs/remotes/origin/X && git archive origin/X | tar -x -C <dir>
     ```
   - **Splicing a patch:** trim the full render into before / patch / after with libx264 crf 16 yuv420p, then join them with the concat demuxer (`-c copy`). Check that the frame count is unchanged.
9. **Mix:**
   `python3 tools/mix/mansa_mix.py video.mp4 audio/<name>_voice_in.mp3 audio/<name>_words.json animated/src/videos/<name>/mtime.ts mixed.mp4 --no-music --amb=0.06`
   - Copy the script and adapt its SFX cues and KEY word set to the new story.
10. **Loudness:** aim for about **-15 LUFS**.
    - Measure it: `ffmpeg -i f.mp4 -af ebur128 -f null -`
    - If it is too quiet: `-c:v copy -af "volume=+XdB,alimiter=limit=0.89" -c:a aac -b:a 192k`
11. **QA:**
    - Run `blackdetect` and `freezedetect`. They should find nothing.
    - Make a 44-frame contact sheet and check the duration.
12. **Deliver:** commit to `ready/`, send the mp4, and **wait for the owner's yes** before any posting.

## 4. Characters (the owner loves these: keep them)

- **Original 2D bean-head characters** drawn with Canvas2D (`animated/src/videos/bridge/toon.ts`), shown as camera-facing billboard cards in a 3D world.
- **Do not** use Blender or 3D characters. The owner rejected them as "really bad / too realistic". The Blender files in `blender/` are kept but unused.
- Body builds: adult, stout, kid, thin, big, tall, lanky, round, tiny. Use lots of variety: tall, fat, and super long and skinny.
- The Outfit options are flashy and detailed:
  - Hair: curls, bald, spiky, pompadour, afro, ponytail, mohawk.
  - Beards: full, long, wizard, goatee, chops, stubble, forked.
  - Moustaches: handlebar, whiskers, cat, walrus, pencil.
  - Brows: bushy, long, uni, slit, thin.
  - Glasses: round, square, shades, monocle.
  - Extras: lapels, vests, ties, bowties, scarves, suspenders, patterns (stripes, plaid, dots, zigzag), medals, chains.
  - History: armor (bronze, steel, leather), toga, kimono, obi, Egyptian collar, cape, spear, shield.
  - History hats: turban, fez, spartan, roman, viking, kabuto, nemes, crown, conical, keffiyeh, hijab, laurel.
- Ready-made prototypes are in `bridge/charstyle.ts` (`PROTOTYPES`, groups A–H: Heartfelt, Classic, Comedy, Action, Mystery, Kids, Ancient Warriors & Rulers, Cultures & Travellers).
  - Preview them with the `CharacterPrototypes` composition (stills mode).
- Mansa cast example (in `mworld.ts`): MANSA (crown, gold robe, red cape), SULTAN (turban), GUARD, OFFICIAL, MERCHANT, MALIAN, ELDER, KID.

## 5. Camera: the flying camera (v2)

Inspired by the "it really flies" camera at 4:22 of youtube.com/watch?v=GZDN1utO_2o. The camera flies down, through and out in **one continuous move with no cuts**. The code is in `mansa/mstory.ts`:

- `cam(place, pos, look, fov, roll)`: one camera pose. Positions are relative to the place offset.
- `K(t, cam, dur, cut)` and `glide(i, a, b)`: simple holds and slow push-ins (every hold creeps in; flat holds read as freezes).
- **`FLY([[t, cam], [t, cam], ...])`**: a Catmull-Rom spline through timed waypoints, covering position, look target, fov and roll. It eases in on the first segment, cruises through the middle, and eases out on the last.
  - Put a waypoint exactly on each key word (`KW.xxx`) so the camera arrives as the word is said.
- Two shots can share one path (`CARAVAN_FLY` is used for shots 4 and 5), so the flight carries through the cut.

**The seven flights in v2:**

1. **Opening.** It starts in the sky over Giza (`SKY_A`), dives over the pyramids and lands on Mansa's face on "broke".
2. **Caravan (shots 4–5).** One rise goes from Mansa up over the crowd to the "60,000" sea of people.
3. **Cairo.** It swoops from the sky down into the bazaar street.
4. **Palace (shot 12).** It starts on the mummy's coffin, flies out to Mansa, darts officer to officer on "every officer / every official", then rises over the court.
5. **Bazaar.** It floats forward through the merchants.
6. **Ending.** It lifts off the merchant and soars over the sunset caravan to the pyramids.
7. **Last shot.** It flies from Mansa back up to `SKY_A`, so the end loops into the first frame.

**Lessons learned:**

- Keep dives **front-on** to characters. From above or behind, the billboard cards look flat.
- Don't fly too close to props. Close up, the mummy texture became mush, so the proven framing is used instead.
- Keep paths clear of columns. Palace columns stand at x = ±3.6 and z = -1, -7, -10.
- Check every flight with stills at the start, middle and end before the full render.
- Use impact shakes (`shakeAt`) on punch words (broke, fell, down).

## 6. Look and grade

- The look is a colourful toy-like 3D world with warm sun, soft shadows, motes and light beams, and a handheld drift.
- **The EffectComposer (ink/lens post) renders BLANK on CI. Keep it off.** Use the DOM grade overlays instead:
  - a "lighten" blue layer
  - a soft-light peach gradient
  - a vignette
- Each shot has a mood (`SHOT_MOOD`): day desert, Mali, Cairo, the warm palace, and a sunset ending.

## 7. Captions, text and sound

- Captions are 1–2 words, big and bold, centred low, and timed to words.json.
- The small `narravix69` watermark sits bottom right. There is no "follow for part 2" card.
- Titles are big gold serif words on key words (1324, RICHEST, 60,000, KISS THE GROUND, NO., FORTUNES, 12 YEARS LATER, plus the PRICE OF GOLD chart card).
- **Mix:** no background music, ambience at 0.06, and the voice left unprocessed (no echo; effects must never distort it).
  - SFX on key words: jingle, camel grunt, crowd, scale clank, coin hits, impacts.
- Loudness is about -15 LUFS. v2 measured -14.6 LUFS and 64.6 s.

## 8. Status (as of 2026-12-04)

- **Finished, not posted (waiting for the owner's yes):**
  - King Who Broke Egypt v2 (`ready/king_who_broke_egypt_v2.mp4`, the newest and the owner's favourite)
  - King Who Broke Egypt v1
  - Mother's Last Text v2
  - Wind Phone
  - Sadako
  - Ladder
  - Togo v2
  - the minivan video
- Open question: whether to upload Hachiko.
- Other compositions in Root.tsx: Bridge, Pigeon, Tsunami, Lamp, Togo, Mince, Van, Quake, Ladder, Sadako, Wind, Hachi, Juice, Eiffel, Mona, Germs (don't render Germs).

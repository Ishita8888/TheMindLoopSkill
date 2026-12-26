# The Mind Loop: house style v3 (locked December 2026)

This is the binding look for every episode of every series. Where it differs from `design_system_v2.md` or `motion_language.md`, **this file wins**. Those two stay for background: tokens, eases and timing scale still hold unless this file changes them.

This file holds **only general rules**. Everything about one episode (its storyboard text, shot designs, timings, word chunks, sound cues, example content) lives in that episode's own folder, never here or in `house_kit`.

**The house style as code: `brand/house_kit/`** (copy into each new episode)

| File | What it does |
|---|---|
| `build/make_scenes.example.cjs` | Skeleton of an episode's `build/make_scenes.cjs`: cut list, two placeholder shots, `writeEpisode()`. |
| `build/house.cjs` | Shared library. Provides: fonts and base CSS; `comp()` with the camera wrapper; `centre()` for equal spacing; chips, slots, lock brackets, notes; the chat window; the caption builder; `writeEpisode()`, which writes the shots, captions and index.html with the series tag and title. An episode's `build/make_scenes.cjs` requires it and writes only its own shots. |
| `compositions/header.html` | Series tag. |
| `compositions/title-lockup.html` | Opening title. Its text comes from variables set by `writeEpisode()`. |
| `build/force_align.ps1`, `build/forced_to_words.cjs` | Word timing from the episode's `build/chunks.json`. |
| `build/audio/house_audio.sh` | Sound palette and the platform mixes. |
| `build/audio/make_audio.example.sh` | Skeleton for the episode's own sound cues. |
| `build/finish.sh` | End-clip join. |
| `build/measure_gaps.cjs` | Spacing check. |

## 1. Canvas and Instagram zones

- 1080 × 1920, 30 fps. All times snap to frames.
- **Stage column:** x 72 to 1008 (width 936, centre x 540). Everything sits in this column; nothing goes nearer the sides.
- **Instagram feed crop (4:5):** y 285 to 1635. The series tag, the graphics and the captions all sit inside it, so the post reads in the feed.
- **Reels full-screen overlay:** the bottom ~420 px (caption text, buttons) and the right ~140 px from y ≈ 1000 down. Keep everything above y 1560.
- The HyperFrames checker's Reels safe zone (bottom ≈ 1248) is stricter than this and flags the captions. That flag is expected and accepted.

## 2. The three vertical bands (fixed for every shot)

| Band | Position | What |
|---|---|---|
| Series tag | top 344, height 48 (bottom y 392) | Always the same; see §4 |
| Content | between y 392 and y 1464 | One shot's graphics, centred: see §3 |
| Captions | top 1464, line 80 (two lines max, to ≈ 1624) | Karaoke subtitles; see §5 |

## 3. Equal spacing rule (most important)

Every shot's **settled** content block is centred between the tag bottom (392) and the caption top (1464). The midpoint is y 928, so the gap above equals the gap below.

- **How:** each shot's content lives in a `.cam` wrapper. The wrapper gets `y = round(928 − (top + bottom) / 2)`, where top and bottom are the block's extent in unshifted coordinates.
- **When the block's height changes inside a run of shots** (a row is added, options appear or leave), glide the camera to the new offset at the start of the shot. Use 0.7 s, `power2.inOut`, never a jump.
- **Extent = everything visible**, including the parts of a ring or diagram that reach past its labels, and any glow. Centring on the labels alone leaves the block off-centre. Measure; don't trust the arithmetic.
- **Check:** snapshot one settled frame per shot and run `node build/measure_gaps.cjs <frames>`. The gaps above and below must differ by 40 px or less. Neither may be 0, since 0 means the content touches the tag or the captions.
- **Overlaps:** nothing may overlap anything else. No graphic touches the tag or the captions, and no two graphics overlap.

## 4. Series tag (persistent)

`house_kit/compositions/header.html` is mounted in `index.html`:
- composition id `hd-header`, data-start 0, duration = main length, z-index 20,
- variables `series` and `episode`.

It shows: a 6 × 40 cyan bar · **series name** in Inter 700 36 cyan · an 8 px Fog dot · "Episode NN" in Inter 400 36 Fog. The row is centred at top 344. It fades in with a blur at 3.0 s, as the opening title leaves, and stays **until the last frame of the main part**. It is not drawn over the platform end clip.

## 5. Captions (karaoke, reference-01 selection box)

- **Position:** bottom band, top 1464, centred in the stage column. Outfit 400, 66/80 px, letter-spacing −0.005em, words 6 px apart.
- **Phrases:** 1 to 4 words, at most 22 characters, broken at punctuation and at the narrator's pauses. Split a clause evenly and never leave a lone word. Only the current phrase is on screen.
- **Word states:**
  - Not yet spoken: hidden.
  - **Speaking:** bold 700 white `#FFFFFF`, inside an **Ember selection box**: a 3 px `#FFB23E` border with a `rgba(255,178,62,.12)` fill, 10 px wider than the word each side, top 4 px. Two **round handles**, 18 px Ember dots with a 3 px Ink border, sit at the top-left (−20, −6) and bottom-right (−20, −10).
  - Already spoken: regular 400 grey `rgba(244,241,234,.5)`, with the box and handles gone.
- **Motion:**
  - The word fades in from 8 px blur and y 12 over 0.14 s, `power3.out`.
  - The box grows from the left (scaleX 0 to 1) over 0.14 s.
  - The handles pop with `back.out(2.5)` 0.06 s later.
  - The word drops to grey 0.04 s before the next word starts, and is never highlighted for less than 0.2 s.
  - The last word of a phrase keeps its box until the phrase leaves.
- **Timing:** word-level, from forced alignment of the voiceover (`house_kit/build/force_align.ps1` → `forced_to_words.cjs` → `build/words.json`). Never estimate the timings, and never change the narration wording. **The recording wins over the script:** if the aligner rejects a line, or dictation hears other words, caption what is actually said and tell the user.
- **Never:** an underline bar, a coloured word with no box, or captions at the top.

## 6. Type

Only the local fonts in `assets/fonts`: Outfit (display and captions), Inter (UI, labels, tag) and JetBrains Mono (tokens, code, data chips).

| Use | Font |
|---|---|
| Opening title | Outfit 700 108/112, −0.025em; emphasis word in cyan |
| Title meta line | Same as the series tag (Inter 700/400 36) |
| Data chips / tokens | JetBrains Mono 700 76 in a `#161B24` chip, 2 px `#2A3140` border, radius 22, height 120, width ≈ n × 45.6 + 56 (`chipW(n)`). A row that must fit more chips may drop to 56. Small data labels use JetBrains Mono 28 in cyan. |
| Panel labels | Inter 700 34–40; secondary text Inter 400 in Fog |
| Captions | Outfit 400/700 66 (§5) |
| Minimum on-screen text | 28 px, used only for small data labels (IDs, values, a grid caption); normal labels are 34 or more. **No fine print:** no "illustrative", "values vary", "real splits vary" or similar disclaimers. If a caveat matters, it belongs in the voiceover. |

## 7. Colour

Ink `#0A0C10` background, with a soft radial lift (`rgba(30,36,48,.55)` at the centre) and a 60 px grid at 3 % Paper, masked at the top and bottom. Graphite `#14181F` / panel `#12161D` with a 2 px `#252C39` border and a 28 px radius. Paper `#F4F1EA` text, Fog `#8E97A8` secondary.

- **Loop Cyan `#38E1D3`** is the system accent: active chips, the model, the series name, data, progress and glows.
- **Ember `#FFB23E`** is the attention accent: the caption selection box, plus the corner "lock" brackets that frame the one thing being pointed at.
- No other accent colours. At most two accents per frame.

## 8. Components (from `house.cjs`)

- **Opening title** (`house_kit/compositions/title-lockup.html`, top 722): series/episode meta line plus a three-line title. It is visible on frame 0 (a slow 1.04→1 settle, no fade-from-black) and leaves at 2.9 s, when the series tag takes over. Never put a dark scrim or shadow layer behind the title: frame the opening picture so the title has clear, naturally quiet space, and keep it off the main object.
- **Chips** (`.tk`, `.tk.sel`): JetBrains Mono 76 in rounded Graphite chips. The active chip has a cyan border and glow. A **slot** (`.slot`) for something still to come is a dashed cyan box.
- **Panels** (`.panel`): Graphite rounded rectangles (`#12161D`, 2 px `#252C39`, radius 28). A panel's label is Inter 700 34 with a small cyan status dot; secondary text is Inter 400 in Fog.
- **Lock brackets** (`lockAround()`): four Ember L-corners (40 px, 6 px stroke, soft glow) around the thing selected.
- **Label** (`noteHTML()`): one line, Inter 40 with a 6 px cyan bar. Use it only when the storyboard asks for on-screen text.
- **Rows / option cards:** full stage width, 120–192 tall, with a label on the right in Inter 700 and secondary text in Fog.
- **Chat UI** (`chatWindow()`, `userMsg()`, `reply()`, `actions()`; any time a chatbot conversation is shown): a dark mobile chat app in the ChatGPT style. It is stage-wide (936) and sized to its conversation, about 800 tall for a question and a short reply.
  - black `#000` window, 44 px radius, 2 px `#262626` border;
  - top bar with two round `#2A2A2A` 84 px buttons: menu on the left, new chat on the right;
  - the user message right-aligned in a `#2F2F2F` pill, Inter 42 white;
  - the assistant reply as plain white Inter 42/62 with no bubble, then grey copy, like, dislike and retry icons;
  - the composer: a `#2F2F2F` pill 104 tall with "+", the app's placeholder (default "Ask ChatGPT"), a mic and a blue `#3D83F7` round voice button;
  - while streaming, a small white dot cursor;
  - no logos or other trademarked marks.

  For another app, match that app's dark-mode look in the same way, without logos.

## 9. Shot grammar

- One composition per storyboard shot. Shots run back to back (no gaps), each with a 0.2 s fade in. When the outgoing picture is bright or continues into the next shot, open on that same picture with no fade (`fade: false`), so there is no dip to black, and hold shared objects at the same place on both sides of the cut. A worked example is **one continuous stage** across shots: objects persist and move, they do not re-enter.
- Graphics are larger than life and fill the stage column. Captions are the only running text layer, with no extra headlines repeating the voiceover. A short label (one line, Inter 40, cyan bar) is allowed only when the storyboard asks for it.
- Entrances: blur-in (`IN` helper: opacity, y 16, blur 10 → 0, 0.32 s `power3.out`, stagger 0.06). Settle, then hold.
- **Closing shot of the main part:** no channel logo or channel name (the platform end clip carries the brand). End on a visual summary of the episode's main idea, for example its process drawn as one diagram with a single motion running through it. Anything a closing shot shows must already be on screen well before the cut; nothing may appear in its last 0.3 s.

## 10. Audio

Voiceover from the Brief. Music is `brand/music` Mixkit Fallen Asper, trimmed and faded to length and ducked under the voice. Soft procedural SFX are synced to visible actions only. The palette and mix are in `house_audio.sh`; each episode lists its own cues in `build/audio/make_audio.sh`. There are two mixes, one per platform end clip.

## 11. Delivery

Render the main part once, then `build/finish.sh` joins each platform end clip with its ElevenLabs CTA audio. Verify both finals: 1080×1920, 30 fps, audio present, length = main length + end clip.

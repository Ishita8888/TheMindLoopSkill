---
name: "mindloop-video-production"
description: "Use whenever the user asks to make a new video, episode or reel for The Mind Loop channel (Instagram and YouTube), including FREE BUT HOW? and Under the Hood."
---

# The Mind Loop: video production rules

Channel: The Mind Loop (@themindloophq on Instagram, @TheMindLoop_YT on YouTube). Vertical 1080x1920, 30 fps, built with HyperFrames (HTML + GSAP) and ffmpeg on the user's PC.

Root: `D:\MindLoop\themindloophq-main`, or the `themindloophq-main` folder the user names if D:\ is not there. **Input: the episode folder** the user names (e.g. `...\FREE_BUT_HOW_EP1`); ask for it if not given. Everything below is relative to that folder. Find its subfolders case-insensitively and accept the user's spellings (`Brief`/`brief`, `Refrences`/`References`, `Output`/`output`). If the user's computer folder is not reachable, say so and ask them to open the chat in the Claude desktop app with that folder added.

**Setting up a new episode folder:**
1. Copy `brand\house_kit\compositions\` (series tag `header.html`, opening `title-lockup.html`) and `brand\house_kit\build\` (alignment, audio, finish and spacing-check scripts) into the episode.
2. Copy whatever else is missing (index.html, compositions, assets\fonts, assets\vendor, build, package.json, hyperframes.json) from `_episode_template\`, without overwriting anything already there.

Never edit the template itself.

## House style (binding for every episode and series)

`brand\house_style.md` is the locked look, approved on Under the Hood EP1. Read it in full before designing. Its rules win over every other brand file, and over episode references for anything it fixes. The essentials:

- **Three fixed bands.**
  - Series tag at top 344 (Inter 700/400 36, cyan bar, on screen from 3.0 s until the end of the main part).
  - Content between y 392 and 1464.
  - Captions at top 1464.
- **Equal spacing.** Every shot's settled content block is centred between the tag and the captions, so the gaps above and below are equal. Use a per-shot `.cam` offset, and glide 0.7 s `power2.inOut` when the block's height changes. Nothing may overlap the tag, the captions or other graphics. Check with `node build/measure_gaps.cjs <snapshot frames>`: every shot must say OK.
- **Captions.**
  - Bottom band, Outfit 66/80, centred, 1 to 4 words and at most 22 characters per phrase, never a lone word.
  - The spoken word is bold white inside an **Ember (#FFB23E) selection box with two round handles** (top-left, bottom-right). Spoken words turn grey 400.
  - Timings come from forced alignment of the voiceover. No underline bars and no top captions.
- **Stage column.** x 72 to 1008. Feed-safe y 285 to 1635. Keep everything above y 1560 (Reels overlay).
- **Type and colour.**
  - Fonts: Outfit, Inter and JetBrains Mono only.
  - Background: Ink with a radial lift and a faint 60 px grid.
  - Accents: Cyan is the system accent; Ember is only for the caption box and lock brackets.
- **No fine print:** no "illustrative" or "values vary" style disclaimers on screen.
- **Chat or app screens:** the real app's dark mobile look. For ChatGPT that means:
  - a black window and round top buttons,
  - the user message in a grey pill and the reply as plain white text, followed by the action icons,
  - the "Ask ChatGPT" composer with a mic and a blue voice button,
  - no logos.

  Keep it stage-width.
- **Closing shot of the main part:** no channel logo or name; the platform end clip carries the brand. End on a visual summary of the idea (EP1: the Predict → Select → Add loop ring). Everything in it stays visible until the cut.
- **Reuse code.** Start from `brand\house_kit\build\make_scenes_reference_UTH_EP1.cjs`. Reuse its FONTS and BASE CSS, `comp()` with the camera wrapper, the caption builder, the chat window and the index writer. Write only the episode's own shots fresh.

## Steps, in order, for every video

1. **Look and feel.** Read `brand\house_style.md` first. Then read `brand\references\` (reference videos, frames, contact sheets, reference_analysis_*.md, visual_comparison.md), `brand\design_system_v2.md` and `brand\motion_language.md` for background: tokens, eases and timing scale, where house_style does not override them.
2. **Episode references.** If the episode's own References folder has files, read them too. They take priority for that episode's scene content and any styling that `house_style.md` leaves open. They do not move the bands, the caption style or the spacing rule unless the user says so. State in one line what you took from each.
3. **Story.** Read the episode's Brief folder (storyboard and voiceover script; they may be .docx files, so extract their text; the voiceover may also be an audio file).
   - Build one scene per storyboard shot as HyperFrames compositions mounted in `index.html`, plus the series-tag host and the captions host.
   - The main part's length must match the voiceover audio: measure it with ffprobe and snap shots to frames.
   - Never change the narration wording.
   - Get word timings by forced alignment (`build\force_align.ps1`, then `build\forced_to_words.cjs`, giving `build\words.json`).
4. **Music.** Use the background music in `brand\music\` for every video (default Mixkit Fallen Asper; Forest Walk only if asked). Trim and fade it to the video length and duck it under the voice. Soft SFX go on visible actions (`build\audio\make_audio.sh`).
5. **End scene, two versions.** Render the main part once, then join with ffmpeg (`build\finish.sh`; do not re-render per platform):
   - Instagram: `_episode_template\assets\video\LastScene\TheMindLoop_Instagram.mp4` plus audio `_episode_template\assets\audio\voiceover\ElevenLabs_Insta.mp3`
   - YouTube: `_episode_template\assets\video\LastScene\TheMindLoop_YouTube.mp4` plus audio `_episode_template\assets\audio\voiceover\ElevenLabs_YT.mp3`

   Replace the clip's own audio with the ElevenLabs file unless the user says to keep the clip's voice. Match resolution, fps and audio rate before joining; re-encode only if needed.
6. **Deliver.**
   - Save `final_instagram.mp4` and `final_youtube.mp4` in the episode's Output folder, in subfolders `instagram` and `youtube`.
   - Before rendering:
     - Run `npx hyperframes check`. Fix every error; the Reels bottom-edge flag on captions is expected.
     - Snapshot one settled frame per shot, look at them and run `measure_gaps.cjs`.
   - After rendering, verify the finals with ffprobe (1080x1920, 30 fps, audio present, expected duration) and a few extracted frames.
   - Tell the user the locations and durations.

If something required is missing (storyboard, voiceover, last-scene clip, music), say what is missing and stop; do not invent it.

# The Mind Loop: video production rules (apply to EVERY new video)

Channel: The Mind Loop (@themindloophq on Instagram, @TheMindLoop_YT on YouTube). Vertical 1080x1920, 30 fps, built with HyperFrames (HTML + GSAP) and ffmpeg.
Root = D:\MindLoop\themindloophq-main. **Input: the episode folder** the user names (e.g. `D:\MindLoop\themindloophq-main\FREE_BUT_HOW_EP1`); ask if not given. Everything below is relative to that folder. Find its subfolders case-insensitively and accept the user's spellings (`Brief`/`brief`, `Refrences`/`References`, `Output`/`output`). If the episode folder lacks project files (index.html, compositions, assets\fonts, assets\vendor, build, package.json, hyperframes.json), copy them from `_episode_template\` without overwriting anything already there. Never edit the template itself.

When asked to make a video, follow these steps in order. Do not skip any.

1. **Look and feel.** Read everything in `brand\references\` (reference videos, frames, contact sheets, reference_analysis_*.md, visual_comparison.md) and `brand\design_system_v2.md`, `brand\motion_language.md`. Derive the visual, text and motion style from them so every video shares one look. Use only the channel palette and fonts (Outfit, Inter, JetBrains Mono, local files in `assets\fonts`).
2. **Episode references win.** If the episode's own References folder has files, read it too. Where it differs from `brand\references\`, the episode references take priority for styling and scenes. State in one line what you took from each.
3. **Story.** Read the episode's Brief folder (storyboard + voiceover script; they may be .docx files, so extract their text; the voiceover may also be an audio file). Build one scene per storyboard shot as HyperFrames compositions, mounted in `index.html`. The total length of the main part must match the voiceover audio length (measure it with ffprobe; snap shot times to frames). Do not change the narration wording.
4. **Music.** Use the background music from `brand\music\` for every video (default: Mixkit_FallenAsper; Forest Walk only if the user asks). Build the bed to the video length, trim/fade only, duck under the voice.
5. **End scene (two versions).** Do not re-render the main video for each platform. Render the main part once, then with ffmpeg join:
   - Instagram: `_episode_template\assets\video\LastScene\TheMindLoop_Instagram.mp4` + CTA audio `_episode_template\assets\audio\voiceover\ElevenLabs_Insta.mp3`
   - YouTube: `_episode_template\assets\video\LastScene\TheMindLoop_YouTube.mp4` + CTA audio `_episode_template\assets\audio\voiceover\ElevenLabs_YT.mp3`
   Replace the clip's own audio with the ElevenLabs file unless the user says to keep the clip's voice. Match resolution, fps and audio rate before stream-copy joining; re-encode only if needed.
6. **Deliver.** Save `final_instagram.mp4` and `final_youtube.mp4` in the episode's Output folder, in subfolders `instagram` and `youtube`. Run `npx hyperframes check` before rendering, look at snapshot frames, and verify the finals with ffprobe (1080x1920, 30 fps, audio present, expected duration) and a few extracted frames. Tell the user the file locations and durations.

If something required is missing (storyboard, voiceover, last-scene clip, music), say what is missing and stop; do not invent it.

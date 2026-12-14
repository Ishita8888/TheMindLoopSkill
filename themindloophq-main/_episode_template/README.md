# Episode template (The Mind Loop)

Copy this whole folder to start an episode, e.g. `FreeButHow_Ep01_WhatsApp/`, then:

1. Edit `meta.json` (id, name) and `package.json` (name).
2. In `index.html` set the title-lockup variables (`series`, `episode`, `title`, `emphasis`) and the same `series`/`episode` on header and end card.
3. Put the new narration in `assets/audio/voiceover/`, the channel background music is already in `assets/audio/music/` (Mixkit Fallen Asper is the main bed; Forest Walk is the alternate; masters also in `../brand/music/`).
4. Add one composition per shot in `compositions/` and mount it where `SHOTS GO HERE` is.
5. Adjust times: header hide time is hard-coded in `compositions/header.html` (5.6 s in, 48.6 s out); end card start/total in `index.html` and `build/render_all.sh` (MAIN_END, TOTAL).
6. `npx hyperframes check`, then `build/render_all.sh` (needs `HF_CLI`).

Shared by every episode: fonts, GSAP, CTA voiceovers, background music, overlays; style references stay in `../brand/references/` (not copied per episode).
Ready to use: fonts (`assets/fonts`), GSAP (`assets/vendor`), CTA voiceovers (`assets/audio/voiceover` (ElevenLabs_Insta.mp3 / ElevenLabs_YT.mp3), Follow/Subscribe), title lockup, running header, end card, safe-area guides.
`build/audio/make_mix.cjs` and `make_music_bed.cjs` are Episode 01 scripts (cue times, 60.8 s): copy and adapt, do not run as-is.
Brand rules live in `../brand/design_system_v2.md`.

Put the end-scene clips in `assets/video/LastScene/` (TheMindLoop_Instagram, TheMindLoop_YouTube). Workflow rules: see `../CLAUDE.md`.

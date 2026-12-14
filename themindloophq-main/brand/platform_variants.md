# Episode 01 — Platform variants and rendering architecture

Status: **PROPOSAL.** No render has been run, no composition edited, no audio generated.

> **AMENDMENT (user decision): no tempo change.** The 1.02x speed-up is dropped; narration plays at its recorded speed. Pauses are still capped at 0.30 s, and a small runtime overrun is accepted. Expected runtime is about 60.4 s (Instagram) / 60.7 s (YouTube). The main-section times below were computed with the speed-up, so they are about 2% too early (about +1.1 s by 53 s). They will be regenerated from the build script before any composition is edited. Shot 11 (CTA) start moves to about 54.4 s.

## 1. What differs between platforms

Everything is shared except the end card text and the CTA voiceover.

| Item | Instagram | YouTube |
|---|---|---|
| CTA voiceover file | `ElevenLabs_Insta.mp3` (5.956 s) | `ElevenLabs_YT.mp3` (6.269 s) |
| CTA wording | "Interested in more? **Follow** The Mind Loop as we uncover how the world around us really works." | "Interested in more? **Subscribe** to The Mind Loop as we uncover how the world around us really works." |
| On-screen verb | `FOLLOW` | `SUBSCRIBE` |
| On-screen handle | `@themindloophq` | `@TheMindLoop_YT` |
| Animation, colours, layout, music, SFX, signature | identical | identical |
| Output | `output/instagram/final_instagram.mp4` | `output/youtube/final_youtube.mp4` |

**YouTube handle resolved: `@TheMindLoop_YT`** (confirmed by you; matches the voiceover file). The storyboard's `@TheMindLoopHD` is superseded. The handle stays a single config value.

## 2. Config (single source of truth)

`production/platforms.json` (to create on approval):

```json
{
  "instagram": { "ctaVerb": "FOLLOW",    "handle": "@themindloophq",        "ctaVo": "assets/audio/voiceover/ElevenLabs_Insta.mp3", "out": "output/instagram/final_instagram.mp4" },
  "youtube":   { "ctaVerb": "SUBSCRIBE", "handle": "@TheMindLoop_YT", "ctaVo": "assets/audio/voiceover/ElevenLabs_YT.mp3", "out": "output/youtube/final_youtube.mp4" }
}
```

Shared: `series = UNDER THE HOOD`, `episode = EPISODE 01`.

## 3. What already exists

`index.html` already mounts 11 shot compositions at fixed times, and Shot 11 (`compositions/s11-endcard.html`) already takes `ctaVerb`, `handle`, `series`, `episode` through its host `data-variable-values`. It is the reusable end-card component; no new component is needed, only a standalone mount (below). `render --variables` only reaches the root composition (issues report C4), so platform values go on the host element, set by the build script per run.

## 4. Proposed architecture

```
                 ┌────────────────────────────────────────────┐
                 │  main.html  (shots 01–10 + title + header)  │  0 – 53.50 s, video only
                 └───────────────────────┬────────────────────┘
                                         │ render ONCE
                                         ▼
                        build/video/main_0-53.5.mp4   (visual-quality H.264, closed GOP,
                                                       1080×1920, 30 fps, 1605 frames, no audio)

  endcard.html (Shot 11 + vars) ──render ×2 (6.5 s, 195 frames each, cheap)──► build/video/end_ig.mp4
                                                                          └──► build/video/end_yt.mp4
                                                                  (same encoder settings as main)

  build/audio/bed_shared.wav     (music + ambience + SFX + signature, 60.00 s, 48 kHz stereo)  ← made once
  build/audio/vo_main.wav        (copy of main VO, retimed per approved plan)                   ← made once
  build/audio/vo_ig.wav / vo_yt.wav (copies of CTA VO)

  per platform:
    video  = concat(main_0-53.5, end_<p>)       ffmpeg concat demuxer, -c copy (no re-encode)
    audio  = mix(bed_shared, vo_main@0, vo_<p>@53.50) → AAC 48 kHz, -14 LUFS, TP ≤ -1 dB
    final  = mux(video, audio) → output/<platform>/final_<platform>.mp4
```

Why this meets the brief:
- **Shot footage and graphics are rendered once.** Only the 6.5 s end card is rendered per platform (about 11% of the timeline).
- **The shared main is never re-encoded** per platform (stream copy), so it is bit-identical across both exports.
- **Audio is built apart from video**, so the music bed is one continuous file with no seam at 53.50 s. Only the CTA VO differs.
- The sound mix is deterministic: ducking envelopes are precomputed, not live.

### Join at 53.50 s
- 53.500 s × 30 fps = frame 1605 (exact), so the cut lands on a whole frame.
- S10's last frame and S11's first frame must match (S11 is designed as QR modules transitioning into the brand composition). I'll check this with a frame comparison of main frame 1604 against end-card frame 0, and if the end card needs the S10 state, I'll add it to the end-card's own intro rather than change the main.
- Header ends at 47.9 s and the title lockup at 5.5 s, so neither crosses the join.
- Encoder settings must be identical for all segments (same x264 profile, level, GOP, pix_fmt, colour tags) for stream-copy concatenation. If any mismatch appears, fall back to one re-encode of the joined video.

### Fallback (use if the join check fails)
A parameterised root: `index.html` stays as the single source, the build script sets Shot 11's `data-variable-values` and renders the full 60.00 s twice. Costs a second full render but needs no join. Same shared audio bed and same mux step.

## 5. Output spec checks (run after build, per file)

| Check | Target | Tool |
|---|---|---|
| Resolution | 1080×1920 | ffprobe |
| Frame rate | 30 fps constant | ffprobe |
| Duration | 60.00 s (1800 frames); audio within ±1 frame | ffprobe |
| Codec | H.264 High, yuv420p, Rec.709 SDR, AAC 48 kHz | ffprobe |
| Loudness | -14 LUFS ±1, TP ≤ -1 dBTP | ffmpeg ebur128 |
| Join | no black frame, no frame diff spike beyond the designed transition, no audio click at 53.50 s | frame sample + waveform check |
| Shared content | main segment hash identical in both files | sha256 of the copied stream |
| Text | only verb and handle differ in the end card | frame diff of the two end cards |
| `npx hyperframes check --safe-zone reels` | pass | CLI |

## 6. Proposed build order (after your decisions)

1. Approve the timing plan and music source (see audio cue sheet §3–§4) (YouTube handle is settled: `@TheMindLoop_YT`).
2. Transcribe the main VO to a word-level transcript to verify the inferred phrase map (needs approval for a speech model download), or confirm by listening.
3. Retime shots 03–07 in `index.html` and the affected compositions (frame-snapped), keep storyboard and narration unchanged.
4. Create `main.html` and `endcard.html` roots (or equivalent), `platforms.json`, `build/` scripts.
5. Generate the audio (procedural music and SFX, retimed VO copies, mix) and listen/measure.
6. Render the main once, end cards twice, join, mux, run §5 checks, snapshots at the join.

## 7. Open decisions

| # | Decision | Recommendation |
|--:|---|---|
| 1 | Hit 60.00 s by capping pauses at 0.30 s, tempo 1.02× on main, CTA inner pause 0.30 s | Approve (alternatives in the cue sheet §3) |
| 2 | ~~YouTube handle~~ | Resolved: `@TheMindLoop_YT` |
| 3 | Music source: original procedural, or a named licensed download | Original procedural |
| 4 | Download a local speech model for transcription | Optional, improves timing certainty |

## 8. Build record (2026-12-12)
- Shots retimed to the narration (index.html slots plus a piecewise time-warp in shots 03–10; header fade moved to end at 49.0 s). Pre-retime copies: `build/index_backup_pre_retime.html`, `build/compositions_backup_pre_retime/`. Shot starts: S03 5.467, S04 12.000, S05 16.767, S06 26.400, S07 29.767, S08 37.667, S09 42.500, S10 49.000, S11 54.600, end 60.800 (1824 frames).
- Rendered once: `build/video/main_0-54.6.mp4` (1638 frames, silent). End cards: `build/video/end_ig.mp4`, `end_yt.mp4` (186 frames each, same command with only Shot 11's `ctaVerb`/`handle` changed; `build/index_instagram.html` and `build/index_youtube.html` are the two configs). `index.html` is left on the Instagram config.
- Joined with stream copy, audio muxed from `build/audio/mix_<platform>.wav` (AAC 256 k, 48 kHz).
- Outputs: `output/instagram/final_instagram.mp4`, `output/youtube/final_youtube.mp4`: 1080×1920, 30 fps, 60.80 s (1824 frames), -14.1 LUFS. The main-segment video stream is byte-identical in both (matching MD5). No black frames detected.
- The join at 54.6 s is a hard cut from Shot 10 to the end card (the end card opens on a dark frame and assembles itself).

## 9. Placeholder shots replaced by built scenes (2026-12-12)
Shots 01, 02, 07, 08 and 10 are now designed scenes built in HyperFrames (no footage; filming and AI video were declined). The PLACEHOLDER labels are gone. Changes: grain layer on all five; shot 02 phone and stand moved down so they clear the title lockup; shot 07 objects centred in their halves and the generated QR on the POS no longer cropped; shot 08 thumb redrawn (nail, shading, longer so it never ends mid-frame) and a screen glare added; counter highlight and light pool on shots 07 and 10. Pre-change copies: `build/compositions_backup_pre_plates/`; script: `build/build_plates.cjs`. Both finals re-rendered with `build/render_all.sh`.

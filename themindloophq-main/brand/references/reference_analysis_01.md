# Reference 01: analysis

Subject: a 3D-animated explainer on how an airport reads a bag tag and matches a bag to its flight.
File: `references/source_videos/reference_01.mp4`
Contact sheets: `references/contact_sheets/ref01_sheet_01.jpg`, `ref01_sheet_02.jpg` (one frame every 2.5 s), `ref01_keyframes.png` (four full-size frames).

> **Method and limits.** The numbers come from FFprobe, FFmpeg scene detection and loudness filters. The visual notes come from looking at about 40 sampled frames and 4 full-size frames. I did not step through frame by frame, so one-frame flashes and sub-second timing are not measured. I cannot listen to audio, so the sound section is inferred from measurements only. Colours are estimated by eye, not sampled.

## 1. Technical facts

| Item | Value |
|---|---|
| Container, video | H.264, yuv420p, BT.709 |
| Resolution | 720 × 1280 (9:16 vertical) |
| Frame rate | 30 fps constant, 2985 frames |
| Duration | 99.52 s |
| Audio | AAC stereo, 44.1 kHz |
| Loudness | -14.1 LUFS integrated, loudness range 2.4 LU |
| Silence | none over -35 dB, so continuous voice from first to last second |

## 2. Structure and editing rhythm

- Scene detection (score above 0.25) found 26 hits.
- Most of them (about 17) fall in a burst between 40.5 s and 41.4 s. That is a rapid montage or flash sequence of about 1 s. It needs frame-level inspection before we imitate it.
- The remaining cuts are at about 11.3, 38.7, 46.6, 47.3, 53.2, 63.3, 69.2, 74.5, 76.5, 76.8, 80.7 and 93.6 s.
- Outside the burst, shots run 5 to 12 s. The rhythm comes from camera moves inside a shot and from captions changing every 0.4 to 0.8 s, not from cutting.
- Scene detection misses match cuts and push-in transitions. The contact sheet shows several shots that flow into each other, for example a tag close-up that continues into a barcode close-up.
- The film moves through the idea in order: hook (a tag), the physical object, the data behind it, a system view, a stat, a payoff.

## 3. Typography

- **Captions:** one to three words at a time, centred, in the top third of the frame (about 17 % down). The face is a clean geometric humanist sans, similar to Google Sans or Product Sans.
- **Emphasis grammar:** earlier words are regular weight in dim grey-white. The current word is bold and brighter. Key words get a thin blue box with small square corner handles, like a text selection in a design tool.
- **Entrance:** words arrive with a blur-in. The "does" and "three" frames are visibly blurred. The change is quick, about 4 to 6 frames.
- **In-scene type:** the tag is set in a bold grotesque for the city code, with a mono face for the numbers. System data is amber mono text on dark. Small illustrative disclaimers appear in tiny grey type at the bottom.
- **Stat:** "39%" in large white bold numerals, with a small label beside it and a source line underneath.

## 4. Colour and light

- **Ground:** dark charcoal, near #111113, with a soft vignette. The 3D picture is a band across the middle with feathered top and bottom edges, so it fades into the ground.
- **Accents:** industrial yellow (handrails, scan brackets, highlighted data), a red piping line on the luggage, and a lime-green stripe on the tag.
- **Paper tones:** the tag and barcode are cream and white, and are the brightest objects in most shots.
- **Value contrast:** a few shots go almost fully white (around 65 to 70 s) and break the dark rhythm on purpose.
- **Lighting:** soft top light, shallow depth of field, gentle blur on the nearest and farthest surfaces.

## 5. Cinematography and 3D motion

- Stylised low-detail 3D with clean forms and no photoreal texture.
- Camera work: macro close-ups of the label, overhead and three-quarter views of the conveyor, slow push-ins, rack-focus blur, and a tilt along a conveyor line.
- The recurring device is a set of amber corner brackets that lock onto a subject, like a scanner reticle. It tells you "this is the thing being read".
- Data is made physical. A highlighted digit string moves from the tag to a screen. A dot grid shows a stat as a map of bags.

## 6. Sound (inferred, not heard)

- Voice-dominant. The 5 s windows sit steadily between -16 and -18 dBFS RMS, with no pauses.
- The low band (below 110 Hz) is steady at about -23 dBFS for the whole film. That is consistent with a continuous bed or with voice weight. I cannot tell which.
- Loudness is -14.1 LUFS, which suggests it was mastered for platform loudness.
- Nothing in the data shows sound effects on individual actions. This needs a listen.

## 7. What works best here (to carry forward as principles)

1. A single lit physical object that the viewer learns to read, then the data behind it.
2. Caption emphasis that looks like a UI action, so the words feel "selected" as they are spoken.
3. A recurring scanner motif that ties many different shots together.
4. A bright paper-white object against a dark ground for hierarchy.
5. Long camera moves in place of frequent cuts.

## 8. What not to copy

- The text-selection box on key words, its blue colour and the corner-handle detail.
- The airport subject, the tag and barcode layouts, the amber-bracket-on-luggage composition.
- The exact caption position and the blur-in combined with the box.

# Reference 02: analysis

Subject: a motion-graphics explainer on how version control works, aimed at people who build software with AI.
File: `references/source_videos/reference_02.mp4`
Contact sheets: `references/contact_sheets/ref02_sheet_01.jpg`, `ref02_sheet_02.jpg` (one frame every 1.5 s), `ref02_keyframes.png` (four full-size frames).

> **Method and limits.** The numbers come from FFprobe, FFmpeg scene detection and loudness filters. The visual notes come from about 40 sampled frames and 4 full-size frames. One-frame events and sub-second timing are not measured. I cannot listen to audio, so the sound section is inferred from measurements. Colours are estimated by eye.

## 1. Technical facts

| Item | Value |
|---|---|
| Container, video | H.264, yuv420p, colour matrix tagged BT.470BG (a different tag from reference 01) |
| Resolution | 720 × 1280 (9:16 vertical) |
| Frame rate | 30 fps constant, 1638 frames |
| Duration | 54.68 s |
| Audio | AAC stereo, 48 kHz |
| Loudness | -14.1 LUFS integrated, loudness range 2.0 LU |
| Silence | only the last 0.67 s (53.9 to 54.57 s) |

## 2. Structure and editing rhythm

- Scene detection found only two hard cuts, at 14.07 s and 18.53 s.
- Everything else is continuous: elements move, morph, scale and slide in one stage, and the camera pushes in until a UI element fills the frame and becomes the next scene.
- The sequence follows a teaching ladder: a hook (what the thing is, with a large field of data), a concept (a snapshot), a timeline (commits as nodes), the pain point (a failure), the fix (going back), advanced moves (branch, merge, delete, tag), and a call to action (push).
- About 54 s carry roughly 30 distinct ideas, so each idea gets 1.5 to 2 s. It is dense.

## 3. Typography

- **Captions:** the same placement as reference 01. They are centred in the top third, one to three words per chunk, in the same Google-Sans-like geometric sans.
- **Emphasis grammar:** earlier words are regular weight in grey. The current word is bold white. Key words turn lime green, bold, with a thick lime underline bar.
- **Entrance:** blur-in with a small rise, as in reference 01. Two-line chunks stack ("So how do you / **keep**").
- **Labels:** commit identifiers set in a bold monospace. Branch and tag labels are white pills with dark text and a small icon. Dates are tiny mono type under each node.
- **UI text:** real-looking software UI (file lists, a terminal in teal, a browser popover) is set larger than life so it stays readable on a phone.

## 4. Colour and light

- **Ground:** almost black with a faint blue-green cast, near #07090B, with a very subtle grid.
- **Accent:** one hot lime green, near #C6F432, for the highlighted caption word, the timeline line, the node rings and the glow. A single accent gives it strong cohesion.
- **Secondary:** white pills and cards, a muted red for errors and deletion, teal for the terminal, and the colours of real brand logos where they appear.
- **Lighting:** flat and graphic for UI. One shot is lit like a product photograph, a laptop on a warm-lit wooden desk against black, used to ground the abstract with something real.
- **Glow:** nodes and lines have a soft outer glow. The opening plane has bright scan-lines that fade to black at the horizon.

## 5. Camera and motion graphics

- **Opening:** a flat UI is tilted into perspective and extruded into stacked layers, with a lime path running through them. It reads as 3D but is a stack of 2D planes.
- **Zoom-through transitions:** the camera pushes into a window, and the window's content becomes the whole frame.
- **Physics:** a cluster of circular avatars falls and piles up like bubbles to show a count (the fork number).
- **Timeline:** nodes connected by a lime arrow, each with a folder-icon "snapshot" under it. Branches curve away and rejoin. This is a very clear piece of diagram design.
- **Stat treatment:** a large percentage floating above a wall of small data characters in perspective.
- **Easing:** most moves look like fast-out, slow-settle curves, with small overshoots on pills and tags.

## 6. Sound (inferred, not heard)

- Voice-dominant: 5 s windows between -16 and -18.5 dBFS RMS.
- The low band (below 110 Hz) is quiet (-30 to -29 dBFS) in the first 15 s, rises to about -23 dBFS between about 15 s and 35 s, then falls back to about -30 dBFS. This is consistent with a music or bass swell under the middle section. It could also be a change in the voice. Needs a listen.
- Loudness is -14.1 LUFS, the same as reference 01, which suggests the same platform mastering.

## 7. What works best here (to carry forward as principles)

1. One accent colour on a near-black ground gives unusual cohesion and instant hierarchy.
2. A teaching ladder where each idea is a small diagram that builds on the last.
3. Zoom-through transitions that keep the film as one continuous space.
4. Real-looking UI at larger-than-life scale so the viewer sees "the real thing".
5. A grounding photographic object (the laptop) between abstract diagrams.

## 8. What not to copy

- The lime-green colour and its underline treatment.
- The commit-graph layout (nodes, arrows and folder icons), and the avatar cluster.
- Real third-party interfaces and logos. We should build our own UI mock-ups and use real marks only with rights.
- The "stack of tilted layers with a glowing path" opening as a complete composition.

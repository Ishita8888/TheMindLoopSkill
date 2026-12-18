# Under the Hood Ep 01: layout (v3, matched to brand/references 01 and 02)

All numbers are px on the 1080 × 1920 frame.

## What the references do (measured on reference_02 at 26.5 s and the contact sheets)
- The caption is the only text layer. No headlines, no running header, no spaced-out label text.
- Caption: geometric sans, about 66 px at 1080 width, centred, line centre about y 360 (18–19 % down). Words appear as they are spoken; earlier words fall back to a regular grey, the current word is bold in the accent with a thick underline bar.
- Objects and UI are drawn larger than life, 85–100 % of the frame width, filling the band below the caption to the lower part of the frame. Real-looking app windows, big mono identifiers.
- Tiny grey disclaimers ("illustrative") sit low in the frame.
- Ground: near-black with a very faint grid; one accent for the diagram.

## Instagram / Reels visibility
- Feed shows a 4:5 crop of the reel: y 285 – 1635 visible.
- Full-screen: the bottom ~420 px carries the account name, post caption and buttons; the right ~140 px carries the action buttons from about y 1000 down.
- So everything that matters sits in **y 300 – 1440**, **x 72 – 1008** (graphics) with text inside x 90 – 990.

## Zones
| Zone | y | Notes |
|---|---|---|
| Caption | 316 – 476 | Outfit 66 / 80, up to 2 lines, width 936. Spoken word: Outfit 700 Ember #FFB23E + 7 px Ember underline with soft glow. Said words: Outfit 400, Paper at 55 %. |
| Stage | 560 – 1440 | full-width objects, x 72 – 1008 |
| Fine print | 1392 | Inter 400 26, Fog 70 %, centred |

## Worked example (shots 07 – 14, identical geometry)
| Element | Position |
|---|---|
| Model bar | x 72 – 1008, y 560 – 672 (label left, parameter grid 288 × 96 right) |
| Sentence rows 1 / 2 / 3 | y 720 / 864 / 1008, chips 120 tall, JetBrains Mono 700 76, gap 24 |
| Sentence left edge | x 141 (full second row ON THE MAT + slot centred) |
| Candidates | y 1176, three cards 296 wide at x 72 / 392 / 712 |
| Likelihood tracks / fine print | y 1312 / 1344 |

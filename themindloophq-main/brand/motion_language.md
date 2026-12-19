# The Mind Loop: motion language (proposal)

> **Superseded in part by `house_style.md` (house style v3, December 2026).** Where they differ (layout bands, captions, emphasis colours, chat UI, closing shot, minimum text), `house_style.md` wins.


All timings are multiples of one frame at 30 fps (1 frame = 0.0333 s) so they land cleanly. Everything must be a pure function of timeline time (no random values, no real-time clocks), as HyperFrames requires.

## 1. Character of the motion

**Calm, precise, confident.** Things arrive fast, settle softly and then hold. The film is never busy for the sake of it. The viewer should feel guided, not pushed.

| Reference trait | What we take | What we do differently |
|---|---|---|
| 01: measured cinematic camera | Long camera moves in a shot, slow push-ins | Add a diagram reveal at the end of a push |
| 02: continuous stage | Morph and zoom-through between ideas | Fewer ideas per second so each can land |
| Both: blur-in word entrances | Short blur-in | Paired with our loop ring, not a box or underline |

## 2. Timing scale

| Name | Duration | Frames | Use |
|---|---|---|---|
| Tick | 0.10 s | 3 | Small state changes, sound-effect syncs |
| Quick | 0.18 s | 5 | Caption word entrance |
| Base | 0.35 s | 10 | Loop draw, label and card entrances |
| Settle | 0.60 s | 18 | Object reveals, number count start |
| Move | 1.0 to 1.5 s | 30 to 45 | Pans, node-to-node travel |
| Camera | 3 to 6 s | 90 to 180 | Push-ins and orbits |
| Hold | 0.5 to 1.5 s | 15 to 45 | Let a finished idea rest |

## 3. Easing

| Purpose | GSAP ease |
|---|---|
| Entrances | `power3.out` |
| Snappy arrivals (cards, labels) | `expo.out` |
| Exits | `power2.in` |
| Camera moves and travel | `power2.inOut` |
| Small overshoot (nodes locking on) | `back.out(1.4)` |
| Number counting | `power1.out` |

No linear motion except scan lines and progress fills. No bounce.

## 4. Signature motions

### 4.1 Word entrance
Opacity 0 to 1, blur 8 px to 0, rise 10 px to 0, 0.18 s, `power3.out`. Words in a chunk follow the voice, not a fixed stagger.

### 4.2 The loop (emphasis)
A thin ring drawn around the key word by animating the stroke offset, 0.35 s, `power2.out`, starting a few frames before the word is spoken. It holds until the chunk ends, then fades over 0.10 s. The ring is slightly irregular, like a hand-drawn circle, and overshoots its start point by a small amount.

### 4.3 Scan lock
Four Ember corner brackets start 12 % larger than the subject and ease in to a tight fit, 0.35 s, `back.out(1.4)`. A one-frame brightness pulse on lock. Used when the narration says "look at this". Limit: once per shot.

### 4.4 Zoom-through
The camera pushes toward a panel until it fills the frame, then the panel's content becomes the next scene.
- Push: 1.0 s, `power2.in`.
- Cross: the last 6 frames cross-fade into the new scene at the same scale.
- Settle: the new scene eases out of a 4 % scale over 0.35 s.

### 4.5 Nodes and links
A node appears (scale 0.6 to 1, 0.35 s, `back.out(1.4)`), then the link draws toward the next node (0.6 s, `power2.out`). Nodes light in Signal when the narration reaches them.

### 4.6 Big number
The numeral counts up over 0.9 s with `power1.out`, then holds. The label fades in under it 0.18 s after the count ends. Use tabular figures so digits do not jitter.

### 4.7 Section close
The loop stroke traces a full ring around the final hero and fades. The same ring opens the next section or the next film (series signature).

## 5. Camera

- **Push-in:** 3 to 6 s, 4 to 12 % scale change, `power2.inOut`. The default move.
- **Pan or tilt:** 1.5 to 3 s along a line the eye already follows.
- **Orbit:** reserved for hero objects, up to 25 degrees.
- **Rack focus:** a 0.35 s blur change between foreground and background to shift attention.
- No handheld shake. No random drift.

## 6. Cutting and rhythm

- **Shot length:** 4 to 10 s with a camera move, then a transition.
- **Hard cuts:** only on a hit (a stress word or a number), at most one every 8 to 12 s, always on a frame that matches the voice.
- **Idea density:** about one new idea every 3 to 5 s. The references run at 1.5 to 2 s in the denser one, and we deliberately go slower so the visuals can breathe.
- **Montage burst:** allowed once per film (up to 1 s of rapid cuts) for a surge of examples.
- **Rule of three:** no more than three things moving at once. If a fourth is needed, the first must have settled.

## 7. 2D and 3D motion

- **2D layers with perspective** (tilted planes and parallax) are the default. Offsets between layers of 2 to 6 % create depth during a push-in.
- **Real 3D** only for hero objects. It must be driven by timeline time. Choice of engine (CSS 3D, Three.js) will be decided in production planning. Adding any package needs your approval first.
- **Glow and blur** on text and graphics through GSAP is acceptable. Any grade, grain or blur on real footage goes through HyperFrames' media-treatment tool, not CSS filters.

## 8. Sound design

| Layer | Treatment |
|---|---|
| Voice | Leads. Mastered so the finished film measures about -14 LUFS integrated, to match both references |
| Music | A low, continuous bed 20 to 26 dB under the voice. It builds gently in the middle of the film and thins out for the close (the second reference's bass energy rose in the middle third, which is consistent with that arc) |
| Effects | Only on visible actions: a soft click for scan lock, a short airy sweep for zoom-through, a quiet tick as numbers land, a thin chime for the loop closing. No effect on every caption word |
| Silence | 0.3 to 0.5 s of near silence before the key reveal of a film |

Caveat: I inferred the references' sound from loudness and band-level measurements only. A listening pass would confirm their music progression and effects.

## 9. Pacing arc for a film

1. **Hook (0 to 8 s):** a lit object, one question, the loop appears.
2. **Object (8 s onward):** macro and wide views of the real thing.
3. **Mechanism:** the diagram builds with nodes and links.
4. **Number:** one stat with the big-number treatment.
5. **Turn:** a surprise or a contradiction, with a hold.
6. **Close:** the loop completes and the opening object returns in a new light.

## 10. Do and don't

**Do:** hold finished ideas, move the camera before cutting, tie sound to visible actions.

**Don't:** stagger everything, animate for its own sake, use more than three simultaneous motions, loop animations forever, use real-time randomness.

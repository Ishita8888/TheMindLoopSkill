# The Mind Loop: design system v2 (Lit Room, Episode 01 locked)

> **Superseded in part by `house_style.md` (house style v3, December 2026).** Where they differ (layout bands, captions, emphasis colours, chat UI, closing shot, minimum text), `house_style.md` wins.


Supersedes `design_system_v1.md`, `visual_style_bible.md` and `typography_system.md` wherever they differ. Those stay as the research record.

## What changed from v1

| Topic | v1 | v2 |
|---|---|---|
| Loop ring | One ring on a key word, ring-and-dot end mark | **Removed completely.** No circle or ring around any word, heading, caption or mark |
| Emphasis | Ring, cyan colour, Ember brackets | Colour or weight change, a thin cyan vertical marker, small cyan corner markers on information panels, restrained light sweeps |
| Brand mark | Ring + dot | Square-module mark (5 × 5 grid resolved into a square ring, one cyan module) and the rounded-square header mark |
| Typography | Combination A | **Unchanged:** Outfit (display), Inter (body), JetBrains Mono (technical data) |
| Identity | Lit Room | **Unchanged** |

## Tokens

Ink `#0A0C10` · Graphite `#14181F` · Slate `#2A3140` · Paper `#F4F1EA` · Fog `#8E97A8` · Loop Cyan `#38E1D3` (scanning, data, keys, notes) · Ember `#FFB23E` (amount only). Violet unused in this episode. At most two accents per scene, Paper and Fog are neutrals.

## Format

1080 × 1920, 30 fps, 60.00 s. Safe area x 120–888, y 288–1248. Minimum text 28 px. Local fonts only (`assets/fonts/`), GSAP local (`assets/vendor/`).

## Components in use

- **Information panel:** Graphite fill, 2 px Slate border, 26 px radius, four cyan L-shaped corner markers.
- **Field marker:** 6 px cyan vertical bar beside the selected payload row; other rows drop to 35 % opacity.
- **Field card:** Graphite, 22 px radius, 6 px left accent bar (Ember, Paper or Cyan), Inter 700 caps eyebrow, JetBrains Mono key = value, display value in Outfit or Inter.
- **Excluded card:** dashed 2 px grey border, Fog label, outside the payload panel.
- **Stage tracker (Shot 03):** four segments plus one mono label at a time.
- **Currency symbol:** ₹ is a vector glyph (`.rs`) because no local font has it.

## Payload text

`upi://pay?pa=merchant@bank&pn=Sample%20Cafe&am=120.00&cu=INR&tn=Table%207`, shown line-broken with a dim `&` at the end of each line so the lines concatenate to the exact string.

## Synthetic QR

25 × 25 matrix from one seeded generator (seed 1103, Shots 01, 02, 03, 07 left, 10). Shot 07 right uses seed 2207. Random data modules, no format information, so the pattern cannot decode to anything.

## Revision 2 additions
- Rings and circular highlights are removed everywhere; emphasis = cyan colour, weight, accent bar, corner brackets, light sweep.
- Title lockup and running header share `series` and `episode` variables. See production_plan_ep01.md, Revision 2.
- Type scale: lockup title 74, headlines 84–128, amount 176, mono payload rows 46, labels ≥ 28.
- Zones: upper editorial 288–640, hero 640–1260, support 1260–1440.

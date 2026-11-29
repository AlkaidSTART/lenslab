# Color science

Normative sources:

- `packages/color-spec/color-spaces.md` — spaces and transfer functions
- `packages/color-spec/parameters.md` — parameter meanings and ranges
- `packages/color-spec/pipeline.md` — stage order

This document explains the reasoning behind them.

## Working space

Capture output is **linear Rec. 2020**; editing happens in **linear Display P3**.
Both are scene-referred and float32. sRGB is only ever an export target.

Why linear: every adjustment is defined in linear light, so exposure is a
multiply, and LUTs authored in linear stay consistent across highlights. Doing
midtones work in gamma space would make presets look different depending on the
display the user is on.

## Tone model

- Contrast pivots on linear 0.18 (middle grey).
- Highlights/shadows use a luminance-masked S-curve, not per-channel curves, so
  hues do not shift when a channel alone crosses the mask boundary.
- Whites/blacks are point offsets applied at the ends of the tone stage.

## Creative color

- `temperature`/`tint` shift along an orthogonal pair of axes in a perceptual
  space, not raw RGB scaling, so skin tones do not go magenta.
- `vibrance` scales chroma by inverse saturation so already-saturated colors do
  not clip first.
- `saturation` at −1 must produce exactly the Rec. 709 luminance, matching the
  monochrome category.

## LUTs

Authored in linear Display P3 in/out, 33³ or larger, tetrahedral interpolation.
`tools/lut-converter` validates structure; a LUT that is authored in sRGB must be
converted before it enters `assets/luts/`.

## Cross-platform parity

The same input and the same preset must produce the same float output on both
platforms. `tools/image-benchmark` enforces PSNR ≥ 42 dB and ≤ 0.1 % mismatched
pixels. A regression below that is a bug, not a tolerance.

## Open questions

- Whether tone and color stages need a shared reference implementation in a
  scripting language for CI golden tests
- Gamut mapping strategy for wide-gamut → sRGB export (clip vs perceptual)

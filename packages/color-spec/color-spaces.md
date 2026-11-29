# Color spaces

## Spaces in play

| Space                       | Use                                             | Encoding        |
| --------------------------- | ----------------------------------------------- | --------------- |
| Camera native (e.g. RAW)    | Sensor data                                     | Linear, unbounded |
| Rec. 2020 (linear)          | Capture working space, camera-engine output      | Linear float32  |
| Display P3 (linear)         | Edit working space                               | Linear float32  |
| Display P3 (sRGB transfer)  | Preview surfaces                                 | Non-linear f32  |
| sRGB                        | Export for web/sharing                           | Non-linear 8/16 |

## Transfer functions

- **sRGB transfer** — the piecewise sRGB OETF/EOTF, not gamma 2.2.
- **PQ (SMPTE ST 2084)** — HDR capture path only; tone mapping to SDR happens
  before preset application so presets look identical on both platforms.
- **HLG** — not supported in v1.

## Gamut handling

Out-of-gamut values are **clipped only at the final export step**. All
intermediate stages must preserve values outside `[0, 1]` so highlights from
HDR capture are not lost before the look is applied.

Matrix conversion order:

```
camera native → linear Rec.2020 → linear Display P3 → stage chain → export space
```

Conversion matrices live in each platform's `ImageEngine/ColorSpace` (Swift) and
`imageengine/ColorSpace` (Kotlin) and are generated from the same constants file
that this document describes.

## Precision

- Working buffers: `float32`.
- No 8-bit quantization between stages; the only quantized buffers are preview
  (10-bit) and final export.

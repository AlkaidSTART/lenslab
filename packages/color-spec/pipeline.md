# Pipeline

Stage order is fixed. Changing it invalidates every preset, so it requires an
ADR.

```
1. Decode            RAW/HEIF → camera native linear
2. Gamut convert     native → linear Rec.2020 (capture) → linear Display P3
3. White balance     multipliers from capture metadata or manual temp/tint
4. Exposure          scene-linear EV offset (adjustments.exposure)
5. Tone              contrast, highlights, shadows, whites, blacks
6. Color             temperature/tint (creative), saturation, vibrance
7. LUT               .cube 3D LUT, blended by `lut.strength`
8. Detail            clarity (local contrast)
9. Grain             monochrome noise, scale-invariant
10. Vignette         radial falloff
11. Export convert   linear P3 → output space, clip, encode
```

## Where preview and capture diverge

Preview must never be used to compute the captured image. The preview applies
the same chain to a proxy resolution buffer; capture re-runs it on the full
resolution buffer. A shared `Pipeline` abstraction owns the stage list so the
two paths cannot drift.

## Performance budget

| Stage      | Target (per stage, 12 MP) |
| ---------- | ------------------------- |
| Tone       | < 4 ms                    |
| LUT        | < 6 ms                    |
| Grain      | < 5 ms                    |
| Full chain | < 30 ms                   |

All stages run on GPU (Metal / Vulkan). CPU fallback exists for tests only.

## LUT format

- 3D `.cube` files, 33³ default, 65³ max.
- LUTs are authored in **linear Display P3 in, linear Display P3 out**; the
  converter tool validates this.
- Mesh interpolation: tetrahedral, matching on both platforms.

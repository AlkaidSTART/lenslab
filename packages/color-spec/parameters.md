# Parameters

Every field below maps 1:1 to `packages/preset-schema/schema/preset.schema.json`.
Names never change across platforms: JSON `temperature` → Swift `temperature` →
Kotlin `temperature`.

## Adjustments

| Field        | Range      | Unit    | Definition                                                       |
| ------------ | ---------- | ------- | ---------------------------------------------------------------- |
| `exposure`   | −4 … 4     | EV      | Scene-linear multiplier `2^ev`                                    |
| `contrast`   | −1 … 1     | unit    | Pivot 0.18 in linear; S-curve strength                            |
| `highlights` | −1 … 1     | unit    | Luminance-masked tone curve, upper half (luma > 0.5)              |
| `shadows`    | −1 … 1     | unit    | Luminance-masked tone curve, lower half                           |
| `whites`     | −1 … 1     | unit    | White-point offset, applied last in tone stage                    |
| `blacks`     | −1 … 1     | unit    | Black-point offset, applied first in tone stage                   |
| `temperature`| −1 … 1     | unit    | Creative warm/cool shift, ±2000 K equivalent at full scale         |
| `tint`       | −1 … 1     | unit    | Green/magenta shift along the perpendicular axis                  |
| `saturation` | −1 … 1     | unit    | Uniform chroma scale; `−1` = monochrome                          |
| `vibrance`   | −1 … 1     | unit    | Chroma scale weighted by inverse saturation                       |
| `clarity`    | −1 … 1     | unit    | Unsharp mask on luminance, radius ≈ 0.03 × short edge             |
| `grain`      | 0 … 1      | unit    | Gaussian noise amplitude, scale-invariant across resolutions       |
| `vignette`   | −1 … 1     | unit    | Radial falloff; negative darkens corners                          |

### Sign conventions

- Positive `highlights` **brightens** highlights (not recovers). Presets that
  should recover use negative values. This matches Lightroom so users can
  transfer intuition.
- `vignette` negative = darken.

### Storage vs. interpretation

Values are stored in the normalized form above; the ranges are the same as the
JSON Schema. Note that `exposure` is stored in **stops** (−4 … 4 EV), not
normalized: the schema and both native models use EV directly so a preset reads
the way a photographer thinks.

## LUT

`lut.strength` blends the look as `result = mix(base, lut(base), strength)`.

## Compatibility

- Unknown fields are **rejected** by the schema (`additionalProperties: false`)
  so a typo fails loudly instead of silently doing nothing.
- Removing or renaming a field requires bumping `schemaVersion` and providing a
  migration table in `docs/PRESET-SPEC.md`.

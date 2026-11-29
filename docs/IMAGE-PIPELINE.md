# Image pipeline

Implementation contract: `packages/color-spec/pipeline.md` is the normative
definition. This document covers the engineering side.

## Stages

```
decode → gamut → white balance → exposure → tone → color → LUT → clarity → grain → vignette → export
```

Stage order is fixed. Reordering requires an ADR because it changes every
preset's output.

## Platform implementations

| Stage      | iOS                             | Android                          |
| ---------- | ------------------------------- | -------------------------------- |
| Decode     | ImageIO / CoreImage             | ImageDecoder / CameraX           |
| Gamut      | Metal compute (`ColorSpace/`)   | Vulkan compute or RenderScript replacement |
| Tone/Color | Metal compute (`Filters/`)      | same                             |
| LUT        | Metal texture, tetrahedral      | same                             |
| Grain      | Metal compute, seeded noise     | same                             |

## Precision and color

- Working format: `float32`, linear Display P3 in → linear Display P3 out.
- No 8-bit intermediate buffers.
- LUTs: `.cube`, 33³ default, tetrahedral interpolation on both platforms.

## Preview vs capture

Both paths run the **same** stage list on buffers of different size:

- Preview: proxy resolution, 10-bit output, ≤ 16 ms budget.
- Capture: full resolution, ≥ 12 MP, ≤ 30 ms budget for the chain.

A shared `Pipeline` type owns the stage list; a stage cannot be added to one
path only. The preview proxy is a downscale of the capture buffer, never a
re-derivation from settings.

## Verification

`tools/image-benchmark` compares two raw float dumps of the same input and
reports PSNR and mismatch ratio. Cross-platform agreement threshold: PSNR ≥ 42 dB
and mismatch ≤ 0.1 % of pixels. CI runs it against `assets/test-images/` once the
pipelines exist.

## Memory

- Full-resolution float32 RGB at 12 MP ≈ 144 MB per buffer. Reuse buffers;
  never hold more than two.
- No allocation inside a frame.

## Open questions

- Whether to move the whole chain to a shared C++/Metal core
- GPU-side decode vs CPU decode + upload
- HDR (PQ) tone-mapping placement, currently before presets

# @lenslab/lut-converter

Validates and inspects `.cube` 3D LUTs before they enter `assets/luts/`.

## Why it exists

The image engines on both platforms assume **linear Display P3 in → linear
Display P3 out** and tetrahedral interpolation (see
`packages/color-spec/pipeline.md`). This tool enforces the structural half of
that contract: parseable header, declared size, and an exact `size³ × 3` value
count. It also prints a summary in the same order as Photoshop-compatible
exporters.

## Usage

```bash
pnpm --filter @lenslab/lut-converter build
node tools/lut-converter/dist/cli.js assets/luts/film/portra-warm-fade.cube
```

Output (one JSON object per file, one line each):

```json
{"file":"/…/portra-warm-fade.cube","title":"Portra Warm Fade","size":33,"entries":35937,"domainMin":[0,0,0],"domainMax":[1,1,1]}
```

Exit codes: `0` all valid, `1` at least one invalid, `2` no arguments.

## Not yet implemented

- Resampling between LUT sizes
- Color-space verification of the LUT tables
- `.cube` → `.png` packed-LUT conversion for GPU upload

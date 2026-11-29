# Color processing specification

The color contract shared by the iOS and Android image engines. Both platforms
must produce the same pixel for the same input, so every parameter here is
defined once and referenced from both implementations.

## Documents

| File                | Covers                                                  |
| ------------------- | ------------------------------------------------------- |
| `color-spaces.md`   | Working spaces, transfer functions, bit depth, gamut     |
| `pipeline.md`       | Stage order of the processing graph                      |
| `parameters.md`     | Adjustment ranges and their mathematical definitions     |

## Non-negotiables

1. **Working space is linear Rec. 2020** (scene-referred) for capture and
   **linear Display P3** for editing/export on both platforms.
2. All arithmetic happens in **float32**, never 8-bit integer intermediates.
3. Parameters are normalized exactly as declared in
   `packages/preset-schema/schema/preset.schema.json`; the JSON is the source
   of truth and this directory documents the interpretation.
4. Any change to stage order is an ADR in `docs/ADR/`, because it is a
   visible change to every preset.

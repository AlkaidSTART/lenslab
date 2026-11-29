# LUTs

`.cube` files, grouped by look family.

| Directory            | Use                                          |
| -------------------- | -------------------------------------------- |
| `film/`              | Film-stock emulations                         |
| `cinematic/`         | Teal/orange and similar graded looks          |
| `vintage/`           | Faded, low-contrast, high-grain looks         |

## Rules

- Authored in **linear Display P3 in → linear Display P3 out** (see
  `packages/color-spec/pipeline.md`).
- 33³ default, 65³ max; tetrahedral interpolation is assumed by both apps.
- File names are kebab-case and match the referencing preset's `lut.file`
  (e.g. preset `portra-warm-fade` → `film/portra-warm-fade.cube`).
- Validate before committing:

  ```bash
  node tools/lut-converter/dist/cli.js assets/luts/**/*.cube
  ```

No LUTs are committed yet; the reference presets in
`packages/preset-schema/examples/` name files that will be added with the first
renderable pipeline.

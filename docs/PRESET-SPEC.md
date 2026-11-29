# Preset specification

The preset document format is defined by
[`packages/preset-schema/schema/preset.schema.json`](../packages/preset-schema/schema/preset.schema.json)
(JSON Schema draft 2020-12). That file is authoritative; this document records
the rules around it.

## Versioning

- `schemaVersion` is an **integer**, currently `1`.
- Adding an optional field → bump the minor of the preset `version`, keep
  `schemaVersion` at 1.
- Renaming, removing, or changing the meaning of a field → bump
  `schemaVersion` and add a migration here.

## Validation

Every preset must pass three gates:

1. `packages/preset-schema` validator (`pnpm test`)
2. `tools/preset-validator` CLI against the shipped file
3. Native decoding in the app it ships with (Swift `Codable`, Kotlin
   `kotlinx.serialization`), strict — unknown fields are errors

## Where presets live

| Location                       | Purpose                                |
| ------------------------------ | -------------------------------------- |
| `assets/presets/`              | Canonical source files                 |
| `apps/ios/LensLab/Resources/Presets/` | Bundled copy consumed by iOS    |
| `apps/android/app/src/main/assets/presets/` | Bundled copy consumed by Android |
| `packages/preset-schema/examples/` | Reference documents that must validate |

The bundled copies are build inputs. The root `assets/presets/` directory is the
place to edit; a sync step will replace the copies once the preset count grows
past a handful.

## Field reference

| Field          | Type   | Notes                                              |
| -------------- | ------ | -------------------------------------------------- |
| `schemaVersion`| int    | Always `1` for now                                 |
| `id`           | string | kebab-case, stable forever                          |
| `name`         | string | 1–64 chars                                          |
| `description`  | string | ≤ 280 chars                                         |
| `version`      | string | semantic version of the preset                      |
| `category`     | enum   | `film`, `cinematic`, `vintage`, `monochrome`, `custom` |
| `lut.file`     | string | path relative to `assets/luts/`, `*.cube`           |
| `lut.strength` | number | 0–1, default 1                                      |
| `adjustments`  | object | see `packages/color-spec/parameters.md`             |
| `metadata`     | object | optional `author`, `createdAt`                      |

## Migrations

None yet. Each future migration is a numbered section here plus a script in
`tools/`.

# @lenslab/preset-schema

Canonical JSON Schema and TypeScript validator for LensLab presets.

## Layout

| Path                        | Purpose                                       |
| --------------------------- | --------------------------------------------- |
| `schema/preset.schema.json` | JSON Schema (draft 2020-12) — single source of truth |
| `src/index.ts`              | `validatePreset()` / `parsePreset()` + `Preset` type |
| `examples/`                 | Reference presets that must always validate    |
| `test/`                     | Validator tests                                |

## Usage

```ts
import { parsePreset } from "@lenslab/preset-schema";

const result = parsePreset(json);
if (!result.valid) {
  // result.errors is string[] — never throws
}
```

## Rules

- The schema is authoritative. Native parsers (Swift `Codable`, Kotlin
  `kotlinx.serialization`) mirror it; they never redefine field names.
- Every schema change bumps `schemaVersion` and lands with a matching migration
  in `docs/PRESET-SPEC.md`.
- Add an example to `examples/` for any new optional block.

## Commands

```bash
pnpm --filter @lenslab/preset-schema build
pnpm --filter @lenslab/preset-schema test
```

# LensLab

A camera and preset app for iOS and Android: capture with full manual control,
apply film-inspired looks, and get the same image on both platforms.

```
apps/ios       SwiftUI + AVFoundation + Metal
apps/android   Jetpack Compose + CameraX + Vulkan/Metal-equivalent pipeline
packages/      Cross-platform contracts: preset schema, color spec, API
assets/        LUTs, textures, presets, test images
tools/         LUT converter, preset validator, image benchmark
docs/          PRD, architecture, engine and color-science specs, ADRs
services/      Backend (not started)
```

## Status

Scaffold only. The app shells run on both platforms; the camera engine, image
pipeline, and editor are specified in `docs/` but not yet implemented.

## Prerequisites

| Tool        | Version |
| ----------- | ------- |
| Node.js     | ≥ 22    |
| pnpm        | 11      |
| Xcode       | 16+     |
| XcodeGen    | latest  |
| JDK         | 17      |
| Android SDK | API 37.2 |

## Getting started

```bash
pnpm install                 # workspace dependencies
pnpm turbo run build test typecheck

cd apps/ios && xcodegen generate   # regenerate the Xcode project
cd apps/android && ./gradlew :app:assembleDebug
```

## Contracts

Three things are shared and must not be duplicated per platform:

1. **Preset schema** (`packages/preset-schema`) — the JSON document format.
   Native models mirror it field-for-field.
2. **Color spec** (`packages/color-spec`) — stage order, spaces, parameter
   meanings. Changing stage order is an ADR.
3. **API contract** (`packages/api-contracts`) — OpenAPI, not yet served.

## Validation

```bash
pnpm --filter @lenslab/preset-schema test     # schema + validator tests
pnpm --filter @lenslab/lut-converter test     # .cube parser tests
pnpm --filter @lenslab/image-benchmark test   # metric tests

node tools/preset-validator/dist/cli.js assets/presets/*.json
```

## Docs

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/CAMERA-ENGINE.md`](docs/CAMERA-ENGINE.md)
- [`docs/IMAGE-PIPELINE.md`](docs/IMAGE-PIPELINE.md)
- [`docs/COLOR-SCIENCE.md`](docs/COLOR-SCIENCE.md)
- [`docs/PRESET-SPEC.md`](docs/PRESET-SPEC.md)
- [`docs/PRD.md`](docs/PRD.md)

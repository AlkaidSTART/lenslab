# Architecture

## Shape of the system

```
apps/ios ─────┐
              ├── packages/preset-schema   (shared contract)
apps/android ─┘   packages/color-spec      (shared contract)
                  packages/api-contracts   (shared contract, no server yet)
```

Both apps are native. There is no shared UI or shared runtime code; what is
shared is the **contract**: the preset JSON format, the color pipeline
definition, and the wire protocol. Each platform implements the contract in
idiomatic code, and `tools/image-benchmark` proves the two implementations agree
on the same input.

## Why native on both platforms

| Option                     | Verdict | Reason                                                    |
| -------------------------- | ------- | --------------------------------------------------------- |
| Flutter                    | Rejected | Camera control and GPU pipelines need platform APIs directly |
| React Native               | Rejected | Same, plus preview latency                                |
| Shared C++ image engine    | Later   | Possible once both pipelines stabilize; not at scaffold time |
| Two native apps + contracts | Chosen  | Full control of capture and rendering; contract drift caught by tooling |

## Layers in each app

```
UI (SwiftUI View / Compose Screen)
  ↓
State (Observable view model / ViewModel with StateFlow)
  ↓
Domain protocols & models (PresetRepository, Preset, DomainError)
  ↓
Data (BundledPresetRepository / AssetPresetRepository)
```

**Rules**

- UI never performs IO and never constructs repositories.
- Repositories return domain models and raise `DomainError` only.
- The composition root is `AppCoordinator` (iOS) and `RepositoryContainer`
  (Android). One instance, created at launch.
- Errors are typed at the boundary; raw platform errors never reach a view.

## Directory conventions

| Concept              | iOS                                | Android                                |
| -------------------- | ---------------------------------- | -------------------------------------- |
| Feature screens      | `LensLab/Features/<Feature>/`      | `feature/<feature>/`                   |
| Capture engine       | `LensLab/CameraEngine/<Concern>/`  | `cameraengine/`                        |
| Image pipeline       | `LensLab/ImageEngine/<Concern>/`   | `imageengine/`                         |
| Domain models        | `LensLab/Domain/`                  | `domain/`                              |
| Data implementations | `LensLab/Data/`                    | `data/`                                |

Concerns inside the engines are fixed: `Session`, `Capture`, `Device`,
`Exposure`, `Focus`, `WhiteBalance`, and `Pipeline`, `LUT`, `Filters`,
`ColorSpace`, `Metal`. A new concern needs an ADR.

## Decision records

Any of these requires an ADR in `docs/ADR/` before merge:

- Adding a third-party dependency
- Changing pipeline stage order
- Changing the preset schema in a breaking way
- Introducing shared native code
- Adding a second source of presets

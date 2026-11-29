# LensLab iOS

Native iOS app: camera capture engine, Metal image pipeline, presets, editor.

## Requirements

- Xcode 16+ (developed against Xcode 27.2)
- iOS 18.0 deployment target

## Layout

| Path            | Purpose                                                        |
| --------------- | -------------------------------------------------------------- |
| `App/`          | `LensLabApp` entry point and `AppCoordinator` navigation        |
| `Features/`     | SwiftUI screens, one directory per feature                      |
| `CameraEngine/` | `AVCaptureSession` orchestration split by concern               |
| `ImageEngine/`  | Metal pipeline, LUT loading, color-space conversion             |
| `Data/`         | Persistence and repositories (SwiftData / files)                |
| `Domain/`       | Framework-free models and protocol definitions                  |
| `Resources/`    | Assets, localization, bundled LUTs                               |
| `Tests/`        | XCTest target                                                   |

## Dependencies

None beyond the system frameworks (AVFoundation, Metal, SwiftUI, SwiftData).
Third-party packages need an ADR in `docs/ADR/`.

## Build

```bash
xcodebuild -project apps/ios/LensLab.xcodeproj -scheme LensLab \
  -destination 'platform=iOS Simulator,name=iPhone 17' build
```

Or open `LensLab.xcodeproj` in Xcode. `project.yml` (XcodeGen) is the source of
truth for project structure; regenerate the project with `xcodegen generate`
when adding targets, never hand-edit target membership.

## Conventions

See the root `AGENTS.md` and `docs/ARCHITECTURE.md`. In short:

- UI (`View`) → state (`@Observable` view model / `AppCoordinator`) → repository
  protocol in `Domain/` → concrete implementation in `Data/`.
- Views never touch `AVCaptureSession` or Metal directly.
- Every `throws` path surfaces a typed `DomainError`, never a raw
  `AVFoundation`/`Metal` error.

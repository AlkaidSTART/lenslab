# Camera engine

Owns the capture side: device selection, session lifecycle, exposure, focus,
white balance, and the shutter.

## Concerns

| Concern        | iOS (`CameraEngine/`)  | Android (`cameraengine/`) | Responsibility                                   |
| -------------- | ---------------------- | ------------------------- | ------------------------------------------------ |
| Session        | `Session/`             | `session/`                | Start/stop, interruptions, app lifecycle          |
| Capture        | `Capture/`             | `capture/`                | Still capture, burst, RAW/ProRAW decision         |
| Device         | `Device/`              | `device/`                 | Discovery, lens choice, format negotiation        |
| Exposure       | `Exposure/`            | `exposure/`               | ISO/shutter, auto-exposure bias, metering         |
| Focus          | `Focus/`               | `focus/`                  | Tap-to-focus, continuous AF, focus lock           |
| WhiteBalance   | `WhiteBalance/`        | `white_balance/`          | Auto/manual WB in Kelvin + tint                   |

## Session lifecycle

```
idle → configuring → running → (paused | interrupted) → running → stopped
```

Every transition is explicit and idempotent. Interruptions (call, backgrounding,
media-services reset) must restore the previous state without losing the user's
manual settings.

## Interface contract

The engine exposes a protocol/interface, never the platform session object:

```swift
protocol CameraEngine: Sendable {
    func start() async throws
    func stop() async
    func capture() async throws -> CaptureResult
    func setExposure(_ value: ExposureSettings) async throws
    func setFocus(_ point: CGPoint) async throws
    func setWhiteBalance(_ value: WhiteBalance) async throws
}
```

The Android equivalent is `CameraEngine` in `cameraengine/` with the same
methods expressed as suspending functions. Names match the domain vocabulary;
do not invent synonyms.

## Constraints

- Preview and capture share one pipeline definition (see
  `IMAGE-PIPELINE.md`); capture never re-derives parameters from the preview.
- Manual settings survive interruptions and are restored.
- No camera work on the main thread; no blocking the UI.
- Capture metadata (ISO, shutter, WB, lens) is recorded for later edits.

## Not yet decided

- ProRAW / RAW capture policy
- Multi-camera (wide/ultrawide/tele) switching UX
- Depth capture for portrait

# Product requirements

## One line

A camera app for people who want film-inspired looks with real photographic
control, consistent across iOS and Android.

## Problem

Phone cameras produce sharp, uniformly processed images. People who want a
specific look either shoot film, use a RAW workflow with a desktop editor, or
settle for filter apps that remove control and add compression. None of these
give a repeatable, high-quality, mobile-native result.

## Users

| Persona           | Need                                                        |
| ----------------- | ----------------------------------------------------------- |
| Enthusiast        | Manual exposure, focus, white balance; presets that feel like film stocks |
| Everyday shooter  | One-tap good-looking photos without learning a raw workflow  |
| Creator           | Export-quality output, consistent results on both platforms  |

## V1 scope

- Camera with manual exposure, focus, and white balance
- Preset catalog with LUT + adjustment looks
- Non-destructive editor
- Photo library
- Identical rendering on iOS and Android

## Out of scope for v1

- Social features, sharing feed
- Desktop app
- Cloud sync
- In-app purchases

## Success criteria

- Same photo + same preset renders within PSNR 42 dB on both platforms
- Capture to saved image under 2 s on a mid-range device
- Presets produced by third parties validate without hand-editing

## Open questions

- ProRAW / RAW capture support
- Whether presets are free, bundled, or sold
- Multi-camera lens switching UX

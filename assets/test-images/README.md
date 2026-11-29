# Test images

Raw float32 dumps (`.dump`) used by `tools/image-benchmark` to prove iOS and
Android render identically.

## Format

16-byte little-endian header followed by pixel data:

| Offset | Type   | Value                                  |
| ------ | ------ | -------------------------------------- |
| 0      | int32  | width                                  |
| 4      | int32  | height                                 |
| 8      | int32  | channels (3 = RGB, 4 = RGBA)           |
| 12     | int32  | reserved (0)                           |
| 16     | f32[]  | `width × height × channels` values in [0, 1] |

Files are large (a 12 MP RGB dump is ≈ 144 MB) and are **not** committed. Each
test image is a pair: `<name>.reference.dump` and `<name>.candidate.dump`,
produced by the respective platform's pipeline.

```bash
node tools/image-benchmark/dist/cli.js \
  test-images/sample.reference.dump test-images/sample.candidate.dump \
  --min-psnr 42 --max-mismatch 0.001
```

Source photographs and generation scripts will be added with the pipeline.

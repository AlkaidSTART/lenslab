import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { compare, type Verdict } from "./metrics.js";

/**
 * Reads a raw RGBA float32 dump from `assets/test-images/`. The expected file
 * layout is a 16-byte little-endian header (`width`, `height`, `channels`,
 * `reserved`) followed by `width * height * channels` float32 values.
 */
export interface DumpMeta {
  readonly width: number;
  readonly height: number;
  readonly channels: number;
  readonly pixels: Float32Array;
}

export function parseDump(buffer: Buffer): DumpMeta {
  if (buffer.byteLength < 16) {
    throw new Error("dump too small for a header");
  }

  const header = new Int32Array(buffer.buffer, buffer.byteOffset, 4);
  const width = header[0] ?? 0;
  const height = header[1] ?? 0;
  const channels = header[2] ?? 0;

  if (width <= 0 || height <= 0 || (channels !== 3 && channels !== 4)) {
    throw new Error(`invalid dump header: ${width}x${height}x${channels}`);
  }

  const expected = width * height * channels * 4;
  const payload = buffer.byteLength - 16;
  if (payload !== expected) {
    throw new Error(`payload ${payload} bytes, expected ${expected}`);
  }

  const pixels = new Float32Array(
    buffer.buffer.slice(buffer.byteOffset + 16, buffer.byteOffset + 16 + expected),
  );

  return { width, height, channels, pixels };
}

export async function readDump(file: string): Promise<DumpMeta> {
  return parseDump(await readFile(resolve(file)));
}

export type { Verdict };

/**
 * Image comparison metrics used to prove that iOS and Android renderers agree
 * on the same input. Buffers are packed `float32` RGB triples in [0, 1].
 */

export class BufferShapeError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "BufferShapeError";
  }
}

function assertComparable(a: Float32Array, b: Float32Array): void {
  if (a.length !== b.length) {
    throw new BufferShapeError(`buffer length mismatch: ${a.length} vs ${b.length}`);
  }
  if (a.length === 0) {
    throw new BufferShapeError("buffers must not be empty");
  }
  if (a.length % 3 !== 0) {
    throw new BufferShapeError(`buffer length ${a.length} is not a multiple of 3 (RGB)`);
  }
}

/** Mean squared error across all channels. */
export function mse(a: Float32Array, b: Float32Array): number {
  assertComparable(a, b);

  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    sum += diff * diff;
  }
  return sum / a.length;
}

/**
 * Peak signal-to-noise ratio in dB, with peak value 1.0. Returns `Infinity`
 * for identical buffers.
 */
export function psnr(a: Float32Array, b: Float32Array): number {
  const error = mse(a, b);
  if (error === 0) {
    return Number.POSITIVE_INFINITY;
  }
  return 10 * Math.log10(1 / error);
}

/** Ratio of pixels whose max-channel delta exceeds `tolerance`. */
export function mismatchRatio(
  a: Float32Array,
  b: Float32Array,
  tolerance = 1 / 255,
): number {
  assertComparable(a, b);

  let mismatched = 0;
  const pixels = a.length / 3;

  for (let i = 0; i < a.length; i += 3) {
    const dr = Math.abs((a[i] ?? 0) - (b[i] ?? 0));
    const dg = Math.abs((a[i + 1] ?? 0) - (b[i + 1] ?? 0));
    const db = Math.abs((a[i + 2] ?? 0) - (b[i + 2] ?? 0));
    if (Math.max(dr, dg, db) > tolerance) {
      mismatched += 1;
    }
  }

  return mismatched / pixels;
}

export interface Verdict {
  readonly pass: boolean;
  readonly psnrDb: number;
  readonly mismatchRatio: number;
  readonly reasons: readonly string[];
}

export interface Thresholds {
  /** Minimum acceptable PSNR in dB. */
  readonly minPsnrDb: number;
  /** Maximum acceptable share of mismatched pixels, in [0, 1]. */
  readonly maxMismatchRatio: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  minPsnrDb: 42,
  maxMismatchRatio: 0.001,
};

/** Compares two renders against the cross-platform agreement thresholds. */
export function compare(
  reference: Float32Array,
  candidate: Float32Array,
  thresholds: Thresholds = DEFAULT_THRESHOLDS,
): Verdict {
  const psnrDb = psnr(reference, candidate);
  const ratio = mismatchRatio(reference, candidate);
  const reasons: string[] = [];

  if (psnrDb < thresholds.minPsnrDb) {
    reasons.push(`psnr ${psnrDb.toFixed(2)} dB below ${thresholds.minPsnrDb} dB`);
  }
  if (ratio > thresholds.maxMismatchRatio) {
    reasons.push(
      `mismatch ratio ${(ratio * 100).toFixed(3)}% above ${(thresholds.maxMismatchRatio * 100).toFixed(3)}%`,
    );
  }

  return { pass: reasons.length === 0, psnrDb, mismatchRatio: ratio, reasons };
}

import { describe, expect, it } from "vitest";

import { parseArgs } from "../src/cli.js";
import { BufferShapeError, compare, mismatchRatio, mse, psnr } from "../src/metrics.js";

const reference = new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);

describe("mse / psnr", () => {
  it("returns zero mse and infinite psnr for identical buffers", () => {
    expect(mse(reference, reference)).toBe(0);
    expect(psnr(reference, reference)).toBe(Number.POSITIVE_INFINITY);
  });

  it("computes mse on a known single-channel delta", () => {
    const candidate = Float32Array.from(reference);
    candidate[0] = 0.3;

    const expected = (0.2 * 0.2) / reference.length;
    expect(mse(reference, candidate)).toBeCloseTo(expected, 6);
  });

  it("decreases psnr as error grows", () => {
    const small = Float32Array.from(reference, (v) => v + 0.001);
    const large = Float32Array.from(reference, (v) => v + 0.1);

    expect(psnr(reference, small)).toBeGreaterThan(psnr(reference, large));
  });

  it("rejects buffers of differing length", () => {
    expect(() => mse(reference, new Float32Array(3))).toThrow(BufferShapeError);
  });

  it("rejects buffers that are not whole RGB triples", () => {
    expect(() => mse(new Float32Array(4), new Float32Array(4))).toThrow(/multiple of 3/);
  });

  it("rejects empty buffers", () => {
    expect(() => mse(new Float32Array(0), new Float32Array(0))).toThrow(/must not be empty/);
  });
});

describe("mismatchRatio", () => {
  it("counts pixels above the tolerance", () => {
    const candidate = new Float32Array([0.1, 0.2, 0.3, 0.9, 0.5, 0.6]);

    expect(mismatchRatio(reference, candidate)).toBeCloseTo(0.5, 6);
  });

  it("ignores differences within the default 1/255 tolerance", () => {
    const candidate = Float32Array.from(reference, (v) => v + 1 / 512);

    expect(mismatchRatio(reference, candidate)).toBe(0);
  });
});

describe("compare", () => {
  it("passes identical buffers", () => {
    const verdict = compare(reference, reference);

    expect(verdict.pass).toBe(true);
    expect(verdict.reasons).toHaveLength(0);
  });

  it("fails when psnr is below the threshold", () => {
    const candidate = Float32Array.from(reference, (v) => v + 0.05);
    const verdict = compare(reference, candidate);

    expect(verdict.pass).toBe(false);
    expect(verdict.reasons.join("\n")).toContain("psnr");
  });

  it("fails when too many pixels differ", () => {
    const candidate = Float32Array.from(reference, (v) => v + 0.01);
    const verdict = compare(reference, candidate, {
      minPsnrDb: 0,
      maxMismatchRatio: 0.001,
    });

    expect(verdict.pass).toBe(false);
    expect(verdict.reasons.join("\n")).toContain("mismatch ratio");
  });
});

describe("parseArgs", () => {
  it("keeps flag values out of the positional list", () => {
    const { positional, thresholds } = parseArgs(["a.dump", "b.dump", "--min-psnr", "50"]);

    expect(positional).toEqual(["a.dump", "b.dump"]);
    expect(thresholds.minPsnrDb).toBe(50);
  });

  it("accepts both flags", () => {
    const { thresholds } = parseArgs([
      "a.dump",
      "b.dump",
      "--min-psnr",
      "38",
      "--max-mismatch",
      "0.01",
    ]);

    expect(thresholds).toEqual({ minPsnrDb: 38, maxMismatchRatio: 0.01 });
  });

  it("rejects an out-of-range mismatch ratio", () => {
    expect(() => parseArgs(["a", "b", "--max-mismatch", "2"])).toThrow(/ratio in \[0, 1\]/);
  });

  it("rejects unknown flags", () => {
    expect(() => parseArgs(["a", "b", "--verbose"])).toThrow(/unknown flag/);
  });
});

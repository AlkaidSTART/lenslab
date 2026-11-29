import { describe, expect, it } from "vitest";

import { LutParseError, parseCube, summarize } from "../src/cube.js";

/** Builds a valid size-N identity cube body. */
function identityCube(size: number): string {
  const lines: string[] = [
    'TITLE "identity"',
    `LUT_3D_SIZE ${size}`,
    "DOMAIN_MIN 0 0 0",
    "DOMAIN_MAX 1 1 1",
  ];

  for (let b = 0; b < size; b += 1) {
    for (let g = 0; g < size; g += 1) {
      for (let r = 0; r < size; r += 1) {
        lines.push(`${r / (size - 1)} ${g / (size - 1)} ${b / (size - 1)}`);
      }
    }
  }

  return lines.join("\n");
}

describe("parseCube", () => {
  it("parses a valid identity cube", () => {
    const parsed = parseCube(identityCube(2));

    expect(parsed.info.title).toBe("identity");
    expect(parsed.info.size).toBe(2);
    expect(parsed.lut.data).toHaveLength(2 ** 3 * 3);
    expect(Array.from(parsed.lut.data.slice(0, 3))).toEqual([0, 0, 0]);
  });

  it("ignores comments and blank lines", () => {
    const text = `# exported by lut-author\n\n${identityCube(2)}\n\n`;

    expect(parseCube(text).info.size).toBe(2);
  });

  it("rejects a value count that does not match the size", () => {
    const broken = identityCube(2).split("\n").slice(0, -1).join("\n");

    expect(() => parseCube(broken)).toThrow(LutParseError);
    expect(() => parseCube(broken)).toThrow(/expected 24 values/);
  });

  it("rejects a missing LUT_3D_SIZE", () => {
    const text = 'TITLE "x"\n0 0 0';

    expect(() => parseCube(text)).toThrow(/LUT_3D_SIZE/);
  });

  it("rejects unsupported keywords", () => {
    expect(() => parseCube(`LUT_1D_SIZE 32\n${identityCube(2)}`)).toThrow(/unsupported keyword/);
  });

  it("rejects malformed domain lines", () => {
    const text = identityCube(2).replace("DOMAIN_MIN 0 0 0", "DOMAIN_MIN 0 0");

    expect(() => parseCube(text)).toThrow(/DOMAIN_MIN/);
  });
});

describe("summarize", () => {
  it("reports entry count and domain", () => {
    const summary = summarize(parseCube(identityCube(3)));

    expect(summary).toEqual({
      title: "identity",
      size: 3,
      entries: 27,
      domainMin: [0, 0, 0],
      domainMax: [1, 1, 1],
    });
  });
});

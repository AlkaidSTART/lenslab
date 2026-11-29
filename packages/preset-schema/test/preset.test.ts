import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { parsePreset, validatePreset } from "../src/index.js";

const examplePath = fileURLToPath(
  new URL("../examples/portra-warm-fade.json", import.meta.url),
);

const loadExample = (): unknown => JSON.parse(readFileSync(examplePath, "utf8"));

describe("validatePreset", () => {
  it("accepts the shipped example preset", () => {
    const result = validatePreset(loadExample());

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.preset.id).toBe("portra-warm-fade");
    }
  });

  it("rejects a missing required field", () => {
    const { adjustments: _adjustments, ...withoutAdjustments } = loadExample() as Record<
      string,
      unknown
    >;

    const result = validatePreset(withoutAdjustments);

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.join("\n")).toContain("adjustments");
    }
  });

  it("rejects an unknown property", () => {
    const result = validatePreset({ ...(loadExample() as object), unexpected: true });

    expect(result.valid).toBe(false);
  });

  it("rejects out-of-range adjustments", () => {
    const preset = loadExample() as { adjustments: Record<string, number> };
    preset.adjustments.contrast = 5;

    const result = validatePreset(preset);

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.join("\n")).toContain("/adjustments/contrast");
    }
  });

  it("rejects an invalid id format", () => {
    const result = validatePreset({ ...(loadExample() as object), id: "Portra Warm" });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.join("\n")).toContain("/id");
    }
  });
});

describe("parsePreset", () => {
  it("reports malformed JSON instead of throwing", () => {
    const result = parsePreset("{ not json");

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors[0]).toContain("invalid JSON");
    }
  });

  it("parses a valid JSON document", () => {
    const result = parsePreset(JSON.stringify(loadExample()));

    expect(result.valid).toBe(true);
  });
});

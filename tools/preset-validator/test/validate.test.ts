import { describe, expect, it } from "vitest";

import { validateFiles } from "../src/validate.js";

const examples = new URL("../../../packages/preset-schema/examples/", import.meta.url).pathname;

describe("validateFiles", () => {
  it("passes the shipped examples", async () => {
    const reports = await validateFiles([
      `${examples}portra-warm-fade.json`,
      `${examples}teal-orange-cinema.json`,
    ]);

    expect(reports.map((r) => r.ok)).toEqual([true, true]);
  });

  it("reports a missing file without stopping the batch", async () => {
    const reports = await validateFiles([
      `${examples}does-not-exist.json`,
      `${examples}teal-orange-cinema.json`,
    ]);

    expect(reports[0]?.ok).toBe(false);
    expect(reports[0]?.errors[0]).toContain("unreadable");
    expect(reports[1]?.ok).toBe(true);
  });
});

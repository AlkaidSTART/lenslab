#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { LutParseError, parseCube, summarize } from "./cube.js";

async function main(argv: readonly string[]): Promise<number> {
  if (argv.length === 0) {
    process.stderr.write("usage: lut-convert <file.cube> [file.cube ...]\n");
    return 2;
  }

  let failed = 0;

  for (const file of argv) {
    const absolute = resolve(file);
    try {
      const text = await readFile(absolute, "utf8");
      const summary = summarize(parseCube(text));
      process.stdout.write(`${JSON.stringify({ file: absolute, ...summary })}\n`);
    } catch (error) {
      failed += 1;
      const message =
        error instanceof LutParseError
          ? error.message
          : error instanceof Error
            ? error.message
            : String(error);
      process.stderr.write(`FAIL ${absolute}: ${message}\n`);
    }
  }

  return failed === 0 ? 0 : 1;
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    process.stderr.write(`lut-convert: ${String(error)}\n`);
    process.exitCode = 70;
  });

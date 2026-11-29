#!/usr/bin/env node
import { compare, type Thresholds } from "./metrics.js";
import { readDump } from "./dump.js";

const USAGE =
  "usage: image-benchmark <reference.dump> <candidate.dump> [--min-psnr <db>] [--max-mismatch <ratio>]\n";

interface ParsedArgs {
  readonly positional: readonly string[];
  readonly thresholds: Thresholds;
}

/** Parses flags and positionals in one pass so flag values are never mistaken for files. */
export function parseArgs(argv: readonly string[]): ParsedArgs {
  const positional: string[] = [];
  const thresholds: { minPsnrDb: number; maxMismatchRatio: number } = {
    minPsnrDb: 42,
    maxMismatchRatio: 0.001,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";

    if (arg === "--min-psnr") {
      const raw = argv[i + 1];
      const value = Number.parseFloat(raw ?? "");
      if (raw === undefined || !Number.isFinite(value) || value < 0) {
        throw new Error(`--min-psnr expects a non-negative number, got ${String(raw)}`);
      }
      thresholds.minPsnrDb = value;
      i += 1;
      continue;
    }

    if (arg === "--max-mismatch") {
      const raw = argv[i + 1];
      const value = Number.parseFloat(raw ?? "");
      if (raw === undefined || !Number.isFinite(value) || value < 0 || value > 1) {
        throw new Error(`--max-mismatch expects a ratio in [0, 1], got ${String(raw)}`);
      }
      thresholds.maxMismatchRatio = value;
      i += 1;
      continue;
    }

    if (arg.startsWith("--")) {
      throw new Error(`unknown flag ${arg}`);
    }

    positional.push(arg);
  }

  return { positional, thresholds };
}

async function main(argv: readonly string[]): Promise<number> {
  let parsed: ParsedArgs;
  try {
    parsed = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.stderr.write(USAGE);
    return 2;
  }

  const [referencePath, candidatePath] = parsed.positional;
  if (referencePath === undefined || candidatePath === undefined || parsed.positional.length > 2) {
    process.stderr.write(USAGE);
    return 2;
  }

  const reference = await readDump(referencePath);
  const candidate = await readDump(candidatePath);

  if (reference.pixels.length !== candidate.pixels.length) {
    process.stderr.write(
      `size mismatch: reference ${reference.width}x${reference.height} vs candidate ${candidate.width}x${candidate.height}\n`,
    );
    return 1;
  }

  const verdict = compare(reference.pixels, candidate.pixels, parsed.thresholds);
  process.stdout.write(
    `${JSON.stringify({
      pass: verdict.pass,
      psnrDb: verdict.psnrDb,
      mismatchRatio: verdict.mismatchRatio,
      width: reference.width,
      height: reference.height,
    })}\n`,
  );

  for (const reason of verdict.reasons) {
    process.stderr.write(`FAIL ${reason}\n`);
  }

  return verdict.pass ? 0 : 1;
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    process.stderr.write(`image-benchmark: ${String(error)}\n`);
    process.exitCode = 70;
  });

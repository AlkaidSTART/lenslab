#!/usr/bin/env node
import { validateFiles } from "./validate.js";

async function main(argv: readonly string[]): Promise<number> {
  if (argv.length === 0) {
    process.stderr.write("usage: preset-validate <file.json> [file.json ...]\n");
    return 2;
  }

  const reports = await validateFiles(argv);
  let failed = 0;

  for (const report of reports) {
    if (report.ok) {
      process.stdout.write(`ok   ${report.file}\n`);
      continue;
    }

    failed += 1;
    process.stderr.write(`FAIL ${report.file}\n`);
    for (const error of report.errors) {
      process.stderr.write(`     ${error}\n`);
    }
  }

  return failed === 0 ? 0 : 1;
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    process.stderr.write(`preset-validate: ${String(error)}\n`);
    process.exitCode = 70;
  });

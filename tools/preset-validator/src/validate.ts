import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { parsePreset } from "@lenslab/preset-schema";

export interface FileReport {
  readonly file: string;
  readonly ok: boolean;
  readonly errors: readonly string[];
}

/** Validates one preset file. Throws only on unreadable files. */
export async function validateFile(file: string): Promise<FileReport> {
  const absolute = resolve(file);
  const json = await readFile(absolute, "utf8");
  const result = parsePreset(json);

  return result.valid
    ? { file: absolute, ok: true, errors: [] }
    : { file: absolute, ok: false, errors: result.errors };
}

/** Validates every given file, collecting reports instead of failing fast. */
export async function validateFiles(files: readonly string[]): Promise<FileReport[]> {
  const reports: FileReport[] = [];

  for (const file of files) {
    try {
      reports.push(await validateFile(file));
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown read error";
      reports.push({ file: resolve(file), ok: false, errors: [`unreadable: ${message}`] });
    }
  }

  return reports;
}

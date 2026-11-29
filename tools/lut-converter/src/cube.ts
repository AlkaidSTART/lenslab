export interface CubeLut {
  readonly title: string;
  readonly size: number;
  /** Flattened RGB triples, expected length `size ** 3 * 3`. */
  readonly data: Float32Array;
}

export class LutParseError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "LutParseError";
  }
}

const TITLE_RE = /^TITLE\s+"(.*)"\s*$/;
const SIZE_RE = /^LUT_3D_SIZE\s+(\d+)\s*$/;
const DOMAIN_RE = /^DOMAIN_(MIN|MAX)\s+([-\d.eE+, ]+)\s*$/;

export interface CubeLutInfo {
  readonly title: string;
  readonly size: number;
  readonly domainMin: readonly [number, number, number];
  readonly domainMax: readonly [number, number, number];
}

export interface ParsedCube {
  readonly info: CubeLutInfo;
  readonly lut: CubeLut;
}

/**
 * Parses a `.cube` 3D LUT. Only structural validity is checked here; the
 * color-space contract (linear Display P3 in/out) is documented in
 * packages/color-spec/pipeline.md and is the author's responsibility.
 */
export function parseCube(text: string): ParsedCube {
  let title = "";
  let size = 0;
  let domainMin: [number, number, number] = [0, 0, 0];
  let domainMax: [number, number, number] = [1, 1, 1];
  const values: number[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) {
      continue;
    }

    const titleMatch = TITLE_RE.exec(line);
    if (titleMatch?.[1] !== undefined) {
      title = titleMatch[1];
      continue;
    }

    const sizeMatch = SIZE_RE.exec(line);
    if (sizeMatch?.[1] !== undefined) {
      size = Number.parseInt(sizeMatch[1], 10);
      continue;
    }

    const domainMatch = DOMAIN_RE.exec(line);
    if (domainMatch?.[1] !== undefined && domainMatch[2] !== undefined) {
      const triple = domainMatch[2]
        .split(/\s+/)
        .map((part) => Number.parseFloat(part));

      if (triple.length !== 3 || triple.some((n) => !Number.isFinite(n))) {
        throw new LutParseError(`invalid DOMAIN_${domainMatch[1]} line: ${line}`);
      }

      const parsed: [number, number, number] = [triple[0]!, triple[1]!, triple[2]!];
      if (domainMatch[1] === "MIN") {
        domainMin = parsed;
      } else {
        domainMax = parsed;
      }
      continue;
    }

    if (/^[A-Z][A-Z0-9_]*(\s|$)/.test(line)) {
      // Other keywords (LUT_1D_SIZE, LUT_3D_INPUT_RANGE, ...) are not supported.
      throw new LutParseError(`unsupported keyword: ${line}`);
    }

    const parts = line.split(/\s+/).map((part) => Number.parseFloat(part));
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
      throw new LutParseError(`invalid data row: ${line}`);
    }
    values.push(parts[0]!, parts[1]!, parts[2]!);
  }

  if (size <= 0) {
    throw new LutParseError("missing or invalid LUT_3D_SIZE");
  }

  const expected = size ** 3 * 3;
  if (values.length !== expected) {
    throw new LutParseError(
      `expected ${expected} values for size ${size}, found ${values.length}`,
    );
  }

  return {
    info: { title, size, domainMin, domainMax },
    lut: { title, size, data: Float32Array.from(values) },
  };
}

/** Returns a compact, diff-friendly summary suitable for committing next to a LUT. */
export function summarize(parsed: ParsedCube): Record<string, unknown> {
  const { info } = parsed;
  return {
    title: info.title,
    size: info.size,
    entries: info.size ** 3,
    domainMin: info.domainMin,
    domainMax: info.domainMax,
  };
}

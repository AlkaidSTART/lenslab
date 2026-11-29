import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import Ajv2020, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

export interface LutReference {
  readonly file: string;
  readonly strength?: number;
}

export interface Adjustments {
  readonly exposure?: number;
  readonly contrast?: number;
  readonly highlights?: number;
  readonly shadows?: number;
  readonly whites?: number;
  readonly blacks?: number;
  readonly temperature?: number;
  readonly tint?: number;
  readonly saturation?: number;
  readonly vibrance?: number;
  readonly clarity?: number;
  readonly grain?: number;
  readonly vignette?: number;
}

export type PresetCategory = "film" | "cinematic" | "vintage" | "monochrome" | "custom";

export interface Preset {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly version: string;
  readonly category?: PresetCategory;
  readonly lut?: LutReference;
  readonly adjustments: Adjustments;
  readonly metadata?: {
    readonly author?: string;
    readonly createdAt?: string;
  };
}

export interface ValidationSuccess {
  readonly valid: true;
  readonly preset: Preset;
}

export interface ValidationFailure {
  readonly valid: false;
  readonly errors: readonly string[];
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

const schemaPath = fileURLToPath(new URL("../schema/preset.schema.json", import.meta.url));

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validator: ValidateFunction = ajv.compile(JSON.parse(readFileSync(schemaPath, "utf8")));

function formatError(error: ErrorObject): string {
  const path = error.instancePath === "" ? "/" : error.instancePath;
  return `${path}: ${error.message ?? "invalid value"}`;
}

/** Validates an unknown value against the preset schema. Never throws. */
export function validatePreset(input: unknown): ValidationResult {
  if (validator(input)) {
    return { valid: true, preset: input as Preset };
  }

  const errors = (validator.errors ?? []).map(formatError);
  return { valid: false, errors };
}

/** Loads and validates a preset from a JSON string. */
export function parsePreset(json: string): ValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown parse error";
    return { valid: false, errors: [`/ : invalid JSON (${message})`] };
  }

  return validatePreset(parsed);
}

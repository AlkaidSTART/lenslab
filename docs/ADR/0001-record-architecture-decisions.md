# ADR 0001 — Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

LensLab is two native apps sharing a contract (preset schema, color spec, API).
Choices about capture, rendering, and shared format have downstream cost that is
not obvious from code alone, and a choice that looks local (a new dependency, a
pipeline stage) can affect both platforms and every preset.

## Decision

Every decision of the following kinds is recorded as a numbered ADR in
`docs/ADR/` before merge:

- Adding a third-party dependency
- Changing pipeline stage order or color-space definitions
- Breaking preset-schema changes
- Introducing shared native code
- Adding a second source of presets or media

Format: one file, `NNNN-short-title.md`, with Status / Context / Decision /
Consequences sections.

## Consequences

- Reviewers have a durable record of why, not just what.
- The cost of creeping complexity is visible at the point it is introduced.
- Small overhead per qualifying change; deliberately not applied to routine code.

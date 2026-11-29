# API contracts

Wire protocol between LensLab clients and the (future) LensLab API. Nothing
here is implemented yet — this directory defines the contract first so client
work is not blocked on backend work.

## Contents

| Path           | Purpose                                                      |
| -------------- | ------------------------------------------------------------ |
| `openapi.yaml` | OpenAPI 3.1 specification for the public REST surface         |
| `types/`       | Generated TypeScript types (kept in sync with the spec)      |

## Conventions

- Base path `/api/v1`, plural resources, REST semantics.
- JSON fields are `camelCase`.
- Errors follow RFC 9457 (`application/problem+json`).
- Every response carries `traceId` for log correlation.
- Preset payloads embed the `preset-schema` document verbatim; the server is
  the authority on preset availability, the client is the authority on
  rendering.

## Regenerating types

```bash
pnpm --filter @lenslab/api-contracts generate
```

# AVENUE

Monorepo for the AVENUE platform: AVENUE Careers for candidates and AVENUE Talent for HR teams.
The current phase is **frontend only**.
There is no backend: no database, API, authentication, email or file storage. All data is
fictional demonstration data.

| Path | Contents |
| --- | --- |
| `apps/careers` | AVENUE Careers (Next.js App Router) |
| `apps/talent` | AVENUE Talent (Next.js App Router), see [its README](apps/talent/README.md) |
| `packages/design-tokens`, `packages/ui` | Shared theme and UI primitives |
| `packages/*` (others), `infrastructure` | Reserved placeholders |
| `docs` | Design, route and integration documentation |

## Run it

Needs Node 24 and pnpm 10.

```bash
pnpm install
pnpm dev
```

Careers runs on port 3100 and Talent on port 3200.

## Check it

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

The browser tests use the installed Microsoft Edge. Set `PW_CHANNEL=chrome` to use Chrome.
They run against a production build, so run `pnpm build` first, and stop anything already
listening on ports 3100 and 3200: Playwright would reuse it, even if it serves an older build.

## Documentation

- [Route inventory](docs/product/route-inventory.md)
- [UI implementation notes, open questions and missing assets](docs/design/ui-implementation.md)
- [Reference screenshot map](docs/design/reference-map.md)
- [Backend integration points left unimplemented](docs/api/backend-integration-points.md)
- Screenshots of the running application: `docs/design/screenshots/desktop`, `mobile` and `talent`

# AVENUE Careers

Frontend demonstration of the candidate careers portal for the tenant HIMARK.

| Folder | Contents |
| --- | --- |
| `app` | Routes, grouped as public, application, auth and candidate |
| `components`, `features` | Layout and feature UI |
| `lib/configuration/tenant.ts` | Tenant name, logos and colours |
| `lib/mock-data` | Fictional roles, candidate and help articles |
| `lib/mock-services` | Stand-ins for the future backend |
| `tests/unit`, `tests/e2e` | Vitest and Playwright |

## Scripts

- `pnpm dev`, `pnpm build`, `pnpm start`
- `pnpm test`, `pnpm test:e2e`
- `pnpm assets`: rebuilds the photos from the design references, and the trimmed logos in
  `public/brand/derived` from the supplied artwork in `public/brand`. It never overwrites the
  supplied logos. Needs `docs/design/references/careers`.
- `pnpm screenshots`: captures every page. Start the app on port 3100 first.

Only saved opportunity IDs are kept in browser storage. Drafts, applications and personal
details live in memory and are lost on reload.

# AVENUE Talent

The recruitment application for HR teams. **Frontend only.** There is no database, API,
authentication, email, file storage or AI service, and all records are fictional.

Records live in the browser's memory, so **reloading the page restores the starting data**.
"Today" in the demonstration is fixed at 9 December 2026 (`lib/mock-data/seed.ts`).

## Run it

From the repository root:

```bash
pnpm install
pnpm --filter @avenue/talent dev
```

Open <http://localhost:3200>. Careers is a separate application on port 3100.

## Check it

```bash
pnpm --filter @avenue/talent typecheck
pnpm --filter @avenue/talent lint
pnpm --filter @avenue/talent test
pnpm --filter @avenue/talent build
pnpm --filter @avenue/talent test:e2e
```

The browser tests use the installed Microsoft Edge and a production build. Stop anything already
listening on port 3200 first. For fresh screenshots, run `start`, then `screenshots`.

## Layout

| Folder | Contents |
| --- | --- |
| `app/(workspace)` | One thin page per route |
| `features` | The screens, by area |
| `components` | Sidebar, header, tables, dialogs, charts |
| `lib/configuration` | Sidebar structure and role visibility |
| `lib/mock-data`, `lib/mock-services` | Fictional records and the simulated services over them |
| `lib/validation` | Form schemas |

## Routes

| Area | Routes |
| --- | --- |
| Sign in | `/sign-in` (shown first to anyone not signed in) |
| Overview | `/overview` |
| Opportunities | `/opportunities`, `/featured`, `/recently-added`, `/drafts`, `/archived`, `/create` (`?edit=id`), `/[id]` |
| Candidates | `/candidates`, `/new`, `/import`, `/[id]` (`?edit=1`) |
| Applications | `/applications`, `/kanban`, `/[id]` |
| Interviews | `/interviews`, `/schedule` (`?application=id`, `?reschedule=id`), `/[id]` |
| Assessments | `/assessments`, `/[id]` |
| Offers | `/offers`, `/create` (`?application=id`, `?edit=id`), `/[id]` |
| Placements | `/placements`, `/[id]` |
| Talent Pool | `/talent-pool` |
| Reporting | `/insights`, `/pipeline`, `/source-performance`, `/time-to-hire`, `/export` |
| Administration | `/administration/users-roles`, `/workflow-settings`, `/templates`, `/integrations`, `/audit-logs`, `/careers-portal-settings` |

The account menu switches the demonstration role. That only changes what is shown: it is **not**
access control.

## Awaiting backend integration

| Part of the screens | Stand-in today | What the backend must provide |
| --- | --- | --- |
| Every register, profile and form | In-memory records | Tenant-scoped APIs with search, filtering, paging, validation and concurrency |
| Signed-in user and roles | A fixed user and a role switcher | Company sign-in (the brief names Microsoft Entra ID), sessions and server-side permission checks |
| Publishing, featuring, archiving | Changes memory only | Publication to AVENUE Careers; closing dates |
| Candidate documents and CV preview | File names only; placeholder preview | Private storage, type and size checks, malware scan, signed access |
| Candidate import | A fixed sample sheet; the chosen file is not opened | File parsing, mapping, validation and duplicate matching |
| Consent and retention | Sample dates and states | Consent records, retention rules and POPIA handling |
| Interview scheduling | Records the interview; sends nothing | Calendar and video meeting services, invitations, replies |
| Messages, invitations, templates | Nothing is sent | Email delivery and merge fields |
| Assessments | Scores typed in by the team | Candidate-facing delivery and results |
| Offer approval and issue | Status changes only | Approval routing, documents, signatures |
| Placements and handover | Checklist only | Handover to the HR system (no payroll is in scope) |
| Reports | Worked out in the browser; CSV downloads, Excel and PDF are simulated | Server-side reporting and file generation |
| Notifications | Worked out from memory | Delivery and preferences |
| Audit log | Entries added in memory | Append-only server-side audit |
| Integrations | Connected and disconnected states only | The connections themselves |
| Careers portal settings | Saved in memory, shown in a preview | Tenant configuration that AVENUE Careers reads |

Form validation runs in the browser only and must be repeated on the server.

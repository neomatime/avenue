# Backend integration points left unimplemented

This phase is frontend only. Each item below is simulated in the browser.

| Capability | Stand-in today | What the backend must provide |
| --- | --- | --- |
| Published vacancies, categories, search | `lib/mock-services/opportunities.ts`, `lib/mock-data` | Tenant-scoped read API with search, filter, sort and paging; closing dates |
| Tenant configuration and branding | `lib/configuration/tenant.ts` | Tenant resolution and configuration |
| Sign in, create account, sign out | `demoSignIn` | Identity provider (the brief names Microsoft Entra External ID) with LinkedIn and Google sign-in, sessions, route protection |
| Email verification and recovery | `demoSendVerification`, `demoVerifyCode` (any 6 digits), `demoRequestRecovery` | Real email delivery and one-time codes with expiry and rate limits |
| Application drafts | In memory (`features/demo-state.tsx`) | Saved drafts that survive a reload (PRD CAR-APP-005 is not met until then) |
| Application submission | `demoSubmitApplication` (reference made in the browser) | Server validation, duplicate prevention, server-issued reference |
| Application status, history, withdrawal | Seed data in memory | Status read model fed by the authorised hiring source; withdrawal |
| CV and document upload | `demoUpload` (keeps file name and size only) | Private storage, type and size checks, malware scan, signed access |
| Career profile (history, skills, certifications, links, preferences) | `demoSaveProfile`, held in memory | Tenant-scoped, private profile records with create, update and delete; server-side validation |
| Meetings (confirm, request another time, join) | Seed data, held in memory | Invitations and join links created from AVENUE Talent or Teams/Meet/Zoom; candidate replies sent back; join links shown only to the invited candidate |
| Cookie choice | Local storage on the device | Consent record where legally required; load analytics only after consent |
| Profile photo | Local preview in the browser tab | Private image storage with type and size checks |
| Saved opportunities | `localStorage` key `avenue.saved` | Per-account persistence |
| Notifications and preferences | Seed data in memory | Notification delivery and preference storage |
| Consent, privacy requests, retention | Checkboxes only | Consent records and POPIA handling (see the security specification) |

Validation in `lib/validation/application.ts` runs in the browser only and must be repeated on
the server.

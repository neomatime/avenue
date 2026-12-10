# UI implementation notes

## Design system

- Colours, radii and shadows are tokens in `packages/design-tokens/theme.css`; tenant colours come
  from `apps/careers/lib/configuration/tenant.ts`.
- Primitives (buttons, form fields, feedback, overlays, pagination, tabs) are in `packages/ui`.
- Font: Figtree, chosen by eye. No font file was supplied.
- Layouts adapt from 320px to 1440px. Motion is limited and respects reduced-motion settings.

## Brand assets

- The AVENUE wordmarks (navy and white) and the A monogram in `apps/careers/public/brand` are the
  supplied artwork. The app uses trimmed copies in `public/brand/derived`.
- The HIMARK wordmark and all photographs are **temporary crops from the design screenshots**.
  Several are low resolution. Original files are needed before launch.

## Missing inputs

- Specifications 01, 04–08, 10–18 and 20–24 were not supplied (only 00, 02, 03, 09 and 19).
- Social media addresses (the footer icons are left out).
- The people-story film (the button opens a notice).
- Privacy notice, terms and cookie text (placeholders).

## Differences from the references

- Singapore locations became South African ones; the named employee became a fictional one.
- A career-category section was added to the landing page (asked for in the brief).
- The account menu has no Interviews or Employment Offers entries (no authorised data source);
  My Profile and Notifications were added.
- The CV-extraction panel is labelled as coming later.
- The review step has no "Key Skills" chips because the form does not collect them.
- Added from the PRD: email verification before submit, withdrawal, closed-role state.
- Demonstration notices say that nothing is sent, authenticated or uploaded.

## Decisions to confirm

- Four sign-in designs and two Life at HIMARK designs conflict; see the reference map for the
  ones used.
- Three footer variants exist; "AVENUE | CAREERS powered by HIMARK" was used.

## Not yet verified

- No manual screen-reader testing (automated axe checks only).
- No performance or Core Web Vitals measurement.
- Browser tests run in Microsoft Edge only.

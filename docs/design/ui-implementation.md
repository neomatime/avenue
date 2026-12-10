# UI implementation notes

## Design system

- Colours, radii and shadows are tokens in `packages/design-tokens/theme.css`; tenant colours come
  from `apps/careers/lib/configuration/tenant.ts`.
- Primitives (buttons, form fields, feedback, overlays, pagination, tabs) are in `packages/ui`.
- Font: Figtree, chosen by eye. No font file was supplied.
- Layouts adapt from 320px to 1440px.
- Dropdowns use the app's own list (`packages/ui/src/select.tsx`), never the browser's. Month
  and year fields use the matching `MonthPicker`; interview times use `DateTimePicker`.

## Motion

- Modelled on SIGNAL: soft 0.6–1.1s ease-outs, scroll reveals, a fade-and-rise between pages,
  photographs that drift with the scroll, and lift, zoom and arrow effects on hover.
- CSS in `app/motion.css`, with two small helpers in `components/motion`. No animation library.
- Add `data-reveal="up|left|right|scale"` to reveal a block on scroll. Content on screen at load
  is never hidden. Reduced-motion settings turn the movement off.
- Image drift needs scroll-driven animations; other browsers show a still photograph.

## Candidate profile

- Built from the profile design supplied in December 2026, with the fictional candidate Thabo Mokoena
  from `lib/mock-data/candidate.ts` (the only source of persona data).
- Differences from that design: it shows "Added" rather than "Connected" for LinkedIn (nothing is
  connected); certifications are marked optional and are not in the strength score; the header card
  spans the full content width; a demonstration notice sits above it.
- Month fields use `MonthPicker` from `packages/ui`.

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
- No field performance data, and the live deployment was not measured. Local lab figures come
  from `node apps/careers/scripts/measure-performance.mjs`.
- Browser tests run in Microsoft Edge only.

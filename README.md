# Palantir-Cache

**Cache** is a clickable product concept: find medicine that will expire before it gets used, and decide what to do with it.

A product concept for Palantir by Fred Austin. Not an official Palantir product. Illustrative data.

## Run it

```
npm install
npm run dev          # http://localhost:3000
```

Before recording a demo, open `/?reset=1&tour=1`.

## Check it

```
npm test             # review logic against the PRD numbers
npm run typecheck
npm run build
npm run test:e2e     # click-through and demo path; needs Google Chrome and a fresh build
```

## Fonts

The Alliance font files are not in this repository because their licence is unconfirmed. If `public/fonts/AllianceNo1-Medium.otf` and `AllianceNo2-Regular.otf` exist locally, the app uses them. Otherwise it falls back to Inter, if installed, or the system font.

## Docs

- `PRD.md`: the build spec
- `PRD-v2-research-updates.md`: research changes (P0 and P1 built: eligibility, estimates, usage source, region scope, the declined transfer and cold chain)
- `DESIGN_SYSTEM.md`: visual and writing rules
- `design/`: reference boards and tokens

## Where the build differs from the spec

- Tour progress follows the boards (step 1 shows 0%), not the PRD formula, which gives 12%.
- Search follows PRD 5.1: a lot that needs no action expands in place. PRD 6.12 says it opens the profile.
- The destroy button is marked disabled with `aria-disabled`, so a click can still show "Choose a reason first".
- Tests requested in the review get their own "Requested" tab. If the result is due after expiry, its diamond is red.
- The consumer row for the lot's own depot reads "{depot}, this lot" (v2 C4 says both "This depot" and "East depot, this lot").
- The usage tooltip in v2 C3 is not built, because the v1 bar tooltip it extends was never built.
- "Tests waiting" still counts the passed test (PRD open question 1).
- "New transfer" and "Request testing" open a lot picker (`/transfers/new`, `/tests/new`) instead of the PRD's `/review`, so each button starts the action it names. Lots that cannot take the action, and their rows, are not clickable and show no ›.
- A step started from those pickers carries `?from=transfers` or `?from=tests`: its header names the action in place of "Lot N of 4", and its done screen shows no review progress and leads back to that page.
- The returned lot 4402 is searchable but is left out of Overview, Expiry review and the lot pickers (v2 says listing it under "All" is optional). Its screens highlight Transfers in the sidebar.
- After 4402 gets another step, its declined row stays under "All" as "Declined by Unit Delta. Another step chosen", without the button.
- The done screen for a returned lot shows a short note and the lot's timeline in place of review progress.

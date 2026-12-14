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
- `DESIGN_SYSTEM.md`: visual and writing rules
- `design/`: reference boards and tokens

## Where the build differs from the spec

- Tour progress follows the boards (step 1 shows 0%), not the PRD formula, which gives 12%.
- Search follows PRD 5.1: a lot that needs no action expands in place. PRD 6.12 says it opens the profile.
- The destroy button is marked disabled with `aria-disabled`, so a click can still show "Choose a reason first".
- A test whose result lands after expiry reads "After expiry", not "On track".
- "Tests waiting" still counts the passed test (PRD open question 1).

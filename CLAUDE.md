# CLAUDE.md: Cache prototype

You are building **Cache**, a clickable, high-fidelity prototype. Read these first, in this order:

1. `PRD.md`, the spec and acceptance criteria. It wins over everything else.
2. `DESIGN_SYSTEM.md`, the visual and writing rules.
3. `design/screens/*.html` and `design/screenshots/*.png`, the pixel references. Open the HTML files in a browser to inspect sizes. **Do not copy their markup.** They are static boards with inline styles. Rebuild them as components.
4. `data/seed.json`, the only data source. `design/tokens.css` holds the only colours.

## Stack (required)
- **Next.js (App Router), React and TypeScript in strict mode.** Scaffold with `npx create-next-app@latest . --ts --app --eslint --no-tailwind --src-dir --import-alias "@/*"`.
- Navigation with `next/link` and `useRouter`. Interactive components are Client Components (`"use client"`). Pages that use `useSearchParams` sit inside `<Suspense>`.
- Plain CSS: one global `tokens.css`, plus CSS modules per component. No Tailwind and no UI kit. Blueprint is a colour source only; do not install `@blueprintjs/core`, because its rounded components fight the sharp-corner rule.
- Timelines and bars are hand-built divs (or inline SVG for the diamond and truck). No chart library.
- Vitest for the review logic in `src/logic/`. Playwright for the click-through and the demo path.
- Fonts: `next/font/local` pointing at `public/fonts/*.otf` (No.1 weight 500, No.2 weight 400), or the Inter fallback. See PRD open question 2 on the licence.

## Every control must be clickable
Every button, tab, nav item, row, chip and link drawn in the designs must do something real. PRD section 5.1 lists what each one does. Do not ship a dead click. Do not style a non-interactive thing (legend item, tag, caption) like a button. Use `<button>` for actions and `<Link>` for navigation, so keyboard and screen readers work.

## Suggested structure
```
src/
  app/
    layout.tsx                 shell: Sidebar, tokens.css, fonts, StoreProvider, TourHost
    page.tsx                   Overview
    review/page.tsx            Expiry review
    review/[lotId]/page.tsx    Lot profile
    review/[lotId]/options/page.tsx
    review/[lotId]/transfer/page.tsx
    review/[lotId]/destroy/page.tsx
    review/[lotId]/done/page.tsx
    review/complete/page.tsx
    tests/page.tsx   transfers/page.tsx   history/page.tsx
  styles/tokens.css            copied from design/tokens.css
  data/seed.ts                 imports data/seed.json, typed
  logic/review.ts              PRD section 7 formulas + suggestion; unit-tested
  logic/review.test.ts         asserts every number in PRD section 10
  state/store.tsx              useReducer + localStorage (try/catch, hydrate in useEffect) + ?reset=1
  components/                  Sidebar, SearchPanel, UserMenu, PageHeader, StepHeader, Timeline,
                               AxisLabels, Legend, DataTable, Tag, Tabs, Button (main/second/text),
                               HoldButton, ProgressBar, Callout, Tour (Spotlight, Popover, Checklist)
tests/e2e/                     clickthrough.spec.ts (PRD 5.1), demo-path.spec.ts (PRD 9)
```

## Rules (non-negotiable)
- `border-radius: 0` everywhere, including focus rings, tags, buttons and bars.
- One white main button per screen, always in the page header at the top right. Never make it blue, because blue means "transfer".
- One timeline axis: today to 150 days, the same in every component. `x% = clamp(day / 150, 0, 1) * 100`.
- In a timeline, the white 2 px tick is always and only the expiry date. A diamond is a test result. A light diagonal stripe is travel time.
- Red (#E76A6E bars, #FA999C text) is only for doses that will be wasted, and the Destroy decision. There is no green anywhere.
- Lead with the medicine name. Put the lot number and depot (with a pin icon) on the line beneath it.
- Sentence case. No all-caps. No separator dots ("·"). Buttons name the action ("Transfer to Unit Alpha", not "Continue").
- Units are always doses. Round displayed dose counts to the nearest 10, except on hand.
- No Palantir or Foundry logos or brand assets. Show the credit line from `seed.json` in the sidebar.
- Animate only `transform` and `opacity`. Durations and curves come from PRD section 12 and the motion tokens. Honour `prefers-reduced-motion`.
- Every screen fits 1440×900 with no vertical page scroll.
- No hydration warnings: anything read from localStorage renders only after mount.

## Working method
1. Scaffold the Next.js app. Write `logic/review.ts` and its tests first. Make them pass against the PRD section 10 numbers.
2. Build the shell: Sidebar and PageHeader. Then the shared Timeline and DataTable.
3. Build the pages in route order. After each page, screenshot it at 1440×900 and compare it with `design/screenshots/`.
4. Build the review flow and state, then the done-screen motion, then the tour.
5. Write the Playwright click-through of PRD section 5.1, and the demo path of section 9 (assert 2,250 / 290 / 30; nav counts 0 / 4 / 4; 10 history rows).
6. `npm run build`. Check Lighthouse accessibility ≥ 95. Deploy on Vercel.

## Definition of done
- Every acceptance criterion in PRD section 10 passes, by an automated test where possible.
- Every control in PRD section 5.1 has a passing click test.
- No console errors. `tsc --noEmit` and `next build` are clean.
- A side-by-side screenshot comparison with the boards shows no layout drift larger than a few pixels in spacing.
- Report anything in the PRD that is contradictory or underspecified instead of guessing silently.

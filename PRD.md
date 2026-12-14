# Cache: build PRD

**Owner:** Fred (Alfredo) Austin
**Stack (required):** Next.js (App Router), React and TypeScript in strict mode.
**Purpose:** Palantir Product Design Intern take-home. Lens B, "Make it click".
**Deliverable:** A deployed (Vercel), clickable, high-fidelity prototype, plus a pitch video of 3 minutes or less.
**Due:** Monday, December 14, 2026
**Status:** Design is final. This document is the build spec.

> Credit line, shown in the sidebar on every screen. Use this exact text:
> "A product concept for Palantir by Fred Austin. Not an official Palantir product. Illustrative data."
> Do not add any Palantir or Foundry logo, wordmark or brand asset anywhere.

---

## 1. Problem

Military medical depots throw away medicine that expires on the shelf. Today's tools show each lot's **expiry date**. They do not show the second clock: **the day the stock runs out at the current rate of use**.

A lot whose run-out day is later than its expiry date will waste doses. Seeing that takes arithmetic across use rates, so in practice nobody does it. Lots get noticed when it is already too late to move them.

**Insight:** every lot has two clocks. Put them on one timeline, and waste becomes a visible red stretch. Then give each red lot one of four next steps, and the waste becomes a decision.

## 2. Users

- **Primary user: the medical logistics team at a depot.**
  - Army Health Services Materiel Officer (70K), who signs off.
  - Medical Logistics Specialist (68J), who runs the stock day to day.
  - Persona in the prototype: Capt. Reyes, North depot.
  - Context of use: a scheduled expiry review, at a desk, on a government laptop. They are often interrupted, and every decision goes on the record.
- **What they already know:**
  - Lots, NSNs, depots and units
  - Expiry dates and the Shelf-Life Extension Program
  - The date-sorted expiry report in Excel
  - DMLSS, which is moving to LogiCole
  - A transfer needs the receiving unit to accept it
  - Destroying stock needs a reason on the record
- **What they cannot see today:**
  - whether a lot gets used before it expires
  - which unit could use it in time
  - how many doses doing nothing will waste
  - whether a test result returns before the date
- **Second audience: the Palantir reviewer watching the video.** They have no context and three minutes. Screens must read as plain sentences.

## 3. Goals and success criteria

| Goal | Measure in the prototype |
|---|---|
| Waste is visible at a glance | Overview answers "how many doses go to waste if nothing changes" in under 5 seconds (2,570) |
| Every at-risk lot leaves with a next step | Review goes lot 1 → 4 and ends on Review complete with 4 of 4 decided |
| Decisions feel consequential | After each decision, the progress bar and the counts update with the payoff motion |
| Fast for routine, slow for irreversible | Transfer and test take one confirm. Destroy needs a reason and a 2-second hold |
| Works as a pitch | The full demo path (section 9) runs in under 90 seconds with no dead ends |

## 4. Scope

**In scope:**
- Overview, Expiry review, the one-lot-at-a-time review flow, Review complete, Tests waiting, Transfers, History.
- The 8-step product tour.
- Client-side state, seed data, and deployment on Vercel.

**Out of scope (non-goals):**
- Any backend, authentication or real DMLSS/LogiCole integration.
- A data-entry or import page. The prototype opens straight on data that is already synced.
- Mobile layout. The target is a 1440×900 desktop. Below 1280 px it may scroll horizontally, but must not break.
- Partial transfers, splitting lots, multi-user approvals, and notifications.
- Light mode.
- The Palantir or Foundry logo.

## 5. Information architecture and routes

Routes are Next.js App Router folders under `app/`. `/review/complete` is a static segment, so it wins over `/review/[lotId]`. Pages that read `useSearchParams` sit inside a `<Suspense>` boundary.

A full-height left sidebar (248 px) appears on every screen. Content starts at the top of the page beside it.

- **Sidebar, top to bottom:**
  - Cache mark and wordmark
  - "Search lots"
  - nav: Home, Expiry review [count], Tests waiting [count], Transfers [count], History
  - user block: CR, Capt. Reyes, North depot
  - credit line

| Route | Screen | Reference board |
|---|---|---|
| `/` | Overview (nav: Home) | `design/screens/01-overview.html` |
| `/review` | Expiry review list | `02-expiry-review.html` |
| `/review/:lotId` | Lot profile | `03-lot-profile.html` |
| `/review/:lotId/options` | Pick a next step | `04-pick-a-step.html` |
| `/review/:lotId/transfer` | Check the transfer | `05-check-transfer.html` |
| `/review/:lotId/destroy` | Destroy | `07-destroy.html` |
| `/review/:lotId/done` | Lot done (transfer, test, keep or destroy variant) | `06a`, `06b`, `06c` |
| `/review/complete` | Review complete | `08-review-complete.html` |
| `/tests` | Tests waiting | `09-tests-waiting.html` |
| `/transfers` | Transfers | `10-transfers.html` |
| `/history` | History | `11-history.html` |

- **Query flags:**
  - `?tour=1` starts the tour from step 1.
  - `?reset=1` clears all saved state and goes to `/`. Use it before recording the video.
- **Nav counts:**
  - Expiry review = lots with dosesAtRisk > 0 and no decision.
  - Tests waiting = all test rows.
  - Transfers = transfers not yet received.
  - Counts update live after each decision.

## 5.1 Every control is clickable (no dead buttons)

**Rule:** every element drawn as a button, tab, link, row, nav item or chip in the boards must do something real. A prototype where a click does nothing breaks the demo. If a control has no natural destination, it gets the small behaviour listed here. Do not leave a control inert, and do not style a non-interactive thing like a button (legend items, tags and captions are not clickable and must not look it).

Every interactive element must also have a hover state (100 ms), a visible focus ring, and a keyboard action (Enter or Space).

| Control | Where | What it does |
|---|---|---|
| Cache mark and wordmark | Sidebar | Goes to `/` |
| Search lots | Sidebar | Opens a search panel (a listbox over the page, Esc closes). Typing filters all lots by lot number or medicine. Enter or a click opens that lot: at-risk lots go to `/review/{id}`, other lots open a small "No action needed" row that shows the lot's timeline |
| Home, Expiry review, Tests waiting, Transfers, History | Sidebar | Go to their routes. The active item is highlighted. Counts update live |
| User block (CR, Capt. Reyes) | Sidebar | Opens a small menu with "Replay tour" (goes to `/?tour=1`) and "Reset demo" (clears saved state, goes to `/`). Reset asks for no confirmation, but the menu item says what it does |
| Review 4 lots | Overview hero | Goes to `/review/{first undecided lot}` |
| KPI cards (Tests waiting, Transfers open) | Overview | Whole card goes to `/tests` or `/transfers` |
| Chart rows | Overview | Row with risk goes to its lot profile. Rows with "None" go to the same lot view, which shows "Used in time. No action needed" and a "Back to overview" button instead of "See options" |
| Start review | Expiry review | Goes to the first undecided lot |
| Tabs | Expiry review, Tests, Transfers, History | Filter the table in place, with a 120 ms fade, and set `?tab=` in the URL |
| Table rows | Expiry review, Tests, Transfers, History | Expiry review rows go to the lot profile. Tests and Transfers rows go to a lot view with the lot's details. History rows are not links (no › shown) |
| Exit review | Step header | Goes to `/review`. Decisions already made are kept |
| See options | Lot profile | Goes to `/review/{id}/options` |
| Main button (suggested action) | Options | Same as the suggested row's Choose |
| Choose (all four rows) | Options | Transfer goes to the transfer screen. Test and Keep record the decision and go to done. Destroy goes to the destroy screen. Whole rows are clickable too |
| Unit rows | Transfer | Select that unit. The comparison card and the button label update |
| Request transfer | Transfer | Records the decision, goes to done |
| Transfer instead | Done and Destroy | Goes to the transfer screen with the best unit preselected. On a done screen it replaces the earlier decision |
| Reason select | Destroy | Native select with the four reasons |
| Press and hold to destroy | Destroy | See section 6.6. If no reason is chosen, a click shows the inline message "Choose a reason first" and focuses the select |
| Cancel | Destroy | Goes back to options |
| Next lot / Finish review | Done | Goes to the next undecided lot, or to Review complete |
| Next lot row | Done | Same as Next lot |
| Back to overview | Review complete | Goes to `/` |
| Nominate a lot | Tests | Goes to `/review` |
| New transfer | Transfers | Goes to `/review` |
| Export record | History | Downloads `cache-history.csv` |
| Tour: Skip tour, Show me around, Back, Next, Finish | Tour | See section 11. Also reachable by keyboard |

**Test:** a Playwright test must click every control in this table at least once and assert that the URL, the page content or the downloaded file changed. A control with no visible effect fails the build.

## 6. Screens

The reference boards are the source of truth for layout, copy, sizes and colours. Screenshots of each are in `design/screenshots/`. Match them closely at 1440×900. Every screen fits in 900 px of height with no page scroll.

Shared page header:
- Left: the page title (32/40, Alliance No.2).
- Right: **one** white main button.

Review screens add a step header above the title:
- "Lot N of 4" on the left, a 3 px progress line in the middle, and "Exit review" on the right.

### 6.1 Overview (`/`)
- **Hero card ("Doses at risk"):**
  - 2,570 in red, at 48 px.
  - A mini stacked bar of the 4 at-risk lots.
  - Caption: "Across 4 lots that expire before they are used".
  - Button: "Review 4 lots", which goes to `/review/4471`.
- **Two KPI cards:**
  - Tests waiting: 3, with "1 result is late".
  - Transfers open: 2, with "1 in transit".
  - Each card links to its page.
- **Chart table: "Expiring soon, most doses lost first".**
  - Columns: Lot | Next 150 days (timeline) | Doses lost.
  - All 6 lots, sorted by dosesAtRisk descending.
  - Lots used in time show "None".
  - Legend at top right.
  - Axis labels under the table: Today, 30 d, 60 d, 90 d, 120 d, 150 days.
  - Clicking a row with risk opens its lot profile.
- **After all 4 lots have a step:**
  - The hero shows 0 and "Every lot at risk has a next step".
  - The button becomes "See review summary", which goes to `/review/complete`.

### 6.2 Expiry review (`/review`)
- Main button at top right: **"Start review"**. It opens the first lot without a decision.
- **Tabs:** "Needs a step 4", "Used in time 2", "All 6". Default tab: Needs a step.
- **Table:**
  - Columns: Lot | Timeline (with "Expires 38 d" above the tick and "Runs out 142 d" below the end of the red bar) | Doses at risk | ›
  - Each whole row is a link to that lot's profile.
- Decided lots leave "Needs a step" and show their decision tag in "All".

### 6.3 Lot profile (`/review/:lotId`)
- Title: the medicine name and form, plus a "Expires before use" risk tag.
- Under the title: lot number and depot, with a pin icon.
- Main button: **"See options"**.
- **Card 1:**
  - "Doses that expire on the shelf" with a big red number, then "of {onHand}".
  - On hand, and Used per day (perDayLabel).
  - A full-width timeline: a grey part up to expiry, red from expiry to run-out, a white tick at expiry, "Expires N d" above the tick and "Runs out N d" below the bar end.
  - A legend.
- **Card 2: "Who could use it in time".**
  - One row per consumer (`lot.consumers`). The "here" row is highlighted.
  - Each row has a horizontal rate bar, "N a day", and a status ("Uses it all in time" tag, or "Too slow" in muted text).
  - A dashed white reference line marks `ceil(onHand / expiresInDays)` a day. For 4471 that is "64 a day needed to use 2,400 doses in 38 days".
  - Bar scale: the largest rate × 1.125. For 4471, 90 maps to 100%, which puts the 64 line at 71.11%.

### 6.4 Pick a next step (`/review/:lotId/options`)
- Title: "Pick a next step".
- Main button: the suggested action's label, for example "Transfer to Unit Alpha".
- **Table:**
  - Columns: Step | What happens to {onHand} doses | Takes | Can undo | Choose.
  - Rows in fixed order: Transfer to {best candidate}, Nominate for testing, Keep and review later, Destroy.
- **Suggested row:**
  - raised background
  - a "Suggested" tag under the step name
  - a filled white "Choose" button
  - The other rows have outline Choose buttons.
- **Row bars**, split by doses:
  - Transfer: grey (onHand − lost), then red (lost). Label "0 lost" or "N lost".
  - Test: grey (onHand − atRisk), then hatched red (atRisk). Label "Up to N".
  - Keep: grey, then red (atRisk). Label "N lost".
  - Destroy: all red. Label "N lost".
- **Takes:**
  - Transfer: "{travelDays} days"
  - Test: "About 60 days"
  - Keep: "None"
  - Destroy: "Today"
- **Can undo:**
  - Yes for transfer, test and keep.
  - "No" in red for destroy.
- Legend under the table: Used, Lost, "Lost unless the test extends the date".
- **Choose actions:**
  - Transfer goes to the transfer screen.
  - Test records the decision immediately and goes to done.
  - Keep records the decision immediately and goes to done.
  - Destroy goes to the destroy screen.

### 6.5 Check the transfer (`/review/:lotId/transfer`)
- Title: "Check the transfer".
- Main button: **"Request transfer"**. It records the decision and goes to done.
- **Card 1: a two-row comparison on the 150-day axis.**
  - "Stays at {depot}" shows the lot's own timeline and "{atRisk} lost".
  - "Goes to {unit}" shows a travel stripe, then grey in use up to the used-up day, and "0 lost".
- **Card 2: "Who can use it in time".**
  - Columns: Unit (name, "Suggested" tag, and "{perDay} a day, arrives in {travelDays} days") | Used up vs expiry (travel stripe, grey in use, red after expiry, white tick at expiry) | Used up ("Day N") | Doses lost ("None" or a red number).
  - Axis labels sit under the table.
  - Clicking another unit's row selects it. The selection updates card 1 and the button label.
- Footnote: "{Unit}'s supply officer accepts before it ships."

### 6.6 Destroy (`/review/:lotId/destroy`)
- Title: "Destroy this lot?" with a "Cannot be undone" tag.
- **Summary list:** Medicine, Quantity, Expires in, Used per day.
- **Alternative strip, shown only when a transfer candidate loses 0:**
  - "Unit Alpha could use all 2,400 doses"
  - Link: "Transfer instead"
- **Reason select:** "Reason for the record", with the placeholder "Choose a reason" and the options from `destroyReasons`. A reason is required.
- **Hold button: "Press and hold to destroy"**
  - It is disabled until a reason is chosen.
  - Holding fills it left to right with #8E292C over 2000 ms, linear.
  - Releasing early rewinds the fill in 200 ms (decelerate).
  - Completing records the decision and goes to done.
  - Use pointer events: `pointerdown`, `pointerup`, `pointerleave`, `pointercancel`.
  - Keyboard: holding Space or Enter does the same.
  - Screen readers: announce "Hold for 2 seconds". With reduced motion, show a text countdown ("2… 1…").
- Secondary action: "Cancel", which goes back to the options screen.

### 6.7 Lot done (`/review/:lotId/done`)
- Step header: "N of 4 lots done".
- **Title by decision:**
  - "Transfer requested"
  - "Nominated for testing"
  - "Kept for next review"
  - "Destroyed"
- Under the title: the lot number and depot.
- Main button: **"Next lot"**. On the last lot it reads **"Finish review"** and goes to `/review/complete`.
- **Review progress card: "Review progress, 2,570 doses at risk".**
  - One stacked bar of every at-risk lot's dosesAtRisk, grouped by outcome, with a legend of counts:
    - **saved:** transfer, grey #738091
    - **waiting on a test:** test, hatched red
    - **accepted loss:** keep or destroy, red #E76A6E
    - **still to review:** card fill with a 1 px dashed red border
- **Callout strip, red fill with a red left border, shown when it applies:**
  - Test where the result (60 d) arrives after expiry: "The result takes about 60 days. This lot expires in {N}." plus "Transfer instead".
  - Keep: "About {atRisk} doses will expire at the current rate of use." plus "Transfer instead", shown only if some candidate loses fewer than atRisk.
  - Test that arrives in time: no callout.
- **"Next lot" table:** a single row showing the next undecided lot, clickable.

### 6.8 Review complete (`/review/complete`)
- Title: "Review complete".
- Caption: "4 of 4 lots have a step".
- Main button: "Back to overview".
- **Outcome bar: "What happened to the 2,570 doses at risk".**
  - Demo-path values: 2,250 saved, 290 waiting on a test, 30 accepted loss.
- **Table:**
  - Columns: Lot | Step (decision tag: Transferred blue, Testing amber, Kept grey, Destroyed red) | Detail | Doses saved.
  - Detail values: the unit name, "Result in 60 days", or "Next review".
  - Doses saved values: a number, "Pending", or "None".
- No confetti and no celebration motion.

### 6.9 Tests waiting (`/tests`)
- Main button: "Nominate a lot". It goes to `/review`.
- Tabs: All 3, Late 1, On track 1, Passed 1.
- Chart table: "A result must arrive before the lot expires".
  - Timeline per row: a grey bar from today to expiry, a white tick at expiry, and a **diamond** at the result-due day.
  - A result due in the past is drawn at the far left and labelled "9 days late" in red.
- New test decisions from the review appear here as "On track", "Result 60 d".

### 6.10 Transfers (`/transfers`)
- Main button: "New transfer". It goes to `/review`.
- Tabs: All 3, In transit 1, Waiting to ship 1, Received 1.
- **Each row:**
  - lot (medicine, lot number, from depot)
  - To
  - a 4-stop progress track: Requested → Accepted → Shipped → Received, with a truck icon at the current stage
  - status text
- New transfer decisions appear at the top as "Requested", with the status "Waiting for {unit} to accept".
- The truck moves only when a stage changes: 400 ms, ease in-out. It never loops.

### 6.11 History (`/history`)
- Main button: "Export record". It downloads `cache-history.csv` of the visible rows. This is client-side only.
- Tabs: All 6, Transfers 2, Tests 3, Destroyed 1.
- Columns: When | Lot | Decision (tag coloured by kind) | Detail | By.
- Each review decision prepends a row: "Today", the lot, the decision, the detail, and "Capt. Reyes".

### 6.12 Search lots
P2. Opening search shows a small listbox filtered by lot number or medicine name. Enter opens that lot's profile. A static field is acceptable if time runs out.

## 7. Review logic

Use the seed values as they are stored. These formulas produce the per-lot options and suggestions, and they must reproduce the numbers in section 10.

```
neededPerDay      = ceil(onHand / expiresInDays)
candidate.lost    = max(0, onHand - candidate.perDay * (expiresInDays - travelDays))
candidate.usedUp  = travelDays + onHand / candidate.perDay          // "Day N", round
bestTransfer      = candidate with min lost, then min travelDays
testInTime        = settings.testResultDays < expiresInDays
displayDoses(n)   = round(n / 10) * 10, formatted "1,760"           // not for onHand
```

**Suggestion, in order. Destroy is never suggested.**
1. If any candidate has lost = 0, suggest a transfer to it (the bestTransfer).
2. Else if dosesAtRisk < smallLossThreshold (50), suggest keep.
3. Else if testInTime, suggest test.
4. Else if bestTransfer.lost < dosesAtRisk, suggest transfer. Otherwise suggest keep.

**Expected suggestions:**

| Lot | Suggestion |
|---|---|
| 4471 | Transfer to Unit Alpha |
| 2210 | Transfer to Unit Bravo |
| 1029 | Nominate for testing |
| 5520 | Keep and review later |

**Review order:** at-risk lots sorted by dosesAtRisk descending: 4471, 2210, 1029, 5520. "Lot N of 4" uses this order. "Next lot" is the next undecided lot in this order, wrapping to the start.

**Outcome accounting for each lot's dosesAtRisk:**
- transfer → saved
- test → waiting on a test
- keep → accepted loss
- destroy → accepted loss

## 8. State

- **One `useReducer` store:**
  - `decisions: Record<lotId, {kind: 'transfer'|'test'|'keep'|'destroy', unit?, reason?, at}>`
  - `addedTransfers`, `addedTests`, `addedHistory` (derived or appended)
  - `tour: {active, step, seen}`
- **Persistence:**
  - Persist to localStorage under `cache.v1`. Hydrate in a `useEffect` after the first render so server and client markup match (no hydration warnings).
- Interactive parts (store, tour, hold button, search, tabs) are Client Components (`"use client"`). Static layout and tables of seed data can stay Server Components.
  - Wrap every read and write in try/catch. The app must work when storage is unavailable.
  - `?reset=1` clears it.
- **Undo:** a decision can be changed while the lot is in review by revisiting `/review/:lotId/options`. The last choice wins. A destroy cannot be changed: its options screen shows the done state instead.

## 9. Demo path (the pitch video), which must work end to end

1. `/?reset=1&tour=1`. Welcome, then tour steps 2–8 across Overview → Expiry review → Tests waiting → Transfers → History. Finish returns to Overview.
2. Click "Review 4 lots". On the lot 4471 profile, point out the 64-a-day line.
3. See options → Transfer to Unit Alpha → Request transfer. The done screen plays the payoff: 2,570 → 810 still to review.
4. Next lot: 2210 → Transfer to Unit Bravo.
5. Next lot: 1029 → Nominate for testing. No callout, because the result arrives on day 60, before expiry on day 71.
6. Next lot: 5520 → Keep. Finish review → Review complete shows 2,250 / 290 / 30.
7. Optional: show Destroy on any lot (reason plus hold), then Cancel.
8. Back to overview. Nav counts and tables reflect the decisions. History shows the 4 new rows.

## 10. Acceptance criteria

- **Overview:** shows 2,570 doses at risk, Tests waiting 3, and Transfers open 2. The chart rows read 1,760 / 490 / 290 / 30 / None / None.
- **Lot 4471:**
  - 1,760 of 2,400. On hand 2,400 doses. Used per day: About 17. Expires 38 d. Runs out 142 d.
  - The needed line reads 64 a day, and only Unit Alpha shows "Uses it all in time".
- **4471 transfer table:**

  | Unit | Used up | Doses lost |
  |---|---|---|
  | Alpha | Day 33 | None |
  | Bravo | Day 50 | 600 |
  | Charlie | Day 82 | 1,320 |

- **4471 options:** 0 lost / Up to 1,760 / 1,760 lost / 2,400 lost. The suggested row and the main button read "Transfer to Unit Alpha".
- **After 4471 is transferred:** the done progress shows 1,760 saved and 810 still to review.
- **After the full demo path:** Review complete shows 2,250 saved, 290 waiting on a test, and 30 accepted loss. The nav shows Expiry review 0, Tests waiting 4 and Transfers 4. History shows 10 rows.
- **Timelines:** every timeline uses the same axis, today to 150 days. The white tick always means expiry. The diamond only means a test result. The light stripe only means travel time.
- **Destroy:**
  - Nothing happens without a reason.
  - Releasing at 1.9 s does not destroy.
  - A 2.0 s hold destroys.
  - The keyboard hold works.
- **Every control works:** the Playwright click-through of section 5.1 passes. No button, tab, nav item or row is a dead click.
- **Tour:** 8 steps; Back, Next and Finish; the checklist panel; and Skip tour at any step. It does not reopen after it is finished or skipped, unless `?tour=1` is set.
- **Layout and text:**
  - Every screen fits 1440×900 without vertical page scroll.
  - No border radius anywhere.
  - No text in all-caps. No separator dots.
- **Lighthouse:** accessibility ≥ 95. Visible focus ring (#4C90F0) on every interactive element. All text contrast ≥ 4.5:1.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, motion becomes swaps. The payoff shows as text ("1,760 → 0"). The hold still takes 2 s, with a text countdown.

## 11. Product tour

- **Layout:**
  - A spotlight cut-out over the target: a 1 px #F5F5F5 outline and a `0 0 0 4000px rgba(17,20,24,0.8)` shadow. Background clicks are blocked.
  - A light popover, 300 px wide on #F5F5F5, with a caret pointing at the target.
  - Inside the popover: one sentence, "N of 8", Back (text) and Next (a black button). The last step's button reads "Finish".
  - Step 1 is a centred welcome card instead: the mark, "Welcome to Cache", one sentence, "Skip tour" and "Show me around".
- **Checklist panel**, fixed at the bottom left over the sidebar (left 16, bottom 16, width 248):
  - "Cache tour", the percentage done (`floor(step/8*100)`), and a 3 px progress bar.
  - Five sections: Overview, Expiry review, Tests waiting, Transfers, History. Each is done (a filled box with a check), current (a white outline box and bold label) or upcoming (dim).
  - "Skip tour".
- **Routing and targets:** steps change route as listed in `seed.json` → `tour`. Targets are `data-tour="…"` attributes on real elements. Measure them with `getBoundingClientRect` after the route renders and on resize.
- **Motion:** dim 200 ms, popover 160 ms with a 6 px rise, spotlight move 240 ms in-out.
- **Keyboard:** Esc skips, → goes next, ← goes back. Focus moves to the popover, and it is a `role="dialog"` with a label.
- **Persistence:** the first visit starts the tour automatically. A seen flag is stored in state.

## 12. Motion spec

Only `transform` and `opacity` animate (and the CSS colour transitions on hover). Never animate `width`.

| What | Duration | Curve | Notes |
|---|---|---|---|
| Hover on rows, buttons, tabs | 100 ms | cubic-bezier(0.4, 1, 0.75, 0.9) | Colour only |
| Press | 0 ms | instant | Pressed state shows immediately |
| Tooltip on a timeline bar (P1) | 100 ms delay, 100 ms fade | Blueprint ease, closes instantly | Shows exact days |
| Next or back between review screens | 200 ms | cubic-bezier(0.2, 0, 0, 1) | New content slides 16 px from the right going forward, from the left going back. Old content leaves instantly |
| Switching sidebar sections | 120 ms | fade only | No slide |
| Overview timelines draw in | 400 ms per bar, 30 ms stagger | decelerate, `scaleX` from the left | First visit per session only |
| **Payoff:** red share shrinks on the done screen | 600 ms after a 150 ms delay | cubic-bezier(0.4, 0, 0.2, 1) | The decided lot's slice of "still to review" collapses (scaleX → 0) |
| Review progress and dose count | 300 ms, starts after the payoff | decelerate | The saved/test/loss segment grows. The "still to review" number counts down (2,570 → 810) |
| Truck on a transfer track | 400 ms, only on a stage change | in-out | Never loops |
| Hold to destroy | 2000 ms fill, 200 ms rewind | linear fill, decelerate rewind | Use `scaleX` on the fill, origin left |
| Tour | dim 200, popover 160, spotlight 240 | fade with a 6 px rise; spotlight in-out | |
| Loading | nothing under 300 ms | static skeleton | No spinner, no shimmer |
| Reduced motion | 0 ms (fades ≤ 100 ms) | instant | See section 10 |
| Never | | | No bounce or spring, no scale on press, no loops, no parallax, no confetti |

## 13. Accessibility

- Contrast: text about 15:1, muted text about 7.7:1, red text ≥ 6:1, tags ≥ 5:1.
- Red is always paired with words. Green is deliberately not used.
- Timelines have `role="img"` and an `aria-label`, for example "Expires in 38 days. Runs out in 142 days. 1,760 doses expire on the shelf."
- Tables are real tables (`<table>`), or have the matching ARIA grid roles. Row links are keyboard-reachable.
- Focus order follows the visual order. Skip-to-content link.

## 14. Tech and deploy

See `CLAUDE.md`. Summary:
- Next.js (App Router), React 18 or later, TypeScript strict. Navigation uses `next/link` and `useRouter`.
- Plain CSS with the tokens (a global `tokens.css` plus CSS modules). No UI kit.
- Fonts through `next/font/local` from `public/fonts` (or the Inter fallback, see open question 2).
- Deploy on Vercel as a standard Next.js project. No rewrite file is needed.

## 15. Open questions (decide before the final cut)

1. **"Tests waiting: 3" counts a test that already passed (lot 9014).** Should the count exclude passed tests (giving 2)? The boards show 3. The build follows the boards until Fred decides.
2. **Font licence.** The Alliance files came from a "Free Fonts" download, and there is no licence file in it. Alliance is a commercial typeface. Confirm the licence before deploying publicly. Otherwise, ship with the Inter fallback by removing the two `@font-face` rules.
3. **Data provenance line.** Optional P2: a "Synced from LogiCole 6 min ago" caption under the Overview title, and an editable "Used per day" field on the lot profile.

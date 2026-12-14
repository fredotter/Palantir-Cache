# Cache design system

The written version of the "System" board in Fred's Claude Design canvas. Exact values are in `design/tokens.css`.

## Who it is for
The medical logistics team at a depot: an Army 70K officer who signs off, and a 68J specialist who runs the stock. They work at a desk, on a government laptop, during a scheduled expiry review, often interrupted, and every decision is on the record.

The design goal is the **fifth** review of the year, not the first. Speed and predictability beat delight.

## Decision rules
1. **One picture per fact per screen.** If a number already appears once, do not repeat it as a card, a callout or a total.
2. **One time scale everywhere.** Every timeline runs from today to 150 days.
3. **The white tick always means expiry.** A diamond is a test result. A stripe is travel time.
4. **Borrow before you invent.** Use familiar patterns: the app frame, the report row, the inbox queue, request-then-approve, and a required reason field. There are only two new patterns: the two-clock timeline and the walkthrough header.
5. **Show the decision, not the data.** Each screen leads with what to do. Detail sits one click deeper.
6. **Doing nothing should look expensive.** Waste is always shown in doses, in red, until the lot has a step.
7. **Saving is fast, destroying is slow.** Transfer and test take one confirm. Destroy needs a reason and a 2-second hold.
8. **One question per screen.**
9. **Suggest, never decide.** Cache recommends. The officer confirms.
10. **The five-second test.** Show a new officer the screen for five seconds. If they cannot say what to do next, redesign it.

## Writing
- Use their words: lot, depot, unit, transfer, nominate for testing.
- Medicine name first. Lot and depot on the line below.
- Full sentences for numbers where there is room ("Expires in 38 days"). Inside charts and tables, the short form "Expires 38 d" is allowed.
- Sentence case only. No separator dots. Buttons say the action.

## Colour
- **Frame:** Blueprint dark greys.
  - page #1C2127, card #252A31, raised #2F343C, line #383E47
  - muted text #ABB3BF, text #F6F7F9
- **Bars:**
  - #738091 is "used before expiry"
  - #E76A6E is "expires on the shelf"
- **Waste red is the only alarm colour.**
- **Decision colours, on tags in History and Review complete only:**
  - Transferred: blue #8ABBFF on #273C59
  - Nominated, Testing or Test passed: amber #FBB360 on #4E3D2B
  - Destroyed: red
  - Kept: grey
- **No green**, because red and green is the pair colour-blind users confuse most.
- **Main button:** white. **Focus ring:** #4C90F0.

## Type
- **Alliance No.2 Regular:** everything people read.
- **Alliance No.1 Medium:** buttons, labels, tags and the one key number on a screen.

| Role | Spec |
|---|---|
| Page title | 32/40 |
| Hero number | 48/56 |
| KPI number | 40/48 |
| Body and table | 15/22 |
| Header and caption | 13/18 muted |
| Axis label | 12 |
| Tag | 12, 24 high |

## Space and shape
- 0 px radius on everything, including the logo.
- 8-step spacing: 8, 16, 24, 32, 48, 64.
- Sidebar: 248 px. Content padding: 32/48. Content max width: 1080 px.

## Components
| Component | Spec |
|---|---|
| Sidebar | Full height, on every screen. Mark plus "Cache" at the top, Search lots, 5 nav items with counts, the user block, the credit line. Active item: raised fill and Medium weight |
| Page header | Title left, one white main button right (44 high, 20 px padding) |
| Step header | "Lot N of 4" / a 3 px progress line / "Exit review" text link |
| Timeline | 14 px (hero) or 8 px (table rows) on a #383E47 track. Grey to min(expiry, run-out). Red from expiry to run-out. White 2 px tick at expiry, 4 px taller than the bar at the top and bottom. Labels: "Expires N d" above the tick, "Runs out N d" below the bar end |
| Lot cell | Medicine (Medium 15), then "Lot 4471 [pin] North depot" (13 muted) |
| Data table | Card with a 13 px muted header row. 12/20 row padding. Zebra rows #282D34. Hover #2F343C at 100 ms. Whole row clickable when it leads somewhere, with a › at the end |
| Tabs | 40 high. Active: a 2 px white underline and Medium weight. A count chip sits beside each label |
| Tag | 24 high, 8 px padding, Medium 12. Variants: risk (red on #4F3036), neutral (muted on #2F343C with a 1 px line), transfer, test |
| Buttons | main (white), second (32 high, 1 px #404854 outline), text (underlined muted), hold (48 high, red outline, fill grows on hold) |
| Callout | Red fill #4F3036, 3 px #E76A6E left border, 15/22 text, an optional text action on the right |
| Progress bar | Stacked segments 14 high with 3 px gaps. Legend below with Medium counts |
| Tour | See PRD section 11 |

## Logo
Fred's mark: three squares on one grid, at top-right, middle-left and bottom-right, with corners touching. Its viewBox is 0 0 16 24, drawn at 18×27 in the sidebar. The wordmark "Cache" is Alliance No.2, 22/26, with an 8 px gap. Do not redesign it.

## Motion
See PRD section 12. The base curve is Blueprint's cubic-bezier(0.4, 1, 0.75, 0.9) at 100 ms. Motion has three jobs only:
- show what caused a change
- show where things went
- slow the officer down before something that cannot be undone

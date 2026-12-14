# Cache PRD v2: research updates

**Owner:** Fred (Alfredo) Austin
**Builds on:** `PRD.md` (v1). Everything in v1 still applies unless this file changes it. Where the two disagree, this file wins.
**Stack:** Next.js (App Router), React and TypeScript in strict mode. No change.
**Due:** Monday, December 14, 2026. Ship P0 first. Start P1 only when every P0 acceptance check passes.

---

## 1. Problem

Research after v1 found four places where the prototype says something wrong, unsupported or contradictory:

1. **Testing is shown as something a depot simply nominates.** The DHA Shelf-Life Extension Program manual (DHA-PM 6430.05) says lots are requested through the SLEP program manager or the Service. They are chosen only when all three of these hold:
   - expiry is within three months
   - the lot value is at least 10,000 dollars
   - there has been no test in the last 12 months
2. **The 60-day test turnaround is shown as fact.** No source gives that number. It is our estimate.
3. **"Used per day" has no visible source.** The whole two-clock idea rests on it, and a reviewer will ask where it comes from.
4. **The persona contradicts the screens.** Capt. Reyes is labelled "North depot" but decides lots at East and West depots.

Two more gaps make the product feel like a happy-path demo:

5. **Nothing ever goes wrong.** No transfer is ever declined.
6. **Every medicine is treated as movable.** Refrigerated stock cannot go to a unit without cold storage.

## 2. Success criteria

- A reviewer can see on screen that testing is eligibility-checked, and why lot 5520 is not eligible.
- No number appears on screen as fact unless the data or a source supports it. Estimates are labelled.
- The usage rate shows where it comes from.
- Persona and screens agree about who can act on which depot.
- The v1 demo path still ends on exactly 2,250 saved, 290 waiting on a test, 30 accepted loss.
- P1 only: one declined transfer can be resolved end to end, and one unit is blocked from a cold-chain lot with a visible reason.

## 3. Scope

**P0 (ship today):**
- C1 Request testing with eligibility
- C2 Estimate labels
- C3 Usage provenance
- C4 Region scope

**P1 (if time allows):**
- C5 Declined transfer
- C6 Cold-chain storage

**Not in scope:**
- Failed test results with "return for credit". This is real per DHA-PM 6430.05; mention it in the video instead.
- Dollar totals for waste. No public DoD-wide figure was found, so the UI stays in doses. Lot value appears only inside the testing eligibility check.
- Logos of other products.
- Any backend.
- Changing the v1 seed lots' doses, dates or rates.

## 4. Constraints

- Every v1 rule in `CLAUDE.md` still holds:
  - sharp corners
  - one white main button per screen
  - no green
  - the white tick means expiry only
  - doses, not dollars, in totals
  - every control clickable
- New controls that look disabled must still do something on click. They show the reason inline (see C1).
- All new copy follows the writing rules: sentence case, no separator dots, the medicine first, buttons name the action.
- Lot values and the "synced 6 min ago" time are illustrative. The existing sidebar credit line already says so.

---

## 5. Changes

### C1. Request testing with eligibility (P0)

**Copy changes everywhere the test step appears:**

| Where | v1 | v2 |
|---|---|---|
| Option row step name | Nominate for testing | Request testing |
| Done screen title | Nominated for testing | Testing requested |
| History decision | Nominated for testing | Testing requested |
| Tests waiting main button | Nominate a lot | Request testing |
| Tour step 6 text | Lots sent to the lab to see if they can be used for longer. | Lots sent for testing to see if they can be used for longer. |
| Review complete detail | Result in 60 days | Result in about 60 days, estimated |

Also rename the two seeded History rows for 7783 and 6610 from "Nominated for testing" to "Testing requested".

**Eligibility.** A lot is eligible only when all three of these are true:

```ts
const eligible =
  lot.expiresInDays <= settings.testWindowDays &&            // 90, "within three months"
  lot.onHand * lot.unitPriceUsd >= settings.testMinValueUsd && // 10000
  (lot.monthsSinceLastTest === null || lot.monthsSinceLastTest > 12)
```

**Option row for testing ("Pick a next step"):**
- Under the step name, show three check lines in caption style.
- Each line has a check icon or a close icon, plus words. Never colour alone.
  - "Expires within 3 months"
  - "Lot value 10,780 dollars", or "Lot value 1,200 dollars, under 10,000"
  - "No test in the last 12 months"
- **If eligible:** behaviour is unchanged.
- **If not eligible:**
  - Choose becomes a second button labelled "Not eligible", at 0.4 opacity.
  - Clicking it shows the inline message "This lot is not eligible for testing: lot value under 10,000 dollars", naming whichever checks failed. It does not record a decision.
  - The outcome bar and "Up to N" still show, so the comparison stays readable.

**Suggestion rule 3 changes from `testInTime` to `eligible && testInTime`:**
1. Any candidate with 0 lost: suggest a transfer to the best one.
2. Doses at risk under 50: suggest keep.
3. **Eligible and the test result arrives in time:** suggest testing.
4. Otherwise, the best transfer if it loses fewer doses than keeping, else keep.

**Expected eligibility and suggestions (must match):**

| Lot | Expires | Lot value | Eligible | Suggestion |
|---|---|---|---|---|
| 4471 | 38 d | 23,520 | Yes, but result lands after expiry | Transfer to Unit Alpha |
| 2210 | 55 d | 12,600 | Yes, but result lands after expiry | Transfer to Unit Bravo |
| 1029 | 71 d | 10,780 | Yes, result lands in time | Request testing |
| 5520 | 64 d | 1,200 | No, value under 10,000 | Keep and review later |

**Tests waiting:** a test created in the review shows status "Requested" with "Result estimated in 60 days".

### C2. Estimate labels (P0)

| Where | v1 | v2 |
|---|---|---|
| Option row "Takes" for testing | About 60 days | About 60 days, estimated |
| Done callout when the result lands after expiry | The result takes about 60 days. This lot expires in 38. | The result takes about 60 days, estimated. This lot expires in 38. |
| Tests waiting, new rows | Result 60 d | Result estimated in 60 days |

Add `testResultDaysIsEstimate: true` to settings, and render ", estimated" from it rather than hard-coding the word.

### C3. Usage provenance (P0)

- **Lot profile:** under "Used per day / About 17", add a caption line: "90 day average". Use `lot.rateWindowDays`; render "N day average".
- **Overview:** under the page title, add the caption "Synced from LogiCole 6 min ago". Use `settings.syncedFrom` and `settings.syncedMinutesAgo`.
- **Tooltip (P1, if the v1 bar tooltip exists):** "Used per day is the average of the last 90 days. Run out date is doses on hand divided by that rate."

### C4. Region scope (P0)

- **Sidebar user block:** the second line changes from "North depot" to "3 depots", from `user.scope`.
- **seed.json `user`:** becomes

  ```json
  { "name": "Capt. Reyes", "initials": "CR", "role": "Health Services Materiel Officer (70K)", "scope": "3 depots", "depots": ["North depot", "East depot", "West depot"] }
  ```

- **Everywhere else:** "North depot" stays as a lot location. "North depot (here)" in the lot profile's consumer table becomes "This depot". Use the lot's own depot: for lot 2210 the row reads "East depot, this lot".

### C5. Declined transfer (P1)

**New lot 4402** (seed patch in section 6). It was moved in a past review, and Unit Delta declined it. It is not part of the current review's 4 lots and is not counted in 2,570.

**Transfers page:**
- New tab "Needs action 1".
- The new row reads:
  - Antiemetic D, tablets
  - Lot 4402 with the West depot pin
  - To: Unit Delta
  - Track: Requested reached, then a "Declined" end stop drawn as an outlined square with the word, in muted text (no red, because no waste is decided yet)
  - Status: "Declined by Unit Delta"
- Row action: a second button, "Choose another step".

**Overview:** the Transfers open KPI detail changes from "1 in transit" to "1 in transit, 1 needs action". The KPI number stays 2. Declined transfers are not "open".

**Choose another step** goes to `/review/4402/options`, which reuses the options screen:
- **Step header:** "Returned lot" replaces "Lot N of 4". Exit goes to `/transfers`.
- **Suggestion:** transfer to Unit Echo. The numbers are in section 6.
- **After a decision**, the done screen shows no review progress card, and its main button is "Back to transfers".
- **History** gets a row such as "Transferred, Unit Echo".
- **The declined row** leaves "Needs action", and the new transfer appears as "Requested".

The v1 review state, counts and Review complete totals are unaffected.

### C6. Cold-chain storage (P1)

**Lot profile:** add "Storage" next to On hand and Used per day. Values are "Room temperature", or "Refrigerated, 2 to 8 C" for lot 2210.

**Check the transfer:**
- A unit that lacks cold storage, for a refrigerated lot, shows a neutral tag "No cold storage".
- Its doses lost column reads "Cannot take", and its row is not selectable.
- Clicking it shows the inline reason "Unit Delta has no cold storage for this lot".

**bestTransfer:** skip units that cannot take the lot.

**Data, to confirm in the interview:**
- Unit Bravo and Unit Charlie have cold storage. Unit Delta does not.
- Lot 2210's suggestion stays "Transfer to Unit Bravo", and its numbers are unchanged.

---

## 6. Seed patch (`data/seed.json`)

Add these settings:

```json
"testWindowDays": 90,
"testMinValueUsd": 10000,
"testResultDaysIsEstimate": true,
"syncedFrom": "LogiCole",
"syncedMinutesAgo": 6
```

Add these fields to every existing lot:

| Lot | unitPriceUsd | monthsSinceLastTest | rateWindowDays | storage |
|---|---|---|---|---|
| 4471 | 9.80 | null | 90 | room |
| 2210 | 14.00 | null | 90 | refrigerated |
| 1029 | 9.80 | null | 90 | room |
| 5520 | 4.00 | null | 90 | room |
| 6021 | 22.00 | null | 90 | room |
| 3305 | 14.00 | null | 90 | room |

**P1, C6:** add `coldStorage: true|false` to each transfer candidate of 2210:
- Bravo `true`
- Delta `false`
- Charlie `true`

The other lots' candidates default to `true`.

**P1, C5:** add this lot and this transfer.

```json
{ "id": "4402", "medicine": "Antiemetic D", "form": "tablets", "depot": "West depot",
  "onHand": 400, "perDay": 4, "perDayLabel": "About 4", "expiresInDays": 80, "runsOutInDays": 100,
  "dosesAtRisk": 80, "unitPriceUsd": 4.00, "monthsSinceLastTest": null, "rateWindowDays": 90,
  "storage": "room", "inReview": false, "returnedFrom": "Unit Delta",
  "consumers": [ { "name": "West depot, this lot", "perDay": 4, "isHere": true }, { "name": "Unit Echo", "perDay": 6 } ],
  "transferCandidates": [ { "unit": "Unit Echo", "perDay": 6, "travelDays": 4, "coldStorage": true } ] }
```

```json
{ "lotId": "4402", "medicine": "Antiemetic D", "form": "tablets", "from": "West depot", "to": "Unit Delta",
  "stage": "declined", "statusText": "Declined by Unit Delta" }
```

**4402 numbers:**

| Check | Value |
|---|---|
| Doses at risk | 400 − 4 × 80 = 80 |
| Unit Echo, doses lost | max(0, 400 − 6 × (80 − 4)) = 0 |
| Unit Echo, used up | Day 4 + 400/6, which displays as Day 71 |
| Eligible for testing | No: lot value 1,600 |
| Suggestion | Transfer to Unit Echo |

**Rules for the new fields:**
- `inReview: false` lots never count toward:
  - Overview doses at risk
  - the Expiry review "Needs a step" tab
  - the nav count
  - Review progress
  - Review complete
- Expiry review "All" may list 4402 with a "Returned" tag. That's optional.

## 7. Acceptance criteria

**P0:**
- Lot 1029's options suggest "Request testing", showing three passing checks and "Lot value 10,780 dollars".
- Lot 5520's options show "Not eligible", with "Lot value 1,200 dollars, under 10,000". Clicking it shows the reason and records nothing. The suggestion is "Keep and review later".
- Lot 4471's options show testing as eligible. The done callout reads "The result takes about 60 days, estimated. This lot expires in 38."
- No screen shows the words "Nominate" or "Nominated".
- The lot profile for 4471 shows "About 17" with "90 day average" under it.
- Overview shows "Synced from LogiCole 6 min ago".
- The sidebar user block reads "Capt. Reyes / 3 depots".
- The v1 demo path still ends on Review complete with 2,250 saved, 290 waiting on a test and 30 accepted loss, and History has 10 rows.
- Every v1 acceptance check still passes, with the copy changes in C1 and C2 applied.

**P1:**
- Transfers shows "Needs action 1".
- "Choose another step" on 4402 leads to "Transfer to Unit Echo" with 0 lost and Day 71, then back to Transfers.
- After that, History has one more row and the Overview totals are unchanged.
- The lot profile for 2210 shows "Refrigerated, 2 to 8 C".
- Check the transfer for 2210 shows Unit Delta as "Cannot take" with "No cold storage". Clicking it shows the reason, and Unit Bravo stays suggested.

## 8. Tests to add

- Unit tests in `logic/review.test.ts`:
  - eligibility for every lot in the table in C1
  - the suggestion for each lot under the new rule 3
  - 4402's numbers
- Extend the Playwright click-through (PRD v1 section 5.1):
  - the "Not eligible" button
  - "Choose another step"
  - clicking a blocked unit row
- Re-run the v1 demo-path test unchanged, apart from the copy assertions.

## 9. Order of work

1. Seed patch, then logic and unit tests.
2. Copy changes (C1, C2).
3. The eligibility UI on the option row.
4. C3 and C4.
5. Run the full v1 and v2 tests, build, and deploy.
6. Only then C5, then C6.

## 10. Open questions (do not block the build)

1. **Test turnaround.** What is the real time from a SLEP request to a result? Keep "estimated" until a source or an interview confirms it.
2. **Usage window.** Is a 90-day average what LogiCole would actually give? It is an assumption.
3. **Cold storage.** Which units have it? The C6 data is illustrative.
4. **Permissions.** Can a regional officer act on every depot, or must the depot's own officer confirm?

## 11. Sources

- DHA-PM 6430.05, Shelf-Life Extension Program: https://health.mil/Reference-Center/DHA-Publications/2023/03/10/DHA-PM-6430-05
- DHA fact sheet, DML-ES LogiCole: https://health.mil/Reference-Center/Fact-Sheets/2025/02/19/DMLES-LogiCole
- VA PINS, which shows that transfers between sites and declines are normal: https://marketplace.va.gov/innovations/pins-pharmacy-inventory-networking-system

---

**Prompt for Claude Code:**

```
Read PRD-v2-research-updates.md, then PRD.md and CLAUDE.md. Before coding, list
anything in v2 that conflicts with v1 or the current code and wait for my go-ahead.
Then ship P0 in the order in section 9: seed patch and tests first, then copy, then
the eligibility UI, then usage provenance and region scope. Run every v1 and v2
test and a production build. Stop and report before starting P1.
```

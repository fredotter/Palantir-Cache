import { readFile } from "node:fs/promises";
import { at, expect, nav, test, visit } from "./helpers";

test("sidebar: mark, nav items, search, user menu", async ({ page }) => {
  await visit(page);
  for (const [name, path] of [["Expiry review", "/review"], ["Tests waiting", "/tests"], ["Transfers", "/transfers"], ["History", "/history"], ["Home", "/"]]) {
    await nav(page, name!).click();
    await expect(page).toHaveURL(at(path!));
    await expect(nav(page, name!)).toHaveAttribute("aria-current", "page");
  }
  await nav(page, "History").click();
  await page.getByRole("link", { name: "Cache home" }).click();
  await expect(page).toHaveURL(at("/"));

  const open = page.getByRole("button", { name: "Search lots" });
  await open.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search lots" })).toBeHidden();
  await open.click();
  await page.getByRole("combobox").fill("6021");
  await page.keyboard.press("Enter");
  await expect(page.getByText("No action needed")).toBeVisible();
  await page.getByRole("combobox").fill("analgesic");
  await page.getByRole("option", { name: /2210/ }).locator("div").first().click();
  await expect(page).toHaveURL(at("/review/2210"));

  await page.getByRole("button", { name: /Capt\. Reyes/ }).click();
  await page.getByRole("button", { name: /Replay tour/ }).click();
  await expect(page.getByRole("dialog", { name: "Welcome to Cache" })).toBeVisible();
  await page.getByRole("button", { name: "Skip tour" }).first().click();
});

test("user menu: reset demo clears decisions", async ({ page }) => {
  await visit(page, "/history", { "4471": { kind: "keep", at: 1 } });
  await expect(nav(page, "Expiry review")).toContainText("3");
  await page.getByRole("button", { name: /Capt\. Reyes/ }).click();
  await page.getByRole("button", { name: /Reset demo/ }).click();
  await expect(page).toHaveURL(at("/"));
  await expect(nav(page, "Expiry review")).toContainText("4");
});

test("overview: hero button, KPI cards, chart rows", async ({ page }) => {
  await visit(page);
  await page.getByRole("link", { name: "Review 4 lots" }).click();
  await expect(page).toHaveURL(at("/review/4471"));
  for (const [name, path] of [["Tests waiting", "/tests"], ["Transfers open", "/transfers"]]) {
    await nav(page, "Home").click();
    await page.getByRole("main").getByRole("link", { name: new RegExp(name!) }).click();
    await expect(page).toHaveURL(at(path!));
  }
  for (const id of ["4471", "2210", "1029", "5520", "6021", "3305"]) {
    await nav(page, "Home").click();
    await page.getByRole("link", { name: new RegExp(`^Lot ${id}`) }).click();
    await expect(page).toHaveURL(at(`/review/${id}`));
  }
  await expect(page.getByText("Used in time. No action needed")).toBeVisible();
  await page.getByRole("link", { name: "Back to overview" }).click();
  await expect(page).toHaveURL(at("/"));
});

test("expiry review: start, tabs, rows", async ({ page }) => {
  await visit(page, "/review");
  await page.getByRole("link", { name: "Start review" }).click();
  await expect(page).toHaveURL(at("/review/4471"));
  await nav(page, "Expiry review").click();
  await page.getByRole("tab", { name: /Used in time/ }).click();
  await expect(page).toHaveURL(at("/review?tab=used"));
  await expect(page.getByRole("link", { name: /^Lot 4471/ })).toBeHidden();
  await page.getByRole("tab", { name: /All/ }).click();
  await expect(page.getByRole("link", { name: /^Lot / })).toHaveCount(6);
  await page.getByRole("tab", { name: /Needs a step/ }).click();
  await expect(page.getByRole("link", { name: /^Lot / })).toHaveCount(4);
  await page.getByRole("link", { name: /^Lot 1029/ }).click();
  await expect(page).toHaveURL(at("/review/1029"));
});

test("profile, options, transfer: every control", async ({ page }) => {
  await visit(page, "/review/4471");
  await page.getByRole("link", { name: "Exit review" }).click();
  await expect(page).toHaveURL(at("/review"));
  await page.goto("/review/4471");
  await page.getByRole("link", { name: "See options" }).click();
  await expect(page).toHaveURL(at("/review/4471/options"));
  await page.getByRole("link", { name: "Transfer to Unit Alpha" }).click();
  await expect(page).toHaveURL(at("/review/4471/transfer"));
  await page.getByRole("button", { name: "Select Unit Bravo" }).click();
  await expect(page.getByText("Goes to Unit Bravo")).toBeVisible();
  await expect(page.getByRole("button", { name: "Request transfer to Unit Bravo" })).toBeVisible();
  await page.getByRole("button", { name: "Select Unit Charlie" }).click();
  await expect(page.getByText("Goes to Unit Charlie")).toBeVisible();
  await page.getByRole("button", { name: "Select Unit Alpha" }).click();
  await page.getByRole("button", { name: "Request transfer" }).click();
  await expect(page).toHaveURL(at("/review/4471/done"));
  await expect(page.getByRole("heading", { name: "Transfer requested" })).toBeVisible();
});

test("options: each Choose button and each whole row", async ({ page }) => {
  await visit(page, "/review/4471/options");
  const cases = [
    ["Transfer to Unit Alpha", "transfer"], ["Request testing", "done"], ["Keep and review later", "done"], ["Destroy", "destroy"],
  ];
  for (const [name, dest] of cases) {
    for (const button of [`Choose: ${name}`, name!]) {
      await page.goto("/review/4471/options");
      await page.getByRole("button", { name: button, exact: true }).click();
      await expect(page).toHaveURL(at(`/review/4471/${dest}`));
    }
  }
});

test("options: the main button follows the suggestion", async ({ page }) => {
  await visit(page, "/review/1029/options");
  await page.getByRole("button", { name: "Request testing", exact: true }).first().click();
  await expect(page).toHaveURL(at("/review/1029/done"));
  await page.goto("/review/5520/options");
  await page.getByRole("button", { name: "Keep and review later", exact: true }).first().click();
  await expect(page).toHaveURL(at("/review/5520/done"));
});

test("destroy: reason, hold timing, keyboard, links", async ({ page }) => {
  await page.clock.install();
  await visit(page, "/review/4471/destroy");
  await page.getByRole("link", { name: "Cancel" }).click();
  await expect(page).toHaveURL(at("/review/4471/options"));
  await page.goto("/review/4471/destroy");
  await page.getByRole("link", { name: "Transfer instead" }).click();
  await expect(page).toHaveURL(at("/review/4471/transfer"));
  await page.goto("/review/4471/destroy");

  const hold = page.getByRole("button", { name: /Press and hold to destroy/ });
  const reason = page.getByLabel("Reason for the record");
  await hold.click({ force: true });
  await expect(page.getByText("Choose a reason first")).toBeVisible();
  await page.clock.runFor(100);
  await expect(reason).toBeFocused();

  await reason.selectOption("Recalled by manufacturer");
  await hold.hover();
  await page.mouse.down();
  await page.clock.runFor(1900);
  await page.mouse.up();
  await page.clock.runFor(500);
  await expect(page).toHaveURL(at("/review/4471/destroy"));

  await hold.focus();
  await page.keyboard.down("Space");
  await page.clock.runFor(2050);
  await page.keyboard.up("Space");
  await expect(page).toHaveURL(at("/review/4471/done"));
  await expect(page.getByRole("heading", { name: "Destroyed" })).toBeVisible();

  // A destroy cannot be changed.
  await page.goto("/review/4471/options");
  await expect(page).toHaveURL(at("/review/4471/done"));
});

test("done: transfer instead, next lot row, next lot, finish", async ({ page }) => {
  await visit(page, "/review/4471/done", { "4471": { kind: "keep", at: 1 } });
  await page.getByRole("link", { name: "Transfer instead" }).click();
  await page.getByRole("button", { name: "Request transfer" }).click();
  await expect(page.getByRole("heading", { name: "Transfer requested" })).toBeVisible();
  await page.getByRole("link", { name: /^Next lot, 2210/ }).click();
  await expect(page).toHaveURL(at("/review/2210"));
  await page.goto("/review/4471/done");
  await page.getByRole("link", { name: "Next lot", exact: true }).click();
  await expect(page).toHaveURL(at("/review/2210"));

  await page.goto("/review/5520/options");
  await page.getByRole("button", { name: "Choose: Keep and review later" }).click();
  for (const id of ["2210", "1029"]) {
    await page.goto(`/review/${id}/options`);
    await page.getByRole("button", { name: "Choose: Request testing" }).click();
    await expect(page).toHaveURL(at(`/review/${id}/done`));
  }
  await page.getByRole("link", { name: "Finish review" }).click();
  await expect(page).toHaveURL(at("/review/complete"));
  await page.getByRole("link", { name: "Back to overview" }).click();
  await expect(page).toHaveURL(at("/"));
  await page.getByRole("link", { name: "See review summary" }).click();
  await expect(page).toHaveURL(at("/review/complete"));
});

test("tests and transfers: tabs, rows, main button", async ({ page }) => {
  for (const [path, tabs, ids, main, back] of [
    ["/tests", ["Late", "On track", "Passed", "All"], ["6610", "7783", "9014"], "Request testing", "Back to tests"],
    ["/transfers", ["Needs action", "In transit", "Waiting to ship", "Received", "All"], ["8812", "7120", "5102"], "New transfer", "Back to transfers"],
  ] as const) {
    await visit(page, path);
    for (const tab of tabs) {
      await page.getByRole("tab", { name: new RegExp(tab) }).click();
      // "All" lists 3 test rows, or 4 transfer rows including the declined one.
      await expect(page.getByRole("link", { name: /^Lot / })).toHaveCount(tab === "All" ? (path === "/tests" ? 3 : 4) : 1);
      await expect(page).toHaveURL(/\?tab=/);
    }
    for (const id of ids) {
      await page.goto(path);
      await page.getByRole("link", { name: new RegExp(`^Lot ${id}`) }).click();
      await expect(page).toHaveURL(at(`/review/${id}`));
      await page.getByRole("link", { name: back }).click();
      await expect(page).toHaveURL(at(path));
    }
    await page.getByRole("link", { name: main }).click();
    await expect(page).toHaveURL(at(`${path}/new`));
    await page.getByRole("link", { name: back }).click();
    await expect(page).toHaveURL(at(path));
  }
});

test("new transfer: choose a lot, then a unit", async ({ page }) => {
  await visit(page, "/transfers");
  await page.getByRole("link", { name: "New transfer" }).click();
  await expect(page.getByRole("heading", { name: "Choose a lot to transfer" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Transfer lot / })).toHaveCount(4);
  await page.getByRole("link", { name: "Transfer lot 4471, Antibiotic A" }).click();
  await expect(page).toHaveURL(at("/review/4471/transfer?from=transfers"));
  // Outside the review: no "Lot 1 of 4", and Transfers stays highlighted.
  await expect(page.getByText("Lot 1 of 4")).toHaveCount(0);
  await expect(page.getByText("New transfer", { exact: true })).toBeVisible();
  await expect(nav(page, "Transfers")).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Request transfer" }).click();
  await expect(page).toHaveURL(at("/review/4471/done?from=transfers"));
  await expect(page.getByRole("main")).not.toContainText("Review progress");
  await expect(page.getByRole("link", { name: "Next lot" })).toHaveCount(0);
  await expect(page.getByRole("main")).toContainText("Sent to Unit Alpha");
  await page.getByRole("link", { name: "Back to transfers" }).click();
  await expect(page).toHaveURL(at("/transfers"));
  await expect(page.getByRole("main")).toContainText("Waiting for Unit Alpha to accept");

  // Exit on the transfer screen also goes back to Transfers.
  await page.goto("/review/2210/transfer?from=transfers");
  await page.getByRole("link", { name: "Exit", exact: true }).click();
  await expect(page).toHaveURL(at("/transfers"));
});

test("request testing: only eligible lots can be picked", async ({ page }) => {
  await visit(page, "/tests");
  await page.getByRole("link", { name: "Request testing" }).click();
  await expect(page.getByRole("heading", { name: "Choose a lot to test" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Lot 5520" })).toContainText("Lot value 1,200 dollars, under 10,000");
  await expect(page.getByRole("button", { name: /lot 5520/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Request testing for lot 1029, Antibiotic A" }).click();
  await expect(page).toHaveURL(at("/review/1029/done?from=tests"));
  await expect(page.getByRole("heading", { name: "Testing requested" })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("Review progress");
  await expect(nav(page, "Tests waiting")).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Back to tests" }).click();
  await expect(page).toHaveURL(at("/tests"));
  await page.getByRole("tab", { name: /Requested/ }).click();
  await expect(page.getByRole("main")).toContainText("Lot 1029");
});

test("history: tabs and export", async ({ page }) => {
  await visit(page, "/history");
  const rows = page.getByRole("table").getByRole("row");
  for (const [tab, count] of [["Transfers", 2], ["Tests", 3], ["Destroyed", 1], ["All", 6]] as const) {
    await page.getByRole("tab", { name: new RegExp(tab) }).click();
    await expect(rows).toHaveCount(count + 1);
  }
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export record" }).click()]);
  expect(file.suggestedFilename()).toBe("cache-history.csv");
  const csv = await readFile(await file.path(), "utf8");
  expect(csv.split("\r\n")).toHaveLength(7);
});

test("tour: Back, Next, keyboard, skip, no reopen", async ({ page }) => {
  await page.goto("/");
  const welcome = page.getByRole("dialog", { name: "Welcome to Cache" });
  await expect(welcome).toBeVisible();
  await page.getByRole("button", { name: "Show me around" }).click();
  await expect(page.getByRole("dialog", { name: "Tour step 2 of 8" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("dialog", { name: "Tour step 3 of 8" })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("dialog", { name: "Tour step 2 of 8" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(at("/review"));
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(at("/"));
  // The checklist's Skip tour.
  await page.getByRole("complementary", { name: "Tour progress" }).getByRole("button", { name: "Skip tour" }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Tour progress" })).toBeHidden();
  await page.goto("/?tour=1");
  await expect(welcome).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(welcome).toBeHidden();
});

const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = "http://127.0.0.1:4773";
const data = "/dhis2/api/dataStore/tasks";
const out = __dirname + "/../captures";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROMIUM_PATH ||
      (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  });
  const errors = [];
  try {
    for (const width of [390, 768, 1440, 320]) {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 810 : 900 },
        isMobile: width <= 390,
        hasTouch: width <= 768,
      });
      p.setDefaultTimeout(3200);
      p.on("pageerror", (err) => errors.push(err.message));
      p.on("console", (m) => {
        if (
          m.type() === "error" &&
          !m.text().includes("Failed to load resource")
        )
          errors.push(m.text());
      });
      let deny = 0,
        bad = false,
        writes = 0,
        reads = 0;
      await p.route("**/*", (route) => {
        let r = route.request(),
          url = new URL(r.url());
        if (url.origin !== base) {
          errors.push("external traffic");
          return route.abort();
        }
        if (!url.pathname.startsWith(data)) return route.continue();
        if (r.headers()["authorization"])
          errors.push("client authorization header");
        const write = r.method() !== "GET";
        if (write) writes++;
        else reads++;
        if (deny)
          return route.fulfill({ status: deny, json: { status: "ERROR" } });
        if (bad)
          return route.fulfill({ status: 200, json: { status: "ERROR" } });
        return route.continue();
      });
      const button = (name) => p.getByRole("button", { name, exact: true }).last();
      const click = (name) => button(name).click();
      const seen = (s) => p.getByText(s, { exact: true }).first().waitFor();
      const screenshot = async (name) => {
        await p.evaluate(() => document.fonts.ready);
        assert.ok(
          await p.evaluate(() => document.fonts.check("700 20px Figtree")),
        );
        assert.ok(
          await p.evaluate(() =>
            [
              document.documentElement,
              ...document.querySelectorAll("dialog"),
            ].every((el) => el.scrollWidth <= el.clientWidth + 1),
          ),
        );
        await p.screenshot({ path: out + "/" + name + "-" + width + ".png" });
      };
      const title = "Prepare facility report";
      await p.goto(base);
      await seen(title);
      await screenshot("list");
      await click(title);
      await seen("Edit task");
      await screenshot("edit");
      await click("Cancel");
      await click("Next");
      await seen("Page 2 of 3");
      await click("Previous");
      await click("Filter and refresh tasks");
      await click("Completed");
      await seen("Review data entries");
      assert.equal(await p.locator(".task").count(), 1);
      await p.locator(".clear").click();
      const label = "Review schedule " + width;
      await click("Add task");
      await p.getByLabel("Title", { exact: true }).fill("   ");
      await click("Add task");
      await seen("Enter a title.");
      assert.equal(writes, 0);
      await p.getByLabel("Title", { exact: true }).fill(label);
      await p
        .getByLabel("Description", { exact: true })
        .fill("Check a new task.");
      deny = 403;
      await click("Add task");
      await seen("Your DHIS2 account cannot perform this action.");
      assert.equal(
        await p.getByLabel("Title", { exact: true }).inputValue(),
        label,
      );
      deny = 0;
      await click("Add task");
      await seen("Task added.");
      await seen(label);
      await click("Options for " + label);
      await click("Edit task");
      await p.getByLabel("Description", { exact: true }).fill("Edited.");
      await p.getByRole("radio", { name: "Completed", exact: true }).check();
      await click("Back");
      await click("Keep editing");
      assert.equal(
        await p.getByLabel("Description", { exact: true }).inputValue(),
        "Edited.",
      );
      bad = true;
      await click("Save changes");
      await seen("DHIS2 did not confirm this change.");
      bad = false;
      await click("Save changes");
      await seen("Changes saved.");
      await seen("Edited.");
      await p.reload();
      await seen(label);
      assert.ok(
        (
          await p.locator(".task").filter({ hasText: label }).innerText()
        ).includes("Completed"),
      );
      await click("Options for " + label);
      await click("Delete task");
      await click("Cancel");
      await seen(label);
      await click(label);
      await click("Task actions");
      await click("Delete task");
      await click("Delete task");
      await seen("Task deleted.");
      await seen(title);
      assert.equal(await p.getByText(label).count(), 0);
      deny = 401;
      await p.reload();
      await seen("Sign in to DHIS2, then try again.");
      deny = 0;
      await click("Try again");
      await seen(title);
      assert.equal(writes, 5);
      console.log("PASS", width, "reads", reads, "attempted writes", writes);
      await p.close();
    }
    assert.deepEqual(errors, []);
    console.log(
      "No uncaught errors, no third-party calls or embedded auth headers.",
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

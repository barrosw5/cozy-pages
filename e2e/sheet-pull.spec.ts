import type { CDPSession, Page } from "@playwright/test";
import { sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

/** A finger that touches a point and moves straight down, in small steps, as a real drag does. */
async function dragDown(
  cdp: CDPSession,
  x: number,
  y: number,
  distance: number,
) {
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y }],
  });
  const steps = 12;
  for (let i = 1; i <= steps; i += 1) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: y + (distance * i) / steps }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
}

/** The middle of the add sheet's form (the title field's label), far from the grabber. */
async function middleOfForm(page: Page) {
  const box = await sheet(page, t("Book.newTitle"))
    .getByText(t("Book.fields.title"), { exact: true })
    .boundingBox();
  return { x: box!.x + 40, y: box!.y + box!.height / 2 };
}

test.describe("pulling a sheet down with a finger", () => {
  test("pulls it down from the middle of the form, and the page does not reload", async ({
    page,
  }) => {
    await signIn(page);
    await page.evaluate(() => {
      (window as unknown as { stillHere: boolean }).stillHere = true;
    });
    await page.getByRole("button", { name: t("Library.addBook") }).click();
    const add = sheet(page, t("Book.newTitle"));
    await expect(add).toBeVisible();
    // Let it finish rising.
    await page.waitForTimeout(500);

    const cdp = await page.context().newCDPSession(page);
    const { x, y } = await middleOfForm(page);
    await dragDown(cdp, x, y, 300);
    await expect(add).toHaveCount(0);
    expect(
      await page.evaluate(
        () => (window as unknown as { stillHere?: boolean }).stillHere,
      ),
    ).toBe(true);
  });

  test("scrolls the form back up first when it is scrolled, and only then pulls", async ({
    page,
  }) => {
    await signIn(page);
    await page.getByRole("button", { name: t("Library.addBook") }).click();
    const add = sheet(page, t("Book.newTitle"));
    await expect(add).toBeVisible();
    await page.waitForTimeout(500);
    // The form is scrolled down a little (she was filling in the notes).
    const body = add.locator(".overflow-y-auto").first();
    await body.evaluate((element) => (element.scrollTop = 200));

    const cdp = await page.context().newCDPSession(page);
    const box = (await body.boundingBox())!;
    await dragDown(cdp, box.x + 40, box.y + 150, 120);
    await expect(add).toBeVisible();
  });

  test("a short pull lets the sheet settle back", async ({ page }) => {
    await signIn(page);
    await page.getByRole("button", { name: t("Library.addBook") }).click();
    const add = sheet(page, t("Book.newTitle"));
    await page.waitForTimeout(500);
    const cdp = await page.context().newCDPSession(page);
    const { x, y } = await middleOfForm(page);
    // Slow and short: it is not a flick.
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 6; i += 1) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + i * 5 }],
      });
      await page.waitForTimeout(40);
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(add).toBeVisible();
  });
});

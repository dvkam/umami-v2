import { type Shot, openState, screenshot, settle } from "../capture";
import { focusRing, pressedAt, tabTo } from "../keyboard";
import { colorsOf, contrast, resolvedColor } from "../layout";
import { expect, test } from "../test";

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

for (const theme of ["light", "dark"] as const) {
  test(`the account card's tile is one control that Tab reaches, ${theme}`, async ({
    page,
    galleryApp,
    gallerySize,
  }) => {
    test.skip(gallerySize.isPhone, "The card is the same component at every width.");
    const shot: Shot = { entry: "home/layout", state: "signed-in", theme, size: gallerySize };
    await openState(page, galleryApp, shot, ["Main account"]);
    const tile = page.locator("#account-tile");
    const selector = tile.getByRole("button", { name: "Account Selector", exact: true });
    const copy = tile.getByRole("button", { name: "Copy Address", exact: true });
    await expect(tile.getByRole("button")).toHaveCount(2);

    // A press anywhere on the tile is a press on the selector's button, but for the copy button.
    for (const x of [0.1, 0.5, 0.9]) {
      expect(await pressedAt(tile, x), `a press at ${x * 100}% of the tile`).toBe(
        "Account Selector"
      );
    }
    expect(await pressedAt(copy), "a press on the address").toBe("Copy Address");
    // The pointer over the name is over the button, whose title shows the whole name.
    const name = tile.getByTestId("account-name");
    expect(await pressedAt(name), "the pointer over the name").toBe("Account Selector");
    expect(
      await name.evaluate(element => {
        const box = element.getBoundingClientRect();
        return document
          .elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          ?.closest("button")
          ?.getAttribute("title");
      }),
      "the title the pointer gets over the name"
    ).toBe("Main account");

    await tabTo(page, selector);
    await settle(page);
    expect(await focusRing(selector), "the ring round the tile").toMatchObject({
      style: "solid",
      width: "2px",
    });
    await screenshot(page, { ...shot, state: "signed-in-account-tile-focused" });

    await page.keyboard.press("Enter");
    const list = page.getByRole("dialog");
    await expect(list, "Enter opens the account list").toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
    await expect(selector, "the focus comes back to the tile").toBeFocused();

    await page.keyboard.press("Space");
    await expect(list, "Space opens it too").toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();

    // A press and release on the tile's far side, away from the icon, opens it.
    const box = await tile.boundingBox();
    if (box === null) {
      throw new Error("The tile has a box");
    }
    await page.mouse.click(box.x + box.width * 0.15, box.y + box.height / 2);
    await expect(list, "a press on the tile opens the account list").toBeVisible();
  });

  test(`the error page's Report error is one link, ${theme}`, async ({
    page,
    galleryApp,
    gallerySize,
  }) => {
    for (const state of ["no-wallet", "with-wallet"]) {
      const shot: Shot = { entry: "errors/page", state, theme, size: gallerySize };
      await openState(page, galleryApp, shot, ["Report error"]);
      const report = page.getByRole("link", { name: "Report error", exact: true });
      await expect(report).toHaveCount(1);
      await expect(page.getByRole("button", { name: "Report error" })).toHaveCount(0);
      expect(
        await report.evaluate(
          link => link.closest("button") === null && link.querySelector("*") === null
        ),
        "a link with no control around or in it"
      ).toBe(true);
      await expect(report).toHaveAttribute("href", /^mailto:support@maroni\.wtf\?/);

      if (!gallerySize.isPhone) {
        await tabTo(page, report);
        await settle(page);
        await screenshot(page, { ...shot, state: `${state}-report-error-focused` });
        await page.keyboard.press("Tab");
        await expect(report, "one tab stop").not.toBeFocused();
        expect(
          await page.evaluate(() => document.activeElement?.textContent.trim() ?? ""),
          "the next stop is not Report error again"
        ).not.toBe("Report error");
      }
    }
  });

  test(`the selected address has no copy button that does nothing, ${theme}`, async ({
    page,
    galleryApp,
    gallerySize,
  }) => {
    const shot: Shot = { entry: "send/tez-form", state: "to-savings", theme, size: gallerySize };
    await openState(page, galleryApp, shot, ["Amount", "Savings"]);
    const selected = page.getByRole("group", { name: "To", exact: true });
    await expect(selected).toBeVisible();
    // The address shows, as text; the field's one control is its clear button.
    await expect(selected.getByRole("button")).toHaveCount(1);
    await expect(selected.getByRole("button", { name: "Copy Address" })).toHaveCount(0);
    await expect(selected.getByTestId("copy-button")).toHaveCount(0);
    await expect(selected.getByText(/^tz1/)).toBeVisible();

    if (!gallerySize.isPhone) {
      const clear = selected.getByRole("button", { name: "Clear address", exact: true });
      // The stop before the field's is outside it; the next is its clear button.
      await tabTo(page, clear);
      await page.keyboard.press("Shift+Tab");
      expect(
        await selected.evaluate(group => group.contains(document.activeElement)),
        "Shift+Tab leaves the field from its clear button"
      ).toBe(false);
      await page.keyboard.press("Tab");
      await expect(clear).toBeFocused();
      await settle(page);
      await screenshot(page, { ...shot, state: "to-savings-clear-focused" });
    }
  });

  test(`a domain the verify service cannot vouch for is shown as a caution, ${theme}`, async ({
    page,
    galleryApp,
    gallerySize,
  }) => {
    for (const [state, text] of [
      ["unknown-domain", "This domain is unknown. Cannot verify it."],
      ["invalid-domain", "This domain is invalid."],
    ] as const) {
      const shot: Shot = {
        entry: "wallet-connect/session-proposal",
        state,
        theme,
        size: gallerySize,
      };
      await openState(page, galleryApp, shot, [text]);
      const box = page.getByText(text, { exact: true }).locator("xpath=..");
      await box.scrollIntoViewIfNeeded();
      await settle(page);
      await screenshot(page, { ...shot, state: `${state}-verify-box` });

      const warning = await resolvedColor(page, "var(--maroni-color-warning)");
      expect(
        await box.evaluate(element => getComputedStyle(element).borderTopColor),
        "the box's border"
      ).toBe(warning);
      const icon = box.locator("svg");
      expect(
        await icon.evaluate(element => getComputedStyle(element).color),
        "the box's icon"
      ).toBe(warning);

      const border = await colorsOf(box, "border-top-color");
      expect(contrast(border.color, border.background), "the border").toBeGreaterThanOrEqual(
        AA_NON_TEXT
      );
      const iconColours = await colorsOf(icon);
      expect(
        contrast(iconColours.color, iconColours.background),
        "the icon"
      ).toBeGreaterThanOrEqual(AA_NON_TEXT);
      const words = await colorsOf(page.getByText(text, { exact: true }));
      expect(contrast(words.color, words.background), "the text").toBeGreaterThanOrEqual(AA_TEXT);
    }
  });
}

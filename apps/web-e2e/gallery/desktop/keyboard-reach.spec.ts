import { type Shot, openState, screenshot, settle } from "../capture";
import { answerNoHistory, focusRing, pressedAt, tabTo } from "../keyboard";
import { expect, test } from "../test";

const WHITE_RING = { style: "solid", width: "2px", color: "rgb(255, 255, 255)" };

test("an account's row is one control that Tab reaches, with the NFT links of its own after it", async ({
  page,
  network,
  galleryApp,
  gallerySize,
}) => {
  answerNoHistory(network);
  const shot: Shot = {
    entry: "home/accounts",
    state: "with-nfts",
    theme: "desktop",
    size: gallerySize,
  };
  await openState(page, galleryApp, shot, ["Main account", "Savings"]);
  const row = page.getByTestId("account-tile-container").first();
  const open = row.getByRole("button", { name: "Main account", exact: true });
  const links = row.getByTestId("nft-link");
  await expect(links).toHaveCount(6);

  // A press anywhere on the row is a press on its button, but for the NFT links above it.
  for (const [x, y] of [
    [0.1, 0.2],
    [0.5, 0.2],
    [0.95, 0.2],
    [0.9, 0.85],
  ] as const) {
    expect(await pressedAt(row, x, y), `a press at ${x * 100}%, ${y * 100}% of the row`).toBe(
      "Main account"
    );
  }
  expect(
    await links.first().evaluate(link => {
      const box = link.getBoundingClientRect();
      return (
        document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest("a") ===
        link
      );
    }),
    "a press on an NFT reaches its link"
  ).toBe(true);

  await tabTo(page, open);
  await settle(page);
  expect(await focusRing(open), "the ring round the row").toEqual(WHITE_RING);
  await screenshot(page, { ...shot, state: "with-nfts-row-focused" });
  await page.keyboard.press("Tab");
  await expect(links.first(), "the NFT links come after the row's button").toBeFocused();

  await open.focus();
  await page.keyboard.press("Enter");
  const card = page.getByTestId(/^account-card-tz1/);
  await expect(card, "Enter opens the account's drawer").toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await expect(open, "the focus comes back to the row").toBeFocused();

  await page.keyboard.press("Space");
  await expect(card, "Space opens it too").toBeVisible();
});

test("the side menu's collapse button says what it does and keeps the focus", async ({
  page,
  network,
  galleryApp,
  gallerySize,
}) => {
  answerNoHistory(network);
  const shot: Shot = {
    entry: "home/accounts",
    state: "two-accounts",
    theme: "desktop",
    size: gallerySize,
  };
  await openState(page, galleryApp, shot, ["Main account"]);
  const collapse = page.getByRole("button", { name: "Collapse side menu", exact: true });
  await expect(collapse).toHaveAttribute("aria-expanded", "true");
  await expect(collapse).toHaveAttribute(
    "aria-controls",
    (await page.getByTestId("side-navbar").getAttribute("id")) ?? "no id"
  );

  await tabTo(page, collapse);
  await settle(page);
  expect(await focusRing(collapse), "its focus ring").not.toBeNull();
  await screenshot(page, { ...shot, state: "two-accounts-collapse-focused" });

  await page.keyboard.press("Enter");
  await expect(page.getByTestId("side-navbar-collapsed")).toBeVisible();
  const expand = page.getByRole("button", { name: "Expand side menu", exact: true });
  await expect(expand).toHaveAttribute("aria-expanded", "false");
  await expect(expand, "the focus stays on the button").toBeFocused();

  await page.keyboard.press("Space");
  await expect(page.getByTestId("side-navbar")).toBeVisible();
  await expect(collapse, "and stays on it again").toBeFocused();
});

test("each settings card is a button that opens its drawer or dialog and gets the focus back", async ({
  page,
  network,
  galleryApp,
  gallerySize,
}) => {
  answerNoHistory(network);
  const shot: Shot = {
    entry: "settings/view",
    state: "default",
    theme: "desktop",
    size: gallerySize,
  };
  await openState(page, galleryApp, shot, ["Reduce motion"]);

  for (const name of [
    "Network Settings",
    "Error Logs",
    "Download backup file",
    "dApps",
    "Off-board Wallet",
    "Change Password",
  ]) {
    // The card's title is its button; the Security section has a button of the same name.
    const open = page
      .getByRole("heading", { name, exact: true })
      .getByRole("button", { name, exact: true });
    const card = open.locator(
      "xpath=ancestor::*[contains(concat(' ', @class), ' maroni_card_')][1]"
    );
    await open.scrollIntoViewIfNeeded();
    for (const x of [0.05, 0.5, 0.97]) {
      expect(await pressedAt(card, x), `a press at ${x * 100}% of the ${name} card`).toBe(name);
    }

    await tabTo(page, open);
    await settle(page);
    expect(await focusRing(open), `the ring round the ${name} card`).toEqual(WHITE_RING);
    if (name === "Network Settings") {
      await screenshot(page, { ...shot, state: "default-card-focused" });
    }
    await page.keyboard.press(name === "dApps" ? "Space" : "Enter");
    const opened = page.getByRole("dialog");
    await expect(opened, `${name} opens`).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(opened).toBeHidden();
    await expect(open, `the focus comes back to ${name}`).toBeFocused();
  }
});

test("the derivation path picker is a menu button the keyboard opens, moves through and closes", async ({
  page,
  galleryApp,
  gallerySize,
}) => {
  const shot: Shot = {
    entry: "onboarding/steps",
    state: "derivation-path",
    theme: "desktop",
    size: gallerySize,
  };
  await openState(page, galleryApp, shot, ["Derivation Path", "Continue"]);
  const picker = page.getByRole("button", { name: /^Derivation Path: / });
  await expect(picker).toHaveAccessibleName("Derivation Path: Default - m/44'/1729'/?'/0'");
  await expect(picker).toHaveAttribute("aria-haspopup", "menu");
  await expect(picker).toHaveAttribute("aria-expanded", "false");

  await tabTo(page, picker);
  await settle(page);
  await screenshot(page, { ...shot, state: "derivation-path-picker-focused" });

  await page.keyboard.press("ArrowDown");
  const menu = page.getByRole("menu");
  await expect(menu, "the down arrow opens the list").toBeVisible();
  await expect(picker).toHaveAttribute("aria-expanded", "true");
  const options = menu.getByRole("menuitemradio");
  await expect(options).toHaveCount(4);
  await expect(options.first()).toHaveAttribute("aria-checked", "true");
  await expect(options.first(), "the first option has the focus").toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(2)).toBeFocused();
  await settle(page);
  await screenshot(page, { ...shot, state: "derivation-path-picker-open" });
  // The list is on top: a press on an option reaches it.
  expect(
    await options.nth(2).evaluate(option => {
      const box = option.getBoundingClientRect();
      return (
        document
          .elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          ?.closest('[role="menuitemradio"]') === option
      );
    }),
    "the open list is above the dialog"
  ).toBe(true);

  const chosen = (await options.nth(2).textContent()) ?? "";
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(picker, "the focus comes back to the field").toBeFocused();
  await expect(picker).toHaveAccessibleName(`Derivation Path: ${chosen}`);

  await page.keyboard.press("Space");
  await expect(menu, "Space opens it").toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu, "Escape closes it").toBeHidden();
  await expect(picker, "and gives the focus back").toBeFocused();
  await expect(
    page.getByText("Derivation Path", { exact: true }),
    "the dialog stays"
  ).toBeVisible();
  await expect(picker).toHaveAccessibleName(`Derivation Path: ${chosen}`);

  await page.keyboard.press("Enter");
  await expect(menu, "Enter opens it").toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

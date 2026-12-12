import { type Locator, type Page } from "@playwright/test";

import { expect } from "./test";
import { MAINNET_TZKT_HOST } from "../src/mainnet";
import { type NetworkGuard, json } from "../src/network";

/** Presses Tab until `control` has the focus, at most `stops` times, and checks that it has. */
export const tabTo = async (page: Page, control: Locator, stops = 60) => {
  for (let stop = 0; stop < stops; stop++) {
    if (await control.evaluate(element => element === document.activeElement)) {
      break;
    }
    await page.keyboard.press("Tab");
  }
  await expect(control, "Tab reaches it").toBeFocused();
};

/**
 * The focus ring a control shows with the keyboard's focus: its own outline, or that of its
 * pseudo-element where the control is stretched over a tile, as the tiles' styles draw it.
 */
export const focusRing = async (control: Locator) =>
  control.evaluate(element => {
    for (const style of [getComputedStyle(element), getComputedStyle(element, "::after")]) {
      if (style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0) {
        return { style: style.outlineStyle, width: style.outlineWidth, color: style.outlineColor };
      }
    }
    return null;
  });

/**
 * The control a press on the given point of `area` reaches: the name of the nearest button or
 * link under it, or null. The point is a fraction of the area's width and height.
 */
export const pressedAt = async (area: Locator, x = 0.5, y = 0.5) =>
  area.evaluate(
    (element, [fx, fy]) => {
      const box = element.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width * fx, box.y + box.height * fy);
      const control = hit?.closest("button, a[href]");
      if (control === null || control === undefined) {
        return null;
      }
      return control.getAttribute("aria-label") ?? control.textContent.trim();
    },
    [x, y] as const
  );

/**
 * Answers the account history the desktop app fetches ahead when the focus passes the side menu's
 * Operations item or an account's row, with none.
 */
export const answerNoHistory = (network: NetworkGuard) =>
  network.answer(MAINNET_TZKT_HOST, url =>
    url.pathname.startsWith("/v1/operations/") || url.pathname === "/v1/tokens/transfers"
      ? json("gallery: no history", [])
      : undefined
  );

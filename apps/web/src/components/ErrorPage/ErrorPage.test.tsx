import "@testing-library/jest-dom/vitest";

import { mockMnemonicAccount, mockSocialAccount } from "@maroni/core";
import { type MaroniStore, addTestAccount, makeStore } from "@maroni/state";

import { ErrorPage } from "./ErrorPage";
import { act, render, screen, userEvent, within } from "../../testUtils";

let store: MaroniStore;

beforeEach(() => {
  store = makeStore();
});

describe("ErrorPage", () => {
  describe("for logged out user", () => {
    it("renders the error message and buttons", () => {
      render(<ErrorPage />, { store });

      expect(screen.getByText("Oops! Something went wrong!")).toBeVisible();
      expect(
        screen.getByText("Please refresh the page or use one of the following options:")
      ).toBeVisible();

      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Report error" })).toBeVisible();
    });

    it("renders the feedback email link correctly", () => {
      render(<ErrorPage />, { store });

      const emailLink = screen.getByRole("link", { name: "Report error" });
      expect(emailLink).toHaveAttribute(
        "href",
        expect.stringContaining("mailto:support@maroni.wtf?subject=Maroni feedback&body=")
      );
    });

    it("offers Report error as one control, a link with no button around it, reached once by Tab", async () => {
      const user = userEvent.setup();
      render(<ErrorPage />, { store });

      const emailLink = screen.getByRole("link", { name: "Report error" });
      expect(emailLink.closest("button")).toBeNull();
      expect(emailLink.querySelector("a, button")).toBeNull();

      const controls = [...document.querySelectorAll("a[href], button")];
      expect(controls.filter(control => control.textContent === "Report error")).toEqual([
        emailLink,
      ]);
      await act(() => user.tab());
      expect(emailLink).toHaveFocus();
    });
  });

  describe("for unverified user", () => {
    beforeEach(() => {
      addTestAccount(store, mockMnemonicAccount(0, { isVerified: false }));
    });

    it("renders the error message and buttons", () => {
      render(<ErrorPage />, { store });

      expect(screen.getByText("Oops! Something went wrong!")).toBeVisible();
      expect(
        screen.getByText("Please refresh the page or use one of the following options:")
      ).toBeVisible();

      const actionButtons = screen.getAllByRole("button");
      expect(actionButtons.map(button => button.textContent)).toEqual(["Log out"]);
      actionButtons.forEach(button => expect(button).toBeVisible());
      expect(screen.getByRole("link", { name: "Report error" })).toBeVisible();
    });

    it("opens LogoutModal when 'Logout' button is clicked", async () => {
      const user = userEvent.setup();
      render(<ErrorPage />, { store });

      const offboardButton = screen.getByRole("button", { name: "Log out" });
      await act(() => user.click(offboardButton));

      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByRole("heading", { name: "Log out" })).toBeVisible();
      expect(within(dialog).getByRole("button", { name: "Log out" })).toBeEnabled();
    });

    it("renders the feedback email link correctly", () => {
      render(<ErrorPage />, { store });

      const emailLink = screen.getByRole("link", { name: "Report error" });
      expect(emailLink).toHaveAttribute(
        "href",
        expect.stringContaining("mailto:support@maroni.wtf?subject=Maroni feedback&body=")
      );
    });
  });

  describe("for logged in user", () => {
    beforeEach(() => {
      addTestAccount(store, mockMnemonicAccount(0, { isVerified: false }));
      addTestAccount(store, mockSocialAccount(1));
    });

    it("renders the error message and buttons", () => {
      render(<ErrorPage />, { store });

      expect(screen.getByText("Oops! Something went wrong!")).toBeVisible();
      expect(
        screen.getByText("Please refresh the page or use one of the following options:")
      ).toBeVisible();

      const actionButtons = screen.getAllByRole("button");
      expect(actionButtons.map(button => button.textContent)).toEqual(["Save backup", "Log out"]);
      actionButtons.forEach(button => expect(button).toBeVisible());
    });

    it("has Save backup, Report error and Log out in this order as its tab stops", async () => {
      const user = userEvent.setup();
      render(<ErrorPage />, { store });

      await act(() => user.tab());
      expect(screen.getByRole("button", { name: "Save backup" })).toHaveFocus();
      await act(() => user.tab());
      expect(screen.getByRole("link", { name: "Report error" })).toHaveFocus();
      await act(() => user.tab());
      expect(screen.getByRole("button", { name: "Log out" })).toHaveFocus();
    });

    it("calls saveBackup function when 'Save Backup' button is clicked", async () => {
      const user = userEvent.setup();
      render(<ErrorPage />, { store });

      const saveBackupButton = screen.getByRole("button", { name: "Save backup" });
      await act(() => user.click(saveBackupButton));
    });

    it("opens LogoutModal when 'Logout' button is clicked", async () => {
      const user = userEvent.setup();
      render(<ErrorPage />, { store });

      const offboardButton = screen.getByRole("button", { name: "Log out" });
      await act(() => user.click(offboardButton));

      const dialog = await screen.findByRole("dialog");
      expect(within(dialog).getByRole("heading", { name: "Log out" })).toBeVisible();
      expect(within(dialog).getByRole("button", { name: "Log out" })).toBeEnabled();
    });

    it("renders the feedback email link correctly", () => {
      render(<ErrorPage />, { store });

      const emailLink = screen.getByRole("link", { name: "Report error" });
      expect(emailLink).toHaveAttribute(
        "href",
        expect.stringContaining("mailto:support@maroni.wtf?subject=Maroni feedback&body=")
      );
    });
  });
});

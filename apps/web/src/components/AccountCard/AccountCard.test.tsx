import { type QueryClient } from "@tanstack/react-query";
import { mockImplicitAccount, rawAccountFixture } from "@maroni/core";
import {
  type MaroniStore,
  accountsActions,
  addTestAccount,
  makeQueryClient,
  makeStore,
  setAccountStatesData,
} from "@maroni/state";
import { MAINNET } from "@maroni/tezos";

import { AccountCard } from "./AccountCard";
import {
  act,
  dynamicModalContextMock,
  render,
  screen,
  userEvent,
  waitFor,
  within,
} from "../../testUtils";

// jsdom takes seconds over the first key press on the card, while it works out its styles.
vi.setConfig({ testTimeout: 20000 });

let store: MaroniStore;
let queryClient: QueryClient;
const account = mockImplicitAccount(0);

beforeEach(() => {
  store = makeStore();
  queryClient = makeQueryClient();
  addTestAccount(store, account);
  store.dispatch(accountsActions.setCurrent(account.address.pkh));
});

describe("<AccountCard />", () => {
  it("renders account card without balance details", () => {
    render(<AccountCard />, { store, queryClient });

    expect(screen.getByTestId("account-tile")).toBeVisible();
    expect(screen.getByTestId("account-balance")).toBeVisible();
    expect(screen.queryByTestId("balance-details")).not.toBeInTheDocument();
    expect(screen.getByTestId("account-buttons")).toBeVisible();
  });
  it("renders account card with balance details", () => {
    setAccountStatesData(queryClient, MAINNET, [
      rawAccountFixture({
        address: account.address.pkh,
      }),
    ]);
    render(<AccountCard />, { store, queryClient });

    expect(screen.getByTestId("account-tile")).toBeVisible();
    expect(screen.getByTestId("account-balance")).toBeVisible();
    expect(screen.getByTestId("balance-details")).toBeVisible();
    expect(screen.getByTestId("account-buttons")).toBeVisible();
  });

  describe("account tile", () => {
    const selector = () => screen.getByRole("button", { name: "Account Selector" });

    // The account list shows the wallet's default account first.
    beforeEach(() => {
      store.dispatch(accountsActions.setDefaultAccount());
    });

    // Tab itself is checked in the screen gallery (gallery/web/keyboard-reach.spec.ts in
    // apps/web-e2e).
    it("has the address's copy button and the account selector's button as its tab stops", () => {
      render(<AccountCard />, { store, queryClient });

      const tile = screen.getByTestId("account-tile");
      const stops = [...tile.querySelectorAll("a[href], button, input")];
      expect(stops.map(stop => stop.getAttribute("aria-label"))).toEqual([
        "Copy Address",
        "Account Selector",
      ]);
      stops.forEach(stop => {
        expect(stop).toBeEnabled();
        expect(stop).not.toHaveAttribute("tabindex", "-1");
      });
      expect(stops[1]).toBe(selector());
    });

    it("shows the account's whole name on hover over the selector's button, which covers it", () => {
      render(<AccountCard />, { store, queryClient });

      expect(selector()).toHaveAttribute("title", account.label);
      expect(selector()).toHaveAccessibleName("Account Selector");
    });

    it.each(["{Enter}", " "])("opens the account list with %s", async key => {
      const user = userEvent.setup();
      render(<AccountCard />, { store, queryClient });

      selector().focus();
      await act(() => user.keyboard(key));

      expect(dynamicModalContextMock.openWith).toHaveBeenCalledTimes(1);
      expect(await screen.findByRole("dialog")).toBeVisible();
    });

    it("copies the address without opening the account list", async () => {
      const user = userEvent.setup();
      vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
      render(<AccountCard />, { store, queryClient });

      await act(() =>
        user.click(
          within(screen.getByTestId("account-tile")).getByRole("button", { name: "Copy Address" })
        )
      );

      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(account.address.pkh);
      expect(dynamicModalContextMock.openWith).not.toHaveBeenCalled();
    });

    it("gets the focus back when the account list closes", async () => {
      const user = userEvent.setup();
      render(<AccountCard />, { store, queryClient });

      selector().focus();
      await act(() => user.keyboard("{Enter}"));
      await screen.findByRole("dialog");
      await act(() => user.keyboard("{Escape}"));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      await waitFor(() => expect(selector()).toHaveFocus());
    });
  });
});

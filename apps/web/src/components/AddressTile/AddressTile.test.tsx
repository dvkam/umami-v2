import { type QueryClient } from "@tanstack/react-query";
import { mockMnemonicAccount, rawAccountFixture } from "@maroni/core";
import {
  type MaroniStore,
  addTestAccount,
  makeQueryClient,
  makeStore,
  setAccountStatesData,
} from "@maroni/state";
import { MAINNET, formatPkh } from "@maroni/tezos";

import { AddressTile } from "./AddressTile";
import { render, screen } from "../../testUtils";

let store: MaroniStore;
let queryClient: QueryClient;

beforeEach(() => {
  store = makeStore();
  queryClient = makeQueryClient();
});

describe("<AddressTileIcon />", () => {
  it("displays label", () => {
    const account = mockMnemonicAccount(0);
    addTestAccount(store, account);

    render(<AddressTile address={account.address} />, { store, queryClient });

    expect(screen.getByText("Account")).toBeVisible();
  });

  describe("address", () => {
    it("is formatted when known", () => {
      const account = mockMnemonicAccount(0);
      addTestAccount(store, account);

      render(<AddressTile address={account.address} />, { store, queryClient });

      expect(screen.getByText(formatPkh(account.address.pkh))).toBeVisible();
    });

    it("is not formatted when unknown", () => {
      const account = mockMnemonicAccount(0);

      render(<AddressTile address={account.address} />, { store, queryClient });

      expect(screen.getByText(account.address.pkh)).toBeVisible();
    });

    it.each(["sm", "xs"] as const)("is a copy button by default, size %s", size => {
      const account = mockMnemonicAccount(0);
      addTestAccount(store, account);

      render(<AddressTile address={account.address} size={size} />, { store, queryClient });

      expect(screen.getByRole("button", { name: "Copy Address" })).toHaveTextContent(
        formatPkh(account.address.pkh)
      );
    });

    it("is text, neither a button nor a tab stop, when the tile asks for it", () => {
      const account = mockMnemonicAccount(0);
      addTestAccount(store, account);

      render(<AddressTile address={account.address} isAddressText size="xs" />, {
        store,
        queryClient,
      });

      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      const text = screen.getByText(formatPkh(account.address.pkh));
      expect(text).toBeVisible();
      expect(text.closest("[tabindex], button")).toBeNull();
    });
  });

  describe("balance", () => {
    it("is hidden when empty", () => {
      const account = mockMnemonicAccount(0);

      render(<AddressTile address={account.address} />, { store, queryClient });

      expect(screen.queryByTestId("pretty-number")).not.toBeInTheDocument();
    });

    it('is hidden when "hideBalance" is true', () => {
      const account = mockMnemonicAccount(0);
      addTestAccount(store, account);
      setAccountStatesData(queryClient, MAINNET, [
        rawAccountFixture({ address: mockMnemonicAccount(0).address.pkh, balance: 5000000 }),
      ]);

      render(<AddressTile address={account.address} />, { store, queryClient });

      expect(screen.queryByTestId("pretty-number")).not.toBeInTheDocument();
    });
  });
});

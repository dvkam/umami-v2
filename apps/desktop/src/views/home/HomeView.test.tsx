import { mockImplicitAccount, mockMnemonicAccount } from "@maroni/core";
import { addTestAccounts, makeStore } from "@maroni/state";
import { getCombinedOperations, getRelatedTokenTransfers } from "@maroni/tzkt";

import { HomeView } from "./HomeView";
import { act, fireEvent, render, screen, userEvent, waitFor } from "../../mocks/testUtils";

vi.mock("@maroni/tzkt", async () => ({
  ...(await vi.importActual<Record<string, unknown>>("@maroni/tzkt")),
  getCombinedOperations: vi.fn(),
  getRelatedTokenTransfers: vi.fn(),
}));

describe("<HomeView />", () => {
  test("Clicking an account tile displays Account card drawer and marks account as selected", async () => {
    const store = makeStore();
    addTestAccounts(store, [
      mockMnemonicAccount(0),
      mockMnemonicAccount(1),
      mockMnemonicAccount(2),
    ]);
    vi.mocked(getCombinedOperations).mockResolvedValue([]);
    vi.mocked(getRelatedTokenTransfers).mockResolvedValue([]);

    render(<HomeView />, { store });

    fireEvent.click(screen.getByRole("button", { name: mockMnemonicAccount(1).label }));

    await screen.findByTestId("account-card-" + mockImplicitAccount(1).address.pkh);
    await screen.findByTestId("account-tile-" + mockImplicitAccount(1).address.pkh + "-selected");
  });

  test("an account opened with Enter gets the focus back when its drawer closes", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    addTestAccounts(store, [mockMnemonicAccount(0), mockMnemonicAccount(1)]);
    vi.mocked(getCombinedOperations).mockResolvedValue([]);
    vi.mocked(getRelatedTokenTransfers).mockResolvedValue([]);
    render(<HomeView />, { store });

    const open = screen.getByRole("button", { name: mockMnemonicAccount(1).label });
    open.focus();
    await act(() => user.keyboard("{Enter}"));
    await screen.findByTestId("account-card-" + mockImplicitAccount(1).address.pkh);

    await act(() => user.keyboard("{Escape}"));

    await waitFor(() =>
      expect(
        screen.queryByTestId("account-card-" + mockImplicitAccount(1).address.pkh)
      ).not.toBeInTheDocument()
    );
    await waitFor(() => expect(open).toHaveFocus());
  });
});

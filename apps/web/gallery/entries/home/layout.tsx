import { accountsActions } from "@maroni/state";

import { Layout } from "../../../src/Layout";
import { type GalleryFixture, defineEntry } from "../../entry";
import { addFixtureMainAccount } from "../../fixtures";

// The signed-in layout of the fixture wallet's first account, which polls the network for its
// balance as the app does: the header, the account card, the tab bar (at the bottom of a phone)
// and the footer, around an empty main area. The warnings the layout opens on a first visit have
// been read, so they stay closed. The account is the wallet's default one, as the first account
// of a wallet is, which the account list that the account card opens shows first.
const setup = async (fixture: GalleryFixture) => {
  await addFixtureMainAccount(fixture);
  fixture.store.dispatch(accountsActions.setDefaultAccount());
  for (const key of ["isSocialLoginWarningShown", "isExtensionsWarningShown"] as const) {
    fixture.store.dispatch(accountsActions.setAlerts({ key, value: true }));
  }
};

export default defineEntry({
  opens: "page",
  cataloged: false,
  states: {
    "signed-in": {
      texts: ["Main account", "Tokens", "Activity"],
      setup,
      render: () => <Layout />,
    },
  },
});

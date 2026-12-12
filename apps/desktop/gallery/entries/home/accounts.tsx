import { mockNFTToken } from "@maroni/core";
import { mergeTokensData, setTokenBalancesData } from "@maroni/state";
import { MAINNET } from "@maroni/tezos";

import { HomeView } from "../../../src/views/home/HomeView";
import { type GalleryFixture, defineEntry } from "../../entry";
import { addFixtureWallet } from "../../fixtures";

// The main account holds eight NFTs, as the token balance polling leaves them in the query cache:
// its row shows six of them and a link to the rest.
const withNfts = async (fixture: GalleryFixture) => {
  const { main } = await addFixtureWallet(fixture);
  const balances = Array.from({ length: 8 }, (_, index) => {
    const balance = mockNFTToken(index % 4, main.address.pkh, { id: index + 1 });
    balance.token = {
      ...balance.token,
      id: index + 1,
      tokenId: String(index),
      metadata: { ...balance.token.metadata, name: `Gallery NFT #${index}` },
    };
    balance.lastLevel = 5_000_000 - index;
    return balance;
  });
  setTokenBalancesData(fixture.queryClient, MAINNET, balances);
  mergeTokensData(
    fixture.queryClient,
    MAINNET,
    balances.map(balance => balance.token)
  );
};

// The accounts page of the fixture wallet: two accounts, neither with a baker, with no NFT or
// with NFTs in the main account's row. The account drawer, its NFTs tab with the empty state and
// its Earn tab are opened by gallery/desktop/buttons.spec.ts in apps/web-e2e.
export default defineEntry({
  opens: "page",
  path: "/home",
  cataloged: false,
  states: {
    "two-accounts": {
      texts: ["Accounts", "Main account", "Savings"],
      setup: addFixtureWallet,
      render: () => <HomeView />,
    },
    "with-nfts": {
      texts: ["Accounts", "Main account", "Savings"],
      setup: withNfts,
      render: () => <HomeView />,
    },
  },
});

import { Card, IconButton } from "@maroni/components/ui";
import { useDynamicModalContext } from "@maroni/components";
import { useCurrentAccount } from "@maroni/state";

import { AccountBalance } from "./AccountBalance";
import { AccountBalanceDetails } from "./AccountBalanceDetails";
import { AccountButtons } from "./AccountButtons"; // Import AccountButtons component
import { SelectorIcon } from "../../assets/icons";
import { useColor } from "../../styles/useColor";
import { AccountSelectorModal } from "../AccountSelectorModal";
import { AccountTile } from "../AccountTile";
import tileStyles from "../AccountTile/AccountTile.module.css";
import { CopyAddressButton } from "../CopyAddressButton";

export const AccountCard = () => {
  const color = useColor();
  const currentAccount = useCurrentAccount()!;
  const { openWith } = useDynamicModalContext();

  return (
    <Card
      gap={{
        base: "16px",
        md: "20px",
      }}
      width="100%"
      maxWidth="100%"
      minWidth={0}
      padding="8px 8px 20px 8px"
      borderRadius="40px"
    >
      {/* The account selector's button, the icon at the end, stretches over the whole tile, so
          a press anywhere on it opens the account list, and Tab reaches it; the address's copy
          button sits above it. */}
      <AccountTile
        className={`${tileStyles["row"]} ${tileStyles["stretched"]}`}
        background={color("100")}
        account={currentAccount}
        id="account-tile"
        details=<CopyAddressButton
          className={tileStyles["above"]}
          address={currentAccount.address.pkh}
        />
      >
        <IconButton
          className={tileStyles["open"]}
          alignSelf="center"
          width="fit-content"
          marginLeft="auto"
          aria-label="Account Selector"
          icon=<SelectorIcon color={color("400")} />
          onClick={() =>
            openWith(<AccountSelectorModal />, { canBeOverridden: true, closeOnOverlayClick: true })
          }
          size="xs"
          // It covers the tile's name, so it shows the whole name on hover, as the name did.
          title={currentAccount.label}
          variant="empty"
        />
      </AccountTile>
      <AccountBalance />
      <AccountBalanceDetails />
      <AccountButtons />
    </Card>
  );
};

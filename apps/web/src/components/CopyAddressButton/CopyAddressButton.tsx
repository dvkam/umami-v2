import { Button, type ButtonProps, Text } from "@maroni/components/ui";
import { type RawPkh, formatPkh } from "@maroni/tezos";
import { memo } from "react";

import { FileCopyIcon } from "../../assets/icons";
import { useColor } from "../../styles/useColor";
import { CopyButton } from "../CopyButton/CopyButton";

export const CopyAddressButton = memo(
  ({
    address,
    fontSize = "14px",
    isLong = false,
    isCopyDisabled = false,
    isStatic = false,
    ...props
  }: {
    address: RawPkh;
    isLong?: boolean | undefined;
    isCopyDisabled?: boolean | undefined;
    /**
     * The address only, shown as the button shows it but not a control: for an address inside
     * another control, where a button that copies nothing would be a stop for Tab and a button
     * for a screen reader that does nothing.
     */
    isStatic?: boolean | undefined;
  } & ButtonProps) => {
    const color = useColor();

    // A whole address is read before it is signed, so where it does not fit on one line it
    // breaks onto the next rather than running past its box.
    const look = {
      left: "-8px",
      maxWidth: "calc(100% + 8px)",
      height: "auto",
      padding: "4px 8px",
      fontSize,
      textAlign: "left",
      whiteSpace: "normal",
    } as const;
    const text = (
      <Text minWidth={0} color={color("700")} fontSize="inherit" overflowWrap="anywhere">
        {isLong ? address : formatPkh(address)}
      </Text>
    );

    if (isStatic) {
      return (
        <Button
          as="span"
          {...look}
          gap="4px"
          display="flex"
          width="fit-content"
          fontWeight="400"
          variant="ghost"
          {...props}
        >
          {text}
        </Button>
      );
    }

    return (
      <CopyButton
        {...look}
        aria-label="Copy Address"
        isCopyDisabled={isCopyDisabled}
        variant="ghost"
        {...props}
        value={address}
      >
        {text}
        {isCopyDisabled || <FileCopyIcon color={color("400")} />}
      </CopyButton>
    );
  }
);

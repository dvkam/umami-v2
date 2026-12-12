import { Card, CardBody, type CardProps, Flex, Heading } from "@maroni/components/ui";
import { type PropsWithChildren, type ReactElement } from "react";

import styles from "./ClickableCard.module.css";
import { ChevronRightIcon } from "../assets/icons";
import colors from "../style/colors";

export const ClickableCard = ({
  children,
  isSelected,
  ...props
}: PropsWithChildren<
  {
    isSelected: boolean;
  } & CardProps
>) => (
  <Card
    justifyContent="center"
    height="66px"
    marginBottom="10px"
    padding="24px"
    border="1px solid"
    borderColor={isSelected ? ` ${colors.orangeL}` : "transparent"}
    borderRadius="lg"
    _hover={{ border: `1px solid ${colors.gray[500]}`, bg: colors.gray[800] }}
    backgroundColor={colors.gray[900]}
    {...props}
  >
    <CardBody padding={0}>{children}</CardBody>
  </Card>
);

/**
 * A settings card that opens a drawer or a dialog. Its title is a button that stretches over the
 * whole card, so a press anywhere on the card, or Enter or Space on the title, opens it; the
 * focus ring goes round the card. The icon at the end, an arrow unless another is given, only
 * shows what the card does.
 */
export const SettingsCardWithDrawerIcon = ({
  left,
  isSelected,
  onClick,
  icon = <ChevronRightIcon />,
}: {
  left: string;
  isSelected: boolean;
  onClick: () => void;
  icon?: ReactElement;
}) => (
  <ClickableCard isSelected={isSelected}>
    <Flex alignItems="center" height="100%">
      <Flex alignItems="center" justifyContent="space-between" width="100%">
        <Heading size="sm">
          <button
            className={styles["open"]}
            data-maroni-control={left}
            onClick={onClick}
            type="button"
          >
            {left}
          </button>
        </Heading>
        {icon}
      </Flex>
    </Flex>
  </ClickableCard>
);

import { Menu, MenuButton, MenuItem, MenuList, Text } from "@maroni/components/ui";
import { useState } from "react";

import styles from "./Select.module.css";
import { ChevronDownIcon } from "../assets/icons";
import colors from "../style/colors";

type Option = { label: string; value: string };

/**
 * A field that picks one of a few options from a list under it. It is the ui library's menu: Tab
 * reaches the field, Enter, Space or the down arrow open the list, the arrows move through it,
 * Enter or a press picks an option and Escape closes it, with the focus back on the field. The
 * field is named by `label` and the option it shows; the options are radio items, the chosen one
 * checked.
 */
export const Select = ({
  label,
  selected,
  options,
  onChange,
}: {
  /** What the field chooses, as the screen around it says it. */
  label: string;
  selected: Option;
  options: Option[];
  onChange: (newValue: string) => void;
}) => {
  const [currentOption, setCurrentOption] = useState(selected);

  return (
    <Menu>
      <MenuButton
        className={styles["field"]}
        alignItems="flex-start"
        justifyContent="space-between"
        width="100%"
        height="48px"
        padding="12px 15px 15px 15px"
        color={colors.gray[300]}
        fontWeight="normal"
        lineHeight="inherit"
        background={colors.gray[800]}
        borderRadius="4px"
        aria-label={`${label}: ${currentOption.label}`}
        data-testid="select-input"
        data-maroni-control={currentOption.label}
      >
        <Text as="span" size="sm">
          {currentOption.label}
        </Text>
        <ChevronDownIcon marginTop="2px" />
      </MenuButton>
      <MenuList
        className={styles["list"]}
        width="var(--anchor-width)"
        padding="15px"
        background={colors.gray[700]}
        border="1px solid"
        borderColor={colors.gray[500]}
        borderRadius="8px"
        boxShadow="none"
        data-testid="select-options"
      >
        {options.map(option => (
          <MenuItem
            key={option.value}
            className={styles["option"]}
            marginBottom="5px"
            padding="11px"
            color={colors.gray[300]}
            borderRadius="4px"
            aria-checked={option.value === currentOption.value}
            data-maroni-control={option.label}
            onClick={() => {
              setCurrentOption(option);
              onChange(option.value);
            }}
            role="menuitemradio"
          >
            <Text as="span" size="sm">
              {option.label}
            </Text>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
};

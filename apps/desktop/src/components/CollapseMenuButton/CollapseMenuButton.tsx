import { Center, type FlexProps } from "@maroni/components/ui";

import styles from "./CollapseMenuButton.module.css";
import { BurgerMenuIcon } from "../../assets/icons";
import colors from "../../style/colors";

/**
 * The button that collapses the side menu to its icons and expands it again. Its name says
 * which it will do; `aria-expanded` says whether the menu, `menuId`, is expanded now.
 * Should be used in conjunction with the useCollapseMenu hook.
 *
 * @param toggle - function to toggle the side menu (get it from the useCollapseMenu)
 * @param isCollapsed - whether the side menu is collapsed (from the useCollapseMenu)
 * @param menuId - the id of the side menu the button collapses
 */
export const CollapseMenuButton = ({
  toggle,
  isCollapsed,
  menuId,
  ...props
}: FlexProps & { toggle: () => void; isCollapsed: boolean; menuId: string }) => (
  <Center
    as="button"
    className={styles["button"]}
    width="44px"
    height="44px"
    marginRight="-14px"
    borderRadius="4px"
    _hover={{ background: colors.gray[800] }}
    aria-controls={menuId}
    aria-expanded={!isCollapsed}
    aria-label={isCollapsed ? "Expand side menu" : "Collapse side menu"}
    data-testid="collapse-menu-button"
    data-maroni-control="Toggle side menu"
    onClick={toggle}
    type="button"
    {...props}
  >
    <BurgerMenuIcon />
  </Center>
);

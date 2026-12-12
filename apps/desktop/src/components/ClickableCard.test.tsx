import { Heading } from "@maroni/components/ui";

import { ClickableCard, SettingsCardWithDrawerIcon } from "./ClickableCard";
import { act, render, screen, userEvent, within } from "../mocks/testUtils";

describe("<SettingsCardWithDrawerIcon />", () => {
  it("is a heading whose title is the button, the card's one tab stop", async () => {
    const user = userEvent.setup();
    render(<SettingsCardWithDrawerIcon isSelected={false} left="Error Logs" onClick={vi.fn()} />);

    const open = screen.getByRole("button", { name: "Error Logs" });
    expect(screen.getByRole("heading", { name: "Error Logs" })).toContainElement(open);
    expect(screen.getAllByRole("button")).toEqual([open]);

    await act(() => user.tab());
    expect(open).toHaveFocus();
    await act(() => user.tab());
    expect(open).not.toHaveFocus();
  });

  it.each(["{Enter}", " "])("opens with %s", async key => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<SettingsCardWithDrawerIcon isSelected={false} left="dApps" onClick={onClick} />);

    screen.getByRole("button", { name: "dApps" }).focus();
    await act(() => user.keyboard(key));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("opens once on a press", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<SettingsCardWithDrawerIcon isSelected={false} left="dApps" onClick={onClick} />);

    await act(() => user.click(screen.getByRole("button", { name: "dApps" })));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the icon it is given in place of the arrow, outside the button's name", () => {
    render(
      <SettingsCardWithDrawerIcon
        icon=<svg data-testid="download-icon" />
        isSelected={false}
        left="Download backup file"
        onClick={vi.fn()}
      />
    );

    expect(screen.getByTestId("download-icon")).toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveAccessibleName("Download backup file");
  });
});

describe("<ClickableCard />", () => {
  it("is not a control itself", () => {
    render(
      <ClickableCard isSelected={false}>
        <Heading>Help</Heading>
      </ClickableCard>
    );

    expect(within(document.body).queryByRole("button")).not.toBeInTheDocument();
  });
});

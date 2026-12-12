import { Select } from "./Select";
import { act, render, screen, userEvent, waitFor, within } from "../mocks/testUtils";

const first = { label: "test label", value: "test" };
const options = [
  first,
  { label: "test label2", value: "test2" },
  { label: "other", value: "other" },
];

const field = () => screen.getByRole("button", { name: /^Path: / });

const renderSelect = (onChange = vi.fn()) => {
  render(
    <>
      <Select label="Path" onChange={onChange} options={options} selected={first} />
      <button type="button">After</button>
    </>
  );
  return onChange;
};

describe("<Select />", () => {
  it("renders the default value", () => {
    render(
      <Select
        label="Path"
        onChange={() => {}}
        options={[]}
        selected={{ label: "test label", value: "test" }}
      />
    );

    expect(screen.getByTestId("select-input")).toHaveTextContent("test label");
  });

  it("hides the options by default", () => {
    renderSelect();

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(field()).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the options on input click", async () => {
    const user = userEvent.setup();
    renderSelect();

    await act(() => user.click(screen.getByTestId("select-input")));

    expect(screen.getByRole("menu")).toBeVisible();
    expect(screen.getByTestId("select-options")).toBeVisible();
  });

  it("sets the selected option on option click and calls onChange", async () => {
    const user = userEvent.setup();
    const onChange = renderSelect();

    await act(() => user.click(screen.getByTestId("select-input")));
    await act(() => user.click(screen.getByText("test label2")));

    expect(screen.getByTestId("select-input")).toHaveTextContent("test label2");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("test2");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  describe("keyboard", () => {
    it("is a menu button named by its label and the option it shows, reached by Tab", async () => {
      const user = userEvent.setup();
      renderSelect();

      await act(() => user.tab());

      expect(field()).toHaveFocus();
      expect(field()).toHaveAccessibleName("Path: test label");
      expect(field()).toHaveAttribute("aria-haspopup", "menu");
      expect(field()).toHaveAttribute("type", "button");
    });

    it.each(["{Enter}", " ", "{ArrowDown}"])("opens the list with %s", async key => {
      const user = userEvent.setup();
      renderSelect();
      field().focus();

      await act(() => user.keyboard(key));

      expect(await screen.findByRole("menu")).toBeVisible();
      expect(field()).toHaveAttribute("aria-expanded", "true");
    });

    it("lists the options as radio items, the chosen one checked", async () => {
      const user = userEvent.setup();
      renderSelect();
      field().focus();

      await act(() => user.keyboard("{Enter}"));

      const items = within(await screen.findByRole("menu")).getAllByRole("menuitemradio");
      expect(items.map(item => item.textContent)).toEqual(["test label", "test label2", "other"]);
      expect(items.map(item => item.getAttribute("aria-checked"))).toEqual([
        "true",
        "false",
        "false",
      ]);
    });

    it("moves with the arrows, picks with Enter and gives the focus back to the field", async () => {
      const user = userEvent.setup();
      const onChange = renderSelect();
      field().focus();

      await act(() => user.keyboard("{ArrowDown}"));
      const menu = await screen.findByRole("menu");
      await waitFor(() =>
        expect(within(menu).getByRole("menuitemradio", { name: "test label" })).toHaveFocus()
      );
      await act(() => user.keyboard("{ArrowDown}"));
      expect(within(menu).getByRole("menuitemradio", { name: "test label2" })).toHaveFocus();
      await act(() => user.keyboard("{Enter}"));

      expect(onChange).toHaveBeenCalledWith("test2");
      await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
      expect(field()).toHaveFocus();
      expect(field()).toHaveAccessibleName("Path: test label2");
    });

    it("closes with Escape, picks nothing and gives the focus back to the field", async () => {
      const user = userEvent.setup();
      const onChange = renderSelect();
      field().focus();

      await act(() => user.keyboard("{Enter}"));
      await screen.findByRole("menu");
      await act(() => user.keyboard("{ArrowDown}"));
      await act(() => user.keyboard("{Escape}"));

      await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
      expect(field()).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      expect(field()).toHaveTextContent("test label");
    });

    it("jumps to an option by its first letters", async () => {
      const user = userEvent.setup();
      renderSelect();
      field().focus();

      await act(() => user.keyboard("{Enter}"));
      const menu = await screen.findByRole("menu");
      await act(() => user.keyboard("o"));

      await waitFor(() =>
        expect(within(menu).getByRole("menuitemradio", { name: "other" })).toHaveFocus()
      );
    });
  });
});

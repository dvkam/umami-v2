import { VerifyInfobox } from "./VerifyInfobox";
import { render, screen } from "../../testUtils";

// The box is the text's parent's parent: the border, then the text in its card.
const box = (text: string) => screen.getByText(text).parentElement!;

describe("<VerifyInfobox />", () => {
  it.each([
    ["UNKNOWN", "This domain is unknown. Cannot verify it."],
    ["INVALID", "This domain is invalid."],
  ] as const)("shows a %s domain as a caution, in the warning role", (status, text) => {
    render(<VerifyInfobox validationStatus={status} />);

    const style = box(text).getAttribute("style") ?? "";
    expect(style).toContain("border-color: var(--maroni-color-warning)");
    expect(style).not.toContain("yellow");
    expect(box(text).querySelector("svg")?.getAttribute("style")).toContain(
      "color: var(--maroni-color-warning)"
    );
  });

  it("keeps a verified domain and a suspected scam in their own colours", () => {
    const { unmount } = render(<VerifyInfobox validationStatus="VALID" />);
    expect(box("This domain is verified.").getAttribute("style")).toContain(
      "border-color: var(--maroni-color-green)"
    );
    unmount();

    render(<VerifyInfobox isScam validationStatus="VALID" />);
    expect(
      box("This domain is suspected to be a SCAM. Potential threat detected.").getAttribute("style")
    ).toContain("border-color: var(--maroni-color-red)");
  });
});

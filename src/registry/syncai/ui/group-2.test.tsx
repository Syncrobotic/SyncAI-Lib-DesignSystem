import { fireEvent, render, screen } from "@testing-library/react";
import { Kbd } from "./kbd";
import { StatusGlyph } from "./status-glyph";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

describe("Kbd", () => {
  it("reports default, pressed and disabled through data-state", () => {
    render(
      <>
        <Kbd>A</Kbd>
        <Kbd pressed>B</Kbd>
        <Kbd pressed disabled>C</Kbd>
      </>,
    );
    expect(screen.getByText("A")).toHaveAttribute("data-state", "default");
    expect(screen.getByText("B")).toHaveAttribute("data-state", "pressed");
    // disabled wins: a shortcut that can't fire isn't shown as firing
    expect(screen.getByText("C")).toHaveAttribute("data-state", "disabled");
  });
});

describe("StatusGlyph", () => {
  it("is hidden from assistive tech and tagged with its status", () => {
    const { container } = render(<StatusGlyph status="warning" />);
    const svg = container.firstElementChild!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-status", "warning");
  });
});

describe("Toggle", () => {
  it("flips aria-pressed on click", () => {
    render(<Toggle aria-label="Boxes" />);
    const button = screen.getByRole("button", { name: "Boxes" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("lets a multiple group keep several items on", () => {
    render(
      <ToggleGroup type="multiple" defaultValue={["a"]}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>,
    );
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByRole("button", { name: "A" })).toHaveAttribute("data-state", "on");
    expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("data-state", "on");
  });
});

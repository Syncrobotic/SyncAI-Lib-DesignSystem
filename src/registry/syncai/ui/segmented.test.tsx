import { render, screen, fireEvent } from "@testing-library/react";
import { Segmented } from "./segmented";

const options = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
];

describe("Segmented", () => {
  it("selects the first option by default and exposes radiogroup semantics", () => {
    render(<Segmented options={options} aria-label="Billing period" />);
    expect(screen.getByRole("radiogroup", { name: "Billing period" })).toHaveAttribute(
      "data-slot",
      "segmented",
    );
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Quarterly" })).toHaveAttribute("aria-checked", "false");
  });

  it("honours defaultValue and moves selection on click", () => {
    const onValueChange = vi.fn();
    render(<Segmented options={options} defaultValue="yearly" onValueChange={onValueChange} />);
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveAttribute("data-state", "on");

    fireEvent.click(screen.getByRole("radio", { name: "Quarterly" }));
    expect(onValueChange).toHaveBeenCalledWith("quarterly");
    expect(screen.getByRole("radio", { name: "Quarterly" })).toHaveAttribute("data-state", "on");
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveAttribute("data-state", "off");
  });

  it("stays on the caller's value when controlled", () => {
    const onValueChange = vi.fn();
    render(<Segmented options={options} value="monthly" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Yearly" }));
    expect(onValueChange).toHaveBeenCalledWith("yearly");
    // No internal state: the selection only follows the `value` prop.
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAttribute("data-state", "on");
  });

  it("moves selection with arrow keys and wraps at both ends", () => {
    render(<Segmented options={options} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Monthly" }), { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Quarterly" })).toHaveAttribute("data-state", "on");

    fireEvent.keyDown(screen.getByRole("radio", { name: "Quarterly" }), { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAttribute("data-state", "on");

    fireEvent.keyDown(screen.getByRole("radio", { name: "Monthly" }), { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveAttribute("data-state", "on");
  });

  it("jumps to the ends with Home and End", () => {
    render(<Segmented options={options} defaultValue="quarterly" />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Quarterly" }), { key: "End" });
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveAttribute("data-state", "on");

    fireEvent.keyDown(screen.getByRole("radio", { name: "Yearly" }), { key: "Home" });
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAttribute("data-state", "on");
  });

  it("skips disabled options when arrowing and ignores clicks on them", () => {
    const onValueChange = vi.fn();
    render(
      <Segmented
        options={[options[0], { ...options[1], disabled: true }, options[2]]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("radio", { name: "Quarterly" })).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: "Quarterly" }));
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByRole("radio", { name: "Monthly" }), { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveAttribute("data-state", "on");
  });

  it("keeps the group to a single tab stop via roving tabindex", () => {
    render(<Segmented options={options} />);
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Quarterly" })).toHaveAttribute("tabindex", "-1");
  });

  it("merges a caller className onto the track", () => {
    render(<Segmented options={options} className="mt-4" />);
    expect(screen.getByRole("radiogroup")).toHaveClass("mt-4");
  });

  it("stretches each segment evenly when width is fill", () => {
    render(<Segmented options={options} width="fill" aria-label="Billing period" />);
    expect(screen.getByRole("radiogroup")).toHaveClass("w-full");
    for (const radio of screen.getAllByRole("radio")) expect(radio).toHaveClass("flex-1");
  });

  it("leaves segments sized to their labels by default", () => {
    render(<Segmented options={options} aria-label="Billing period" />);
    expect(screen.getByRole("radiogroup")).not.toHaveClass("w-full");
    expect(screen.getAllByRole("radio")[0]).not.toHaveClass("flex-1");
  });
});

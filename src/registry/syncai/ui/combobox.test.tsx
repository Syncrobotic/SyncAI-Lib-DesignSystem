import { render, screen, fireEvent } from "@testing-library/react";
import { Combobox, Autocomplete, type ComboboxOption } from "./combobox";

// jsdom does not implement these APIs that Radix Popover relies on for
// positioning/scrolling its popper content; stub them so opening the
// popover renders without throwing.
beforeAll(() => {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

const options: ComboboxOption[] = [
  { value: "alpha", label: "Alpha Channel" },
  { value: "beta", label: "Beta Channel" },
  { value: "gamma", label: "Gamma Channel" },
];

describe("Combobox", () => {
  it("renders the field as a combobox input showing the placeholder", () => {
    render(<Combobox options={options} placeholder="Select Parameters..." />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("data-slot", "combobox-input");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveAttribute("placeholder", "Select Parameters...");
    expect(input).toHaveValue("");
    expect(input.closest("[data-slot='combobox-trigger']")).not.toBeNull();
  });

  it("shows the selected option's label as the field's value", () => {
    render(<Combobox options={options} defaultValue="beta" placeholder="Select Parameters..." />);
    expect(screen.getByRole("combobox")).toHaveValue("Beta Channel");
  });

  it("marks the trigger disabled", () => {
    render(<Combobox options={options} disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("applies invalid styling via aria-invalid", () => {
    render(<Combobox options={options} aria-invalid />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    // The error border is painted on the field, which is the input's wrapper.
    const field = input.closest("[data-slot='combobox-trigger']");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveClass("aria-invalid:border-[color:var(--cbx-error-border)]");
  });

  it("opens on click, filters options by typing, and commits a selection", () => {
    const onValueChange = vi.fn();
    render(<Combobox options={options} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    expect(screen.getByText("Alpha Channel")).toBeInTheDocument();
    expect(screen.getByText("Beta Channel")).toBeInTheDocument();

    // Typing happens in the field itself — there is no separate search row.
    fireEvent.change(input, { target: { value: "gam" } });
    expect(screen.queryByText("Alpha Channel")).not.toBeInTheDocument();
    expect(screen.getByText("Gamma Channel")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Gamma Channel"));
    expect(onValueChange).toHaveBeenCalledWith("gamma");
  });

  it("shows the empty message when no option matches the query", () => {
    render(<Combobox options={options} emptyMessage="No results found." />);
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });
});

describe("Autocomplete", () => {
  it("renders a chip for each selected value", () => {
    render(<Autocomplete options={options} defaultValue={["alpha", "beta"]} />);
    expect(screen.getByText("Alpha Channel")).toBeInTheDocument();
    expect(screen.getByText("Beta Channel")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Alpha Channel" })).toBeInTheDocument();
  });

  it("marks the field disabled and hides the clear button", () => {
    render(<Autocomplete options={options} defaultValue={["alpha"]} disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Clear all" })).not.toBeInTheDocument();
  });

  it("filters remaining options and adds a chip on selection", () => {
    const onValueChange = vi.fn();
    render(<Autocomplete options={options} defaultValue={["alpha"]} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    // Already-selected options are excluded from the remaining list.
    expect(screen.queryByText("Alpha Channel")).toBeInTheDocument(); // still present as a chip
    expect(screen.getAllByText("Beta Channel")).toHaveLength(1);

    fireEvent.change(input, { target: { value: "gamma" } });
    fireEvent.click(screen.getByText("Gamma Channel"));
    expect(onValueChange).toHaveBeenCalledWith(["alpha", "gamma"]);
  });

  it("removes the last chip on backspace when the input is empty", () => {
    const onValueChange = vi.fn();
    render(<Autocomplete options={options} defaultValue={["alpha", "beta"]} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onValueChange).toHaveBeenCalledWith(["alpha"]);
  });

  it("clears all chips via the clear-all button", () => {
    const onValueChange = vi.fn();
    render(<Autocomplete options={options} defaultValue={["alpha", "beta"]} onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it("commits a free-text tag that isn't in the options list", () => {
    const onValueChange = vi.fn();
    render(<Autocomplete options={options} onValueChange={onValueChange} />);

    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Brand New Tag" } });
    fireEvent.click(screen.getByText("Create “Brand New Tag”"));
    expect(onValueChange).toHaveBeenCalledWith(["Brand New Tag"]);
  });
});

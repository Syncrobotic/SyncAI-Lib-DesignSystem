import { render, screen } from "@testing-library/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

// jsdom does not implement these APIs that Radix Select relies on for
// positioning/scrolling its popper content; stub them so `defaultOpen`
// renders without throwing.
beforeAll(() => {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

function BasicSelect(props: Partial<React.ComponentProps<typeof Select>> = {}) {
  return (
    <Select {...props}>
      <SelectTrigger aria-label="Basic select">
        <SelectValue placeholder="Select Parameters..." />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Option A</SelectItem>
        <SelectItem value="b">Option B</SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("renders the trigger with a placeholder and default data attributes", () => {
    render(<BasicSelect />);
    const trigger = screen.getByRole("combobox");
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveAttribute("data-size", "default");
    expect(screen.getByText("Select Parameters...")).toBeInTheDocument();
  });

  it("applies size variants", () => {
    render(
      <Select>
        <SelectTrigger selectSize="sm" aria-label="Small select">
          <SelectValue placeholder="Small" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByRole("combobox")).toHaveClass("h-8");
  });

  it("marks the trigger disabled", () => {
    render(<BasicSelect disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("applies invalid styling via aria-invalid", () => {
    render(
      <Select>
        <SelectTrigger aria-invalid aria-label="Invalid select">
          <SelectValue placeholder="Corrupted Fragment" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.getByRole("combobox")).toHaveClass("aria-invalid:border-[color:var(--sel-error)]");
  });

  it("renders items when open", () => {
    render(<BasicSelect defaultOpen />);
    expect(screen.getByText("Option A")).toBeInTheDocument();
    expect(screen.getByText("Option B")).toBeInTheDocument();
  });
});

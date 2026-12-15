import { render, screen } from "@testing-library/react";
import { DatePicker, DateRangePicker } from "./date-picker";

describe("DatePicker error state", () => {
  it("adds the error glyph only when aria-invalid is set", () => {
    const { container, rerender } = render(<DatePicker aria-label="出貨日期" />);
    expect(container.querySelectorAll("svg")).toHaveLength(1);

    rerender(<DatePicker aria-label="出貨日期" aria-invalid />);
    expect(screen.getByRole("button", { name: "出貨日期" })).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelectorAll("svg")).toHaveLength(2);
  });

  it("does the same for the range picker", () => {
    const { container } = render(<DateRangePicker aria-label="期間" aria-invalid="true" />);
    expect(container.querySelectorAll("svg")).toHaveLength(2);
  });
});

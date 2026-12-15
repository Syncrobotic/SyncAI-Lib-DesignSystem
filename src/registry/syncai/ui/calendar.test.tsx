import { render } from "@testing-library/react";
import { Calendar } from "./calendar";

// Figma draws five weeks; rdp has no fixed-five mode, so panels show only the
// weeks the month spans. February 2027 starts on a Monday and fills four.
const feb2027 = new Date(2027, 1, 1);
const rows = (container: HTMLElement) => container.querySelectorAll("tbody tr").length;

describe("Calendar", () => {
  it("does not pad the single panel to six weeks", () => {
    const { container } = render(<Calendar mode="single" defaultMonth={feb2027} />);
    expect(rows(container)).toBe(4);
  });

  it("does not pad the wide range panel either", () => {
    const { container } = render(<Calendar mode="range" cellSize="lg" defaultMonth={feb2027} />);
    expect(rows(container)).toBe(4);
  });
});

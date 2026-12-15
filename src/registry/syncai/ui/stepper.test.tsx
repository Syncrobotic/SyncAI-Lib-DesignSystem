import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepProgress } from "./stepper";

describe("StepProgress", () => {
  it("draws one segment per step, split done / current / upcoming", () => {
    render(<StepProgress title="規則參數" step={3} total={4} next="下一步：生效排程" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect([...bar.children].map((c) => c.getAttribute("data-state"))).toEqual(["done", "done", "current", "upcoming"]);
    expect(screen.getByText("3/4")).toBeInTheDocument();
  });

  it("leaves the hint out when there is no next step", () => {
    render(<StepProgress title="總覽確認" step={4} total={4} />);
    expect(screen.queryByText(/下一步/)).toBeNull();
  });
});

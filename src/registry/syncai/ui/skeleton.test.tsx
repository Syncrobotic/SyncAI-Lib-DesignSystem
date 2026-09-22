import { render, screen } from "@testing-library/react";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("renders with the base data-slot and is hidden from assistive tech", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveAttribute("data-slot", "skeleton");
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
  });

  it("applies the tinted background and shimmer overlay classes", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toHaveClass("bg-(--skeleton-bg)", "overflow-hidden");
    expect(skeleton).toHaveClass("after:animate-skeleton-shimmer");
  });

  it("composes circle/text-line/block shapes via className", () => {
    const { rerender } = render(<Skeleton data-testid="skeleton" className="size-12 rounded-full" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("size-12", "rounded-full");

    rerender(<Skeleton data-testid="skeleton" className="h-4 w-32" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("h-4", "w-32");
  });

  it("merges a caller className with the base classes", () => {
    render(<Skeleton data-testid="skeleton" className="mt-4" />);
    expect(screen.getByTestId("skeleton")).toHaveClass("mt-4", "rounded-xl");
  });
});

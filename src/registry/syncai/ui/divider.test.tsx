import { render, screen } from "@testing-library/react";
import { Divider } from "./divider";

describe("Divider", () => {
  it("renders a decorative horizontal separator by default", () => {
    render(<Divider data-testid="divider" />);
    const divider = screen.getByTestId("divider");
    expect(divider).toHaveAttribute("data-slot", "divider");
    expect(divider).toHaveAttribute("data-orientation", "horizontal");
    expect(divider).toHaveClass("h-px", "w-full");
    // Radix marks decorative separators with role="none" instead of "separator".
    expect(divider).toHaveAttribute("role", "none");
  });

  it("exposes role=separator when not decorative", () => {
    render(<Divider data-testid="divider" decorative={false} />);
    expect(screen.getByTestId("divider")).toHaveAttribute("role", "separator");
  });

  it("applies vertical orientation + weight classes", () => {
    render(<Divider data-testid="divider" orientation="vertical" weight="lg" />);
    const divider = screen.getByTestId("divider");
    expect(divider).toHaveAttribute("data-orientation", "vertical");
    expect(divider).toHaveClass("w-1", "h-full");
  });

  it("applies structural weight classes for sm/md/lg", () => {
    const { rerender } = render(<Divider data-testid="divider" weight="sm" />);
    expect(screen.getByTestId("divider")).toHaveClass("h-px");

    rerender(<Divider data-testid="divider" weight="md" />);
    expect(screen.getByTestId("divider")).toHaveClass("h-0.5");

    rerender(<Divider data-testid="divider" weight="lg" />);
    expect(screen.getByTestId("divider")).toHaveClass("h-1");
  });

  it("renders a centered 'with label' variant flanked by two separators", () => {
    render(<Divider>OR</Divider>);
    const group = screen.getByText("OR").closest('[data-slot="divider"]');
    expect(group).toHaveAttribute("data-with-label", "true");
    expect(group).toHaveAttribute("role", "separator");
    expect(group?.querySelectorAll('[role="none"]')).toHaveLength(2);
  });

  it("omits the leading separator when aligned to start, and trailing when aligned to end", () => {
    const { rerender } = render(<Divider align="start">Label</Divider>);
    let group = screen.getByText("Label").closest('[data-slot="divider"]');
    expect(group?.querySelectorAll('[role="none"]')).toHaveLength(1);

    rerender(<Divider align="end">Label</Divider>);
    group = screen.getByText("Label").closest('[data-slot="divider"]');
    expect(group?.querySelectorAll('[role="none"]')).toHaveLength(1);
  });

  it("merges a caller className with variant classes", () => {
    render(<Divider data-testid="divider" className="mt-4" />);
    expect(screen.getByTestId("divider")).toHaveClass("mt-4");
  });
});

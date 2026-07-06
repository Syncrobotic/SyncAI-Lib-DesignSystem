import { render, screen } from "@testing-library/react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders text and default data attributes", () => {
    render(<Badge>New</Badge>);
    const badge = screen.getByText("New");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveAttribute("data-variant", "primary");
    expect(badge).toHaveAttribute("data-tone", "solid");
  });

  it("applies semantic variant + soft tone classes", () => {
    render(<Badge variant="success" tone="soft">Success</Badge>);
    expect(screen.getByText("Success")).toHaveClass("text-(--badge-success-soft-fg)");
  });

  it("renders a bare notification dot without children", () => {
    render(<Badge dot aria-label="unread" data-testid="dot" />);
    const dot = screen.getByTestId("dot");
    expect(dot).toHaveClass("rounded-full");
    expect(dot).toBeEmptyDOMElement();
  });

  it("merges a caller className with variant classes", () => {
    render(<Badge className="mt-4">Tagged</Badge>);
    expect(screen.getByText("Tagged")).toHaveClass("mt-4");
  });
});

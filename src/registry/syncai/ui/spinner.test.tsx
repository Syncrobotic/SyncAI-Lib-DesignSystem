import { render, screen } from "@testing-library/react";
import { Spinner, LoadingOverlay } from "./spinner";

describe("Spinner", () => {
  it("renders with the base data-slot, role=status and a default accessible name", () => {
    render(<Spinner data-testid="spinner" />);
    const spinner = screen.getByTestId("spinner");
    expect(spinner).toHaveAttribute("data-slot", "spinner");
    expect(spinner).toHaveAttribute("role", "status");
    expect(spinner).toHaveAttribute("aria-label", "Loading");
  });

  it("defaults to md size and primary tone", () => {
    render(<Spinner data-testid="spinner" />);
    const spinner = screen.getByTestId("spinner");
    expect(spinner).toHaveAttribute("data-size", "md");
    expect(spinner).toHaveAttribute("data-tone", "primary");
    expect(spinner).toHaveClass("text-primary");
  });

  it("applies each size and tone", () => {
    const { rerender } = render(<Spinner data-testid="spinner" size="xl" tone="muted" />);
    let spinner = screen.getByTestId("spinner");
    expect(spinner).toHaveAttribute("data-size", "xl");
    expect(spinner).toHaveClass("text-muted-foreground");

    rerender(<Spinner data-testid="spinner" size="xs" tone="error" />);
    spinner = screen.getByTestId("spinner");
    expect(spinner).toHaveAttribute("data-size", "xs");
    expect(spinner).toHaveClass("text-destructive");
  });

  it("renders a visible label instead of the default aria-label, without dropping accessibility", () => {
    render(<Spinner label="Uploading…" />);
    const spinner = screen.getByRole("status");
    expect(spinner).not.toHaveAttribute("aria-label");
    expect(screen.getByText("Uploading…")).toBeInTheDocument();
  });

  it("respects a caller-supplied aria-label when there is no visible label", () => {
    render(<Spinner aria-label="正在載入" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "正在載入");
  });

  it("hides the spinning ring icon from assistive tech", () => {
    render(<Spinner data-testid="spinner" />);
    const icon = screen.getByTestId("spinner").querySelector("svg");
    expect(icon?.closest('[aria-hidden="true"]')).toBeTruthy();
  });

  it("merges a caller className with the base classes", () => {
    render(<Spinner data-testid="spinner" className="mt-4" />);
    expect(screen.getByTestId("spinner")).toHaveClass("mt-4", "inline-flex");
  });
});

describe("LoadingOverlay", () => {
  it("dims and disables interaction with the children while loading", () => {
    render(
      <LoadingOverlay loading data-testid="overlay">
        <button type="button">Save</button>
      </LoadingOverlay>,
    );
    const overlay = screen.getByTestId("overlay");
    expect(overlay).toHaveAttribute("data-slot", "loading-overlay");
    expect(screen.getByRole("status")).toBeInTheDocument();

    const content = screen.getByText("Save").closest("div");
    expect(content).toHaveClass("pointer-events-none", "opacity-40");
    expect(content).toHaveAttribute("aria-hidden", "true");
  });

  it("renders plain children with no scrim/spinner when not loading", () => {
    render(
      <LoadingOverlay loading={false} data-testid="overlay">
        <button type="button">Save</button>
      </LoadingOverlay>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    const content = screen.getByText("Save").closest("div");
    expect(content).not.toHaveClass("pointer-events-none");
    expect(content).not.toHaveAttribute("aria-hidden");
  });
});

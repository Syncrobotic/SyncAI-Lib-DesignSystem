import { render, screen, fireEvent } from "@testing-library/react";
import { Alert, AlertAction, AlertActions, AlertClose, AlertDescription, AlertIcon, AlertTitle } from "./alert";

describe("Alert", () => {
  it("renders with default variant/tone data attributes and role=alert", () => {
    render(<Alert data-testid="alert">Notice</Alert>);
    const alert = screen.getByTestId("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveAttribute("data-variant", "info");
    expect(alert).toHaveAttribute("data-tone", "soft");
    expect(alert).toHaveAttribute("role", "alert");
  });

  it("applies semantic variant + soft tone tint classes", () => {
    render(
      <Alert data-testid="alert" variant="success" tone="soft">
        Saved
      </Alert>,
    );
    expect(screen.getByTestId("alert")).toHaveClass("bg-(--alert-success-bg)", "border-(--alert-success-border)");
  });

  it("applies solid tone fill classes", () => {
    render(
      <Alert data-testid="alert" variant="error" tone="solid">
        Failed
      </Alert>,
    );
    expect(screen.getByTestId("alert")).toHaveClass("bg-(--destructive)", "text-(--destructive-foreground)");
  });

  it("renders the status icon inferred from the parent variant", () => {
    render(
      <Alert variant="warning">
        <AlertIcon data-testid="icon" />
      </Alert>,
    );
    expect(screen.getByTestId("icon")).toHaveClass("text-(--alert-warning-fg)");
  });

  it("title/description pick up the variant's foreground via context", () => {
    render(
      <Alert variant="info">
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Details here.</AlertDescription>
      </Alert>,
    );
    expect(screen.getByText("Heads up")).toHaveClass("text-(--alert-info-fg)");
    expect(screen.getByText("Details here.")).toHaveClass("text-(--alert-description-fg)");
  });

  it("renders an actions row and a dismiss close button", () => {
    const onDismiss = vi.fn();
    render(
      <Alert>
        <AlertTitle>Update available</AlertTitle>
        <AlertActions>
          <AlertAction>Retry</AlertAction>
        </AlertActions>
        <AlertClose onClick={onDismiss} />
      </Alert>,
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("merges a caller className with variant classes", () => {
    render(
      <Alert data-testid="alert" className="mt-4">
        Tagged
      </Alert>,
    );
    expect(screen.getByTestId("alert")).toHaveClass("mt-4");
  });
});

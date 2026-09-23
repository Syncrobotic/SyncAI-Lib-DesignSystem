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
    // 998:12159 gives every hue the same hairline; only the tint changes.
    expect(screen.getByTestId("alert")).toHaveClass("bg-(--alert-success-bg)", "border-(--alert-border)");
  });

  it("applies solid tone fill classes", () => {
    render(
      <Alert data-testid="alert" variant="error" tone="solid">
        Failed
      </Alert>,
    );
    // 實心錯誤跟 Badge 走同一個填色（--semantic-error-fill），不再吃 --destructive
    // —— 那個 token 的深色值是另一個紅，會讓同一個語意在三個元件上有三種紅。
    expect(screen.getByTestId("alert")).toHaveClass("bg-(--semantic-error-fill)", "text-(--on-error)");
  });

  it("renders the status icon inferred from the parent variant", () => {
    const { container } = render(
      <Alert variant="warning">
        <AlertIcon data-testid="icon" />
      </Alert>,
    );
    // The hue is on the 40px tile the glyph sits in (998:12161); the glyph
    // itself just takes the size.
    expect(container.querySelector('[data-slot="alert-icon-tile"]')).toHaveClass("text-(--alert-warning-icon-fg)");
    expect(screen.getByTestId("icon")).toHaveClass("size-[30px]");
  });

  it("keeps the words neutral and lets the glyph carry the status", () => {
    render(
      <Alert variant="info">
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Details here.</AlertDescription>
      </Alert>,
    );
    // 998:12165 — the heading is ink, not the hue.
    expect(screen.getByText("Heads up")).toHaveClass("text-(--alert-title-fg)");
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

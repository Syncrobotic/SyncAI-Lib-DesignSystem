import { render, screen, fireEvent } from "@testing-library/react";
import { Chip } from "./chip";

describe("Chip", () => {
  it("renders as a static span with default data attributes", () => {
    render(<Chip>Chip</Chip>);
    const chip = screen.getByText("Chip").closest('[data-slot="chip"]');
    expect(chip).toHaveAttribute("data-variant", "primary");
    expect(chip).toHaveAttribute("data-size", "md");
    expect(chip).not.toHaveAttribute("role");
  });

  it("applies variant + size classes", () => {
    render(
      <Chip variant="secondary" size="lg">
        Secondary
      </Chip>,
    );
    const chip = screen.getByText("Secondary").closest('[data-slot="chip"]');
    expect(chip).toHaveClass("bg-(--chip-secondary-bg)");
    expect(chip).toHaveClass("h-10");
  });

  it("becomes an interactive, keyboard-activatable toggle when `selected` is provided", () => {
    const onClick = vi.fn();
    render(
      <Chip selected={false} onClick={onClick}>
        Filter
      </Chip>,
    );
    const chip = screen.getByRole("button", { name: "Filter" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(chip, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("renders a dismiss control that calls onDismiss without triggering onClick", () => {
    const onClick = vi.fn();
    const onDismiss = vi.fn();
    render(
      <Chip selected onClick={onClick} onDismiss={onDismiss}>
        Removable
      </Chip>,
    );
    fireEvent.click(screen.getByRole("button", { name: "移除" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disables interaction when `disabled` is set", () => {
    const onClick = vi.fn();
    render(
      <Chip selected onClick={onClick} disabled>
        Disabled
      </Chip>,
    );
    const chip = screen.getByRole("button", { name: "Disabled" });
    expect(chip).toHaveAttribute("aria-disabled", "true");
    expect(chip).toHaveAttribute("tabIndex", "-1");
    fireEvent.click(chip);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("merges a caller className with variant classes", () => {
    render(<Chip className="mt-4">Tagged</Chip>);
    expect(screen.getByText("Tagged").closest('[data-slot="chip"]')).toHaveClass("mt-4");
  });
});

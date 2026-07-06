import { render, screen } from "@testing-library/react";
import { Button } from "./button";

describe("Button", () => {
  it("renders text and default data attributes", () => {
    render(<Button>Click</Button>);
    const btn = screen.getByRole("button", { name: "Click" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-variant", "default");
    expect(btn).toHaveAttribute("data-size", "default");
  });

  it("applies destructive variant class", () => {
    render(<Button variant="destructive">Del</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-destructive");
  });

  it("disables and shows aria-busy when loading", () => {
    render(<Button loading>Save</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("renders as child when asChild", () => {
    render(<Button asChild><a href="/x">Link</a></Button>);
    const link = screen.getByRole("link", { name: "Link" });
    expect(link).toHaveAttribute("data-slot", "button");
  });

  it("honors loading on the asChild path", () => {
    render(
      <Button asChild loading>
        <a href="/x">Link</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Link" });
    expect(link).toHaveAttribute("aria-busy", "true");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link.querySelector("svg")).not.toBeNull();
  });
});

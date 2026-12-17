import { fireEvent, render, screen } from "@testing-library/react";
import { MetaPill, PageHeader } from "./page-header";
import { SectionHeader } from "./section-header";
import { ThemeToggle } from "./theme-toggle";

describe("PageHeader", () => {
  it("is an h1 by default and h2 when nested", () => {
    const { rerender } = render(<PageHeader title="Robot 7F3A" />);
    expect(screen.getByRole("heading", { level: 1, name: "Robot 7F3A" })).toBeInTheDocument();
    rerender(<PageHeader as="h2" title="Robot 7F3A" />);
    expect(screen.getByRole("heading", { level: 2, name: "Robot 7F3A" })).toBeInTheDocument();
  });

  it("turns a meta pill with href into a link", () => {
    render(
      <>
        <MetaPill>1,284 missions</MetaPill>
        <MetaPill href="/teams/ops">Owner · Ops team</MetaPill>
      </>,
    );
    expect(screen.getByRole("link", { name: "Owner · Ops team" })).toHaveAttribute("href", "/teams/ops");
    expect(screen.queryByRole("link", { name: "1,284 missions" })).toBeNull();
  });
});

describe("SectionHeader", () => {
  it("writes the count in full and picks the heading level", () => {
    const { rerender } = render(<SectionHeader title="Robots" count={1284} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Robots1,284");
    rerender(<SectionHeader level="surface" title="Robots" />);
    expect(screen.getByRole("heading", { level: 3, name: "Robots" })).toBeInTheDocument();
  });
});

describe("ThemeToggle", () => {
  it("names each segment and reports the choice", () => {
    const onValueChange = vi.fn();
    render(<ThemeToggle value="system" onValueChange={onValueChange} />);
    expect(screen.getByRole("radio", { name: "Match system" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(onValueChange).toHaveBeenCalledWith("dark");
  });

  it("names the menu button", () => {
    render(<ThemeToggle type="menu" value="dark" onValueChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
  });
});

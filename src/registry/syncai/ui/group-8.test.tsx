import { fireEvent, render, screen } from "@testing-library/react";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";
import { AnimatedHeight, Reveal } from "./reveal";

describe("Reveal", () => {
  it("hides a shut part from the tab order and from screen readers", () => {
    const { container } = render(
      <Reveal open={false}>
        <button type="button">Retry</button>
      </Reveal>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("inert");
    expect(root).toHaveAttribute("data-state", "closed");
  });

  it("keeps showing what it had while it closes", () => {
    const { rerender } = render(<Reveal open>Name is required</Reveal>);
    rerender(<Reveal open={false}>{null}</Reveal>);
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    rerender(<Reveal open>Name is too long</Reveal>);
    expect(screen.getByText("Name is too long")).toBeInTheDocument();
  });
});

describe("AnimatedHeight", () => {
  it("renders its content without a ResizeObserver", () => {
    render(<AnimatedHeight>Three robots</AnimatedHeight>);
    expect(screen.getByText("Three robots")).toBeInTheDocument();
  });
});

describe("NavigationMenu", () => {
  beforeAll(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });
  afterAll(() => vi.unstubAllGlobals());

  it("opens a panel of cards and marks the current page", () => {
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger active>Robots</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuCard href="#courier" title="Courier" description="Indoor delivery." />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#docs" active>
              Docs
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("aria-current", "page");

    const trigger = screen.getByRole("button", { name: "Robots" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /Courier/ })).toHaveTextContent("Indoor delivery.");
    expect(trigger).toHaveAttribute("data-active");

    // 停在上面不會自己打開或關上，第二下點擊才關。
    fireEvent.pointerMove(trigger, { pointerType: "mouse" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

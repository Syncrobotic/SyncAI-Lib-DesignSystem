import { fireEvent, render, screen } from "@testing-library/react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";
import { ScrollArea, ScrollFade } from "./scroll-area";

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

/** jsdom 不排版，捲動的尺寸要自己給。 */
function setScroll(el: HTMLElement, values: Record<string, number>) {
  for (const [key, value] of Object.entries(values)) Object.defineProperty(el, key, { configurable: true, value });
}

describe("ScrollArea", () => {
  it("is a focusable region the keyboard can scroll", () => {
    render(
      <ScrollArea aria-label="Robot log" className="h-40">
        <p>Waypoint reached</p>
      </ScrollArea>,
    );
    expect(screen.getByLabelText("Robot log")).toBeInTheDocument();
    expect(screen.getByText("Waypoint reached").closest("[data-slot=scroll-area-viewport]")).toHaveAttribute("tabindex", "0");
  });
});

describe("ScrollFade", () => {
  it("fades only the edges with content hidden past them", () => {
    render(<ScrollFade data-testid="fade">rows</ScrollFade>);
    const el = screen.getByTestId("fade");
    setScroll(el, { scrollTop: 0, clientHeight: 100, scrollHeight: 300, scrollLeft: 0, clientWidth: 100, scrollWidth: 100 });
    fireEvent.scroll(el);
    expect(el).toHaveAttribute("data-edges", "bottom");

    setScroll(el, { scrollTop: 200 });
    fireEvent.scroll(el);
    expect(el).toHaveAttribute("data-edges", "top");
  });
});

describe("Resizable", () => {
  it("draws a separator per handle along the group's axis, with a grip when asked", () => {
    render(
      <ResizablePanelGroup orientation="vertical" style={{ height: 200 }}>
        <ResizablePanel defaultSize={40} minSize={20}>
          Robots
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>Map</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    expect(handle.querySelector("[data-slot=resizable-grip]")).not.toBeNull();
    expect(screen.getByText("Robots")).toBeInTheDocument();
  });

  it("turns a click on a step into the arrow key for that side", () => {
    render(
      <ResizablePanelGroup style={{ width: 400 }}>
        <ResizablePanel defaultSize={40}>Robots</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Map</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = screen.getByRole("separator");
    const keys: string[] = [];
    // Capture runs first at the target; stop it there, since jsdom has no layout for the library to step.
    handle.addEventListener(
      "keydown",
      (event) => {
        keys.push(event.key);
        event.stopImmediatePropagation();
      },
      { capture: true },
    );
    const [back, forward] = handle.querySelectorAll<HTMLButtonElement>("[data-slot=resizable-steps] button");
    fireEvent.click(back);
    fireEvent.click(forward);
    expect(keys).toEqual(["ArrowLeft", "ArrowRight"]);
  });
});

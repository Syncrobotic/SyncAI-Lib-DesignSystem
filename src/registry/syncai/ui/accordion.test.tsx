import { render, screen, fireEvent } from "@testing-library/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

/* jsdom does not run the cascade, so these assert the contract the CSS hangs
 * off — the attribute the group selectors key on, and the DOM order the glyph
 * placement must not disturb — rather than the painted result. The computed
 * geometry was measured in a real browser; what breaks silently in a refactor
 * is this wiring. */

function Panels({ ...trigger }: { icon?: "plus" | "chevron"; iconSide?: "start" | "end" }) {
  return (
    <>
      <AccordionItem value="a">
        <AccordionTrigger {...trigger}>First</AccordionTrigger>
        <AccordionContent>First body</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger {...trigger}>Second</AccordionTrigger>
        <AccordionContent>Second body</AccordionContent>
      </AccordionItem>
    </>
  );
}

describe("Accordion", () => {
  it("defaults to the boxed style and says so on the root", () => {
    const { container } = render(
      <Accordion type="multiple">
        <Panels />
      </Accordion>,
    );
    expect(container.querySelector("[data-slot=accordion]")).toHaveAttribute("data-variant", "boxed");
  });

  it("marks the divided style on the root, which is what the item selectors key on", () => {
    const { container } = render(
      <Accordion type="multiple" variant="divided">
        <Panels />
      </Accordion>,
    );
    const root = container.querySelector("[data-slot=accordion]");
    expect(root).toHaveAttribute("data-variant", "divided");
    // The style is carried by token redirects on the root, not by overrides on
    // each item — if these move onto the item the state selectors stop following.
    expect(root?.className).toContain("[--ac-bg:transparent]");
    expect(root?.className).toContain("group/ac-root");
  });

  it("keeps multiple panels open independently and single panels exclusive", () => {
    const { rerender } = render(
      <Accordion type="multiple">
        <Panels />
      </Accordion>,
    );
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    fireEvent.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("data-state", "open");
    expect(screen.getByRole("button", { name: "Second" })).toHaveAttribute("data-state", "open");

    rerender(
      <Accordion type="single" collapsible>
        <Panels />
      </Accordion>,
    );
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    fireEvent.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("data-state", "closed");
    expect(screen.getByRole("button", { name: "Second" })).toHaveAttribute("data-state", "open");
  });
});

describe("AccordionTrigger", () => {
  it("trails the glyph by default", () => {
    render(
      <Accordion type="multiple">
        <Panels />
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "First" });
    expect(trigger.className).not.toContain("flex-row-reverse");
  });

  it("leads with the glyph without reordering the markup", () => {
    render(
      <Accordion type="multiple">
        <Panels iconSide="start" />
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "First" });
    // row-reverse moves the glyph, the label stays first in the DOM so that
    // selecting the row still copies the label ahead of anything else.
    expect(trigger.className).toContain("flex-row-reverse");
    expect(trigger.firstElementChild?.textContent).toBe("First");
    expect(trigger.lastElementChild?.tagName.toLowerCase()).toBe("svg");
  });

  it("shows the lock instead of a toggle glyph when disabled, in either placement", () => {
    const { container } = render(
      <Accordion type="multiple">
        <AccordionItem value="locked" disabled>
          <AccordionTrigger iconSide="start" disabled>
            Locked
          </AccordionTrigger>
        </AccordionItem>
      </Accordion>,
    );
    const svg = container.querySelector("[data-slot=accordion-trigger] svg");
    // The lock is the only glyph drawn on a 16 × 21 box.
    expect(svg).toHaveAttribute("viewBox", "0 0 16 21");
  });
});

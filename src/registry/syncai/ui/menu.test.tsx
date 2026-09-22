import { cleanup, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { Menu, MenuItem, menuItemClass, menuItemDestructiveClass } from "./menu";

/* Menu owns the skin; DropdownMenu mounts it in a popper. The two drifted
 * apart once already — Menu kept the generic popover look while Dropdown was
 * taken to the Figma spec — so these lock the rows together rather than
 * asserting particular colours, which belong to the tokens. */

function dropdownRow(props: React.ComponentProps<typeof DropdownMenuItem> = {}) {
  cleanup();
  render(
    <DropdownMenu open modal={false}>
      <DropdownMenuTrigger>open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem {...props}>刪除</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  return screen.getByText("刪除");
}

function menuRow(props: React.ComponentProps<typeof MenuItem> = {}) {
  cleanup();
  render(
    <Menu>
      <MenuItem {...props}>刪除</MenuItem>
    </Menu>,
  );
  return screen.getByText("刪除");
}

/** The classes that decide what a row looks like, minus the ones about where
 *  it sits — padding, inset, the popper's own animation hooks. */
function stateClasses(el: HTMLElement) {
  return el.className
    .split(/\s+/)
    .filter((c) => /^(hover:|active:|focus-visible:|data-\[highlighted\]|data-\[state=active\]|data-\[disabled\])/.test(c))
    .sort();
}

describe("menu rows", () => {
  it("wears the same states in a Menu and in a DropdownMenu", () => {
    const inMenu = stateClasses(menuRow());
    const inDropdown = stateClasses(dropdownRow());

    expect(inMenu.length).toBeGreaterThan(0);
    expect(inDropdown).toEqual(inMenu);
  });

  it("lets the pressed fill outrank the highlight", () => {
    // Radix keeps data-highlighted on a row for as long as the pointer is on
    // it, so the plain `active:` rules tie with it on specificity and lose on
    // order: the row kept the hover tint while its label had already gone
    // white. Only the compound beats it.
    for (const cls of [menuItemClass, menuItemDestructiveClass]) {
      expect(cls).toMatch(/data-\[highlighted\]:active:bg-/);
      expect(cls).toMatch(/data-\[highlighted\]:active:text-/);
    }
  });

  it("keeps a destructive row in the destructive ramp in both", () => {
    const inMenu = stateClasses(menuRow({ variant: "destructive" }));
    const inDropdown = stateClasses(dropdownRow({ variant: "destructive" }));
    expect(inDropdown).toEqual(inMenu);
    // Not every state class has to be restated — the disabled pair and the
    // ring's width carry no colour — but none of the brand's may survive, or
    // the row highlights or presses in purple under a red label.
    expect(inMenu.filter((c) => c.includes("--menu-item-"))).toEqual([]);
  });
});

import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuAnchor,
} from "@/registry/syncrobotic/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"

afterEach(cleanup)

const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 10))
  })

function Canvas({ anchor, onOpenChange }: { anchor: ContextMenuAnchor; onOpenChange?: (o: boolean) => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Shape 3</button>
      <ContextMenu
        open={open}
        anchor={anchor}
        onOpenChange={(o) => {
          setOpen(o)
          onOpenChange?.(o)
        }}
      >
        <ContextMenuContent>
          <ContextMenuItem>
            Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuCheckboxItem checked>Locked</ContextMenuCheckboxItem>
          <ContextMenuRadioGroup value="box">
            <ContextMenuRadioItem value="box">Box</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Label as</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Person</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </>
  )
}

describe("ContextMenu opened at an anchor", () => {
  it("opens only when the caller says, at the point, with the same parts", async () => {
    render(<Canvas anchor={{ x: 120, y: 80 }} />)
    expect(screen.queryByRole("menu")).toBeNull()
    const shape = screen.getByRole("button", { name: "Shape 3" })
    shape.focus()
    fireEvent.click(shape)
    await flush()
    const menu = screen.getByRole("menu")
    expect(menu.getAttribute("data-slot")).toBe("context-menu-content")
    expect(menu.hasAttribute("aria-labelledby")).toBe(false)
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" }).getAttribute("aria-checked")).toBe("true")
    expect(screen.getByRole("menuitemradio", { name: "Box" }).getAttribute("aria-checked")).toBe("true")
    expect(screen.getByRole("menuitem", { name: "Label as" }).getAttribute("aria-haspopup")).toBe("menu")
    const anchor = document.querySelector<HTMLElement>("[data-slot=context-menu-anchor]")!
    expect([anchor.style.left, anchor.style.top, anchor.style.width]).toEqual(["120px", "80px", "0px"])
  })

  it("focuses the first item when a key opened it, even if the root mounts with that key press", async () => {
    fireEvent.keyDown(document, { key: "F10", shiftKey: true })
    render(
      <ContextMenu open anchor={{ x: 10, y: 10 }}>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    await flush()
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Copy" }))
  })

  it("renders a ContextMenuTrigger under an anchored root as its child, opening nothing", async () => {
    render(
      <ContextMenu open={false} anchor={{ x: 10, y: 10 }}>
        <ContextMenuTrigger asChild>
          <button>Shape 1</button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    const shape = screen.getByRole("button", { name: "Shape 1" })
    expect(shape.getAttribute("data-slot")).toBe("context-menu-trigger")
    fireEvent.contextMenu(shape)
    await flush()
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("takes a rect: the anchor covers it", async () => {
    render(<Canvas anchor={new DOMRect(10, 20, 30, 40)} />)
    const a = document.querySelector<HTMLElement>("[data-slot=context-menu-anchor]")!
    expect([a.style.left, a.style.top, a.style.width, a.style.height]).toEqual(["10px", "20px", "30px", "40px"])
  })

  it("Esc closes it and focus returns to what had it before opening", async () => {
    const onOpenChange = vi.fn()
    render(<Canvas anchor={{ x: 10, y: 10 }} onOpenChange={onOpenChange} />)
    const shape = screen.getByRole("button", { name: "Shape 3" })
    shape.focus()
    fireEvent.click(shape)
    await flush()
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" })
    await flush()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.queryByRole("menu")).toBeNull()
    expect(document.activeElement).toBe(shape)
  })
})

describe("Ticks and shortcuts", () => {
  it("puts the tick first and the shortcut last, in both menus", async () => {
    render(
      <DropdownMenu open modal={false}>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>
            Grid <DropdownMenuShortcut>G</DropdownMenuShortcut>
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem>
            Copy <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await flush()
    const row = screen.getByRole("menuitemcheckbox", { name: /Grid/ })
    expect(row.firstElementChild!.querySelector("svg")).toBeTruthy()
    expect(row.lastElementChild!.textContent).toBe("G")
    expect(row.className).not.toContain("pr-8")
  })

  it("insets plain rows, sub triggers and labels only in a panel with tick rows (the panel decides by CSS)", async () => {
    const inset =
      "group-has-[[role=menuitemcheckbox],[role=menuitemradio]]/menu:not-has-[>svg:first-child]:pl-[calc(var(--spacing)*9)]"
    render(
      <DropdownMenu open modal={false}>
        <DropdownMenuContent>
          <DropdownMenuLabel>View</DropdownMenuLabel>
          <DropdownMenuItem>Copy</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked>Grid</DropdownMenuCheckboxItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await flush()
    expect(screen.getByRole("menu").className).toContain("group/menu")
    expect(screen.getByRole("menuitem", { name: "Copy" }).className.split(" ")).toContain(inset)
    expect(screen.getByRole("menuitem", { name: "Export" }).className.split(" ")).toContain(inset)
    expect(screen.getByText("View").className.split(" ")).toContain(inset)
    expect(screen.getByRole("menuitemcheckbox", { name: "Grid" }).className.split(" ")).not.toContain(inset)
  })
})

describe("DropdownMenu submenus", () => {
  it("has a sub trigger with a chevron that opens its panel with →", async () => {
    render(
      <DropdownMenu open modal={false}>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>CSV</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await flush()
    const sub = screen.getByRole("menuitem", { name: "Export" })
    expect(sub.getAttribute("aria-haspopup")).toBe("menu")
    expect(sub.querySelector("svg")).toBeTruthy()
    sub.focus()
    fireEvent.keyDown(sub, { key: "ArrowRight" })
    await flush()
    expect(screen.getByRole("menuitem", { name: "CSV" })).toBeTruthy()
    expect(document.querySelector("[data-slot=dropdown-menu-sub-content]")).toBeTruthy()
  })
})

describe("ContextMenu closing", () => {
  function Loose() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>Shape 3</button>
        <div role="menu">
          <button role="menuitem">Other menu item</button>
        </div>
        <ContextMenu open={open} anchor={{ x: 10, y: 10 }} onOpenChange={setOpen} modal={false}>
          <ContextMenuContent aria-label="Shape">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </>
    )
  }
  const shapeMenu = () => screen.queryByRole("menu", { name: "Shape" })

  it("closes when the page scrolls, not when the menu itself does", async () => {
    render(<Loose />)
    fireEvent.click(screen.getByRole("button", { name: "Shape 3" }))
    await flush()
    fireEvent.scroll(shapeMenu()!)
    await flush()
    expect(shapeMenu()).not.toBeNull()
    fireEvent.scroll(window)
    await flush()
    expect(shapeMenu()).toBeNull()
  })

  it("closes on scroll when opened by right-click too", async () => {
    render(
      <ContextMenu modal={false}>
        <ContextMenuTrigger>Row</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByText("Row"))
    await flush()
    expect(screen.queryByRole("menu")).not.toBeNull()
    fireEvent.scroll(document)
    await flush()
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("leaves focus in a menu opened in the tick before this one hands it back", async () => {
    render(
      <>
        <button>Before</button>
        <div role="menu">
          <button role="menuitem">Next menu item</button>
        </div>
        <ContextMenu>
          <ContextMenuTrigger>Row</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </>,
    )
    // A modal menu hides the rest of the page from the accessibility tree, so find it first.
    const next = screen.getByRole("menuitem", { name: "Next menu item" })
    screen.getByRole("button", { name: "Before" }).focus()
    fireEvent.contextMenu(screen.getByText("Row"))
    await flush()
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Copy" }), { key: "Escape" })
    act(() => next.focus())
    await flush()
    expect(document.activeElement).toBe(next)
  })
})

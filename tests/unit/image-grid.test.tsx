import * as React from "react"
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ImageGrid, type ImageGridHandle, type ImageGridItem } from "@/registry/syncrobotic/ui/image-grid"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/registry/syncrobotic/ui/sheet"

afterEach(cleanup)

const items: ImageGridItem[] = ["a", "b", "c"].map((id, i) => ({
  id,
  src: `data:image/gif;base64,R0lGODlhAQABAAAAACw=#${id}`,
  alt: `Frame ${i + 1}`,
  name: `${id}.jpg`,
}))

describe("ImageGrid", () => {
  it("loads lazily, and a skeleton stands in while loading", () => {
    const { rerender } = render(<ImageGrid label="Frames" items={items} />)
    for (const img of screen.getAllByRole("img")) expect(img.getAttribute("loading")).toBe("lazy")
    rerender(<ImageGrid label="Frames" items={[]} loading loadingCount={5} />)
    expect(screen.getByRole("status").textContent).toBe("Loading pictures")
    expect(screen.getByRole("list", { name: "Frames" }).children).toHaveLength(5)
  })

  it("picks one as a radio group: one Tab stop, the arrows move and pick, picking again keeps it", () => {
    const one = vi.fn()
    render(<ImageGrid label="Frames" items={items} selection="single" onSelectedChange={one} />)
    expect(screen.getByRole("radiogroup", { name: "Frames" })).toBeTruthy()
    const radios = screen.getAllByRole("radio")
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1])
    fireEvent.click(screen.getByRole("radio", { name: "Frame 1" }))
    fireEvent.click(screen.getByRole("radio", { name: "Frame 2" }))
    expect(one).toHaveBeenLastCalledWith(["b"])
    expect(screen.getByRole("radio", { name: "Frame 2" }).getAttribute("aria-checked")).toBe("true")
    expect(screen.getByRole("radio", { name: "Frame 1" }).getAttribute("aria-checked")).toBe("false")
    expect(screen.getAllByRole("radio").map((r) => r.tabIndex)).toEqual([-1, 0, -1])
    one.mockClear()
    fireEvent.click(screen.getByRole("radio", { name: "Frame 2" }))
    expect(one).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole("radio", { name: "Frame 2" }), { key: "ArrowRight" })
    expect(one).toHaveBeenLastCalledWith(["c"])
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Frame 3" }))
    fireEvent.keyDown(screen.getByRole("radio", { name: "Frame 3" }), { key: "Home" })
    expect(one).toHaveBeenLastCalledWith(["a"])
  })

  it("picks many with toggles (aria-pressed)", () => {
    const many = vi.fn()
    render(<ImageGrid label="Frames" items={items} selection="multiple" onSelectedChange={many} />)
    fireEvent.click(screen.getByRole("button", { name: "Frame 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Frame 3" }))
    expect(many).toHaveBeenLastCalledWith(["a", "c"])
    expect(screen.getByRole("button", { name: "Frame 3" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("shows the file name when a picture cannot load", () => {
    render(<ImageGrid label="Frames" items={items} />)
    fireEvent.error(screen.getByRole("img", { name: "Frame 2" }))
    expect(screen.getByRole("button", { name: "Could not load: b.jpg" })).toBeTruthy()
  })

  it("keeps a hidden picture unloaded until someone asks", () => {
    const seen = vi.fn()
    render(
      <ImageGrid
        label="Frames"
        items={items.map((x) => (x.id === "b" ? { ...x, restricted: true, reason: "T2 · faces" } : x))}
        onReveal={seen}
      />,
    )
    expect(screen.queryByRole("img", { name: "Frame 2" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /Show picture/ }))
    expect(seen).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }))
    expect(screen.getByRole("img", { name: "Frame 2" })).toBeTruthy()
  })

  it("opens a lightbox that says where it is, moves with the arrows and returns focus to the last picture's tile", async () => {
    render(<ImageGrid label="Frames" items={items} />)
    const first = screen.getByRole("button", { name: "Frame 1" })
    first.focus()
    fireEvent.click(first)
    const dialog = screen.getByRole("dialog")
    expect(dialog.textContent).toContain("1 of 3")
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "ArrowRight" })
    expect(screen.getByRole("dialog").textContent).toContain("2 of 3")
    expect(screen.getByRole("heading", { name: "b.jpg" })).toBeTruthy()
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Frame 2" }))
  })

  it("with onOpen, a tile calls it with the item and its index instead of opening the lightbox", () => {
    const onOpen = vi.fn()
    render(<ImageGrid label="Frames" items={items} onOpen={onOpen} />)
    const second = screen.getByRole("button", { name: "Frame 2" })
    expect(second.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(second)
    expect(onOpen).toHaveBeenCalledWith(items[1], 1)
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("with onOpen, tiles open even with the lightbox off, and the corner button calls it while picking", () => {
    const onOpen = vi.fn()
    const { rerender } = render(<ImageGrid label="Frames" items={items} lightbox={false} onOpen={onOpen} />)
    fireEvent.click(screen.getByRole("button", { name: "Frame 3" }))
    expect(onOpen).toHaveBeenLastCalledWith(items[2], 2)
    rerender(<ImageGrid label="Frames" items={items} selection="multiple" onOpen={onOpen} />)
    fireEvent.click(screen.getByRole("button", { name: "Frame 1" }))
    expect(onOpen).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getAllByRole("button", { name: /a\.jpg/ })[0])
    expect(onOpen).toHaveBeenLastCalledWith(items[0], 0)
  })

  it("with onOpen, restoreFocus() on the grid's ref returns focus to the tile when the app's own dialog closes", async () => {
    function App() {
      const [open, setOpen] = React.useState<ImageGridItem | null>(null)
      const grid = React.useRef<ImageGridHandle>(null)
      return (
        <>
          <ImageGrid ref={grid} label="Frames" items={items} onOpen={(item) => setOpen(item)} />
          <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
            <SheetContent
              onCloseAutoFocus={(e) => {
                e.preventDefault()
                grid.current?.restoreFocus()
              }}
            >
              <SheetTitle>{open?.name}</SheetTitle>
              <SheetDescription>Details</SheetDescription>
            </SheetContent>
          </Sheet>
        </>
      )
    }
    render(<App />)
    const second = screen.getByRole("button", { name: "Frame 2" })
    fireEvent.click(second)
    expect(screen.getByRole("dialog").textContent).toContain("b.jpg")
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(document.activeElement).toBe(second)
  })

  it("restoreFocus() goes back to the corner button that opened it, or to the tile in a removed picture's place", () => {
    const grid = React.createRef<ImageGridHandle>()
    const { rerender } = render(
      <ImageGrid ref={grid} label="Frames" items={items} selection="multiple" onOpen={() => {}} />,
    )
    expect(grid.current!.restoreFocus()).toBe(false)
    const zoom = screen.getByRole("button", { name: "View c.jpg larger" })
    fireEvent.click(zoom)
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(grid.current!.restoreFocus()).toBe(true)
    expect(document.activeElement).toBe(zoom)
    // The picture was deleted from the app's sheet: the tile now last in the grid takes focus.
    rerender(<ImageGrid ref={grid} label="Frames" items={items.slice(0, 2)} selection="multiple" onOpen={() => {}} />)
    expect(grid.current!.restoreFocus()).toBe(true)
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Frame 2" }))
  })

  it("renderTile draws the picture area; the grid keeps the button, its name, the hidden and the failed states", () => {
    const hidden = items.map((item, i) => (i === 2 ? { ...item, restricted: true, reason: "T2 · faces" } : item))
    let fail: (() => void) | undefined
    render(
      <ImageGrid
        label="Frames"
        items={hidden}
        renderTile={(item, { onError }) => {
          if (item.id === "b") fail = onError
          return <span data-testid={`face-${item.id}`}>boxes on {item.name}</span>
        }}
      />,
    )
    // The face replaces the picture, inside the grid's own button, named by the item's alt.
    const first = screen.getByRole("button", { name: "Frame 1" })
    expect(first.getAttribute("data-slot")).toBe("image-grid-item")
    expect(first.contains(screen.getByTestId("face-a"))).toBe(true)
    expect(first.querySelector("img")).toBeNull()
    // A hidden picture stays behind the placeholder: its face is not drawn.
    expect(screen.queryByTestId("face-c")).toBeNull()
    expect(screen.getByRole("button", { name: /Show picture/ }).getAttribute("data-slot")).toBe("image-grid-reveal")
    // The face says its picture failed: the tile shows the grid's failed state, with the file name.
    act(() => fail!())
    expect(screen.queryByTestId("face-b")).toBeNull()
    expect(screen.getByRole("button", { name: "Could not load: b.jpg" })).toBeTruthy()
  })

  describe("multiple-on-demand", () => {
    const four: ImageGridItem[] = ["a", "b", "c", "d"].map((id, i) => ({
      id,
      src: `data:image/gif;base64,R0lGODlhAQABAAAAACw=#${id}`,
      alt: `Frame ${i + 1}`,
      name: `${id}.jpg`,
    }))
    const live = () => document.querySelector("[aria-live=polite]")!.textContent

    it("opens a picture while nothing is picked, as none does; the corner check picks and starts picking", () => {
      const onOpen = vi.fn()
      const picked = vi.fn()
      render(
        <ImageGrid
          label="Frames"
          items={four}
          selection="multiple-on-demand"
          onOpen={onOpen}
          onSelectedChange={picked}
        />,
      )
      const tile = screen.getByRole("button", { name: "Frame 2" })
      expect(tile.getAttribute("aria-haspopup")).toBe("dialog")
      expect(tile.hasAttribute("aria-pressed")).toBe(false)
      expect(screen.queryByRole("button", { name: /larger/ })).toBeNull()
      fireEvent.click(tile)
      expect(onOpen).toHaveBeenLastCalledWith(four[1], 1)
      expect(picked).not.toHaveBeenCalled()
      expect(live()).toBe("")

      const check = screen.getByRole("button", { name: "Pick b.jpg" })
      expect(check.getAttribute("aria-pressed")).toBe("false")
      check.focus()
      fireEvent.click(check)
      expect(picked).toHaveBeenLastCalledWith(["b"])
      // Picking: tiles are toggles, the checks give way to the corner buttons that open, and focus is on the picked tile.
      expect(screen.queryByRole("button", { name: /^Pick / })).toBeNull()
      expect(tile.getAttribute("aria-pressed")).toBe("true")
      expect(tile.hasAttribute("aria-haspopup")).toBe(false)
      expect(document.activeElement).toBe(tile)
      expect(live()).toBe("Picking pictures")
      fireEvent.click(screen.getByRole("button", { name: "View d.jpg larger" }))
      expect(onOpen).toHaveBeenLastCalledWith(four[3], 3)
    })

    it("toggles while picking, picks a range with Shift, and stops picking when the last pick is cleared", () => {
      const picked = vi.fn()
      render(
        <ImageGrid label="Frames" items={four} selection="multiple-on-demand" lightbox onSelectedChange={picked} />,
      )
      fireEvent.click(screen.getByRole("button", { name: "Pick a.jpg" }))
      fireEvent.click(screen.getByRole("button", { name: "Frame 4" }), { shiftKey: true })
      expect(picked).toHaveBeenLastCalledWith(["a", "b", "c", "d"])
      for (const name of ["Frame 4", "Frame 3", "Frame 2"]) fireEvent.click(screen.getByRole("button", { name }))
      expect(picked).toHaveBeenLastCalledWith(["a"])
      expect(screen.queryByRole("dialog")).toBeNull()
      fireEvent.click(screen.getByRole("button", { name: "Frame 1" }))
      expect(picked).toHaveBeenLastCalledWith([])
      expect(live()).toBe("Stopped picking")
      // Back to opening: the tile opens the lightbox and the checks return.
      expect(screen.getByRole("button", { name: "Frame 1" }).hasAttribute("aria-pressed")).toBe(false)
      expect(screen.getAllByRole("button", { name: /^Pick / })).toHaveLength(4)
      fireEvent.click(screen.getByRole("button", { name: "Frame 1" }))
      expect(screen.getByRole("dialog").textContent).toContain("1 of 4")
    })

    it("is controlled through selected, like multiple", () => {
      const { rerender } = render(
        <ImageGrid label="Frames" items={four} selection="multiple-on-demand" selected={["c"]} />,
      )
      expect(screen.getByRole("button", { name: "Frame 3" }).getAttribute("aria-pressed")).toBe("true")
      expect(screen.queryByRole("button", { name: /^Pick / })).toBeNull()
      rerender(<ImageGrid label="Frames" items={four} selection="multiple-on-demand" selected={[]} />)
      expect(screen.getAllByRole("button", { name: /^Pick / })).toHaveLength(4)
    })

    it("puts each check in the Tab order after its tile, hidden with a mouse only until hovered or focused", () => {
      render(<ImageGrid label="Frames" items={four} selection="multiple-on-demand" />)
      const buttons = screen.getAllByRole("button")
      expect(buttons.slice(0, 2)).toEqual([
        screen.getByRole("button", { name: "Frame 1" }),
        screen.getByRole("button", { name: "Pick a.jpg" }),
      ])
      for (const b of buttons) expect(b.tabIndex).toBe(0)
      const check = screen.getByRole("button", { name: "Pick a.jpg" })
      // Opacity only behind a fine-pointer query: always shown on touch, and never display:none, so focus reaches it.
      const hide = check.className.split(" ").filter((c) => c.includes("opacity-0"))
      expect(hide).toEqual([
        "[@media(pointer:fine)_and_(not_(any-pointer:coarse))]:not-group-hover/tile:not-group-focus-within/tile:opacity-0",
      ])
      expect(check.className).toContain("size-(--h-sm)")
      expect(check.className).toContain("motion-reduce:transition-none")
      // Unpicked looks unpicked: an empty box, no check glyph (icon or text), on every tile.
      for (const c of screen.getAllByRole("button", { name: /^Pick / })) {
        expect(c.querySelector("svg, img")).toBeNull()
        expect(c.textContent).toBe("")
      }
    })
  })

  it("leaves the other modes as they were: no checks, no live region, no range", () => {
    const many = vi.fn()
    for (const selection of ["none", "single", "multiple"] as const) {
      const { unmount } = render(<ImageGrid label="Frames" items={items} selection={selection} />)
      expect(screen.queryByRole("button", { name: /^Pick / })).toBeNull()
      expect(document.querySelector("[aria-live]")).toBeNull()
      unmount()
    }
    render(<ImageGrid label="Frames" items={items} selection="multiple" onSelectedChange={many} />)
    fireEvent.click(screen.getByRole("button", { name: "Frame 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Frame 3" }), { shiftKey: true })
    expect(many).toHaveBeenLastCalledWith(["a", "c"])
  })
})

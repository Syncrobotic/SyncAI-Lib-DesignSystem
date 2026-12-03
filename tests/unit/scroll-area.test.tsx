// What a product relies on from ScrollArea: a viewport the keyboard can reach, the scrollbars its orientation asks
// for, and with `fade`, an edge that fades only while content is hidden past it.
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ScrollArea } from "@/registry/syncrobotic/ui/scroll-area"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const viewportOf = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!
const bars = (c: HTMLElement) =>
  [...c.querySelectorAll("[data-slot=scroll-area-scrollbar]")].map((b) => b.getAttribute("data-orientation"))

// happy-dom has no layout: a box 100 px long with 300 px of content, scrolled to `pos`.
function lay(axis: "x" | "y", pos: () => number) {
  const [size, client, scroll] =
    axis === "y"
      ? (["scrollHeight", "clientHeight", "scrollTop"] as const)
      : (["scrollWidth", "clientWidth", "scrollLeft"] as const)
  vi.spyOn(HTMLElement.prototype, size, "get").mockReturnValue(300)
  vi.spyOn(HTMLElement.prototype, client, "get").mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, scroll, "get").mockImplementation(pos)
}
const fades = (v: HTMLElement) => [v.style.getPropertyValue("--fade-start"), v.style.getPropertyValue("--fade-end")]

describe("ScrollArea", () => {
  it("draws the scrollbars its orientation asks for", () => {
    const { container, rerender } = render(<ScrollArea type="always">rows</ScrollArea>)
    expect(bars(container)).toEqual(["vertical"])
    rerender(
      <ScrollArea type="always" orientation="horizontal">
        rows
      </ScrollArea>,
    )
    expect(bars(container)).toEqual(["horizontal"])
    rerender(
      <ScrollArea type="always" orientation="both">
        rows
      </ScrollArea>,
    )
    expect(bars(container)).toEqual(["vertical", "horizontal"])
  })

  it("sideways, it takes its container's width instead of growing with its content", () => {
    const { container } = render(<ScrollArea orientation="horizontal">tiles</ScrollArea>)
    const root = container.querySelector("[data-slot=scroll-area]")!
    expect(root.className).toContain("max-w-full")
  })

  it("without fade, sets no fade and no mask", () => {
    const { container } = render(<ScrollArea viewportClassName="p-2">rows</ScrollArea>)
    const v = viewportOf(container)
    expect(v.getAttribute("style") ?? "").not.toContain("--fade")
    expect(v.className).not.toContain("mask-image")
    expect(v.className).toContain("p-2")
    expect(v.getAttribute("tabindex")).toBe("0")
  })

  it("fades only the end at the top, both in the middle, only the start at the bottom", () => {
    let pos = 0
    lay("y", () => pos)
    const { container } = render(<ScrollArea fade>rows</ScrollArea>)
    const v = viewportOf(container)
    expect(v.className).toContain("to_bottom")
    expect(fades(v)).toEqual(["0rem", "1.5rem"])
    pos = 100
    act(() => {
      fireEvent.scroll(v)
    })
    expect(fades(v)).toEqual(["1.5rem", "1.5rem"])
    pos = 200
    act(() => {
      fireEvent.scroll(v)
    })
    expect(fades(v)).toEqual(["1.5rem", "0rem"])
  })

  it("sideways, the fade follows the horizontal scroll", () => {
    let pos = 200
    lay("x", () => pos)
    const { container } = render(
      <ScrollArea fade orientation="horizontal">
        chips
      </ScrollArea>,
    )
    const v = viewportOf(container)
    expect(v.className).toContain("to_right")
    expect(fades(v)).toEqual(["1.5rem", "0rem"])
    pos = 0
    act(() => {
      fireEvent.scroll(v)
    })
    expect(fades(v)).toEqual(["0rem", "1.5rem"])
  })

  it("content that fits fades no edge", () => {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100)
    const { container } = render(<ScrollArea fade>one row</ScrollArea>)
    expect(fades(viewportOf(container))).toEqual(["0rem", "0rem"])
  })

  it("stops listening once unmounted", () => {
    const remove = vi.spyOn(HTMLElement.prototype, "removeEventListener")
    const { unmount } = render(<ScrollArea fade>rows</ScrollArea>)
    unmount()
    expect(remove.mock.calls.some(([type]) => type === "scroll")).toBe(true)
  })
})

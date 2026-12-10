import * as React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ItemStrip, type ItemStripItem } from "@/registry/syncrobotic/ui/item-strip"
import { TooltipProvider } from "@/registry/syncrobotic/ui/tooltip"

afterEach(cleanup)

const items: ItemStripItem[] = [
  { key: "a", label: "Q1", state: "done" },
  { key: "b", label: "Q2", state: "changed" },
  { key: "c", label: "Q3" },
]

function setup(props: Partial<React.ComponentProps<typeof ItemStrip>> = {}) {
  const onCurrentChange = vi.fn()
  render(
    <TooltipProvider>
      <ItemStrip items={items} current="b" onCurrentChange={onCurrentChange} {...props} />
    </TooltipProvider>,
  )
  return onCurrentChange
}

describe("ItemStrip", () => {
  it("renders nothing for one item", () => {
    const { container } = render(<ItemStrip items={[items[0]!]} current="a" onCurrentChange={() => {}} />)
    expect(container.innerHTML).toBe("")
  })

  it("names the position and each segment with its state; the current one is aria-current", () => {
    setup()
    expect(screen.getByText("2 / 3")).toBeTruthy()
    const segs = screen.getAllByRole("button", { name: /^Q\d/ })
    expect(segs.map((s) => s.getAttribute("aria-label"))).toEqual(["Q1, Done", "Q2, Changed", "Q3, Not started"])
    expect(segs[1]!.getAttribute("aria-current")).toBe("step")
    expect(segs[1]!.querySelector("span")!.className).toContain("bg-foreground")
    expect(segs[0]!.querySelector("span")!.className).toContain("bg-success")
    expect(segs[2]!.querySelector("span")!.className).toContain("bg-track")
  })

  it("previous and next pick the neighbour, disabled at the ends", () => {
    const pick = setup()
    fireEvent.click(screen.getByRole("button", { name: "Next item" }))
    expect(pick).toHaveBeenLastCalledWith("c")
    fireEvent.click(screen.getByRole("button", { name: "Previous item" }))
    expect(pick).toHaveBeenLastCalledWith("a")
    cleanup()
    setup({ current: "c" })
    expect((screen.getByRole("button", { name: "Next item" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("is one Tab stop; arrows move focus, Enter picks", () => {
    const pick = setup()
    const segs = screen.getAllByRole("button", { name: /^Q\d/ })
    expect(segs.map((s) => s.tabIndex)).toEqual([-1, 0, -1])
    segs[1]!.focus()
    fireEvent.keyDown(segs[1]!, { key: "ArrowRight" })
    expect(document.activeElement).toBe(segs[2])
    fireEvent.keyDown(segs[2]!, { key: "Home" })
    expect(document.activeElement).toBe(segs[0])
    expect(pick).not.toHaveBeenCalled()
    fireEvent.click(segs[0]!)
    expect(pick).toHaveBeenCalledWith("a")
  })

  it("binds the page-wide keys when given, quiet without them", () => {
    const pick = setup({ keys: { previous: "ArrowUp", next: "ArrowDown" } })
    fireEvent.keyDown(window, { key: "ArrowDown" })
    expect(pick).toHaveBeenLastCalledWith("c")
    expect(screen.getByRole("button", { name: "Next item" }).getAttribute("aria-keyshortcuts")).toBe("ArrowDown")
    cleanup()
    const quiet = setup()
    fireEvent.keyDown(window, { key: "ArrowDown" })
    expect(quiet).not.toHaveBeenCalled()
  })
})

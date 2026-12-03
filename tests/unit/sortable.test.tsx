import * as React from "react"
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Sortable, SortableHandle, SortableItem, type SortableLabels } from "@/registry/syncrobotic/ui/sortable"

afterEach(cleanup)

function Route({
  layout,
  labels,
  onChange,
}: {
  layout?: "list" | "grid"
  labels?: Partial<SortableLabels>
  onChange?: (next: string[]) => void
}) {
  const [stops, setStops] = React.useState(["a", "b", "c"])
  return (
    <Sortable
      value={stops}
      onValueChange={(next) => {
        setStops(next)
        onChange?.(next)
      }}
      getId={(x) => x}
      getLabel={(x) => `Stop ${x.toUpperCase()}`}
      layout={layout}
      labels={labels}
    >
      {stops.map((x) => (
        <SortableItem key={x} id={x}>
          <SortableHandle label={`Move ${x}`} />
          <span>Stop {x.toUpperCase()}</span>
        </SortableItem>
      ))}
    </Sortable>
  )
}

// A press and release in place, as a mouse click or a quick tap makes it: under dnd-kit's 4 px and 150 ms, so no drag.
function tap(el: HTMLElement, pointerType: "mouse" | "touch") {
  fireEvent.pointerDown(el, { pointerType, button: 0, isPrimary: true, clientX: 10, clientY: 10 })
  fireEvent.pointerUp(el, { pointerType, button: 0, isPrimary: true, clientX: 10, clientY: 10 })
  fireEvent.click(el, { detail: 1 })
}

const order = () => screen.getAllByText(/^Stop [A-C]$/).map((el) => el.textContent)

describe("Sortable with a single pointer (WCAG 2.5.7)", () => {
  it.each(["mouse", "touch"] as const)(
    "a %s tap on a handle opens Move up and Move down, and moves the item one place",
    async (pointerType) => {
      const onChange = vi.fn()
      render(<Route onChange={onChange} />)
      const handle = screen.getByRole("button", { name: "Move b" })
      await act(async () => tap(handle, pointerType))
      expect(await screen.findByRole("menuitem", { name: "Move up" })).toBeTruthy()
      await act(async () => {
        fireEvent.click(screen.getByRole("menuitem", { name: "Move down" }))
        // The menu hands focus back once it has gone, a task later.
        await new Promise((r) => setTimeout(r, 0))
      })
      expect(onChange).toHaveBeenCalledWith(["a", "c", "b"])
      expect(order()).toEqual(["Stop A", "Stop C", "Stop B"])
      // Said as a drag's move is, and the menu is gone.
      expect(document.body.textContent).toContain("Stop B moved to position 3 of 3.")
      expect(screen.queryByRole("menu")).toBeNull()
      // Focus is back on the handle, which moved with its item.
      await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move b" })))
    },
  )

  it("cannot move the first item up or the last down", async () => {
    render(<Route />)
    await act(async () => tap(screen.getByRole("button", { name: "Move a" }), "mouse"))
    expect((await screen.findByRole("menuitem", { name: "Move up" })).hasAttribute("data-disabled")).toBe(true)
    expect(screen.getByRole("menuitem", { name: "Move down" }).hasAttribute("data-disabled")).toBe(false)
    act(() => fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" }))
    // Focus goes back to the handle a task or more later; arriving once the next menu is open, it closed that menu.
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Move a" })))
    await act(async () => tap(screen.getByRole("button", { name: "Move c" }), "mouse"))
    expect((await screen.findByRole("menuitem", { name: "Move down" })).hasAttribute("data-disabled")).toBe(true)
  })

  it("says earlier and later in a grid, and takes translated words", async () => {
    const { unmount } = render(<Route layout="grid" />)
    await act(async () => tap(screen.getByRole("button", { name: "Move b" }), "touch"))
    expect(await screen.findByRole("menuitem", { name: "Move earlier" })).toBeTruthy()
    expect(screen.getByRole("menuitem", { name: "Move later" })).toBeTruthy()
    unmount()
    render(<Route labels={{ moveUp: "上移", moveDown: "下移" }} />)
    await act(async () => tap(screen.getByRole("button", { name: "Move b" }), "mouse"))
    expect(await screen.findByRole("menuitem", { name: "上移" })).toBeTruthy()
    expect(screen.getByRole("menuitem", { name: "下移" })).toBeTruthy()
  })

  it("eases a dropped item into its place from where it was let go, instead of jumping", async () => {
    // jsdom has no layout: each row is 40 px tall, placed by its order in the list (its transform left out, as layout does).
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const li = this.closest("li")
      const top = li ? [...li.parentElement!.children].indexOf(li) * 40 : 0
      return { x: 0, y: top, top, left: 0, right: 300, bottom: top + 40, width: 300, height: 40, toJSON: () => ({}) }
    })
    const animate = vi.fn()
    HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"]
    render(<Route />)
    const handle = screen.getByRole("button", { name: "Move a" })
    handle.focus()
    await act(async () => {
      fireEvent.keyDown(handle, { code: "Space", key: " " })
      await new Promise((r) => setTimeout(r, 50))
    })
    await act(async () => {
      fireEvent.keyDown(handle, { code: "ArrowDown", key: "ArrowDown" })
      await new Promise((r) => setTimeout(r, 50))
    })
    // Let go away from its place: Escape returns it to its own slot, 40 px above where it was held.
    await act(async () => {
      fireEvent.keyDown(handle, { code: "Escape", key: "Escape" })
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(animate).toHaveBeenCalledTimes(1)
    expect(animate.mock.calls[0][0]).toEqual([{ transform: "translate(0px, 40px)" }, { transform: "none" }])
    vi.restoreAllMocks()
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate
  })

  it("keeps the keyboard's drag: Space lifts, and no menu opens", async () => {
    render(<Route />)
    const handle = screen.getByRole("button", { name: "Move b" })
    handle.focus()
    await act(async () => {
      fireEvent.keyDown(handle, { code: "Space", key: " " })
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(handle.closest("li")!.hasAttribute("data-dragging")).toBe(true)
    // A browser may still click the button when Space comes up; that opens no menu.
    fireEvent.click(handle, { detail: 0 })
    expect(screen.queryByRole("menu")).toBeNull()
  })
})

import { act, cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { RotateCw } from "lucide-react"
import { Button } from "@/registry/syncrobotic/ui/button"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("Button loading", () => {
  it.each(["icon", "icon-sm"] as const)("size=%s: the spinner takes the icon's place, in the same box", (size) => {
    vi.useFakeTimers()
    render(
      <Button size={size} loading aria-label="Re-check">
        <RotateCw aria-hidden="true" />
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Re-check" })
    expect(button).toHaveProperty("disabled", true)
    expect(button.getAttribute("aria-busy")).toBe("true")
    act(() => vi.advanceTimersByTime(300))
    const spinner = screen.getByRole("status")
    expect(spinner.classList.contains("absolute")).toBe(true)
    expect(spinner.classList.contains("size-4")).toBe(size === "icon-sm")
    // The icon stays in the layout (keeping the size) but is hidden while the spinner shows.
    expect(button.className).toContain("*:not-[[role=status]]:invisible")
  })

  it("a leading icon: the spinner takes its box, the label stays where it was", () => {
    vi.useFakeTimers()
    render(
      <Button loading>
        <>
          <RotateCw aria-hidden="true" />
          Re-check
        </>
      </Button>,
    )
    const box = document.querySelector<HTMLElement>("[data-slot=button-icon]")!
    // The icon keeps its box, hidden once the spinner shows over it.
    expect(box.querySelector("svg.lucide-rotate-cw")).not.toBeNull()
    expect(box.className).toContain("*:not-[[role=status]]:invisible")
    act(() => vi.advanceTimersByTime(300))
    const spinner = within(box).getByRole("status")
    expect(spinner.classList.contains("absolute")).toBe(true)
    expect(screen.getByRole("button").textContent).toBe("Re-check")
  })

  it("words only: the spinner sits over them, and they keep their width", () => {
    vi.useFakeTimers()
    render(<Button loading>Saving</Button>)
    const button = screen.getByRole("button")
    expect(button.querySelector("[data-slot=button-label]")?.textContent).toBe("Saving")
    expect(button.className).toContain("[&>[data-slot=button-label]]:invisible")
    act(() => vi.advanceTimersByTime(300))
    expect(screen.getByRole("status").classList.contains("absolute")).toBe(true)
  })

  it("not loading: the children are as given", () => {
    render(
      <Button>
        <RotateCw aria-hidden="true" />
        Re-check
      </Button>,
    )
    const button = screen.getByRole("button")
    expect(button.querySelector("[data-slot=button-icon], [data-slot=button-label]")).toBeNull()
    expect(button.className).not.toContain("relative")
  })
})

describe("Button tone", () => {
  it("draws danger as the danger outline, the same as the deprecated destructive variant", () => {
    render(
      <>
        <Button tone="danger">New</Button>
        <Button variant="destructive">Old</Button>
        <Button>Plain</Button>
      </>,
    )
    const danger = screen.getByRole("button", { name: "New" })
    expect(danger.className).toBe(screen.getByRole("button", { name: "Old" }).className)
    expect(danger.className).toContain("ring-danger")
    expect(danger.className.split(" ")).not.toContain("bg-danger")
    expect(danger.dataset.tone).toBe("danger")
    expect(screen.getByRole("button", { name: "Old" }).dataset.tone).toBe("danger")
    expect(screen.getByRole("button", { name: "Plain" }).dataset.tone).toBe("neutral")
  })

  it("draws danger as the outline on a filled variant: solid red is the emergency stop's", () => {
    render(
      <>
        <Button tone="danger" variant="outline">
          Delete
        </Button>
        <Button tone="danger" variant="primary">
          Wipe
        </Button>
      </>,
    )
    const wipe = screen.getByRole("button", { name: "Wipe" })
    expect(wipe.className).toBe(screen.getByRole("button", { name: "Delete" }).className)
    expect(wipe.className).not.toContain("bg-primary")
  })

  it("draws danger on a ghost as danger words without an edge", () => {
    render(
      <Button tone="danger" variant="ghost">
        Remove
      </Button>,
    )
    const b = screen.getByRole("button", { name: "Remove" })
    const c = b.className.split(" ")
    expect(c).toEqual(
      expect.arrayContaining(["text-danger", "hover:bg-danger-subtle", "focus-visible:bg-danger-subtle"]),
    )
    expect(c).not.toContain("ring-danger")
    expect(c).not.toContain("hover:bg-accent")
    expect(b.dataset.tone).toBe("danger")
  })
})

describe("Button says its look on the root", () => {
  it("writes data-variant and data-size with their defaults, and data-loading only while loading", () => {
    const { rerender } = render(<Button>Save</Button>)
    const b = () => screen.getByRole("button", { name: "Save" })
    expect([b().dataset.variant, b().dataset.size, b().dataset.loading]).toEqual(["primary", "md", undefined])
    rerender(
      <Button variant="ghost" size="sm" loading>
        Save
      </Button>,
    )
    expect([b().dataset.variant, b().dataset.size, b().dataset.loading]).toEqual(["ghost", "sm", ""])
  })
})

describe("Button attributes", () => {
  it("names its variant and size on the element, defaults included, so a group can size its track", () => {
    render(
      <>
        <Button>Start</Button>
        <Button variant="outline" size="icon-sm" aria-label="Zoom in" />
      </>,
    )
    const [start, zoom] = screen.getAllByRole("button")
    expect(start!.getAttribute("data-variant")).toBe("primary")
    expect(start!.getAttribute("data-size")).toBe("md")
    expect(zoom!.getAttribute("data-variant")).toBe("outline")
    expect(zoom!.getAttribute("data-size")).toBe("icon-sm")
  })
})
